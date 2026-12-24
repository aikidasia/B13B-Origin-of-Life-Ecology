import type { PhysarumSimulation } from './simulation';
import type { ToolType } from './types';

export interface DishLayout {
  cx: number;
  cy: number;
  radius: number;
}

export class PetriRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private width = 1280;
  private height = 720;

  public dish: DishLayout = { cx: 640, cy: 360, radius: 280 };

  private bgImg: HTMLImageElement;
  private oatImg: HTMLImageElement;
  private hazardImg: HTMLImageElement;
  private inhibitorImg: HTMLImageElement;
  private imagesReady = { bg: false, oat: false, hazard: false, inhibitor: false };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D Canvas context unavailable');
    this.ctx = ctx;

    this.bgImg = this.loadImg('assets/backgrounds/agar_dish.png', 'bg');
    this.oatImg = this.loadImg('assets/sprites/oat_flake.png', 'oat');
    this.hazardImg = this.loadImg('assets/sprites/light_hazard.png', 'hazard');
    this.inhibitorImg = this.loadImg('assets/sprites/inhibitor.png', 'inhibitor');

    this.resize();
  }

  private loadImg(src: string, key: keyof typeof this.imagesReady): HTMLImageElement {
    const img = new Image();
    img.onload = () => {
      this.imagesReady[key] = true;
    };
    img.src = src;
    return img;
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));

    // Compute petri dish bounds cleanly between top and bottom HUD bars
    const isShort = this.height < 460;
    const topReserve = isShort ? 52 : this.width < 860 ? 104 : 96;
    const bottomReserve = isShort ? 56 : this.width < 860 ? 116 : 86;
    const sideReserve = 18;

    const availW = Math.max(160, this.width - sideReserve * 2);
    const availH = Math.max(160, this.height - topReserve - bottomReserve);
    const radius = Math.floor(Math.min(availW, availH) * 0.485);

    this.dish = {
      cx: this.width * 0.5,
      cy: topReserve + availH * 0.5,
      radius: Math.max(80, radius),
    };
  }

  public screenToNorm(sx: number, sy: number): { x: number; y: number; inside: boolean } {
    const nx = (sx - this.dish.cx) / this.dish.radius;
    const ny = (sy - this.dish.cy) / this.dish.radius;
    return { x: nx, y: ny, inside: nx * nx + ny * ny <= 0.94 * 0.94 };
  }

  public normToScreen(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.dish.cx + nx * this.dish.radius,
      y: this.dish.cy + ny * this.dish.radius,
    };
  }

  public render(
    sim: PhysarumSimulation,
    hoverNorm: { x: number; y: number; inside: boolean } | null,
    activeTool: ToolType,
  ): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Lab bench charcoal background
    ctx.fillStyle = '#0e1013';
    ctx.fillRect(0, 0, this.width, this.height);

    const { cx, cy, radius } = this.dish;
    const time = sim.pulseVisualTime;
    const dormant = sim.params.dormant;

    // Subtle ambient under-dish glow
    const underGlow = ctx.createRadialGradient(cx, cy, radius * 0.82, cx, cy, radius * 1.15);
    underGlow.addColorStop(0, dormant ? 'rgba(255, 184, 0, 0.07)' : 'rgba(255, 184, 0, 0.14)');
    underGlow.addColorStop(1, 'rgba(14, 16, 19, 0)');
    ctx.fillStyle = underGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // 2. Clipped Petri Dish Interior
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    // Charcoal agar base
    ctx.fillStyle = '#141619';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    if (this.imagesReady.bg) {
      ctx.globalAlpha = 0.88;
      ctx.drawImage(this.bgImg, cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.globalAlpha = 1;
    }

    // Subtle scientific petri-dish reticle grid
    this.drawReticleGrid(ctx, cx, cy, radius);

    // 3. Bitter Chemical Inhibitor gradient halos
    this.drawChemicalField(ctx, sim, time);

    // 4. Protoplasmic Exploration Aura (leading edge glow)
    this.drawExplorationGlow(ctx, sim, dormant);

    // 5. Glowing Amber Physarum Vein Network
    this.drawVeinNetwork(ctx, sim, time, dormant);

    // 6. Cytoplasmic Shuttle-Streaming Flow Particles
    if (!dormant) {
      this.drawFlowParticles(ctx, sim);
    }

    // 7. Nodes: Light-Hazard Mountains, Bitter Inhibitors, Oat-Flake Cities
    this.drawNodes(ctx, sim, time, dormant);

    // 8. Hover / Touch Placement Preview
    if (hoverNorm && hoverNorm.inside) {
      this.drawHoverPreview(ctx, sim, hoverNorm.x, hoverNorm.y, activeTool);
    }

    ctx.restore(); // end circular dish clip

    // 9. Glass Petri-Dish Rim & Degree Ticks
    this.drawPetriRim(ctx, cx, cy, radius, dormant, sim.dormantNutrientHint);

    ctx.restore();
  }

  private drawReticleGrid(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
  ): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.045)';
    ctx.lineWidth = 1;

    // Concentric rings
    for (const frac of [0.33, 0.66, 0.92]) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * frac, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.stroke();

    // Subtle orthogonal grid lines
    const step = radius * 0.25;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.beginPath();
    for (let d = -radius; d <= radius; d += step) {
      ctx.moveTo(cx + d, cy - radius);
      ctx.lineTo(cx + d, cy + radius);
      ctx.moveTo(cx - radius, cy + d);
      ctx.lineTo(cx + radius, cy + d);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawChemicalField(
    ctx: CanvasRenderingContext2D,
    sim: PhysarumSimulation,
    time: number,
  ): void {
    const pulse = 0.94 + 0.06 * Math.sin(time * 2.2);
    const chemR = this.dish.radius * 0.30 * pulse;

    ctx.save();
    for (const n of sim.nodes) {
      if (n.kind !== 'inhibitor') continue;
      const p = this.normToScreen(n.x, n.y);
      const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, chemR);
      grad.addColorStop(0, 'rgba(244, 63, 94, 0.34)');
      grad.addColorStop(0.55, 'rgba(192, 38, 211, 0.14)');
      grad.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, chemR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawExplorationGlow(
    ctx: CanvasRenderingContext2D,
    sim: PhysarumSimulation,
    dormant: boolean,
  ): void {
    const r = this.dish.radius * 0.045;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const n of sim.nodes) {
      if (n.presence < 0.25 || n.kind === 'hazard') continue;
      let maxD = 0;
      const nbs = sim.adj[n.id];
      for (let k = 0; k < nbs.length; k++) {
        const d = sim.edges[nbs[k].edgeIdx].D;
        if (d > maxD) maxD = d;
      }
      if (maxD < 0.04) continue;
      const p = this.normToScreen(n.x, n.y);
      const alpha = Math.min(n.presence, maxD * 1.4) * (dormant ? 0.035 : 0.08);
      ctx.fillStyle = `rgba(255, 184, 0, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawVeinNetwork(
    ctx: CanvasRenderingContext2D,
    sim: PhysarumSimulation,
    time: number,
    dormant: boolean,
  ): void {
    const nodes = sim.nodes;
    const edges = sim.edges;
    const scale = this.dish.radius / 280;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Pass 1: Soft outer amber bloom
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (e.D < 0.025) continue;
      const na = nodes[e.a];
      const nb = nodes[e.b];
      const pa = this.normToScreen(na.x, na.y);
      const pb = this.normToScreen(nb.x, nb.y);

      const pulse = dormant ? 1 : 0.92 + 0.12 * Math.sin(time * 3.1 - na.pulsePhase);
      const thickness = (1.8 + Math.pow(e.D, 0.85) * 6.8) * scale * pulse;
      const alpha = Math.min(0.42, 0.08 + e.D * 0.22) * (dormant ? 0.55 : 1);

      ctx.strokeStyle = dormant
        ? `rgba(217, 155, 38, ${alpha.toFixed(3)})`
        : `rgba(255, 184, 0, ${alpha.toFixed(3)})`;
      ctx.lineWidth = thickness * 2.15;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }

    // Pass 2: Crisp golden-amber vein body
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (e.D < 0.025) continue;
      const na = nodes[e.a];
      const nb = nodes[e.b];
      const pa = this.normToScreen(na.x, na.y);
      const pb = this.normToScreen(nb.x, nb.y);

      const pulse = dormant ? 1 : 0.94 + 0.09 * Math.sin(time * 3.1 - na.pulsePhase);
      const thickness = (1.1 + Math.pow(e.D, 0.88) * 5.2) * scale * pulse;
      const alpha = Math.min(0.98, 0.28 + e.D * 0.72) * (dormant ? 0.72 : 1);

      ctx.strokeStyle = dormant
        ? `rgba(218, 165, 62, ${alpha.toFixed(3)})`
        : e.D > 0.65
          ? `rgba(255, 224, 102, ${alpha.toFixed(3)})`
          : `rgba(255, 184, 0, ${alpha.toFixed(3)})`;
      ctx.lineWidth = thickness;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }

    // Pass 3: Luminous white-gold core on thick high-flow highways
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (e.D < 0.52) continue;
      const na = nodes[e.a];
      const nb = nodes[e.b];
      const pa = this.normToScreen(na.x, na.y);
      const pb = this.normToScreen(nb.x, nb.y);

      const coreW = Math.max(1, (e.D - 0.4) * 2.1 * scale);
      ctx.strokeStyle = dormant ? 'rgba(255, 232, 160, 0.25)' : 'rgba(255, 250, 215, 0.65)';
      ctx.lineWidth = coreW;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawFlowParticles(ctx: CanvasRenderingContext2D, sim: PhysarumSimulation): void {
    const nodes = sim.nodes;
    const edges = sim.edges;
    const scale = this.dish.radius / 280;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#fff9d6';

    for (const p of sim.particles) {
      if (p.edgeIdx < 0) continue;
      const e = edges[p.edgeIdx];
      const na = nodes[e.a];
      const nb = nodes[e.b];
      const x = na.x + (nb.x - na.x) * p.t;
      const y = na.y + (nb.y - na.y) * p.t;
      const sp = this.normToScreen(x, y);

      ctx.beginPath();
      ctx.arc(sp.x, sp.y, p.size * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawNodes(
    ctx: CanvasRenderingContext2D,
    sim: PhysarumSimulation,
    time: number,
    dormant: boolean,
  ): void {
    const scale = this.dish.radius / 280;
    const hazardSize = 23 * scale;
    const inhibitorSize = 24 * scale;
    const oatSize = 30 * scale;

    // 1. Light-Hazard Mountains
    for (const n of sim.nodes) {
      if (n.kind !== 'hazard') continue;
      const p = this.normToScreen(n.x, n.y);

      // Cold UV repulsion aura
      const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, hazardSize * 0.95);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, hazardSize * 0.95, 0, Math.PI * 2);
      ctx.fill();

      if (this.imagesReady.hazard) {
        ctx.drawImage(
          this.hazardImg,
          p.x - hazardSize * 0.5,
          p.y - hazardSize * 0.5,
          hazardSize,
          hazardSize,
        );
      } else {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, hazardSize * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Bitter Chemical Inhibitors
    for (const n of sim.nodes) {
      if (n.kind !== 'inhibitor') continue;
      const p = this.normToScreen(n.x, n.y);
      if (this.imagesReady.inhibitor) {
        ctx.drawImage(
          this.inhibitorImg,
          p.x - inhibitorSize * 0.5,
          p.y - inhibitorSize * 0.5,
          inhibitorSize,
          inhibitorSize,
        );
      } else {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(p.x, p.y, inhibitorSize * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Oat-Flake Cities
    for (const n of sim.nodes) {
      if (n.kind !== 'oat') continue;
      const p = this.normToScreen(n.x, n.y);
      const size = n.isTarget ? oatSize : oatSize * 0.82;

      // Status halo around oat flake
      const ringR = size * 0.62 + (n.colonized && !dormant ? Math.sin(time * 4 + n.id) * 1.5 : 0);
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
      if (n.colonized) {
        ctx.strokeStyle = dormant ? 'rgba(218, 165, 62, 0.7)' : 'rgba(255, 224, 102, 0.9)';
        ctx.lineWidth = 2.2 * scale;
        ctx.fillStyle = 'rgba(255, 184, 0, 0.16)';
        ctx.fill();
      } else {
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = 'rgba(255, 224, 102, 0.45)';
        ctx.lineWidth = 1.5 * scale;
      }
      ctx.stroke();
      ctx.restore();

      if (this.imagesReady.oat) {
        ctx.drawImage(this.oatImg, p.x - size * 0.5, p.y - size * 0.5, size, size);
      } else {
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }

      // City label with crisp dark contrast pill
      if (n.cityName) {
        this.drawCityLabel(ctx, p.x, p.y + size * 0.62 + 8 * scale, n.cityName, n.colonized, scale);
      }
    }
  }

  private drawCityLabel(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    label: string,
    colonized: boolean,
    scale: number,
  ): void {
    const fontSize = Math.max(10, Math.round(11 * scale));
    ctx.save();
    ctx.font = `700 ${fontSize}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const textW = ctx.measureText(label).width;
    const padX = 6;
    const padY = 3;
    const boxW = textW + padX * 2;
    const boxH = fontSize + padY * 2;

    ctx.fillStyle = 'rgba(14, 16, 20, 0.84)';
    ctx.strokeStyle = colonized ? 'rgba(255, 224, 102, 0.65)' : 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - boxW * 0.5, y - boxH * 0.5, boxW, boxH, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = colonized ? '#ffe066' : '#d1d8e0';
    ctx.fillText(label, x, y + 0.5);
    ctx.restore();
  }

  private drawHoverPreview(
    ctx: CanvasRenderingContext2D,
    sim: PhysarumSimulation,
    nx: number,
    ny: number,
    tool: ToolType,
  ): void {
    const node = sim.findNearestNode(nx, ny, 0.11);
    if (!node) return;
    const p = this.normToScreen(node.x, node.y);
    const scale = this.dish.radius / 280;

    ctx.save();
    const color =
      node.fixed
        ? 'rgba(255, 255, 255, 0.25)'
        : tool === 'oat'
          ? '#ffe066'
          : tool === 'hazard'
            ? '#38bdf8'
            : tool === 'inhibitor'
              ? '#f43f5e'
              : '#cbd5e1';

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 16 * scale, 0, Math.PI * 2);
    ctx.stroke();

    if (tool === 'inhibitor' && !node.fixed) {
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, this.dish.radius * 0.30, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawPetriRim(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    dormant: boolean,
    nutrientHint: boolean,
  ): void {
    ctx.save();
    // Outer glass rim
    ctx.strokeStyle = dormant ? 'rgba(255, 184, 0, 0.55)' : 'rgba(255, 224, 102, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 1.5, 0, Math.PI * 2);
    ctx.stroke();

    // Inner specular highlight ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle scientific degree ticks around rim
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.22)';
    ctx.lineWidth = 1;
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const major = deg % 45 === 0;
      const r1 = radius + 4;
      const r2 = radius + (major ? 10 : 7);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
      ctx.lineTo(cx + Math.cos(rad) * r2, cy + Math.sin(rad) * r2);
      ctx.stroke();
    }

    // Dormant state banner on top rim of dish
    if (dormant) {
      const msg = nutrientHint
        ? 'SPORE DORMANCY — FRESH NUTRIENTS READY (WAKE TO GROW)'
        : 'SPORE DORMANCY — PAUSED';
      ctx.font = '700 12px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const w = ctx.measureText(msg).width + 22;
      const y = cy - radius + 24;

      ctx.fillStyle = 'rgba(20, 22, 25, 0.92)';
      ctx.strokeStyle = '#ffb800';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - w * 0.5, y - 13, w, 26, 13);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe066';
      ctx.fillText(msg, cx, y + 0.5);
    }

    ctx.restore();
  }
}
