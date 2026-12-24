import { HORIZON_LENSES, STARLIGHT_PROMPTS } from '../data/dilemmas';
import type {
  ActiveStarlightDrift,
  RippleWave,
  SparkleBurst,
  StarParticle,
  StarlightPrompt,
  TurbulenceMote,
} from '../types';

export interface CosmosCallbacks {
  onZoomDragDelta: (delta: number) => void;
  onStarlightCollected: (prompt: StarlightPrompt, x: number, y: number) => void;
}

export interface CosmosRenderState {
  screen: 'title' | 'playing' | 'gameover';
  zoom: number; // 0..1
  clarity: number; // 0..100
  fulcrumAngle: number; // radians
  resonantZoom: number; // 0..1
  inResonantZone: boolean;
  dilemmaResolved: boolean;
  topSafePx: number;
  bottomSafePx: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export class CosmosCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: CosmosCallbacks;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private elapsed = 0;

  private stars: StarParticle[] = [];
  private motes: TurbulenceMote[] = [];
  private ripples: RippleWave[] = [];
  private drifts: ActiveStarlightDrift[] = [];
  private sparkles: SparkleBurst[] = [];

  private nextDriftId = 1;
  private driftSpawnTimer = 4.2;
  private promptCursor = 0;

  // Pointer drag state for smooth direct canvas zoom calibration
  private activePointerId: number | null = null;
  private dragStartY = 0;
  private dragStartX = 0;
  private lastDragY = 0;
  private isDraggingZoom = false;
  private hoveredDriftId: number | null = null;

  // Cached stage geometry
  private centerX = 640;
  private centerY = 300;
  private maxRingRadius = 180;

  constructor(canvas: HTMLCanvasElement, callbacks: CosmosCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.callbacks = callbacks;

    this.initStars();
    this.initTurbulenceMotes();
    this.bindEvents();
    this.resize();
  }

