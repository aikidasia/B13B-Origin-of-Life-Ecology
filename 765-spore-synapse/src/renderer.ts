import type { Direction, HostSpecies, MutationToolId, TileState } from './types';
import { DIR_DELTA, getOpenPorts, type LevelSimulation } from './simulation';

interface AmbientSpore {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: 'violet' | 'emerald';
  phase: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export interface BoardMetrics {
  originX: number;
  originY: number;
  tileSize: number;
  boardW: number;
  boardH: number;
}

export class ForestBoardRenderer {
  private bgImage: HTMLImageElement | null = null;
  private bgLoaded = false;
  private ambientSpores: AmbientSpore[] = [];
  private rainDrops: RainDrop[] = [];
  private time = 0;

  public metrics: BoardMetrics = {
    originX: 0,
    originY: 0,
    tileSize: 64,
    boardW: 384,
    boardH: 320,
  };

  constructor() {
    const img = new Image();
    img.onload = () => {
      this.bgLoaded = true;
    };
    img.src = 'assets/bg_forest_floor.png';
    this.bgImage = img;

    for (let i = 0; i < 42; i++) {
      this.ambientSpores.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.004 - Math.random() * 0.01,
        r: 1.2 + Math.random() * 2.4,
        hue: Math.random() < 0.62 ? 'violet' : 'emerald',
        phase: Math.random() * Math.PI * 2,
      });
    }

