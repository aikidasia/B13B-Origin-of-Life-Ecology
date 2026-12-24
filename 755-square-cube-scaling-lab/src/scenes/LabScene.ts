import Phaser from 'phaser';
import type { LabAudio } from '../audio';
import {
  DISCOVERIES,
  MAX_LOG_SIZE,
  MIN_LOG_SIZE,
  ORGANISM_MAP,
  clampSizeMeters,
  computePhysics,
  formatSize,
} from '../physics';
import type { DiscoveryId, OrganismId, PhysicsSnapshot } from '../types';

interface Raindrop {
  x: number;
  y: number;
  vy: number;
  vx: number;
  radiusPx: number;
  wobblePhase: number;
}

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: number;
  kind: 'frost' | 'heat' | 'spark' | 'phase' | 'splash';
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

export interface LabSceneEvents {
  onStateChange: (
    snapshot: PhysicsSnapshot,
    extras: {
      rainActive: boolean;
      barrierActive: boolean;
      trappedInWater: boolean;
      discoveries: DiscoveryId[];
      score: number;
    },
  ) => void;
  onDiscoveryUnlocked: (id: DiscoveryId, title: string, points: number) => void;
}

export class LabScene extends Phaser.Scene {
  private audio!: LabAudio;
  private callbacks!: LabSceneEvents;

  // Core simulation state
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public organismId: OrganismId = 'human';
  public sizeMeters = 1.75;
  public rainActive = false;
  public barrierActive = false;
  public trappedInWater = false;
  public dropping = false;
  public score = 0;
  public discoveries: DiscoveryId[] = [];
  public physicsSnapshot: PhysicsSnapshot = computePhysics(ORGANISM_MAP.human, 1.75);

  // Chamber layout metrics
  private viewW = 1280;
  private viewH = 720;
  private chamberLeft = 90;
  private chamberRight = 940;
  private chamberTop = 90;
  private floorY = 540;
  private barrierX = 720;

  // Organism motion state
  public orgX = 480;
  public orgY = 540;
  public orgVx = 0;
  public orgVy = 0;
  private orgBaseDisplayH = 190;
  private dropSpeedMs = 0;
  private dropStartY = 140;
  private squashY = 1;
  private squashVel = 0;
  private simTime = 0;
  private lastTickLog = 0;
  private boneCreakCooldown = 0;
  private phaseCooldown = 0;
  private phaseFlash = 0;
  private waterTrapRadius = 0;
  private waterTrapPulse = 0;
  private isDraggingOrg = false;
  private autoTestBarrierDir = 0;

  // Phaser display objects
  private bgImage!: Phaser.GameObjects.Image;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private rulerGfx!: Phaser.GameObjects.Graphics;
  private fxBackGfx!: Phaser.GameObjects.Graphics;
  private organismSprite!: Phaser.GameObjects.Image;
  private phaseEcho1!: Phaser.GameObjects.Image;
  private phaseEcho2!: Phaser.GameObjects.Image;
  private fxFrontGfx!: Phaser.GameObjects.Graphics;
  private rulerLabels: Phaser.GameObjects.Text[] = [];
  private caliperText!: Phaser.GameObjects.Text;
  private refLabelText!: Phaser.GameObjects.Text;
  private dropSpeedText!: Phaser.GameObjects.Text;
  private barrierLabelText!: Phaser.GameObjects.Text;

  // Dynamic pools
  private raindrops: Raindrop[] = [];
  private particles: AmbientParticle[] = [];
  private shockwaves: Shockwave[] = [];
  private callouts: FloatingCallout[] = [];
  private rainSpawnAcc = 0;

  // Keyboard
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyR?: Phaser.Input.Keyboard.Key;
  private keyB?: Phaser.Input.Keyboard.Key;
  private keyLeft?: Phaser.Input.Keyboard.Key;
  private keyRight?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;

  constructor() {
    super('LabScene');
  }

  public configure(audio: LabAudio, callbacks: LabSceneEvents, initialDiscoveries: DiscoveryId[]): void {
    this.audio = audio;
    this.callbacks = callbacks;
    this.discoveries = [...initialDiscoveries];
    this.score = this.discoveries.length * 100;
  }

  public preload(): void {
    this.load.image('lab_chamber', 'assets/backgrounds/lab_chamber.png');
    this.load.image('ant', 'assets/sprites/ant.png');
    this.load.image('mouse', 'assets/sprites/mouse.png');
    this.load.image('human', 'assets/sprites/human.png');
    this.load.image('elephant', 'assets/sprites/elephant.png');
    this.load.image('whale', 'assets/sprites/whale.png');
  }

