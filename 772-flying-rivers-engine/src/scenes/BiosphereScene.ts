import Phaser from 'phaser';
import { FLYING_RIVER_PATHS } from '../mapData';
import type { BiosphereSimulation } from '../simulation';
import type { SectorState } from '../types';

interface MapTransform {
  x: number;
  y: number;
  w: number;
  h: number;
  hexRadius: number;
}

interface DustMote {
  offsetT: number;
  lateral: number;
  size: number;
  speed: number;
}

interface RippleFx {
  u: number;
  v: number;
  age: number;
  maxAge: number;
  color: number;
  maxRadius: number;
}

export class BiosphereScene extends Phaser.Scene {
  private sim!: BiosphereSimulation;
  private onHoverSector?: (sector: SectorState | null) => void;
  private onFirstGesture?: () => void;

  private bgImage?: Phaser.GameObjects.Image;
  private sectorGfx!: Phaser.GameObjects.Graphics;
  private riverGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private uiGfx!: Phaser.GameObjects.Graphics;
  private zoneLabels: Phaser.GameObjects.Text[] = [];

  private mapRect: MapTransform = { x: 0, y: 0, w: 1280, h: 720, hexRadius: 34 };
  private riverCurves: Phaser.Curves.Spline[] = [];
  private animTime = 0;
  private hoveredSectorId: number | null = null;
  private isDraggingCorridor = false;
  private lastPaintedSectorId: number | null = null;
  private ripples: RippleFx[] = [];
  private dustMotes: DustMote[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private sectorFxHandler?: (payload: { sectorId: number; kind: 'plant' | 'rain' | 'fire' | 'dust' }) => void;

  constructor() {
    super({ key: 'BiosphereScene' });
  }

  public bindContext(
    sim: BiosphereSimulation,
    onHoverSector: (sector: SectorState | null) => void,
    onFirstGesture: () => void
  ): void {
    this.sim = sim;
    this.onHoverSector = onHoverSector;
    this.onFirstGesture = onFirstGesture;
  }

  public preload(): void {
    if (!this.textures.exists('south_america_sat')) {
      this.load.image('south_america_sat', 'assets/backgrounds/south_america_sat.png');
    }
  }

  public create(): void {
    this.animTime = 0;
    this.hoveredSectorId = null;
    this.isDraggingCorridor = false;
    this.lastPaintedSectorId = null;
    this.ripples = [];
    this.zoneLabels = [];

    // Seed dust motes
    this.dustMotes = Array.from({ length: 46 }, (_, i) => ({
      offsetT: (i / 46) * 0.42,
      lateral: ((i * 37) % 100) / 100 - 0.5,
      size: 2.2 + (i % 4) * 1.1,
      speed: 0.85 + (i % 5) * 0.08,
    }));

    // Background satellite map
    this.bgImage = this.add.image(0, 0, 'south_america_sat').setOrigin(0, 0).setDepth(0);

    // Layered vector graphics
    this.sectorGfx = this.add.graphics().setDepth(2);
    this.riverGfx = this.add.graphics().setDepth(4);
    this.fxGfx = this.add.graphics().setDepth(6);
    this.uiGfx = this.add.graphics().setDepth(8);

    // Subtle cartographic region labels (clean diegetic satellite typography)
    const labelDefs = [
      { text: 'ATLANTIC TRADE WINDS', u: 0.78, v: 0.16, color: '#7be8ff' },
      { text: 'AMAZON BASIN', u: 0.45, v: 0.39, color: '#a8ffd9' },
      { text: 'ANDES BARRIER', u: 0.18, v: 0.55, color: '#d0e2f0' },
      { text: 'SOUTHERN PLAINS', u: 0.56, v: 0.86, color: '#d8f0c8' },
    ];
    for (const def of labelDefs) {
      const t = this.add
        .text(0, 0, def.text, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: def.color,
          stroke: '#04121c',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setAlpha(0.76)
        .setDepth(5)
        .setData('u', def.u)
        .setData('v', def.v);
      this.zoneLabels.push(t);
    }

    // Listen to simulation VFX events
    this.sectorFxHandler = ({ sectorId, kind }) => {
      const s = this.sim.sectors[sectorId];
      if (!s) return;
      if (kind === 'plant') {
        this.ripples.push({ u: s.u, v: s.v, age: 0, maxAge: 0.75, color: 0x34e89e, maxRadius: 1.65 });
      } else if (kind === 'rain') {
        this.ripples.push({ u: s.u, v: s.v, age: 0, maxAge: 1.15, color: 0x38e8ff, maxRadius: 2.9 });
      } else if (kind === 'fire') {
        this.ripples.push({ u: s.u, v: s.v, age: 0, maxAge: 1.1, color: 0xff4d5a, maxRadius: 2.4 });
      }
    };
    this.sim.on('sectorFx', this.sectorFxHandler);

    // Responsive layout
    this.updateLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Pointer / Touch controls (direct tap or drag on map sectors)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.onFirstGesture?.();
      const snap = this.sim.getSnapshot();
      if (snap.screen !== 'playing' || snap.paused) return;

      const sector = this.pickSectorAt(pointer.x, pointer.y);
      if (snap.activeTool === 'satellite') {
        this.sim.triggerSatellite();
        return;
      }
      if (sector) {
        this.sim.applyToolAtSector(sector.id);
        if (snap.activeTool === 'corridor') {
          this.isDraggingCorridor = true;
          this.lastPaintedSectorId = sector.id;
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      const sector = this.pickSectorAt(pointer.x, pointer.y);
      const nextId = sector ? sector.id : null;
      if (nextId !== this.hoveredSectorId) {
        this.hoveredSectorId = nextId;
        this.onHoverSector?.(sector);
      }

      if (this.isDraggingCorridor && pointer.isDown && sector && sector.id !== this.lastPaintedSectorId) {
        const snap = this.sim.getSnapshot();
        if (snap.screen === 'playing' && !snap.paused && snap.activeTool === 'corridor') {
          this.sim.applyToolAtSector(sector.id, 'corridor');
          this.lastPaintedSectorId = sector.id;
        }
      }
    });

    this.input.on('pointerup', () => {
      this.isDraggingCorridor = false;
      this.lastPaintedSectorId = null;
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.sectorFxHandler) {
        this.sim.off('sectorFx', this.sectorFxHandler);
      }
    });
  }

  private updateLayout(viewW: number, viewH: number): void {
    const imgAspect = 2.0; // 2048 / 1024
    const viewAspect = viewW / Math.max(1, viewH);

    // Cover viewport while keeping Amazon basin (u=0.22..0.78, v=0.18..0.90) well framed
    let drawW: number;
    let drawH: number;
    if (viewAspect > imgAspect) {
      drawW = viewW;
      drawH = viewW / imgAspect;
    } else {
      drawH = viewH;
      drawW = viewH * imgAspect;
    }

    // Center slightly right-of-center so South America (u=0.22..0.78) sits dead-center
    const offsetX = (viewW - drawW) * 0.5;
    const offsetY = (viewH - drawH) * 0.5;

    this.mapRect = {
      x: offsetX,
      y: offsetY,
      w: drawW,
      h: drawH,
      hexRadius: Math.max(18, Math.min(44, drawH * 0.044)),
    };

    if (this.bgImage) {
      this.bgImage.setPosition(offsetX, offsetY).setDisplaySize(drawW, drawH);
    }

    // Rebuild flying-river splines in screen pixels
    this.riverCurves = FLYING_RIVER_PATHS.map((rp) => {
      const pts = rp.points.map((p) => new Phaser.Math.Vector2(this.toScreenX(p.u), this.toScreenY(p.v)));
      return new Phaser.Curves.Spline(pts);
    });

    // Reposition cartographic labels
    for (const lbl of this.zoneLabels) {
      const u = lbl.getData('u') as number;
      const v = lbl.getData('v') as number;
      lbl.setPosition(this.toScreenX(u), this.toScreenY(v));
      lbl.setFontSize(viewW < 860 ? '9px' : '11px');
    }
  }

  private toScreenX(u: number): number {
    return this.mapRect.x + u * this.mapRect.w;
  }

  private toScreenY(v: number): number {
    return this.mapRect.y + v * this.mapRect.h;
  }

  private pickSectorAt(px: number, py: number): SectorState | null {
    const r = this.mapRect.hexRadius * 1.12;
    let best: SectorState | null = null;
    let bestDist = r;
    for (const s of this.sim.sectors) {
      const sx = this.toScreenX(s.u);
      const sy = this.toScreenY(s.v);
      const d = Math.hypot(px - sx, py - sy);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.animTime += dt;
    this.sim.step(dt);

    // Update ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].age += dt;
      if (this.ripples[i].age >= this.ripples[i].maxAge) {
        this.ripples.splice(i, 1);
      }
    }

    this.renderSectors();
    this.renderFlyingRivers();
    this.renderEffects();
    this.renderCursorOverlay();
  }

  private drawHex(
    gfx: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
    fillColor: number,
    fillAlpha: number,
    strokeColor: number,
    strokeAlpha: number,
    strokeWidth = 1.5
  ): void {
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 3) * i - Math.PI / 6;
      pts.push(new Phaser.Math.Vector2(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r));
    }
    if (fillAlpha > 0) {
      gfx.fillStyle(fillColor, fillAlpha);
      gfx.fillPoints(pts, true);
    }
    if (strokeAlpha > 0 && strokeWidth > 0) {
      gfx.lineStyle(strokeWidth, strokeColor, strokeAlpha);
      gfx.strokePoints(pts, true, true);
    }
  }

  private renderSectors(): void {
    const g = this.sectorGfx;
    g.clear();

    const snap = this.sim.getSnapshot();
    const r = this.mapRect.hexRadius;
    const satActive = snap.satelliteActiveTimer > 0;

    for (const s of this.sim.sectors) {
      const cx = this.toScreenX(s.u);
      const cy = this.toScreenY(s.v);

      // Determine sector fill & stroke from canopy / savannization / fire state
      let fillColor = 0x16a35a;
      let fillAlpha = 0.24;
      let strokeColor = 0x52f2b4;
      let strokeAlpha = 0.34;
      let strokeW = 1.4;

      if (s.fire > 5) {
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 11 + s.id);
        fillColor = pulse > 0.5 ? 0xff4526 : 0xd92638;
        fillAlpha = 0.42 + (s.fire / 100) * 0.28;
        strokeColor = 0xffb347;
        strokeAlpha = 0.92;
        strokeW = 2.4;
      } else if (s.canopy < 35) {
        // Savannization / degraded corridor
        fillColor = 0xc98b38;
        fillAlpha = 0.36;
        strokeColor = 0xf2b552;
        strokeAlpha = 0.55;
      } else if (s.canopy < 62) {
        // Stressed transitional woodland
        fillColor = 0x7ea83e;
        fillAlpha = 0.26;
        strokeColor = 0xc7e06e;
        strokeAlpha = 0.4;
      } else {
        // Lush deep rainforest
        fillColor = 0x18c973;
        fillAlpha = 0.16 + (s.canopy / 100) * 0.14;
        strokeColor = 0x4ef0a8;
        strokeAlpha = 0.32;
      }

      this.drawHex(g, cx, cy, r * 0.92, fillColor, fillAlpha, strokeColor, strokeAlpha, strokeW);

      // Bio-Corridor fire-resistant emerald ring
      if (s.buffer > 15) {
        const bufAlpha = Math.min(0.95, 0.35 + (s.buffer / 100) * 0.6);
        this.drawHex(g, cx, cy, r * 0.78, 0x34e89e, 0.08, 0x34e89e, bufAlpha, 2.2);
      }

      // Saharan Dust phosphorus golden shimmer
      if (s.phosphorus > 8) {
        const shimmer = 0.2 + 0.18 * Math.sin(this.animTime * 6 + s.id * 1.3);
        this.drawHex(g, cx, cy, r * 0.85, 0xf5cc66, shimmer * (s.phosphorus / 100), 0xffe28a, 0.55, 1.5);
      }

      // Active Mega Firestorm animated flame core & embers
      if (s.fire > 5) {
        const fScale = 0.35 + (s.fire / 100) * 0.5;
        const flicker = Math.sin(this.animTime * 14 + s.id * 2.1) * 3;
        g.fillStyle(0xff6b2b, 0.85);
        g.fillCircle(cx, cy - 2 + flicker * 0.4, r * 0.34 * fScale);
        g.fillStyle(0xffe066, 0.92);
        g.fillCircle(cx + flicker * 0.3, cy - 4, r * 0.17 * fScale);
      }

      // Satellite Tracking: highlight upcoming drought hotspots & imminent ignition risk!
      if (satActive && s.fire <= 0 && s.droughtRisk >= 42) {
        const danger = Math.min(1, (s.droughtRisk - 42) / 52);
        const pulse = 0.6 + 0.4 * Math.sin(this.animTime * 7 + s.id);
        const retColor = danger > 0.55 ? 0xff5a67 : 0xffc857;
        g.lineStyle(2.0, retColor, 0.75 * pulse);
        g.strokeCircle(cx, cy, r * (0.64 + 0.12 * pulse));
        // Crosshair ticks
        const tick = r * 0.32;
        g.lineBetween(cx - tick, cy, cx - tick * 0.45, cy);
        g.lineBetween(cx + tick * 0.45, cy, cx + tick, cy);
        g.lineBetween(cx, cy - tick, cx, cy - tick * 0.45);
        g.lineBetween(cx, cy + tick * 0.45, cx, cy + tick);
      }
    }
  }

  private renderFlyingRivers(): void {
    const g = this.riverGfx;
    g.clear();

    const snap = this.sim.getSnapshot();
    const recyclingRatio = Math.max(0.08, snap.moistureRecyclingPct / 100);
    const inDanger = snap.inTippingDanger;

    // Rivers stall and shorten inland as moisture recycling drops below tipping threshold!
    const maxT = inDanger
      ? Math.max(0.32, 0.42 + (snap.moistureRecyclingPct / snap.tippingThresholdPct) * 0.42)
      : Math.min(1.0, 0.72 + recyclingRatio * 0.32);

    const baseColor = inDanger ? 0xffb36b : 0x38e8ff;
    const coreColor = inDanger ? 0xffe4b8 : 0xc7fbff;

    FLYING_RIVER_PATHS.forEach((rp, idx) => {
      const curve = this.riverCurves[idx];
      if (!curve) return;

      // Local health of feeder sectors along this river branch
      let feederAvg = 0;
      for (const sid of rp.feederSectors) {
        const s = this.sim.sectors[sid];
        if (s) feederAvg += (s.canopy * 0.6 + s.moisture * 0.4) / 100;
      }
      feederAvg = feederAvg / Math.max(1, rp.feederSectors.length);

      const strength = Math.max(0.18, Math.min(1.15, feederAvg * 0.75 + recyclingRatio * 0.45));
      const steps = 42;
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * maxT;
        pts.push(curve.getPoint(t));
      }

      // Soft outer atmospheric cyan glow ribbon
      const outerW = Math.max(4, this.mapRect.hexRadius * 0.62 * rp.widthFactor * strength);
      g.lineStyle(outerW, baseColor, 0.14 * strength);
      g.beginPath();
      pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.strokePath();

      // Mid luminous moisture stream
      const midW = outerW * 0.44;
      g.lineStyle(midW, baseColor, 0.34 * strength);
      g.beginPath();
      pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
      g.strokePath();

      // Animated flowing cyan stream dashes (conveys sweeping Atlantic -> Andes -> Plains motion!)
      const dashCount = 9;
      const speed = 0.16 + strength * 0.14;
      for (let d = 0; d < dashCount; d++) {
        const headT = ((this.animTime * speed + d / dashCount + idx * 0.13) % 1) * maxT;
        const tailT = Math.max(0, headT - 0.085);
        if (headT <= 0.02) continue;

        const p0 = curve.getPoint(tailT);
        const p1 = curve.getPoint((tailT + headT) * 0.5);
        const p2 = curve.getPoint(headT);

        const edgeFade = Math.sin(Math.min(1, headT / maxT) * Math.PI);
        g.lineStyle(Math.max(1.8, midW * 0.42), coreColor, 0.78 * edgeFade * strength);
        g.beginPath();
        g.moveTo(p0.x, p0.y);
        g.lineTo(p1.x, p1.y);
        g.lineTo(p2.x, p2.y);
        g.strokePath();

        // Bright moisture droplet head
        g.fillStyle(0xffffff, 0.85 * edgeFade * strength);
        g.fillCircle(p2.x, p2.y, Math.max(2.0, midW * 0.25));
      }

      // Inland rainfall shimmer at the southern plains terminus when river is reaching inland
      if (maxT > 0.76 && !inDanger) {
        const endPt = curve.getPoint(maxT * 0.95);
        const rainPulse = (this.animTime * 1.4 + idx * 0.37) % 1;
        g.lineStyle(1.6, 0x7ef2ff, (1 - rainPulse) * 0.45 * strength);
        g.strokeCircle(endPt.x, endPt.y, 10 + rainPulse * this.mapRect.hexRadius * 1.4);
      }
    });
  }

  private renderEffects(): void {
    const g = this.fxGfx;
    g.clear();

    const snap = this.sim.getSnapshot();
    const r = this.mapRect.hexRadius;

    // 1. Saharan Dust Phosphorus Fertilization Plume (NE Atlantic -> Amazon)
    if (snap.dust.active) {
      const prog = snap.dust.progress;
      const headU = 0.98 - prog * 0.62;
      const headV = 0.08 + prog * 0.36;

      // Soft golden dust band
      for (const m of this.dustMotes) {
        const t = prog * m.speed - m.offsetT;
        if (t < 0 || t > 0.95) continue;
        const u = 1.02 - t * 0.68 + m.lateral * 0.09;
        const v = 0.05 + t * 0.44 + m.lateral * 0.14;
        const alpha = Math.sin(Math.min(1, t / 0.95) * Math.PI) * 0.78;
        const px = this.toScreenX(u);
        const py = this.toScreenY(v);
        g.fillStyle(0xf5cc66, alpha);
        g.fillCircle(px, py, m.size);
        g.fillStyle(0xfff0b3, alpha * 0.45);
        g.fillCircle(px + 6, py - 3, m.size * 1.8);
      }

      // Soft translucent golden front glow
      g.fillStyle(0xf5cc66, 0.11);
      g.fillCircle(this.toScreenX(headU), this.toScreenY(headV), r * 3.1);
    }

    // 2. Local Cloud-Seeding Rainstorms & Plant Growth Pulses
    for (const s of this.sim.sectors) {
      const cx = this.toScreenX(s.u);
      const cy = this.toScreenY(s.v);

      if (s.rainFxTimer > 0) {
        const a = Math.min(1, s.rainFxTimer * 0.65);
        g.fillStyle(0x38e8ff, 0.22 * a);
        g.fillCircle(cx, cy, r * 1.15);
        // Falling diagonal rain streaks
        g.lineStyle(1.6, 0xc7fbff, 0.78 * a);
        for (let k = 0; k < 6; k++) {
          const dropPhase = (this.animTime * 4.5 + k * 0.19 + s.id) % 1;
          const dx = ((k - 2.5) / 2.5) * r * 0.75;
          const dy = -r * 0.6 + dropPhase * r * 1.2;
          g.lineBetween(cx + dx, cy + dy, cx + dx - 3, cy + dy + 9);
        }
      }

      if (s.plantFxTimer > 0) {
        const t = 1 - s.plantFxTimer / 0.85;
        g.lineStyle(2.4, 0x34e89e, (1 - t) * 0.85);
        g.strokeCircle(cx, cy, r * (0.4 + t * 0.95));
      }
    }

    // 3. Expanding Action Ripples
    for (const rp of this.ripples) {
      const t = rp.age / rp.maxAge;
      const cx = this.toScreenX(rp.u);
      const cy = this.toScreenY(rp.v);
      g.lineStyle(2.6 * (1 - t), rp.color, (1 - t) * 0.85);
      g.strokeCircle(cx, cy, r * (0.35 + t * rp.maxRadius));
    }

    // 4. Orbital Satellite Scan Sweep Ring
    if (snap.satelliteScanWave < 1) {
      const t = snap.satelliteScanWave;
      const cx = this.toScreenX(0.48);
      const cy = this.toScreenY(0.48);
      const maxR = Math.max(this.mapRect.w, this.mapRect.h) * 0.55;
      g.lineStyle(3.0, 0x38e8ff, (1 - t) * 0.85);
      g.strokeCircle(cx, cy, t * maxR);
      g.lineStyle(1.2, 0xf5cc66, (1 - t) * 0.55);
      g.strokeCircle(cx, cy, Math.max(0, t * maxR - 14));
    }
  }

  private renderCursorOverlay(): void {
    const g = this.uiGfx;
    g.clear();

    const snap = this.sim.getSnapshot();
    if (snap.screen !== 'playing' || snap.paused || this.hoveredSectorId === null) return;

    const s = this.sim.sectors[this.hoveredSectorId];
    if (!s) return;

    const cx = this.toScreenX(s.u);
    const cy = this.toScreenY(s.v);
    const r = this.mapRect.hexRadius;

    if (snap.activeTool === 'corridor') {
      this.drawHex(g, cx, cy, r * 0.98, 0x34e89e, 0.14, 0x6dffbe, 0.95, 2.4);
    } else if (snap.activeTool === 'seeding') {
      // Show cloud-seeding blast radius over target + neighbors
      g.lineStyle(2.2, 0x38e8ff, 0.85);
      g.strokeCircle(cx, cy, r * 2.15);
      this.drawHex(g, cx, cy, r * 0.98, 0x38e8ff, 0.16, 0x9ff3ff, 0.95, 2.2);
    } else if (snap.activeTool === 'satellite') {
      g.lineStyle(1.8, 0xf5cc66, 0.8);
      g.strokeCircle(cx, cy, r * 1.15);
    }
  }
}
