import Phaser from 'phaser';
import { GRID_COLS, GRID_ROWS } from '../config';
import { EcosystemSimulation } from '../simulation';
import { SoundController } from '../audio';
import { ToolId } from '../types';

interface Co2Particle {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number;
  speed: number;
  curveOffset: number;
  size: number;
  bright: boolean;
}

interface FallingLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  color: number;
  size: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

interface MicrobeMote {
  nx: number;
  ny: number;
  phase: number;
  size: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(c1: number, c2: number, t: number): number {
  const k = Math.max(0, Math.min(1, t));
  const r1 = (c1 >> 16) & 255;
  const g1 = (c1 >> 8) & 255;
  const b1 = c1 & 255;
  const r2 = (c2 >> 16) & 255;
  const g2 = (c2 >> 8) & 255;
  const b2 = c2 & 255;
  const r = Math.round(lerp(r1, r2, k));
  const g = Math.round(lerp(g1, g2, k));
  const b = Math.round(lerp(b1, b2, k));
  return (r << 16) | (g << 8) | b;
}

export class EcosystemScene extends Phaser.Scene {
  public sim!: EcosystemSimulation;
  public sfx!: SoundController;

  private skyImage!: Phaser.GameObjects.Image;
  private soilGfx!: Phaser.GameObjects.Graphics;
  private rootGfx!: Phaser.GameObjects.Graphics;
  private treeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;

  private leafSprites: Phaser.GameObjects.Image[] = [];
  private wormSprites = new Map<number, Phaser.GameObjects.Image>();
  private mulchSprites: Phaser.GameObjects.Image[] = [];
  private mushroomSprites: Phaser.GameObjects.Image[] = [];
  private calloutTexts = new Map<number, Phaser.GameObjects.Text>();
  private strataLabels: Phaser.GameObjects.Text[] = [];
  private noCraterBadge!: Phaser.GameObjects.Text;

  private co2Particles: Co2Particle[] = [];
  private fallingLeaves: FallingLeaf[] = [];
  private rainDrops: RainDrop[] = [];
  private microbeMotes: MicrobeMote[] = [];

  private viewW = 1280;
  private viewH = 720;
  private horizonY = 330;
  private animTime = 0;
  private leafSpawnTimer = 0;
  private rainSfxTimer = 0;

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private onToolAppliedBound?: (tool: ToolId) => void;

  constructor() {
    super({ key: 'EcosystemScene' });
  }

  public init(data: { sim: EcosystemSimulation; sound: SoundController }): void {
    this.sim = data.sim;
    this.sfx = data.sound;
    this.leafSprites = [];
    this.wormSprites.clear();
    this.mulchSprites = [];
    this.mushroomSprites = [];
    this.calloutTexts.clear();
    this.strataLabels = [];
    this.co2Particles = [];
    this.fallingLeaves = [];
    this.rainDrops = [];
    this.microbeMotes = [];
    this.animTime = 0;
  }

  public preload(): void {
    this.load.image('woodland_sky', 'assets/backgrounds/woodland_sky.png');
    this.load.image('earthworm', 'assets/sprites/earthworm.png');
    this.load.image('leaf_cluster', 'assets/sprites/leaf_cluster.png');
    this.load.image('mushroom_clump', 'assets/sprites/mushroom_clump.png');
    this.load.image('compost_mulch', 'assets/sprites/compost_mulch.png');
  }

  public create(): void {
    // 1. Sunlit Woodland Sky Backdrop (top cross-section)
    this.skyImage = this.add.image(0, 0, 'woodland_sky').setOrigin(0.5, 1).setDepth(1);

    // 2. Layered Graphics Pipelines
    this.soilGfx = this.add.graphics().setDepth(3);
    this.rootGfx = this.add.graphics().setDepth(5);
    this.treeGfx = this.add.graphics().setDepth(8);
    this.fxGfx = this.add.graphics().setDepth(14);
    this.weatherGfx = this.add.graphics().setDepth(16);

    // 3. Strata Labels (subtle left-edge botanical diagram labels)
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '12px',
      color: '#f5ead4',
      backgroundColor: 'rgba(44, 30, 20, 0.58)',
      padding: { x: 6, y: 2 },
    };
    this.strataLabels = [
      this.add.text(14, 0, 'TOPSOIL', labelStyle).setDepth(17),
      this.add.text(14, 0, 'SUBSOIL', labelStyle).setDepth(17),
      this.add.text(14, 0, 'BEDROCK & AQUIFER', labelStyle).setDepth(17),
    ];

