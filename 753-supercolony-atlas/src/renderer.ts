import { ATLAS_HEIGHT, ATLAS_WIDTH } from './maps';
import type { AtlasSimulation } from './simulation';
import type { AtlasNode, ScentCorridor, Vec2 } from './types';

export interface InteractionPreview {
  fromNodeId: string | null;
  hoverNodeId: string | null;
  hoverCorridorId: string | null;
  pointerWorld: Vec2 | null;
  dragging: boolean;
}

export class AtlasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private backdropImg: HTMLImageElement;
  private backdropLoaded = false;

  // Viewport transform (world 1000x600 -> screen pixels)
  public scale = 1;
  public offsetX = 0;
  public offsetY = 0;
  private dpr = 1;
  private width = 1280;
  private height = 720;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D Canvas context unavailable');
    this.ctx = ctx;

    this.backdropImg = new Image();
    this.backdropImg.onload = () => {
      this.backdropLoaded = true;
    };
    this.backdropImg.src = 'assets/textures/atlas_backdrop.png';

    this.resize();
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));

    // Fit 1000x600 atlas comfortably between top & bottom HUD bars
    const padTop = this.height < 500 ? 52 : 68;
    const padBottom = this.height < 500 ? 64 : 88;
    const padX = this.width < 600 ? 14 : 28;
    const availW = Math.max(200, this.width - padX * 2);
    const availH = Math.max(160, this.height - padTop - padBottom);

    this.scale = Math.min(availW / ATLAS_WIDTH, availH / ATLAS_HEIGHT);
    this.offsetX = (this.width - ATLAS_WIDTH * this.scale) * 0.5;
    this.offsetY = padTop + (availH - ATLAS_HEIGHT * this.scale) * 0.5;
  }

  public screenToWorld(sx: number, sy: number): Vec2 {
    return {
      x: (sx - this.offsetX) / this.scale,
      y: (sy - this.offsetY) / this.scale,
    };
  }

  public findNodeAt(sim: AtlasSimulation, world: Vec2, hitRadius = 26): AtlasNode | null {
    let best: AtlasNode | null = null;
    let bestDist = hitRadius;
    for (const n of sim.nodes) {
      const d = Math.hypot(n.x - world.x, n.y - world.y);
      if (d < bestDist) {
        bestDist = d;
        best = n;
      }
    }
    return best;
  }

  public findCorridorAt(sim: AtlasSimulation, world: Vec2, threshold = 13): ScentCorridor | null {
    let best: ScentCorridor | null = null;
    let bestDist = threshold;
    for (const c of sim.corridors) {
      const a = sim.getNode(c.fromId);
      const b = sim.getNode(c.toId);
      if (!a || !b) continue;
      // Exclude endpoints near nodes so node clicks take priority
      if (Math.hypot(world.x - a.x, world.y - a.y) < 26) continue;
      if (Math.hypot(world.x - b.x, world.y - b.y) < 26) continue;

      const d = distPointToSegment(world.x, world.y, a.x, a.y, b.x, b.y);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  public render(sim: AtlasSimulation, preview: InteractionPreview, timeSec: number): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // 1. Full-bleed cartographic ocean backdrop
    this.drawBackdrop(ctx);

    // Transform into 1000x600 Atlas world space
    ctx.translate(this.offsetX, this.offsetY);
    ctx.scale(this.scale, this.scale);

    // 2. Cartographic coordinate frame & subtle grid
    this.drawAtlasGrid(ctx);

    // 3. Stylized continental landmasses & elevation contours
    this.drawLandmasses(ctx, sim);

    // 4. Pulsing hydrocarbon scent-signature territory fields
    this.drawScentTerritories(ctx, sim, timeSec);

    // 5. Range ring for selected/dragging source node
    if (preview.fromNodeId) {
      const src = sim.getNode(preview.fromNodeId);
      if (src) {
        this.drawRangeRing(ctx, src, sim.getMaxTrailRange(), timeSec);
      }
    }

    // 6. Scent corridors & animated supply pulses
    this.drawCorridors(ctx, sim, preview, timeSec);

    // 7. Interactive drag/link preview line
    this.drawLinkPreview(ctx, sim, preview);

    // 8. Map nodes (resources, nests, native strongholds, paved concrete)
    this.drawNodes(ctx, sim, preview, timeSec);

    // 9. Clash burst particles
    this.drawParticles(ctx, sim);

    // 10. Sweeping seasonal rainfronts
    this.drawRainFronts(ctx, sim, timeSec);

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#1b2a30';
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.backdropLoaded) {
      const imgRatio = this.backdropImg.width / this.backdropImg.height;
      const viewRatio = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        drawH = this.width / imgRatio;
        dy = (this.height - drawH) * 0.5;
      } else {
        drawW = this.height * imgRatio;
        dx = (this.width - drawW) * 0.5;
      }
      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.drawImage(this.backdropImg, dx, dy, drawW, drawH);
      ctx.restore();
    }
  }

  private drawAtlasGrid(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(154, 198, 194, 0.09)';
    ctx.lineWidth = 1;

    for (let x = 0; x <= ATLAS_WIDTH; x += 100) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ATLAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= ATLAS_HEIGHT; y += 100) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ATLAS_WIDTH, y);
      ctx.stroke();
    }

    // Subtle cartographic border frame with corner brackets
    ctx.strokeStyle = 'rgba(154, 198, 194, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(12, 12, ATLAS_WIDTH - 24, ATLAS_HEIGHT - 24);
    ctx.restore();
  }

  private drawLandmasses(ctx: CanvasRenderingContext2D, sim: AtlasSimulation): void {
    for (const land of sim.sector.landmasses) {
      if (land.points.length < 3) continue;
      ctx.save();

      // Subtle bathymetric outer halo
      ctx.beginPath();
      traceRoundedPolygon(ctx, land.points, 24);
      ctx.fillStyle = 'rgba(88, 201, 185, 0.06)';
      ctx.lineWidth = 14;
      ctx.strokeStyle = 'rgba(88, 201, 185, 0.06)';
      ctx.stroke();

      // Landmass base fill
      ctx.beginPath();
      traceRoundedPolygon(ctx, land.points, 24);
      ctx.fillStyle = land.fill;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = land.stroke;
      ctx.stroke();

      // Inner geometric elevation contour ring
      const cx = land.points.reduce((s, p) => s + p.x, 0) / land.points.length;
      const cy = land.points.reduce((s, p) => s + p.y, 0) / land.points.length;
      const innerPts = land.points.map((p) => ({
        x: cx + (p.x - cx) * 0.76,
        y: cy + (p.y - cy) * 0.76,
      }));
      ctx.beginPath();
      traceRoundedPolygon(ctx, innerPts, 18);
      ctx.strokeStyle = 'rgba(237, 243, 241, 0.08)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Biome cartographic watermark label
      ctx.font = '700 11px AtlasDisplay, sans-serif';
      ctx.fillStyle = 'rgba(202, 224, 220, 0.34)';
      ctx.textAlign = 'center';
      ctx.fillText(land.name, land.labelPos.x, land.labelPos.y);

      ctx.restore();
    }
  }

  private drawScentTerritories(ctx: CanvasRenderingContext2D, sim: AtlasSimulation, timeSec: number): void {
    ctx.save();
    for (const n of sim.nodes) {
      if (n.kind === 'paved') continue;

      if (n.colonized > 0.15) {
        const pulse = 0.5 + 0.5 * Math.sin(n.pulsePhase + timeSec * 0.8);
        const baseR = (n.kind === 'hub' ? 92 : n.kind === 'nest' ? 84 : 64) * (0.45 + 0.55 * n.colonized);
        const r = baseR + pulse * 8;

        const grad = ctx.createRadialGradient(n.x, n.y, 6, n.x, n.y, r);
        const strength = 0.12 + n.supply * 0.16;
        if (n.supply > 0.15) {
          grad.addColorStop(0, `rgba(240, 179, 84, ${strength.toFixed(3)})`);
          grad.addColorStop(0.65, `rgba(88, 201, 185, ${(strength * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(88, 201, 185, 0)');
        } else {
          // Cut off / orphaned territory dims
          grad.addColorStop(0, 'rgba(154, 178, 176, 0.14)');
          grad.addColorStop(1, 'rgba(154, 178, 176, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();

        // Crisp pulsing scent-signature perimeter ring
        ctx.beginPath();
        ctx.arc(n.x, n.y, baseR * 0.82 + pulse * 5, 0, Math.PI * 2);
        ctx.strokeStyle =
          n.supply > 0.15
            ? `rgba(240, 179, 84, ${(0.18 + pulse * 0.14).toFixed(3)})`
            : 'rgba(154, 178, 176, 0.18)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (n.kind === 'native') {
        // Subtle crimson native defense zone
        const pulse = 0.5 + 0.5 * Math.sin(timeSec * 2.2 + n.pulsePhase);
        const r = 52 + pulse * 5;
        const grad = ctx.createRadialGradient(n.x, n.y, 6, n.x, n.y, r);
        grad.addColorStop(0, 'rgba(232, 106, 88, 0.18)');
        grad.addColorStop(1, 'rgba(232, 106, 88, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawRangeRing(ctx: CanvasRenderingContext2D, src: AtlasNode, range: number, timeSec: number): void {
    ctx.save();
    ctx.beginPath();
    ctx.arc(src.x, src.y, range, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(88, 201, 185, 0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(88, 201, 185, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -timeSec * 16;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawCorridors(
    ctx: CanvasRenderingContext2D,
    sim: AtlasSimulation,
    preview: InteractionPreview,
    timeSec: number
  ): void {
    ctx.save();
    for (const c of sim.corridors) {
      const a = sim.getNode(c.fromId);
      const b = sim.getNode(c.toId);
      if (!a || !b) continue;

      const isHovered = preview.hoverCorridorId === c.id;
      const throb = 0.5 + 0.5 * Math.sin(timeSec * 3.2 + c.pulseOffset);
      const supply = c.supply;

      // Color shifts intensity with supply strength (or crimson when skirmishing)
      let baseColor: string;
      let glowColor: string;
      if (c.skirmishing) {
        baseColor = `rgba(238, 102, 86, ${(0.62 + throb * 0.32).toFixed(2)})`;
        glowColor = 'rgba(238, 102, 86, 0.28)';
      } else if (supply > 0.55) {
        baseColor = `rgba(240, 179, 84, ${(0.65 + throb * 0.3).toFixed(2)})`;
        glowColor = 'rgba(240, 179, 84, 0.24)';
      } else if (supply > 0.15) {
        baseColor = `rgba(88, 201, 185, ${(0.55 + throb * 0.25).toFixed(2)})`;
        glowColor = 'rgba(88, 201, 185, 0.18)';
      } else {
        baseColor = 'rgba(154, 178, 176, 0.38)';
        glowColor = 'rgba(154, 178, 176, 0.08)';
      }

      // Soft throbbing outer pheromone glow
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = isHovered ? 'rgba(255, 110, 96, 0.45)' : glowColor;
      ctx.lineWidth = (isHovered ? 12 : 8 + throb * 4) * (0.4 + 0.6 * c.integrity);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Core corridor line (dashes if rain-damaged)
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = isHovered ? '#ff8577' : baseColor;
      ctx.lineWidth = (isHovered ? 3.5 : 2.2 + supply * 1.8) * (0.5 + 0.5 * c.integrity);
      if (c.integrity < 0.72) {
        ctx.setLineDash([8 * c.integrity + 3, 6]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving worker-flow supply pulses along corridor
      if (supply > 0.12) {
        const count = Math.max(2, Math.floor(c.length / 55));
        for (let i = 0; i < count; i++) {
          const t = ((c.pulseOffset * 0.22 + i / count) % 1 + 1) % 1;
          const px = a.x + (b.x - a.x) * t;
          const py = a.y + (b.y - a.y) * t;
          ctx.beginPath();
          ctx.arc(px, py, 2.3 + supply * 1.1, 0, Math.PI * 2);
          ctx.fillStyle = c.skirmishing ? '#ffd5cf' : '#fff2cf';
          ctx.fill();
        }
      }

      // Red clash icon on active border skirmishes
      if (c.skirmishing) {
        const sx = a.x + (b.x - a.x) * c.skirmishPos;
        const sy = a.y + (b.y - a.y) * c.skirmishPos;
        const clashScale = 0.9 + 0.25 * Math.sin(timeSec * 12);
        this.drawClashIcon(ctx, sx, sy, clashScale);
      }

      // Hover prune hint
      if (isHovered) {
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        ctx.fillStyle = 'rgba(17, 27, 32, 0.92)';
        ctx.beginPath();
        ctx.roundRect(mx - 34, my - 12, 68, 22, 6);
        ctx.fill();
        ctx.strokeStyle = '#e86a58';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.font = '700 10px AtlasDisplay, sans-serif';
        ctx.fillStyle = '#ff9c8e';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PRUNE ×', mx, my - 1);
      }
    }
    ctx.restore();
  }

  private drawClashIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Pulsing crimson diamond badge
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(11, 0);
    ctx.lineTo(0, 11);
    ctx.lineTo(-11, 0);
    ctx.closePath();
    ctx.fillStyle = '#d93d34';
    ctx.fill();
    ctx.strokeStyle = '#ffe5e2';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Crisp X clash mark
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.lineTo(4, 4);
    ctx.moveTo(4, -4);
    ctx.lineTo(-4, 4);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  private drawLinkPreview(ctx: CanvasRenderingContext2D, sim: AtlasSimulation, preview: InteractionPreview): void {
    if (!preview.fromNodeId || !preview.pointerWorld) return;
    const src = sim.getNode(preview.fromNodeId);
    if (!src) return;

    const target = preview.hoverNodeId ? sim.getNode(preview.hoverNodeId) : null;
    const endX = target ? target.x : preview.pointerWorld.x;
    const endY = target ? target.y : preview.pointerWorld.y;

    const check = target ? sim.canConnect(src.id, target.id) : null;
    const dist = Math.hypot(endX - src.x, endY - src.y);
    const inRange = dist <= sim.getMaxTrailRange();
    const valid = target ? Boolean(check?.ok) : inRange;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = valid
      ? check?.skirmish
        ? 'rgba(232, 106, 88, 0.9)'
        : 'rgba(240, 179, 84, 0.9)'
      : 'rgba(180, 195, 195, 0.4)';
    ctx.lineWidth = valid ? 3 : 2;
    ctx.setLineDash([7, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cost / status pill near midpoint
    if (target && check) {
      const mx = (src.x + endX) * 0.5;
      const my = (src.y + endY) * 0.5 - 14;
      const label = check.ok
        ? check.skirmish
          ? `LINK -${check.cost} · CLASH`
          : `LINK -${check.cost} FOOD`
        : (check.reason ?? 'UNAVAILABLE').toUpperCase();

      ctx.font = '700 10px AtlasDisplay, sans-serif';
      const w = Math.max(76, ctx.measureText(label).width + 16);
      ctx.fillStyle = 'rgba(15, 24, 29, 0.94)';
      ctx.beginPath();
      ctx.roundRect(mx - w * 0.5, my - 11, w, 22, 6);
      ctx.fill();
      ctx.strokeStyle = check.ok ? (check.skirmish ? '#e86a58' : '#f0b354') : '#7f9694';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = check.ok ? (check.skirmish ? '#ffb0a5' : '#f6d18a') : '#b8cac8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, mx, my);
    }
    ctx.restore();
  }

  private drawNodes(
    ctx: CanvasRenderingContext2D,
    sim: AtlasSimulation,
    preview: InteractionPreview,
    timeSec: number
  ): void {
    for (const n of sim.nodes) {
      ctx.save();
      ctx.translate(n.x, n.y);

      const isSelected = preview.fromNodeId === n.id;
      const isHovered = preview.hoverNodeId === n.id;
      const colonized = n.colonized >= 0.99;

      // Capture flash burst
      if (n.captureFlash > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, 22 + (1 - n.captureFlash) * 28, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(240, 179, 84, ${n.captureFlash.toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Paving countdown hazard ring
      if (n.paveWarning > 0 && n.kind !== 'paved') {
        const blink = 0.55 + 0.45 * Math.sin(timeSec * 9);
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 168, 60, ${blink.toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '700 10px AtlasDisplay, sans-serif';
        ctx.fillStyle = '#ffb85c';
        ctx.textAlign = 'center';
        ctx.fillText(`PAVING ${Math.ceil(n.paveWarning)}s`, 0, -29);
      }

      // Selection / hover halo
      if (isSelected || isHovered) {
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? '#f0b354' : '#58c9b9';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Colonization progress ring (when actively filling 0 < colonized < 1)
      if (n.colonized > 0.01 && n.colonized < 0.99 && n.kind !== 'paved') {
        ctx.beginPath();
        ctx.arc(0, 0, 19, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * n.colonized);
        ctx.strokeStyle = n.kind === 'native' ? '#ff8577' : '#f0b354';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Node geometric symbol by type
      this.drawNodeShape(ctx, n, colonized);

      // Clean high-contrast node label below
      ctx.font = '700 10px AtlasDisplay, sans-serif';
      const label = n.label;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(13, 21, 25, 0.78)';
      ctx.beginPath();
      ctx.roundRect(-tw * 0.5 - 5, 19, tw + 10, 15, 4);
      ctx.fill();
      ctx.fillStyle = n.kind === 'paved' ? '#8c9ba3' : colonized ? '#f4e3c1' : '#c6d8d6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 26.5);

      ctx.restore();
    }
  }

  private drawNodeShape(ctx: CanvasRenderingContext2D, n: AtlasNode, colonized: boolean): void {
    const fillDark = '#152227';

    if (n.kind === 'hub') {
      drawPolygon(ctx, 6, 17, -Math.PI / 6);
      ctx.fillStyle = '#f0b354';
      ctx.fill();
      ctx.strokeStyle = '#fff5dc';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      drawPolygon(ctx, 6, 8, -Math.PI / 6);
      ctx.fillStyle = '#18272d';
      ctx.fill();
    } else if (n.kind === 'sugar') {
      drawPolygon(ctx, 6, 14, 0);
      ctx.fillStyle = colonized ? '#e6a944' : fillDark;
      ctx.fill();
      ctx.strokeStyle = '#f0b354';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = colonized ? '#152227' : '#f0b354';
      ctx.fill();
    } else if (n.kind === 'protein') {
      drawPolygon(ctx, 4, 15, 0);
      ctx.fillStyle = colonized ? '#df7563' : fillDark;
      ctx.fill();
      ctx.strokeStyle = '#ef8d7d';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = colonized ? '#152227' : '#ef8d7d';
      ctx.fill();
    } else if (n.kind === 'nest') {
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = colonized ? '#44b8a8' : fillDark;
      ctx.fill();
      ctx.strokeStyle = '#6fe0cf';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.strokeStyle = colonized ? '#152227' : '#6fe0cf';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (n.kind === 'native') {
      drawPolygon(ctx, 5, 15, -Math.PI / 2);
      ctx.fillStyle = colonized ? '#d69c46' : '#3d1f24';
      ctx.fill();
      ctx.strokeStyle = colonized ? '#f4d38c' : '#e86a58';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Inner chevron / shield glyph
      ctx.beginPath();
      ctx.moveTo(-4, 2);
      ctx.lineTo(0, -4);
      ctx.lineTo(4, 2);
      ctx.strokeStyle = colonized ? '#152227' : '#ff9c8e';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (n.kind === 'paved') {
      drawPolygon(ctx, 8, 15, Math.PI / 8);
      ctx.fillStyle = '#36414a';
      ctx.fill();
      ctx.strokeStyle = '#758794';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Crosshatch urban concrete mark
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(6, 6);
      ctx.moveTo(6, -6);
      ctx.lineTo(-6, 6);
      ctx.strokeStyle = '#9aaab6';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D, sim: AtlasSimulation): void {
    ctx.save();
    for (const p of sim.particles) {
      const t = p.life / p.maxLife;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * (1.3 - t * 0.6), 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = t * 0.85;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRainFronts(ctx: CanvasRenderingContext2D, sim: AtlasSimulation, timeSec: number): void {
    for (const r of sim.rainFronts) {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.angle);

      const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, r.radiusX);
      grad.addColorStop(0, 'rgba(90, 172, 224, 0.28)');
      grad.addColorStop(0.7, 'rgba(72, 146, 200, 0.16)');
      grad.addColorStop(1, 'rgba(72, 146, 200, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r.radiusX, r.radiusY, 0, 0, Math.PI * 2);
      ctx.fill();

      // Stylized cartographic rainfront border
      ctx.strokeStyle = 'rgba(135, 208, 255, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([10, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated diagonal rain streaks clipped inside ellipse
      ctx.beginPath();
      ctx.ellipse(0, 0, r.radiusX * 0.92, r.radiusY * 0.92, 0, 0, Math.PI * 2);
      ctx.clip();

      ctx.strokeStyle = 'rgba(176, 226, 255, 0.42)';
      ctx.lineWidth = 1.3;
      const offset = (timeSec * 140) % 28;
      for (let x = -r.radiusX; x <= r.radiusX; x += 22) {
        for (let y = -r.radiusY; y <= r.radiusY; y += 28) {
          const yy = y + offset;
          ctx.beginPath();
          ctx.moveTo(x, yy);
          ctx.lineTo(x - 6, yy + 12);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }
}

function drawPolygon(ctx: CanvasRenderingContext2D, sides: number, radius: number, rot: number): void {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function traceRoundedPolygon(ctx: CanvasRenderingContext2D, pts: Vec2[], cornerRadius: number): void {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const d1 = Math.hypot(v1x, v1y) || 1;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const d2 = Math.hypot(v2x, v2y) || 1;

    const r = Math.min(cornerRadius, d1 * 0.35, d2 * 0.35);
    const p1x = curr.x + (v1x / d1) * r;
    const p1y = curr.y + (v1y / d1) * r;
    const p2x = curr.x + (v2x / d2) * r;
    const p2y = curr.y + (v2y / d2) * r;

    if (i === 0) ctx.moveTo(p1x, p1y);
    else ctx.lineTo(p1x, p1y);
    ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
  }
  ctx.closePath();
}

function distPointToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
