import { ACTIONS, RINGS } from './config';
import { OrbitSimulation } from './simulation';
import { FriendNode, RingId } from './types';

interface StarMote {
  x: number; // 0..1
  y: number; // 0..1
  r: number;
  alpha: number;
  phase: number;
}

export class OrbitRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private cx = 640;
  private cy = 360;
  private radarRadius = 260;
  private stars: StarMote[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D canvas context');
    this.ctx = ctx;

    // Seed warm twilight stardust
    for (let i = 0; i < 64; i++) {
      this.stars.push({
        x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
        y: (Math.sin(i * 78.233 + 1.7) * 24634.6345) % 1,
        r: 0.8 + (i % 3) * 0.55,
        alpha: 0.1 + (i % 5) * 0.05,
        phase: i * 0.7,
      });
    }
    this.stars.forEach((s) => {
      s.x = Math.abs(s.x);
      s.y = Math.abs(s.y);
    });

    this.resize();
  }

  public resize(): void {
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(300, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    // Reserve clean safe margins for top HUD, inspector pill, and bottom dock
    const topSafe = this.height < 460 ? 54 : 78;
    const bottomSafe = this.height < 460 ? 74 : 118;
    const availH = Math.max(170, this.height - topSafe - bottomSafe);
    const availW = Math.max(220, this.width - 44);

    this.cx = this.width * 0.5;
    this.cy = topSafe + availH * 0.5;
    this.radarRadius = Math.max(92, Math.min(availW, availH) * 0.455);
  }

  public screenToNormalized(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    return {
      x: (x - this.cx) / this.radarRadius,
      y: (y - this.cy) / this.radarRadius,
    };
  }

  public hitTestNode(sim: OrbitSimulation, clientX: number, clientY: number): FriendNode | null {
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    let closest: FriendNode | null = null;
    let bestDist = Infinity;
    const tapRadius = Math.max(24, this.radarRadius * 0.095);

    for (const node of sim.friends) {
      const pos = sim.getNodeNormalizedPos(node);
      const nx = this.cx + pos.x * this.radarRadius;
      const ny = this.cy + pos.y * this.radarRadius;
      const dist = Math.hypot(px - nx, py - ny);
      if (dist <= tapRadius && dist < bestDist) {
        bestDist = dist;
        closest = node;
      }
    }
    return closest;
  }

  public hitTestRing(clientX: number, clientY: number): RingId | null {
    const norm = this.screenToNormalized(clientX, clientY);
    const dist = Math.hypot(norm.x, norm.y);
    if (dist < 0.1 || dist > 1.08) return null;
    let best: RingId = 0;
    let bestDiff = Infinity;
    for (const r of RINGS) {
      const d = Math.abs(dist - r.radiusRatio);
      if (d < bestDiff) {
        bestDiff = d;
        best = r.id;
      }
    }
    return best;
  }

  public render(sim: OrbitSimulation): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const frozen = sim.frozenSeconds > 0;
    const t = sim.elapsedTime;

    this.drawBackground(ctx, t, frozen, sim.scrollDrift);
    this.drawRadarGrid(ctx, sim, frozen);
    this.drawRings(ctx, sim, frozen);
    this.drawAmbientDots(ctx, sim, frozen);
    this.drawRipples(ctx, sim);
    this.drawLinkBeams(ctx, sim);
    this.drawCenterCore(ctx, sim, t, frozen);
    this.drawFriends(ctx, sim, t, frozen);
    this.drawParticles(ctx, sim);
    this.drawFloatingLabels(ctx, sim);

    ctx.restore();
  }

  private drawBackground(
    ctx: CanvasRenderingContext2D,
    t: number,
    frozen: boolean,
    scrollDrift: number
  ): void {
    const grad = ctx.createRadialGradient(
      this.cx,
      this.cy,
      this.radarRadius * 0.05,
      this.cx,
      this.cy,
      Math.max(this.width, this.height) * 0.78
    );

    if (frozen) {
      grad.addColorStop(0, '#1b2438');
      grad.addColorStop(0.55, '#121728');
      grad.addColorStop(1, '#0a0d18');
    } else {
      grad.addColorStop(0, '#2a1b3d');
      grad.addColorStop(0.5, '#181026');
      grad.addColorStop(1, '#0d0915');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle warm stardust motes
    for (const s of this.stars) {
      const twinkle = 0.65 + 0.35 * Math.sin(t * 1.1 + s.phase);
      ctx.fillStyle = frozen
        ? `rgba(164, 198, 240, ${s.alpha * twinkle})`
        : `rgba(255, 226, 210, ${s.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle cool vignette creep when passive scroll drift rises
    if (scrollDrift > 15 && !frozen) {
      const intensity = ((scrollDrift - 15) / 85) * 0.35;
      const vig = ctx.createRadialGradient(
        this.cx,
        this.cy,
        this.radarRadius * 0.55,
        this.cx,
        this.cy,
        Math.max(this.width, this.height) * 0.7
      );
      vig.addColorStop(0, 'rgba(110, 130, 180, 0)');
      vig.addColorStop(1, `rgba(98, 122, 178, ${intensity})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  private drawRadarGrid(ctx: CanvasRenderingContext2D, sim: OrbitSimulation, frozen: boolean): void {
    const R = this.radarRadius;
    ctx.save();
    ctx.translate(this.cx, this.cy);

    // Radial coordinate spokes every 30 degrees
    ctx.strokeStyle = frozen ? 'rgba(132, 169, 216, 0.08)' : 'rgba(255, 224, 214, 0.065)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * R * 0.12, Math.sin(a) * R * 0.12);
      ctx.lineTo(Math.cos(a) * R * 1.01, Math.sin(a) * R * 1.01);
      ctx.stroke();
    }

    // Subtle rotating radar sweep cone
    if (!frozen) {
      const sweepSpan = 0.52;
      const startA = sim.radarAngle - sweepSpan;
      const endA = sim.radarAngle;
      const sweepGrad = ctx.createRadialGradient(0, 0, R * 0.06, 0, 0, R);
      sweepGrad.addColorStop(0, 'rgba(255, 202, 128, 0.09)');
      sweepGrad.addColorStop(0.6, 'rgba(184, 164, 255, 0.04)');
      sweepGrad.addColorStop(1, 'rgba(184, 164, 255, 0.0)');
      ctx.fillStyle = sweepGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R, startA, endA);
      ctx.closePath();
      ctx.fill();

      // Leading sweep hairline
      ctx.strokeStyle = 'rgba(255, 218, 176, 0.18)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(endA) * R, Math.sin(endA) * R);
      ctx.stroke();
    }

    // Outer compass degree ticks & cardinal markers
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = frozen ? 'rgba(132, 169, 216, 0.35)' : 'rgba(220, 200, 232, 0.36)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cardinals = [
      { a: -Math.PI / 2, label: '000°' },
      { a: 0, label: '090°' },
      { a: Math.PI / 2, label: '180°' },
      { a: Math.PI, label: '270°' },
    ];
    for (const c of cardinals) {
      const tx = Math.cos(c.a) * (R * 1.06);
      const ty = Math.sin(c.a) * (R * 1.06);
      ctx.fillText(c.label, tx, ty);
    }

    ctx.restore();
  }

  private drawRings(ctx: CanvasRenderingContext2D, sim: OrbitSimulation, frozen: boolean): void {
    const R = this.radarRadius;
    const isGatherSelected = sim.selectedAction === 'gather' && sim.screen === 'playing' && !frozen;
    const hoveredNode = sim.friends.find((f) => f.id === sim.hoveredNodeId);
    const highlightRing = isGatherSelected && hoveredNode ? hoveredNode.ring : null;

    ctx.save();
    ctx.translate(this.cx, this.cy);

    for (const ring of RINGS) {
      const rr = ring.radiusRatio * R;
      const isHighlighted = highlightRing === ring.id;

      // Soft outer glow stroke
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.strokeStyle = frozen ? 'rgba(132, 169, 216, 0.25)' : ring.glowColor;
      ctx.lineWidth = isHighlighted ? 8 : 4.5;
      ctx.shadowColor = frozen ? '#648bb8' : ring.color;
      ctx.shadowBlur = isHighlighted ? 18 : 10;
      ctx.stroke();
      ctx.restore();

      // Crisp inner vector orbit line
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.strokeStyle = frozen
        ? 'rgba(155, 190, 230, 0.35)'
        : isHighlighted
          ? '#fff2e8'
          : ring.color;
      ctx.globalAlpha = isHighlighted ? 0.95 : 0.62;
      ctx.lineWidth = isHighlighted ? 2.2 : 1.35;
      if (ring.id === 3) {
        ctx.setLineDash([5, 6]);
      } else {
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // Ring Dunbar capacity badge along upper-left diagonal (-125 deg)
      if (R >= 140) {
        const labelAngle = -Math.PI * 0.72;
        const lx = Math.cos(labelAngle) * rr;
        const ly = Math.sin(labelAngle) * rr;

        ctx.font = '700 9.5px "Space Mono", monospace';
        const text = ring.shortName;
        const tw = ctx.measureText(text).width;

        ctx.fillStyle = frozen ? 'rgba(18, 25, 42, 0.85)' : 'rgba(20, 14, 32, 0.82)';
        ctx.beginPath();
        ctx.roundRect(lx - tw * 0.5 - 6, ly - 8, tw + 12, 16, 8);
        ctx.fill();

        ctx.fillStyle = frozen ? '#92b4de' : ring.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, lx, ly + 0.5);
      }
    }

    ctx.restore();
  }

  private drawAmbientDots(ctx: CanvasRenderingContext2D, sim: OrbitSimulation, frozen: boolean): void {
    const R = this.radarRadius;
    ctx.save();
    ctx.translate(this.cx, this.cy);

    for (const d of sim.ambientDots) {
      const rr = (RINGS[d.ring].radiusRatio + d.radiusJitter) * R;
      const x = Math.cos(d.angle) * rr;
      const y = Math.sin(d.angle) * rr;
      ctx.fillStyle = frozen ? '#84a9d8' : RINGS[d.ring].color;
      ctx.globalAlpha = d.alpha * (frozen ? 0.45 : 0.8);
      ctx.beginPath();
      ctx.arc(x, y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  private drawRipples(ctx: CanvasRenderingContext2D, sim: OrbitSimulation): void {
    const R = this.radarRadius;
    ctx.save();
    ctx.translate(this.cx, this.cy);

    for (const rip of sim.ripples) {
      ctx.beginPath();
      ctx.arc(rip.x * R, rip.y * R, rip.radius * R, 0, Math.PI * 2);
      ctx.strokeStyle = rip.color;
      ctx.globalAlpha = rip.alpha * 0.75;
      ctx.lineWidth = rip.lineWidth;
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  private drawLinkBeams(ctx: CanvasRenderingContext2D, sim: OrbitSimulation): void {
    const R = this.radarRadius;
    ctx.save();
    ctx.translate(this.cx, this.cy);

    for (const b of sim.beams) {
      const node = sim.friends.find((f) => f.id === b.targetNodeId);
      if (!node) continue;
      const pos = sim.getNodeNormalizedPos(node);
      const grad = ctx.createLinearGradient(0, 0, pos.x * R, pos.y * R);
      grad.addColorStop(0, 'rgba(255, 240, 224, 0.85)');
      grad.addColorStop(1, b.color);

      ctx.strokeStyle = grad;
      ctx.globalAlpha = Math.max(0, b.life * 0.85);
      ctx.lineWidth = 2.5 * b.life + 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(pos.x * R, pos.y * R);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  private drawCenterCore(
    ctx: CanvasRenderingContext2D,
    sim: OrbitSimulation,
    t: number,
    frozen: boolean
  ): void {
    const R = this.radarRadius;
    const coreR = Math.max(15, Math.min(23, R * 0.085));
    const breathe = 1 + Math.sin(t * 2.4) * (frozen ? 0.01 : 0.06);

    ctx.save();
    ctx.translate(this.cx, this.cy);

    // Outer warm aura
    const aura = ctx.createRadialGradient(0, 0, coreR * 0.4, 0, 0, coreR * 2.5 * breathe);
    if (frozen) {
      aura.addColorStop(0, 'rgba(132, 169, 216, 0.45)');
      aura.addColorStop(1, 'rgba(132, 169, 216, 0)');
    } else {
      aura.addColorStop(0, 'rgba(255, 192, 152, 0.55)');
      aura.addColorStop(0.55, 'rgba(255, 143, 143, 0.2)');
      aura.addColorStop(1, 'rgba(255, 143, 143, 0)');
    }
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 2.5 * breathe, 0, Math.PI * 2);
    ctx.fill();

    // Scroll drift warning ring around YOU
    if (sim.scrollDrift > 4 && !frozen) {
      const frac = sim.scrollDrift / 100;
      ctx.beginPath();
      ctx.arc(0, 0, coreR + 6, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
      ctx.strokeStyle = frac > 0.7 ? '#ff8f8f' : '#b8a4ff';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Core disc
    const coreGrad = ctx.createRadialGradient(-coreR * 0.25, -coreR * 0.25, 2, 0, 0, coreR);
    if (frozen) {
      coreGrad.addColorStop(0, '#d8ebff');
      coreGrad.addColorStop(1, '#5878a4');
    } else {
      coreGrad.addColorStop(0, '#fff7ef');
      coreGrad.addColorStop(0.55, '#ffc49b');
      coreGrad.addColorStop(1, '#ff8585');
    }
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 9px "Space Mono", monospace';
    ctx.fillStyle = frozen ? '#0f1726' : '#2a1228';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('YOU', 0, 0.5);

    ctx.restore();
  }

  private drawFriends(
    ctx: CanvasRenderingContext2D,
    sim: OrbitSimulation,
    t: number,
    frozen: boolean
  ): void {
    const R = this.radarRadius;
    const baseNodeR = Math.max(9.5, Math.min(14.5, R * 0.05));
    const actionColor = ACTIONS[sim.selectedAction].color;

    ctx.save();
    ctx.translate(this.cx, this.cy);

    for (const node of sim.friends) {
      const pos = sim.getNodeNormalizedPos(node);
      const x = pos.x * R;
      const y = pos.y * R;
      const ringCfg = RINGS[node.ring];
      const isHovered = sim.hoveredNodeId === node.id;
      const isFocused = sim.focusedNodeId === node.id;
      const nodeR = baseNodeR * (1.12 - node.ring * 0.07) * node.spawnScale;

      // Urgent life-event SOS pulse
      if (node.urgentShock && !frozen) {
        const pulsePhase = (t * 1.4 + node.id) % 1;
        ctx.beginPath();
        ctx.arc(x, y, nodeR + 4 + pulsePhase * 15, 0, Math.PI * 2);
        ctx.strokeStyle = '#ff988a';
        ctx.globalAlpha = (1 - pulsePhase) * 0.85;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Bloom-ready golden shimmer for inner confidants
      if (node.ring === 0 && node.trust >= 84 && node.bloomCooldown === 0 && !frozen) {
        const glow = 0.45 + 0.35 * Math.sin(t * 4 + node.id);
        ctx.beginPath();
        ctx.arc(x, y, nodeR + 6, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffe29e';
        ctx.globalAlpha = glow;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Hover target ring
      if (isHovered && sim.screen === 'playing' && !frozen) {
        ctx.beginPath();
        ctx.arc(x, y, nodeR + 7, 0, Math.PI * 2);
        ctx.strokeStyle = actionColor;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Soft ambient halo
      const haloR = nodeR * (1.9 + node.pulse * 0.65);
      const halo = ctx.createRadialGradient(x, y, nodeR * 0.4, x, y, haloR);
      halo.addColorStop(0, frozen ? 'rgba(132, 169, 216, 0.35)' : ringCfg.glowColor);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Node backdrop plate
      ctx.fillStyle = frozen ? '#1c2940' : '#241836';
      ctx.beginPath();
      ctx.arc(x, y, nodeR + 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Radial trust progress arc (0..100%)
      const trustFrac = Math.max(0.04, Math.min(1, node.displayTrust / 100));
      ctx.beginPath();
      ctx.arc(x, y, nodeR + 2.5, -Math.PI / 2, -Math.PI / 2 + trustFrac * Math.PI * 2);
      ctx.strokeStyle = frozen ? '#84a9d8' : ringCfg.color;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Inner pastel orb fill
      const fillAlpha = 0.45 + 0.55 * trustFrac;
      ctx.fillStyle = frozen ? '#7999c4' : ringCfg.color;
      ctx.globalAlpha = fillAlpha;
      ctx.beginPath();
      ctx.arc(x, y, nodeR - 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Specular highlight dot
      ctx.fillStyle = 'rgba(255, 250, 245, 0.62)';
      ctx.beginPath();
      ctx.arc(x - nodeR * 0.28, y - nodeR * 0.28, Math.max(1.8, nodeR * 0.24), 0, Math.PI * 2);
      ctx.fill();

      // Nurtured indicator dot (checked in this week)
      if (node.checkedInThisWeek) {
        ctx.fillStyle = '#fff5e6';
        ctx.beginPath();
        ctx.arc(x + nodeR * 0.72, y - nodeR * 0.72, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp name tag beneath node
      const showLabel = R >= 145 || node.ring <= 1 || isHovered || isFocused || node.urgentShock;
      if (showLabel) {
        ctx.font = isHovered || isFocused
          ? '400 12px "Varela Round", sans-serif'
          : '400 11px "Varela Round", sans-serif';
        const label = isHovered ? `${node.name} ${Math.round(node.trust)}%` : node.name;
        const tw = ctx.measureText(label).width;
        const ly = y + nodeR + 12;

        ctx.fillStyle = 'rgba(15, 10, 24, 0.76)';
        ctx.beginPath();
        ctx.roundRect(x - tw * 0.5 - 5, ly - 7.5, tw + 10, 15, 7);
        ctx.fill();

        ctx.fillStyle = node.urgentShock ? '#ffb3a7' : '#fdf4ee';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x, ly + 0.5);
      }
    }

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, sim: OrbitSimulation): void {
    const R = this.radarRadius;
    ctx.save();
    ctx.translate(this.cx, this.cy);

    for (const p of sim.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x * R, p.y * R, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  private drawFloatingLabels(ctx: CanvasRenderingContext2D, sim: OrbitSimulation): void {
    const R = this.radarRadius;
    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.font = '700 12px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const l of sim.labels) {
      const alpha = Math.min(1, l.life / Math.min(0.45, l.maxLife));
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = 'rgba(12, 8, 20, 0.8)';
      ctx.fillText(l.text, l.x * R + 1, l.y * R + 1);
      ctx.fillStyle = l.color;
      ctx.fillText(l.text, l.x * R, l.y * R);
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