  public create(): void {
    // Reset per-run flags cleanly
    this.raindrops = [];
    this.particles = [];
    this.shockwaves = [];
    this.callouts = [];
    this.dropping = false;
    this.trappedInWater = false;
    this.isDraggingOrg = false;
    this.autoTestBarrierDir = 0;
    this.squashY = 1;
    this.squashVel = 0;

    // Chamber backdrop
    this.bgImage = this.add.image(0, 0, 'lab_chamber').setOrigin(0.5, 0.5).setDepth(0);

    // Layered graphics for logarithmic grid, laser rulers, back effects, and front effects
    this.gridGfx = this.add.graphics().setDepth(1);
    this.rulerGfx = this.add.graphics().setDepth(2);
    this.fxBackGfx = this.add.graphics().setDepth(3);

    // Phase ghost echoes (visible in microscopic quantum regime)
    this.phaseEcho1 = this.add.image(0, 0, 'human').setDepth(4).setAlpha(0);
    this.phaseEcho2 = this.add.image(0, 0, 'human').setDepth(4).setAlpha(0);

    // Main organism sprite
    this.organismSprite = this.add.image(0, 0, 'human').setDepth(5);

    // Foreground water droplets, fracture bolts, barrier, shockwaves
    this.fxFrontGfx = this.add.graphics().setDepth(6);

    // Ruler text labels (5 dynamic tick readouts)
    this.rulerLabels = [];
    for (let i = 0; i < 5; i++) {
      const t = this.add
        .text(0, 0, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#7dd3fc',
        })
        .setDepth(7)
        .setOrigin(0, 0.5);
      this.rulerLabels.push(t);
    }

