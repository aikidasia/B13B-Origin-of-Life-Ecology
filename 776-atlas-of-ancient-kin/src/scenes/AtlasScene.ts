import Phaser from 'phaser';
import { CORRIDORS, ERAS, REGIONS, REGION_ORDER, SPECIES } from '../data';
import { GameSimulation } from '../simulation';
import { RegionId } from '../types';

interface RegionNodeVisual {
  id: RegionId;
  container: Phaser.GameObjects.Container;
  outerRing: Phaser.GameObjects.Graphics;
  portrait: Phaser.GameObjects.Image;
  sapiensBadge: Phaser.GameObjects.Image;
  hearthIcon: Phaser.GameObjects.Image;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

interface RippleEffect {
  x: number;
  y: number;
  age: number;
  duration: number;
  color: number;
  maxRadius: number;
}

interface ClimateParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export class AtlasScene extends Phaser.Scene {
  private sim!: GameSimulation;
  private mapImage!: Phaser.GameObjects.Image;
  private climateGraphics!: Phaser.GameObjects.Graphics;
  private corridorGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private nodes = new Map<RegionId, RegionNodeVisual>();

  private mapRect = { x: 0, y: 0, w: 1280, h: 720 };
  private elapsed = 0;
  private ripples: RippleEffect[] = [];
  private particles: ClimateParticle[] = [];