    this.noCraterBadge = this.add
      .text(0, 0, 'No Crater: 95% of wood is built from CO₂ + Water', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#fef3c7',
        backgroundColor: 'rgba(30, 58, 42, 0.72)',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(17);

    // 4. Pre-seed leaf cluster sprites for the canopy
    for (const seg of this.sim.branches) {
      if (seg.hasLeafCluster) {
        const spr = this.add
          .image(0, 0, 'leaf_cluster')
          .setOrigin(0.5, 0.5)
          .setDepth(10)
          .setVisible(false);
        spr.setData('branchId', seg.id);
        this.leafSprites.push(spr);
      }
    }

    // 5. Pre-seed mulch mounds along horizon
    const mulchSlots = [-0.26, -0.14, 0.14, 0.26, -0.36, 0.36];
    for (let i = 0; i < mulchSlots.length; i++) {
      const spr = this.add
        .image(0, 0, 'compost_mulch')
        .setOrigin(0.5, 0.85)
        .setDepth(9)
        .setVisible(false);
      spr.setData('offsetX', mulchSlots[i]);
      spr.setData('slotIdx', i);
      this.mulchSprites.push(spr);
    }

    // 6. Pre-seed mushroom clumps along horizon (appear as microbes thrive)
    const mushSlots = [-0.20, 0.21, -0.32, 0.33];
    for (let i = 0; i < mushSlots.length; i++) {
      const spr = this.add
        .image(0, 0, 'mushroom_clump')
        .setOrigin(0.5, 0.92)
        .setDepth(11)
        .setVisible(false);
      spr.setData('offsetX', mushSlots[i]);
      spr.setData('slotIdx', i);
      this.mushroomSprites.push(spr);
    }

    // 7. Ambient microbe motes
    for (let i = 0; i < 42; i++) {
      this.microbeMotes.push({
        nx: 0.08 + ((i * 0.193) % 0.84),
        ny: 0.06 + ((i * 0.271) % 0.66),
        phase: i * 0.77,
        size: 1.8 + (i % 3) * 0.9,
      });
    }

    // 8. Seed initial CO2 stream particles
    for (let i = 0; i < 24; i++) {
      this.co2Particles.push(this.createCo2Particle(Math.random()));
    }

    // 9. Seed rain drops for monsoon
    for (let i = 0; i < 75; i++) {
      this.rainDrops.push({
        x: Math.random() * 1400,
        y: Math.random() * 500,
        len: 14 + Math.random() * 16,
        speed: 520 + Math.random() * 240,
      });
    }

    // 10. Direct world tap/click interaction
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing' || this.sim.paused) return;
      // Ignore taps in bottom toolbar safe zone
      if (pointer.y > this.viewH - 86 || pointer.y < 64) return;

      this.sfx.unlockAndStartBgm();
      const nx = Phaser.Math.Clamp(pointer.x / this.viewW, 0.05, 0.95);
      if (pointer.y < this.horizonY) {
        const ny = Phaser.Math.Clamp(pointer.y / this.viewH, 0.1, 0.44);
        this.sim.tapSky(nx, ny);
        this.sfx.playCarbonTap();
        // Burst 5 bright CO2 particles from tap point into canopy
        for (let i = 0; i < 5; i++) {
          const p = this.createCo2Particle(0);
          p.x = pointer.x + (Math.random() - 0.5) * 32;
          p.y = pointer.y + (Math.random() - 0.5) * 24;
          p.bright = true;
          p.size = 5.2;
          p.speed = 0.75 + Math.random() * 0.35;
          this.co2Particles.push(p);
        }
      } else {
        const soilH = Math.max(1, this.viewH - this.horizonY);
        const nySoil = Phaser.Math.Clamp((pointer.y - this.horizonY) / soilH, 0.02, 0.85);
        this.sim.tapSoil(nx, nySoil);
        this.sfx.playSoilTap();
      }
    });

    // 11. Tool-applied burst visuals
    this.onToolAppliedBound = (tool: ToolId) => {
      if (tool === 'canopy') {
        for (let i = 0; i < 8; i++) {
          const p = this.createCo2Particle(0);
          p.bright = true;
          p.size = 5.5;
          this.co2Particles.push(p);
        }
      }
    };
    this.sim.on('toolApplied', this.onToolAppliedBound);

