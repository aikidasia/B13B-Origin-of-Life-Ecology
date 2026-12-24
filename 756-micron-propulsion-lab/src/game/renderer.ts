import Phaser from 'phaser';
import type {
  DebrisParticle,
  FloatingCallout,
  ShockwaveRing,
  SparkParticle,
  SwimmerState,
  TargetCluster,
  ZoneBand,
} from '../types';
import { CHAMBER_PADDING, WORLD_HEIGHT, WORLD_WIDTH, getZoneAtX } from './physics';

interface FluidMote {
  x: number;
  y: number;
  size: number;
  alpha: number;
}

export class LabRenderer {
  private bgGfx: Phaser.GameObjects.Graphics;
  private glowGfx: Phaser.GameObjects.Graphics;
  private entityGfx: Phaser.GameObjects.Graphics;
  private zoneLabels: Phaser.GameObjects.Text[] = [];
  private calloutTexts: Phaser.GameObjects.Text[] = [];
  private motes: FluidMote[] = [];

  constructor(private scene: Phaser.Scene) {
    this.bgGfx = scene.add.graphics().setDepth(0);
    this.glowGfx = scene.add.graphics().setDepth(2).setBlendMode(Phaser.BlendModes.ADD);
    this.entityGfx = scene.add.graphics().setDepth(4);

    // Pre-seed suspended micro-tracer motes for laminar flow readability
    for (let i = 0; i < 110; i++) {
      this.motes.push({
        x: Math.random() * WORLD_WIDTH,
        y: CHAMBER_PADDING + Math.random() * (WORLD_HEIGHT - CHAMBER_PADDING * 2),
        size: 1.2 + Math.random() * 2.1,
        alpha: 0.22 + Math.random() * 0.4,
      });
    }
  }