  private boundResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'AtlasScene' });
  }

  public bindSimulation(sim: GameSimulation): void {
    this.sim = sim;
  }

  public preload(): void {
    this.load.image('atlas_map', 'assets/backgrounds/atlas_map.png');
    this.load.image('hearth_remains', 'assets/sprites/hearth_remains.png');
    for (const sp of Object.values(SPECIES)) {
      this.load.image(sp.spriteKey, sp.spritePath);
    }
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#0f1b2e');

    this.mapImage = this.add.image(0, 0, 'atlas_map').setOrigin(0, 0).setDepth(0);
    this.climateGraphics = this.add.graphics().setDepth(2);
    this.corridorGraphics = this.add.graphics().setDepth(4);
    this.fxGraphics = this.add.graphics().setDepth(12);

    this.initParticles();
    this.createRegionNodes();

    // Wire simulation events
    if (this.sim) {
      this.sim.on('stateChanged', this.onStateChanged, this);
      this.sim.on('corridorTraced', this.onCorridorTraced, this);
      this.sim.on('hearthDiscovered', this.onHearthDiscovered, this);
      this.sim.on('encounterResolved', this.onEncounterResolved, this);
    }

    this.layout(this.scale.width, this.scale.height);

    this.boundResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResize);

    this.events.once('shutdown', () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
      }
      if (this.sim) {
        this.sim.off('stateChanged', this.onStateChanged, this);
        this.sim.off('corridorTraced', this.onCorridorTraced, this);
        this.sim.off('hearthDiscovered', this.onHearthDiscovered, this);
        this.sim.off('encounterResolved', this.onEncounterResolved, this);
      }
    });

    this.refreshNodes();
  }

  private initParticles(): void {
    this.particles = [];
    for (let i = 0; i < 42; i++) {
      this.particles.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.3) * 0.018,
        vy: 0.012 + Math.random() * 0.02,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.25 + Math.random() * 0.45,
      });
    }
  }

  private createRegionNodes(): void {
    this.nodes.clear();
    for (const id of REGION_ORDER) {
      const def = REGIONS[id];
      const sp = SPECIES[def.nativeSpecies];

      const container = this.add.container(0, 0).setDepth(8);
      const outerRing = this.add.graphics();
      const portrait = this.add.image(0, 0, sp.spriteKey).setDisplaySize(54, 54);
      const sapiensBadge = this.add
        .image(22, -20, SPECIES.sapiens.spriteKey)
        .setDisplaySize(28, 28)
        .setVisible(false);
      const hearthIcon = this.add
        .image(-24, -20, 'hearth_remains')
        .setDisplaySize(30, 30)
        .setVisible(false);

      const labelText = this.add
        .text(0, 39, def.shortName, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#f4e6c8',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      const labelBg = this.add.graphics();
      const padX = 9;
      const bw = Math.max(64, labelText.width + padX * 2);
      const bh = 22;
      labelBg.fillStyle(0x0f1b2e, 0.88);
      labelBg.fillRoundedRect(-bw / 2, 39 - bh / 2, bw, bh, 6);
      labelBg.lineStyle(1, 0xe6b86a, 0.65);
      labelBg.strokeRoundedRect(-bw / 2, 39 - bh / 2, bw, bh, 6);

      const hitZone = this.add
        .zone(0, 4, 96, 96)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', () => {
        if (this.sim) {
          this.sim.selectRegion(id);
        }
      });

      hitZone.on('pointerover', () => {
        container.setScale(1.07);
      });

      hitZone.on('pointerout', () => {
        container.setScale(1.0);
      });

      container.add([outerRing, portrait, sapiensBadge, hearthIcon, labelBg, labelText, hitZone]);

      this.nodes.set(id, {
        id,
        container,
        outerRing,
        portrait,
        sapiensBadge,
        hearthIcon,
        labelBg,
        labelText,
        hitZone,
      });
    }
  }

  private layout(width: number, height: number): void {
    const safeW = Math.max(320, width);
    const safeH = Math.max(240, height);

    // Cover viewport with atlas_map (2048x1024 = 2:1 aspect), keeping regions framed
    const mapAspect = 2.0;
    const viewAspect = safeW / safeH;

    let drawW: number;
    let drawH: number;
    if (viewAspect > mapAspect) {
      drawW = safeW;
      drawH = safeW / mapAspect;
    } else {
      drawH = safeH;
      drawW = safeH * mapAspect;
    }

    const offsetX = (safeW - drawW) * 0.5;
    const offsetY = (safeH - drawH) * 0.5;

    this.mapRect = { x: offsetX, y: offsetY, w: drawW, h: drawH };
    this.mapImage.setPosition(offsetX, offsetY).setDisplaySize(drawW, drawH);

    const compact = safeW < 900 || safeH < 500;
    const portraitSize = compact ? 42 : 56;
    const badgeSize = compact ? 22 : 28;
    const labelY = compact ? 31 : 40;

    for (const id of REGION_ORDER) {
      const node = this.nodes.get(id);
      if (!node) continue;
      const pos = this.regionToScreen(id);
      node.container.setPosition(pos.x, pos.y);
      node.portrait.setDisplaySize(portraitSize, portraitSize);
      node.sapiensBadge.setDisplaySize(badgeSize, badgeSize).setPosition(portraitSize * 0.4, -portraitSize * 0.36);
      node.hearthIcon.setDisplaySize(badgeSize + 2, badgeSize + 2).setPosition(-portraitSize * 0.42, -portraitSize * 0.36);
      node.labelText.setFontSize(compact ? '12px' : '14px').setY(labelY);

      node.labelBg.clear();
      const bw = Math.max(58, node.labelText.width + 16);
      const bh = compact ? 19 : 22;
      node.labelBg.fillStyle(0x0f1b2e, 0.9);
      node.labelBg.fillRoundedRect(-bw / 2, labelY - bh / 2, bw, bh, 6);
      node.labelBg.lineStyle(1, 0xe6b86a, 0.65);
      node.labelBg.strokeRoundedRect(-bw / 2, labelY - bh / 2, bw, bh, 6);
    }

    this.refreshNodes();
  }

  private regionToScreen(id: RegionId): { x: number; y: number } {
    const def = REGIONS[id];
    const safePadX = 68;
    const safeTop = this.scale.height < 500 ? 64 : 88;
    const safeBottom = this.scale.height < 500 ? 66 : 92;

    const rawX = this.mapRect.x + def.u * this.mapRect.w;
    const rawY = this.mapRect.y + def.v * this.mapRect.h;

    return {
      x: Phaser.Math.Clamp(rawX, safePadX, Math.max(safePadX, this.scale.width - safePadX)),
      y: Phaser.Math.Clamp(rawY, safeTop, Math.max(safeTop, this.scale.height - safeBottom)),
    };
  }

  private onStateChanged(): void {
    this.refreshNodes();
  }

  private onCorridorTraced(_from: RegionId, to: RegionId): void {
    const pos = this.regionToScreen(to);
    this.ripples.push({
      x: pos.x,
      y: pos.y,
      age: 0,
      duration: 1.1,
      color: 0xf5d38c,
      maxRadius: 78,
    });
  }

  private onHearthDiscovered(regionId: RegionId): void {
    const pos = this.regionToScreen(regionId);
    this.ripples.push({
      x: pos.x,
      y: pos.y,
      age: 0,
      duration: 1.35,
      color: 0xf4a261,
      maxRadius: 96,
    });
  }

  private onEncounterResolved(regionId: RegionId): void {
    const pos = this.regionToScreen(regionId);
    this.ripples.push({
      x: pos.x,
      y: pos.y,
      age: 0,
      duration: 1.0,
      color: 0x64b589,
      maxRadius: 72,
    });
  }

  private refreshNodes(): void {
    if (!this.sim) return;
    const st = this.sim.state;
    const traceTargets = st.tracingFromRegionId
      ? this.sim.getReachableNeighbors(st.tracingFromRegionId)
      : [];

    for (const id of REGION_ORDER) {
      const node = this.nodes.get(id);
      if (!node) continue;
      const rState = st.regions[id];
      const def = REGIONS[id];

      // Show sapiens badge if sapiens settled a non-Africa region
      node.sapiensBadge.setVisible(rState.sapiensPresent && def.nativeSpecies !== 'sapiens');
      node.hearthIcon.setVisible(rState.hearthDiscovered);

      const isSelected = st.selectedRegionId === id;
      const isTraceTarget = traceTargets.includes(id);

      node.outerRing.clear();
      const radius = this.scale.width < 900 ? 25 : 32;

      if (rState.sapiensPresent) {
        node.outerRing.lineStyle(3, 0xf5d38c, 0.92);
        node.outerRing.strokeCircle(0, 0, radius);
      } else {
        node.outerRing.lineStyle(2, 0x8ecae6, 0.55);
        node.outerRing.strokeCircle(0, 0, radius);
      }

      if (rState.allied && def.nativeSpecies !== 'sapiens') {
        node.outerRing.lineStyle(2.5, 0x64b589, 0.9);
        node.outerRing.strokeCircle(0, 0, radius + 5);
      }

      if (isSelected) {
        node.outerRing.lineStyle(3, 0xfff3d1, 0.95);
        node.outerRing.strokeCircle(0, 0, radius + 9);
      } else if (isTraceTarget) {
        node.outerRing.lineStyle(3.5, 0xf4a261, 0.95);
        node.outerRing.strokeCircle(0, 0, radius + 8);
      }
    }
  }

  public stepSimulation(dtSeconds: number): void {
    this.elapsed += dtSeconds;

    // Update ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].age += dtSeconds;
      if (this.ripples[i].age >= this.ripples[i].duration) {
        this.ripples.splice(i, 1);
      }
    }

    // Update ambient climate particles
    for (const p of this.particles) {
      p.x = (p.x + p.vx * dtSeconds + 1) % 1;
      p.y = (p.y + p.vy * dtSeconds + 1) % 1;
    }

    this.drawClimateLayer();
    this.drawCorridors();
    this.drawFxLayer();
  }

  public update(_time: number, delta: number): void {
    if (this.sim && this.sim.isPaused()) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private drawClimateLayer(): void {
    const g = this.climateGraphics;
    g.clear();
    if (!this.sim) return;

    const era = ERAS[this.sim.state.viewingEraIndex];
    const w = this.scale.width;
    const h = this.scale.height;
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 1.4);

    if (era.crisisType === 'green_sahara') {
      // Lush emerald-ochre oasis glow across North Africa & Arabia
      const af = this.regionToScreen('africa');
      const lv = this.regionToScreen('levant');
      g.fillStyle(0x4ea876, 0.16 + pulse * 0.08);
      g.fillEllipse(af.x + 25, af.y - 30, 260, 145);
      g.fillEllipse(lv.x - 10, lv.y + 5, 190, 120);
    } else if (era.crisisType === 'aridification') {
      const af = this.regionToScreen('africa');
      g.fillStyle(0xd98a3c, 0.15 + pulse * 0.07);
      g.fillEllipse(af.x, af.y - 10, 250, 155);
    } else if (era.crisisType === 'volcanic_winter') {
      // Warm volcanic ash haze + drifting ash specks
      g.fillStyle(0x1f1924, 0.24 + pulse * 0.06);
      g.fillRect(0, 0, w, h);
      for (const p of this.particles) {
        g.fillStyle(0xe8c7a3, p.alpha * 0.6);
        g.fillCircle(p.x * w, p.y * h, p.size);
      }
    } else if (era.crisisType === 'glacial_advance' || era.crisisType === 'glacial_maximum') {
      // Advancing northern ice sheets over Europe & northern Asia
      const depthFactor = era.crisisType === 'glacial_maximum' ? 0.36 : 0.27;
      const iceH = h * (depthFactor + pulse * 0.015);
      g.fillStyle(0xcce8f4, era.crisisType === 'glacial_maximum' ? 0.32 : 0.22);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(w, 0);
      g.lineTo(w, iceH * 0.88);
      g.lineTo(w * 0.78, iceH * 1.04);
      g.lineTo(w * 0.56, iceH * 0.82);
      g.lineTo(w * 0.34, iceH * 1.12);
      g.lineTo(w * 0.16, iceH * 0.92);
      g.lineTo(0, iceH * 0.78);
      g.closePath();
      g.fillPath();

      g.lineStyle(2, 0xe8f7ff, 0.55);
      g.strokePath();

      // Drifting glacial snow motes
      for (const p of this.particles) {
        if (p.y < depthFactor + 0.22) {
          g.fillStyle(0xe8f7ff, p.alpha * 0.75);
          g.fillCircle(p.x * w, p.y * h, p.size);
        }
      }
    } else if (era.crisisType === 'interglacial') {
      // Warm sunlit band over Eurasia
      const eu = this.regionToScreen('europe');
      const ea = this.regionToScreen('east_asia');
      g.fillStyle(0xe6b86a, 0.1 + pulse * 0.05);
      g.fillEllipse((eu.x + ea.x) * 0.5, (eu.y + ea.y) * 0.5, w * 0.55, h * 0.32);
    }
  }

  private drawCorridors(): void {
    const g = this.corridorGraphics;
    g.clear();
    if (!this.sim) return;

    const st = this.sim.state;
    const open = this.sim.getOpenCorridors(st.viewingEraIndex);
    const traceFrom = st.tracingFromRegionId;

    for (const c of open) {
      const p0 = this.regionToScreen(c.from);
      const p2 = this.regionToScreen(c.to);
      const midX = (p0.x + p2.x) * 0.5;
      const midY = (p0.y + p2.y) * 0.5;
      const dx = p2.x - p0.x;
      const dy = p2.y - p0.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const ctrlX = midX + nx * c.curveOffset;
      const ctrlY = midY + ny * c.curveOffset;

      const isActive = st.activeCorridors.includes(c.id);
      const isHighlighted =
        traceFrom !== null &&
        ((c.from === traceFrom && !st.regions[c.to].sapiensPresent) ||
          (c.to === traceFrom && !st.regions[c.from].sapiensPresent));

      const steps = 26;
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const inv = 1 - t;
        pts.push({
          x: inv * inv * p0.x + 2 * inv * t * ctrlX + t * t * p2.x,
          y: inv * inv * p0.y + 2 * inv * t * ctrlY + t * t * p2.y,
        });
      }

      if (isActive) {
        // Luminous golden-ochre active migration wave
        g.lineStyle(8, 0xf5d38c, 0.16);
        this.strokePolyline(g, pts);
        g.lineStyle(3.2, 0xf5d38c, 0.92);
        this.strokePolyline(g, pts);

        // Traveling migration wave beads
        for (let b = 0; b < 3; b++) {
          const u = (this.elapsed * 0.34 + b / 3) % 1;
          const idx = Math.min(steps, Math.floor(u * steps));
          const pt = pts[idx];
          g.fillStyle(0xfff5d6, 0.95);
          g.fillCircle(pt.x, pt.y, 4.2);
          g.fillStyle(0xf4a261, 0.35);
          g.fillCircle(pt.x, pt.y, 8.5);
        }
      } else if (isHighlighted) {
        const pulse = 0.6 + 0.4 * Math.sin(this.elapsed * 5.0);
        g.lineStyle(7, 0xf4a261, 0.25 * pulse);
        this.strokePolyline(g, pts);
        g.lineStyle(3, 0xffd28a, 0.95);
        this.strokeDashedPolyline(g, pts, 2);
      } else {
        // Subtle cartographic dashed corridor
        g.lineStyle(2, 0xe6b86a, 0.42);
        this.strokeDashedPolyline(g, pts, 2);
      }
    }
  }

  private strokePolyline(g: Phaser.GameObjects.Graphics, pts: { x: number; y: number }[]): void {
    if (pts.length < 2) return;
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(pts[i].x, pts[i].y);
    }
    g.strokePath();
  }

  private strokeDashedPolyline(
    g: Phaser.GameObjects.Graphics,
    pts: { x: number; y: number }[],
    stride: number,
  ): void {
    for (let i = 0; i < pts.length - 1; i += stride) {
      g.beginPath();
      g.moveTo(pts[i].x, pts[i].y);
      g.lineTo(pts[i + 1].x, pts[i + 1].y);
      g.strokePath();
    }
  }

  private drawFxLayer(): void {
    const g = this.fxGraphics;
    g.clear();

    // Expanding discovery / migration ripples
    for (const r of this.ripples) {
      const p = r.age / r.duration;
      const rad = 18 + (r.maxRadius - 18) * (1 - Math.pow(1 - p, 2));
      const alpha = Math.max(0, 1 - p);
      g.lineStyle(3.2, r.color, alpha * 0.9);
      g.strokeCircle(r.x, r.y, rad);
      g.lineStyle(1.5, 0xfff5d6, alpha * 0.5);
      g.strokeCircle(r.x, r.y, rad * 0.72);
    }

    // Subtle glowing ember pulse over discovered hearths
    if (this.sim) {
      const st = this.sim.state;
      const glow = 0.5 + 0.5 * Math.sin(this.elapsed * 3.2);
      for (const id of REGION_ORDER) {
        if (st.regions[id].hearthDiscovered) {
          const pos = this.regionToScreen(id);
          const off = this.scale.width < 900 ? -18 : -24;
          g.fillStyle(0xf4a261, 0.18 + glow * 0.16);
          g.fillCircle(pos.x + off, pos.y + off * 0.85, 16 + glow * 4);
        }
      }
    }
  }
}