    // 12. Responsive resize handling
    this.updateLayout(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      if (this.onToolAppliedBound) {
        this.sim.off('toolApplied', this.onToolAppliedBound);
      }
      this.wormSprites.clear();
      this.calloutTexts.clear();
    });
  }

  private updateLayout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(300, h);
    this.horizonY = Math.round(this.viewH * 0.47);

    // Position sky background cleanly above horizon
    const skyScale = Math.max(this.viewW / 2048, (this.horizonY + 24) / 1024);
    this.skyImage.setPosition(this.viewW * 0.5, this.horizonY + 18);
    this.skyImage.setScale(skyScale);

    // Update strata label positions
    const soilH = this.viewH - this.horizonY;
    const hideLabels = this.viewW < 620;
    this.strataLabels[0].setPosition(14, this.horizonY + 12).setVisible(!hideLabels);
    this.strataLabels[1].setPosition(14, this.horizonY + soilH * 0.34).setVisible(!hideLabels);
    this.strataLabels[2].setPosition(14, this.horizonY + soilH * 0.80).setVisible(!hideLabels);

    this.noCraterBadge.setPosition(this.viewW * 0.5, this.horizonY + 16);
    this.noCraterBadge.setVisible(this.viewH > 420 && this.sim.screen === 'playing');
  }

  private createCo2Particle(initialProgress: number): Co2Particle {
    const startLeft = Math.random() < 0.5;
    const x = startLeft
      ? Math.random() * this.viewW * 0.36
      : this.viewW * (0.64 + Math.random() * 0.36);
    const y = 36 + Math.random() * Math.max(80, this.horizonY - 90);
    const treeScale = this.getTreeScale();
    const targetX = this.viewW * 0.5 + (Math.random() - 0.5) * treeScale * 0.95;
    const targetY = this.horizonY - treeScale * (0.58 + Math.random() * 0.42);
    return {
      x,
      y,
      targetX,
      targetY,
      progress: initialProgress,
      speed: 0.24 + Math.random() * 0.18,
      curveOffset: (Math.random() - 0.5) * 70,
      size: 3.0 + Math.random() * 2.2,
      bright: false,
    };
  }

  private getTreeScale(): number {
    // Tree grows visibly taller & fuller with Wood Mass (14 kg -> 500+ kg)
    const growthNorm = Phaser.Math.Clamp((this.sim.woodMassKg - 14) / 480, 0, 1);
    const maxTreeH = Math.min(this.horizonY * 0.84, this.viewW * 0.36);
    return lerp(maxTreeH * 0.42, maxTreeH * 1.0, Math.pow(growthNorm, 0.72));
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.animTime += dt;

    // Step simulation
    this.sim.step(dt);

    this.noCraterBadge.setVisible(
      this.viewH > 430 && this.sim.screen === 'playing' && this.sim.woodMassKg >= 24
    );

    // Draw all cross-section layers
    this.renderSoilCrossSection();
    this.renderRootsAndMicrobes();
    this.renderWorms();
    this.renderSurfaceProps();
    this.renderTreeAndCanopy();
    this.renderCo2AndLeaves(dt);
    this.renderWeather(dt);
    this.renderCallouts();
  }

  private renderSoilCrossSection(): void {
    const g = this.soilGfx;
    g.clear();

    const w = this.viewW;
    const soilTop = this.horizonY;
    const soilH = this.viewH - soilTop;
    const cellW = w / GRID_COLS;
    const cellH = soilH / GRID_ROWS;

    // Dynamic topsoil visual depth fraction (10cm..45cm -> 14%..38% of soilH)
    const topsoilFrac = Phaser.Math.Clamp(this.sim.topsoilDepthCm / 110, 0.04, 0.38);

    // Base soil strata cells
    for (const cell of this.sim.soilGrid) {
      const cx = cell.col * cellW;
      const cy = soilTop + cell.row * cellH;
      const rowNorm = (cell.row + 0.5) / GRID_ROWS;

      let color: number;
      if (cell.stratum === 'bedrock') {
        color = lerpColor(0x5b534c, 0x3b4d5e, cell.moisture * 0.45);
      } else if (rowNorm <= topsoilFrac) {
        // Pale degraded compacted dust (#c7b08e) -> rich dark chocolate living loam (#382314)
        const richness = Phaser.Math.Clamp(cell.carbon * 0.65 + cell.aeration * 0.25 + cell.moisture * 0.1, 0, 1);
        color = lerpColor(0xc9b290, 0x362113, richness);
      } else {
        // Subsoil warm clay-ochre (#9c7a56) -> darker root-enriched subsoil (#4e3622)
        const richness = Phaser.Math.Clamp(cell.carbon * 0.55 + cell.aeration * 0.3, 0, 1);
        color = lerpColor(0xa17f59, 0x4f3622, richness);
      }

      g.fillStyle(color, 1);
      g.fillRect(cx - 0.5, cy - 0.5, cellW + 1.5, cellH + 1.5);

      // Subtle aerated pore pockets & organic humus flecks
      if (cell.stratum !== 'bedrock') {
        if (cell.aeration > 0.25) {
          g.fillStyle(0x211309, 0.18 + cell.aeration * 0.22);
          const px = cx + ((cell.col * 37 + cell.row * 17) % 10) * 0.08 * cellW + cellW * 0.12;
          const py = cy + ((cell.col * 19 + cell.row * 41) % 10) * 0.07 * cellH + cellH * 0.15;
          g.fillCircle(px, py, 2.2 + cell.aeration * 2.5);
        }
        if (cell.carbon > 0.28) {
          g.fillStyle(0x52c48c, 0.14 + cell.carbon * 0.26);
          const hx = cx + ((cell.col * 23 + cell.row * 53) % 10) * 0.08 * cellW + cellW * 0.1;
          const hy = cy + ((cell.col * 29 + cell.row * 13) % 10) * 0.08 * cellH + cellH * 0.1;
          g.fillCircle(hx, hy, 1.8 + cell.carbon * 1.8);
        }
      }
    }

    // Bedrock strata fractured stones & deep glowing groundwater aquifer
    const bedrockY = soilTop + soilH * 0.80;
    g.fillStyle(0x38bdf8, 0.18 + (this.sim.moisturePct / 100) * 0.2);
    g.fillRect(0, bedrockY + soilH * 0.08, w, soilH * 0.12);
    g.lineStyle(2, 0x3b3530, 0.55);
    for (let i = 0; i < 9; i++) {
      const rx = (i / 8) * w;
      g.beginPath();
      g.moveTo(rx, bedrockY);
      g.lineTo(rx + 28, bedrockY + 14);
      g.lineTo(rx + 68, bedrockY + 6);
      g.strokePath();
    }

    // Flat, living meadow crust at horizonY (NO CRATER around trunk!)
    const meadowHealth = this.sim.soilHealthPct / 100;
    const grassColor = lerpColor(0xb8a472, 0x3d8c4a, meadowHealth);
    const grassTopColor = lerpColor(0xd2c08f, 0x5ab863, meadowHealth);
    g.fillStyle(grassColor, 1);
    g.fillRect(0, soilTop - 6, w, 12);
    g.fillStyle(grassTopColor, 0.9);
    g.fillRect(0, soilTop - 8, w, 5);

    // Subtle grass blades & wildflowers when soil gets healthier
    if (meadowHealth > 0.2) {
      const bladeCount = Math.floor(24 + meadowHealth * 44);
      g.lineStyle(2, grassTopColor, 0.9);
      for (let i = 0; i < bladeCount; i++) {
        const bx = ((i * 73.1) % 100) * 0.01 * w;
        const sway = Math.sin(this.animTime * 2 + i) * 3;
        const bh = 6 + (i % 4) * 3 * meadowHealth;
        g.beginPath();
        g.moveTo(bx, soilTop - 5);
        g.lineTo(bx + sway, soilTop - 5 - bh);
        g.strokePath();
      }
    }
  }

  private renderRootsAndMicrobes(): void {
    const g = this.rootGfx;
    g.clear();

    const cx = this.viewW * 0.5;
    const soilTop = this.horizonY;
    const soilH = this.viewH - soilTop;
    const rootSpreadX = Math.min(this.viewW * 0.44, 440);
    const rootMaxDepth = soilH * 0.86;
    const unlockedStage = this.sim.rootLevel;
    const microbeGlow = this.sim.microbePct / 100;
    const blightActive =
      this.sim.activeEvent?.phase === 'active' && this.sim.activeEvent.type === 'blight';

    // 1. Mycorrhizal fungal hyphae web connecting root nodes when microbes thrive
    if (microbeGlow > 0.15) {
      const hyphaeColor = blightActive ? 0xa855f7 : 0xfbbf24;
      g.lineStyle(1.4, hyphaeColor, 0.16 + microbeGlow * 0.34);
      for (const seg of this.sim.roots) {
        if (seg.unlockStage > unlockedStage) continue;
        if (seg.depth < 1) continue;
        const x2 = cx + seg.x2 * rootSpreadX;
        const y2 = soilTop + seg.y2 * rootMaxDepth;
        // Delicate radiating fungal filaments from root tips
        const filamentLen = 16 + microbeGlow * 28;
        for (let k = -1; k <= 1; k++) {
          const ang = Math.PI * 0.5 + k * 0.85 + Math.sin(this.animTime + seg.id) * 0.08;
          g.beginPath();
          g.moveTo(x2, y2);
          g.lineTo(x2 + Math.cos(ang) * filamentLen, y2 + Math.sin(ang) * filamentLen * 0.7);
          g.strokePath();
        }
      }
    }

    // 2. Branching Underground Roots
    const baseThick = 9 + Math.min(18, (this.sim.woodMassKg / 500) * 16 + this.sim.rootLevel * 1.1);
    for (const seg of this.sim.roots) {
      if (seg.unlockStage > unlockedStage) continue;
      const x1 = cx + seg.x1 * rootSpreadX;
      const y1 = soilTop + seg.y1 * rootMaxDepth;
      const x2 = cx + seg.x2 * rootSpreadX;
      const y2 = soilTop + seg.y2 * rootMaxDepth;
      const thick = Math.max(1.8, baseThick * seg.thicknessFactor);

      // Dark root outline + warm living wood core with smooth rounded joints
      g.lineStyle(thick + 2, 0x3b2414, 0.92);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();
      g.fillStyle(0x3b2414, 0.92);
      g.fillCircle(x1, y1, (thick + 2) * 0.5);
      g.fillCircle(x2, y2, (thick + 2) * 0.5);

      g.lineStyle(thick, 0x8f6239, 0.95);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();
      g.fillStyle(0x8f6239, 0.95);
      g.fillCircle(x1, y1, thick * 0.5);
      g.fillCircle(x2, y2, thick * 0.5);

      // Upward blue water pulse & downward golden carbon-sugar exudate pulse
      const tWater = (this.animTime * 0.55 + seg.exudatePhase) % 1;
      const wx = lerp(x2, x1, tWater);
      const wy = lerp(y2, y1, tWater);
      g.fillStyle(0x38bdf8, 0.75);
      g.fillCircle(wx, wy, Math.max(1.8, thick * 0.28));

      const tSugar = (this.animTime * 0.42 + seg.exudatePhase + 0.5) % 1;
      const sx = lerp(x1, x2, tSugar);
      const sy = lerp(y1, y2, tSugar);
      g.fillStyle(0xfbbf24, 0.7);
      g.fillCircle(sx, sy, Math.max(1.6, thick * 0.25));
    }

    // 3. Twinkling underground microbe motes
    const visibleMotes = Math.floor(this.microbeMotes.length * Phaser.Math.Clamp(microbeGlow * 1.1, 0.12, 1));
    for (let i = 0; i < visibleMotes; i++) {
      const m = this.microbeMotes[i];
      const pulse = 0.35 + 0.65 * Math.sin(this.animTime * 3.1 + m.phase);
      const mx = m.nx * this.viewW;
      const my = soilTop + m.ny * soilH;
      const col = blightActive ? 0xc084fc : i % 2 === 0 ? 0xfbbf24 : 0x34d399;
      g.fillStyle(col, pulse * 0.72);
      g.fillCircle(mx, my, m.size * (0.8 + pulse * 0.35));
    }
  }

  private renderWorms(): void {
    const soilTop = this.horizonY;
    const soilH = this.viewH - soilTop;
    const activeIds = new Set<number>();

    for (const w of this.sim.worms) {
      activeIds.add(w.id);
      let spr = this.wormSprites.get(w.id);
      if (!spr) {
        spr = this.add.image(0, 0, 'earthworm').setOrigin(0.5, 0.5).setDepth(7);
        this.wormSprites.set(w.id, spr);
      }
      const x = w.nx * this.viewW;
      const y = soilTop + w.ny * soilH;
      const scale = this.viewW < 640 ? 0.18 : 0.24;
      spr.setPosition(x, y);
      spr.setScale(scale * (1 + Math.sin(w.wigglePhase) * 0.08), scale * (1 - Math.sin(w.wigglePhase) * 0.06));
      spr.setFlipX(w.facing < 0);
      spr.setRotation(Math.sin(w.wigglePhase * 0.5) * 0.14);
    }

    for (const [id, spr] of this.wormSprites.entries()) {
      if (!activeIds.has(id)) {
        spr.destroy();
        this.wormSprites.delete(id);
      }
    }
  }

  private renderSurfaceProps(): void {
    const cx = this.viewW * 0.5;
    const y = this.horizonY - 2;
    const spread = Math.min(this.viewW * 0.45, 420);

    // Mulch mounds appear as mulchLevel increases
    const visibleMulch = Math.min(this.mulchSprites.length, Math.ceil(this.sim.mulchLevel * 0.85));
    for (let i = 0; i < this.mulchSprites.length; i++) {
      const spr = this.mulchSprites[i];
      const offsetX = spr.getData('offsetX') as number;
      spr.setVisible(i < visibleMulch);
      spr.setPosition(cx + offsetX * spread, y + 4);
      const s = this.viewW < 640 ? 0.30 : 0.44;
      spr.setScale(s);
    }

    // Mycorrhizal mushrooms appear as microbes thrive
    const visibleMush =
      this.sim.microbePct > 28
        ? Math.min(this.mushroomSprites.length, Math.floor((this.sim.microbePct - 18) / 18))
        : 0;
    for (let i = 0; i < this.mushroomSprites.length; i++) {
      const spr = this.mushroomSprites[i];
      const offsetX = spr.getData('offsetX') as number;
      spr.setVisible(i < visibleMush);
      spr.setPosition(cx + offsetX * spread, y + 2);
      const s = this.viewW < 640 ? 0.18 : 0.28;
      spr.setScale(s);
    }
  }

  private renderTreeAndCanopy(): void {
    const g = this.treeGfx;
    g.clear();

    const cx = this.viewW * 0.5;
    const baseY = this.horizonY - 2;
    const treeScale = this.getTreeScale();
    const unlockedStage = Math.max(1, this.sim.canopyLevel);

    // Trunk & branch thickness visibly grows with Wood Mass (95% Air + Water!)
    const woodNorm = Phaser.Math.Clamp((this.sim.woodMassKg - 14) / 500, 0, 1);
    const trunkThick = lerp(12, 42, Math.pow(woodNorm, 0.7));
    const sway = Math.sin(this.animTime * 1.15) * (3.5 + woodNorm * 3);

    const nodePositions = new Map<number, { x: number; y: number }>();

    for (const seg of this.sim.branches) {
      if (seg.unlockStage > unlockedStage) continue;

      const sway1 = seg.depth === 0 ? 0 : sway * (seg.depth * 0.35);
      const sway2 = sway * ((seg.depth + 0.5) * 0.45);
      const x1 = cx + seg.x1 * treeScale + sway1;
      const y1 = baseY + seg.y1 * treeScale;
      const x2 = cx + seg.x2 * treeScale + sway2;
      const y2 = baseY + seg.y2 * treeScale;
      nodePositions.set(seg.id, { x: x2, y: y2 });

      const thick = Math.max(3, trunkThick * seg.thicknessFactor);

      // Warm dark bark border
      g.lineStyle(thick + 3, 0x3b2414, 1);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();

      // Rich woodland oak bark fill
      g.lineStyle(thick, 0x6b4528, 1);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();

      // Sunlit warm highlight along right edge of trunk/branches
      g.lineStyle(Math.max(1.5, thick * 0.25), 0x9c6d44, 0.65);
      g.beginPath();
      g.moveTo(x1 + thick * 0.22, y1);
      g.lineTo(x2 + thick * 0.22, y2);
      g.strokePath();
    }

    // Internal vascular sap-flow pulses in the trunk (blue water up, cyan-gold carbon down)
    const trunkTopY = baseY - treeScale * 0.62;
    for (let i = 0; i < 4; i++) {
      const tUp = (this.animTime * 0.48 + i * 0.25) % 1;
      g.fillStyle(0x38bdf8, 0.75);
      g.fillCircle(cx - trunkThick * 0.14, lerp(baseY - 4, trunkTopY, tUp), 2.8);

      const tDown = (this.animTime * 0.42 + i * 0.25 + 0.12) % 1;
      g.fillStyle(0x34d399, 0.78);
      g.fillCircle(cx + trunkThick * 0.14, lerp(trunkTopY, baseY - 4, tDown), 2.8);
    }

    // Position raster leaf clusters on unlocked branches
    const leafBaseScale = lerp(0.20, 0.44, Math.pow(woodNorm, 0.65)) * (this.viewW < 640 ? 0.78 : 1);
    const vitalityTint = this.sim.treeVitalityPct < 45 ? 0xd4c377 : 0xffffff;

    for (const spr of this.leafSprites) {
      const branchId = spr.getData('branchId') as number;
      const pos = nodePositions.get(branchId);
      if (pos) {
        const rustle = Math.sin(this.animTime * 2.1 + branchId) * 0.05;
        spr.setVisible(true);
        spr.setPosition(pos.x, pos.y);
        spr.setScale(leafBaseScale * (0.9 + (branchId % 3) * 0.1));
        spr.setRotation(rustle);
        if (vitalityTint !== 0xffffff) {
          spr.setTint(vitalityTint);
        } else {
          spr.clearTint();
        }
      } else {
        spr.setVisible(false);
      }
    }
  }

  private renderCo2AndLeaves(dt: number): void {
    const g = this.fxGfx;
    g.clear();

    // Maintain target CO2 particle count proportional to canopy intake
    const desiredCount = Math.min(54, Math.floor(14 + this.sim.co2IntakeRate * 3.2));
    while (this.co2Particles.length < desiredCount) {
      this.co2Particles.push(this.createCo2Particle(0));
    }
    if (this.co2Particles.length > 72) {
      this.co2Particles.splice(0, this.co2Particles.length - 72);
    }

    // Draw glowing curved atmospheric CO2 streams entering the leaves!
    for (let i = 0; i < this.co2Particles.length; i++) {
      const p = this.co2Particles[i];
      p.progress += p.speed * dt;
      if (p.progress >= 1) {
        this.co2Particles[i] = this.createCo2Particle(0);
        continue;
      }

      const t = p.progress;
      const inv = 1 - t;
      const midX = (p.x + p.targetX) * 0.5;
      const midY = (p.y + p.targetY) * 0.5 + p.curveOffset;

      const curX = inv * inv * p.x + 2 * inv * t * midX + t * t * p.targetX;
      const curY = inv * inv * p.y + 2 * inv * t * midY + t * t * p.targetY;

      const prevT = Math.max(0, t - 0.08);
      const pInv = 1 - prevT;
      const prevX = pInv * pInv * p.x + 2 * pInv * prevT * midX + prevT * prevT * p.targetX;
      const prevY = pInv * pInv * p.y + 2 * pInv * prevT * midY + prevT * prevT * p.targetY;

      const alpha = Math.sin(t * Math.PI) * (p.bright ? 0.95 : 0.72);
      const trailCol = p.bright ? 0x67e8f9 : 0x34d399;

      g.lineStyle(p.size * 0.65, trailCol, alpha * 0.55);
      g.beginPath();
      g.moveTo(prevX, prevY);
      g.lineTo(curX, curY);
      g.strokePath();

      // Soft outer glow + bright core
      g.fillStyle(0x38bdf8, alpha * 0.35);
      g.fillCircle(curX, curY, p.size * 2.1);
      g.fillStyle(0xa7f3d0, alpha);
      g.fillCircle(curX, curY, p.size);
    }

    // Falling autumn/green leaves drifting down to feed earthworms
    this.leafSpawnTimer -= dt;
    if (this.leafSpawnTimer <= 0 && this.fallingLeaves.length < 12) {
      this.leafSpawnTimer = Math.max(0.7, 2.2 - this.sim.canopyLevel * 0.14);
      const treeScale = this.getTreeScale();
      this.fallingLeaves.push({
        x: this.viewW * 0.5 + (Math.random() - 0.5) * treeScale * 0.95,
        y: this.horizonY - treeScale * (0.55 + Math.random() * 0.3),
        vx: (Math.random() - 0.5) * 20,
        vy: 18 + Math.random() * 14,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 2.4,
        color: Math.random() < 0.5 ? 0xd97706 : 0x65a30d,
        size: 4.5 + Math.random() * 2.5,
      });
    }

    for (let i = this.fallingLeaves.length - 1; i >= 0; i--) {
      const lf = this.fallingLeaves[i];
      lf.x += (lf.vx + Math.sin(this.animTime * 2.6 + i) * 18) * dt;
      lf.y += lf.vy * dt;
      lf.rot += lf.vRot * dt;

      g.fillStyle(lf.color, 0.88);
      g.fillEllipse(lf.x, lf.y, lf.size * 1.8, lf.size);

      if (lf.y >= this.horizonY - 2) {
        this.fallingLeaves.splice(i, 1);
      }
    }
  }

  private renderWeather(dt: number): void {
    const g = this.weatherGfx;
    g.clear();

    const ev = this.sim.activeEvent;
    const isActive = ev?.phase === 'active';

    // Subtle warm golden sunbeams during calm weather
    if (!isActive || ev?.type === 'drought') {
      const intensity = ev?.type === 'drought' && isActive ? 0.22 : 0.08;
      g.fillStyle(0xfef08a, intensity);
      for (let i = 0; i < 3; i++) {
        const rx = this.viewW * (0.22 + i * 0.28) + Math.sin(this.animTime * 0.3 + i) * 18;
        g.beginPath();
        g.moveTo(rx - 40, 0);
        g.lineTo(rx + 40, 0);
        g.lineTo(rx - 90, this.horizonY);
        g.lineTo(rx - 180, this.horizonY);
        g.closePath();
        g.fillPath();
      }
    }

    if (!isActive || !ev) return;

    if (ev.type === 'drought') {
      // Warm amber heat shimmer over sky and upper topsoil
      g.fillStyle(0xf97316, 0.14 + Math.sin(this.animTime * 3) * 0.03);
      g.fillRect(0, 0, this.viewW, this.horizonY + 26);
    } else if (ev.type === 'blight') {
      // Purple-violet blight spores drifting underground
      g.fillStyle(0x581c87, 0.18 + Math.sin(this.animTime * 2.5) * 0.04);
      g.fillRect(0, this.horizonY, this.viewW, this.viewH - this.horizonY);
      g.fillStyle(0xd8b4fe, 0.45);
      for (let i = 0; i < 16; i++) {
        const sx = ((i * 97 + this.animTime * 24) % this.viewW);
        const sy = this.horizonY + 18 + ((i * 53) % Math.max(40, this.viewH - this.horizonY - 40));
        g.fillCircle(sx, sy, 3 + (i % 3));
      }
    } else if (ev.type === 'monsoon') {
      // Cool storm tint + diagonal monsoon rain streaks
      g.fillStyle(0x1e3a5f, 0.22);
      g.fillRect(0, 0, this.viewW, this.horizonY);

      this.rainSfxTimer -= dt;
      if (this.rainSfxTimer <= 0) {
        this.rainSfxTimer = 0.85;
        this.sfx.playRain();
      }

      g.lineStyle(1.8, 0xbae6fd, 0.65);
      for (const r of this.rainDrops) {
        r.x -= r.speed * 0.22 * dt;
        r.y += r.speed * dt;
        if (r.y > this.horizonY + 8) {
          r.y = -20;
          r.x = Math.random() * (this.viewW + 180);
        }
        g.beginPath();
        g.moveTo(r.x, r.y);
        g.lineTo(r.x - r.len * 0.22, r.y + r.len);
        g.strokePath();
      }

      // Muddy runoff splash along horizon if erosion is occurring
      if (this.sim.erosionRate > 0.25) {
        g.fillStyle(0x92400e, 0.35);
        g.fillRect(0, this.horizonY - 4, this.viewW, 10);
      }
    }
  }

  private renderCallouts(): void {
    const activeIds = new Set<number>();
    for (const c of this.sim.callouts) {
      activeIds.add(c.id);
      let txt = this.calloutTexts.get(c.id);
      if (!txt) {
        txt = this.add
          .text(0, 0, c.text, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: c.color,
            stroke: '#23150b',
            strokeThickness: 4,
          })
          .setOrigin(0.5, 0.5)
          .setDepth(20);
        this.calloutTexts.set(c.id, txt);
      }
      const alpha = Phaser.Math.Clamp(1 - c.age / c.lifetime, 0, 1);
      txt.setPosition(c.nx * this.viewW, c.ny * this.viewH);
      txt.setAlpha(alpha);
    }

    for (const [id, txt] of this.calloutTexts.entries()) {
      if (!activeIds.has(id)) {
        txt.destroy();
        this.calloutTexts.delete(id);
      }
    }
  }
}
