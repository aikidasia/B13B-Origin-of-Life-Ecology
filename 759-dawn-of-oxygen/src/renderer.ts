import Phaser from 'phaser';
import { BiosphereSim } from './simulation';
import { Colony, MICROBE_CONFIGS, MicrobeType } from './types';

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  kind: 'o2' | 'fe' | 'ch4' | 'ice';
}

interface BurstRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(c1: number, c2: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  const r2 = (c2 >> 16) & 0xff;
  const g2 = (c2 >> 8) & 0xff;
  const b2 = c2 & 0xff;
  const r = Math.round(lerp(r1, r2, clamped));
  const g = Math.round(lerp(g1, g2, clamped));
  const b = Math.round(lerp(b1, b2, clamped));
  return (r << 16) | (g << 8) | b;
}

export class OceanScene extends Phaser.Scene {
  private sim!: BiosphereSim;
  private onUiSync?: () => void;

  private bgGfx!: Phaser.GameObjects.Graphics;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private frostGfx!: Phaser.GameObjects.Graphics;

  private motes: AmbientMote[] = [];
  private bursts: BurstRing[] = [];
  private animTime = 0;

  // Pointer & drag-to-pair state
  private pointerScreen = { x: -1000, y: -1000, inside: false };
  private dragSourceId: number | null = null;
  private linkFirstId: number | null = null;
  private pointerDownPos = { x: 0, y: 0 };
  private isDraggingLink = false;

  // Playfield screen rect (inside HUD safe area)
  private field = { x: 0, y: 64, w: 1280, h: 560 };

  private onResizeBound?: (size: Phaser.Structs.Size) => void;
  private onColonyRemovedBound?: (col: Colony) => void;
  private onEventSpawnedBound?: (ev: { x: number; y: number; kind: string }) => void;

  constructor() {
    super({ key: 'OceanScene' });
  }

  init(data?: { sim?: BiosphereSim; onUiSync?: () => void }): void {
    if (data?.sim) this.sim = data.sim;
    if (data?.onUiSync) this.onUiSync = data.onUiSync;
    this.dragSourceId = null;
    this.linkFirstId = null;
    this.isDraggingLink = false;
    this.bursts = [];
  }

