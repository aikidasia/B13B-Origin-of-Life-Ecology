import type {
  CascadeHighlight,
  GridTile,
  SimState,
  SpeciesNode,
  ToolMode,
  TrophicLevel,
} from './types';

export interface GridMetrics {
  originX: number;
  originY: number;
  cellW: number;
  cellH: number;
  nodeRadius: number;
}

export const TROPHIC_COLORS: Record<TrophicLevel, string> = {
  producer: '#2ee6a6',
  pollinator: '#ffd166',
  herbivore: '#4cc9f0',
  keystone: '#c77dff',
  invasive: '#ff3b6b',
};

const TERRAIN_FILLS: Record<GridTile['terrain'], string> = {
  water: 'rgba(14, 42, 68, 0.56)',
  reef: 'rgba(18, 62, 74, 0.62)',
  forest: 'rgba(18, 46, 48, 0.62)',
  meadow: 'rgba(26, 56, 50, 0.56)',
  river: 'rgba(16, 52, 82, 0.66)',
  canopy: 'rgba(22, 42, 64, 0.64)',
  understory: 'rgba(28, 34, 62, 0.58)',
};

export class BiomeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, rect.width || window.innerWidth);
    this.height = Math.max(240, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  getMetrics(sim: SimState): GridMetrics {
    const cols = sim.level.cols;
    const rows = sim.level.rows;

    // Reserve safe margins for top HUD and bottom tool dock
    const topSafe = this.height < 480 ? 64 : 88;
    const bottomSafe = this.height < 480 ? 74 : 112;
    const sideSafe = this.width < 680 ? 18 : 42;

    const availW = Math.max(240, this.width - sideSafe * 2);
    const availH = Math.max(160, this.height - topSafe - bottomSafe);

    const cellSize = Math.min(availW / (cols + 0.35), availH / (rows + 0.15), 116);
    const cellW = cellSize * 1.04;
    const cellH = cellSize * 0.94;

    const totalW = cols * cellW;
    const totalH = rows * cellH;

    const originX = (this.width - totalW) * 0.5 + cellW * 0.5;
    const originY = topSafe + (availH - totalH) * 0.5 + cellH * 0.5;
    const nodeRadius = Math.max(15, Math.min(26, cellSize * 0.255));

    return { originX, originY, cellW, cellH, nodeRadius };
  }

  gridToScreen(sim: SimState, col: number, row: number, m?: GridMetrics): { x: number; y: number } {
    const metrics = m ?? this.getMetrics(sim);
    const stagger = (row % 2 === 1 ? 0.18 : -0.18) * metrics.cellW;
    return {
      x: metrics.originX + col * metrics.cellW + stagger,
      y: metrics.originY + row * metrics.cellH,
    };
  }

  hitTest(
    sim: SimState,
    clientX: number,
    clientY: number,
  ): { node: SpeciesNode | null; tile: GridTile | null } {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const m = this.getMetrics(sim);

    // Check species nodes first (generous touch radius)
    let bestNode: SpeciesNode | null = null;
    let bestDist = m.nodeRadius * 1.65;
    for (const n of sim.nodes) {
      const pos = this.gridToScreen(sim, n.visualX, n.visualY, m);
      const d = Math.hypot(x - pos.x, y - pos.y);
      if (d < bestDist) {
        bestDist = d;
        bestNode = n;
      }
    }

    // Check closest tile
    let bestTile: GridTile | null = null;
    let bestTileDist = Math.max(m.cellW, m.cellH) * 0.58;
    for (const row of sim.tiles) {
      for (const t of row) {
        const pos = this.gridToScreen(sim, t.col, t.row, m);
        const d = Math.hypot(x - pos.x, y - pos.y);
        if (d < bestTileDist) {
          bestTileDist = d;
          bestTile = t;
        }
      }
    }

    return { node: bestNode, tile: bestTile };
  }

  render(
    sim: SimState,
    dt: number,
    opts: {
      hoveredNodeId: string | null;
      selectedNodeId: string | null;
      hoveredTile: { col: number; row: number } | null;
      activeTool: ToolMode;
      cascade: CascadeHighlight | null;
    },
  ): void {
    this.time += dt;
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep Atmospheric Dark-Slate/Indigo Background
    const bgGrad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.45,
      40,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.78,
    );
    bgGrad.addColorStop(0, sim.level.bgTint);
    bgGrad.addColorStop(0.6, '#091020');
    bgGrad.addColorStop(1, '#050810');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle geometric ambient constellation grid
    this.drawBackdropGrid(ctx, sim.level.accentColor);

    const m = this.getMetrics(sim);

    // 2. Biome Grid Tiles
    for (const row of sim.tiles) {
      for (const tile of row) {
        const isHovered =
          opts.hoveredTile?.col === tile.col && opts.hoveredTile?.row === tile.row;
        this.drawTile(ctx, sim, tile, m, isHovered, opts.activeTool);
      }
    }

    // 3. Migration Wave Trails
    for (const tr of sim.migrationTrails) {
      this.drawMigrationTrail(ctx, sim, tr, m);
    }

    // 4. Food Web Dependency Edges
    this.drawEdges(ctx, sim, m, opts.cascade);

    // 5. Species Nodes
    const focusId = opts.hoveredNodeId ?? opts.selectedNodeId;
    for (const node of sim.nodes) {
      const isFocused = node.id === focusId;
      const isSelected = node.id === opts.selectedNodeId;
      this.drawNode(ctx, sim, node, m, {
        isFocused,
        isSelected,
        activeTool: opts.activeTool,
        cascade: opts.cascade,
      });
    }

    // 6. Particles & Floating Labels
    this.drawParticles(ctx, sim, m);

    ctx.restore();
  }

  private drawBackdropGrid(ctx: CanvasRenderingContext2D, accent: string): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(110, 165, 255, 0.045)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let x = (this.time * 4) % step; x < this.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = (this.time * 2) % step; y < this.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    // Soft ambient biome aura glow
    const glow = ctx.createRadialGradient(
      this.width * 0.25,
      this.height * 0.3,
      10,
      this.width * 0.25,
      this.height * 0.3,
      this.width * 0.45,
    );
    glow.addColorStop(0, `${accent}14`);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  private drawTile(
    ctx: CanvasRenderingContext2D,
    sim: SimState,
    tile: GridTile,
    m: GridMetrics,
    isHovered: boolean,
    activeTool: ToolMode,
  ): void {
    const { x, y } = this.gridToScreen(sim, tile.col, tile.row, m);
    const rx = m.cellW * 0.455;
    const ry = m.cellH * 0.455;

    ctx.save();
    this.traceHexPath(ctx, x, y, rx, ry);

    // Base fill
    let fill = TERRAIN_FILLS[tile.terrain];
    let stroke = 'rgba(110, 175, 255, 0.18)';
    let lineWidth = 1.25;

    if (tile.state === 'fragmented') {
      fill = 'rgba(42, 22, 26, 0.72)';
      stroke = 'rgba(255, 159, 28, 0.62)';
      lineWidth = 1.8;
    } else if (tile.state === 'wildfire_warn') {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 12);
      fill = `rgba(92, 36, 18, ${0.45 + pulse * 0.3})`;
      stroke = `rgba(255, 180, 50, ${0.65 + pulse * 0.35})`;
      lineWidth = 2.2;
    } else if (tile.state === 'wildfire') {
      const flicker = 0.5 + 0.5 * Math.sin(this.time * 16 + tile.col * 2);
      fill = `rgba(145, 38, 16, ${0.6 + flicker * 0.24})`;
      stroke = '#ff6b2b';
      lineWidth = 2.4;
    }

    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    // Fragmented crack pattern
    if (tile.state === 'fragmented') {
      ctx.strokeStyle = 'rgba(255, 159, 28, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - rx * 0.45, y - ry * 0.2);
      ctx.lineTo(x - rx * 0.05, y + ry * 0.08);
      ctx.lineTo(x + rx * 0.4, y - ry * 0.25);
      ctx.moveTo(x - rx * 0.05, y + ry * 0.08);
      ctx.lineTo(x + rx * 0.12, y + ry * 0.45);
      ctx.stroke();
    }

    // Wildfire glowing core
    if (tile.state === 'wildfire') {
      const fireGrad = ctx.createRadialGradient(x, y, 2, x, y, rx * 0.85);
      fireGrad.addColorStop(0, 'rgba(255, 220, 90, 0.58)');
      fireGrad.addColorStop(0.55, 'rgba(255, 92, 28, 0.38)');
      fireGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = fireGrad;
      ctx.fill();
    }

    // Bridge tool target ring on damaged tiles
    if (activeTool === 'bridge' && tile.state !== 'healthy') {
      const p = 0.55 + 0.45 * Math.sin(this.time * 7);
      ctx.strokeStyle = `rgba(76, 201, 240, ${p})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      this.traceHexPath(ctx, x, y, rx * 0.86, ry * 0.86);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Hover highlight
    if (isHovered) {
      ctx.strokeStyle = 'rgba(220, 242, 255, 0.5)';
      ctx.lineWidth = 2;
      this.traceHexPath(ctx, x, y, rx * 0.96, ry * 0.96);
      ctx.stroke();
    }

    // Recent bridge glow
    if (tile.highlightPulse > 0) {
      ctx.strokeStyle = `rgba(76, 201, 240, ${tile.highlightPulse})`;
      ctx.lineWidth = 3;
      this.traceHexPath(ctx, x, y, rx, ry);
      ctx.stroke();
    }

    ctx.restore();
  }

  private traceHexPath(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
  ): void {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      const px = cx + Math.cos(angle) * rx;
      const py = cy + Math.sin(angle) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  private drawEdges(
    ctx: CanvasRenderingContext2D,
    sim: SimState,
    m: GridMetrics,
    cascade: CascadeHighlight | null,
  ): void {
    const nodeMap = new Map<string, SpeciesNode>();
    for (const n of sim.nodes) nodeMap.set(n.id, n);

    for (const edge of sim.edges) {
      const from = nodeMap.get(edge.from);
      const to = nodeMap.get(edge.to);
      if (!from || !to) continue;

      const p0 = this.gridToScreen(sim, from.visualX, from.visualY, m);
      const p1 = this.gridToScreen(sim, to.visualX, to.visualY, m);

      const edgeKey = `${edge.from}->${edge.to}`;
      const isHighlighted = cascade ? cascade.highlightedEdges.has(edgeKey) : false;
      const isDirect =
        cascade && (edge.from === cascade.rootId || edge.to === cascade.rootId);
      const dimmed = cascade !== null && !isHighlighted;

      // Quadratic curve control point for organic woven web feel
      const mx = (p0.x + p1.x) * 0.5;
      const my = (p0.y + p1.y) * 0.5;
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const dist = Math.hypot(dx, dy) || 1;
      const curveOffset = Math.min(26, dist * 0.12) * (edge.type === 'keystone_control' ? -1.2 : 1);
      const cx = mx - (dy / dist) * curveOffset;
      const cy = my + (dx / dist) * curveOffset;

      let color = '#4cc9f0';
      if (edge.type === 'invasive_drain') color = '#ff3b6b';
      else if (edge.type === 'mutualism') color = '#ffd166';
      else if (edge.type === 'keystone_control') color = '#c77dff';
      else if (from.trophic === 'producer') color = '#2ee6a6';

      const broken = from.collapsed || to.collapsed;
      const alpha = dimmed ? 0.1 : broken ? 0.22 : isDirect ? 0.92 : isHighlighted ? 0.72 : 0.36;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(cx, cy, p1.x, p1.y);
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = isDirect ? 3.0 : isHighlighted ? 2.2 : 1.55;

      if (edge.type === 'keystone_control' || (isHighlighted && !isDirect)) {
        ctx.setLineDash([6, 5]);
        ctx.lineDashOffset = -this.time * 24;
      } else if (edge.type === 'invasive_drain') {
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = -this.time * 34;
      }

      if (isDirect) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated energy pulse dot traveling along healthy edges
      if (!broken && !dimmed) {
        const speed = edge.type === 'invasive_drain' ? 0.75 : 0.42;
        const t = (this.time * speed + (from.col * 0.19 + to.row * 0.27)) % 1;
        const invT = 1 - t;
        const px = invT * invT * p0.x + 2 * invT * t * cx + t * t * p1.x;
        const py = invT * invT * p0.y + 2 * invT * t * cy + t * t * p1.y;

        ctx.beginPath();
        ctx.arc(px, py, isDirect ? 3.8 : 2.6, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = isDirect ? 1 : 0.78;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private drawNode(
    ctx: CanvasRenderingContext2D,
    sim: SimState,
    node: SpeciesNode,
    m: GridMetrics,
    opts: {
      isFocused: boolean;
      isSelected: boolean;
      activeTool: ToolMode;
      cascade: CascadeHighlight | null;
    },
  ): void {
    const { x, y } = this.gridToScreen(sim, node.visualX, node.visualY, m);
    const baseR = node.isKeystone ? m.nodeRadius * 1.12 : m.nodeRadius;
    const pulse = Math.sin(node.pulsePhase) * (node.health < 40 && !node.collapsed ? 2.2 : 1.1);
    const r = baseR + (opts.isFocused ? 3 : 0) + pulse * 0.5;
    const color = TROPHIC_COLORS[node.trophic];

    const isInCascade =
      opts.cascade &&
      (opts.cascade.rootId === node.id ||
        opts.cascade.directUpstream.has(node.id) ||
        opts.cascade.directDownstream.has(node.id) ||
        opts.cascade.indirectDownstream.has(node.id) ||
        opts.cascade.indirectUpstream.has(node.id));
    const dimmed = opts.cascade !== null && !isInCascade;

    ctx.save();
    ctx.globalAlpha = dimmed ? 0.35 : 1.0;

    // Keystone radiant outer halo
    if (node.isKeystone && !node.collapsed) {
      const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 1.9);
      halo.addColorStop(0, 'rgba(255, 209, 102, 0.32)');
      halo.addColorStop(0.6, 'rgba(199, 125, 255, 0.16)');
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tool target invitation ring
    const validRewild = opts.activeTool === 'rewild' && node.trophic !== 'invasive';
    const validPurge = opts.activeTool === 'purge' && node.trophic === 'invasive';
    if (validRewild || validPurge) {
      const ringAlpha = 0.45 + 0.45 * Math.sin(this.time * 7);
      ctx.strokeStyle = validPurge
        ? `rgba(255, 59, 107, ${ringAlpha})`
        : `rgba(46, 230, 166, ${ringAlpha})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(x, y, r + 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Selection or Cascade role ring
    if (opts.isSelected || opts.isFocused) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(x, y, r + 6, 0, Math.PI * 2);
      ctx.stroke();
    } else if (opts.cascade && opts.cascade.indirectDownstream.has(node.id)) {
      ctx.strokeStyle = 'rgba(255, 159, 28, 0.78)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(x, y, r + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Starving warning pulse
    if (!node.collapsed && node.trophic !== 'invasive' && node.foodSupply < 38) {
      const warnAlpha = 0.35 + 0.55 * Math.abs(Math.sin(this.time * 8));
      ctx.strokeStyle = `rgba(255, 59, 107, ${warnAlpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, r + 7 + Math.sin(this.time * 8) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Shield ring when recently rewilded
    if (node.shieldTimer > 0) {
      ctx.strokeStyle = 'rgba(46, 230, 166, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, r + 4.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Geometric Trophic Shape
    ctx.beginPath();
    this.traceTrophicShape(ctx, node.trophic, x, y, r);
    if (node.collapsed) {
      ctx.fillStyle = 'rgba(15, 22, 38, 0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(155, 176, 209, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.shadowColor = color;
      ctx.shadowBlur = node.isKeystone ? 18 : 12;
      ctx.fillStyle = '#0d172c';
      ctx.fill();

      // Inner vibrant translucent fill scaled by health
      ctx.save();
      ctx.clip();
      const fillH = (r * 2) * (node.health / 100);
      const grad = ctx.createLinearGradient(x, y + r, x, y - r);
      grad.addColorStop(0, `${color}cc`);
      grad.addColorStop(1, `${color}55`);
      ctx.fillStyle = grad;
      ctx.fillRect(x - r - 2, y + r - fillH, r * 2 + 4, fillH + 2);
      ctx.restore();

      ctx.strokeStyle = node.isKeystone ? '#ffd166' : color;
      ctx.lineWidth = node.isKeystone ? 2.6 : 2.1;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Keystone Star emblem inside node
    if (node.isKeystone) {
      ctx.fillStyle = node.collapsed ? 'rgba(255,209,102,0.35)' : '#fff3c4';
      ctx.font = `700 ${Math.round(r * 0.78)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', x, y + 1);
    } else if (node.trophic === 'invasive') {
      ctx.fillStyle = '#ffd1dc';
      ctx.font = `700 ${Math.round(r * 0.72)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', x, y - 1);
    }

    // Circular Health Arc around node
    if (!node.collapsed) {
      const arcR = r + 3.5;
      const startA = -Math.PI * 0.5;
      const endA = startA + Math.PI * 2 * (node.health / 100);
      ctx.beginPath();
      ctx.arc(x, y, arcR, startA, endA);
      ctx.strokeStyle =
        node.trophic === 'invasive'
          ? '#ff3b6b'
          : node.health < 35
            ? '#ff3b6b'
            : node.health < 60
              ? '#ffd166'
              : '#2ee6a6';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Crisp Species Short-Name Label Pill beneath node
    const labelY = y + r + 15;
    ctx.font = `700 ${this.width < 760 ? 10 : 11}px "Chakra Petch", sans-serif`;
    const labelText = node.collapsed ? `${node.shortName} (0%)` : node.shortName;
    const textW = ctx.measureText(labelText).width;
    const padX = 6;
    const pillW = textW + padX * 2;
    const pillH = 16;

    ctx.fillStyle = 'rgba(7, 12, 24, 0.84)';
    ctx.beginPath();
    ctx.roundRect(x - pillW * 0.5, labelY - pillH * 0.5, pillW, pillH, 5);
    ctx.fill();
    ctx.strokeStyle = node.isKeystone ? 'rgba(255, 209, 102, 0.55)' : 'rgba(120, 175, 255, 0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = node.collapsed
      ? '#ff8aa8'
      : node.trophic === 'invasive'
        ? '#ff9eb5'
        : '#edf4ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, x, labelY + 0.5);

    ctx.restore();
  }

  private traceTrophicShape(
    ctx: CanvasRenderingContext2D,
    trophic: TrophicLevel,
    x: number,
    y: number,
    r: number,
  ): void {
    switch (trophic) {
      case 'producer':
        // Hexagon
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 2;
          const px = x + Math.cos(a) * r;
          const py = y + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        break;
      case 'pollinator':
        // Diamond
        ctx.moveTo(x, y - r * 1.12);
        ctx.lineTo(x + r * 1.02, y);
        ctx.lineTo(x, y + r * 1.12);
        ctx.lineTo(x - r * 1.02, y);
        ctx.closePath();
        break;
      case 'herbivore':
        // Circle
        ctx.arc(x, y, r * 0.96, 0, Math.PI * 2);
        break;
      case 'keystone':
        // Crowned Pentagon
        for (let i = 0; i < 5; i++) {
          const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
          const px = x + Math.cos(a) * r * 1.08;
          const py = y + Math.sin(a) * r * 1.08;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        break;
      case 'invasive':
        // Spiky Inverted Triangle
        ctx.moveTo(x - r * 1.05, y - r * 0.78);
        ctx.lineTo(x + r * 1.05, y - r * 0.78);
        ctx.lineTo(x, y + r * 1.15);
        ctx.closePath();
        break;
    }
  }

  private drawMigrationTrail(
    ctx: CanvasRenderingContext2D,
    sim: SimState,
    tr: SimState['migrationTrails'][number],
    m: GridMetrics,
  ): void {
    const p0 = this.gridToScreen(sim, tr.fromCol, tr.fromRow, m);
    const p1 = this.gridToScreen(sim, tr.toCol, tr.toRow, m);
    const alpha = Math.max(0, 1 - tr.progress);

    ctx.save();
    ctx.strokeStyle = tr.color;
    ctx.globalAlpha = alpha * 0.85;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, sim: SimState, m: GridMetrics): void {
    for (const p of sim.particles) {
      const pos = this.gridToScreen(sim, p.x, p.y, m);
      const t = Math.max(0, p.life / p.maxLife);

      ctx.save();
      ctx.globalAlpha = t;
      if (p.kind === 'ring') {
        const radius = m.nodeRadius * (1 + (1 - t) * 1.6);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5 * t;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'text' && p.text) {
        ctx.font = `700 ${p.size}px "Chakra Petch", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#040914';
        ctx.fillText(p.text, pos.x + 1, pos.y + 1);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, pos.x, pos.y);
      } else {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, p.size * t, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