    this.caliperText = this.add
      .text(0, 0, '1.75 m', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#2dd4bf',
        backgroundColor: 'rgba(11,18,36,0.82)',
        padding: { x: 6, y: 3 },
      })
      .setDepth(8)
      .setOrigin(0.5, 1);

    this.refLabelText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#94a3b8',
      })
      .setDepth(7)
      .setOrigin(0.5, 1);

    this.dropSpeedText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#fbbf24',
        backgroundColor: 'rgba(11,18,36,0.85)',
        padding: { x: 6, y: 3 },
      })
      .setDepth(9)
      .setOrigin(0, 0.5)
      .setVisible(false);

    this.barrierLabelText = this.add
      .text(0, 0, 'MATTER BARRIER', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#c4b5fd',
        backgroundColor: 'rgba(11,18,36,0.82)',
        padding: { x: 5, y: 2 },
      })
      .setDepth(8)
      .setOrigin(0.5, 1)
      .setVisible(false);

    // Input bindings
    if (this.input.keyboard) {
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyR = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
      this.keyB = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.B);
      this.keyLeft = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
      this.keyRight = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    }

    // Pointer interaction inside the chamber: drag or tap to move organism horizontally
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      this.audio?.unlockAndStartBgm();
      if (pointer.x >= this.chamberLeft && pointer.x <= this.chamberRight && pointer.y <= this.floorY + 30) {
        this.isDraggingOrg = true;
        this.autoTestBarrierDir = 0;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isDraggingOrg && pointer.isDown && this.screen === 'playing') {
        const targetX = Phaser.Math.Clamp(pointer.x, this.chamberLeft + 45, this.chamberRight - 45);
        this.orgVx = (targetX - this.orgX) * 12;
      }
    });

    this.input.on('pointerup', () => {
      this.isDraggingOrg = false;
    });

    this.handleResize(this.scale.gameSize);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.applyOrganismTexture();
    this.recomputePhysics(false);
    this.orgX = (this.chamberLeft + this.chamberRight) * 0.48;
    this.orgY = this.floorY;
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.viewW = Math.max(320, gameSize.width);
    this.viewH = Math.max(240, gameSize.height);

    // Cover background smoothly
    if (this.bgImage) {
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5);
      const scaleX = this.viewW / this.bgImage.width;
      const scaleY = this.viewH / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    // Reserve safe regions for HUD top, right telemetry panel, and bottom dock
    const rightReserve = this.viewW < 900 ? 236 : 292;
    const bottomReserve = this.viewH < 460 ? 128 : 158;
    const topReserve = this.viewH < 460 ? 58 : 74;

    this.chamberLeft = Math.max(66, this.viewW * 0.065);
    this.chamberRight = Math.max(this.chamberLeft + 200, this.viewW - rightReserve);
    this.chamberTop = topReserve;
    this.floorY = Math.max(this.chamberTop + 140, this.viewH - bottomReserve);
    this.barrierX = this.chamberLeft + (this.chamberRight - this.chamberLeft) * 0.68;

    const chamberH = this.floorY - this.chamberTop;
    this.orgBaseDisplayH = Phaser.Math.Clamp(chamberH * 0.44, 110, 225);

    this.orgX = Phaser.Math.Clamp(this.orgX, this.chamberLeft + 55, this.chamberRight - 55);
    if (!this.dropping && !this.trappedInWater) {
      this.orgY = this.floorY;
    }
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.audio?.unlockAndStartBgm();
    this.audio?.playSfx('select', { volume: 0.65 });
    this.emitState();
  }

  public selectOrganism(id: OrganismId): void {
    if (!ORGANISM_MAP[id]) return;
    this.organismId = id;
    const spec = ORGANISM_MAP[id];
    this.sizeMeters = spec.naturalSizeMeters;
    this.trappedInWater = false;
    this.dropping = false;
    this.orgVy = 0;
    this.orgVx = 0;
    this.orgY = this.floorY;
    this.orgX = this.chamberLeft + (this.chamberRight - this.chamberLeft) * 0.42;
    this.squashY = 0.88;
    this.squashVel = 2.4;

    this.applyOrganismTexture();
    this.recomputePhysics(true);
    this.audio?.playSfx('select', { volume: 0.7 });
    this.spawnCallout(`${spec.name.toUpperCase()} LOADED`, spec.accentHex);
  }

  public setScaleLog(logVal: number): void {
    const clampedLog = Phaser.Math.Clamp(logVal, MIN_LOG_SIZE, MAX_LOG_SIZE);
    this.setScaleMeters(Math.pow(10, clampedLog));
  }

  public setScaleMeters(meters: number): void {
    const clamped = clampSizeMeters(meters);
    this.sizeMeters = clamped;
    const logVal = Math.log10(clamped);

    if (Math.abs(logVal - this.lastTickLog) >= 0.085) {
      this.lastTickLog = logVal;
      const rate = 0.75 + ((logVal - MIN_LOG_SIZE) / (MAX_LOG_SIZE - MIN_LOG_SIZE)) * 0.65;
      this.audio?.playSfx('tick', { volume: 0.35, rate, minGapMs: 42 });
    }

    // Burst free from water trap if scaled above 1.2 cm!
    if (this.trappedInWater && clamped >= 0.012) {
      this.trappedInWater = false;
      this.audio?.playSfx('rain_plop', { volume: 0.7, rate: 0.75 });
      this.spawnShockwave(this.orgX, this.orgY - 50, 110, 0x38bdf8);
      this.spawnCallout('BROKE SURFACE TENSION!', '#38bdf8');
    }

    this.recomputePhysics(true);
  }

  public snapToBaseline(): void {
    const spec = ORGANISM_MAP[this.organismId];
    this.setScaleMeters(spec.naturalSizeMeters);
    this.audio?.playSfx('select', { volume: 0.55, rate: 1.15 });
    this.spawnCallout(`BASELINE: ${formatSize(spec.naturalSizeMeters)}`, '#2dd4bf');
  }

  public triggerDrop(): void {
    if (this.screen !== 'playing') return;
    this.trappedInWater = false;
    this.dropping = true;
    this.dropStartY = this.chamberTop + 48;
    this.orgY = this.dropStartY;
    this.orgVy = 0;
    this.dropSpeedMs = 0;
    this.audio?.playSfx('whoosh', { volume: 0.65 });
    this.emitState();
  }

  public toggleRain(force?: boolean): void {
    this.rainActive = typeof force === 'boolean' ? force : !this.rainActive;
    if (!this.rainActive) {
      this.trappedInWater = false;
      this.raindrops = [];
    } else {
      this.audio?.playSfx('rain_plop', { volume: 0.55 });
    }
    this.emitState();
  }

  public toggleBarrier(force?: boolean): void {
    this.barrierActive = typeof force === 'boolean' ? force : !this.barrierActive;
    if (this.barrierActive) {
      // Position organism on the left and glide toward the barrier to demonstrate collision vs quantum tunneling!
      if (this.orgX > this.barrierX - 60) {
        this.orgX = this.chamberLeft + (this.chamberRight - this.chamberLeft) * 0.32;
      }
      this.autoTestBarrierDir = 1;
      this.audio?.playSfx('select', { volume: 0.55, rate: 1.25 });
    } else {
      this.autoTestBarrierDir = 0;
    }
    this.emitState();
  }

  public resetLab(): void {
    this.discoveries = [];
    this.score = 0;
    this.rainActive = false;
    this.barrierActive = false;
    this.trappedInWater = false;
    this.dropping = false;
    this.raindrops = [];
    this.selectOrganism('human');
    this.spawnCallout('LAB RESET', '#38bdf8');
  }

  private applyOrganismTexture(): void {
    const spec = ORGANISM_MAP[this.organismId];
    if (!this.organismSprite) return;
    this.organismSprite.setTexture(spec.spriteKey).setOrigin(0.5, spec.originY);
    this.phaseEcho1.setTexture(spec.spriteKey).setOrigin(0.5, spec.originY);
    this.phaseEcho2.setTexture(spec.spriteKey).setOrigin(0.5, spec.originY);
  }

  private recomputePhysics(checkDiscoveries: boolean): void {
    const spec = ORGANISM_MAP[this.organismId];
    this.physicsSnapshot = computePhysics(spec, this.sizeMeters);

    if (checkDiscoveries && this.screen === 'playing') {
      // Bus-Sized Ant Collapse
      if (this.organismId === 'ant' && this.sizeMeters >= 5.0 && this.physicsSnapshot.boneState === 'collapse') {
        this.unlockDiscovery('bus_sized_ant');
      }
      // Mouse-Sized Whale Hypothermia
      if (this.organismId === 'whale' && this.sizeMeters <= 0.1 && this.physicsSnapshot.thermalState === 'hypothermia') {
        this.unlockDiscovery('mouse_sized_whale');
      }
    }

    this.emitState();
  }

  private unlockDiscovery(id: DiscoveryId): void {
    if (this.discoveries.includes(id)) return;
    const spec = DISCOVERIES.find((d) => d.id === id);
    if (!spec) return;
    this.discoveries.push(id);
    this.score += spec.points;
    this.audio?.playSfx('discovery', { volume: 0.85 });
    this.callbacks?.onDiscoveryUnlocked(id, spec.title, spec.points);
    this.emitState();
  }

  private emitState(): void {
    this.callbacks?.onStateChange(this.physicsSnapshot, {
      rainActive: this.rainActive,
      barrierActive: this.barrierActive,
      trappedInWater: this.trappedInWater,
      discoveries: [...this.discoveries],
      score: this.score,
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;
    this.boneCreakCooldown = Math.max(0, this.boneCreakCooldown - dt);
    this.phaseCooldown = Math.max(0, this.phaseCooldown - dt);
    this.phaseFlash = Math.max(0, this.phaseFlash - dt * 2.2);

    // Keyboard shortcuts when playing
    if (this.screen === 'playing') {
      if (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) {
        this.triggerDrop();
      }
      if (this.keyR && Phaser.Input.Keyboard.JustDown(this.keyR)) {
        this.toggleRain();
      }
      if (this.keyB && Phaser.Input.Keyboard.JustDown(this.keyB)) {
        this.toggleBarrier();
      }

      const moveLeft = (this.keyLeft?.isDown ?? false) || (this.keyA?.isDown ?? false);
      const moveRight = (this.keyRight?.isDown ?? false) || (this.keyD?.isDown ?? false);
      if (moveLeft) {
        this.orgVx = -240;
        this.autoTestBarrierDir = 0;
      } else if (moveRight) {
        this.orgVx = 240;
        this.autoTestBarrierDir = 0;
      } else if (this.autoTestBarrierDir !== 0) {
        this.orgVx = this.autoTestBarrierDir * 195;
      } else if (!this.isDraggingOrg) {
        this.orgVx *= Math.pow(0.001, dt);
      }
    }

    // Horizontal movement & Matter Barrier collision / Quantum Phase-Through
    const prevX = this.orgX;
    this.orgX += this.orgVx * dt;
    const minX = this.chamberLeft + 52;
    const maxX = this.chamberRight - 52;
    if (this.orgX < minX) {
      this.orgX = minX;
      this.orgVx = Math.max(0, this.orgVx);
      if (this.autoTestBarrierDir < 0) this.autoTestBarrierDir = 0;
    } else if (this.orgX > maxX) {
      this.orgX = maxX;
      this.orgVx = Math.min(0, this.orgVx);
      if (this.autoTestBarrierDir > 0) this.autoTestBarrierDir = 0;
    }

    if (this.barrierActive) {
      const crossedRight = prevX < this.barrierX && this.orgX >= this.barrierX - 28;
      const crossedLeft = prevX > this.barrierX && this.orgX <= this.barrierX + 28;
      if (crossedRight || crossedLeft) {
        if (this.physicsSnapshot.quantumPhaseActive) {
          // Quantum Phase-Through!
          if (this.phaseCooldown <= 0) {
            this.phaseCooldown = 0.85;
            this.phaseFlash = 1.0;
            this.audio?.playSfx('phase', { volume: 0.78 });
            this.spawnShockwave(this.barrierX, this.orgY - 60, 115, 0xa78bfa);
            this.spawnParticles(this.barrierX, this.orgY - 60, 14, 'phase');
            this.spawnCallout('QUANTUM TUNNELING!', '#c4b5fd');
            this.unlockDiscovery('quantum_tunneling');
          }
          // Let it pass smoothly past barrier then stop auto-glide
          if (this.autoTestBarrierDir > 0 && this.orgX > this.barrierX + 75) {
            this.autoTestBarrierDir = 0;
          }
        } else {
          // Solid collision!
          this.orgX = crossedRight ? this.barrierX - 30 : this.barrierX + 30;
          this.orgVx = crossedRight ? -130 : 130;
          this.autoTestBarrierDir = 0;
          this.squashY = 1.08;
          this.audio?.playSfx('impact_soft', { volume: 0.55, rate: 1.35 });
          this.spawnParticles(this.barrierX, this.orgY - 55, 8, 'spark');
          this.spawnCallout('BLOCKED — SHRINK TO ≤ 2.5 mm', '#38bdf8');
        }
      }
    }

    // Vertical Drop Test physics
    if (this.dropping) {
      const vt = this.physicsSnapshot.terminalVelocityMs;
      const g = 9.81;
      // Realistic air-drag ODE: dv/dt = g * (1 - (v/vt)^2)
      const accel = g * Math.max(0, 1 - Math.pow(this.dropSpeedMs / Math.max(0.5, vt), 2));
      this.dropSpeedMs = Math.min(vt, this.dropSpeedMs + accel * dt * 2.8);

      // Map physical fall speed into dramatic, readable chamber pixels/sec
      const pxPerSec = 90 + Math.pow(this.dropSpeedMs, 0.82) * 28;
      this.orgVy = pxPerSec;
      this.orgY += this.orgVy * dt;

      if (this.orgY >= this.floorY) {
        this.orgY = this.floorY;
        this.dropping = false;
        this.orgVy = 0;
        this.handleDropImpact(this.dropSpeedMs);
      }
    } else if (this.trappedInWater) {
      // Bob gently inside giant surface-tension orb
      this.waterTrapPulse += dt * 3.8;
      const targetY = this.floorY - 38 + Math.sin(this.waterTrapPulse) * 12;
      this.orgY = Phaser.Math.Linear(this.orgY, targetY, Math.min(1, dt * 6));
    } else {
      this.orgY = Phaser.Math.Linear(this.orgY, this.floorY, Math.min(1, dt * 12));
    }

    // Springy squash & stretch recovery
    const targetSquash = this.physicsSnapshot.boneState === 'collapse' ? 0.66 : this.physicsSnapshot.boneState === 'strain' ? 0.88 : 1.0;
    const springF = (targetSquash - this.squashY) * 110;
    this.squashVel = (this.squashVel + springF * dt) * Math.pow(0.02, dt);
    this.squashY += this.squashVel * dt;

    // Periodic bone-strain creak audio when in collapse
    if (this.screen === 'playing' && this.physicsSnapshot.boneState === 'collapse' && this.boneCreakCooldown <= 0) {
      this.boneCreakCooldown = 2.6;
      this.audio?.playSfx('bone_creak', { volume: 0.45, jitter: 0.08 });
      this.spawnParticles(this.orgX, this.orgY - 26, 4, 'spark');
    }

    // Ambient thermal & quantum particles
    if (this.physicsSnapshot.thermalState === 'hypothermia' && Math.random() < dt * 11) {
      this.spawnParticles(this.orgX + Phaser.Math.Between(-55, 55), this.orgY - Phaser.Math.Between(20, 120), 1, 'frost');
    } else if (this.physicsSnapshot.thermalState === 'overheat' && Math.random() < dt * 14) {
      this.spawnParticles(this.orgX + Phaser.Math.Between(-55, 55), this.orgY - Phaser.Math.Between(15, 110), 1, 'heat');
    }
    if (this.physicsSnapshot.quantumPhaseActive && Math.random() < dt * 10) {
      this.spawnParticles(this.orgX + Phaser.Math.Between(-45, 45), this.orgY - Phaser.Math.Between(20, 100), 1, 'phase');
    }

    // Rainstorm simulation
    this.updateRain(dt);
    this.updateParticles(dt);
    this.updateShockwaves(dt);
    this.updateCallouts(dt);

    // Render all visual layers
    this.renderChamberAndOrganism();
  }

  private handleDropImpact(impactSpeedMs: number): void {
    const heavy = impactSpeedMs >= 42;
    const tinySafe = this.sizeMeters < 0.01;

    if (tinySafe) {
      this.squashY = 0.86;
      this.squashVel = 1.6;
      this.audio?.playSfx('impact_soft', { volume: 0.65 });
      this.spawnShockwave(this.orgX, this.floorY, 55, 0x2dd4bf);
      this.spawnCallout(`SAFE LANDING (${impactSpeedMs.toFixed(1)} m/s)`, '#2dd4bf');
      this.unlockDiscovery('featherweight_fall');
    } else if (heavy) {
      this.squashY = 0.56;
      this.squashVel = 3.2;
      this.audio?.playSfx('impact_heavy', { volume: 0.85 });
      this.cameras.main.shake(260, Math.min(0.018, 0.005 + impactSpeedMs * 0.00008));
      this.spawnShockwave(this.orgX, this.floorY, 170, 0xfb7185);
      this.spawnParticles(this.orgX, this.floorY - 6, 16, 'spark');
      this.spawnCallout(`MASSIVE IMPACT (${impactSpeedMs.toFixed(0)} m/s)!`, '#fb7185');
      if (this.sizeMeters >= 15.0) {
        this.unlockDiscovery('colossal_impact');
      }
    } else {
      this.squashY = 0.76;
      this.squashVel = 2.4;
      this.audio?.playSfx('impact_soft', { volume: 0.72, rate: 0.8 });
      this.spawnShockwave(this.orgX, this.floorY, 95, 0xfbbf24);
      this.spawnCallout(`IMPACT: ${impactSpeedMs.toFixed(1)} m/s`, '#fbbf24');
    }

    this.emitState();
  }

  private updateRain(dt: number): void {
    if (this.rainActive) {
      // Real raindrop diameter is ~3 mm; render proportionally to chamber scale!
      const dropletScalePx = Phaser.Math.Clamp((0.003 / this.sizeMeters) * (this.orgBaseDisplayH * 0.55), 3, 120);
      const spawnRate = dropletScalePx > 28 ? 2.2 : 24;
      this.rainSpawnAcc += dt * spawnRate;

      while (this.rainSpawnAcc >= 1) {
        this.rainSpawnAcc -= 1;
        this.raindrops.push({
          x: Phaser.Math.Between(Math.round(this.chamberLeft + 30), Math.round(this.chamberRight - 30)),
          y: this.chamberTop - dropletScalePx,
          vy: dropletScalePx > 28 ? Phaser.Math.Between(180, 260) : Phaser.Math.Between(520, 760),
          vx: Phaser.Math.Between(-25, 25),
          radiusPx: dropletScalePx * Phaser.Math.FloatBetween(0.82, 1.18),
          wobblePhase: Math.random() * Math.PI * 2,
        });
      }
    }

    for (let i = this.raindrops.length - 1; i >= 0; i--) {
      const d = this.raindrops[i];
      d.y += d.vy * dt;
      d.x += d.vx * dt;
      d.wobblePhase += dt * 6;

      // Check interaction with organism
      const orgCenterY = this.orgY - this.orgBaseDisplayH * 0.35;
      const dist = Phaser.Math.Distance.Between(d.x, d.y, this.orgX, orgCenterY);

      if (this.physicsSnapshot.surfaceTensionHazard && d.radiusPx >= 24 && dist < d.radiusPx + 32) {
        if (!this.trappedInWater) {
          this.trappedInWater = true;
          this.waterTrapRadius = Math.max(72, Math.min(115, d.radiusPx * 1.15));
          this.audio?.playSfx('rain_plop', { volume: 0.85, rate: 0.7 });
          this.spawnShockwave(this.orgX, orgCenterY, 105, 0x38bdf8);
          this.spawnCallout('TRAPPED BY SURFACE TENSION!', '#38bdf8');
          this.unlockDiscovery('surface_tension_trap');
          this.emitState();
        }
        this.raindrops.splice(i, 1);
        continue;
      }

      if (d.y >= this.floorY) {
        if (d.radiusPx >= 16) {
          this.spawnParticles(d.x, this.floorY - 4, 4, 'splash');
        }
        this.raindrops.splice(i, 1);
      }
    }
  }

  private spawnParticles(x: number, y: number, count: number, kind: AmbientParticle['kind']): void {
    const colorMap: Record<AmbientParticle['kind'], number> = {
      frost: 0x7dd3fc,
      heat: 0xfb7185,
      spark: 0xfbbf24,
      phase: 0xc4b5fd,
      splash: 0x38bdf8,
    };
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx:
          kind === 'frost'
            ? Phaser.Math.FloatBetween(-22, 22)
            : kind === 'heat'
              ? Phaser.Math.FloatBetween(-28, 28)
              : Phaser.Math.FloatBetween(-120, 120),
        vy:
          kind === 'frost'
            ? Phaser.Math.FloatBetween(18, 48)
            : kind === 'heat'
              ? Phaser.Math.FloatBetween(-95, -40)
              : Phaser.Math.FloatBetween(-150, -30),
        size: kind === 'heat' ? Phaser.Math.FloatBetween(4, 9) : Phaser.Math.FloatBetween(3, 6),
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.45, 0.95),
        color: colorMap[kind],
        kind,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'spark' || p.kind === 'splash') {
        p.vy += 320 * dt;
      }
    }
  }

  private spawnShockwave(x: number, y: number, maxRadius: number, color: number): void {
    this.shockwaves.push({ x, y, radius: 10, maxRadius, alpha: 0.9, color });
  }

  private updateShockwaves(dt: number): void {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.radius += (s.maxRadius - s.radius) * Math.min(1, dt * 8) + 40 * dt;
      s.alpha -= dt * 2.1;
      if (s.alpha <= 0) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  private spawnCallout(message: string, colorHex: string): void {
    for (const existing of this.callouts) {
      existing.text.y -= 28;
    }
    const t = this.add
      .text(this.orgX, Math.max(this.chamberTop + 44, this.orgY - this.orgBaseDisplayH - 22), message, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: colorHex,
        backgroundColor: 'rgba(11, 18, 36, 0.85)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);
    this.callouts.push({ text: t, vy: -34, life: 0, maxLife: 1.7 });
  }

  private updateCallouts(dt: number): void {
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life += dt;
      c.text.y += c.vy * dt;
      c.text.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
      if (c.life >= c.maxLife) {
        c.text.destroy();
        this.callouts.splice(i, 1);
      }
    }
  }

  private renderChamberAndOrganism(): void {
    const g = this.gridGfx;
    const r = this.rulerGfx;
    const fb = this.fxBackGfx;
    const ff = this.fxFrontGfx;
    g.clear();
    r.clear();
    fb.clear();
    ff.clear();

    const chamberW = this.chamberRight - this.chamberLeft;
    const chamberH = this.floorY - this.chamberTop;

    // 1. Dynamic Logarithmic Zooming Grid
    const logVal = Math.log10(this.sizeMeters);
    const frac = ((logVal % 1) + 1) % 1; // 0..1 within each order of magnitude
    const majorStep = Phaser.Math.Clamp(36 + (1 - frac) * 76, 36, 112);

    g.fillStyle(0x091124, 0.52);
    g.fillRoundedRect(this.chamberLeft, this.chamberTop, chamberW, chamberH, 12);

    g.lineStyle(1, 0x38bdf8, 0.12);
    for (let x = this.chamberLeft; x <= this.chamberRight; x += majorStep) {
      g.lineBetween(x, this.chamberTop, x, this.floorY);
    }
    for (let y = this.floorY; y >= this.chamberTop; y -= majorStep) {
      g.lineBetween(this.chamberLeft, y, this.chamberRight, y);
    }

    // Chamber frame & laser floor deck
    g.lineStyle(2, 0x38bdf8, 0.42);
    g.strokeRoundedRect(this.chamberLeft, this.chamberTop, chamberW, chamberH, 12);
    g.lineStyle(3, 0x2dd4bf, 0.9);
    g.lineBetween(this.chamberLeft + 2, this.floorY, this.chamberRight - 2, this.floorY);

    // 2. Left Vertical Precision Laser Ruler
    const rulerX = this.chamberLeft - 10;
    r.lineStyle(2, 0x38bdf8, 0.75);
    r.lineBetween(rulerX, this.chamberTop + 10, rulerX, this.floorY);

    // Scale pixels-per-meter so the organism always fits cleanly while the world scales around it
    const orgVisualH = this.orgBaseDisplayH;
    const pxPerMeter = orgVisualH / this.sizeMeters;

    const tickRatios = [0, 0.5, 1.0, 1.5, 2.0];
    for (let i = 0; i < this.rulerLabels.length; i++) {
      const ratio = tickRatios[i];
      const ty = this.floorY - ratio * orgVisualH;
      const lbl = this.rulerLabels[i];
      if (ty >= this.chamberTop + 14 && ty <= this.floorY + 2) {
        r.lineStyle(2, 0x2dd4bf, 0.85);
        r.lineBetween(rulerX - 8, ty, rulerX + 4, ty);
        lbl.setVisible(true);
        lbl.setPosition(10, ty);
        lbl.setText(ratio === 0 ? '0' : formatSize(this.sizeMeters * ratio));
      } else {
        lbl.setVisible(false);
      }
    }

    // 3. Real-World Scale Reference Silhouette (subtle flat-vector comparison bar on left)
    const refObjects: Array<{ name: string; meters: number }> = [
      { name: '3 mm Raindrop', meters: 0.003 },
      { name: '10 cm Coffee Cup', meters: 0.1 },
      { name: '1.8 m Lab Door', meters: 1.8 },
      { name: '12 m City Bus', meters: 12.0 },
    ];
    let bestRef = refObjects[0];
    let bestDiff = Infinity;
    for (const ref of refObjects) {
      const diff = Math.abs(Math.log10(ref.meters) - logVal);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestRef = ref;
      }
    }
    const refPxH = Phaser.Math.Clamp(bestRef.meters * pxPerMeter, 14, chamberH - 36);
    const refX = this.chamberLeft + 52;
    fb.lineStyle(1.5, 0x94a3b8, 0.45);
    fb.fillStyle(0x38bdf8, 0.08);
    fb.fillRoundedRect(refX - 18, this.floorY - refPxH, 36, refPxH, 6);
    fb.strokeRoundedRect(refX - 18, this.floorY - refPxH, 36, refPxH, 6);
    this.refLabelText.setPosition(refX, this.floorY - refPxH - 5);
    this.refLabelText.setText(bestRef.name);

    // 4. Organism Positioning, Breathing, Shiver, Bone Buckle, and Quantum Echoes
    const spec = ORGANISM_MAP[this.organismId];
    const texH = this.organismSprite.height || 512;
    const baseScale = orgVisualH / texH;
    const breathe = 1 + Math.sin(this.simTime * 3.1) * 0.015;

    let jitterX = 0;
    let jitterY = 0;
    let tilt = 0;
    if (this.physicsSnapshot.boneState === 'collapse') {
      jitterX = Math.sin(this.simTime * 48) * 3.2;
      tilt = 0.09 * Math.sin(this.simTime * 11) + 0.06;
    } else if (this.physicsSnapshot.boneState === 'strain') {
      jitterX = Math.sin(this.simTime * 32) * 1.4;
    }
    if (this.physicsSnapshot.thermalState === 'hypothermia') {
      jitterX += Math.sin(this.simTime * 55) * 2.2;
    }

    const scaleX = baseScale * (2 - this.squashY * 0.95) * (this.physicsSnapshot.boneState === 'collapse' ? 1.14 : 1);
    const scaleY = baseScale * this.squashY * breathe;

    this.organismSprite.setPosition(this.orgX + jitterX, this.orgY + jitterY);
    this.organismSprite.setScale(scaleX, scaleY);
    this.organismSprite.setRotation(tilt);

    // Thermal & Quantum visual tint / auras
    const orgCenterY = this.orgY - orgVisualH * 0.42;
    if (this.physicsSnapshot.thermalState === 'hypothermia') {
      this.organismSprite.setTint(0x93c5fd);
      fb.lineStyle(2.5, 0x38bdf8, 0.45 + Math.sin(this.simTime * 5) * 0.15);
      fb.strokeCircle(this.orgX, orgCenterY, orgVisualH * 0.52);
    } else if (this.physicsSnapshot.thermalState === 'overheat') {
      this.organismSprite.setTint(0xfda4af);
      fb.fillStyle(0xfb7185, 0.13 + Math.sin(this.simTime * 8) * 0.05);
      fb.fillCircle(this.orgX, orgCenterY, orgVisualH * 0.56);
    } else {
      this.organismSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    }

    // Quantum phase ghost echoes
    if (this.physicsSnapshot.quantumPhaseActive) {
      const wave = Math.sin(this.simTime * 9) * 18;
      this.organismSprite.setAlpha(0.82 + Math.sin(this.simTime * 16) * 0.12);
      this.phaseEcho1
        .setVisible(true)
        .setPosition(this.orgX - 16 - wave * 0.5, this.orgY)
        .setScale(scaleX, scaleY)
        .setTint(0xa78bfa)
        .setAlpha(0.32 + this.phaseFlash * 0.35);
      this.phaseEcho2
        .setVisible(true)
        .setPosition(this.orgX + 16 + wave * 0.5, this.orgY)
        .setScale(scaleX, scaleY)
        .setTint(0x38bdf8)
        .setAlpha(0.28 + this.phaseFlash * 0.35);

      // Wave-function rings
      fb.lineStyle(2, 0xa78bfa, 0.55);
      fb.strokeCircle(this.orgX, orgCenterY, orgVisualH * (0.48 + Math.sin(this.simTime * 6) * 0.05));
    } else {
      this.organismSprite.setAlpha(1);
      this.phaseEcho1.setVisible(false);
      this.phaseEcho2.setVisible(false);
    }

    // 5. Precision Laser Caliper bracketing the organism
    const caliperTop = this.orgY - orgVisualH * this.squashY;
    const caliperX = this.orgX + orgVisualH * 0.55;
    r.lineStyle(1.5, spec.accentInt, 0.85);
    r.lineBetween(caliperX, caliperTop, caliperX, this.floorY);
    r.lineBetween(caliperX - 8, caliperTop, caliperX + 8, caliperTop);
    r.lineBetween(caliperX - 8, this.floorY, caliperX + 8, this.floorY);
    this.caliperText.setPosition(this.orgX, Math.max(this.chamberTop + 26, caliperTop - 10));
    this.caliperText.setText(formatSize(this.sizeMeters));

    // Drop velocity badge & air-drag lines
    if (this.dropping) {
      this.dropSpeedText.setVisible(true);
      this.dropSpeedText.setPosition(this.orgX + 64, orgCenterY);
      this.dropSpeedText.setText(`↓ ${this.dropSpeedMs.toFixed(1)} m/s`);

      ff.lineStyle(2, 0x38bdf8, 0.55);
      for (let i = -2; i <= 2; i++) {
        const lx = this.orgX + i * 24;
        const len = 18 + this.physicsSnapshot.terminalVelocityRatio * 48;
        ff.lineBetween(lx, caliperTop - 6, lx, caliperTop - 6 - len);
      }
    } else {
      this.dropSpeedText.setVisible(false);
    }

    // 6. Bone-Crush Fracture Bolts on Collapse
    if (this.physicsSnapshot.boneState === 'collapse') {
      ff.lineStyle(2.5, 0xfb7185, 0.92);
      const bx = this.orgX;
      const by = this.orgY - orgVisualH * 0.22;
      ff.beginPath();
      ff.moveTo(bx - 22, by - 16);
      ff.lineTo(bx - 6, by);
      ff.lineTo(bx - 14, by + 12);
      ff.lineTo(bx + 2, by + 24);
      ff.strokePath();

      ff.beginPath();
      ff.moveTo(bx + 24, by - 12);
      ff.lineTo(bx + 8, by + 4);
      ff.lineTo(bx + 16, by + 16);
      ff.strokePath();
    }

    // 7. Matter Barrier (for Microscopic Phase-Through)
    if (this.barrierActive) {
      const bColor = this.physicsSnapshot.quantumPhaseActive ? 0xa78bfa : 0x38bdf8;
      ff.fillStyle(bColor, 0.16 + this.phaseFlash * 0.25);
      ff.fillRect(this.barrierX - 9, this.chamberTop + 14, 18, chamberH - 16);
      ff.lineStyle(2.5, bColor, 0.92);
      ff.lineBetween(this.barrierX, this.chamberTop + 14, this.barrierX, this.floorY);
      this.barrierLabelText.setVisible(true);
      this.barrierLabelText.setPosition(this.barrierX, this.chamberTop + 30);
    } else {
      this.barrierLabelText.setVisible(false);
    }

    // 8. Rainstorm Droplets & Giant Surface-Tension Water Trap Orb
    for (const d of this.raindrops) {
      if (d.radiusPx < 10) {
        ff.lineStyle(2, 0x38bdf8, 0.65);
        ff.lineBetween(d.x, d.y - d.radiusPx * 2.2, d.x, d.y + d.radiusPx);
      } else {
        const rx = d.radiusPx * (1 + Math.sin(d.wobblePhase) * 0.08);
        const ry = d.radiusPx * (1 - Math.sin(d.wobblePhase) * 0.08);
        ff.fillStyle(0x38bdf8, 0.34);
        ff.fillEllipse(d.x, d.y, rx * 2, ry * 2);
        ff.lineStyle(2.5, 0x7dd3fc, 0.85);
        ff.strokeEllipse(d.x, d.y, rx * 2, ry * 2);
        ff.fillStyle(0xffffff, 0.45);
        ff.fillCircle(d.x - rx * 0.32, d.y - ry * 0.32, Math.max(3, rx * 0.18));
      }
    }

    if (this.trappedInWater) {
      const rx = this.waterTrapRadius * (1 + Math.sin(this.waterTrapPulse * 1.4) * 0.06);
      const ry = this.waterTrapRadius * (1 - Math.sin(this.waterTrapPulse * 1.4) * 0.06);
      ff.fillStyle(0x0ea5e9, 0.38);
      ff.fillEllipse(this.orgX, orgCenterY, rx * 2, ry * 2);
      ff.lineStyle(3, 0xbae6fd, 0.9);
      ff.strokeEllipse(this.orgX, orgCenterY, rx * 2, ry * 2);
      ff.fillStyle(0xffffff, 0.5);
      ff.fillEllipse(this.orgX - rx * 0.34, orgCenterY - ry * 0.34, rx * 0.38, ry * 0.22);
    }

    // 9. Particles & Shockwaves
    for (const p of this.particles) {
      const alpha = 1 - p.life / p.maxLife;
      ff.fillStyle(p.color, alpha);
      ff.fillCircle(p.x, p.y, p.size * (0.4 + alpha * 0.6));
    }
    for (const s of this.shockwaves) {
      ff.lineStyle(3, s.color, s.alpha);
      ff.strokeEllipse(s.x, s.y, s.radius * 2, s.radius * 0.52);
    }
  }
}