  create(): void {
    this.bgGfx = this.add.graphics().setDepth(0);
    this.worldGfx = this.add.graphics().setDepth(10);
    this.fxGfx = this.add.graphics().setDepth(20);
    this.frostGfx = this.add.graphics().setDepth(30);

    this.initMotes();
    this.updateLayout(this.scale.width, this.scale.height);

    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.onColonyRemovedBound = (col: Colony) => {
      const p = this.normToScreen(col.x, col.y);
      this.bursts.push({
        x: p.x,
        y: p.y,
        radius: 10,
        maxRadius: 56,
        color: MICROBE_CONFIGS[col.type].color,
        alpha: 0.85,
      });
    };
    this.onEventSpawnedBound = (ev: { x: number; y: number; kind: string }) => {
      const p = this.normToScreen(ev.x, ev.y);
      this.bursts.push({
        x: p.x,
        y: p.y,
        radius: 14,
        maxRadius: 110,
        color: ev.kind === 'tectonic_rift' ? 0xff7b29 : 0xe07bff,
        alpha: 0.9,
      });
    };
    this.sim.on('colonyRemoved', this.onColonyRemovedBound);
    this.sim.on('eventSpawned', this.onEventSpawnedBound);

    this.setupInput();

    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.onColonyRemovedBound) this.sim.off('colonyRemoved', this.onColonyRemovedBound);
      if (this.onEventSpawnedBound) this.sim.off('eventSpawned', this.onEventSpawnedBound);
    });
  }

  private initMotes(): void {
    this.motes = [];
    const kinds: AmbientMote['kind'][] = ['fe', 'o2', 'ch4', 'ice'];
    for (let i = 0; i < 76; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.008 - Math.random() * 0.016,
        size: 1.5 + Math.random() * 2.8,
        phase: Math.random() * Math.PI * 2,
        kind: kinds[i % kinds.length],
      });
    }
  }

  private updateLayout(w: number, h: number): void {
    const compact = h < 480 || w < 640;
    const topMargin = compact ? 52 : 70;
    const bottomMargin = compact ? 74 : 92;
    this.field = {
      x: 0,
      y: topMargin,
      w: Math.max(200, w),
      h: Math.max(180, h - topMargin - bottomMargin),
    };
  }

  private normToScreen(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.field.x + nx * this.field.w,
      y: this.field.y + ny * this.field.h,
    };
  }

  private screenToNorm(sx: number, sy: number): { nx: number; ny: number } {
    return {
      nx: (sx - this.field.x) / this.field.w,
      ny: (sy - this.field.y) / this.field.h,
    };
  }

  private setupInput(): void {
    this.input.mouse?.disableContextMenu();

    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      this.pointerScreen = { x: p.x, y: p.y, inside: true };
      if (this.dragSourceId !== null && p.isDown) {
        if (Math.hypot(p.x - this.pointerDownPos.x, p.y - this.pointerDownPos.y) > 14) {
          this.isDraggingLink = true;
        }
      }
    });

    this.input.on('pointerout', () => {
      this.pointerScreen.inside = false;
    });

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing') return;
      this.pointerDownPos = { x: p.x, y: p.y };
      this.isDraggingLink = false;
      const { nx, ny } = this.screenToNorm(p.x, p.y);
      if (ny < 0.02 || ny > 0.98) return;

      // Right-click quick cull
      if (p.rightButtonDown()) {
        const hit = this.sim.findColonyAt(nx, ny, 0.045);
        if (hit) {
          this.sim.cullColony(hit.id);
          this.onUiSync?.();
        }
        return;
      }

      const hit = this.sim.findColonyAt(nx, ny, 0.045);
      if (hit) {
        this.dragSourceId = hit.id;
      } else {
        this.dragSourceId = null;
      }
    });

    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing') return;
      if (p.rightButtonReleased()) return;

      const { nx, ny } = this.screenToNorm(p.x, p.y);
      const hit = this.sim.findColonyAt(nx, ny, 0.048);

      // Drag-to-pair between two colonies works regardless of selected tool!
      if (this.isDraggingLink && this.dragSourceId !== null) {
        if (hit && hit.id !== this.dragSourceId) {
          const ok = this.sim.createSymbiosis(this.dragSourceId, hit.id);
          if (ok) {
            const pos = this.normToScreen(hit.x, hit.y);
            this.bursts.push({ x: pos.x, y: pos.y, radius: 12, maxRadius: 68, color: 0x6bffea, alpha: 0.9 });
          }
          this.onUiSync?.();
        }
        this.dragSourceId = null;
        this.isDraggingLink = false;
        return;
      }
      this.dragSourceId = null;
      this.isDraggingLink = false;

      if (ny < 0.02 || ny > 0.98) return;

      const tool = this.sim.selectedTool;

      if (tool === 'symbiosis') {
        if (!hit) {
          this.linkFirstId = null;
          this.sim.selectedColonyId = null;
          this.onUiSync?.();
          return;
        }
        if (this.linkFirstId === null) {
          this.linkFirstId = hit.id;
          this.sim.selectedColonyId = hit.id;
        } else if (this.linkFirstId === hit.id) {
          this.linkFirstId = null;
        } else {
          const ok = this.sim.createSymbiosis(this.linkFirstId, hit.id);
          if (ok) {
            const pos = this.normToScreen(hit.x, hit.y);
            this.bursts.push({ x: pos.x, y: pos.y, radius: 12, maxRadius: 68, color: 0x6bffea, alpha: 0.9 });
          }
          this.linkFirstId = null;
        }
        this.onUiSync?.();
        return;
      }

      this.linkFirstId = null;

      if (tool === 'cull') {
        if (hit) {
          this.sim.cullColony(hit.id);
          this.onUiSync?.();
        }
        return;
      }

      if (tool === 'nurture') {
        if (hit) {
          this.sim.selectedColonyId = hit.id;
          const ok = this.sim.nurtureColony(hit.id);
          if (ok) {
            const pos = this.normToScreen(hit.x, hit.y);
            this.bursts.push({ x: pos.x, y: pos.y, radius: 10, maxRadius: 52, color: 0x7bffb5, alpha: 0.85 });
          }
          this.onUiSync?.();
        } else {
          this.sim.selectedColonyId = null;
          this.onUiSync?.();
        }
        return;
      }

      // Microbe placement tools: clicking an existing colony selects it; empty water places a new colony
      if (hit) {
        this.sim.selectedColonyId = hit.id;
        this.onUiSync?.();
      } else {
        const ok = this.sim.placeColony(tool as MicrobeType, nx, ny);
        if (ok) {
          const pos = this.normToScreen(nx, ny);
          this.bursts.push({
            x: pos.x,
            y: pos.y,
            radius: 10,
            maxRadius: 58,
            color: MICROBE_CONFIGS[tool as MicrobeType].color,
            alpha: 0.88,
          });
        }
        this.onUiSync?.();
      }
    });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.animTime += dt;
    this.sim.step(dt);

    // Update ambient motes
    const speedScale = this.sim.paused ? 0.15 : 1 - this.sim.freezeLevel * 0.45;
    for (const m of this.motes) {
      m.phase += dt * 1.8;
      m.x += (m.vx + Math.sin(m.phase) * 0.004) * dt * speedScale;
      m.y += m.vy * dt * speedScale;
      if (m.y < -0.02) {
        m.y = 1.02;
        m.x = Math.random();
      }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
    }

    // Update burst rings
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.radius += dt * 135;
      b.alpha -= dt * 1.9;
      if (b.alpha <= 0 || b.radius >= b.maxRadius) {
        this.bursts.splice(i, 1);
      }
    }

    this.renderBackdrop();
    this.renderWorld();
    this.renderFx();
    this.renderGlacialFrost();
    this.onUiSync?.();
  }

  private getPalette(): {
    deep: number;
    mid: number;
    light: number;
    contour: number;
    ironVein: number;
  } {
    // Smooth deep-time planetary color transition:
    // Archean rusty-orange -> Proterozoic vivid blue -> Snowball icy white/slate
    const blueT = Math.max(0, Math.min(1, (this.sim.o2 - 10) / 48));
    const iceT = Math.max(0, Math.min(1, this.sim.freezeLevel * 1.1));

    const deepBase = lerpColor(0x281209, 0x071d38, blueT);
    const midBase = lerpColor(0x5a2712, 0x0d456b, blueT);
    const lightBase = lerpColor(0xa64d21, 0x1c84ad, blueT);
    const contourBase = lerpColor(0xd97b38, 0x45c4e8, blueT);

    return {
      deep: lerpColor(deepBase, 0x183044, iceT * 0.8),
      mid: lerpColor(midBase, 0x355c78, iceT * 0.85),
      light: lerpColor(lightBase, 0x7ba8c4, iceT * 0.88),
      contour: lerpColor(contourBase, 0xd4f1ff, iceT * 0.9),
      ironVein: lerpColor(0x8c2d19, 0x4a1d14, blueT * 0.6),
    };
  }

  private renderBackdrop(): void {
    const g = this.bgGfx;
    g.clear();
    const w = this.scale.width;
    const h = this.scale.height;
    const pal = this.getPalette();

    // Smooth deep-time ocean gradient (top pelagic light -> mid -> deep abyssal trench)
    g.fillGradientStyle(pal.light, pal.light, pal.mid, pal.mid, 1);
    g.fillRect(0, 0, w, h * 0.52);
    g.fillGradientStyle(pal.mid, pal.mid, pal.deep, pal.deep, 1);
    g.fillRect(0, h * 0.5, w, h * 0.52);

    // Subtle deep-time bathymetric contour rings (crisp geometric vector basins)
    const cx = this.field.x + this.field.w * 0.5;
    const cy = this.field.y + this.field.h * 0.5;
    const rx = this.field.w * 0.44;
    const ry = this.field.h * 0.44;

    for (let ring = 1; ring <= 4; ring++) {
      const frac = ring * 0.24;
      const sway = Math.sin(this.animTime * 0.4 + ring * 1.1) * 6;
      g.lineStyle(1.4, pal.contour, 0.14 + (ring === 4 ? 0.08 : 0));
      g.strokeEllipse(cx + sway, cy, rx * 2 * frac, ry * 2 * frac);
    }

    // Banded Iron Formation strata along seabed corners (visible rust deposition!)
    const rustAlpha = 0.08 + (1 - this.sim.ironSink / 100) * 0.22;
    g.lineStyle(2.5, pal.ironVein, rustAlpha);
    for (let s = 0; s < 5; s++) {
      const yOff = this.field.y + this.field.h * (0.14 + s * 0.18);
      g.beginPath();
      for (let x = 0; x <= w; x += 48) {
        const wy = yOff + Math.sin(x * 0.008 + s * 1.3 + this.animTime * 0.25) * 14;
        if (x === 0) g.moveTo(x, wy);
        else g.lineTo(x, wy);
      }
      g.strokePath();
    }

    // Ambient chemical motes
    for (const m of this.motes) {
      const sx = m.x * w;
      const sy = m.y * h;
      if (m.kind === 'o2') {
        const a = Math.min(0.65, (this.sim.o2 / 80) * 0.6);
        if (a < 0.04) continue;
        g.lineStyle(1.2, 0x8ef3ff, a);
        g.strokeCircle(sx, sy, m.size + 0.8);
      } else if (m.kind === 'fe') {
        const a = Math.min(0.55, (this.sim.ironSink / 100) * 0.45);
        if (a < 0.04) continue;
        g.fillStyle(0xff9c4d, a);
        g.fillCircle(sx, sy, m.size);
      } else if (m.kind === 'ch4') {
        const a = Math.min(0.45, (this.sim.methane / 100) * 0.36);
        if (a < 0.04) continue;
        g.fillStyle(0xd98cff, a);
        g.fillCircle(sx, sy, m.size * 1.15);
      } else if (m.kind === 'ice') {
        const a = Math.min(0.85, this.sim.freezeLevel * 0.9);
        if (a < 0.05) continue;
        g.fillStyle(0xe8f9ff, a);
        g.fillRect(sx - m.size * 0.7, sy - m.size * 0.7, m.size * 1.4, m.size * 1.4);
      }
    }
  }

  private renderWorld(): void {
    const g = this.worldGfx;
    g.clear();
    const scaleUnit = Math.min(this.field.w, this.field.h) / 560;

    // 1. Dynamic Geological Events (Tectonic Rifts & Ancient Seabed Thaws)
    for (const ev of this.sim.events) {
      const pos = this.normToScreen(ev.x, ev.y);
      const radPx = ev.radius * Math.min(this.field.w, this.field.h);
      const pulse = (this.animTime * 1.6) % 1;

      if (ev.kind === 'tectonic_rift') {
        // Geothermal heat zone
        g.fillStyle(0xff6b1a, 0.12 * ev.intensity);
        g.fillCircle(pos.x, pos.y, radPx);
        g.lineStyle(2, 0xff9a3c, (1 - pulse) * 0.55 * ev.intensity);
        g.strokeCircle(pos.x, pos.y, radPx * (0.35 + pulse * 0.65));

        // Jagged molten seabed fissure
        const len = 34 * scaleUnit;
        g.lineStyle(7 * scaleUnit, 0xff5a1f, 0.45 * ev.intensity);
        g.beginPath();
        g.moveTo(pos.x - len, pos.y + 8 * scaleUnit);
        g.lineTo(pos.x - len * 0.3, pos.y - 6 * scaleUnit);
        g.lineTo(pos.x + len * 0.25, pos.y + 5 * scaleUnit);
        g.lineTo(pos.x + len, pos.y - 9 * scaleUnit);
        g.strokePath();

        g.lineStyle(2.5 * scaleUnit, 0xffe082, 0.92 * ev.intensity);
        g.beginPath();
        g.moveTo(pos.x - len, pos.y + 8 * scaleUnit);
        g.lineTo(pos.x - len * 0.3, pos.y - 6 * scaleUnit);
        g.lineTo(pos.x + len * 0.25, pos.y + 5 * scaleUnit);
        g.lineTo(pos.x + len, pos.y - 9 * scaleUnit);
        g.strokePath();
      } else {
        // Ancient Seabed Thaw (methane clathrate plume)
        g.fillStyle(0xc86bff, 0.14 * ev.intensity);
        g.fillCircle(pos.x, pos.y, radPx * 0.85);
        g.lineStyle(2, 0xe8a6ff, (1 - pulse) * 0.65 * ev.intensity);
        g.strokeCircle(pos.x, pos.y, radPx * (0.2 + pulse * 0.75));
        g.lineStyle(1.6, 0xffd166, 0.55 * ev.intensity);
        g.strokeCircle(pos.x, pos.y, 16 * scaleUnit + Math.sin(this.animTime * 4) * 3);
      }
    }

    // 2. Symbiotic Pairing Links
    const byId = new Map<number, Colony>();
    for (const c of this.sim.colonies) byId.set(c.id, c);

    for (const link of this.sim.links) {
      const a = byId.get(link.aId);
      const b = byId.get(link.bId);
      if (!a || !b) continue;
      const pa = this.normToScreen(a.x, a.y);
      const pb = this.normToScreen(b.x, b.y);

      // Outer luminous glow strand
      g.lineStyle(6 * scaleUnit, 0x52ffe8, 0.2);
      g.lineBetween(pa.x, pa.y, pb.x, pb.y);

      // Crisp inner vector tether
      g.lineStyle(2 * scaleUnit, 0x9effec, 0.82);
      g.lineBetween(pa.x, pa.y, pb.x, pb.y);

      // Two traveling nutrient/resistance orbs moving in opposite directions
      const t1 = (this.animTime * 0.55 + link.id * 0.23) % 1;
      const t2 = 1 - ((this.animTime * 0.55 + link.id * 0.23 + 0.5) % 1);
      const o1x = lerp(pa.x, pb.x, t1);
      const o1y = lerp(pa.y, pb.y, t1);
      const o2x = lerp(pa.x, pb.x, t2);
      const o2y = lerp(pa.y, pb.y, t2);

      g.fillStyle(0xffffff, 0.95);
      g.fillCircle(o1x, o1y, 3.6 * scaleUnit);
      g.fillStyle(0x63ffe6, 0.9);
      g.fillCircle(o2x, o2y, 3.2 * scaleUnit);
    }

    // 3. Microbe Colonies
    for (const col of this.sim.colonies) {
      this.drawColony(g, col, scaleUnit);
    }
  }

  private drawColony(g: Phaser.GameObjects.Graphics, col: Colony, scaleUnit: number): void {
    const pos = this.normToScreen(col.x, col.y);
    const cfg = MICROBE_CONFIGS[col.type];
    const r = cfg.radius * Math.max(0.75, Math.min(1.18, scaleUnit));
    const pulse = 1 + Math.sin(col.phase) * 0.08 + col.pulseFlash * 0.16;
    const pr = r * pulse;

    const isSelected = this.sim.selectedColonyId === col.id || this.linkFirstId === col.id;

    // Selection or symbiosis-ready ring
    if (isSelected) {
      g.lineStyle(2.2, 0xffffff, 0.9);
      g.strokeCircle(pos.x, pos.y, pr + 10);
      if (this.sim.selectedTool === 'symbiosis' || this.linkFirstId === col.id) {
        const rangePx = this.sim.getLinkRange() * Math.min(this.field.w, this.field.h);
        g.lineStyle(1.4, 0x6bffea, 0.35);
        g.strokeCircle(pos.x, pos.y, rangePx);
      }
    }

    // Symbiotic protective shield aura
    if (col.symbioticO2Resist || col.symbioticColdResist) {
      g.lineStyle(1.6, 0x73ffea, 0.45);
      g.strokeCircle(pos.x, pos.y, pr + 5.5);
    }

    // Soft outer bio-glow
    g.fillStyle(cfg.color, 0.18 + col.pulseFlash * 0.2);
    g.fillCircle(pos.x, pos.y, pr * 1.45);

    // Distinct vector silhouette per microbe strain
    if (col.type === 'cyanobacteria') {
      // Filamentous emerald-teal chain of 5 undulating photosynthetic beads
      for (let i = -2; i <= 2; i++) {
        const ang = col.phase * 0.55 + i * 0.55;
        const bx = pos.x + i * pr * 0.42;
        const by = pos.y + Math.sin(ang) * pr * 0.34;
        const br = pr * (i === 0 ? 0.5 : 0.38);
        g.fillStyle(0x0b5241, 0.95);
        g.fillCircle(bx, by, br + 2);
        g.fillStyle(0x19e6a8, 0.95);
        g.fillCircle(bx, by, br);
        g.fillStyle(0xc8fff0, 0.85);
        g.fillCircle(bx - br * 0.25, by - br * 0.25, br * 0.32);
      }
      // Rising O2 micro-bubble accent
      const bubY = pos.y - pr * (0.9 + ((col.phase * 0.35) % 0.8));
      g.lineStyle(1.4, 0xa8f9ff, 0.8);
      g.strokeCircle(pos.x + Math.sin(col.phase) * 5, bubY, 3.2);
    } else if (col.type === 'methanogen') {
      // Spiky archaeal starburst with warm violet-gold core
      const spikes = 8;
      g.lineStyle(2.4, 0xf2b5ff, 0.85);
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2 + col.phase * 0.22;
        const tip = pr * (1.08 + Math.sin(col.phase * 1.5 + i) * 0.14);
        g.lineBetween(
          pos.x + Math.cos(a) * pr * 0.55,
          pos.y + Math.sin(a) * pr * 0.55,
          pos.x + Math.cos(a) * tip,
          pos.y + Math.sin(a) * tip
        );
      }
      g.fillStyle(0x4b1a63, 0.95);
      g.fillCircle(pos.x, pos.y, pr * 0.78);
      g.fillStyle(0xd97bff, 0.95);
      g.fillCircle(pos.x, pos.y, pr * 0.62);
      g.fillStyle(0xffd166, 0.92);
      g.fillCircle(pos.x, pos.y, pr * 0.28);
    } else if (col.type === 'iron_oxidizer') {
      // Armored hexagonal mineral-plated cluster
      const hexPts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + col.phase * 0.12;
        hexPts.push(new Phaser.Math.Vector2(pos.x + Math.cos(a) * pr * 0.96, pos.y + Math.sin(a) * pr * 0.96));
      }
      g.fillStyle(0x63240c, 0.95);
      g.fillPoints(hexPts, true);
      g.lineStyle(2.4, 0xffa65c, 0.95);
      g.strokePoints(hexPts, true);

      // Inner copper mineral core
      g.fillStyle(0xff8c42, 0.95);
      g.fillCircle(pos.x, pos.y, pr * 0.52);
      g.fillStyle(0xffe1b8, 0.9);
      g.fillCircle(pos.x - pr * 0.12, pos.y - pr * 0.12, pr * 0.22);
    } else {
      // Aerobic Protist: sleek electric-blue eukaryotic cell with twin swimming flagella
      const heading = Math.atan2(col.vy, col.vx);
      // Twin undulating flagella trailing behind
      g.lineStyle(2.0, 0x9ef0ff, 0.85);
      for (const side of [-1, 1]) {
        g.beginPath();
        for (let seg = 0; seg <= 4; seg++) {
          const d = pr * (0.6 + seg * 0.32);
          const wave = Math.sin(col.phase * 2.2 - seg * 1.1) * 4.5 * side;
          const fx = pos.x - Math.cos(heading) * d - Math.sin(heading) * wave;
          const fy = pos.y - Math.sin(heading) * d + Math.cos(heading) * wave;
          if (seg === 0) g.moveTo(fx, fy);
          else g.lineTo(fx, fy);
        }
        g.strokePath();
      }
      // Translucent outer membrane
      g.fillStyle(0x0b3a66, 0.9);
      g.fillCircle(pos.x, pos.y, pr * 0.92);
      g.lineStyle(2.4, 0x5ce1ff, 0.95);
      g.strokeCircle(pos.x, pos.y, pr * 0.92);
      // Radiant eukaryotic nucleus
      g.fillStyle(0x38d6ff, 0.95);
      g.fillCircle(pos.x, pos.y, pr * 0.52);
      g.fillStyle(0xffffff, 0.95);
      g.fillCircle(pos.x, pos.y, pr * 0.24);
      // Orbiting golden ATP energy spark
      const orbA = col.phase * 1.4;
      g.fillStyle(0xffe66d, 0.95);
      g.fillCircle(pos.x + Math.cos(orbA) * pr * 1.12, pos.y + Math.sin(orbA) * pr * 1.12, 3.0);
    }

    // Stress warning indicators (O2 toxicity red-amber pulse or glacial frost ring)
    if (col.stressO2 > 0.18) {
      const a = 0.4 + Math.sin(this.animTime * 9) * 0.35;
      g.lineStyle(2.2, 0xff4d6d, a);
      g.strokeCircle(pos.x, pos.y, pr + 3);
    } else if (col.stressCold > 0.18) {
      g.lineStyle(2.2, 0xb8f2ff, 0.78);
      g.strokeCircle(pos.x, pos.y, pr + 3);
    }

    // Compact health arc underneath if damaged
    if (col.health < col.maxHealth - 2) {
      const frac = Math.max(0, col.health / col.maxHealth);
      const barW = pr * 1.7;
      const barY = pos.y + pr + 7;
      g.fillStyle(0x08131f, 0.75);
      g.fillRect(pos.x - barW / 2, barY, barW, 4);
      g.fillStyle(frac > 0.45 ? 0x52ffa8 : 0xff5c77, 0.95);
      g.fillRect(pos.x - barW / 2, barY, barW * frac, 4);
    }
  }

  private renderFx(): void {
    const g = this.fxGfx;
    g.clear();

    // Expanding feedback burst rings
    for (const b of this.bursts) {
      g.lineStyle(2.4, b.color, Math.max(0, b.alpha));
      g.strokeCircle(b.x, b.y, b.radius);
    }

    if (this.sim.screen !== 'playing' || !this.pointerScreen.inside) return;

    // Live drag-to-pair tether preview
    const activeSourceId = this.isDraggingLink ? this.dragSourceId : this.linkFirstId;
    if (activeSourceId !== null) {
      const src = this.sim.colonies.find((c) => c.id === activeSourceId);
      if (src) {
        const ps = this.normToScreen(src.x, src.y);
        const rangePx = this.sim.getLinkRange() * Math.min(this.field.w, this.field.h);
        g.lineStyle(1.4, 0x6bffea, 0.35);
        g.strokeCircle(ps.x, ps.y, rangePx);
        g.lineStyle(2.4, 0x9effec, 0.85);
        g.lineBetween(ps.x, ps.y, this.pointerScreen.x, this.pointerScreen.y);
        return;
      }
    }

    // Placement ghost reticle for microbe placement tools
    const tool = this.sim.selectedTool;
    if (tool === 'cyanobacteria' || tool === 'methanogen' || tool === 'iron_oxidizer' || tool === 'aerobe') {
      const { nx, ny } = this.screenToNorm(this.pointerScreen.x, this.pointerScreen.y);
      if (ny > 0.04 && ny < 0.96) {
        const check = this.sim.canPlaceColony(tool, nx, ny);
        const cfg = MICROBE_CONFIGS[tool];
        g.lineStyle(2, check.ok ? cfg.color : 0xff5964, check.ok ? 0.78 : 0.6);
        g.strokeCircle(this.pointerScreen.x, this.pointerScreen.y, cfg.radius * 0.95);
        g.fillStyle(check.ok ? cfg.color : 0xff5964, 0.14);
        g.fillCircle(this.pointerScreen.x, this.pointerScreen.y, cfg.radius * 0.95);
      }
    }
  }

  private renderGlacialFrost(): void {
    const g = this.frostGfx;
    g.clear();
    const f = this.sim.freezeLevel;
    if (f <= 0.02) return;

    const w = this.scale.width;
    const h = this.scale.height;
    const depth = Math.min(w, h) * (0.04 + f * 0.24);

    // Layered creeping icy vignette bands along all 4 viewport edges
    const layers = 5;
    for (let i = 0; i < layers; i++) {
      const frac = (i + 1) / layers;
      const thick = depth * frac;
      const alpha = (1 - frac * 0.72) * f * 0.42;
      g.fillStyle(0xdcf5ff, alpha);
      g.fillRect(0, 0, w, thick * 0.75);
      g.fillRect(0, h - thick * 0.75, w, thick * 0.75);
      g.fillRect(0, 0, thick, h);
      g.fillRect(w - thick, 0, thick, h);
    }

    // Crisp geometric frost crystal shards jutting inward from screen edges
    const shardCount = 14;
    g.fillStyle(0xeefaff, Math.min(0.65, f * 0.7));
    g.lineStyle(1.4, 0x9ce3ff, Math.min(0.75, f * 0.8));

    for (let i = 0; i < shardCount; i++) {
      const t = (i + 0.5) / shardCount;
      const spikeLen = depth * (0.55 + ((i * 37) % 10) * 0.065);
      const halfBase = 16 + ((i * 19) % 14);

      // Left edge crystal
      const ly = t * h;
      g.fillTriangle(0, ly - halfBase, 0, ly + halfBase, spikeLen, ly);
      // Right edge crystal
      const ry = (1 - t) * h;
      g.fillTriangle(w, ry - halfBase, w, ry + halfBase, w - spikeLen, ry);
    }

    // Corner ice shelves
    const corner = depth * 1.45;
    g.fillStyle(0xffffff, Math.min(0.55, f * 0.55));
    g.fillTriangle(0, 0, corner, 0, 0, corner);
    g.fillTriangle(w, 0, w - corner, 0, w, corner);
    g.fillTriangle(0, h, corner, h, 0, h - corner);
    g.fillTriangle(w, h, w - corner, h, w, h - corner);
  }
}
