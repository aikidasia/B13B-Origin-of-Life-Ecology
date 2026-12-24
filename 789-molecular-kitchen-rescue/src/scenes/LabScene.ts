import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { PALETTE, ROUNDS, SAVE_KEY } from '../config';
import { labAudio } from '../audio';
import type { GameSnapshot, OsmoticState, RoundConfig, ScreenState } from '../types';

interface AttachedSoap {
  slotIndex: number;
  sprite: Phaser.GameObjects.Image;
}

interface VirusEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  spinSpeed: number;
  pulsePhase: number;
  slotCount: number;
  filledSlots: boolean[];
  sprite: Phaser.GameObjects.Image;
  attachedSoaps: AttachedSoap[];
  ripping: boolean;
  ripTimer: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
  glow: boolean;
}

interface BeakerCrystal {
  angle: number;
  distFrac: number;
  speed: number;
  kind: 'salt' | 'sugar';
  size: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  isPortrait: boolean;
  petriX: number;
  petriY: number;
  petriR: number;
  soapTrayX: number;
  soapTrayY: number;
  soapTrayW: number;
  soapTrayH: number;
  beakerX: number;
  beakerY: number;
  beakerR: number;
  scopeX: number;
  scopeY: number;
  scopeR: number;
  saltX: number;
  saltY: number;
  sugarX: number;
  sugarY: number;
  jarR: number;
  rinseX: number;
  rinseY: number;
  rinseW: number;
  rinseH: number;
}

export interface LabSceneHooks {
  onReady: () => void;
  onStateChange: (snapshot: GameSnapshot, roundTitle: string) => void;
  onBanner: (msg: string, variant: 'info' | 'danger' | 'success' | 'powercut', durationMs?: number) => void;
}

export class LabScene extends Phaser.Scene {
  private hooks!: LabSceneHooks;

  // Layout & core display objects
  private layout!: LayoutMetrics;
  private bgImage!: Phaser.GameObjects.Image;
  private petriSprite!: Phaser.GameObjects.Image;
  private beakerSprite!: Phaser.GameObjects.Image;
  private saltJarSprite!: Phaser.GameObjects.Image;
  private sugarJarSprite!: Phaser.GameObjects.Image;
  private soapTraySprites: Phaser.GameObjects.Image[] = [];
  private cellSprites: Phaser.GameObjects.Sprite[] = [];

  // Graphics layers
  private benchGfx!: Phaser.GameObjects.Graphics;
  private beakerLiquidGfx!: Phaser.GameObjects.Graphics;
  private scopeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private darknessRect!: Phaser.GameObjects.Rectangle;
  private glowGfx!: Phaser.GameObjects.Graphics;

  // Diegetic canvas labels
  private petriHeaderText!: Phaser.GameObjects.Text;
  private soapTrayLabel!: Phaser.GameObjects.Text;
  private beakerHeaderText!: Phaser.GameObjects.Text;
  private ratioText!: Phaser.GameObjects.Text;
  private saltLabel!: Phaser.GameObjects.Text;
  private sugarLabel!: Phaser.GameObjects.Text;
  private rinseLabel!: Phaser.GameObjects.Text;
  private scopeLabel!: Phaser.GameObjects.Text;

  // Dragging state
  private dragKind: 'none' | 'soap' | 'salt' | 'sugar' = 'none';
  private dragStartX = 0;
  private dragStartY = 0;
  private dragX = 0;
  private dragY = 0;
  private dragSprite: Phaser.GameObjects.Image | null = null;
  private hoverVirusId: number | null = null;
  private hoverSlotIndex = -1;

  // Simulation state
  private screen: ScreenState = 'title';
  private roundIndex = 0;
  private score = 0;
  private highScore = 0;
  private lives = 3;
  private hydration = 100;
  private timeLeft = 75;
  private roundElapsed = 0;
  private virusesCleared = 0;
  private virusesSpawned = 0;
  private virusIdSeq = 1;
  private viruses: VirusEntity[] = [];

  private orsCompleted = 0;
  private saltCount = 0;
  private sugarCount = 0;
  private osmoticState: OsmoticState = 'empty';
  private beakerCrystals: BeakerCrystal[] = [];
  private orsCelebrateTimer = 0;
  private warnCooldown = 0;

  // Power cut state
  private triggeredPowerCuts: Set<number> = new Set();
  private powerCutActive = false;
  private powerCutTimer = 0;
  private powerFlickerTimer = 0;
  private darknessAlpha = 0;

  // Visual particles & timers
  private particles: FloatingParticle[] = [];
  private elapsedClock = 0;
  private syncThrottle = 0;
  private gamepadPrevA = false;
  private gamepadPrevX = false;
  private gamepadPrevY = false;
  private gamepadPrevB = false;

  constructor() {
    super({ key: 'LabScene' });
  }

  public setHooks(hooks: LabSceneHooks): void {
    this.hooks = hooks;
  }

  public preload(): void {
    this.load.image('lab_bench', 'assets/backgrounds/lab_bench.png');
    this.load.image('petri_dish', 'assets/sprites/petri_dish.png');
    this.load.image('beaker_top', 'assets/sprites/beaker_top.png');
    this.load.image('virus_lipid', 'assets/sprites/virus_lipid.png');
    this.load.image('soap_molecule', 'assets/sprites/soap_molecule.png');
    this.load.image('salt_jar', 'assets/sprites/salt_jar.png');
    this.load.image('sugar_jar', 'assets/sprites/sugar_jar.png');
    this.load.spritesheet('cell_states', 'assets/sprites/cell_states_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    // Reset per-run collections on scene create/restart
    this.viruses = [];
    this.particles = [];
    this.beakerCrystals = [];
    this.soapTraySprites = [];
    this.cellSprites = [];
    this.dragKind = 'none';
    this.dragSprite = null;
    this.screen = 'title';
    this.roundIndex = 0;
    this.score = 0;
    this.hydration = 100;
    this.powerCutActive = false;
    this.powerCutTimer = 0;
    this.darknessAlpha = 0;

    // Load saved high score asynchronously
    void loadState<{ highScore?: number }>(SAVE_KEY, { highScore: 0 }).then((saved) => {
      if (saved && typeof saved.highScore === 'number') {
        this.highScore = Math.max(this.highScore, saved.highScore);
        this.emitState();
      }
    });

    // Background lab bench
    this.bgImage = this.add.image(0, 0, 'lab_bench').setDepth(0);

    // Bench UI plate graphics
    this.benchGfx = this.add.graphics().setDepth(5);

    // Stations: Petri dish & Beaker
    this.petriSprite = this.add.image(0, 0, 'petri_dish').setDepth(8);
    this.beakerSprite = this.add.image(0, 0, 'beaker_top').setDepth(8);

    // Beaker dynamic liquid + dissolved crystals
    this.beakerLiquidGfx = this.add.graphics().setDepth(10);

    // Reagent jars & soap dispenser tray
    this.saltJarSprite = this.add.image(0, 0, 'salt_jar').setDepth(12);
    this.sugarJarSprite = this.add.image(0, 0, 'sugar_jar').setDepth(12);

    for (let i = 0; i < 3; i++) {
      const s = this.add.image(0, 0, 'soap_molecule').setDepth(12);
      this.soapTraySprites.push(s);
    }

    // Microscopic cell zoom inset (3 tiny expressive cells)
    this.scopeGfx = this.add.graphics().setDepth(14);
    for (let i = 0; i < 3; i++) {
      const cell = this.add.sprite(0, 0, 'cell_states', 0).setDepth(16);
      this.cellSprites.push(cell);
    }

    // Labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '16px',
      color: '#0f3542',
      stroke: '#ffffff',
      strokeThickness: 4,
      align: 'center',
    };
    const subStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#144b5c',
      stroke: '#ffffff',
      strokeThickness: 3,
      align: 'center',
    };