  rebuildZoneLabels(bands: ZoneBand[]): void {
    for (const lbl of this.zoneLabels) {
      lbl.destroy();
    }
    this.zoneLabels = [];

    for (const b of bands) {
      const cx = (b.xStart + b.xEnd) * 0.5;
      const title = this.scene.add
        .text(cx, CHAMBER_PADDING + 74, `${b.zone.name}  •  ${b.zone.reLabel}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '13px',
          fontStyle: 'bold',
          color: b.zone.tintHex,
          backgroundColor: 'rgba(3, 20, 26, 0.55)',
          padding: { x: 10, y: 4 },
        })
        .setOrigin(0.5, 0)
        .setDepth(3)
        .setAlpha(0.85);
      this.zoneLabels.push(title);
    }
  }

  updateMotes(dt: number, bands: ZoneBand[], swimmers: SwimmerState[]): void {
    for (const m of this.motes) {
      const z = getZoneAtX(m.x, bands);
      let vx = z.streamSpeed * 0.85;
      let vy = 0;

      // Subtle fluid deflection around swimmers
      for (const s of swimmers) {
        const dx = m.x - s.x;
        const dy = m.y - s.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 95 * 95 && distSq > 4) {
          const dist = Math.sqrt(distSq);
          const push = ((95 - dist) / 95) * 48;
          vx += (dx / dist) * push + s.vx * 0.14;
          vy += (dy / dist) * push + s.vy * 0.14;
        }
      }

      m.x += vx * dt;
      m.y += vy * dt;

      if (m.x > WORLD_WIDTH - CHAMBER_PADDING) {
        m.x = CHAMBER_PADDING;
        m.y = CHAMBER_PADDING + Math.random() * (WORLD_HEIGHT - CHAMBER_PADDING * 2);
      }
      if (m.y < CHAMBER_PADDING) m.y = WORLD_HEIGHT - CHAMBER_PADDING;
      if (m.y > WORLD_HEIGHT - CHAMBER_PADDING) m.y = CHAMBER_PADDING;
    }
  }

  render(
    time: number,
    bands: ZoneBand[],
    swimmers: SwimmerState[],
    primarySwimmer: SwimmerState | null,
    debris: DebrisParticle[],
    clusters: TargetCluster[],
    shockwaves: ShockwaveRing[],
    sparks: SparkParticle[],
    callouts: FloatingCallout[]
  ): void {
    this.bgGfx.clear();
    this.glowGfx.clear();
    this.entityGfx.clear();

    this.drawChamberBackground(bands);
    this.drawLaminarStreamlines(time, bands, swimmers);
    this.drawMotes(bands);
    this.drawTargetGuide(primarySwimmer, clusters, time);
    this.drawClusters(clusters, time);
    this.drawDebris(debris);
    this.drawShockwavesAndSparks(shockwaves, sparks);

    for (const s of swimmers) {
      this.drawSwimmer(s, time);
    }

    this.syncCallouts(callouts);
  }

  private drawChamberBackground(bands: ZoneBand[]): void {
    const bg = this.bgGfx;

    // Outer dark casing
    bg.fillStyle(0x021218, 1);
    bg.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Distinct viscosity zone bands
    for (const b of bands) {
      bg.fillStyle(b.zone.bgColor, 1);
      bg.fillRect(b.xStart, CHAMBER_PADDING - 14, b.xEnd - b.xStart, WORLD_HEIGHT - (CHAMBER_PADDING - 14) * 2);
    }

    // Soft glowing vertical boundary curtains between viscosity zones
    for (let i = 0; i < bands.length - 1; i++) {
      const bx = bands[i].xEnd;
      const nextColor = bands[i + 1].zone.lineColor;
      this.glowGfx.fillStyle(nextColor, 0.08);
      this.glowGfx.fillRect(bx - 36, CHAMBER_PADDING - 14, 72, WORLD_HEIGHT - (CHAMBER_PADDING - 14) * 2);

      bg.lineStyle(2, nextColor, 0.42);
      bg.beginPath();
      for (let y = CHAMBER_PADDING; y < WORLD_HEIGHT - CHAMBER_PADDING; y += 22) {
        bg.moveTo(bx, y);
        bg.lineTo(bx, Math.min(y + 12, WORLD_HEIGHT - CHAMBER_PADDING));
      }
      bg.strokePath();
    }

    // Subtle micron-scale scientific grid & chamber wall rails
    bg.lineStyle(1, 0x26757d, 0.16);
    for (let x = 100; x < WORLD_WIDTH; x += 100) {
      bg.lineBetween(x, CHAMBER_PADDING - 14, x, WORLD_HEIGHT - (CHAMBER_PADDING - 14));
    }
    for (let y = 150; y < WORLD_HEIGHT - 100; y += 150) {
      bg.lineBetween(CHAMBER_PADDING - 14, y, WORLD_WIDTH - (CHAMBER_PADDING - 14), y);
    }

    // Chamber glass rails (top & bottom)
    bg.lineStyle(3, 0x38f2e6, 0.55);
    bg.strokeRect(
      CHAMBER_PADDING - 14,
      CHAMBER_PADDING - 14,
      WORLD_WIDTH - (CHAMBER_PADDING - 14) * 2,
      WORLD_HEIGHT - (CHAMBER_PADDING - 14) * 2
    );

    // Ruler calibration ticks along top and bottom rails
    bg.lineStyle(1.5, 0x38f2e6, 0.35);
    for (let x = CHAMBER_PADDING; x <= WORLD_WIDTH - CHAMBER_PADDING; x += 50) {
      const major = x % 200 === 0;
      const tickLen = major ? 12 : 6;
      bg.lineBetween(x, CHAMBER_PADDING - 14, x, CHAMBER_PADDING - 14 + tickLen);
      bg.lineBetween(x, WORLD_HEIGHT - (CHAMBER_PADDING - 14), x, WORLD_HEIGHT - (CHAMBER_PADDING - 14) - tickLen);
    }
  }

  private drawLaminarStreamlines(time: number, bands: ZoneBand[], swimmers: SwimmerState[]): void {
    const cam = this.scene.cameras.main;
    const viewLeft = Math.max(CHAMBER_PADDING - 10, cam.worldView.left - 80);
    const viewRight = Math.min(WORLD_WIDTH - CHAMBER_PADDING + 10, cam.worldView.right + 80);

    const rowCount = 13;
    const stepX = 34;
    const yStart = CHAMBER_PADDING + 34;
    const ySpan = WORLD_HEIGHT - (CHAMBER_PADDING + 34) * 2;

    for (let r = 0; r < rowCount; r++) {
      const baseY = yStart + (r / (rowCount - 1)) * ySpan;

      // Draw each streamline segmented by viscosity zone so color/glow shifts smoothly
      let prevX = viewLeft;
      let prevY = this.computeStreamlineY(prevX, baseY, time, bands, swimmers);

      for (let x = viewLeft + stepX; x <= viewRight + stepX; x += stepX) {
        const clampedX = Math.min(x, viewRight);
        const curY = this.computeStreamlineY(clampedX, baseY, time, bands, swimmers);
        const zone = getZoneAtX(clampedX, bands);

        // Pulse intensity along the flow direction
        const pulse = 0.55 + 0.45 * Math.sin(clampedX * 0.014 - time * (zone.streamSpeed * 0.055) + r * 0.9);
        const baseAlpha = zone.id === 'honey' ? 0.24 : zone.id === 'glycerol' ? 0.2 : 0.17;
        const glowAlpha = baseAlpha * (0.65 + 0.7 * pulse);

        // Outer additive glow
        this.glowGfx.lineStyle(zone.id === 'honey' ? 4.5 : 3.2, zone.lineColor, glowAlpha * 0.55);
        this.glowGfx.lineBetween(prevX, prevY, clampedX, curY);

        // Crisp core filament
        this.bgGfx.lineStyle(1.3, zone.accentColor, baseAlpha + pulse * 0.16);
        this.bgGfx.lineBetween(prevX, prevY, clampedX, curY);

        prevX = clampedX;
        prevY = curY;
      }
    }
  }

  private computeStreamlineY(
    x: number,
    baseY: number,
    time: number,
    bands: ZoneBand[],
    swimmers: SwimmerState[]
  ): number {
    const zone = getZoneAtX(x, bands);
    // Subtle organic laminar undulation
    let y = baseY + Math.sin(x * 0.008 - time * (zone.streamSpeed * 0.025) + baseY * 0.015) * 3.5;

    // Potential-flow style streamline deflection around each swimmer + wake ripple
    for (const s of swimmers) {
      const dx = x - s.x;
      const dy = baseY - s.y;
      const distSq = dx * dx + dy * dy;
      const influenceR = 135;
      if (distSq < influenceR * influenceR) {
        const dist = Math.sqrt(distSq) + 0.001;
        const falloff = Math.pow(1 - dist / influenceR, 2);
        const sign = dy >= 0 ? 1 : -1;
        // Part streamlines cleanly around swimmer body
        y += sign * falloff * 38 * (1 - Math.abs(dy) / (influenceR + 10));

        // Wake oscillation behind the swimmer's thrust axis
        const speed = Math.hypot(s.vx, s.vy);
        if (speed > 20 || s.thrusting) {
          const wakeWave = Math.sin(dist * 0.09 - s.phase * 1.4) * falloff * 11;
          y += wakeWave;
        }
      }
    }

    return Phaser.Math.Clamp(y, CHAMBER_PADDING + 8, WORLD_HEIGHT - CHAMBER_PADDING - 8);
  }

  private drawMotes(bands: ZoneBand[]): void {
    for (const m of this.motes) {
      const z = getZoneAtX(m.x, bands);
      this.glowGfx.fillStyle(z.accentColor, m.alpha);
      this.glowGfx.fillCircle(m.x, m.y, m.size);
    }
  }

  private drawTargetGuide(
    swimmer: SwimmerState | null,
    clusters: TargetCluster[],
    time: number
  ): void {
    if (!swimmer) return;

    let nearest: TargetCluster | null = null;
    let bestDist = Infinity;
    for (const c of clusters) {
      if (c.collected) continue;
      const d = Math.hypot(c.x - swimmer.x, c.y - swimmer.y);
      if (d < bestDist) {
        bestDist = d;
        nearest = c;
      }
    }
    if (!nearest || bestDist < 85) return;

    const ang = Math.atan2(nearest.y - swimmer.y, nearest.x - swimmer.x);
    const startR = 46;
    const guideLen = Math.min(bestDist - 46, 130);
    const endX = swimmer.x + Math.cos(ang) * (startR + guideLen);
    const endY = swimmer.y + Math.sin(ang) * (startR + guideLen);

    // Subtle pulsing directional arrow toward nearest catalyst cluster
    const pulse = 0.42 + 0.28 * Math.sin(time * 5);
    this.glowGfx.lineStyle(2, 0x9bff6e, pulse);
    this.glowGfx.lineBetween(
      swimmer.x + Math.cos(ang) * startR,
      swimmer.y + Math.sin(ang) * startR,
      endX,
      endY
    );

    const headSize = 8;
    this.glowGfx.lineBetween(
      endX,
      endY,
      endX - Math.cos(ang - 0.55) * headSize,
      endY - Math.sin(ang - 0.55) * headSize
    );
    this.glowGfx.lineBetween(
      endX,
      endY,
      endX - Math.cos(ang + 0.55) * headSize,
      endY - Math.sin(ang + 0.55) * headSize
    );
  }

  private drawClusters(clusters: TargetCluster[], time: number): void {
    for (const c of clusters) {
      if (c.collected) continue;
      const pulse = 1 + 0.1 * Math.sin(time * 3.6 + c.phase);

      // Luminous additive catalyst halo
      this.glowGfx.fillStyle(0x7eff96, 0.13);
      this.glowGfx.fillCircle(c.x, c.y, c.radius * 1.95 * pulse);

      this.glowGfx.lineStyle(1.8, 0xb6ff66, 0.48);
      this.glowGfx.strokeCircle(c.x, c.y, c.radius * 1.25 * pulse);

      // Dashed reaction-blast preview ring (subtle)
      this.entityGfx.lineStyle(1, 0x6ef7b2, 0.18);
      this.entityGfx.strokeCircle(c.x, c.y, c.radius * 1.65);

      // Multi-node glowing catalyst core
      for (const n of c.nodes) {
        const wobX = Math.cos(time * 2.1 + c.phase + n.ox) * 1.8;
        const wobY = Math.sin(time * 2.4 + c.phase + n.oy) * 1.8;
        const nx = c.x + n.ox + wobX;
        const ny = c.y + n.oy + wobY;

        this.entityGfx.fillStyle(0x52f29c, 0.85);
        this.entityGfx.fillCircle(nx, ny, n.r);

        this.entityGfx.lineStyle(1.5, 0xf2ff9c, 0.95);
        this.entityGfx.strokeCircle(nx, ny, n.r);

        this.glowGfx.fillStyle(0xf5ff8c, 0.5);
        this.glowGfx.fillCircle(nx - n.r * 0.25, ny - n.r * 0.25, n.r * 0.42);
      }
    }
  }

  private drawDebris(debris: DebrisParticle[]): void {
    for (const d of debris) {
      if (!d.alive && d.dissolve >= 1) continue;
      const alpha = d.alive ? 1 : Math.max(0, 1 - d.dissolve);
      const scale = d.alive ? 1 : 1 + d.dissolve * 0.45;

      const cos = Math.cos(d.angle);
      const sin = Math.sin(d.angle);
      const pts: { x: number; y: number }[] = [];
      for (const v of d.vertices) {
        pts.push({
          x: d.x + (v.x * cos - v.y * sin) * scale,
          y: d.y + (v.x * sin + v.y * cos) * scale,
        });
      }

      if (d.alive) {
        this.entityGfx.fillStyle(0x163840, 0.9 * alpha);
        this.drawPoly(this.entityGfx, pts, true, false);

        this.entityGfx.lineStyle(1.8, 0xff8a7a, 0.72 * alpha);
        this.drawPoly(this.entityGfx, pts, false, true);

        // Inner mineral core highlight
        this.entityGfx.fillStyle(0xff9c8c, 0.28 * alpha);
        this.entityGfx.fillCircle(d.x, d.y, d.radius * 0.34);
      } else {
        // Vaporizing chemical reaction dissolve glow
        this.glowGfx.lineStyle(2.4, 0x7effb2, alpha * 0.85);
        this.drawPoly(this.glowGfx, pts, false, true);
      }
    }
  }

  private drawShockwavesAndSparks(shockwaves: ShockwaveRing[], sparks: SparkParticle[]): void {
    for (const ring of shockwaves) {
      this.glowGfx.lineStyle(4.5, ring.color, ring.alpha * 0.9);
      this.glowGfx.strokeCircle(ring.x, ring.y, ring.radius);

      this.glowGfx.lineStyle(1.8, 0xffffff, ring.alpha * 0.65);
      this.glowGfx.strokeCircle(ring.x, ring.y, ring.radius * 0.92);
    }

    for (const sp of sparks) {
      const t = sp.life / sp.maxLife;
      this.glowGfx.fillStyle(sp.color, t * 0.95);
      this.glowGfx.fillCircle(sp.x, sp.y, sp.size * (0.4 + 0.6 * t));
    }
  }

  private drawSwimmer(s: SwimmerState, time: number): void {
    // Draw glowing motion trail
    for (let i = 1; i < s.trail.length; i++) {
      const a = s.trail[i - 1];
      const b = s.trail[i];
      this.glowGfx.lineStyle(2.8 * b.alpha, b.color, b.alpha * 0.45);
      this.glowGfx.lineBetween(a.x, a.y, b.x, b.y);
    }

    // Engine swap morph ripple
    if (s.swapRipple > 0) {
      const r = 20 + (1 - s.swapRipple) * 42;
      this.glowGfx.lineStyle(2.5, 0x38f2e6, s.swapRipple * 0.85);
      this.glowGfx.strokeCircle(s.x, s.y, r);
    }

    // Brief invulnerability flicker after hitting debris
    if (s.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) {
      return;
    }

    const cos = Math.cos(s.angle);
    const sin = Math.sin(s.angle);
    const toWorld = (lx: number, ly: number) => ({
      x: s.x + lx * cos - ly * sin,
      y: s.y + lx * sin + ly * cos,
    });

    // Soft bioluminescent body aura
    const auraColor =
      s.propulsion === 'corkscrew'
        ? 0xf5b942
        : s.propulsion === 'whip'
          ? 0x6ef7b2
          : 0x38f2e6;
    this.glowGfx.fillStyle(auraColor, 0.16);
    this.glowGfx.fillCircle(s.x, s.y, 29);

    if (s.propulsion === 'scallop') {
      // Articulated geometric bivalve scallop: symmetric opening/closing hinge
      const openAngle = 0.22 + (0.5 - 0.5 * Math.cos(s.phase)) * 0.72;
      const flapLen = 28;

      const drawPlate = (sign: number) => {
        const a = sign * openAngle;
        const p0 = toWorld(12, 0);
        const p1 = toWorld(12 - Math.cos(a) * flapLen, Math.sin(a) * flapLen);
        const p2 = toWorld(12 - Math.cos(a * 0.55) * (flapLen + 4), Math.sin(a * 0.55) * (flapLen * 0.75));
        const pts = [p0, p1, p2];

        this.entityGfx.fillStyle(0x0b4c5c, 0.92);
        this.drawPoly(this.entityGfx, pts, true, false);
        this.entityGfx.lineStyle(2.2, 0x38f2e6, 0.98);
        this.drawPoly(this.entityGfx, pts, false, true);
      };

      drawPlate(1);
      drawPlate(-1);

      // Glowing hinge nucleus
      const core = toWorld(11, 0);
      this.entityGfx.fillStyle(0x6ef7b2, 1);
      this.entityGfx.fillCircle(core.x, core.y, 6);
      this.glowGfx.fillStyle(0x6ef7b2, 0.55);
      this.glowGfx.fillCircle(core.x, core.y, 11);

      // Visual reciprocal-lock indicator ring if flapping in honey
      if (s.scallopLockTimer > 0) {
        this.glowGfx.lineStyle(2, 0xff9f43, 0.65 * Math.min(1, s.scallopLockTimer));
        this.glowGfx.strokeCircle(s.x, s.y, 26 + Math.sin(time * 14) * 3);
      }
    } else if (s.propulsion === 'whip') {
      // Traveling-wave flagellum ribbon
      const segs = 14;
      const tailLen = 46;
      let prev = toWorld(-8, 0);

      for (let i = 1; i <= segs; i++) {
        const u = i / segs;
        const lx = -8 - u * tailLen;
        const amp = (4 + 12 * u) * (s.thrusting ? 1.0 : 0.45);
        const ly = Math.sin(u * 7.5 - s.phase) * amp;
        const cur = toWorld(lx, ly);

        this.glowGfx.lineStyle(5 * (1 - u * 0.5), 0x38f2e6, 0.35);
        this.glowGfx.lineBetween(prev.x, prev.y, cur.x, cur.y);

        this.entityGfx.lineStyle(2.6 * (1 - u * 0.45), 0x6ef7b2, 0.95);
        this.entityGfx.lineBetween(prev.x, prev.y, cur.x, cur.y);
        prev = cur;
      }

      // Streamlined teardrop geometric head
      const headPts = [
        toWorld(18, 0),
        toWorld(6, 10),
        toWorld(-10, 7),
        toWorld(-13, 0),
        toWorld(-10, -7),
        toWorld(6, -10),
      ];
      this.entityGfx.fillStyle(0x0c4f58, 0.95);
      this.drawPoly(this.entityGfx, headPts, true, false);
      this.entityGfx.lineStyle(2.2, 0x6ef7b2, 1);
      this.drawPoly(this.entityGfx, headPts, false, true);

      const eye = toWorld(7, 0);
      this.entityGfx.fillStyle(0xd6fff2, 1);
      this.entityGfx.fillCircle(eye.x, eye.y, 4);
    } else {
      // Rotary Corkscrew: 3D-projected rotating helical flagellum
      const segs = 18;
      const helixLen = 48;
      let prev = toWorld(-10, 0);

      for (let i = 1; i <= segs; i++) {
        const u = i / segs;
        const theta = u * Math.PI * 4.5 - s.phase;
        const lx = -10 - u * helixLen;
        const radius = 8.5 * (0.55 + 0.45 * Math.sin(u * Math.PI));
        const ly = Math.sin(theta) * radius;
        const depth = Math.cos(theta); // > 0 in front, < 0 in back
        const cur = toWorld(lx, ly);

        const col = depth >= 0 ? 0xffd269 : 0x269996;
        const thick = depth >= 0 ? 3.1 : 1.9;
        this.glowGfx.lineStyle(thick + 2.5, col, depth >= 0 ? 0.35 : 0.14);
        this.glowGfx.lineBetween(prev.x, prev.y, cur.x, cur.y);

        this.entityGfx.lineStyle(thick, col, depth >= 0 ? 0.98 : 0.72);
        this.entityGfx.lineBetween(prev.x, prev.y, cur.x, cur.y);
        prev = cur;
      }

      // Rotary motor collar
      const collarA = toWorld(-10, -7);
      const collarB = toWorld(-10, 7);
      this.entityGfx.lineStyle(3.2, 0xf5b942, 1);
      this.entityGfx.lineBetween(collarA.x, collarA.y, collarB.x, collarB.y);

      // Streamlined bacterial capsule body
      const capPts = [
        toWorld(18, 0),
        toWorld(13, 8.5),
        toWorld(-9, 8.5),
        toWorld(-11, 0),
        toWorld(-9, -8.5),
        toWorld(13, -8.5),
      ];
      this.entityGfx.fillStyle(0x0c4452, 0.95);
      this.drawPoly(this.entityGfx, capPts, true, false);
      this.entityGfx.lineStyle(2.2, 0x38f2e6, 1);
      this.drawPoly(this.entityGfx, capPts, false, true);

      // Glowing helical energy core
      const core = toWorld(4, 0);
      this.entityGfx.fillStyle(0xffd269, 0.95);
      this.entityGfx.fillCircle(core.x, core.y, 4.5);
    }
  }

  private drawPoly(
    gfx: Phaser.GameObjects.Graphics,
    pts: { x: number; y: number }[],
    fill: boolean,
    stroke: boolean
  ): void {
    if (pts.length < 2) return;
    gfx.beginPath();
    gfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      gfx.lineTo(pts[i].x, pts[i].y);
    }
    gfx.closePath();
    if (fill) gfx.fillPath();
    if (stroke) gfx.strokePath();
  }

  private syncCallouts(callouts: FloatingCallout[]): void {
    // Grow pool as needed
    while (this.calloutTexts.length < callouts.length) {
      const txt = this.scene.add
        .text(0, 0, '', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#ffffff',
          stroke: '#02151c',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(8);
      this.calloutTexts.push(txt);
    }

    for (let i = 0; i < this.calloutTexts.length; i++) {
      const txt = this.calloutTexts[i];
      if (i < callouts.length) {
        const c = callouts[i];
        txt.setVisible(true);
        txt.setPosition(c.x, c.y);
        txt.setText(c.text);
        txt.setColor(c.color);
        txt.setAlpha(Math.min(1, (c.life / c.maxLife) * 1.6));
      } else {
        txt.setVisible(false);
      }
    }
  }

  destroy(): void {
    this.bgGfx.destroy();
    this.glowGfx.destroy();
    this.entityGfx.destroy();
    for (const lbl of this.zoneLabels) lbl.destroy();
    for (const txt of this.calloutTexts) txt.destroy();
    this.zoneLabels = [];
    this.calloutTexts = [];
  }
}
