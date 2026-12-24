import { CHANNEL_ORDER, CHANNELS } from './data';
import type { ChannelId, SimState } from './types';

interface FlowParticle {
  channel: ChannelId;
  t: number; // 0..1 along conduit
  speed: number;
  size: number;
  siphon?: boolean; // amber -> emerald redirected stress energy!
}

export interface NodeHitbox {
  id: ChannelId;
  x: number;
  y: number;
  r: number;
}

export class InfographicRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private time = 0;
  private particles: FlowParticle[] = [];
  private hitboxes: NodeHitbox[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    // Seed animated metabolic flow particles
    for (const ch of CHANNEL_ORDER) {
      for (let i = 0; i < 14; i++) {
        this.particles.push({
          channel: ch,
          t: Math.random(),
          speed: 0.22 + Math.random() * 0.22,
          size: 2.4 + Math.random() * 2.2,
        });
      }
    }
    // Siphon particles showing Movement redirecting Stress -> Repair
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        channel: 'repair',
        t: Math.random(),
        speed: 0.35 + Math.random() * 0.18,
        size: 3.0,
        siphon: true,
      });
    }
  }

  public resize(cssWidth: number, cssHeight: number): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, cssWidth);
    this.height = Math.max(240, cssHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  public hitTestNode(clientX: number, clientY: number): ChannelId | null {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    for (const hb of this.hitboxes) {
      const dx = x - hb.x;
      const dy = y - hb.y;
      if (dx * dx + dy * dy <= hb.r * hb.r) {
        return hb.id;
      }
    }
    return null;
  }

  public render(state: SimState, dt: number): void {
    this.time += dt;
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackdrop(ctx, state);

    // Compute layout stage (leave right side clear for control dock on wide viewports)
    const isNarrow = this.width < 760;
    const isShortLandscape = !isNarrow && this.height < 460;
    const dockWidth = isNarrow
      ? 0
      : isShortLandscape
      ? Math.min(312, this.width * 0.38)
      : Math.min(350, this.width * 0.31);
    const stageLeft = 16;
    const stageRight = this.width - dockWidth - 16;
    const stageTop = isShortLandscape ? 48 : isNarrow ? 64 : 74;
    const stageBottom = isNarrow ? this.height * 0.56 : this.height - (isShortLandscape ? 14 : 20);

    const stageW = Math.max(240, stageRight - stageLeft);
    const stageH = Math.max(180, stageBottom - stageTop);
    const cx = stageLeft + stageW * 0.5;
    const cy = stageTop + stageH * (isShortLandscape ? 0.44 : 0.43);

    const minDim = Math.min(stageW, stageH);
    const ringRadius = Math.max(42, Math.min(118, minDim * (isShortLandscape ? 0.22 : 0.24)));
    const ringThickness = Math.max(13, ringRadius * 0.25);

    // 4 node positions arranged around the ring chart
    const spreadX = Math.min(stageW * 0.36, ringRadius * 2.35);
    const spreadY = Math.min(stageH * (isShortLandscape ? 0.29 : 0.32), ringRadius * 1.38);

    const nodePos: Record<ChannelId, { x: number; y: number }> = {
      basal: { x: cx - spreadX, y: cy - spreadY * 0.72 },
      movement: { x: cx + spreadX, y: cy - spreadY * 0.72 },
      stress: { x: cx - spreadX, y: cy + spreadY * 0.52 },
      repair: { x: cx + spreadX, y: cy + spreadY * 0.52 },
    };

    // Draw animated metabolic conduits & flowing energy particles
    this.drawConduitsAndParticles(ctx, state, cx, cy, ringRadius, nodePos, dt);

    // Draw central vibrant ring chart
    this.drawRingChart(ctx, state, cx, cy, ringRadius, ringThickness);

    // Draw 4 interactive channel nodes
    this.drawChannelNodes(ctx, state, nodePos, Math.max(22, Math.min(40, ringRadius * 0.36)));

    // Draw Balance Scale Fulcrum underneath the ring chart
    const fulcrumY = Math.min(
      stageBottom - (isShortLandscape ? 18 : 26),
      cy + ringRadius + Math.max(38, stageH * 0.16)
    );
    const beamHalfW = Math.min(stageW * 0.32, ringRadius * 1.9);
    this.drawBalanceFulcrum(ctx, state, cx, fulcrumY, beamHalfW);

    // Draw Warning Siren glowing red/amber alarm overlay when unbalanced
    if (state.warningIntensity > 0.02) {
      this.drawWarningSiren(ctx, state);
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, state: SimState): void {
    // Deep scientific slate-navy radial gradient
    const bg = ctx.createRadialGradient(
      this.width * 0.36,
      this.height * 0.42,
      40,
      this.width * 0.4,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.85
    );
    bg.addColorStop(0, '#132238');
    bg.addColorStop(0.55, '#0B1526');
    bg.addColorStop(1, '#060C18');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.width, this.height);

    // Crisp subtle infographic coordinate grid
    const grid = 44;
    ctx.strokeStyle = 'rgba(100, 180, 255, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = (this.width % grid) * 0.5; x < this.width; x += grid) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = (this.height % grid) * 0.5; y < this.height; y += grid) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // Subtle concentric radar rings behind centerpiece
    const isNarrow = this.width < 760;
    const dockWidth = isNarrow ? 0 : Math.min(350, this.width * 0.31);
    const cx = (this.width - dockWidth) * 0.5;
    const cy = (isNarrow ? this.height * 0.56 : this.height) * 0.45;
    ctx.strokeStyle =
      state.warningActive
        ? 'rgba(255, 77, 109, 0.08)'
        : 'rgba(0, 229, 255, 0.055)';
    for (let r = 130; r <= 310; r += 60) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private drawConduitsAndParticles(
    ctx: CanvasRenderingContext2D,
    state: SimState,
    cx: number,
    cy: number,
    ringR: number,
    nodePos: Record<ChannelId, { x: number; y: number }>,
    dt: number
  ): void {
    // 1. Draw the 4 curved glass conduits from central ring to each node
    for (const id of CHANNEL_ORDER) {
      const meta = CHANNELS[id];
      const pos = nodePos[id];
      const share = state.channels[id] / state.budgetCap;
      const angle = Math.atan2(pos.y - cy, pos.x - cx);
      const sx = cx + Math.cos(angle) * (ringR + 6);
      const sy = cy + Math.sin(angle) * (ringR + 6);
      const midX = (sx + pos.x) * 0.5;
      const midY = sy;

      // Outer conduit tube
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(midX, midY, pos.x, pos.y);
      ctx.strokeStyle = 'rgba(180, 220, 255, 0.09)';
      ctx.lineWidth = 6 + share * 12;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Inner luminous channel
      ctx.strokeStyle = meta.color;
      ctx.globalAlpha = 0.25 + share * 0.55;
      ctx.lineWidth = 2 + share * 6;
      ctx.stroke();
      ctx.restore();
    }

    // 2. If Movement is actively suppressing Stress (>= 360 kcal), draw the glowing Stress -> Repair redirect arc!
    const siphonStrength = Math.max(0, Math.min(1, (state.channels.movement - 320) / 380));
    if (siphonStrength > 0.05) {
      const pStress = nodePos.stress;
      const pRepair = nodePos.repair;
      const ctrlX = cx;
      const ctrlY = Math.max(pStress.y, pRepair.y) + 28;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pStress.x, pStress.y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, pRepair.x, pRepair.y);
      ctx.setLineDash([6, 8]);
      ctx.lineDashOffset = -this.time * 36;
      ctx.strokeStyle = `rgba(0, 230, 118, ${0.18 + siphonStrength * 0.42})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Update & draw animated energy particles along conduits
    for (const p of this.particles) {
      if (p.siphon) {
        if (siphonStrength <= 0.05) continue;
        p.t = (p.t + dt * p.speed * (0.6 + siphonStrength * 1.1)) % 1;
        const p0 = nodePos.stress;
        const p2 = nodePos.repair;
        const p1 = { x: cx, y: Math.max(p0.y, p2.y) + 28 };
        const inv = 1 - p.t;
        const px = inv * inv * p0.x + 2 * inv * p.t * p1.x + p.t * p.t * p2.x;
        const py = inv * inv * p0.y + 2 * inv * p.t * p1.y + p.t * p.t * p2.y;

        ctx.save();
        ctx.fillStyle = p.t < 0.45 ? '#FFB300' : '#00E676';
        ctx.shadowColor = '#00E676';
        ctx.shadowBlur = 10;
        ctx.globalAlpha = siphonStrength * 0.9;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      const share = state.channels[p.channel] / state.budgetCap;
      p.t = (p.t + dt * p.speed * (0.45 + share * 2.4)) % 1;

      const pos = nodePos[p.channel];
      const angle = Math.atan2(pos.y - cy, pos.x - cx);
      const sx = cx + Math.cos(angle) * (ringR + 6);
      const sy = cy + Math.sin(angle) * (ringR + 6);
      const mx = (sx + pos.x) * 0.5;
      const my = sy;

      const inv = 1 - p.t;
      const px = inv * inv * sx + 2 * inv * p.t * mx + p.t * p.t * pos.x;
      const py = inv * inv * sy + 2 * inv * p.t * my + p.t * p.t * pos.y;

      const meta = CHANNELS[p.channel];
      ctx.save();
      ctx.fillStyle = meta.color;
      ctx.shadowColor = meta.color;
      ctx.shadowBlur = 9;
      ctx.globalAlpha = 0.4 + share * 0.6;
      ctx.beginPath();
      ctx.arc(px, py, p.size * (0.75 + share * 0.8), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawRingChart(
    ctx: CanvasRenderingContext2D,
    state: SimState,
    cx: number,
    cy: number,
    r: number,
    thickness: number
  ): void {
    // Soft dark backing disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + thickness * 0.65, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(7, 15, 29, 0.86)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 195, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner track ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = thickness;
    ctx.stroke();

    // 4 vibrant segments
    const total = Math.max(1, state.budgetCap);
    let startAngle = -Math.PI * 0.5;
    const gap = 0.035;

    for (const id of CHANNEL_ORDER) {
      const val = state.channels[id];
      const frac = val / total;
      const sweep = Math.max(0.02, frac * Math.PI * 2 - gap);
      const endAngle = startAngle + sweep;
      const meta = CHANNELS[id];

      const isSelected = state.selectedChannel === id && state.screen === 'playing';
      const isDanger =
        (id === 'stress' && val > 420) ||
        (id === 'basal' && val < 980) ||
        (id === 'repair' && val < 240);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + (isSelected ? 3 : 0), startAngle, endAngle);
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = isSelected ? thickness + 4 : thickness;
      ctx.lineCap = 'butt';
      ctx.shadowColor = meta.color;
      ctx.shadowBlur = isDanger
        ? 18 + Math.sin(this.time * 10) * 8
        : isSelected
        ? 18
        : 10;
      ctx.stroke();
      ctx.restore();

      startAngle = endAngle + gap;
    }

    // Outer thin day-progress arc
    const dayProg = Math.max(0, Math.min(1, state.dayTime / state.dayDuration));
    ctx.beginPath();
    ctx.arc(cx, cy, r + thickness * 0.65, -Math.PI * 0.5, -Math.PI * 0.5 + dayProg * Math.PI * 2);
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Center telemetry readout
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const titleSize = Math.max(18, Math.round(r * 0.34));
    const subSize = Math.max(10, Math.round(r * 0.14));

    ctx.fillStyle = '#F0F7FF';
    ctx.font = `700 ${titleSize}px "ChakraPetch", sans-serif`;
    ctx.fillText(`${Math.round(state.totalBurn)}`, cx, cy - subSize * 0.65);

    ctx.fillStyle = '#8FB3D9';
    ctx.font = `700 ${subSize}px "ChakraPetch", sans-serif`;
    ctx.fillText('KCAL / DAY CAP', cx, cy + subSize * 0.95);

    // Profile badge inside ring bottom
    ctx.fillStyle = state.warningActive ? '#FF6B81' : '#00E676';
    ctx.font = `700 ${Math.max(10, subSize - 1)}px "ChakraPetch", sans-serif`;
    ctx.fillText(state.profileLabel.toUpperCase(), cx, cy + subSize * 2.25);

    ctx.restore();
  }

  private drawChannelNodes(
    ctx: CanvasRenderingContext2D,
    state: SimState,
    nodePos: Record<ChannelId, { x: number; y: number }>,
    nodeR: number
  ): void {
    this.hitboxes = [];

    for (const id of CHANNEL_ORDER) {
      const meta = CHANNELS[id];
      const pos = nodePos[id];
      const val = Math.round(state.channels[id]);
      const pct = Math.round((val / state.budgetCap) * 100);
      const isSelected = state.selectedChannel === id && state.screen === 'playing';
      const isWarn =
        (id === 'stress' && val > 420) ||
        (id === 'basal' && val < 980) ||
        (id === 'repair' && val < 240);

      this.hitboxes.push({ id, x: pos.x, y: pos.y, r: nodeR + 10 });

      ctx.save();
      // Pulsing halo if danger or selected
      if (isWarn || isSelected) {
        const pulse = 1 + Math.sin(this.time * (isWarn ? 9 : 4)) * 0.08;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, (nodeR + 7) * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = isWarn ? '#FF4D6D' : meta.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Node plate
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, nodeR, 0, Math.PI * 2);
      ctx.fillStyle = '#0D1C32';
      ctx.fill();
      ctx.strokeStyle = meta.color;
      ctx.lineWidth = isSelected ? 3.5 : 2.5;
      ctx.shadowColor = meta.color;
      ctx.shadowBlur = isSelected ? 16 : 8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Value & percentage
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.max(12, Math.round(nodeR * 0.44))}px "ChakraPetch", sans-serif`;
      ctx.fillText(`${val}`, pos.x, pos.y - 4);

      ctx.fillStyle = meta.color;
      ctx.font = `700 ${Math.max(10, Math.round(nodeR * 0.3))}px "ChakraPetch", sans-serif`;
      ctx.fillText(`${pct}%`, pos.x, pos.y + nodeR * 0.38);

      // Node label pill below/above
      const labelY = id === 'basal' || id === 'movement' ? pos.y - nodeR - 14 : pos.y + nodeR + 15;
      ctx.fillStyle = 'rgba(8, 17, 32, 0.85)';
      const labelText = meta.shortName.toUpperCase();
      ctx.font = `700 12px "ChakraPetch", sans-serif`;
      const tw = ctx.measureText(labelText).width + 14;
      ctx.beginPath();
      ctx.roundRect(pos.x - tw * 0.5, labelY - 9, tw, 18, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#E6F1FF';
      ctx.fillText(labelText, pos.x, labelY + 0.5);
      ctx.restore();
    }
  }

  private drawBalanceFulcrum(
    ctx: CanvasRenderingContext2D,
    state: SimState,
    cx: number,
    baseY: number,
    halfW: number
  ): void {
    const angleRad = state.fulcrumAngle * 0.24; // smooth visual tilt (-14deg..+14deg)
    const pivotY = baseY - 18;

    ctx.save();

    // Base pedestal line
    ctx.strokeStyle = 'rgba(130, 195, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - halfW * 0.72, baseY + 6);
    ctx.lineTo(cx + halfW * 0.72, baseY + 6);
    ctx.stroke();

    // Glowing triangular fulcrum
    const fulcrumColor = state.warningActive
      ? '#FF4D6D'
      : state.fulcrumAngle >= -0.1
      ? '#00E676'
      : '#FFB300';

    ctx.beginPath();
    ctx.moveTo(cx, pivotY);
    ctx.lineTo(cx - 16, baseY + 6);
    ctx.lineTo(cx + 16, baseY + 6);
    ctx.closePath();
    ctx.fillStyle = '#0F223B';
    ctx.fill();
    ctx.strokeStyle = fulcrumColor;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = fulcrumColor;
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Tilting balance beam
    const lx = cx - Math.cos(angleRad) * halfW;
    const ly = pivotY - Math.sin(angleRad) * halfW;
    const rx = cx + Math.cos(angleRad) * halfW;
    const ry = pivotY + Math.sin(angleRad) * halfW;

    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.strokeStyle = '#CBE4FF';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Pivot hub dot
    ctx.beginPath();
    ctx.arc(cx, pivotY, 6, 0, Math.PI * 2);
    ctx.fillStyle = fulcrumColor;
    ctx.fill();

    // Left pan: Stress & Starvation Load
    this.drawScalePan(ctx, lx, ly, '#FF4D6D', 'STRESS LOAD');
    // Right pan: Movement & Repair Vitality
    this.drawScalePan(ctx, rx, ry, '#00E676', 'REPAIR VITALITY');

    ctx.restore();
  }

  private drawScalePan(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
    label: string
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Small glowing tray under beam end
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 10);
    ctx.quadraticCurveTo(x, y + 16, x + 18, y + 10);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = '700 10px "ChakraPetch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(label, x, y + 18);
    ctx.restore();
  }

  private drawWarningSiren(ctx: CanvasRenderingContext2D, state: SimState): void {
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 7.5);
    const alpha = state.warningIntensity * (0.14 + pulse * 0.22);

    ctx.save();
    // Full-screen glowing red/amber edge vignette
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.5,
      Math.min(this.width, this.height) * 0.28,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.72
    );
    grad.addColorStop(0, 'rgba(255, 60, 80, 0)');
    grad.addColorStop(0.75, `rgba(255, 82, 82, ${alpha * 0.55})`);
    grad.addColorStop(1, `rgba(255, 45, 75, ${alpha})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Pulsing corner alarm frame
    ctx.strokeStyle = `rgba(255, 110, 64, ${state.warningIntensity * (0.35 + pulse * 0.55)})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, this.width - 8, this.height - 8);
    ctx.restore();
  }
}
