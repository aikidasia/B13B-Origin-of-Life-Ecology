import type { AerosolSimulation } from './simulation';
import type { ParticleKind, Vec2, WindNode } from './types';
import { CONTINENTS, OCEAN_LABELS } from './worldData';

export interface DragPreview {
  active: boolean;
  mode: 'create' | 'rotate' | 'move';
  x: number;
  y: number;
  angle: number;
}

export interface MapViewport {
  x: number;
  y: number;
  w: number;
  h: number;
}

const STREAMLINE_SEEDS: Vec2[] = [
  { x: 0.62, y: 0.42 },
  { x: 0.58, y: 0.47 },
  { x: 0.55, y: 0.52 },
  { x: 0.50, y: 0.40 },
  { x: 0.46, y: 0.55 },
  { x: 0.40, y: 0.44 },
  { x: 0.36, y: 0.56 },
  { x: 0.30, y: 0.48 },
  { x: 0.25, y: 0.34 },
  { x: 0.46, y: 0.24 },
  { x: 0.72, y: 0.28 },
  { x: 0.84, y: 0.35 },
  { x: 0.88, y: 0.50 },
  { x: 0.76, y: 0.64 },
  { x: 0.16, y: 0.68 },
  { x: 0.60, y: 0.76 },
];

export class PlanetaryRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private mapCache: HTMLCanvasElement;
  private cacheWidth = 0;
  private cacheHeight = 0;
  private cacheSatellite = false;
  viewport: MapViewport = { x: 0, y: 0, w: 1280, h: 720 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
    this.mapCache = document.createElement('canvas');
  }

  resize(cssWidth: number, cssHeight: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.round(cssWidth * dpr));
    this.canvas.height = Math.max(1, Math.round(cssHeight * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fill the full viewport cleanly while keeping subtle edge padding for HUD clarity
    this.viewport = { x: 0, y: 0, w: cssWidth, h: cssHeight };
    this.cacheWidth = 0;
  }

  worldToScreen(wx: number, wy: number): Vec2 {
    return {
      x: this.viewport.x + wx * this.viewport.w,
      y: this.viewport.y + wy * this.viewport.h,
    };
  }

  screenToWorld(sx: number, sy: number): Vec2 {
    return {
      x: (sx - this.viewport.x) / Math.max(1, this.viewport.w),
      y: (sy - this.viewport.y) / Math.max(1, this.viewport.h),
    };
  }

  private ensureMapCache(satelliteView: boolean): void {
    const { w, h } = this.viewport;
    if (
      this.cacheWidth === Math.round(w) &&
      this.cacheHeight === Math.round(h) &&
      this.cacheSatellite === satelliteView
    ) {
      return;
    }
    this.cacheWidth = Math.round(w);
    this.cacheHeight = Math.round(h);
    this.cacheSatellite = satelliteView;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.mapCache.width = Math.max(1, Math.round(w * dpr));
    this.mapCache.height = Math.max(1, Math.round(h * dpr));
    const c = this.mapCache.getContext('2d');
    if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Deep midnight-indigo planetary ocean backdrop
    const oceanGrad = c.createRadialGradient(w * 0.45, h * 0.48, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
    if (satelliteView) {
      oceanGrad.addColorStop(0, '#091a34');
      oceanGrad.addColorStop(0.55, '#071226');
      oceanGrad.addColorStop(1, '#040914');
    } else {
      oceanGrad.addColorStop(0, '#0e1d44');
      oceanGrad.addColorStop(0.55, '#09132e');
      oceanGrad.addColorStop(1, '#050a1a');
    }
    c.fillStyle = oceanGrad;
    c.fillRect(0, 0, w, h);

    // 2. Subtle planetary lat/lon vector graticule
    c.save();
    c.strokeStyle = satelliteView ? 'rgba(56, 189, 248, 0.14)' : 'rgba(110, 168, 254, 0.09)';
    c.lineWidth = 1;
    const cols = 12;
    const rows = 6;
    for (let i = 1; i < cols; i++) {
      const x = (i / cols) * w;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const y = (j / rows) * h;
      c.beginPath();
      c.setLineDash(j === 3 ? [6, 6] : []);
      c.strokeStyle =
        j === 3
          ? satelliteView
            ? 'rgba(251, 146, 60, 0.25)'
            : 'rgba(255, 211, 107, 0.18)'
          : satelliteView
            ? 'rgba(56, 189, 248, 0.12)'
            : 'rgba(110, 168, 254, 0.08)';
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.setLineDash([]);
    c.restore();

    // 3. Crisp glowing vector continents
    for (const poly of CONTINENTS) {
      c.save();
      c.beginPath();
      poly.points.forEach((pt, idx) => {
        const px = pt.x * w;
        const py = pt.y * h;
        if (idx === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      });
      c.closePath();

      // Subtle topographic fill
      if (satelliteView) {
        c.fillStyle = poly.accent === 'desert' ? 'rgba(120, 45, 28, 0.45)' : 'rgba(22, 42, 74, 0.58)';
      } else if (poly.accent === 'desert') {
        c.fillStyle = 'rgba(42, 34, 28, 0.56)';
      } else if (poly.accent === 'forest') {
        c.fillStyle = 'rgba(14, 42, 44, 0.58)';
      } else {
        c.fillStyle = 'rgba(18, 34, 68, 0.56)';
      }
      c.fill();

      // Outer atmospheric coastline glow
      c.shadowColor = satelliteView
        ? 'rgba(56, 189, 248, 0.55)'
        : poly.accent === 'desert'
          ? 'rgba(255, 198, 92, 0.55)'
          : poly.accent === 'forest'
            ? 'rgba(52, 211, 153, 0.5)'
            : 'rgba(96, 165, 250, 0.48)';
      c.shadowBlur = 14;
      c.strokeStyle = satelliteView
        ? 'rgba(125, 211, 252, 0.72)'
        : poly.accent === 'desert'
          ? 'rgba(255, 214, 118, 0.72)'
          : poly.accent === 'forest'
            ? 'rgba(94, 234, 212, 0.65)'
            : 'rgba(147, 197, 253, 0.58)';
      c.lineWidth = 1.65;
      c.stroke();

      // Inner subtle contour echo
      c.shadowBlur = 0;
      c.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      c.lineWidth = 0.8;
      c.stroke();
      c.restore();

      // Continent labels
      if (poly.labelPos && w >= 620) {
        c.save();
        c.font = '600 10px "Space Mono", monospace';
        c.fillStyle = satelliteView ? 'rgba(186, 230, 253, 0.34)' : 'rgba(191, 219, 254, 0.28)';
        c.textAlign = 'center';
        c.fillText(poly.name, poly.labelPos.x * w, poly.labelPos.y * h);
        c.restore();
      }
    }

    // Ocean labels
    if (w >= 680) {
      c.save();
      c.font = '600 10px "Space Mono", monospace';
      c.fillStyle = 'rgba(147, 197, 253, 0.18)';
      c.textAlign = 'center';
      for (const lbl of OCEAN_LABELS) {
        c.fillText(lbl.name, lbl.x * w, lbl.y * h);
      }
      c.restore();
    }
  }

  render(sim: AerosolSimulation, dragPreview: DragPreview | null): void {
    const { w, h } = this.viewport;
    if (w <= 0 || h <= 0) return;

    this.ensureMapCache(sim.satelliteView);
    const ctx = this.ctx;

    // 1. Draw cached planetary vector map
    ctx.drawImage(this.mapCache, 0, 0, w, h);

    // 2. Satellite Thermal / Albedo Heat Signatures Overlay
    if (sim.satelliteView) {
      this.drawSatelliteThermalLayer(ctx, sim, w, h);
    }

    // 3. Animated Golden Wind-Stream Ribbons (follow live vector field + player nodes)
    this.drawWindStreamRibbons(ctx, sim, w, h);

    // 4. Ecosystem target zones (Amazon, Warm Ocean Gyres, Cloud Belts)
    this.drawEcosystemZones(ctx, sim, w, h);

    // 5. Exploding Bioluminescent Ocean Algal Blooms
    this.drawAlgalBlooms(ctx, sim, w, h);

    // 6. Dust Engine Sources (Sahara, Gobi)
    this.drawDustSources(ctx, sim, w, h);

    // 7. Volcanoes & Seismic Warning Rings
    this.drawVolcanoes(ctx, sim, w, h);

    // 8. Luminous Dust, Stardust & Volcanic Ash Particles (additive glow)
    this.drawParticles(ctx, sim, w, h);

    // 9. Luminous Seeded Rainclouds
    this.drawRainclouds(ctx, sim, w, h);

    // 10. Cosmic Stardust Meteors
    this.drawMeteors(ctx, sim, w, h);

    // 11. Urban Centers & PM2.5 Air-Quality Rings
    this.drawUrbanCenters(ctx, sim, w, h);

    // 12. Player Wind Deflector Nodes + Drag Preview
    this.drawWindNodes(ctx, sim, w, h, dragPreview);

    // 13. Expanding Pulse Rings & Floating Scientific Callouts
    this.drawPulseRingsAndCallouts(ctx, sim, w, h);
  }

  private drawSatelliteThermalLayer(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Warm ocean thermal hotspots (where iron triggers algal blooms!)
    for (const eco of sim.ecosystems) {
      if (eco.activeFromCycle > sim.cycle) continue;
      if (eco.kind !== 'ocean') continue;
      const sx = eco.x * w;
      const sy = eco.y * h;
      const rad = eco.radius * w * 1.95;
      const grad = ctx.createRadialGradient(sx, sy, rad * 0.1, sx, sy, rad);
      grad.addColorStop(0, 'rgba(255, 115, 29, 0.42)');
      grad.addColorStop(0.5, 'rgba(236, 72, 153, 0.22)');
      grad.addColorStop(1, 'rgba(236, 72, 153, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Saharan thermal plume heat source
    for (const src of sim.sources) {
      if (src.activeFromCycle > sim.cycle) continue;
      const sx = src.x * w;
      const sy = src.y * h;
      const rad = src.radius * w * 2.1;
      const grad = ctx.createRadialGradient(sx, sy, rad * 0.1, sx, sy, rad);
      grad.addColorStop(0, 'rgba(251, 146, 60, 0.34)');
      grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Particle albedo cooling (bright mineral dust reflects sunlight -> cyan halo)
    // vs. Volcanic ash heat trapping (crimson thermal signature)
    for (let i = 0; i < sim.particles.length; i += 3) {
      const p = sim.particles[i];
      if (!p.active) continue;
      const sx = p.x * w;
      const sy = p.y * h;
      const rad = p.kind === 'ash' ? 24 : 18;
      const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
      if (p.kind === 'ash') {
        grad.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      } else {
        grad.addColorStop(0, 'rgba(103, 232, 249, 0.18)');
        grad.addColorStop(1, 'rgba(103, 232, 249, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Orbital telemetry scanline sweep
    ctx.globalCompositeOperation = 'source-over';
    const scanY = ((sim.elapsed * 0.14) % 1) * h;
    const scanGrad = ctx.createLinearGradient(0, scanY - 26, 0, scanY + 26);
    scanGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    scanGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
    scanGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 26, w, 52);

    ctx.restore();
  }

  private drawWindStreamRibbons(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const phase = sim.elapsed * 1.1;

    for (let s = 0; s < STREAMLINE_SEEDS.length; s++) {
      let x = STREAMLINE_SEEDS[s].x;
      let y = STREAMLINE_SEEDS[s].y;
      const pts: Vec2[] = [{ x: x * w, y: y * h }];
      const steps = 20;
      for (let k = 0; k < steps; k++) {
        const v = sim.sampleWind(x, y);
        x += v.x * 0.16;
        y += v.y * 0.16;
        if (x < 0.01 || x > 0.99 || y < 0.04 || y > 0.96) break;
        pts.push({ x: x * w, y: y * h });
      }
      if (pts.length < 4) continue;

      // Faint golden ribbon spine
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = sim.satelliteView
        ? 'rgba(125, 211, 252, 0.19)'
        : 'rgba(255, 212, 112, 0.21)';
      ctx.lineWidth = 1.9;
      ctx.stroke();

      // Animated luminous pulse segment travelling along the wind stream
      const tPos = ((phase + s * 0.37) % 1) * (pts.length - 4);
      const startIdx = Math.floor(tPos);
      const endIdx = Math.min(pts.length - 1, startIdx + 4);
      const grad = ctx.createLinearGradient(
        pts[startIdx].x,
        pts[startIdx].y,
        pts[endIdx].x,
        pts[endIdx].y,
      );
      if (sim.satelliteView) {
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.6, 'rgba(125, 211, 252, 0.62)');
        grad.addColorStop(1, 'rgba(224, 242, 254, 0)');
      } else {
        grad.addColorStop(0, 'rgba(255, 200, 87, 0)');
        grad.addColorStop(0.55, 'rgba(255, 222, 128, 0.72)');
        grad.addColorStop(1, 'rgba(255, 248, 220, 0)');
      }

      ctx.beginPath();
      ctx.moveTo(pts[startIdx].x, pts[startIdx].y);
      for (let i = startIdx + 1; i <= endIdx; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.0;
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawDustSources(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    for (const src of sim.sources) {
      if (src.activeFromCycle > sim.cycle) continue;
      const sx = src.x * w;
      const sy = src.y * h;
      const r = src.radius * Math.min(w, h) * 1.15;

      ctx.save();
      // Glowing golden desert engine core
      const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, r * 1.4);
      grad.addColorStop(0, 'rgba(255, 216, 107, 0.46)');
      grad.addColorStop(0.55, 'rgba(245, 158, 11, 0.16)');
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 1.4, 0, Math.PI * 2);
      ctx.fill();

      // Rotating dashed vortex ring
      ctx.translate(sx, sy);
      ctx.rotate(sim.elapsed * 0.55);
      ctx.strokeStyle = 'rgba(255, 214, 112, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Expanding pulse ring
      ctx.save();
      ctx.strokeStyle = `rgba(255, 216, 107, ${(1 - src.pulse) * 0.42})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sx, sy, r * (0.45 + src.pulse * 0.9), 0, Math.PI * 2);
      ctx.stroke();

      // Crisp label
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 4;
      ctx.fillText(src.name, sx, sy + r * 1.05 + 10);
      ctx.restore();
    }
  }

  private drawEcosystemZones(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    const scale = Math.min(w, h);
    for (const eco of sim.ecosystems) {
      if (eco.activeFromCycle > sim.cycle) continue;
      const sx = eco.x * w;
      const sy = eco.y * h;
      const r = eco.radius * scale * 1.1;

      const baseColor =
        eco.kind === 'forest'
          ? { fill: 'rgba(16, 185, 129, 0.16)', stroke: '#34d399', text: '#a7f3d0' }
          : eco.kind === 'ocean'
            ? { fill: 'rgba(20, 184, 166, 0.16)', stroke: '#2dd4bf', text: '#99f6e4' }
            : { fill: 'rgba(96, 165, 250, 0.15)', stroke: '#93c5fd', text: '#dbeafe' };

      ctx.save();
      // Soft radial aura
      const grad = ctx.createRadialGradient(sx, sy, r * 0.15, sx, sy, r * 1.25);
      grad.addColorStop(0, baseColor.fill);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 1.25, 0, Math.PI * 2);
      ctx.fill();

      // Outer dashed scientific zone boundary
      ctx.strokeStyle = baseColor.stroke;
      ctx.globalAlpha = 0.45 + eco.pulse * 0.4;
      ctx.lineWidth = 1.4 + eco.pulse * 1.2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Fertility / Bloom progress arc
      const progressAngle = (eco.level / 100) * Math.PI * 2;
      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = eco.level < 30 ? '#fbbf24' : baseColor.stroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, r + 4, -Math.PI / 2, -Math.PI / 2 + progressAngle);
      ctx.stroke();

      // Label + percentage readout
      ctx.globalAlpha = 1;
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = baseColor.text;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 5;
      ctx.fillText(`${eco.shortLabel} ${Math.round(eco.level)}%`, sx, sy + r + 16);
      ctx.restore();
    }
  }

  private drawAlgalBlooms(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    const scale = Math.min(w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of sim.algalBlooms) {
      const alpha = Math.sin((b.life / b.maxLife) * Math.PI);
      const sx = b.x * w;
      const sy = b.y * h;
      const r = b.radius * scale * 1.4;
      if (r <= 1) continue;

      const grad = ctx.createRadialGradient(sx, sy, r * 0.08, sx, sy, r);
      grad.addColorStop(0, `rgba(110, 255, 224, ${alpha * 0.65})`);
      grad.addColorStop(0.5, `rgba(20, 184, 166, ${alpha * 0.42})`);
      grad.addColorStop(1, 'rgba(6, 95, 70, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      // Bioluminescent plankton sparkles
      for (let i = 0; i < 6; i++) {
        const ang = b.seed + i * 1.05 + b.life * 0.9;
        const dist = r * (0.3 + ((i * 0.17) % 0.6));
        ctx.fillStyle = `rgba(167, 243, 208, ${alpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(sx + Math.cos(ang) * dist, sy + Math.sin(ang) * dist, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawRainclouds(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    const scale = Math.min(w, h);
    ctx.save();
    for (const c of sim.rainclouds) {
      const alpha = Math.sin(Math.min(1, c.life / c.maxLife) * Math.PI) * 0.88;
      const sx = c.x * w;
      const sy = c.y * h;
      const r = c.radius * scale;

      // Soft luminous cloud puffs
      ctx.fillStyle = `rgba(186, 230, 253, ${alpha * 0.34})`;
      ctx.shadowColor = 'rgba(125, 211, 252, 0.5)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(sx - r * 0.35, sy, r * 0.52, 0, Math.PI * 2);
      ctx.arc(sx + r * 0.32, sy + r * 0.06, r * 0.48, 0, Math.PI * 2);
      ctx.arc(sx, sy - r * 0.18, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Silver-cyan rain streaks underneath
      ctx.strokeStyle = `rgba(125, 211, 252, ${alpha * 0.75})`;
      ctx.lineWidth = 1.2;
      for (let i = -2; i <= 2; i++) {
        const rx = sx + i * r * 0.25;
        const dropOffset = ((sim.elapsed * 32 + i * 7) % 12);
        ctx.beginPath();
        ctx.moveTo(rx, sy + r * 0.3 + dropOffset);
        ctx.lineTo(rx - 2.5, sy + r * 0.58 + dropOffset);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private drawVolcanoes(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    for (const v of sim.volcanoes) {
      if (v.activeFromCycle > sim.cycle) continue;
      const sx = v.x * w;
      const sy = v.y * h;

      ctx.save();
      if (v.state === 'warning' || v.state === 'erupting') {
        const pulse = (sim.elapsed * 2.4) % 1;
        ctx.strokeStyle =
          v.state === 'erupting'
            ? `rgba(255, 77, 79, ${(1 - pulse) * 0.85})`
            : `rgba(251, 146, 60, ${(1 - pulse) * 0.8})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, 12 + pulse * 30, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Crisp volcanic triangle marker
      ctx.beginPath();
      ctx.moveTo(sx, sy - 9);
      ctx.lineTo(sx + 9, sy + 7);
      ctx.lineTo(sx - 9, sy + 7);
      ctx.closePath();
      ctx.fillStyle = v.state === 'erupting' ? '#ff4d4f' : v.state === 'warning' ? '#fb923c' : '#64748b';
      ctx.fill();
      ctx.strokeStyle = v.state === 'dormant' ? 'rgba(248, 113, 113, 0.55)' : '#fecaca';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      if (v.state !== 'dormant') {
        ctx.font = '700 9px "Space Mono", monospace';
        ctx.fillStyle = '#fca5a5';
        ctx.textAlign = 'center';
        ctx.fillText(v.state === 'erupting' ? 'ASH PLUME' : 'SEISMIC', sx, sy + 18);
      }
      ctx.restore();
    }
  }

  private drawParticles(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    ctx.save();
    for (const p of sim.particles) {
      if (!p.active) continue;
      const lifeFade = Math.min(1, p.life * 2.4) * Math.min(1, (p.maxLife - p.life) * 1.4);
      const sx = p.x * w;
      const sy = p.y * h;
      const col = particleColors(p.kind);

      // Luminous motion trail
      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x * w, p.trail[0].y * h);
        for (let i = 1; i < p.trail.length; i++) {
          ctx.lineTo(p.trail[i].x * w, p.trail[i].y * h);
        }
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = col.trail;
        ctx.globalAlpha = lifeFade * (p.kind === 'ash' ? 0.65 : 0.42);
        ctx.lineWidth = p.kind === 'ash' ? 3.4 : 1.7;
        ctx.stroke();
      }

      // Particle core
      ctx.globalAlpha = lifeFade * 0.95;
      ctx.fillStyle = col.core;
      if (p.kind === 'ash') {
        // Jagged ash shard
        ctx.beginPath();
        ctx.moveTo(sx, sy - p.size * 1.3);
        ctx.lineTo(sx + p.size * 1.2, sy + p.size * 0.3);
        ctx.lineTo(sx - p.size * 0.4, sy + p.size * 1.2);
        ctx.lineTo(sx - p.size * 1.2, sy - p.size * 0.2);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawMeteors(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    if (sim.meteors.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const m of sim.meteors) {
      if (m.trail.length > 1) {
        const first = m.trail[0];
        const grad = ctx.createLinearGradient(first.x * w, first.y * h, m.x * w, m.y * h);
        grad.addColorStop(0, 'rgba(232, 121, 249, 0)');
        grad.addColorStop(0.6, 'rgba(240, 171, 252, 0.7)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(first.x * w, first.y * h);
        for (let i = 1; i < m.trail.length; i++) {
          ctx.lineTo(m.trail[i].x * w, m.trail[i].y * h);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawUrbanCenters(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    for (const city of sim.cities) {
      if (city.activeFromCycle > sim.cycle) continue;
      const sx = city.x * w;
      const sy = city.y * h;
      const isDanger = city.pm25 > 55;
      const isWarn = city.pm25 > 30;

      ctx.save();

      // Warning pulse if PM2.5 is high
      if (isDanger) {
        const pulse = (sim.elapsed * 2.2) % 1;
        ctx.strokeStyle = `rgba(251, 113, 133, ${(1 - pulse) * 0.85})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, 15 + pulse * 18, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Scrub shield flash
      if (city.scrubFlash > 0) {
        ctx.fillStyle = `rgba(91, 231, 255, ${city.scrubFlash * 0.35})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dark backing disc for contrast
      ctx.fillStyle = 'rgba(7, 14, 30, 0.88)';
      ctx.beginPath();
      ctx.arc(sx, sy, 15, 0, Math.PI * 2);
      ctx.fill();

      // PM2.5 circular gauge ring
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 15, 0, Math.PI * 2);
      ctx.stroke();

      if (city.pm25 > 1) {
        ctx.strokeStyle = isDanger ? '#fb7185' : isWarn ? '#fbbf24' : '#38bdf8';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 15, -Math.PI / 2, -Math.PI / 2 + (city.pm25 / 100) * Math.PI * 2);
        ctx.stroke();
      }

      // Architectural diamond center
      ctx.fillStyle = isDanger ? '#fda4af' : '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 5.5);
      ctx.lineTo(sx + 5.5, sy);
      ctx.lineTo(sx, sy + 5.5);
      ctx.lineTo(sx - 5.5, sy);
      ctx.closePath();
      ctx.fill();

      // Filter level pips below ring
      for (let i = 0; i < 3; i++) {
        const px = sx + (i - 1) * 6;
        const py = sy + 21;
        ctx.fillStyle = i < city.filterLevel ? '#38bdf8' : 'rgba(148, 163, 184, 0.25)';
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // City label
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = isDanger ? '#fda4af' : '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 4;
      ctx.fillText(city.name, sx, sy - 20);
      ctx.restore();
    }
  }

  private drawWindNodes(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
    dragPreview: DragPreview | null,
  ): void {
    const scale = Math.min(w, h);
    for (const node of sim.nodes) {
      this.drawSingleWindNode(ctx, node, node.id === sim.selectedNodeId, w, h, scale, false);
    }

    if (dragPreview && dragPreview.active && dragPreview.mode === 'create') {
      const ghost: WindNode = {
        id: -1,
        x: dragPreview.x,
        y: dragPreview.y,
        angle: dragPreview.angle,
        strength: 1.05,
        radius: 0.115,
        pulse: 0.5,
      };
      this.drawSingleWindNode(ctx, ghost, true, w, h, scale, true);
    }
  }

  private drawSingleWindNode(
    ctx: CanvasRenderingContext2D,
    node: WindNode,
    selected: boolean,
    w: number,
    h: number,
    scale: number,
    isGhost: boolean,
  ): void {
    const sx = node.x * w;
    const sy = node.y * h;
    const influenceR = node.radius * scale * 0.92;
    const handleDist = 30;
    const hx = sx + Math.cos(node.angle) * handleDist;
    const hy = sy + Math.sin(node.angle) * handleDist;

    ctx.save();
    ctx.globalAlpha = isGhost ? 0.72 : 1;

    // Influence field glow
    const grad = ctx.createRadialGradient(sx, sy, 4, sx, sy, influenceR);
    grad.addColorStop(0, selected ? 'rgba(255, 214, 102, 0.22)' : 'rgba(255, 214, 102, 0.12)');
    grad.addColorStop(1, 'rgba(255, 214, 102, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, influenceR, 0, Math.PI * 2);
    ctx.fill();

    // Influence boundary ring
    ctx.strokeStyle = selected ? 'rgba(255, 224, 130, 0.65)' : 'rgba(255, 214, 102, 0.28)';
    ctx.lineWidth = selected ? 1.5 : 1;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.arc(sx, sy, influenceR * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Core node ring
    ctx.fillStyle = 'rgba(10, 18, 38, 0.9)';
    ctx.strokeStyle = selected ? '#fef08a' : '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(sx, sy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Directional jet-stream vector arrow
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    // Arrowhead / draggable aim handle
    ctx.translate(hx, hy);
    ctx.rotate(node.angle);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-5, -6);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  private drawPulseRingsAndCallouts(
    ctx: CanvasRenderingContext2D,
    sim: AerosolSimulation,
    w: number,
    h: number,
  ): void {
    const scale = Math.min(w, h);
    ctx.save();
    for (const r of sim.pulseRings) {
      const alpha = Math.max(0, 1 - r.life / r.maxLife);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = alpha * 0.8;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(r.x * w, r.y * h, r.radius * scale, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    for (const c of sim.callouts) {
      const alpha = Math.min(1, (1 - c.life / c.maxLife) * 1.6);
      ctx.globalAlpha = alpha;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowBlur = 6;
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, c.x * w, c.y * h);
    }
    ctx.restore();
  }
}

function particleColors(kind: ParticleKind): { core: string; trail: string } {
  switch (kind) {
    case 'phosphorus':
      return { core: '#ffe07d', trail: '#f59e0b' };
    case 'iron':
      return { core: '#ffb469', trail: '#ea580c' };
    case 'mineral':
      return { core: '#e0f2fe', trail: '#7dd3fc' };
    case 'stardust':
      return { core: '#f5d0fe', trail: '#d946ef' };
    case 'ash':
      return { core: '#fb7185', trail: '#475569' };
  }
}
