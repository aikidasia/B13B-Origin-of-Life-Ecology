import { MODALITY_COLORS, MODULE_COLORS } from './levels';
import { LoomSimulation } from './simulation';
import { GridCoord, Modality, NodeEntity, ToolId, WireEntity } from './types';

export interface GridLayout {
  width: number;
  height: number;
  cellSize: number;
  originX: number;
  originY: number;
  gridW: number;
  gridH: number;
}

export interface RenderInteractionState {
  hoverCell: GridCoord | null;
  hoverNodeId: string | null;
  hoverWireId: string | null;
  selectedTool: ToolId;
  wireStartNodeId: string | null;
  pointerX: number;
  pointerY: number;
  isDraggingWire: boolean;
}

export class LoomRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement | null = null;
  private bgLoaded = false;

  layout: GridLayout = {
    width: 1280,
    height: 720,
    cellSize: 80,
    originX: 160,
    originY: 110,
    gridW: 720,
    gridH: 480,
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;

    const img = new Image();
    img.onload = () => {
      this.bgImage = img;
      this.bgLoaded = true;
    };
    img.src = 'assets/bg_prism_loom.png';
  }

  resize(cols: number, rows: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, window.innerWidth);
    const h = Math.max(260, window.innerHeight);

    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const compact = h < 480 || w < 720;
    const topPad = compact ? 62 : 78;
    const bottomPad = compact ? 114 : 148;
    const sidePad = compact ? 22 : 48;

    const availW = Math.max(200, w - sidePad * 2);
    const availH = Math.max(160, h - topPad - bottomPad);

    const cellSize = Math.floor(Math.min(availW / cols, availH / rows));
    const gridW = cellSize * cols;
    const gridH = cellSize * rows;
    const originX = Math.floor((w - gridW) / 2);
    const originY = Math.floor(topPad + (availH - gridH) / 2);

    this.layout = { width: w, height: h, cellSize, originX, originY, gridW, gridH };
  }

  cellToScreen(col: number, row: number): { x: number; y: number } {
    return {
      x: this.layout.originX + (col + 0.5) * this.layout.cellSize,
      y: this.layout.originY + (row + 0.5) * this.layout.cellSize,
    };
  }

  screenToCell(x: number, y: number, cols: number, rows: number): GridCoord | null {
    const col = Math.floor((x - this.layout.originX) / this.layout.cellSize);
    const row = Math.floor((y - this.layout.originY) / this.layout.cellSize);
    if (col < 0 || row < 0 || col >= cols || row >= rows) return null;
    return { col, row };
  }

  getWireControlPoint(
    from: NodeEntity,
    to: NodeEntity,
    hasReverse: boolean
  ): { x1: number; y1: number; cx: number; cy: number; x2: number; y2: number } {
    const p1 = this.cellToScreen(from.col, from.row);
    const p2 = this.cellToScreen(to.col, to.row);
    const mx = (p1.x + p2.x) * 0.5;
    const my = (p1.y + p2.y) * 0.5;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    // Curve gently, and curve more strongly in opposite directions if bidirectional loop exists
    const offset = hasReverse ? Math.min(48, Math.max(26, len * 0.24)) : Math.min(20, len * 0.08);
    const nx = -dy / len;
    const ny = dx / len;
    return {
      x1: p1.x,
      y1: p1.y,
      cx: mx + nx * offset,
      cy: my + ny * offset,
      x2: p2.x,
      y2: p2.y,
    };
  }

  hitTestNode(sim: LoomSimulation, x: number, y: number): NodeEntity | null {
    const hitR = Math.max(24, this.layout.cellSize * 0.44);
    let best: NodeEntity | null = null;
    let bestD = hitR;
    for (const n of sim.nodes) {
      const p = this.cellToScreen(n.col, n.row);
      const d = Math.hypot(x - p.x, y - p.y);
      if (d <= bestD) {
        bestD = d;
        best = n;
      }
    }
    return best;
  }

  hitTestWire(sim: LoomSimulation, x: number, y: number): WireEntity | null {
    let best: WireEntity | null = null;
    let bestD = 15;
    for (const w of sim.wires) {
      const from = sim.getNodeById(w.fromId);
      const to = sim.getNodeById(w.toId);
      if (!from || !to) continue;
      const hasRev = sim.wires.some((o) => o.fromId === w.toId && o.toId === w.fromId);
      const pts = this.getWireControlPoint(from, to, hasRev);
      // Sample quadratic curve
      for (let i = 1; i <= 15; i++) {
        const t = i / 16;
        const inv = 1 - t;
        const bx = inv * inv * pts.x1 + 2 * inv * t * pts.cx + t * t * pts.x2;
        const by = inv * inv * pts.y1 + 2 * inv * t * pts.cy + t * t * pts.y2;
        const d = Math.hypot(x - bx, y - by);
        if (d < bestD) {
          bestD = d;
          best = w;
        }
      }
    }
    return best;
  }

  render(sim: LoomSimulation, ui: RenderInteractionState): void {
    const ctx = this.ctx;
    const { width, height, cellSize, originX, originY, gridW, gridH } = this.layout;

    // 1. Deep indigo canvas & prism backdrop
    ctx.fillStyle = '#090d1c';
    ctx.fillRect(0, 0, width, height);

    if (this.bgLoaded && this.bgImage) {
      ctx.save();
      ctx.globalAlpha = 0.48;
      const scale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
      const dw = this.bgImage.width * scale;
      const dh = this.bgImage.height * scale;
      ctx.drawImage(this.bgImage, (width - dw) / 2, (height - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Subtle radial vignette to frame the central loom
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.18,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    vig.addColorStop(0, 'rgba(18, 26, 56, 0.08)');
    vig.addColorStop(1, 'rgba(6, 9, 20, 0.65)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    // 2. Ascending cognitive layer strata & luminous grid
    this.drawGridStrata(sim);

    // 3. Expanding pastel neural-feedback rings & steady loop halos
    this.drawFeedbackRings(sim);

    // 4. Blocked prism shards
    this.drawBlockedCells(sim);

    // 5. Level 1 gentle tutorial wire guide if no wires placed yet
    if (!sim.isAttractMode && sim.level.index === 0 && sim.wires.length === 0) {
      this.drawLevel1Guide(sim);
    }

    // 6. Synaptic wires
    for (const wire of sim.wires) {
      this.drawWire(sim, wire, ui.hoverWireId === wire.id, ui.selectedTool === 'erase');
    }

    // 7. Live drag/connect wire preview
    if (ui.wireStartNodeId) {
      const startNode = sim.getNodeById(ui.wireStartNodeId);
      if (startNode) {
        const p1 = this.cellToScreen(startNode.col, startNode.row);
        ctx.save();
        ctx.strokeStyle = 'rgba(102, 217, 255, 0.85)';
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -sim.elapsed * 32;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(ui.pointerX, ui.pointerY);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 8. Hover placement preview
    if (
      !sim.isAttractMode &&
      !ui.isDraggingWire &&
      ui.hoverCell &&
      ui.selectedTool !== 'wire' &&
      ui.selectedTool !== 'erase' &&
      !sim.isCellBlocked(ui.hoverCell.col, ui.hoverCell.row) &&
      !sim.getNodeAt(ui.hoverCell.col, ui.hoverCell.row)
    ) {
      this.drawGhostPlacement(ui.hoverCell, ui.selectedTool);
    }

    // 9. Animated signal pulses along wires
    this.drawPulses(sim);

    // 10. Geometric prism modules
    for (const node of sim.nodes) {
      const isHovered = ui.hoverNodeId === node.id;
      const isWireSource = ui.wireStartNodeId === node.id;
      this.drawNode(sim, node, isHovered, isWireSource, ui.selectedTool === 'erase');
    }

    // 11. Subtle arrival sparkle particles
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const pt of sim.particles) {
      const sx = originX + (pt.x + 0.5) * cellSize;
      const sy = originY + (pt.y + 0.5) * cellSize;
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = this.hexToRgba(pt.color, alpha * 0.85);
      ctx.beginPath();
      ctx.arc(sx, sy, pt.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Subtle outer prism frame around the grid
    ctx.save();
    ctx.strokeStyle = 'rgba(164, 188, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(originX, originY, gridW, gridH);
    ctx.restore();
  }

  private drawGridStrata(sim: LoomSimulation): void {
    const ctx = this.ctx;
    const { cellSize, originX, originY, gridW, gridH } = this.layout;
    const { cols, rows } = sim.level;

    // Soft horizontal strata tints
    const bandTop = ctx.createLinearGradient(0, originY, 0, originY + gridH);
    bandTop.addColorStop(0, 'rgba(196, 155, 255, 0.08)');
    bandTop.addColorStop(0.5, 'rgba(102, 217, 255, 0.04)');
    bandTop.addColorStop(1, 'rgba(255, 126, 182, 0.07)');
    ctx.fillStyle = bandTop;
    ctx.fillRect(originX, originY, gridW, gridH);

    // Subtle grid lines
    ctx.save();
    ctx.strokeStyle = 'rgba(155, 182, 255, 0.09)';
    ctx.lineWidth = 1;
    for (let c = 1; c < cols; c++) {
      const x = originX + c * cellSize;
      ctx.beginPath();
      ctx.moveTo(x, originY);
      ctx.lineTo(x, originY + gridH);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = originY + r * cellSize;
      ctx.beginPath();
      ctx.moveTo(originX, y);
      ctx.lineTo(originX + gridW, y);
      ctx.stroke();
    }

    // Tiny luminous dots at cell centers
    ctx.fillStyle = 'rgba(176, 204, 255, 0.18)';
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const p = this.cellToScreen(c, r);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle side stratum labels when viewport is wide enough
    if (originX >= 56) {
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(220, 206, 255, 0.45)';
      ctx.fillText('AWARENESS', originX - 10, originY + cellSize * 0.5);
      ctx.fillStyle = 'rgba(155, 218, 255, 0.38)';
      ctx.fillText('INTEGRATION', originX - 10, originY + gridH * 0.5);
      ctx.fillStyle = 'rgba(255, 166, 206, 0.45)';
      ctx.fillText('SENSORY', originX - 10, originY + gridH - cellSize * 0.5);
    }
    ctx.restore();
  }

  private drawFeedbackRings(sim: LoomSimulation): void {
    const ctx = this.ctx;
    const { cellSize, originX, originY } = this.layout;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Steady rotating pastel harmonic halos around active feedback loop clusters
    for (const cluster of sim.loopClusters) {
      const cx = originX + (cluster.colCenter + 0.5) * cellSize;
      const cy = originY + (cluster.rowCenter + 0.5) * cellSize;
      const baseR = cluster.radiusCells * cellSize;
      const pulse = 1 + Math.sin(sim.elapsed * 2.4 + cluster.phase) * 0.04;

      const grad = ctx.createRadialGradient(cx, cy, baseR * 0.15, cx, cy, baseR * 1.25);
      grad.addColorStop(0, 'rgba(196, 155, 255, 0.13)');
      grad.addColorStop(0.65, 'rgba(94, 242, 194, 0.06)');
      grad.addColorStop(1, 'rgba(196, 155, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 1.25, 0, Math.PI * 2);
      ctx.fill();

      // Layered concentric dashed prism rings
      const ringColors = ['rgba(196, 155, 255, 0.42)', 'rgba(102, 217, 255, 0.28)', 'rgba(255, 126, 182, 0.24)'];
      ringColors.forEach((col, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(sim.elapsed * (idx % 2 === 0 ? 0.22 : -0.18) + idx);
        ctx.strokeStyle = col;
        ctx.lineWidth = idx === 0 ? 1.8 : 1.2;
        ctx.setLineDash(idx === 0 ? [10, 8] : [5, 9]);
        ctx.beginPath();
        ctx.arc(0, 0, baseR * (0.78 + idx * 0.16) * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }

    // Expanding pulse rings
    for (const r of sim.rings) {
      const cx = originX + (r.x + 0.5) * cellSize;
      const cy = originY + (r.y + 0.5) * cellSize;
      ctx.strokeStyle = this.hexToRgba(r.color, r.alpha);
      ctx.lineWidth = r.lineWidth;
      ctx.beginPath();
      ctx.arc(cx, cy, r.radius * cellSize, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawBlockedCells(sim: LoomSimulation): void {
    const ctx = this.ctx;
    const r = this.layout.cellSize * 0.34;
    for (const cell of sim.level.blockedCells) {
      const p = this.cellToScreen(cell.col, cell.row);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(22, 30, 58, 0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(128, 150, 210, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Inner crystal facet lines
      ctx.strokeStyle = 'rgba(170, 195, 255, 0.14)';
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 0.25);
      ctx.lineTo(r * 0.45, r * 0.25);
      ctx.moveTo(0, -r * 0.65);
      ctx.lineTo(0, r * 0.65);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawLevel1Guide(sim: LoomSimulation): void {
    const sensory = sim.nodes.find((n) => n.kind === 'sensory');
    const core = sim.nodes.find((n) => n.kind === 'core');
    if (!sensory || !core) return;
    const p1 = this.cellToScreen(sensory.col, sensory.row);
    const p2 = this.cellToScreen(core.col, core.row);
    const ctx = this.ctx;
    ctx.save();
    const pulseAlpha = 0.28 + Math.sin(sim.elapsed * 3.2) * 0.16;
    ctx.strokeStyle = `rgba(255, 168, 208, ${pulseAlpha})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 10]);
    ctx.lineDashOffset = -sim.elapsed * 28;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y - this.layout.cellSize * 0.34);
    ctx.lineTo(p2.x, p2.y + this.layout.cellSize * 0.42);
    ctx.stroke();
    ctx.restore();
  }

  private drawWire(
    sim: LoomSimulation,
    wire: WireEntity,
    isHovered: boolean,
    eraseMode: boolean
  ): void {
    const from = sim.getNodeById(wire.fromId);
    const to = sim.getNodeById(wire.toId);
    if (!from || !to) return;

    const hasRev = sim.wires.some((o) => o.fromId === wire.toId && o.toId === wire.fromId);
    const pts = this.getWireControlPoint(from, to, hasRev);
    const ctx = this.ctx;

    let baseColor = '#7cb8ff';
    if (wire.inFeedbackLoop) baseColor = MODULE_COLORS.memory;
    else if (from.kind === 'sensory' && from.modality) baseColor = MODALITY_COLORS[from.modality];
    else if (from.kind === 'attention') baseColor = MODULE_COLORS.attention;
    else if (from.kind === 'memory') baseColor = MODULE_COLORS.memory;

    if (isHovered && eraseMode) {
      baseColor = '#ff5e84';
    }

    ctx.save();
    // Outer soft glow
    ctx.strokeStyle = this.hexToRgba(baseColor, 0.22 + wire.activity * 0.28 + (isHovered ? 0.25 : 0));
    ctx.lineWidth = isHovered ? 10 : 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pts.x1, pts.y1);
    ctx.quadraticCurveTo(pts.cx, pts.cy, pts.x2, pts.y2);
    ctx.stroke();

    // Inner bright filament
    ctx.strokeStyle = this.hexToRgba(baseColor, 0.72 + wire.activity * 0.28);
    ctx.lineWidth = wire.inFeedbackLoop ? 2.8 : 2.2;
    ctx.beginPath();
    ctx.moveTo(pts.x1, pts.y1);
    ctx.quadraticCurveTo(pts.cx, pts.cy, pts.x2, pts.y2);
    ctx.stroke();

    // Midpoint directional chevron showing signal direction
    const t = 0.52;
    const inv = 1 - t;
    const mx = inv * inv * pts.x1 + 2 * inv * t * pts.cx + t * t * pts.x2;
    const my = inv * inv * pts.y1 + 2 * inv * t * pts.cy + t * t * pts.y2;
    const tx = 2 * inv * (pts.cx - pts.x1) + 2 * t * (pts.x2 - pts.cx);
    const ty = 2 * inv * (pts.cy - pts.y1) + 2 * t * (pts.y2 - pts.cy);
    const angle = Math.atan2(ty, tx);

    ctx.translate(mx, my);
    ctx.rotate(angle);
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.lineTo(-4, -3.5);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-4, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawPulses(sim: LoomSimulation): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const pulse of sim.pulses) {
      const wire = sim.wires.find((w) => w.id === pulse.wireId);
      if (!wire) continue;
      const from = sim.getNodeById(wire.fromId);
      const to = sim.getNodeById(wire.toId);
      if (!from || !to) continue;

      const hasRev = sim.wires.some((o) => o.fromId === wire.toId && o.toId === wire.fromId);
      const pts = this.getWireControlPoint(from, to, hasRev);

      const t = pulse.progress;
      const inv = 1 - t;
      const px = inv * inv * pts.x1 + 2 * inv * t * pts.cx + t * t * pts.x2;
      const py = inv * inv * pts.y1 + 2 * inv * t * pts.cy + t * t * pts.y2;

      const primaryColor = this.getPulseColor(pulse.modalities, pulse.clarity >= 2);
      const radius = pulse.clarity >= 2 ? 7.5 : 5.5;

      // Soft outer halo
      const grad = ctx.createRadialGradient(px, py, 1, px, py, radius * 2.8);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, this.hexToRgba(primaryColor, 0.92));
      grad.addColorStop(1, this.hexToRgba(primaryColor, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, radius * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Stabilized lavender ring around pulse
      if (pulse.stabilized) {
        ctx.strokeStyle = 'rgba(196, 155, 255, 0.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, radius + 3.2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Amplified golden sparkle diamond
      if (pulse.clarity >= 2) {
        ctx.strokeStyle = 'rgba(255, 217, 125, 0.95)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, py - radius - 4);
        ctx.lineTo(px + radius + 4, py);
        ctx.lineTo(px, py + radius + 4);
        ctx.lineTo(px - radius - 4, py);
        ctx.closePath();
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  private drawNode(
    sim: LoomSimulation,
    node: NodeEntity,
    isHovered: boolean,
    isWireSource: boolean,
    eraseMode: boolean
  ): void {
    const ctx = this.ctx;
    const p = this.cellToScreen(node.col, node.row);
    const r = Math.min(34, Math.max(18, this.layout.cellSize * (node.kind === 'core' ? 0.42 : 0.34)));

    let accent: string = MODULE_COLORS[node.kind];
    if (node.kind === 'sensory' && node.modality) {
      accent = MODALITY_COLORS[node.modality];
    }

    ctx.save();
    ctx.translate(p.x, p.y);

    // Aura glow
    const glowR = r * (1.85 + node.pulseGlow * 0.45);
    const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, glowR);
    aura.addColorStop(0, this.hexToRgba(accent, 0.34 + node.pulseGlow * 0.25));
    aura.addColorStop(1, this.hexToRgba(accent, 0));
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Feedback-loop indicator ring on participating nodes
    if (node.inFeedbackLoop) {
      ctx.save();
      ctx.rotate(sim.elapsed * 0.8);
      ctx.strokeStyle = 'rgba(196, 155, 255, 0.82)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Hover / selection ring
    if (isHovered || isWireSource) {
      ctx.strokeStyle =
        eraseMode && !node.fixed ? '#ff5e84' : isWireSource ? '#66d9ff' : 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Distinct geometric prism silhouette per module type
    ctx.beginPath();
    if (node.kind === 'sensory') {
      // Faceted diamond prism
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.92, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.92, 0);
      ctx.closePath();
    } else if (node.kind === 'memory') {
      // Faceted hexagon prism
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else if (node.kind === 'attention') {
      // 8-point faceted spotlight prism
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i;
        const rad = i % 2 === 0 ? r * 1.06 : r * 0.72;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else if (node.kind === 'relay') {
      // Rounded prism triangle/chevron pointing up
      ctx.moveTo(0, -r * 0.98);
      ctx.lineTo(r * 0.92, r * 0.75);
      ctx.lineTo(-r * 0.92, r * 0.75);
      ctx.closePath();
    } else {
      // Awareness Core: radiant octagon
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i + Math.PI / 8;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }

    const fillGrad = ctx.createLinearGradient(-r, -r, r, r);
    fillGrad.addColorStop(0, this.hexToRgba(accent, 0.36 + node.pulseGlow * 0.22));
    fillGrad.addColorStop(1, 'rgba(13, 19, 44, 0.92)');
    ctx.fillStyle = fillGrad;
    ctx.fill();

    ctx.strokeStyle = this.hexToRgba(accent, 0.95);
    ctx.lineWidth = node.kind === 'core' ? 2.6 : 2;
    ctx.stroke();

    // Inner prism glyph
    this.drawNodeGlyph(sim, node, r, accent);

    // Awareness Core live circular Coherence arc
    if (node.kind === 'core') {
      const arcR = r + 7;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, arcR, 0, Math.PI * 2);
      ctx.stroke();

      if (node.coherence > 0) {
        const endA = -Math.PI / 2 + (Math.min(100, node.coherence) / 100) * Math.PI * 2;
        ctx.strokeStyle = node.coherence >= 99 ? '#5ef2c2' : '#ffd97d';
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, arcR, -Math.PI / 2, endA);
        ctx.stroke();
      }
    }

    // Compact readable label beneath node
    const labelText =
      node.label ??
      (node.kind === 'memory'
        ? 'Memory'
        : node.kind === 'attention'
          ? 'Attention'
          : node.kind === 'relay'
            ? 'Relay'
            : '');
    if (labelText && this.layout.cellSize >= 46) {
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(9, 13, 28, 0.82)';
      const tw = ctx.measureText(labelText).width + 10;
      const ly = r + (node.kind === 'core' ? 11 : 6);
      ctx.fillRect(-tw / 2, ly - 1, tw, 15);
      ctx.fillStyle = '#edf3ff';
      ctx.fillText(labelText, 0, ly + 1);
    }

    ctx.restore();
  }

  private drawNodeGlyph(sim: LoomSimulation, node: NodeEntity, r: number, accent: string): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 1.8;

    if (node.kind === 'sensory') {
      if (node.modality === 'color') {
        // Radiant spectral circle
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
        ctx.stroke();
      } else if (node.modality === 'shape') {
        // Nested geometric triangle
        const s = r * 0.42;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.9, s * 0.72);
        ctx.lineTo(-s * 0.9, s * 0.72);
        ctx.closePath();
        ctx.stroke();
      } else {
        // Motion wave chevrons
        ctx.beginPath();
        ctx.moveTo(-r * 0.32, r * 0.14);
        ctx.lineTo(0, -r * 0.24);
        ctx.lineTo(r * 0.32, r * 0.14);
        ctx.moveTo(-r * 0.24, r * 0.38);
        ctx.lineTo(0, 0.04 * r);
        ctx.lineTo(r * 0.24, r * 0.38);
        ctx.stroke();
      }
    } else if (node.kind === 'memory') {
      // Concentric echo arcs (loop symbol)
      ctx.strokeStyle = node.inFeedbackLoop ? '#ffffff' : 'rgba(235, 224, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0.2, Math.PI * 1.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (node.kind === 'attention') {
      // Focused spotlight iris / starburst
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = '#fff5d6';
      ctx.fill();
      ctx.strokeStyle = '#ffd97d';
      ctx.beginPath();
      ctx.moveTo(-r * 0.48, 0);
      ctx.lineTo(r * 0.48, 0);
      ctx.moveTo(0, -r * 0.48);
      ctx.lineTo(0, r * 0.48);
      ctx.stroke();
    } else if (node.kind === 'relay') {
      ctx.beginPath();
      ctx.arc(0, r * 0.14, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (node.kind === 'core') {
      // Inner luminous awareness eye / prism apple on Layer 4
      const pulse = 1 + Math.sin(sim.elapsed * 3) * 0.08;
      if (sim.level.id === 'layer-4-apple' && node.coherence >= 60) {
        // Geometric stylized luminous red-pink prism apple silhouette
        ctx.fillStyle = '#ff7eb6';
        ctx.beginPath();
        ctx.arc(-r * 0.14, r * 0.06, r * 0.26 * pulse, 0, Math.PI * 2);
        ctx.arc(r * 0.14, r * 0.06, r * 0.26 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5ef2c2';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.16);
        ctx.quadraticCurveTo(r * 0.18, -r * 0.42, r * 0.28, -r * 0.3);
        ctx.stroke();
      } else {
        // Luminous prismatic eye/core
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.48, 0);
        ctx.quadraticCurveTo(0, -r * 0.42, r * 0.48, 0);
        ctx.quadraticCurveTo(0, r * 0.42, -r * 0.48, 0);
        ctx.stroke();

        ctx.fillStyle = node.coherence >= 99 ? '#5ef2c2' : '#c49bff';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.2 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawGhostPlacement(cell: GridCoord, tool: ToolId): void {
    const p = this.cellToScreen(cell.col, cell.row);
    const r = Math.min(30, Math.max(16, this.layout.cellSize * 0.33));
    const color =
      tool === 'memory'
        ? MODULE_COLORS.memory
        : tool === 'attention'
          ? MODULE_COLORS.attention
          : tool === 'relay'
            ? MODULE_COLORS.relay
            : tool === 'sensory_color'
              ? MODALITY_COLORS.color
              : tool === 'sensory_shape'
                ? MODALITY_COLORS.shape
                : tool === 'sensory_motion'
                  ? MODALITY_COLORS.motion
                  : MODULE_COLORS.core;

    const ctx = this.ctx;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = this.hexToRgba(color, 0.2);
    ctx.strokeStyle = this.hexToRgba(color, 0.7);
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private getPulseColor(modalities: Modality[], amplified: boolean): string {
    if (modalities.length >= 3) return '#ffffff';
    if (modalities.length === 2) return amplified ? '#ffd97d' : '#c49bff';
    if (modalities.length === 1) return MODALITY_COLORS[modalities[0]];
    return '#66d9ff';
  }

  private hexToRgba(hex: string, alpha: number): string {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return `rgba(200, 220, 255, ${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