  private initStars(): void {
    this.stars = [];
    let seed = 1380042;
    const rand = (): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < 150; i++) {
      const r = rand();
      const hue: StarParticle['hue'] = r < 0.55 ? 'cool' : r < 0.85 ? 'warm' : 'gold';
      this.stars.push({
        x: rand(),
        y: rand(),
        size: 0.7 + rand() * 2.1,
        baseAlpha: 0.28 + rand() * 0.65,
        twinklePhase: rand() * Math.PI * 2,
        twinkleSpeed: 0.7 + rand() * 1.9,
        depth: 0.25 + rand() * 0.75,
        hue,
      });
    }
  }

  public initTurbulenceMotes(): void {
    this.motes = [];
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2 + (i % 3) * 0.2;
      this.motes.push({
        id: i + 1,
        angle,
        radiusNorm: 0.26 + ((i * 37) % 100) / 145,
        angularVel: (i % 2 === 0 ? 1 : -1) * (0.25 + ((i * 19) % 10) * 0.045),
        jitterPhase: i * 1.3,
        size: 2.2 + (i % 4) * 0.9,
        calmness: 0.1,
        driftX: 0,
        driftY: 0,
      });
    }
  }

  public exciteTurbulenceForNewDilemma(): void {
    this.motes.forEach((m, i) => {
      m.calmness = Math.max(0.06, m.calmness * 0.35);
      m.radiusNorm = 0.24 + ((i * 41) % 100) / 160;
    });
  }

  public emitSoothingRipple(fromCenter = true, x?: number, y?: number): void {
    const rx = fromCenter ? this.centerX : (x ?? this.centerX);
    const ry = fromCenter ? this.centerY : (y ?? this.centerY);
    const maxR = Math.hypot(this.width, this.height) * 0.72;

    this.ripples.push(
      {
        x: rx,
        y: ry,
        radius: 18,
        maxRadius: maxR,
        alpha: 0.85,
        color: '#fde68a',
        lineWidth: 3.5,
        calmsTurbulence: true,
      },
      {
        x: rx,
        y: ry,
        radius: 6,
        maxRadius: maxR * 0.85,
        alpha: 0.65,
        color: '#f59e0b',
        lineWidth: 2,
        calmsTurbulence: true,
      },
      {
        x: rx,
        y: ry,
        radius: 2,
        maxRadius: maxR * 0.65,
        alpha: 0.5,
        color: '#fb7185',
        lineWidth: 1.5,
        calmsTurbulence: false,
      }
    );

    // Golden sunrise burst particles
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + Math.random() * 0.25;
      const spd = 45 + Math.random() * 110;
      this.sparkles.push({
        x: rx,
        y: ry,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.7,
        size: 1.8 + Math.random() * 2.6,
        color: i % 3 === 0 ? '#fde68a' : i % 3 === 1 ? '#f59e0b' : '#fb7185',
      });
    }
  }

  public spawnStarlightDrift(force = false): void {
    if (!force && this.drifts.filter((d) => !d.collected).length >= 2) return;

    const prompt = STARLIGHT_PROMPTS[this.promptCursor % STARLIGHT_PROMPTS.length];
    this.promptCursor++;

    const fromLeft = this.nextDriftId % 2 === 1;
    const minY = Math.max(76, this.height * 0.15);
    const maxY = Math.max(minY + 40, this.height * 0.44);
    const startY = minY + Math.random() * (maxY - minY);

    const startX = fromLeft ? -40 : this.width + 40;
    const speedX = (fromLeft ? 1 : -1) * (34 + Math.random() * 20);
    const speedY = 6 + Math.random() * 8;

    this.drifts.push({
      id: this.nextDriftId++,
      prompt,
      x: startX,
      y: startY,
      vx: speedX,
      vy: speedY,
      age: 0,
      maxAge: 22,
      pulsePhase: Math.random() * Math.PI * 2,
      collected: false,
      collectAnim: 0,
    });
  }

  public collectNearestActiveDrift(): boolean {
    const active = this.drifts.find((d) => !d.collected && d.x > 20 && d.x < this.width - 20);
    if (!active) return false;
    this.triggerDriftCollect(active);
    return true;
  }

  private triggerDriftCollect(drift: ActiveStarlightDrift): void {
    drift.collected = true;
    drift.collectAnim = 0;

    // Sparkle burst at drift location
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 30 + Math.random() * 80;
      this.sparkles.push({
        x: drift.x,
        y: drift.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.5,
        size: 1.6 + Math.random() * 2.4,
        color: i % 2 === 0 ? '#fde68a' : '#f59e0b',
      });
    }

    // Small soothing ripple from the drift
    this.ripples.push({
      x: drift.x,
      y: drift.y,
      radius: 10,
      maxRadius: 210,
      alpha: 0.72,
      color: '#fde68a',
      lineWidth: 2.2,
      calmsTurbulence: true,
    });

    this.callbacks.onStarlightCollected(drift.prompt, drift.x, drift.y);
  }

  public resize(): void {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
    const h = Math.max(320, Math.floor(rect?.height ?? window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.floor(w * this.dpr);
    this.canvas.height = Math.floor(h * this.dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
  }

  public getStageCenter(): { x: number; y: number } {
    return { x: this.centerX, y: this.centerY };
  }

  public resetForNewSession(): void {
    this.ripples = [];
    this.sparkles = [];
    this.drifts = [];
    this.driftSpawnTimer = 3.5;
    this.initTurbulenceMotes();
  }

  public update(dt: number, state: CosmosRenderState): void {
    this.elapsed += dt;

    // Compute responsive observatory center avoiding top HUD and bottom dock
    const usableTop = state.topSafePx;
    const usableBottom = this.height - state.bottomSafePx;
    const usableHeight = Math.max(120, usableBottom - usableTop);

    this.centerX = this.width * 0.5;
    this.centerY = usableTop + usableHeight * 0.48;
    const minDim = Math.min(this.width * 0.86, usableHeight * 0.92);
    this.maxRingRadius = clamp(minDim * 0.46, 76, 225);

    // Update turbulence motes
    const anxietyFactor = clamp(1 - state.zoom * 0.82 - (state.clarity / 100) * 0.25, 0.05, 1);
    for (const mote of this.motes) {
      const calmTarget = state.dilemmaResolved
        ? 1
        : clamp(state.zoom * 0.72 + (state.clarity / 100) * 0.35, 0.05, 0.96);
      mote.calmness = lerp(mote.calmness, Math.max(mote.calmness, calmTarget * 0.88), dt * 0.65);

      const speedScale = lerp(1.65, 0.28, mote.calmness);
      mote.angle += mote.angularVel * speedScale * dt;
      mote.jitterPhase += dt * lerp(7.5, 1.4, mote.calmness);

      // Pull outward gently as user zooms out and calms down
      const targetRadiusNorm = lerp(0.32, 0.96, mote.calmness) * (0.65 + (mote.id % 5) * 0.11);
      mote.radiusNorm = lerp(mote.radiusNorm, targetRadiusNorm, dt * 0.7);
      mote.driftX = Math.sin(mote.jitterPhase) * lerp(5.5, 1.0, mote.calmness) * anxietyFactor;
      mote.driftY = Math.cos(mote.jitterPhase * 1.13) * lerp(5.5, 1.0, mote.calmness) * anxietyFactor;
    }

    // Update soothing ripples & calm nearby turbulence motes
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      const expandSpeed = Math.max(160, r.maxRadius * 0.72);
      r.radius += expandSpeed * dt;
      const progress = r.radius / r.maxRadius;
      r.alpha = Math.max(0, (1 - progress) * 0.8);

      if (r.calmsTurbulence) {
        for (const mote of this.motes) {
          const mr = mote.radiusNorm * this.maxRingRadius;
          const mx = this.centerX + Math.cos(mote.angle) * mr;
          const my = this.centerY + Math.sin(mote.angle) * mr;
          const dist = Math.hypot(mx - r.x, my - r.y);
          if (Math.abs(dist - r.radius) < 34) {
            mote.calmness = Math.min(1, mote.calmness + dt * 3.8);
          }
        }
      }

      if (r.radius >= r.maxRadius || r.alpha <= 0.01) {
        this.ripples.splice(i, 1);
      }
    }

    // Update sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.pow(0.28, dt);
      s.vy *= Math.pow(0.28, dt);
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }

    // Spawn and update Starlight Drifts during gameplay
    if (state.screen === 'playing') {
      this.driftSpawnTimer -= dt;
      if (this.driftSpawnTimer <= 0) {
        this.spawnStarlightDrift(false);
        this.driftSpawnTimer = 8.5 + Math.random() * 4.5;
      }
    }

    for (let i = this.drifts.length - 1; i >= 0; i--) {
      const d = this.drifts[i];
      d.age += dt;
      d.pulsePhase += dt * 3.2;
      if (d.collected) {
        d.collectAnim += dt * 2.4;
        if (d.collectAnim >= 1) {
          this.drifts.splice(i, 1);
        }
        continue;
      }

      d.x += d.vx * dt;
      d.y += d.vy * dt + Math.sin(d.age * 1.4 + d.pulsePhase) * 6 * dt;

      if (d.age > d.maxAge || d.x < -140 || d.x > this.width + 140 || d.y > this.height - 60) {
        this.drifts.splice(i, 1);
      }
    }
  }

  public render(state: CosmosRenderState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawSkyAndNebula(ctx, state);
    this.drawStars(ctx, state);
    this.drawConcentricRings(ctx, state);
    this.drawBalanceFulcrum(ctx, state);
    this.drawTurbulenceMotes(ctx);
    this.drawRipples(ctx);
    this.drawStarlightDrifts(ctx);
    this.drawSparkles(ctx);

    ctx.restore();
  }

  private drawSkyAndNebula(ctx: CanvasRenderingContext2D, state: CosmosRenderState): void {
    const warmth = clamp(state.zoom * 0.65 + (state.clarity / 100) * 0.45, 0, 1);

    // Base cosmic indigo gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    bgGrad.addColorStop(0, '#090e1f');
    bgGrad.addColorStop(0.48, '#0f172a');
    bgGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Warm sunrise nebula glow behind the observatory rings
    const glowR = Math.max(this.width, this.height) * (0.48 + state.zoom * 0.24);
    const sunriseGrad = ctx.createRadialGradient(
      this.centerX,
      this.centerY + this.maxRingRadius * 0.18,
      12,
      this.centerX,
      this.centerY,
      glowR
    );

    const amberAlpha = 0.06 + warmth * 0.16;
    const roseAlpha = 0.05 + warmth * 0.11;
    sunriseGrad.addColorStop(0, `rgba(253, 230, 138, ${amberAlpha.toFixed(3)})`);
    sunriseGrad.addColorStop(0.32, `rgba(245, 158, 11, ${(amberAlpha * 0.72).toFixed(3)})`);
    sunriseGrad.addColorStop(0.62, `rgba(251, 113, 133, ${roseAlpha.toFixed(3)})`);
    sunriseGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = sunriseGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle secondary indigo nebula cloud drifting slowly
    const driftX = Math.sin(this.elapsed * 0.08) * 60;
    const driftY = Math.cos(this.elapsed * 0.06) * 35;
    const neb2 = ctx.createRadialGradient(
      this.width * 0.22 + driftX,
      this.height * 0.24 + driftY,
      10,
      this.width * 0.22 + driftX,
      this.height * 0.24 + driftY,
      this.width * 0.42
    );
    neb2.addColorStop(0, 'rgba(99, 102, 241, 0.13)');
    neb2.addColorStop(1, 'rgba(30, 27, 75, 0)');
    ctx.fillStyle = neb2;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawStars(ctx: CanvasRenderingContext2D, state: CosmosRenderState): void {
    const zoomScale = 1 - state.zoom * 0.28; // Pulls starfield slightly inward as camera zooms out to reveal cosmic depth

    for (const star of this.stars) {
      const dx = (star.x - 0.5) * this.width;
      const dy = (star.y - 0.5) * this.height;
      const depthScale = lerp(1, zoomScale, star.depth);
      const sx = this.centerX + dx * depthScale;
      const sy = this.centerY + dy * depthScale;

      if (sx < -4 || sx > this.width + 4 || sy < -4 || sy > this.height + 4) continue;

      const twinkle = 0.62 + 0.38 * Math.sin(this.elapsed * star.twinkleSpeed + star.twinklePhase);
      const alpha = star.baseAlpha * twinkle * lerp(0.65, 1.0, state.zoom);

      ctx.fillStyle =
        star.hue === 'gold'
          ? `rgba(253, 230, 138, ${alpha.toFixed(3)})`
          : star.hue === 'warm'
            ? `rgba(254, 215, 170, ${alpha.toFixed(3)})`
            : `rgba(224, 231, 255, ${alpha.toFixed(3)})`;

      ctx.beginPath();
      ctx.arc(sx, sy, star.size * (0.85 + state.zoom * 0.2), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawConcentricRings(ctx: CanvasRenderingContext2D, state: CosmosRenderState): void {
    const cx = this.centerX;
    const cy = this.centerY;
    const maxR = this.maxRingRadius;

    // 4 perspective horizon rings
    const ringFractions = [0.27, 0.51, 0.75, 0.99];
    const activeLensR = lerp(maxR * 0.22, maxR * 0.99, state.zoom);
    const resonantR = lerp(maxR * 0.22, maxR * 0.99, state.resonantZoom);

    ctx.save();

    // Subtle cardinal compass crosshairs
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - maxR * 1.12, cy);
    ctx.lineTo(cx + maxR * 1.12, cy);
    ctx.moveTo(cx, cy - maxR * 1.12);
    ctx.lineTo(cx, cy + maxR * 1.12);
    ctx.stroke();

    // Draw the 4 static horizon guide rings
    ringFractions.forEach((frac, idx) => {
      const r = maxR * frac;
      const lens = HORIZON_LENSES[idx];
      const isPassed = state.zoom >= lens.zoomValue - 0.08;

      ctx.save();
      ctx.beginPath();
      if (idx === 1 || idx === 3) {
        ctx.setLineDash([4, 7]);
      }
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = isPassed
        ? 'rgba(253, 230, 138, 0.26)'
        : 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Small orbital marker dot on each ring
      const orbitAngle = this.elapsed * (0.14 - idx * 0.025) * (idx % 2 === 0 ? 1 : -1) + idx * 1.4;
      const ox = cx + Math.cos(orbitAngle) * r;
      const oy = cy + Math.sin(orbitAngle) * r;
      ctx.fillStyle = isPassed ? 'rgba(253, 230, 138, 0.75)' : 'rgba(148, 163, 184, 0.35)';
      ctx.beginPath();
      ctx.arc(ox, oy, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Subtle horizon label at top-right of ring on medium/large screens
      if (maxR >= 118) {
        ctx.font = '11px "Varela Round", sans-serif';
        ctx.fillStyle = isPassed ? 'rgba(253, 230, 138, 0.65)' : 'rgba(148, 163, 184, 0.42)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const labelAngle = -Math.PI * 0.26;
        const lx = cx + Math.cos(labelAngle) * (r + 6);
        const ly = cy + Math.sin(labelAngle) * (r + 6);
        ctx.fillText(lens.shortLabel, lx, ly);
      }
    });

    // Draw Resonant Horizon target halo during active dilemma
    if (state.screen === 'playing' && !state.dilemmaResolved) {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.0);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, resonantR, 0, Math.PI * 2);
      ctx.strokeStyle = state.inResonantZone
        ? `rgba(253, 230, 138, ${(0.55 + pulse * 0.35).toFixed(3)})`
        : `rgba(245, 158, 11, ${(0.24 + pulse * 0.16).toFixed(3)})`;
      ctx.lineWidth = state.inResonantZone ? 3.2 : 2.0;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -this.elapsed * 16;
      ctx.stroke();
      ctx.restore();
    }

    // Active Perspective-Zoom Clarity Lens Ring
    const ringColor = state.inResonantZone
      ? '#fde68a'
      : state.zoom < 0.32
        ? '#fb7185'
        : '#f59e0b';

    ctx.save();
    ctx.shadowColor = ringColor;
    ctx.shadowBlur = state.inResonantZone ? 22 : 12;
    ctx.beginPath();
    ctx.arc(cx, cy, activeLensR, 0, Math.PI * 2);
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = state.inResonantZone ? 3.2 : 2.4;
    ctx.stroke();

    // Inner luminous fill wash inside active lens
    const lensWash = ctx.createRadialGradient(cx, cy, activeLensR * 0.55, cx, cy, activeLensR);
    lensWash.addColorStop(0, 'rgba(253, 230, 138, 0)');
    lensWash.addColorStop(
      1,
      state.zoom < 0.32 ? 'rgba(251, 113, 133, 0.12)' : 'rgba(245, 158, 11, 0.11)'
    );
    ctx.fillStyle = lensWash;
    ctx.fill();
    ctx.restore();

    // Compass diamond ticks on the active lens ring
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + state.zoom * Math.PI * 0.5;
      const tx = cx + Math.cos(a) * activeLensR;
      const ty = cy + Math.sin(a) * activeLensR;
      ctx.fillStyle = ringColor;
      ctx.beginPath();
      ctx.arc(tx, ty, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawBalanceFulcrum(ctx: CanvasRenderingContext2D, state: CosmosRenderState): void {
    const cx = this.centerX;
    const cy = this.centerY;
    const scale = clamp(this.maxRingRadius / 170, 0.56, 1.12);
    const beamHalf = 76 * scale;
    const pivotY = cy + 6 * scale;

    ctx.save();

    // Subtle fulcrum pedestal triangle
    ctx.beginPath();
    ctx.moveTo(cx, pivotY - 2 * scale);
    ctx.lineTo(cx - 11 * scale, pivotY + 20 * scale);
    ctx.lineTo(cx + 11 * scale, pivotY + 20 * scale);
    ctx.closePath();
    ctx.fillStyle = 'rgba(253, 230, 138, 0.22)';
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.fill();
    ctx.stroke();

    // Rotated balance beam
    const angle = state.fulcrumAngle;
    const lx = cx - Math.cos(angle) * beamHalf;
    const ly = pivotY - Math.sin(angle) * beamHalf;
    const rx = cx + Math.cos(angle) * beamHalf;
    const ry = pivotY + Math.sin(angle) * beamHalf;

    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.strokeStyle = state.inResonantZone ? '#fde68a' : 'rgba(248, 250, 252, 0.78)';
    ctx.lineWidth = 2.4 * scale;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Center compass jewel at pivot
    ctx.beginPath();
    ctx.arc(cx, pivotY, 5.5 * scale, 0, Math.PI * 2);
    ctx.fillStyle = state.inResonantZone ? '#fde68a' : '#f59e0b';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Left Pan: Anxious Weight (shrinks as you zoom out)
    const anxiousSize = lerp(13, 6.5, state.zoom) * scale;
    const panDrop = 16 * scale;

    ctx.strokeStyle = 'rgba(251, 113, 133, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx, ly + panDrop);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(lx, ly + panDrop, anxiousSize, 0, Math.PI * 2);
    const leftGrad = ctx.createRadialGradient(
      lx - 2,
      ly + panDrop - 2,
      1,
      lx,
      ly + panDrop,
      anxiousSize
    );
    leftGrad.addColorStop(0, '#fda4af');
    leftGrad.addColorStop(1, 'rgba(225, 29, 72, 0.75)');
    ctx.fillStyle = leftGrad;
    ctx.fill();

    // Right Pan: Curiosity & Kindness (grows as you zoom out)
    const wonderSize = lerp(7, 14, state.zoom) * scale;
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.65)';
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx, ry + panDrop);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(rx, ry + panDrop, wonderSize, 0, Math.PI * 2);
    const rightGrad = ctx.createRadialGradient(
      rx - 2,
      ry + panDrop - 2,
      1,
      rx,
      ry + panDrop,
      wonderSize
    );
    rightGrad.addColorStop(0, '#fef9c3');
    rightGrad.addColorStop(0.6, '#f59e0b');
    rightGrad.addColorStop(1, 'rgba(217, 119, 6, 0.75)');
    ctx.fillStyle = rightGrad;
    ctx.shadowColor = '#fde68a';
    ctx.shadowBlur = state.inResonantZone ? 16 : 6;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Subtle pan captions with clean outward offset and shadow for crisp legibility
    const compact = this.width < 600 || this.height < 460;
    ctx.font = `${compact ? 10 : 11}px "Varela Round", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(9, 14, 31, 0.92)';
    ctx.shadowBlur = 6;

    ctx.fillStyle = 'rgba(253, 164, 175, 0.92)';
    ctx.fillText(compact ? 'Weight' : 'Anxious Weight', lx - 6 * scale, ly + panDrop + anxiousSize + 8);

    ctx.fillStyle = 'rgba(253, 230, 138, 0.95)';
    ctx.fillText(compact ? 'Wonder' : 'Curiosity & Kindness', rx + 8 * scale, ry + panDrop + wonderSize + 8);

    ctx.restore();
  }

  private drawTurbulenceMotes(ctx: CanvasRenderingContext2D): void {
    for (const m of this.motes) {
      const r = m.radiusNorm * this.maxRingRadius;
      const x = this.centerX + Math.cos(m.angle) * r + m.driftX;
      const y = this.centerY + Math.sin(m.angle) * r + m.driftY;

      // Interpolate color from anxious rose-violet (#fb7185) to serene warm gold (#fde68a)
      const red = Math.round(lerp(251, 253, m.calmness));
      const green = Math.round(lerp(113, 230, m.calmness));
      const blue = Math.round(lerp(133, 138, m.calmness));
      const alpha = lerp(0.68, 0.85, m.calmness);

      ctx.save();
      ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
      ctx.shadowColor = `rgba(${red}, ${green}, ${blue}, 0.7)`;
      ctx.shadowBlur = lerp(4, 10, m.calmness);
      ctx.beginPath();
      ctx.arc(x, y, m.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawRipples(ctx: CanvasRenderingContext2D): void {
    for (const r of this.ripples) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.alpha;
      ctx.lineWidth = r.lineWidth;
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawStarlightDrifts(ctx: CanvasRenderingContext2D): void {
    for (const d of this.drifts) {
      if (d.collected) continue;
      const pulse = 0.5 + 0.5 * Math.sin(d.pulsePhase);
      const isHovered = this.hoveredDriftId === d.id;

      ctx.save();

      // Gentle glowing comet tail behind motion vector
      const tailLen = 54;
      const speed = Math.hypot(d.vx, d.vy) || 1;
      const tx = d.x - (d.vx / speed) * tailLen;
      const ty = d.y - (d.vy / speed) * tailLen;
      const tailGrad = ctx.createLinearGradient(d.x, d.y, tx, ty);
      tailGrad.addColorStop(0, 'rgba(253, 230, 138, 0.8)');
      tailGrad.addColorStop(1, 'rgba(253, 230, 138, 0)');
      ctx.strokeStyle = tailGrad;
      ctx.lineWidth = isHovered ? 3.5 : 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Outer clickable halo
      ctx.beginPath();
      ctx.arc(d.x, d.y, (isHovered ? 22 : 16) + pulse * 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253, 230, 138, ${(isHovered ? 0.25 : 0.14).toFixed(3)})`;
      ctx.fill();

      // 4-point starlight core
      ctx.shadowColor = '#fde68a';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(d.x, d.y, isHovered ? 6.2 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Floating question pill beside the starlight
      const label = `✦ ${d.prompt.question}`;
      ctx.font = '12px "Varela Round", sans-serif';
      const textW = ctx.measureText(label).width;
      const padX = 10;
      const pillW = textW + padX * 2;
      const pillH = 24;
      const pillX = clamp(d.x - pillW * 0.5, 12, this.width - pillW - 12);
      const pillY = d.y - 34;

      ctx.fillStyle = isHovered ? 'rgba(30, 27, 75, 0.94)' : 'rgba(15, 23, 42, 0.82)';
      ctx.strokeStyle = isHovered ? 'rgba(253, 230, 138, 0.9)' : 'rgba(253, 230, 138, 0.48)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, pillX + pillW * 0.5, pillY + pillH * 0.5 + 0.5);

      ctx.restore();
    }
  }

  private drawSparkles(ctx: CanvasRenderingContext2D): void {
    for (const s of this.sparkles) {
      const t = s.life / s.maxLife;
      const alpha = Math.max(0, 1 - t);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (1 - t * 0.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private hitTestDrift(x: number, y: number): ActiveStarlightDrift | null {
    for (const d of this.drifts) {
      if (d.collected) continue;
      // Generous hit area covering both the orb and its question pill
      const distOrb = Math.hypot(x - d.x, y - d.y);
      const inPill = Math.abs(x - d.x) <= 115 && y >= d.y - 46 && y <= d.y + 24;
      if (distOrb <= 46 || inPill) {
        return d;
      }
    }
    return null;
  }

  private getCanvasPoint(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  private handlePointerDown = (e: PointerEvent): void => {
    const pt = this.getCanvasPoint(e);
    const hit = this.hitTestDrift(pt.x, pt.y);
    if (hit) {
      this.triggerDriftCollect(hit);
      return;
    }

    this.activePointerId = e.pointerId;
    this.dragStartX = pt.x;
    this.dragStartY = pt.y;
    this.lastDragY = pt.y;
    this.isDraggingZoom = true;
    this.canvas.setPointerCapture?.(e.pointerId);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const pt = this.getCanvasPoint(e);
    const hit = this.hitTestDrift(pt.x, pt.y);
    this.hoveredDriftId = hit ? hit.id : null;
    this.canvas.style.cursor = hit ? 'pointer' : this.isDraggingZoom ? 'grabbing' : 'grab';

    if (!this.isDraggingZoom || this.activePointerId !== e.pointerId) return;

    // Dragging upward or rightward zooms out toward the cosmic horizon
    const dy = this.lastDragY - pt.y;
    const dx = pt.x - this.dragStartX;
    this.lastDragY = pt.y;
    this.dragStartX = pt.x;

    const combined = dy * 0.0042 + dx * 0.0028;
    if (Math.abs(combined) > 0.0005) {
      this.callbacks.onZoomDragDelta(combined);
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (this.activePointerId === e.pointerId) {
      this.activePointerId = null;
      this.isDraggingZoom = false;
      this.canvas.style.cursor = 'grab';
    }
  };

  private handleWheel = (e: WheelEvent): void => {
    e.preventDefault();
    // Scroll down/up smoothly zooms out/in
    const delta = e.deltaY * 0.00075;
    this.callbacks.onZoomDragDelta(delta);
  };

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('pointercancel', this.handlePointerUp);
    this.canvas.addEventListener('wheel', this.handleWheel, { passive: false });
  }

  public dispose(): void {
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('pointercancel', this.handlePointerUp);
    this.canvas.removeEventListener('wheel', this.handleWheel);
  }
}
