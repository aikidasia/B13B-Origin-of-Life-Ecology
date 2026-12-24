import { GAS_SPECIES, GAS_SPECIES_ORDER, type SimulationState } from './types';

interface Star {
  x: number;
  y: number;
  r: number;
  twinklePhase: number;
  twinkleSpeed: number;
  alpha: number;
}

export interface ViewportMetrics {
  width: number;
  height: number;
  earthX: number;
  earthY: number;
  earthR: number;
  scale: number;
}

export class AuroraRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private scopeCanvas: HTMLCanvasElement | null = null;
  private scopeCtx: CanvasRenderingContext2D | null = null;
  private stars: Star[] = [];
  public metrics: ViewportMetrics = {
    width: 1280,
    height: 720,
    earthX: 780,
    earthY: 320,
    earthR: 82,
    scale: 600,
  };

  constructor(canvas: HTMLCanvasElement, scopeCanvas?: HTMLCanvasElement | null) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = ctx;

    if (scopeCanvas) {
      this.scopeCanvas = scopeCanvas;
      this.scopeCtx = scopeCanvas.getContext('2d');
    }

    this.initStars();
    this.resize();
  }

  private initStars(): void {
    this.stars = [];
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.5 + Math.random() * 1.4,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.8 + Math.random() * 2.2,
        alpha: 0.25 + Math.random() * 0.65,
      });
    }
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(320, window.innerWidth);
    const height = Math.max(320, window.innerHeight);

    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Reserve bottom console height and top HUD height so Earth sits comfortably centered-right
    const isCompact = height < 520 || width < 680;
    const topPad = isCompact ? 56 : 74;
    const bottomPad = isCompact ? 116 : 138;
    const usableH = Math.max(180, height - topPad - bottomPad);
    const centerY = topPad + usableH * 0.52;
    const scale = Math.min(width * 0.52, usableH * 0.94);
    const earthX = width * (width < 640 ? 0.58 : 0.61);
    const earthR = Math.max(38, Math.min(92, scale * 0.165));

    this.metrics = {
      width,
      height,
      earthX,
      earthY: centerY,
      earthR,
      scale,
    };

    if (this.scopeCanvas && this.scopeCtx) {
      const rect = this.scopeCanvas.getBoundingClientRect();
      const sw = Math.max(120, Math.round(rect.width || 180));
      const sh = Math.max(44, Math.round(rect.height || 58));
      this.scopeCanvas.width = Math.round(sw * dpr);
      this.scopeCanvas.height = Math.round(sh * dpr);
      this.scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  /** Maps normalized simulation coords (-1..+1) to screen pixels */
  public worldToScreen(wx: number, wy: number): { x: number; y: number } {
    const { earthX, earthY, scale } = this.metrics;
    // In simulation, Earth is at (0.22, 0.0)
    return {
      x: earthX + (wx - 0.22) * scale,
      y: earthY + wy * scale,
    };
  }

  public render(state: SimulationState): void {
    const ctx = this.ctx;
    const { width, height } = this.metrics;

    ctx.save();
    this.drawBackdrop(ctx, width, height, state);
    this.drawSkyAuroraCurtain(ctx, width, height, state);
    this.drawSolarCorona(ctx, width, height, state);
    this.drawMagnetosphere(ctx, state);
    this.drawDensityShiftWaves(ctx, state);
    this.drawSolarParticles(ctx, state);
    this.drawPolarAuroras(ctx, state);
    this.drawEarthAndShells(ctx, state);
    this.drawSatellites(ctx, state);
    this.drawResonanceEchoes(ctx, state);
    this.drawTiltDial(ctx, state);
    this.drawCallouts(ctx, state);
    ctx.restore();

    this.renderOscilloscope(state);
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    state: SimulationState
  ): void {
    // Deep midnight-indigo / obsidian space gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#040712');
    bg.addColorStop(0.45, '#070f21');
    bg.addColorStop(1, '#091529');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle oscilloscope polar vector grid
    ctx.save();
    ctx.strokeStyle = 'rgba(43, 228, 255, 0.045)';
    ctx.lineWidth = 1;
    const gridStep = 64;
    for (let x = 0; x < w; x += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Concentric range rings around Earth
    const { earthX, earthY, earthR } = this.metrics;
    ctx.strokeStyle = 'rgba(43, 228, 255, 0.06)';
    ctx.setLineDash([4, 8]);
    for (const mult of [2.1, 3.2, 4.4]) {
      ctx.beginPath();
      ctx.arc(earthX, earthY, earthR * mult, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // Twinkling starfield
    for (const st of this.stars) {
      const tw = 0.55 + 0.45 * Math.sin(state.time * st.twinkleSpeed + st.twinklePhase);
      ctx.fillStyle = `rgba(215, 236, 255, ${(st.alpha * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawSkyAuroraCurtain(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    state: SimulationState
  ): void {
    // Sweeping luminous polar-night aurora ribbon in the upper sky backdrop
    const spec = GAS_SPECIES[state.species];
    const [r1, g1, b1] = spec.rgb;
    const [r2, g2, b2] = spec.rgb2;
    const intensity =
      0.22 + state.resonanceQuality * 0.55 + state.auroraSurge * 0.35;
    const warp = state.densityShift.active ? state.densityShift.warpIntensity : 0;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const ribbonCount = 3;
    for (let layer = 0; layer < ribbonCount; layer++) {
      const baseY = h * (0.17 + layer * 0.065);
      const curtainH = h * (0.24 + state.resonanceQuality * 0.11);
      const segments = 52;

      // Draw luminous glowing lower-edge ribbon stroke + vertical shimmering curtain rays
      ctx.beginPath();
      for (let i = 0; i < segments; i++) {
        const t0 = i / segments;
        const t1 = (i + 1) / segments;
        const x0 = w * (0.02 + t0 * 0.96);
        const x1 = w * (0.02 + t1 * 0.96);

        const wave0 =
          Math.sin(t0 * 5.4 + state.time * (0.72 + layer * 0.22) + state.dipoleTilt * 0.035 + layer * 1.1) *
            (26 + warp * 28) +
          Math.cos(t0 * 11.2 - state.time * 1.1 + layer) * (9 + warp * 15);
        const wave1 =
          Math.sin(t1 * 5.4 + state.time * (0.72 + layer * 0.22) + state.dipoleTilt * 0.035 + layer * 1.1) *
            (26 + warp * 28) +
          Math.cos(t1 * 11.2 - state.time * 1.1 + layer) * (9 + warp * 15);

        const edgeFade = Math.pow(Math.sin(t0 * Math.PI), 0.75);
        const shimmer = 0.62 + 0.38 * Math.sin(t0 * 22 + state.time * 2.6 + layer * 1.7);
        const alpha = edgeFade * shimmer * intensity * (layer === 0 ? 0.42 : layer === 1 ? 0.28 : 0.2);

        const y0 = baseY + wave0;
        const y1 = baseY + wave1;

        if (i === 0) ctx.moveTo(x0, y0 + curtainH * 0.12);
        else ctx.lineTo(x1, y1 + curtainH * 0.12);

        const grad = ctx.createLinearGradient(x0, y0 - curtainH * 0.85, x0, y0 + curtainH * 0.18);
        grad.addColorStop(0, `rgba(${r2}, ${g2}, ${b2}, 0)`);
        grad.addColorStop(0.45, `rgba(${r1}, ${g1}, ${b1}, ${(alpha * 0.82).toFixed(3)})`);
        grad.addColorStop(0.86, `rgba(${r2}, ${g2}, ${b2}, ${(alpha * 1.25).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r1}, ${g1}, ${b1}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(x0, y0 + curtainH * 0.16);
        ctx.lineTo(x1, y1 + curtainH * 0.16);
        ctx.lineTo(x1, y1 - curtainH * 0.86);
        ctx.lineTo(x0, y0 - curtainH * 0.86);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private drawSolarCorona(
    ctx: CanvasRenderingContext2D,
    _w: number,
    h: number,
    state: SimulationState
  ): void {
    const stormNorm = state.stormStrength / 100;
    const sunX = -80;
    const sunY = this.metrics.earthY;
    const radius = 210 + stormNorm * 140;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const grad = ctx.createRadialGradient(sunX, sunY, 30, sunX, sunY, radius);
    grad.addColorStop(0, `rgba(255, 224, 130, ${(0.42 + stormNorm * 0.35).toFixed(3)})`);
    grad.addColorStop(0.35, `rgba(255, 136, 48, ${(0.24 + stormNorm * 0.28).toFixed(3)})`);
    grad.addColorStop(0.7, `rgba(255, 62, 92, ${(0.08 + stormNorm * 0.14).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255, 50, 80, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, radius + 40, h);
    ctx.restore();
  }

  private drawMagnetosphere(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    const { earthX, earthY, earthR, scale } = this.metrics;
    const stormNorm = state.stormStrength / 100;
    const tiltRad = (state.dipoleTilt * Math.PI) / 180;
    const bowR = (0.46 - stormNorm * 0.13) * scale;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. Bow shock / Magnetopause parabolic shield curve on sunward side
    const shieldRed = state.shieldFlash;
    const bowColor =
      shieldRed > 0.15
        ? `rgba(255, ${Math.round(110 - shieldRed * 50)}, 115, ${(0.5 + shieldRed * 0.4).toFixed(3)})`
        : `rgba(43, 228, 255, ${(0.35 + state.resonanceQuality * 0.38).toFixed(3)})`;

    ctx.strokeStyle = bowColor;
    ctx.lineWidth = 2.6 + shieldRed * 2;
    ctx.beginPath();
    for (let i = -24; i <= 24; i++) {
      const t = i / 24; // -1..1
      const angle = Math.PI + t * 1.25;
      // Parabolic flare into the magnetotail on the right
      const flare = 1 + t * t * 0.75;
      const px = earthX + Math.cos(angle) * bowR * (0.95 - t * t * 0.18);
      const py = earthY + Math.sin(angle) * bowR * flare;
      if (i === -24) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Soft outer glow of bow shock
    ctx.strokeStyle =
      shieldRed > 0.15
        ? `rgba(255, 72, 102, ${(0.22 + shieldRed * 0.25).toFixed(3)})`
        : 'rgba(43, 228, 255, 0.16)';
    ctx.lineWidth = 10;
    ctx.stroke();

    // 2. Dipole field lines: r = L * cos^2(lambda), compressed on sunward side, stretched on night side
    ctx.translate(earthX, earthY);
    ctx.rotate(tiltRad);

    const shells = [2.05, 2.75, 3.55, 4.35];
    const dayCompress = 0.88 - stormNorm * 0.24;
    const nightStretch = 1.22 + stormNorm * 0.36;

    for (let sIdx = 0; sIdx < shells.length; sIdx++) {
      const L = earthR * shells[sIdx];
      const alpha = (0.34 - sIdx * 0.055) + state.resonanceQuality * 0.18;

      // Left (sunward) and Right (nightside) lobes
      for (const side of [-1, 1]) {
        const stretch = side === -1 ? dayCompress : nightStretch;
        ctx.strokeStyle =
          sIdx === 1
            ? `rgba(74, 245, 255, ${alpha.toFixed(3)})`
            : `rgba(34, 198, 232, ${(alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = sIdx === 0 ? 1.8 : 1.25;
        ctx.beginPath();
        const steps = 40;
        for (let k = 0; k <= steps; k++) {
          const lat = -Math.PI * 0.44 + (k / steps) * Math.PI * 0.88;
          const r = L * Math.cos(lat) * Math.cos(lat);
          const x = side * Math.cos(lat) * r * stretch;
          const y = Math.sin(lat) * r;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    // 3. Polar cusp funnel lines (open field lines guiding electrons into poles)
    ctx.strokeStyle = 'rgba(130, 250, 255, 0.35)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 6]);
    for (const pole of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, pole * earthR * 1.05);
      ctx.quadraticCurveTo(
        -earthR * 1.1,
        pole * earthR * 2.2,
        -earthR * 2.6,
        pole * earthR * 2.9
      );
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, pole * earthR * 1.05);
      ctx.quadraticCurveTo(
        earthR * 1.6,
        pole * earthR * 2.1,
        earthR * 4.4,
        pole * earthR * 1.4
      );
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.restore();
  }

  private drawDensityShiftWaves(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    if (!state.densityShift.active || state.densityShift.warpIntensity <= 0.02) return;

    const { earthX, earthY, earthR } = this.metrics;
    const spec = GAS_SPECIES[state.densityShift.targetSpecies];
    const [r, g, b] = spec.rgb;
    const intensity = state.densityShift.warpIntensity;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let ring = 0; ring < 3; ring++) {
      const baseR = earthR * (1.28 + ring * 0.28);
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(0.28 * intensity).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const ripple =
          Math.sin(a * 6 + state.densityShift.wavePhase + ring * 1.4) *
          (7 + intensity * 6);
        const px = earthX + Math.cos(a) * (baseR + ripple);
        const py = earthY + Math.sin(a) * (baseR + ripple);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawSolarParticles(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    const spec = GAS_SPECIES[state.species];
    const [ar, ag, ab] = spec.rgb;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const p of state.particles) {
      const pos = this.worldToScreen(p.x, p.y);
      const fade = Math.min(1, p.life * 4) * Math.max(0, 1 - p.life / p.maxLife);

      if (p.state === 'funneled') {
        // Electrons spiraling down polar cusps glow in the active aurora species color!
        ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${(0.85 * fade).toFixed(3)})`;
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.9 * fade).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, p.size * 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.state === 'breach') {
        ctx.strokeStyle = `rgba(255, 64, 96, ${(0.9 * fade).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(pos.x - p.vx * 18, pos.y - p.vy * 18);
        ctx.stroke();
      } else {
        // Incoming & deflected golden/amber/crimson solar plasma streaks
        const alpha = (p.state === 'deflected' ? 0.62 : 0.8) * fade;
        ctx.strokeStyle = `hsla(${p.hue.toFixed(0)}, 98%, 62%, ${alpha.toFixed(3)})`;
        ctx.lineWidth = p.size * 0.85;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(pos.x - p.vx * 22, pos.y - p.vy * 22);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  private drawPolarAuroras(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    const { earthX, earthY, earthR } = this.metrics;
    const tiltRad = (state.dipoleTilt * Math.PI) / 180;
    const spec = GAS_SPECIES[state.species];
    const [r1, g1, b1] = spec.rgb;
    const [r2, g2, b2] = spec.rgb2;
    const power = 0.35 + state.resonanceQuality * 0.75 + state.auroraSurge * 0.45;
    const warp = state.densityShift.active ? state.densityShift.warpIntensity : 0;

    ctx.save();
    ctx.translate(earthX, earthY);
    ctx.rotate(tiltRad);
    ctx.globalCompositeOperation = 'lighter';

    // North (-1) and South (+1) magnetic pole aurora crowns/curtains
    for (const pole of [-1, 1]) {
      const shellR = earthR * spec.shellRadiusScale;
      const rayCount = 24;
      for (let i = 0; i < rayCount; i++) {
        const u = i / (rayCount - 1) - 0.5; // -0.5..0.5
        const baseAngle = pole * (Math.PI / 2) + u * 1.05;
        const sway =
          Math.sin(state.time * 2.4 + i * 0.55 + pole) * (0.04 + warp * 0.09);
        const angle = baseAngle + sway;

        const rayLen =
          earthR *
          (0.32 + power * 0.42) *
          (0.7 + 0.3 * Math.sin(state.time * 3.1 + i * 0.9));
        const x0 = Math.cos(angle) * (shellR * 0.86);
        const y0 = Math.sin(angle) * (shellR * 0.86);
        const x1 = Math.cos(angle) * (shellR * 0.86 + rayLen);
        const y1 = Math.sin(angle) * (shellR * 0.86 + rayLen);

        const edgeFade = 1 - Math.abs(u * 2);
        const grad = ctx.createLinearGradient(x0, y0, x1, y1);
        grad.addColorStop(0, `rgba(${r1}, ${g1}, ${b1}, ${(0.72 * edgeFade * power).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(${r2}, ${g2}, ${b2}, ${(0.42 * edgeFade * power).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r2}, ${g2}, ${b2}, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 4.2 + power * 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  private drawEarthAndShells(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    const { earthX, earthY, earthR } = this.metrics;
    const tiltRad = (state.dipoleTilt * Math.PI) / 180;

    // 1. Atmospheric altitude shells (N2 Low, O Mid, O* High)
    ctx.save();
    for (const id of GAS_SPECIES_ORDER) {
      const sp = GAS_SPECIES[id];
      const isSelected = state.species === id;
      const isTarget = state.targetSpecies === id && state.screen === 'playing';
      const r = earthR * sp.shellRadiusScale;

      ctx.beginPath();
      ctx.arc(earthX, earthY, r, 0, Math.PI * 2);
      if (isSelected) {
        ctx.strokeStyle = sp.primaryColor;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = sp.primaryColor;
        ctx.shadowBlur = 12;
      } else if (isTarget) {
        ctx.strokeStyle = sp.glowColor;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 6]);
        ctx.shadowBlur = 0;
      } else {
        ctx.strokeStyle = 'rgba(180, 210, 255, 0.13)';
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    // 2. Earth core globe (sunlit crescent on left, polar-night obsidian on right)
    ctx.save();
    const globeGrad = ctx.createRadialGradient(
      earthX - earthR * 0.45,
      earthY - earthR * 0.1,
      earthR * 0.1,
      earthX,
      earthY,
      earthR
    );
    globeGrad.addColorStop(0, '#1e5b88');
    globeGrad.addColorStop(0.45, '#0d2647');
    globeGrad.addColorStop(0.85, '#061124');
    globeGrad.addColorStop(1, '#040a18');

    ctx.fillStyle = globeGrad;
    ctx.beginPath();
    ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
    ctx.fill();

    // Clip to Earth disk for subtle vector latitude/longitude lines & polar night lights
    ctx.save();
    ctx.beginPath();
    ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
    ctx.clip();

    ctx.translate(earthX, earthY);
    ctx.rotate(tiltRad);

    // Latitude / longitude vector arcs
    ctx.strokeStyle = 'rgba(92, 200, 255, 0.16)';
    ctx.lineWidth = 1;
    for (const lat of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(-earthR, lat * earthR);
      ctx.lineTo(earthR, lat * earthR);
      ctx.stroke();
    }
    for (const lon of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.abs(lon) * earthR + 10, earthR, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Dipole magnetic axis bar inside Earth
    ctx.strokeStyle = 'rgba(43, 228, 255, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, -earthR * 0.96);
    ctx.lineTo(0, earthR * 0.96);
    ctx.stroke();
    ctx.setLineDash([]);

    // Subtle polar observatory lights on night side
    ctx.fillStyle = 'rgba(255, 220, 140, 0.55)';
    const lights = [
      [0.32, -0.45],
      [0.44, -0.32],
      [0.25, -0.58],
      [0.48, 0.12],
      [0.38, 0.36],
      [0.28, 0.52],
    ];
    for (const [lx, ly] of lights) {
      ctx.beginPath();
      ctx.arc(lx * earthR, ly * earthR, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Sunward atmosphere rim glow
    const rimGrad = ctx.createLinearGradient(
      earthX - earthR,
      earthY,
      earthX + earthR,
      earthY
    );
    rimGrad.addColorStop(0, 'rgba(110, 232, 255, 0.85)');
    rimGrad.addColorStop(0.35, 'rgba(43, 185, 255, 0.35)');
    rimGrad.addColorStop(1, 'rgba(35, 90, 175, 0.2)');
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
    ctx.stroke();

    // N / S magnetic pole indicators
    ctx.save();
    ctx.translate(earthX, earthY);
    ctx.rotate(tiltRad);
    ctx.font = 'bold 11px "SpaceMono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7bf5ff';
    ctx.fillText('N', 0, -earthR * 0.78);
    ctx.fillStyle = 'rgba(123, 245, 255, 0.65)';
    ctx.fillText('S', 0, earthR * 0.78);
    ctx.restore();

    ctx.restore();
  }

  private drawSatellites(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    const { earthX, earthY, earthR } = this.metrics;
    ctx.save();
    for (const sat of state.satellites) {
      const r = earthR * sat.radius;
      const sx = earthX + Math.cos(sat.angle) * r;
      const sy = earthY + Math.sin(sat.angle) * r;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(sat.angle + Math.PI / 2);

      // Solar panels
      ctx.fillStyle = sat.damaged > 0.1 ? '#ff5470' : '#4de0ff';
      ctx.fillRect(-7, -1.5, 4.5, 3);
      ctx.fillRect(2.5, -1.5, 4.5, 3);
      // Core chassis
      ctx.fillStyle = sat.damaged > 0.1 ? '#ffd0d8' : '#e6f7ff';
      ctx.fillRect(-2, -2, 4, 4);

      if (sat.damaged > 0.1) {
        ctx.strokeStyle = `rgba(255, 84, 112, ${sat.damaged.toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 8 + (1 - sat.damaged) * 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  private drawResonanceEchoes(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    if (state.echoes.length === 0) return;

    const { earthX, earthY, earthR } = this.metrics;
    const tiltRad = (state.dipoleTilt * Math.PI) / 180;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const echo of state.echoes) {
      const t = Math.min(1, echo.progress);
      // Bounce travels inward from outer dipole shell toward Earth's polar cusp
      const dist = earthR * (3.8 * (1 - t) + 1.25 * t);
      const angle =
        tiltRad + (echo.pole === 1 ? -Math.PI * 0.5 : Math.PI * 0.5) - (1 - t) * 0.7;
      const ex = earthX + Math.cos(angle) * dist;
      const ey = earthY + Math.sin(angle) * dist;

      const color = echo.resolved
        ? echo.success
          ? '#18f2a2'
          : '#ff5470'
        : '#2be4ff';

      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(ex, ey, 11 + (1 - t) * 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
      ctx.fill();

      if (!echo.resolved) {
        ctx.font = 'bold 11px "SpaceMono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#d7f9ff';
        const sign = echo.targetTilt >= 0 ? '+' : '';
        ctx.fillText(`ECHO ${sign}${echo.targetTilt}°`, ex, ey - 18);
      }
    }

    ctx.restore();
  }

  private drawTiltDial(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    if (state.screen !== 'playing') return;

    const { earthX, earthY, earthR } = this.metrics;
    const dialR = earthR * 1.92;
    const activeTargetTilt = state.substorm.active
      ? state.substorm.currentTilt
      : state.targetTilt;

    const playerAngle = -Math.PI / 2 + (state.dipoleTilt * Math.PI) / 180;
    const targetAngle = -Math.PI / 2 + (activeTargetTilt * Math.PI) / 180;

    ctx.save();

    // Subtle arc from -45° to +45° above North pole
    ctx.strokeStyle = 'rgba(130, 215, 255, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(earthX, earthY, dialR, -Math.PI / 2 - Math.PI / 4, -Math.PI / 2 + Math.PI / 4);
    ctx.stroke();

    // Target tilt marker (amber pulsing chevron during substorm, emerald/cyan normally)
    const tx = earthX + Math.cos(targetAngle) * dialR;
    const ty = earthY + Math.sin(targetAngle) * dialR;
    const isSubstorm = state.substorm.active;
    const targetColor = isSubstorm ? '#ffbe3d' : '#18f2a2';

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(targetAngle + Math.PI / 2);
    ctx.fillStyle = targetColor;
    ctx.shadowColor = targetColor;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-6, -2);
    ctx.lineTo(6, -2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Substorm stabilization arc around target marker
    if (isSubstorm) {
      ctx.strokeStyle = '#ffbe3d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(
        tx,
        ty,
        13,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * state.substorm.stabilizedProgress
      );
      ctx.stroke();
    }

    // Player current dipole pointer dot
    const px = earthX + Math.cos(playerAngle) * dialR;
    const py = earthY + Math.sin(playerAngle) * dialR;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#2be4ff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawCallouts(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    if (state.callouts.length === 0) return;

    ctx.save();
    ctx.font = 'bold 13px "ChakraPetch", sans-serif';
    ctx.textAlign = 'center';
    for (const c of state.callouts) {
      const pos = this.worldToScreen(c.x, c.y);
      const alpha = Math.min(1, c.age * 5) * Math.max(0, 1 - c.age / c.maxAge);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(4, 9, 22, 0.72)';
      const w = ctx.measureText(c.text).width + 18;
      ctx.fillRect(pos.x - w / 2, pos.y - 12, w, 22);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, pos.x, pos.y + 3);
    }
    ctx.restore();
  }

  private renderOscilloscope(state: SimulationState): void {
    const ctx = this.scopeCtx;
    const canvas = this.scopeCanvas;
    if (!ctx || !canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    ctx.clearRect(0, 0, w, h);

    // Dark CRT backing + center hairline
    ctx.fillStyle = 'rgba(4, 10, 24, 0.85)';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(43, 228, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const target = state.waveHistoryTarget;
    const player = state.waveHistoryPlayer;
    if (target.length < 2) return;

    // Target wave (dashed soft white/amber)
    ctx.save();
    ctx.strokeStyle = state.substorm.active
      ? 'rgba(255, 190, 61, 0.75)'
      : 'rgba(180, 230, 255, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (let i = 0; i < target.length; i++) {
      const x = (i / (target.length - 1)) * w;
      const y = h / 2 - target[i] * (h * 0.4);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Player wave (glowing active gas species color)
    const spec = GAS_SPECIES[state.species];
    ctx.strokeStyle = spec.primaryColor;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = spec.primaryColor;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    for (let i = 0; i < player.length; i++) {
      const x = (i / (player.length - 1)) * w;
      const y = h / 2 - player[i] * (h * 0.4);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}