    this.petriHeaderText = this.add.text(0, 0, 'VIRAL PETRI DISH', labelStyle).setOrigin(0.5).setDepth(18);
    this.soapTrayLabel = this.add.text(0, 0, 'SOAP MICELLES (DRAG TO VIRUS)', subStyle).setOrigin(0.5).setDepth(18);
    this.beakerHeaderText = this.add.text(0, 0, 'ORS MIXING BEAKER', labelStyle).setOrigin(0.5).setDepth(18);
    this.ratioText = this.add.text(0, 0, 'Na+ 0/2  •  GLU 0/2', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '18px',
      color: '#0d3f50',
      stroke: '#ffffff',
      strokeThickness: 5,
    }).setOrigin(0.5).setDepth(18);
    this.saltLabel = this.add.text(0, 0, 'SALT (Na+)', subStyle).setOrigin(0.5).setDepth(18);
    this.sugarLabel = this.add.text(0, 0, 'SUGAR (GLU)', subStyle).setOrigin(0.5).setDepth(18);
    this.rinseLabel = this.add.text(0, 0, 'RINSE', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      stroke: '#0d4e5c',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(18);
    this.scopeLabel = this.add.text(0, 0, 'CELL ZOOM', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '12px',
      color: '#0f4c5c',
      stroke: '#ffffff',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(18);

    // Particle FX layer (normal light)
    this.fxGfx = this.add.graphics().setDepth(32);

    // Power-cut darkness overlay (fillAlpha=1, controlled via display alpha)
    this.darknessRect = this.add.rectangle(0, 0, 100, 100, PALETTE.darkness, 1).setOrigin(0).setDepth(40).setAlpha(0);

    // Bioluminescent chemical glow layer (renders ABOVE darkness!)
    this.glowGfx = this.add.graphics().setDepth(45);

    // Initial layout & resize listener
    this.computeLayout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);

    // Setup pointer & keyboard input
    this.bindInput();

    // Populate a gentle live preview virus on the bench behind the title screen!
    this.spawnVirus(4, 24);
    this.updateLabels();

    if (this.hooks) {
      this.hooks.onReady();
      this.emitState();
    }
  }

  private handleShutdown(): void {
    this.scale.off('resize', this.handleResize, this);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.bgImage || !this.bgImage.scene) return;
    this.computeLayout(gameSize.width, gameSize.height);
  }

  private computeLayout(w: number, h: number): void {
    const isPortrait = w < h * 0.92;
    const topSafe = Math.max(54, Math.min(76, h * 0.11));
    const playH = Math.max(220, h - topSafe - 12);
    const playTop = topSafe;

    let petriX: number, petriY: number, petriR: number;
    let soapTrayX: number, soapTrayY: number, soapTrayW: number, soapTrayH: number;
    let beakerX: number, beakerY: number, beakerR: number;
    let scopeX: number, scopeY: number, scopeR: number;
    let saltX: number, saltY: number, sugarX: number, sugarY: number, jarR: number;
    let rinseX: number, rinseY: number, rinseW: number, rinseH: number;

    if (!isPortrait) {
      // Landscape dual-station bench
      const leftCenterX = w * 0.27;
      const rightCenterX = w * 0.72;
      petriR = Math.min(w * 0.165, playH * 0.32, 168);
      petriX = leftCenterX;
      petriY = playTop + playH * 0.43;

      soapTrayW = Math.min(w * 0.34, Math.max(200, petriR * 2.1));
      soapTrayH = Math.max(54, Math.min(76, playH * 0.145));
      soapTrayX = leftCenterX;
      soapTrayY = Math.min(h - soapTrayH * 0.5 - 14, petriY + petriR + soapTrayH * 0.72);

      beakerR = Math.min(w * 0.145, playH * 0.29, 148);
      beakerX = rightCenterX - beakerR * 0.22;
      beakerY = playTop + playH * 0.42;

      scopeR = Math.min(beakerR * 0.62, w * 0.088, 86);
      scopeX = Math.min(w - scopeR - 18, beakerX + beakerR + scopeR * 0.66);
      scopeY = beakerY - beakerR * 0.18;

      jarR = Math.max(30, Math.min(48, playH * 0.095, w * 0.048));
      const jarRowY = Math.min(h - jarR - 18, beakerY + beakerR + jarR * 1.15);
      saltX = rightCenterX - jarR * 2.3;
      saltY = jarRowY;
      sugarX = rightCenterX + jarR * 0.1;
      sugarY = jarRowY;

      rinseW = Math.max(76, jarR * 1.85);
      rinseH = Math.max(44, jarR * 1.1);
      rinseX = Math.min(w - rinseW * 0.5 - 14, sugarX + jarR + rinseW * 0.68);
      rinseY = jarRowY;
    } else {
      // Portrait stacked bench
      petriR = Math.min(w * 0.30, playH * 0.165, 130);
      petriX = w * 0.5;
      petriY = playTop + playH * 0.21;

      soapTrayW = Math.min(w * 0.84, 300);
      soapTrayH = 54;
      soapTrayX = w * 0.5;
      soapTrayY = petriY + petriR + 38;

      beakerR = Math.min(w * 0.24, playH * 0.145, 110);
      beakerX = w * 0.36;
      beakerY = playTop + playH * 0.68;

      scopeR = Math.min(beakerR * 0.62, 62);
      scopeX = Math.min(w - scopeR - 14, beakerX + beakerR + scopeR * 0.68);
      scopeY = beakerY;

      jarR = Math.max(28, Math.min(38, w * 0.095));
      const jarRowY = Math.min(h - jarR - 16, beakerY + beakerR + jarR * 1.18);
      saltX = w * 0.24;
      saltY = jarRowY;
      sugarX = w * 0.52;
      sugarY = jarRowY;
      rinseW = 78;
      rinseH = 44;
      rinseX = w * 0.80;
      rinseY = jarRowY;
    }

    this.layout = {
      w,
      h,
      isPortrait,
      petriX,
      petriY,
      petriR,
      soapTrayX,
      soapTrayY,
      soapTrayW,
      soapTrayH,
      beakerX,
      beakerY,
      beakerR,
      scopeX,
      scopeY,
      scopeR,
      saltX,
      saltY,
      sugarX,
      sugarY,
      jarR,
      rinseX,
      rinseY,
      rinseW,
      rinseH,
    };

    // Fit background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Position stations
    this.petriSprite.setPosition(petriX, petriY).setScale((petriR * 2.18) / 512);
    this.beakerSprite.setPosition(beakerX, beakerY).setScale((beakerR * 2.2) / 512);

    this.saltJarSprite.setPosition(saltX, saltY).setScale((jarR * 2.15) / 256);
    this.sugarJarSprite.setPosition(sugarX, sugarY).setScale((jarR * 2.15) / 256);

    // Soap tray icons
    const soapScale = Math.min(0.42, (soapTrayW * 0.27) / 256);
    for (let i = 0; i < this.soapTraySprites.length; i++) {
      const offset = (i - 1) * (soapTrayW * 0.29);
      this.soapTraySprites[i]
        .setPosition(soapTrayX + offset, soapTrayY + 3)
        .setScale(soapScale)
        .setAngle(-12 + i * 12);
    }

    // Microscopic cells inside zoom scope
    const cellScale = (scopeR * 0.72) / 512;
    const cellOffsets = [
      { dx: -scopeR * 0.36, dy: scopeR * 0.14 },
      { dx: scopeR * 0.36, dy: scopeR * 0.14 },
      { dx: 0, dy: -scopeR * 0.32 },
    ];
    for (let i = 0; i < this.cellSprites.length; i++) {
      this.cellSprites[i]
        .setPosition(scopeX + cellOffsets[i].dx, scopeY + cellOffsets[i].dy)
        .setScale(cellScale);
    }

    // Labels
    const fontScale = w < 760 ? 0.84 : 1.0;
    this.petriHeaderText.setPosition(petriX, petriY - petriR - 26).setScale(fontScale);
    this.soapTrayLabel.setPosition(soapTrayX, soapTrayY + soapTrayH * 0.5 + 12).setScale(fontScale);
    this.beakerHeaderText.setPosition(beakerX, beakerY - beakerR - 26).setScale(fontScale);
    this.ratioText.setPosition(beakerX, beakerY + beakerR * 0.56).setScale(fontScale);
    this.saltLabel.setPosition(saltX, saltY + jarR + 13).setScale(fontScale);
    this.sugarLabel.setPosition(sugarX, sugarY + jarR + 13).setScale(fontScale);
    this.rinseLabel.setPosition(rinseX, rinseY).setScale(fontScale);
    this.scopeLabel.setPosition(scopeX, scopeY + scopeR + 13).setScale(fontScale);

    // Darkness rectangle
    this.darknessRect.setPosition(0, 0).setDisplaySize(w, h);

    // Keep viruses inside new petri bounds
    for (const v of this.viruses) {
      const dx = v.x - petriX;
      const dy = v.y - petriY;
      const maxD = Math.max(10, petriR * 0.68 - v.radius);
      const dist = Math.hypot(dx, dy);
      if (dist > maxD) {
        v.x = petriX + (dx / (dist || 1)) * maxD;
        v.y = petriY + (dy / (dist || 1)) * maxD;
      }
      v.radius = Math.min(petriR * 0.34, 48);
      v.sprite.setScale((v.radius * 2.25) / 256);
    }

    this.drawBenchChrome();
  }

  private drawBenchChrome(): void {
    const g = this.benchGfx;
    const L = this.layout;
    g.clear();

    // Soft mat under Viral Station
    g.fillStyle(0xffffff, 0.45);
    g.lineStyle(2.5, 0x62b7b2, 0.7);
    g.fillRoundedRect(
      L.soapTrayX - L.soapTrayW * 0.5,
      L.soapTrayY - L.soapTrayH * 0.5,
      L.soapTrayW,
      L.soapTrayH,
      16,
    );
    g.strokeRoundedRect(
      L.soapTrayX - L.soapTrayW * 0.5,
      L.soapTrayY - L.soapTrayH * 0.5,
      L.soapTrayW,
      L.soapTrayH,
      16,
    );

    // Rinse button pill
    g.fillStyle(0x169cb5, 0.94);
    g.lineStyle(3, 0x0f4c5c, 1);
    g.fillRoundedRect(L.rinseX - L.rinseW * 0.5, L.rinseY - L.rinseH * 0.5, L.rinseW, L.rinseH, 13);
    g.strokeRoundedRect(L.rinseX - L.rinseW * 0.5, L.rinseY - L.rinseH * 0.5, L.rinseW, L.rinseH, 13);
  }

  private bindInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      labAudio.unlockAndStartBgm();

      const { x, y } = pointer;
      const L = this.layout;

      // 1. Check Rinse button
      if (
        Math.abs(x - L.rinseX) <= L.rinseW * 0.55 &&
        Math.abs(y - L.rinseY) <= L.rinseH * 0.65
      ) {
        this.rinseBeaker();
        return;
      }

      // 2. Check Soap Tray
      if (
        Math.abs(x - L.soapTrayX) <= L.soapTrayW * 0.54 &&
        Math.abs(y - L.soapTrayY) <= L.soapTrayH * 0.65
      ) {
        this.startDrag('soap', x, y);
        return;
      }

      // 3. Check Salt Jar
      if (Phaser.Math.Distance.Between(x, y, L.saltX, L.saltY) <= L.jarR * 1.25) {
        this.startDrag('salt', x, y);
        return;
      }

      // 4. Check Sugar Jar
      if (Phaser.Math.Distance.Between(x, y, L.sugarX, L.sugarY) <= L.jarR * 1.25) {
        this.startDrag('sugar', x, y);
        return;
      }

      // 5. Direct tap on a virus in the petri dish also starts a soap snap if player taps it!
      for (const v of this.viruses) {
        if (!v.ripping && Phaser.Math.Distance.Between(x, y, v.x, v.y) <= v.radius * 1.35) {
          this.attachSoapToVirus(v);
          return;
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.dragKind === 'none') return;
      this.dragX = pointer.x;
      this.dragY = pointer.y;

      if (this.dragSprite) {
        this.dragSprite.setPosition(this.dragX, this.dragY);
      }

      if (this.dragKind === 'soap') {
        this.updateSoapHoverTarget(this.dragX, this.dragY);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.dragKind === 'none') return;
      const moved = Phaser.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
      const kind = this.dragKind;
      this.endDrag();

      if (this.screen !== 'playing') return;

      const L = this.layout;
      if (kind === 'soap') {
        if (this.hoverVirusId !== null) {
          const target = this.viruses.find((v) => v.id === this.hoverVirusId && !v.ripping);
          if (target) {
            this.attachSoapToVirus(target, this.hoverSlotIndex);
            return;
          }
        }
        // Quick tap on soap tray -> snap to closest active virus
        if (moved < 18) {
          this.attachSoapAuto();
        }
      } else if (kind === 'salt') {
        const distBeaker = Phaser.Math.Distance.Between(pointer.x, pointer.y, L.beakerX, L.beakerY);
        if (distBeaker <= L.beakerR * 1.35 || moved < 18) {
          this.addSalt();
        }
      } else if (kind === 'sugar') {
        const distBeaker = Phaser.Math.Distance.Between(pointer.x, pointer.y, L.beakerX, L.beakerY);
        if (distBeaker <= L.beakerR * 1.35 || moved < 18) {
          this.addSugar();
        }
      }
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-ONE', () => {
      if (this.screen === 'playing') this.addSalt();
    });
    this.input.keyboard?.on('keydown-TWO', () => {
      if (this.screen === 'playing') this.addSugar();
    });
    this.input.keyboard?.on('keydown-R', () => {
      if (this.screen === 'playing') this.rinseBeaker();
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'playing') this.attachSoapAuto();
    });
    this.input.keyboard?.on('keydown-P', () => this.togglePause());
    this.input.keyboard?.on('keydown-ESC', () => this.togglePause());
    this.input.keyboard?.on('keydown-M', () => this.toggleMute());
  }

  private startDrag(kind: 'soap' | 'salt' | 'sugar', x: number, y: number): void {
    this.dragKind = kind;
    this.dragStartX = x;
    this.dragStartY = y;
    this.dragX = x;
    this.dragY = y;
    this.hoverVirusId = null;
    this.hoverSlotIndex = -1;

    labAudio.playSfx('sfx_click', { volume: 0.45 });

    if (kind === 'soap') {
      this.dragSprite = this.add.image(x, y, 'soap_molecule').setScale(0.36).setDepth(48);
    } else if (kind === 'salt') {
      this.dragSprite = this.add.image(x, y, 'salt_jar').setScale(0.24).setDepth(48);
    } else {
      this.dragSprite = this.add.image(x, y, 'sugar_jar').setScale(0.24).setDepth(48);
    }
  }

  private endDrag(): void {
    this.dragKind = 'none';
    if (this.dragSprite) {
      this.dragSprite.destroy();
      this.dragSprite = null;
    }
  }

  private updateSoapHoverTarget(x: number, y: number): void {
    let bestVirus: VirusEntity | null = null;
    let bestDist = Infinity;
    for (const v of this.viruses) {
      if (v.ripping) continue;
      const d = Phaser.Math.Distance.Between(x, y, v.x, v.y);
      if (d < v.radius * 2.15 && d < bestDist) {
        bestDist = d;
        bestVirus = v;
      }
    }

    if (!bestVirus) {
      this.hoverVirusId = null;
      this.hoverSlotIndex = -1;
      if (this.dragSprite) this.dragSprite.setRotation(0);
      return;
    }

    this.hoverVirusId = bestVirus.id;
    // Find nearest open slot on this virus
    let bestSlot = -1;
    let bestSlotDist = Infinity;
    for (let i = 0; i < bestVirus.slotCount; i++) {
      if (bestVirus.filledSlots[i]) continue;
      const a = bestVirus.angle + (i / bestVirus.slotCount) * Math.PI * 2;
      const sx = bestVirus.x + Math.cos(a) * (bestVirus.radius * 1.15);
      const sy = bestVirus.y + Math.sin(a) * (bestVirus.radius * 1.15);
      const d = Phaser.Math.Distance.Between(x, y, sx, sy);
      if (d < bestSlotDist) {
        bestSlotDist = d;
        bestSlot = i;
      }
    }
    this.hoverSlotIndex = bestSlot;

    // Orient dragged soap tail toward virus center!
    if (this.dragSprite) {
      const angleToVirus = Math.atan2(bestVirus.y - y, bestVirus.x - x);
      this.dragSprite.setRotation(angleToVirus);
    }
  }

  // ===== PUBLIC GAME CONTROLS =====

  public startNewGame(): void {
    labAudio.unlockAndStartBgm();
    labAudio.playSfx('sfx_click');
    this.score = 0;
    this.lives = 3;
    this.roundIndex = 0;
    this.startRound(0);
  }

  public startNextRound(): void {
    labAudio.playSfx('sfx_click');
    if (this.roundIndex + 1 < ROUNDS.length) {
      this.startRound(this.roundIndex + 1);
    } else {
      this.startNewGame();
    }
  }

  public togglePause(): void {
    if (this.screen === 'playing') {
      this.screen = 'paused';
      this.emitState();
    } else if (this.screen === 'paused') {
      this.screen = 'playing';
      this.emitState();
    }
  }

  public pauseGame(): void {
    if (this.screen === 'playing') {
      this.screen = 'paused';
      this.emitState();
    }
  }

  public resumeGame(): void {
    if (this.screen === 'paused') {
      this.screen = 'playing';
      this.emitState();
    }
  }

  public toggleMute(): void {
    labAudio.toggleMute();
    this.emitState();
  }

  private get currentRound(): RoundConfig {
    return ROUNDS[Math.min(this.roundIndex, ROUNDS.length - 1)];
  }

  private get currentRecipe(): { salt: number; sugar: number } {
    const recipes = this.currentRound.orsRecipes;
    return recipes[Math.min(this.orsCompleted, recipes.length - 1)];
  }

  private startRound(index: number): void {
    this.roundIndex = index;
    const cfg = this.currentRound;

    // Clear existing viruses
    this.clearViruses();
    this.particles = [];
    this.beakerCrystals = [];

    this.screen = 'playing';
    this.hydration = 100;
    this.timeLeft = cfg.timeLimit;
    this.roundElapsed = 0;
    this.virusesCleared = 0;
    this.virusesSpawned = 0;
    this.orsCompleted = 0;
    this.saltCount = 0;
    this.sugarCount = 0;
    this.osmoticState = 'empty';
    this.orsCelebrateTimer = 0;
    this.warnCooldown = 0;
    this.triggeredPowerCuts.clear();
    this.powerCutActive = false;
    this.powerCutTimer = 0;
    this.powerFlickerTimer = 0;
    this.darknessAlpha = 0;
    this.darknessRect.setAlpha(0);

    // Spawn initial virus(es) — up to 2 simultaneously in petri dish
    const initialCount = Math.min(cfg.virusesTarget, cfg.round >= 4 ? 2 : 1);
    for (let i = 0; i < initialCount; i++) {
      this.spawnVirus(cfg.virusSlots, cfg.virusSpeed);
    }

    this.updateLabels();
    this.hooks?.onBanner(`CASE ${cfg.round}: ${cfg.title.toUpperCase()}`, 'info', 2600);
    this.emitState();
  }

  private clearViruses(): void {
    for (const v of this.viruses) {
      v.sprite.destroy();
      for (const s of v.attachedSoaps) s.sprite.destroy();
    }
    this.viruses = [];
  }

  private spawnVirus(slotCount: number, speed: number): void {
    const L = this.layout;
    const radius = Math.min(L.petriR * 0.33, 46);
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * Math.max(8, L.petriR * 0.35);
    const x = L.petriX + Math.cos(angle) * dist;
    const y = L.petriY + Math.sin(angle) * dist;
    const moveAngle = Math.random() * Math.PI * 2;

    const sprite = this.add.image(x, y, 'virus_lipid').setDepth(15);
    const targetScale = (radius * 2.25) / 256;
    sprite.setScale(0.05);
    this.tweens.add({
      targets: sprite,
      scale: targetScale,
      duration: 320,
      ease: 'Back.easeOut',
    });

    this.viruses.push({
      id: this.virusIdSeq++,
      x,
      y,
      vx: Math.cos(moveAngle) * speed,
      vy: Math.sin(moveAngle) * speed,
      radius,
      angle: Math.random() * Math.PI * 2,
      spinSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.25),
      pulsePhase: Math.random() * Math.PI * 2,
      slotCount,
      filledSlots: Array(slotCount).fill(false),
      sprite,
      attachedSoaps: [],
      ripping: false,
      ripTimer: 0,
    });
    this.virusesSpawned++;
  }

  // ===== SOAP-MICELLE MECHANIC =====

  public attachSoapAuto(): void {
    if (this.screen !== 'playing') return;
    const target = this.viruses.find((v) => !v.ripping);
    if (target) {
      this.attachSoapToVirus(target);
    }
  }

  private attachSoapToVirus(virus: VirusEntity, preferredSlot = -1): void {
    if (virus.ripping) return;
    let slot = preferredSlot;
    if (slot < 0 || slot >= virus.slotCount || virus.filledSlots[slot]) {
      slot = virus.filledSlots.findIndex((f) => !f);
    }
    if (slot === -1) return;

    virus.filledSlots[slot] = true;
    const soapSprite = this.add.image(virus.x, virus.y, 'soap_molecule').setDepth(17);
    const soapScale = (virus.radius * 1.15) / 256;
    soapSprite.setScale(soapScale * 1.25);
    this.tweens.add({
      targets: soapSprite,
      scale: soapScale,
      duration: 160,
      ease: 'Back.easeOut',
    });

    virus.attachedSoaps.push({ slotIndex: slot, sprite: soapSprite });
    labAudio.playSfx('sfx_snap', { rate: 0.95 + virus.attachedSoaps.length * 0.08 });
    this.score += 35;

    // Snap burst sparkles
    const a = virus.angle + (slot / virus.slotCount) * Math.PI * 2;
    const px = virus.x + Math.cos(a) * virus.radius;
    const py = virus.y + Math.sin(a) * virus.radius;
    this.spawnBurst(px, py, PALETTE.tealGlow, 8, 95);

    // Check if micelle cage is complete!
    if (virus.filledSlots.every(Boolean)) {
      virus.ripping = true;
      virus.ripTimer = 0.30;
    }

    this.emitState();
  }

  private completeVirusRip(virus: VirusEntity): void {
    labAudio.playSfx('sfx_pop');
    navigator.vibrate?.(18);

    this.spawnBurst(virus.x, virus.y, PALETTE.virusCoral, 18, 175);
    this.spawnBurst(virus.x, virus.y, PALETTE.tealGlow, 14, 140);
    this.spawnBurst(virus.x, virus.y, PALETTE.sugarGold, 10, 120);
    this.spawnFloatingText(virus.x, virus.y - 12, 'MICELLE RIP! +250', '#0fb9a8');

    virus.sprite.destroy();
    for (const s of virus.attachedSoaps) s.sprite.destroy();
    this.viruses = this.viruses.filter((v) => v.id !== virus.id);

    this.virusesCleared++;
    this.score += 250;
    this.hydration = Math.min(100, this.hydration + 10);

    const cfg = this.currentRound;
    if (this.virusesSpawned < cfg.virusesTarget) {
      this.spawnVirus(cfg.virusSlots, cfg.virusSpeed);
    }

    this.updateLabels();
    this.checkRoundWin();
    this.emitState();
  }

  // ===== EXACT SALT-SUGAR ORS MECHANIC =====

  public addSalt(): void {
    if (this.screen !== 'playing') return;
    if (this.orsCompleted >= this.currentRound.orsRecipes.length) return;
    if (this.orsCelebrateTimer > 0) return;

    this.saltCount++;
    this.beakerCrystals.push({
      angle: Math.random() * Math.PI * 2,
      distFrac: 0.18 + Math.random() * 0.52,
      speed: 0.9 + Math.random() * 0.6,
      kind: 'salt',
      size: 6 + Math.random() * 3,
    });
    labAudio.playSfx('sfx_pour_salt', { jitter: 0.06 });
    this.spawnBurst(this.layout.beakerX, this.layout.beakerY, PALETTE.saltBlue, 10, 90);
    this.evaluateORS();
  }

  public addSugar(): void {
    if (this.screen !== 'playing') return;
    if (this.orsCompleted >= this.currentRound.orsRecipes.length) return;
    if (this.orsCelebrateTimer > 0) return;

    this.sugarCount++;
    this.beakerCrystals.push({
      angle: Math.random() * Math.PI * 2,
      distFrac: 0.18 + Math.random() * 0.52,
      speed: -0.8 - Math.random() * 0.6,
      kind: 'sugar',
      size: 6 + Math.random() * 3,
    });
    labAudio.playSfx('sfx_pour_sugar', { jitter: 0.06 });
    this.spawnBurst(this.layout.beakerX, this.layout.beakerY, PALETTE.sugarGold, 10, 90);
    this.evaluateORS();
  }

  public rinseBeaker(): void {
    if (this.screen !== 'playing') return;
    if (this.saltCount === 0 && this.sugarCount === 0) return;
    this.saltCount = 0;
    this.sugarCount = 0;
    this.beakerCrystals = [];
    this.osmoticState = 'empty';
    labAudio.playSfx('sfx_flush');
    this.spawnBurst(this.layout.beakerX, this.layout.beakerY, PALETTE.waterClear, 14, 120);
    this.updateLabels();
    this.emitState();
  }

  private evaluateORS(): void {
    const target = this.currentRecipe;
    const prev = this.osmoticState;

    if (this.saltCount === 0 && this.sugarCount === 0) {
      this.osmoticState = 'empty';
    } else if (this.saltCount === target.salt && this.sugarCount === target.sugar) {
      this.osmoticState = 'balanced';
      this.onOrsExactMatch();
    } else if (this.saltCount > target.salt || this.saltCount > this.sugarCount + 1) {
      this.osmoticState = 'salty';
      if (prev !== 'salty' || this.warnCooldown <= 0) {
        labAudio.playSfx('sfx_warn');
        this.warnCooldown = 2.0;
        this.hooks?.onBanner('TOO SALTY! CELLS SHRIVELING — BALANCE OR RINSE', 'danger', 2400);
        this.spawnFloatingText(this.layout.beakerX, this.layout.beakerY - 24, 'HYPERTONIC!', '#ff4b3e');
      }
    } else if (this.sugarCount > target.sugar || this.sugarCount > this.saltCount + 1) {
      this.osmoticState = 'sugary';
      if (prev !== 'sugary') {
        this.hooks?.onBanner('TOO MUCH SUGAR — ADD SALT OR RINSE', 'info', 2000);
      }
    } else {
      this.osmoticState = 'building';
    }

    this.updateLabels();
    this.emitState();
  }

  private onOrsExactMatch(): void {
    labAudio.playSfx('sfx_cheer');
    navigator.vibrate?.([15, 30, 20]);

    this.orsCelebrateTimer = 1.45;
    this.score += 350;
    this.hydration = Math.min(100, this.hydration + 24);

    this.spawnBurst(this.layout.beakerX, this.layout.beakerY, PALETTE.mintSuccess, 22, 165);
    this.spawnBurst(this.layout.scopeX, this.layout.scopeY, PALETTE.mintSuccess, 16, 110);
    this.spawnFloatingText(this.layout.scopeX, this.layout.scopeY - this.layout.scopeR * 0.7, 'CELLS CHEER! +350', '#12b886');
    this.hooks?.onBanner('EXACT 1:1 ORS! CO-TRANSPORTERS UNLOCKED!', 'success', 2200);
  }

  // ===== POWER CUTS =====

  public triggerPowerCut(durationSec = 8): void {
    if (this.powerCutActive) return;
    this.powerCutActive = true;
    this.powerCutTimer = durationSec;
    this.powerFlickerTimer = 0.55;
    labAudio.playSfx('sfx_powercut');
    this.hooks?.onBanner('POWER CUT! FOLLOW GLOWING CHEMICAL CUES', 'powercut', 3000);
    this.emitState();
  }

  private restorePower(): void {
    this.powerCutActive = false;
    this.powerCutTimer = 0;
    labAudio.playSfx('sfx_poweron');
    this.hooks?.onBanner('LAB POWER RESTORED!', 'info', 1800);
    this.emitState();
  }

  // ===== SIMULATION LOOP (DETERMINISTIC) =====

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.pollGamepad();
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsedClock += dt;

    // Even on title screen, animate gentle ambient virus drift & cell bobbing
    this.updateViruses(dt, this.screen === 'playing');
    this.updateParticles(dt);
    this.updateCellsAnimation();

    if (this.screen === 'playing') {
      this.roundElapsed += dt;
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.warnCooldown > 0) this.warnCooldown -= dt;

      // ORS celebration reset to next batch
      if (this.orsCelebrateTimer > 0) {
        this.orsCelebrateTimer -= dt;
        if (this.orsCelebrateTimer <= 0) {
          this.orsCompleted++;
          this.saltCount = 0;
          this.sugarCount = 0;
          this.beakerCrystals = [];
          this.osmoticState = 'empty';
          this.updateLabels();
          this.checkRoundWin();
          this.emitState();
        }
      }

      // Hydration drain from active viruses + hypertonic salt penalty
      const activeViruses = this.viruses.filter((v) => !v.ripping).length;
      let drainRate = activeViruses * (1.25 + this.roundIndex * 0.25);
      if (this.osmoticState === 'salty') {
        drainRate += 4.2;
      } else if (this.osmoticState === 'sugary') {
        drainRate += 1.0;
      }
      this.hydration = Math.max(0, this.hydration - drainRate * dt);

      // Scheduled Power Cuts
      const cfg = this.currentRound;
      for (let i = 0; i < cfg.powerCuts.length; i++) {
        const pc = cfg.powerCuts[i];
        if (!this.triggeredPowerCuts.has(i) && this.roundElapsed >= pc.triggerAtElapsed) {
          this.triggeredPowerCuts.add(i);
          this.triggerPowerCut(pc.duration);
        }
      }

      if (this.powerCutActive) {
        this.powerCutTimer -= dt;
        if (this.powerFlickerTimer > 0) {
          this.powerFlickerTimer -= dt;
        }
        if (this.powerCutTimer <= 0) {
          this.restorePower();
        }
      }

      // Check failure conditions
      if (this.hydration <= 0 || this.timeLeft <= 0) {
        this.handleGameOver();
      }

      this.syncThrottle += dt;
      if (this.syncThrottle >= 0.12) {
        this.syncThrottle = 0;
        this.emitState();
      }
    }

    // Smooth darkness overlay alpha
    let targetDark = 0;
    if (this.powerCutActive) {
      if (this.powerFlickerTimer > 0) {
        targetDark = Math.sin(this.elapsedClock * 55) > 0 ? 0.85 : 0.22;
      } else {
        targetDark = 0.88;
      }
    }
    this.darknessAlpha = Phaser.Math.Linear(this.darknessAlpha, targetDark, Math.min(1, dt * 8));
    this.darknessRect.setAlpha(this.darknessAlpha);

    // Redraw dynamic liquid, microscope zoom, FX particles, and bioluminescent cues
    this.renderBeakerLiquid(dt);
    this.renderScopeLens();
    this.renderParticles();
    this.renderBioluminescentLayer();
  }

  private updateViruses(dt: number, allowRipCompletion: boolean): void {
    const L = this.layout;
    const maxDist = Math.max(12, L.petriR * 0.72);

    for (const v of [...this.viruses]) {
      v.pulsePhase += dt * 3.2;

      if (v.ripping) {
        v.angle += dt * 11;
        v.ripTimer -= dt;
        const shrink = Math.max(0.2, v.ripTimer / 0.3);
        const baseScale = (v.radius * 2.25) / 256;
        v.sprite.setScale(baseScale * (0.75 + 0.35 * Math.sin(v.ripTimer * 40)));
        v.sprite.setRotation(v.angle);
        this.positionAttachedSoaps(v, 0.85 + 0.25 * shrink);
        if (allowRipCompletion && v.ripTimer <= 0) {
          this.completeVirusRip(v);
        }
        continue;
      }

      v.x += v.vx * dt;
      v.y += v.vy * dt;
      v.angle += v.spinSpeed * dt;

      // Keep inside circular petri dish
      const dx = v.x - L.petriX;
      const dy = v.y - L.petriY;
      const dist = Math.hypot(dx, dy);
      const limit = Math.max(8, maxDist - v.radius);
      if (dist > limit && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        v.x = L.petriX + nx * limit;
        v.y = L.petriY + ny * limit;
        const dot = v.vx * nx + v.vy * ny;
        if (dot > 0) {
          v.vx -= 2 * dot * nx;
          v.vy -= 2 * dot * ny;
        }
      }

      const pulse = 1 + Math.sin(v.pulsePhase) * 0.04;
      v.sprite.setPosition(v.x, v.y).setRotation(v.angle).setScale(((v.radius * 2.25) / 256) * pulse);
      this.positionAttachedSoaps(v, 1.0);
    }
  }

  private positionAttachedSoaps(v: VirusEntity, radialMult: number): void {
    const r = v.radius * 1.18 * radialMult;
    for (const s of v.attachedSoaps) {
      const a = v.angle + (s.slotIndex / v.slotCount) * Math.PI * 2;
      const sx = v.x + Math.cos(a) * r;
      const sy = v.y + Math.sin(a) * r;
      // Hydrophobic tail (right side of sprite) points INWARD toward virus center (a + PI)
      s.sprite.setPosition(sx, sy).setRotation(a + Math.PI);
    }
  }

  private updateCellsAnimation(): void {
    const L = this.layout;
    const baseOffsets = [
      { dx: -L.scopeR * 0.36, dy: L.scopeR * 0.14 },
      { dx: L.scopeR * 0.36, dy: L.scopeR * 0.14 },
      { dx: 0, dy: -L.scopeR * 0.32 },
    ];
    const baseScale = (L.scopeR * 0.72) / 512;

    for (let i = 0; i < this.cellSprites.length; i++) {
      const c = this.cellSprites[i];
      const off = baseOffsets[i];
      if (this.osmoticState === 'balanced' || this.orsCelebrateTimer > 0) {
        c.setFrame(2); // Cheering!
        const jump = Math.abs(Math.sin(this.elapsedClock * 9 + i * 1.2)) * 8;
        c.setPosition(L.scopeX + off.dx, L.scopeY + off.dy - jump);
        c.setScale(baseScale * 1.12);
        c.setAngle(Math.sin(this.elapsedClock * 10 + i) * 9);
      } else if (this.osmoticState === 'salty') {
        c.setFrame(1); // Shriveled dizzy!
        const shake = Math.sin(this.elapsedClock * 26 + i * 2) * 2.5;
        c.setPosition(L.scopeX + off.dx + shake, L.scopeY + off.dy);
        c.setScale(baseScale * 0.86);
        c.setAngle(Math.sin(this.elapsedClock * 14 + i) * 6);
      } else {
        c.setFrame(0); // Calm healthy
        const bob = Math.sin(this.elapsedClock * 2.5 + i * 1.6) * 2.5;
        c.setPosition(L.scopeX + off.dx, L.scopeY + off.dy + bob);
        c.setScale(this.osmoticState === 'sugary' ? baseScale * 0.94 : baseScale);
        c.setAngle(0);
      }
    }
  }

  private renderBeakerLiquid(dt: number): void {
    const g = this.beakerLiquidGfx;
    const L = this.layout;
    g.clear();

    const innerR = L.beakerR * 0.78;
    let tintColor: number = PALETTE.waterClear;
    let tintAlpha = 0.22;

    if (this.osmoticState === 'balanced' || this.orsCelebrateTimer > 0) {
      tintColor = PALETTE.mintSuccess;
      tintAlpha = 0.45 + Math.sin(this.elapsedClock * 8) * 0.08;
    } else if (this.osmoticState === 'salty') {
      tintColor = PALETTE.warnRed;
      tintAlpha = 0.36 + Math.sin(this.elapsedClock * 10) * 0.1;
    } else if (this.osmoticState === 'sugary') {
      tintColor = PALETTE.sugarGold;
      tintAlpha = 0.38;
    } else if (this.osmoticState === 'building') {
      tintColor = this.saltCount >= this.sugarCount ? PALETTE.saltBlue : PALETTE.sugarGold;
      tintAlpha = 0.26;
    }

    g.fillStyle(tintColor, tintAlpha);
    g.fillCircle(L.beakerX, L.beakerY, innerR);

    // Swirling dissolved crystals inside beaker
    for (const c of this.beakerCrystals) {
      c.angle += c.speed * dt;
      const cx = L.beakerX + Math.cos(c.angle) * innerR * c.distFrac;
      const cy = L.beakerY + Math.sin(c.angle) * innerR * c.distFrac;
      const col = c.kind === 'salt' ? PALETTE.saltBlue : PALETTE.sugarGold;
      g.fillStyle(col, 0.92);
      g.lineStyle(1.5, 0xffffff, 0.85);
      if (c.kind === 'salt') {
        g.fillRect(cx - c.size * 0.5, cy - c.size * 0.5, c.size, c.size);
        g.strokeRect(cx - c.size * 0.5, cy - c.size * 0.5, c.size, c.size);
      } else {
        g.fillCircle(cx, cy, c.size * 0.58);
        g.strokeCircle(cx, cy, c.size * 0.58);
      }
    }

    // Molar ratio indicator dots right inside beaker top-arc
    const target = this.currentRecipe;
    const orsDone = this.orsCompleted >= this.currentRound.orsRecipes.length;
    if (!orsDone) {
      const dotR = Math.max(5, L.beakerR * 0.055);
      const spacing = dotR * 2.7;
      // Salt dots (left row)
      const saltRowY = L.beakerY - L.beakerR * 0.24;
      const saltStartX = L.beakerX - ((target.salt - 1) * spacing) * 0.5;
      for (let i = 0; i < target.salt; i++) {
        const filled = i < this.saltCount;
        g.fillStyle(filled ? PALETTE.saltBlue : 0xffffff, filled ? 0.95 : 0.55);
        g.lineStyle(2, 0x0f3542, 0.85);
        g.fillCircle(saltStartX + i * spacing, saltRowY, dotR);
        g.strokeCircle(saltStartX + i * spacing, saltRowY, dotR);
      }
      // Sugar dots (right/lower row)
      const sugarRowY = L.beakerY + L.beakerR * 0.14;
      const sugarStartX = L.beakerX - ((target.sugar - 1) * spacing) * 0.5;
      for (let i = 0; i < target.sugar; i++) {
        const filled = i < this.sugarCount;
        g.fillStyle(filled ? PALETTE.sugarGold : 0xffffff, filled ? 0.95 : 0.55);
        g.lineStyle(2, 0x0f3542, 0.85);
        g.fillCircle(sugarStartX + i * spacing, sugarRowY, dotR);
        g.strokeCircle(sugarStartX + i * spacing, sugarRowY, dotR);
      }
    }
  }

  private renderScopeLens(): void {
    const g = this.scopeGfx;
    const L = this.layout;
    g.clear();

    // Microscope circular viewport backdrop
    let bgCol = 0xdffcf7;
    let rimCol = 0x157a8c;
    if (this.osmoticState === 'balanced' || this.orsCelebrateTimer > 0) {
      bgCol = 0xb9ffea;
      rimCol = 0x10b981;
    } else if (this.osmoticState === 'salty') {
      bgCol = 0xffe0dc;
      rimCol = 0xe53e3e;
    }

    g.fillStyle(bgCol, 0.94);
    g.fillCircle(L.scopeX, L.scopeY, L.scopeR);
    g.lineStyle(4, rimCol, 1);
    g.strokeCircle(L.scopeX, L.scopeY, L.scopeR);

    // SGLT1 water rush lines when cheering!
    if (this.osmoticState === 'balanced' || this.orsCelebrateTimer > 0) {
      g.lineStyle(2.5, 0x1ad6c4, 0.85);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + this.elapsedClock * 2.2;
        const r1 = L.scopeR * 0.92;
        const r2 = L.scopeR * 0.52;
        g.beginPath();
        g.moveTo(L.scopeX + Math.cos(a) * r1, L.scopeY + Math.sin(a) * r1);
        g.lineTo(L.scopeX + Math.cos(a) * r2, L.scopeY + Math.sin(a) * r2);
        g.strokePath();
      }
    }
  }

  private renderBioluminescentLayer(): void {
    const g = this.glowGfx;
    const L = this.layout;
    g.clear();

    const darkBoost = this.darknessAlpha;

    // 1. Open soap attachment slots around each virus (always subtly visible, bright neon in power cut!)
    for (const v of this.viruses) {
      if (v.ripping) continue;

      if (darkBoost > 0.08) {
        // Bioluminescent viral lipid coat halo in the dark
        g.lineStyle(4, PALETTE.virusCoral, darkBoost * 0.95);
        g.strokeCircle(v.x, v.y, v.radius * 0.98);
        g.fillStyle(PALETTE.virusCoral, darkBoost * 0.24);
        g.fillCircle(v.x, v.y, v.radius * 0.85);
      }

      const isHovered = this.dragKind === 'soap' && this.hoverVirusId === v.id;
      for (let i = 0; i < v.slotCount; i++) {
        const a = v.angle + (i / v.slotCount) * Math.PI * 2;
        const sx = v.x + Math.cos(a) * (v.radius * 1.18);
        const sy = v.y + Math.sin(a) * (v.radius * 1.18);

        if (v.filledSlots[i]) {
          // Glowing attached soap head during power cut
          if (darkBoost > 0.08) {
            g.fillStyle(PALETTE.tealGlow, darkBoost * 0.95);
            g.fillCircle(sx, sy, 8);
            g.lineStyle(3, PALETTE.sugarGold, darkBoost * 0.9);
            g.beginPath();
            g.moveTo(sx, sy);
            g.lineTo(v.x + Math.cos(a) * (v.radius * 0.72), v.y + Math.sin(a) * (v.radius * 0.72));
            g.strokePath();
          }
        } else {
          const isTargetSlot = isHovered && this.hoverSlotIndex === i;
          const pulse = 1 + Math.sin(this.elapsedClock * 6 + i) * 0.18;
          const slotR = (isTargetSlot ? 10 : 6.5) * pulse;
          const alpha = isTargetSlot ? 0.98 : Math.max(0.55, darkBoost * 0.95);
          g.lineStyle(2.5, isTargetSlot ? PALETTE.tealGlow : 0xff6e9c, alpha);
          g.strokeCircle(sx, sy, slotR);
          if (isTargetSlot || darkBoost > 0.2) {
            g.fillStyle(isTargetSlot ? PALETTE.tealGlow : 0xff9ec0, alpha * 0.45);
            g.fillCircle(sx, sy, slotR * 0.65);
          }
        }
      }
    }

    // 2. Drag guide line & highlight
    if (this.dragKind === 'soap' && this.hoverVirusId !== null) {
      const target = this.viruses.find((v) => v.id === this.hoverVirusId);
      if (target) {
        g.lineStyle(3, PALETTE.tealGlow, 0.85);
        g.beginPath();
        g.moveTo(this.dragX, this.dragY);
        g.lineTo(target.x, target.y);
        g.strokePath();
      }
    } else if (this.dragKind === 'salt' || this.dragKind === 'sugar') {
      const col = this.dragKind === 'salt' ? PALETTE.saltBlue : PALETTE.sugarGold;
      g.lineStyle(3, col, 0.75);
      g.strokeCircle(L.beakerX, L.beakerY, L.beakerR * 0.95);
    }

    // 3. Full bioluminescent chemical cues when power cut is active!
    if (darkBoost > 0.08) {
      // Petri dish rim glow
      g.lineStyle(3, PALETTE.virusCoral, darkBoost * 0.55);
      g.strokeCircle(L.petriX, L.petriY, L.petriR * 0.98);

      // Soap tray glow
      g.lineStyle(3.5, PALETTE.tealGlow, darkBoost * 0.92);
      g.strokeRoundedRect(
        L.soapTrayX - L.soapTrayW * 0.5,
        L.soapTrayY - L.soapTrayH * 0.5,
        L.soapTrayW,
        L.soapTrayH,
        16,
      );
      for (const s of this.soapTraySprites) {
        g.fillStyle(PALETTE.tealGlow, darkBoost * 0.75);
        g.fillCircle(s.x - 14, s.y, 9);
        g.lineStyle(3, PALETTE.sugarGold, darkBoost * 0.75);
        g.beginPath();
        g.moveTo(s.x - 5, s.y);
        g.lineTo(s.x + 18, s.y);
        g.strokePath();
      }

      // Salt jar electric-blue glow
      g.lineStyle(4, PALETTE.saltBlue, darkBoost * 0.96);
      g.strokeCircle(L.saltX, L.saltY, L.jarR * 1.05);
      g.fillStyle(PALETTE.saltBlue, darkBoost * 0.35);
      g.fillCircle(L.saltX, L.saltY, L.jarR * 0.85);

      // Sugar jar warm-gold glow
      g.lineStyle(4, PALETTE.sugarGold, darkBoost * 0.96);
      g.strokeCircle(L.sugarX, L.sugarY, L.jarR * 1.05);
      g.fillStyle(PALETTE.sugarGold, darkBoost * 0.35);
      g.fillCircle(L.sugarX, L.sugarY, L.jarR * 0.85);

      // Rinse button glow
      g.lineStyle(2.5, PALETTE.waterClear, darkBoost * 0.8);
      g.strokeRoundedRect(L.rinseX - L.rinseW * 0.5, L.rinseY - L.rinseH * 0.5, L.rinseW, L.rinseH, 13);

      // Beaker osmotic glow & glowing molar ratio dots (readable in total darkness!)
      let beakerGlowCol: number = PALETTE.waterClear;
      if (this.osmoticState === 'balanced' || this.orsCelebrateTimer > 0) beakerGlowCol = PALETTE.mintSuccess;
      else if (this.osmoticState === 'salty') beakerGlowCol = PALETTE.warnRed;
      else if (this.osmoticState === 'sugary') beakerGlowCol = PALETTE.sugarGold;

      g.lineStyle(4, beakerGlowCol, darkBoost * 0.92);
      g.strokeCircle(L.beakerX, L.beakerY, L.beakerR * 0.95);
      g.fillStyle(beakerGlowCol, darkBoost * 0.2);
      g.fillCircle(L.beakerX, L.beakerY, L.beakerR * 0.78);

      const target = this.currentRecipe;
      const orsDone = this.orsCompleted >= this.currentRound.orsRecipes.length;
      if (!orsDone) {
        const dotR = Math.max(6, L.beakerR * 0.06);
        const spacing = dotR * 2.8;
        const saltRowY = L.beakerY - L.beakerR * 0.24;
        const saltStartX = L.beakerX - ((target.salt - 1) * spacing) * 0.5;
        for (let i = 0; i < target.salt; i++) {
          const filled = i < this.saltCount;
          g.lineStyle(2.5, PALETTE.saltBlue, darkBoost * 0.95);
          if (filled) {
            g.fillStyle(PALETTE.saltBlue, darkBoost * 0.98);
            g.fillCircle(saltStartX + i * spacing, saltRowY, dotR);
          }
          g.strokeCircle(saltStartX + i * spacing, saltRowY, dotR);
        }

        const sugarRowY = L.beakerY + L.beakerR * 0.14;
        const sugarStartX = L.beakerX - ((target.sugar - 1) * spacing) * 0.5;
        for (let i = 0; i < target.sugar; i++) {
          const filled = i < this.sugarCount;
          g.lineStyle(2.5, PALETTE.sugarGold, darkBoost * 0.95);
          if (filled) {
            g.fillStyle(PALETTE.sugarGold, darkBoost * 0.98);
            g.fillCircle(sugarStartX + i * spacing, sugarRowY, dotR);
          }
          g.strokeCircle(sugarStartX + i * spacing, sugarRowY, dotR);
        }
      }

      // Microscope cell zoom bioluminescent ring
      g.lineStyle(3.5, beakerGlowCol, darkBoost * 0.88);
      g.strokeCircle(L.scopeX, L.scopeY, L.scopeR);
    }
  }

  private spawnBurst(x: number, y: number, color: number, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.45 + Math.random() * 0.75);
      const maxLife = 0.35 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        radius: 3 + Math.random() * 4.5,
        color,
        alpha: 1,
        life: maxLife,
        maxLife,
        glow: true,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.alpha = p.life / p.maxLife;
    }
  }

  private renderParticles(): void {
    const g = this.fxGfx;
    g.clear();
    for (const p of this.particles) {
      g.fillStyle(p.color, p.alpha);
      g.fillCircle(p.x, p.y, p.radius * (0.5 + 0.5 * p.alpha));
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color,
        stroke: '#ffffff',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(50);

    this.tweens.add({
      targets: t,
      y: y - 42,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private updateLabels(): void {
    const cfg = this.currentRound;
    this.petriHeaderText.setText(`VIRAL DISH  •  ${this.virusesCleared}/${cfg.virusesTarget} CAGED`);

    const orsTotal = cfg.orsRecipes.length;
    if (this.orsCompleted >= orsTotal) {
      this.beakerHeaderText.setText(`ORS BEAKER  •  ${orsTotal}/${orsTotal} DONE!`);
      this.ratioText.setText('HYDRATION LOCKED IN!');
    } else {
      const rec = this.currentRecipe;
      this.beakerHeaderText.setText(`ORS BEAKER  •  BATCH ${this.orsCompleted + 1}/${orsTotal}`);
      this.ratioText.setText(`Na+ ${this.saltCount}/${rec.salt}   •   GLU ${this.sugarCount}/${rec.sugar}`);
    }
  }

  private checkRoundWin(): void {
    const cfg = this.currentRound;
    if (this.virusesCleared >= cfg.virusesTarget && this.orsCompleted >= cfg.orsRecipes.length) {
      const timeBonus = Math.ceil(this.timeLeft) * 10;
      this.score += timeBonus;
      this.powerCutActive = false;
      this.darknessAlpha = 0;
      this.darknessRect.setAlpha(0);

      if (this.score > this.highScore) {
        this.highScore = this.score;
        void saveState(SAVE_KEY, { highScore: this.highScore });
      }

      labAudio.playSfx('sfx_cheer');
      if (this.roundIndex + 1 >= ROUNDS.length) {
        this.screen = 'victory';
      } else {
        this.screen = 'roundclear';
      }
      this.emitState();
    }
  }

  private handleGameOver(): void {
    this.screen = 'gameover';
    this.powerCutActive = false;
    this.darknessAlpha = 0;
    this.darknessRect.setAlpha(0);
    labAudio.playSfx('sfx_warn');

    if (this.score > this.highScore) {
      this.highScore = this.score;
      void saveState(SAVE_KEY, { highScore: this.highScore });
    }
    this.emitState();
  }

  private pollGamepad(): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const a = !!pad.buttons[0]?.pressed; // Attach soap
    const x = !!pad.buttons[2]?.pressed; // Salt
    const y = !!pad.buttons[3]?.pressed; // Sugar
    const b = !!pad.buttons[1]?.pressed; // Rinse

    if (a && !this.gamepadPrevA) this.attachSoapAuto();
    if (x && !this.gamepadPrevX) this.addSalt();
    if (y && !this.gamepadPrevY) this.addSugar();
    if (b && !this.gamepadPrevB) this.rinseBeaker();

    this.gamepadPrevA = a;
    this.gamepadPrevX = x;
    this.gamepadPrevY = y;
    this.gamepadPrevB = b;
  }

  public getSnapshot(): GameSnapshot {
    const cfg = this.currentRound;
    const rec = this.currentRecipe;
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      round: cfg.round,
      totalRounds: ROUNDS.length,
      hydration: this.hydration,
      timeLeft: this.timeLeft,
      virusesCleared: this.virusesCleared,
      virusesTarget: cfg.virusesTarget,
      orsCompleted: this.orsCompleted,
      orsTarget: cfg.orsRecipes.length,
      saltCount: this.saltCount,
      sugarCount: this.sugarCount,
      targetSalt: rec.salt,
      targetSugar: rec.sugar,
      osmoticState: this.osmoticState,
      powerCutActive: this.powerCutActive,
      muted: labAudio.isMuted(),
      player: {
        x: Math.round(this.layout?.petriX ?? 0),
        y: Math.round(this.layout?.petriY ?? 0),
      },
    };
  }

  private emitState(): void {
    this.hooks?.onStateChange(this.getSnapshot(), this.currentRound.title);
  }
}