    for (let i = 0; i < 110; i++) {
      this.rainDrops.push({
        x: Math.random(),
        y: Math.random(),
        len: 16 + Math.random() * 22,
        speed: 1.4 + Math.random() * 0.9,
        alpha: 0.25 + Math.random() * 0.45,
      });
    }
  }

  public computeMetrics(
    viewW: number,
    viewH: number,
    cols: number,
    rows: number,
    topInset: number,
    bottomInset: number,
  ): BoardMetrics {
    const padX = Math.max(18, viewW * 0.04);
    const availW = Math.max(160, viewW - padX * 2);
    const availH = Math.max(160, viewH - topInset - bottomInset);
    const tileSize = Math.floor(Math.min(availW / cols, availH / rows, 108));
    const boardW = tileSize * cols;
    const boardH = tileSize * rows;
    const originX = Math.floor((viewW - boardW) / 2);
    const originY = Math.floor(topInset + (availH - boardH) / 2);

    this.metrics = { originX, originY, tileSize, boardW, boardH };
    return this.metrics;
  }

  public screenToGrid(clientX: number, clientY: number, cols: number, rows: number): { x: number; y: number } | null {
    const { originX, originY, tileSize } = this.metrics;
    const gx = Math.floor((clientX - originX) / tileSize);
    const gy = Math.floor((clientY - originY) / tileSize);
    if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return null;
    return { x: gx, y: gy };
  }

  public render(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    sim: LevelSimulation,
    dt: number,
    hoverCell: { x: number; y: number } | null,
    cursorCell: { x: number; y: number } | null,
    selectedTool: MutationToolId,
  ): void {
    this.time += dt;

    // 1. Background forest floor
    this.drawBackground(ctx, viewW, viewH, sim.stormActive);

    // 2. Ambient drifting spores
    this.drawAmbientSpores(ctx, viewW, viewH, dt);

    // 3. Board container plate
    const { originX, originY, tileSize, boardW, boardH } = this.metrics;
    ctx.save();
    const pad = 12;
    this.roundRect(ctx, originX - pad, originY - pad, boardW + pad * 2, boardH + pad * 2, 16);
    ctx.fillStyle = 'rgba(4, 15, 11, 0.80)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = sim.stormActive
      ? 'rgba(56, 189, 248, 0.55)'
      : 'rgba(34, 211, 138, 0.34)';
    ctx.stroke();

    // Subtle corner bio-tech accents
    this.drawCornerBrackets(ctx, originX - pad, originY - pad, boardW + pad * 2, boardH + pad * 2, sim.stormActive);
    ctx.restore();

    // 4. Draw grid tiles
    for (let y = 0; y < sim.level.rows; y++) {
      for (let x = 0; x < sim.level.cols; x++) {
        const tile = sim.grid[y][x];
        const px = originX + x * tileSize;
        const py = originY + y * tileSize;
        const isHovered =
          (hoverCell && hoverCell.x === x && hoverCell.y === y) ||
          (cursorCell && cursorCell.x === x && cursorCell.y === y);
        this.drawTile(ctx, tile, px, py, tileSize, sim, Boolean(isHovered), selectedTool);
      }
    }

    // 5. Draw Colony Guard radar sweep overlay
    for (let y = 0; y < sim.level.rows; y++) {
      for (let x = 0; x < sim.level.cols; x++) {
        const tile = sim.grid[y][x];
        if (tile.kind === 'guard') {
          this.drawGuardRadar(ctx, originX + x * tileSize, originY + y * tileSize, tileSize, tile);
        }
      }
    }

    // 6. Draw traveling bioluminescent spore packets
    this.drawSporePackets(ctx, sim);

    // 7. Rainstorm weather layer
    if (sim.stormActive) {
      this.drawRainstorm(ctx, viewW, viewH, dt);
    }
  }

  private drawBackground(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    stormActive: boolean,
  ): void {
    ctx.fillStyle = '#05120d';
    ctx.fillRect(0, 0, w, h);

    if (this.bgLoaded && this.bgImage) {
      const iw = this.bgImage.naturalWidth || 1;
      const ih = this.bgImage.naturalHeight || 1;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.save();
      ctx.globalAlpha = 0.52;
      ctx.drawImage(this.bgImage, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.restore();
    }

    // Deep forest-floor atmospheric vignette
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.15, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    if (stormActive) {
      grad.addColorStop(0, 'rgba(6, 26, 34, 0.35)');
      grad.addColorStop(1, 'rgba(2, 10, 18, 0.85)');
    } else {
      grad.addColorStop(0, 'rgba(6, 24, 18, 0.28)');
      grad.addColorStop(1, 'rgba(3, 10, 8, 0.82)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  private drawAmbientSpores(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number): void {
    ctx.save();
    for (const s of this.ambientSpores) {
      s.x = (s.x + s.vx * dt + 1) % 1;
      s.y = (s.y + s.vy * dt + 1) % 1;
      const pulse = 0.35 + 0.45 * Math.sin(this.time * 1.8 + s.phase);
      ctx.fillStyle =
        s.hue === 'violet'
          ? `rgba(217, 70, 239, ${pulse * 0.55})`
          : `rgba(46, 229, 157, ${pulse * 0.45})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawCornerBrackets(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    storm: boolean,
  ): void {
    const len = 18;
    ctx.strokeStyle = storm ? '#38bdf8' : '#e879f9';
    ctx.lineWidth = 2.5;
    const corners = [
      [x, y, 1, 1],
      [x + w, y, -1, 1],
      [x, y + h, 1, -1],
      [x + w, y + h, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * len);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * len, cy);
      ctx.stroke();
    }
  }

  private drawTile(
    ctx: CanvasRenderingContext2D,
    tile: TileState,
    px: number,
    py: number,
    size: number,
    sim: LevelSimulation,
    isHovered: boolean,
    selectedTool: MutationToolId,
  ): void {
    const inset = 3;
    const tx = px + inset;
    const ty = py + inset;
    const ts = size - inset * 2;
    const cx = px + size / 2;
    const cy = py + size / 2;

    // Base cell plate
    ctx.save();
    this.roundRect(ctx, tx, ty, ts, ts, 9);

    if (tile.kind === 'empty') {
      ctx.fillStyle = 'rgba(8, 24, 18, 0.32)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(26, 74, 56, 0.20)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (tile.kind === 'gap') {
      this.drawGapTile(ctx, tile, tx, ty, ts, cx, cy, isHovered, selectedTool);
      ctx.restore();
      return;
    }

    // Tile background fill
    if (tile.foliage) {
      ctx.fillStyle = 'rgba(10, 48, 33, 0.85)';
    } else if (tile.kind === 'guard') {
      ctx.fillStyle = 'rgba(42, 16, 16, 0.82)';
    } else if (tile.kind === 'source' || tile.kind === 'target') {
      ctx.fillStyle = 'rgba(24, 12, 38, 0.88)';
    } else if (tile.kind === 'host' || tile.kind === 'backup_host') {
      ctx.fillStyle = 'rgba(15, 32, 28, 0.88)';
    } else {
      ctx.fillStyle = 'rgba(10, 29, 22, 0.78)';
    }
    ctx.fill();

    // Danger highlight if exposed to Colony Guard
    const guardExposed = sim.isTileExposedToGuard(tile);
    if (guardExposed) {
      const pulse = 0.45 + 0.35 * Math.sin(this.time * 4.5);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.14 * pulse})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(245, 158, 11, ${0.55 + 0.35 * pulse})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (tile.foliage) {
      ctx.strokeStyle = 'rgba(46, 229, 157, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      ctx.strokeStyle = tile.connected
        ? 'rgba(217, 70, 239, 0.45)'
        : 'rgba(34, 120, 88, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Dense Foliage fern artwork underneath pipes
    if (tile.foliage) {
      this.drawFoliageMotif(ctx, tx, ty, ts);
    }

    // Hover / selection affordance
    if (isHovered) {
      const canUse = this.canInteractWithTile(tile, selectedTool);
      ctx.strokeStyle = canUse ? '#f0abfc' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = canUse ? 2.4 : 1.5;
      this.roundRect(ctx, tx + 1, ty + 1, ts - 2, ts - 2, 8);
      ctx.stroke();
    }

    // Draw pipe / neural conduit
    if (tile.kind === 'pipe' || tile.kind === 'source' || tile.kind === 'host' || tile.kind === 'backup_host' || tile.kind === 'target') {
      this.drawConduit(ctx, tile, cx, cy, size);
    }

    // Draw mutation shield overlays
    if (tile.stealth) {
      this.drawStealthOverlay(ctx, cx, cy, ts);
    }
    if (tile.stormProof) {
      this.drawStormShieldOverlay(ctx, cx, cy, ts);
    }

    // Draw Host / Guard / Source / Target vector icons
    if (tile.kind === 'guard') {
      this.drawColonyGuardIcon(ctx, cx, cy, ts, tile.alertFlash);
    } else if (tile.species) {
      this.drawSpeciesIcon(ctx, tile.species, cx, cy, ts, tile);
    }

    // Guard / Storm failure flashes
    if (tile.alertFlash > 0) {
      this.roundRect(ctx, tx, ty, ts, ts, 9);
      ctx.fillStyle = `rgba(239, 68, 68, ${tile.alertFlash * 0.55})`;
      ctx.fill();
    }
    if (tile.washFlash > 0) {
      this.roundRect(ctx, tx, ty, ts, ts, 9);
      ctx.fillStyle = `rgba(56, 189, 248, ${tile.washFlash * 0.55})`;
      ctx.fill();
    }

    // Small status badges (Foliage / Guard / Delay)
    if (tile.foliage && tile.kind === 'pipe') {
      this.drawTinyBadge(ctx, tx + ts - 12, ty + 11, 'F', '#10b981', '#022c22');
    }
    if (tile.kind === 'backup_host' && tile.delaySeconds) {
      this.drawPillTag(ctx, cx, ty + ts - 9, `+${tile.delaySeconds.toFixed(1)}s`, '#f59e0b', '#1c1002');
    } else if (tile.hostLabel && (tile.kind === 'source' || tile.kind === 'host' || tile.kind === 'target')) {
      const shortLabel = tile.hostLabel.replace(' Host', '').replace('Source', 'Src');
      const bg = tile.visited ? '#a855f7' : 'rgba(4, 18, 13, 0.88)';
      const fg = tile.visited ? '#ffffff' : '#a7f3d0';
      this.drawPillTag(ctx, cx, ty + ts - 9, shortLabel, bg, fg);
    }

    ctx.restore();
  }

  private canInteractWithTile(tile: TileState, tool: MutationToolId): boolean {
    if (tool === 'rotate') return tile.rotatable;
    if (tool === 'canopy_bridge') return tile.kind === 'gap';
    if (tool === 'stealth_toxin' || tool === 'storm_mycelium') {
      return tile.kind === 'pipe' && !tile.foliage;
    }
    return false;
  }

  private drawGapTile(
    ctx: CanvasRenderingContext2D,
    tile: TileState,
    tx: number,
    ty: number,
    ts: number,
    cx: number,
    cy: number,
    isHovered: boolean,
    selectedTool: MutationToolId,
  ): void {
    // Deep forest stream/chasm
    ctx.fillStyle = 'rgba(4, 18, 28, 0.92)';
    ctx.fill();
    ctx.strokeStyle =
      isHovered && selectedTool === 'canopy_bridge'
        ? '#34d399'
        : 'rgba(56, 189, 248, 0.32)';
    ctx.lineWidth = isHovered && selectedTool === 'canopy_bridge' ? 2.4 : 1.2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Water ripples
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1.2;
    const offset = (this.time * 12) % 14;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(tx + 10, cy + i * 12 + (offset - 7) * 0.2);
      ctx.quadraticCurveTo(cx, cy + i * 12 - 4, tx + ts - 10, cy + i * 12 + (offset - 7) * 0.2);
      ctx.stroke();
    }

    if (tile.bridged) {
      // Woven glowing emerald Canopy Bridge!
      this.roundRect(ctx, tx + 4, ty + 4, ts - 8, ts - 8, 7);
      ctx.fillStyle = 'rgba(12, 62, 42, 0.92)';
      ctx.fill();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.stroke();

      this.drawFoliageMotif(ctx, tx + 3, ty + 3, ts - 6);
      this.drawConduit(ctx, tile, cx, cy, ts + 6);
      this.drawTinyBadge(ctx, tx + ts - 12, ty + 11, 'B', '#34d399', '#022c22');
    } else {
      ctx.fillStyle = 'rgba(125, 211, 252, 0.65)';
      ctx.font = `700 ${Math.max(9, Math.floor(ts * 0.16))}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GAP', cx, cy);
    }
  }

  private drawFoliageMotif(ctx: CanvasRenderingContext2D, tx: number, ty: number, ts: number): void {
    ctx.save();
    ctx.fillStyle = 'rgba(22, 193, 114, 0.24)';
    const r = ts * 0.22;
    const corners = [
      [tx + 8, ty + 8, 0.5],
      [tx + ts - 8, ty + 8, 2.3],
      [tx + 8, ty + ts - 8, -0.5],
      [tx + ts - 8, ty + ts - 8, -2.3],
    ];
    for (const [lx, ly, ang] of corners) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(r * 0.45, 0, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawConduit(
    ctx: CanvasRenderingContext2D,
    tile: TileState,
    cx: number,
    cy: number,
    size: number,
  ): void {
    const half = size / 2;
    const active = tile.connected;
    const outerW = Math.max(8, size * 0.22);
    const innerW = Math.max(3.5, size * 0.085);

    ctx.save();
    ctx.translate(cx, cy);

    // For rotatable pipes, use smooth visualRotation with base shape!
    const drawPorts = (ports: Direction[]) => {
      // Outer organic mycelial sheath
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = active ? 'rgba(168, 85, 247, 0.48)' : 'rgba(20, 66, 52, 0.85)';
      ctx.lineWidth = outerW;
      if (active) {
        ctx.shadowColor = '#d946ef';
        ctx.shadowBlur = 12;
      }
      this.strokePortGeometry(ctx, ports, half);

      // Inner neon-violet / moss core
      ctx.shadowBlur = active ? 6 : 0;
      ctx.strokeStyle = active ? '#f0abfc' : '#2d7a60';
      ctx.lineWidth = innerW;
      this.strokePortGeometry(ctx, ports, half);

      // Animated bioluminescent flow dashes when connected
      if (active) {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = Math.max(1.8, innerW * 0.45);
        ctx.setLineDash([4, 10]);
        ctx.lineDashOffset = -this.time * 28;
        this.strokePortGeometry(ctx, ports, half);
        ctx.setLineDash([]);
      }
    };

    if (tile.kind === 'pipe') {
      ctx.rotate(tile.visualRotation);
      const baseMap: Record<string, Direction[]> = {
        straight: [1, 3],
        corner: [1, 2],
        tee: [1, 2, 3],
        cross: [0, 1, 2, 3],
      };
      const basePorts = baseMap[tile.shape] ?? [];
      drawPorts(basePorts);
    } else {
      drawPorts(getOpenPorts(tile));
    }

    ctx.restore();
  }

  private strokePortGeometry(ctx: CanvasRenderingContext2D, ports: Direction[], half: number): void {
    if (ports.length === 0) return;

    // Smooth curved corner if exactly 2 perpendicular ports
    if (ports.length === 2 && (ports[0] + 2) % 4 !== ports[1]) {
      const p0 = DIR_DELTA[ports[0]];
      const p1 = DIR_DELTA[ports[1]];
      ctx.beginPath();
      ctx.moveTo(p0.dx * half, p0.dy * half);
      ctx.quadraticCurveTo(0, 0, p1.dx * half, p1.dy * half);
      ctx.stroke();
      return;
    }

    ctx.beginPath();
    for (const d of ports) {
      const { dx, dy } = DIR_DELTA[d];
      ctx.moveTo(0, 0);
      ctx.lineTo(dx * half, dy * half);
    }
    ctx.stroke();
  }

  private drawStealthOverlay(ctx: CanvasRenderingContext2D, cx: number, cy: number, ts: number): void {
    ctx.save();
    const r = ts * 0.36;
    ctx.strokeStyle = '#c084fc';
    ctx.fillStyle = 'rgba(168, 85, 247, 0.16)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const hx = cx + Math.cos(a) * r;
      const hy = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    this.drawTinyBadge(ctx, cx - ts * 0.34, cy - ts * 0.34, 'S', '#c084fc', '#1e0633');
    ctx.restore();
  }

  private drawStormShieldOverlay(ctx: CanvasRenderingContext2D, cx: number, cy: number, ts: number): void {
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, ts * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    this.drawTinyBadge(ctx, cx + ts * 0.34, cy + ts * 0.34, 'R', '#38bdf8', '#041d2e');
    ctx.restore();
  }

  private drawColonyGuardIcon(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    ts: number,
    alertFlash: number,
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    const s = ts * 0.28;
    const color = alertFlash > 0.1 ? '#ff6b6b' : '#f59e0b';

    // Pulsing warning ring
    ctx.strokeStyle = `rgba(245, 158, 11, ${0.4 + 0.3 * Math.sin(this.time * 5)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, ts * 0.39, 0, Math.PI * 2);
    ctx.stroke();

    // Soldier Ant silhouette
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;

    // Legs
    for (const side of [-1, 1]) {
      for (const offset of [-0.45, 0, 0.45]) {
        ctx.beginPath();
        ctx.moveTo(0, offset * s);
        ctx.lineTo(side * s * 0.9, (offset - 0.18) * s);
        ctx.stroke();
      }
    }

    // Abdomen, thorax, armored head
    ctx.beginPath();
    ctx.ellipse(0, s * 0.58, s * 0.38, s * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.26, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -s * 0.55, s * 0.34, 0, Math.PI * 2);
    ctx.fill();

    // Sharp mandibles
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, -s * 0.8);
    ctx.quadraticCurveTo(-s * 0.32, -s * 1.15, -s * 0.05, -s * 1.15);
    ctx.moveTo(s * 0.16, -s * 0.8);
    ctx.quadraticCurveTo(s * 0.32, -s * 1.15, s * 0.05, -s * 1.15);
    ctx.stroke();

    this.drawPillTag(ctx, 0, ts * 0.38, 'GUARD', '#991b1b', '#fef3c7');
    ctx.restore();
  }

  private drawGuardRadar(
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    size: number,
    tile: TileState,
  ): void {
    const cx = px + size / 2;
    const cy = py + size / 2;
    ctx.save();
    ctx.translate(cx, cy);
    const angle = this.time * 1.6 + tile.x * 1.3;
    ctx.fillStyle = 'rgba(245, 158, 11, 0.10)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, size * 1.05, angle, angle + 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawSpeciesIcon(
    ctx: CanvasRenderingContext2D,
    species: HostSpecies,
    cx: number,
    cy: number,
    ts: number,
    tile: TileState,
  ): void {
    ctx.save();
    ctx.translate(cx, cy - ts * 0.05);
    const s = ts * 0.28;
    const hijacked = tile.visited;

    // Bioluminescent node medallion
    ctx.beginPath();
    ctx.arc(0, 0, ts * 0.33, 0, Math.PI * 2);
    ctx.fillStyle = hijacked ? 'rgba(192, 38, 211, 0.36)' : 'rgba(6, 28, 22, 0.90)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle =
      species === 'larva_backup'
        ? '#fbbf24'
        : hijacked
          ? '#f0abfc'
          : species === 'spore_source' || species === 'canopy_leaf' || species === 'feline'
            ? '#e879f9'
            : '#34d399';
    if (hijacked || species === 'spore_source' || species === 'target' as never) {
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 10;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    if (species === 'spore_source') {
      // Pulsing Cordyceps fruiting body
      const pulse = 1 + 0.12 * Math.sin(this.time * 4);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6 + this.time * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5);
        ctx.lineTo(Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95);
        ctx.stroke();
      }
    } else if (species === 'ant') {
      // Carpenter Ant Host
      ctx.fillStyle = hijacked ? '#f0abfc' : '#34d399';
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 1.5;
      for (const side of [-1, 1]) {
        for (const off of [-0.35, 0.05, 0.45]) {
          ctx.beginPath();
          ctx.moveTo(0, off * s);
          ctx.lineTo(side * s * 0.78, (off - 0.12) * s);
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.ellipse(0, s * 0.45, s * 0.3, s * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.05, s * 0.2, s * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -s * 0.48, s * 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (species === 'rodent') {
      // Stylized Rodent silhouette
      ctx.fillStyle = hijacked ? '#f0abfc' : '#6ee7b7';
      ctx.beginPath();
      ctx.ellipse(0, s * 0.15, s * 0.45, s * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      // Round ears
      ctx.beginPath();
      ctx.arc(-s * 0.36, -s * 0.42, s * 0.22, 0, Math.PI * 2);
      ctx.arc(s * 0.36, -s * 0.42, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      // Tail
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.72);
      ctx.quadraticCurveTo(s * 0.45, s * 1.0, s * 0.18, s * 1.12);
      ctx.stroke();
    } else if (species === 'wasp') {
      // Emerald Jewel Wasp with swept wings
      ctx.fillStyle = hijacked ? 'rgba(240, 171, 252, 0.45)' : 'rgba(110, 231, 183, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.48, -s * 0.08, s * 0.52, s * 0.22, -0.45, 0, Math.PI * 2);
      ctx.ellipse(s * 0.48, -s * 0.08, s * 0.52, s * 0.22, 0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hijacked ? '#e879f9' : '#10b981';
      ctx.beginPath();
      ctx.ellipse(0, s * 0.45, s * 0.22, s * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -s * 0.25, s * 0.26, 0, Math.PI * 2);
      ctx.fill();
    } else if (species === 'larva_backup') {
      // Amber Backup Host Cocoon
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.44, s * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.5;
      for (const yOff of [-0.28, 0, 0.28]) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.34, yOff * s);
        ctx.lineTo(s * 0.34, yOff * s);
        ctx.stroke();
      }
    } else if (species === 'canopy_leaf') {
      // Canopy Leaf Dispersal Target
      ctx.fillStyle = hijacked ? '#f0abfc' : '#2ee59d';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.quadraticCurveTo(s * 0.85, -s * 0.1, 0, s * 0.82);
      ctx.quadraticCurveTo(-s * 0.85, -s * 0.1, 0, -s * 0.85);
      ctx.fill();
      ctx.strokeStyle = '#064e3b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.65);
      ctx.lineTo(0, s * 0.72);
      ctx.stroke();
    } else if (species === 'feline') {
      // Stylized Feline Apex Host
      ctx.fillStyle = hijacked ? '#f0abfc' : '#c084fc';
      ctx.beginPath();
      ctx.arc(0, s * 0.12, s * 0.56, 0, Math.PI * 2);
      ctx.fill();
      // Pointed cat ears
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, -s * 0.15);
      ctx.lineTo(-s * 0.58, -s * 0.82);
      ctx.lineTo(-s * 0.12, -s * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.5, -s * 0.15);
      ctx.lineTo(s * 0.58, -s * 0.82);
      ctx.lineTo(s * 0.12, -s * 0.42);
      ctx.closePath();
      ctx.fill();
      // Glowing emerald eyes
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, s * 0.05, s * 0.11, s * 0.07, 0.2, 0, Math.PI * 2);
      ctx.ellipse(s * 0.22, s * 0.05, s * 0.11, s * 0.07, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawSporePackets(ctx: CanvasRenderingContext2D, sim: LevelSimulation): void {
    const { originX, originY, tileSize } = this.metrics;
    ctx.save();

    for (const pkt of sim.packets) {
      // Trail
      for (const pt of pkt.trail) {
        if (pt.alpha <= 0.02) continue;
        const sx = originX + (pt.x + 0.5) * tileSize;
        const sy = originY + (pt.y + 0.5) * tileSize;
        ctx.fillStyle = `rgba(232, 121, 249, ${pt.alpha * 0.45})`;
        ctx.beginPath();
        ctx.arc(sx, sy, tileSize * 0.09 * pt.alpha, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!pkt.alive) continue;
      const sx = originX + (pkt.x + 0.5) * tileSize;
      const sy = originY + (pkt.y + 0.5) * tileSize;

      // Outer bioluminescent halo
      const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, tileSize * 0.28);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, '#f0abfc');
      grad.addColorStop(0.7, 'rgba(192, 38, 211, 0.65)');
      grad.addColorStop(1, 'rgba(192, 38, 211, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, tileSize * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Backup delay progress ring if waiting
      if (pkt.delayRemaining > 0) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(sx, sy, tileSize * 0.24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (pkt.delayRemaining / 2.5));
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  private drawRainstorm(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number): void {
    ctx.save();
    ctx.fillStyle = 'rgba(14, 116, 144, 0.14)';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
    ctx.lineWidth = 1.4;
    for (const r of this.rainDrops) {
      r.x -= r.speed * dt * 0.24;
      r.y += r.speed * dt * 1.1;
      if (r.y > 1.05) {
        r.y = -0.05;
        r.x = Math.random() * 1.2;
      }
      if (r.x < -0.05) {
        r.x = 1.05;
      }
      const rx = r.x * w;
      const ry = r.y * h;
      ctx.globalAlpha = r.alpha;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - r.len * 0.28, ry + r.len);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawTinyBadge(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    bg: string,
    fg: string,
  ): void {
    ctx.save();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  private drawPillTag(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    text: string,
    bg: string,
    fg: string,
  ): void {
    ctx.save();
    const fontSize = this.metrics.tileSize < 56 ? 8 : 10;
    ctx.font = `700 ${fontSize}px "Chakra Petch", sans-serif`;
    const w = Math.min(this.metrics.tileSize - 6, Math.max(26, ctx.measureText(text).width + 8));
    const h = fontSize + 4;
    this.roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 4);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5, w - 4);
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
