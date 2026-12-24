import type { SimState } from './types';

interface StarDot {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface ContinentBlob {
  lon: number;
  lat: number;
  rx: number;
  ry: number;
  rot: number;
  color: string;
}

const CONTINENTS: ContinentBlob[] = [
  // Americas-like cluster
  { lon: 0.6, lat: 0.48, rx: 0.34, ry: 0.24, rot: -0.25, color: '#39a86b' },
  { lon: 0.95, lat: -0.32, rx: 0.22, ry: 0.34, rot: 0.2, color: '#2e915b' },
  // Africa / Eurasia-like cluster
  { lon: 2.55, lat: 0.52, rx: 0.46, ry: 0.22, rot: 0.08, color: '#42b372' },
  { lon: 2.45, lat: -0.04, rx: 0.26, ry: 0.34, rot: -0.1, color: '#78a852' },
  // East Asia / Australia-like cluster
  { lon: 4.1, lat: 0.42, rx: 0.42, ry: 0.24, rot: -0.12, color: '#3ca367' },
  { lon: 4.65, lat: -0.46, rx: 0.24, ry: 0.16, rot: 0.15, color: '#c48f48' },
  // Polar ice / tundra
  { lon: 1.7, lat: 0.88, rx: 0.38, ry: 0.12, rot: 0, color: '#d8f1ff' },
  { lon: 4.9, lat: -0.88, rx: 0.42, ry: 0.13, rot: 0, color: '#d8f1ff' },
];

export class PlanetaryRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private bgImage: HTMLImageElement | null = null;
  private bgLoaded = false;
  private stars: StarDot[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;

    // Seed crisp foreground twinkling stars
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: ((i * 7919) % 1000) / 1000,
        y: ((i * 6271) % 1000) / 1000,
        r: 0.7 + ((i * 31) % 10) * 0.14,
        phase: (i * 1.37) % (Math.PI * 2),
        speed: 0.8 + ((i * 19) % 10) * 0.18,
      });
    }

    // Load generated deep-space observatory backdrop
    const img = new Image();
    img.onload = () => {
      this.bgImage = img;
      this.bgLoaded = true;
    };
    img.src = 'assets/bg_space.png';
  }

  public resize(width: number, height: number): void {
    this.width = Math.max(320, Math.floor(width));
    this.height = Math.max(240, Math.floor(height));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  public render(state: SimState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Background
    this.drawBackdrop(ctx, state);

    // Compute unobstructed stage region (avoiding top bar, bottom dock, and right telemetry rail)
    const isPlaying = state.screen === 'playing';
    const isCompact = this.width < 920 || this.height < 480;
    const rightReserve = isPlaying ? (isCompact ? 196 : 254) : 0;
    const topReserve = isPlaying ? (isCompact ? 46 : 62) : 24;
    const bottomReserve = isPlaying ? (isCompact ? 76 : 98) : 24;

    const stageW = Math.max(200, this.width - rightReserve);
    const stageH = Math.max(180, this.height - topReserve - bottomReserve);
    let cx = stageW * 0.5;
    let cy = topReserve + stageH * 0.5;

    // Slight left offset on title screen? No, dead-center on title screen!
    if (!isPlaying) {
      cx = this.width * 0.5;
      cy = this.height * 0.5;
    }

    // 4.0x howling gale-force screen shake (applied to scene, HUD stays crisp)
    if (state.metrics.shakeIntensity > 0.005 && !state.paused) {
      const mag = state.metrics.shakeIntensity * 7.5;
      const t = state.elapsedTime * 48;
      cx += (Math.sin(t * 1.13) + Math.cos(t * 2.37) * 0.5) * mag;
      cy += (Math.cos(t * 1.47) + Math.sin(t * 2.89) * 0.5) * mag;
    }

    // Base planet radius sized comfortably so geostationary orbit fits cleanly inside stage
    const minStageDim = Math.min(stageW, stageH);
    const baseR = Math.max(54, Math.min(168, minStageDim * 0.255));

    const bulge = state.metrics.visualBulgeFactor;
    // Dynamic centrifugal oblateness: equator expands, poles flatten
    const rx = baseR * (1 + 0.23 * bulge);
    const ry = baseR * (1 - 0.13 * bulge);

    // Ocean layer: bulges strongly at equator (belt-flood), recedes at poles
    const oceanRx = rx * (1.032 + 0.115 * bulge);
    const oceanRy = ry * (1.028 - 0.032 * bulge);

    // Atmosphere halo: expands equatorially, thins/strips at poles at 3.0x-4.0x
    const strip = state.metrics.stripFactor;
    const atmoRx = oceanRx * (1.16 + 0.14 * bulge + 0.1 * strip);
    const atmoRy = oceanRy * (1.16 - 0.12 * strip);

    // 2. Geostationary orbit ring (behind planet)
    // Shrinks dramatically inward as rotation speeds up (Kepler's 3rd Law: R ~ omega^-2/3)
    const maxOrbitR = Math.min(stageW * 0.44, stageH * 0.44);
    const minOrbitR = Math.min(maxOrbitR - 14, Math.max(oceanRx + 12, baseR * 1.38));
    // Map geoAltitudeKm (10,362 .. 60,564 km) into [minOrbitR .. maxOrbitR]
    const altNorm = Math.max(0, Math.min(1, (state.metrics.geoAltitudeKm - 10300) / (60600 - 10300)));
    const orbitR = minOrbitR + altNorm * Math.max(12, maxOrbitR - minOrbitR);

    this.drawGeostationaryOrbitRing(ctx, cx, cy, orbitR, state);

    // 3. Polar rotation axis & spin direction arrow
    this.drawRotationAxis(ctx, cx, cy, ry, state);

    // 4. Outer atmosphere halo & 4.0x atmospheric strip escape wisps
    this.drawAtmosphereHalo(ctx, cx, cy, atmoRx, atmoRy, oceanRx, oceanRy, state);

    // 5. Equatorial ocean bulge silhouette (outer water envelope)
    this.drawOceanEnvelope(ctx, cx, cy, oceanRx, oceanRy, rx, ry, state);

    // 6. Main Planet Body (Cutaway / Globe / Interior)
    if (state.viewMode === 'cutaway') {
      // Right half: Rotating globe surface (oceans, continents, belt-flood, storms, terminator)
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - 1, cy - oceanRy - 12, oceanRx + 24, (oceanRy + 12) * 2);
      ctx.clip();
      this.drawGlobeSurface(ctx, cx, cy, rx, ry, oceanRx, oceanRy, state);
      ctx.restore();

      // Left half: Crisp layered planetary cross-section
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - oceanRx - 24, cy - oceanRy - 12, oceanRx + 25, (oceanRy + 12) * 2);
      ctx.clip();
      this.drawCrossSection(ctx, cx, cy, rx, ry, oceanRx, oceanRy, state);
      ctx.restore();

      // Crisp cutaway seam highlight
      ctx.save();
      const seamGrad = ctx.createLinearGradient(cx, cy - oceanRy, cx, cy + oceanRy);
      seamGrad.addColorStop(0, 'rgba(120, 225, 255, 0.25)');
      seamGrad.addColorStop(0.5, 'rgba(255, 240, 195, 0.9)');
      seamGrad.addColorStop(1, 'rgba(120, 225, 255, 0.25)');
      ctx.strokeStyle = seamGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - oceanRy);
      ctx.lineTo(cx, cy + oceanRy);
      ctx.stroke();
      ctx.restore();
    } else if (state.viewMode === 'globe') {
      this.drawGlobeSurface(ctx, cx, cy, rx, ry, oceanRx, oceanRy, state);
    } else {
      this.drawCrossSection(ctx, cx, cy, rx, ry, oceanRx, oceanRy, state);
    }

    // 7. Polar atmospheric strip warning arcs at high omega (> 2.9x)
    if (strip > 0.25) {
      this.drawPolarStripWarning(ctx, cx, cy, atmoRy, strip, state.elapsedTime);
    }

    // 8. 0.5x Slow-Spin Diurnal Thermal Swing indicator badge near limb
    if (state.metrics.omega < 0.85 && isPlaying) {
      this.drawThermalSwingCallout(ctx, cx, cy, rx, ry, state);
    }

    // 9. Cross-section vector leader labels (when playing & viewport has room)
    if (isPlaying && state.viewMode !== 'globe' && stageW >= 540 && stageH >= 310) {
      this.drawCrossSectionLabels(ctx, cx, cy, rx, ry, oceanRx, atmoRx, state);
    }

    // 10. Geostationary Satellite (in front of orbit ring, locked to equatorial longitude)
    this.drawGeostationarySatellite(ctx, cx, cy, orbitR, rx, state, isPlaying);

    // 11. Extreme 4.0x howling gale vignette overlay
    if (state.metrics.shakeIntensity > 0.08) {
      this.drawGaleVignette(ctx, state.metrics.shakeIntensity, state.elapsedTime);
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, state: SimState): void {
    // Base deep cosmic navy fill
    const bgGrad = ctx.createRadialGradient(
      this.width * 0.45,
      this.height * 0.48,
      20,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.75
    );
    bgGrad.addColorStop(0, '#0a162b');
    bgGrad.addColorStop(0.55, '#060c1b');
    bgGrad.addColorStop(1, '#03060f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw generated space backdrop with cover fit
    if (this.bgLoaded && this.bgImage) {
      const img = this.bgImage;
      const imgRatio = img.width / img.height;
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
      ctx.globalAlpha = 0.68;
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();
    }

    // Subtle scientific grid ticks around outer edges + twinkling stars
    const t = state.elapsedTime;
    ctx.save();
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const twinkle = 0.45 + 0.55 * Math.sin(t * s.speed + s.phase);
      ctx.fillStyle = `rgba(210, 236, 255, ${(0.25 + twinkle * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawGeostationaryOrbitRing(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    orbitR: number,
    state: SimState
  ): void {
    ctx.save();
    ctx.strokeStyle =
      state.metrics.severity === 'extreme'
        ? 'rgba(255, 110, 128, 0.36)'
        : 'rgba(56, 232, 255, 0.26)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle inner reference ticks
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x1 = cx + Math.cos(a) * (orbitR - 4);
      const y1 = cy + Math.sin(a) * (orbitR - 4);
      const x2 = cx + Math.cos(a) * (orbitR + 4);
      const y2 = cy + Math.sin(a) * (orbitR + 4);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRotationAxis(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    ry: number,
    state: SimState
  ): void {
    ctx.save();
    const poleExt = ry + 34;
    ctx.strokeStyle = 'rgba(148, 210, 255, 0.35)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cx, cy - poleExt);
    ctx.lineTo(cx, cy + poleExt);
    ctx.stroke();
    ctx.setLineDash([]);

    // North / South pole labels
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(165, 224, 255, 0.78)';
    ctx.textAlign = 'center';
    ctx.fillText('N', cx, cy - poleExt - 6);
    ctx.fillText('S', cx, cy + poleExt + 14);

    // Animated spin arc around North axis
    const spinColor =
      state.metrics.severity === 'extreme'
        ? '#ff5470'
        : state.metrics.severity === 'elevated'
          ? '#ffb84d'
          : '#38e8ff';
    ctx.strokeStyle = spinColor;
    ctx.lineWidth = 2;
    const arcY = cy - ry - 20;
    ctx.beginPath();
    ctx.ellipse(cx, arcY, 22, 6, 0, Math.PI * 0.15, Math.PI * 1.25);
    ctx.stroke();

    // Arrowhead on right side of spin arc
    const ax = cx + 22 * Math.cos(Math.PI * 0.15);
    const ay = arcY + 6 * Math.sin(Math.PI * 0.15);
    ctx.fillStyle = spinColor;
    ctx.beginPath();
    ctx.moveTo(ax + 4, ay - 1);
    ctx.lineTo(ax - 5, ay - 5);
    ctx.lineTo(ax - 3, ay + 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawAtmosphereHalo(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    atmoRx: number,
    atmoRy: number,
    oceanRx: number,
    oceanRy: number,
    state: SimState
  ): void {
    const strip = state.metrics.stripFactor;

    ctx.save();
    // Transform into elliptical space to draw smooth radial glow
    ctx.translate(cx, cy);
    ctx.scale(1, atmoRy / atmoRx);

    const grad = ctx.createRadialGradient(0, 0, oceanRx * 0.82, 0, 0, atmoRx);
    if (strip > 0.3) {
      grad.addColorStop(0, 'rgba(60, 210, 255, 0.42)');
      grad.addColorStop(0.55, `rgba(110, 175, 255, ${(0.28 - strip * 0.1).toFixed(2)})`);
      grad.addColorStop(0.82, `rgba(255, 92, 122, ${(strip * 0.22).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(56, 232, 255, 0)');
    } else {
      grad.addColorStop(0, 'rgba(56, 220, 255, 0.45)');
      grad.addColorStop(0.6, 'rgba(56, 170, 255, 0.22)');
      grad.addColorStop(1, 'rgba(56, 170, 255, 0)');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, atmoRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // If polar atmosphere is thinning (strip > 0.1), carve subtle dark notches at poles and stream particles outward
    if (strip > 0.05) {
      ctx.save();
      for (let i = 0; i < state.escapeParticles.length; i++) {
        const p = state.escapeParticles[i];
        const px = cx + Math.cos(p.angle) * oceanRx * p.dist;
        const py = cy + Math.sin(p.angle) * oceanRy * (p.polar ? p.dist * 0.96 : p.dist * 1.05);
        const fade = Math.max(0, 1 - (p.dist - 1.02) / 0.7);
        const alpha = p.alpha * fade * strip;
        if (alpha <= 0.02) continue;

        ctx.strokeStyle = p.polar
          ? `rgba(255, 108, 136, ${alpha.toFixed(2)})`
          : `rgba(120, 236, 255, ${alpha.toFixed(2)})`;
        ctx.lineWidth = p.size * 0.7;
        ctx.beginPath();
        ctx.moveTo(px, py);
        const tailLen = 8 + strip * 16;
        ctx.lineTo(
          px - Math.cos(p.angle) * tailLen,
          py - Math.sin(p.angle) * tailLen
        );
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawOceanEnvelope(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    oceanRx: number,
    oceanRy: number,
    rx: number,
    ry: number,
    state: SimState
  ): void {
    const bulge = state.metrics.visualBulgeFactor;
    ctx.save();
    // Outer translucent ocean shell visibly bulging at equator
    const grad = ctx.createLinearGradient(cx - oceanRx, cy, cx + oceanRx, cy);
    grad.addColorStop(0, 'rgba(0, 168, 255, 0.78)');
    grad.addColorStop(0.5, 'rgba(20, 128, 232, 0.72)');
    grad.addColorStop(1, 'rgba(0, 212, 255, 0.85)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, oceanRx, oceanRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rim shimmer along the equatorial ocean bulge
    ctx.strokeStyle =
      bulge > 0.25 ? 'rgba(115, 244, 255, 0.9)' : 'rgba(100, 210, 255, 0.55)';
    ctx.lineWidth = 1.5 + bulge * 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, oceanRx, oceanRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle solid crust shadow inside ocean envelope
    ctx.strokeStyle = 'rgba(8, 24, 52, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawCrossSection(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    oceanRx: number,
    oceanRy: number,
    state: SimState
  ): void {
    ctx.save();

    // Clip to outer ocean envelope
    ctx.beginPath();
    ctx.ellipse(cx, cy, oceanRx, oceanRy, 0, 0, Math.PI * 2);
    ctx.clip();

    // 1. Crust layer (thin dark slate-basalt shell)
    ctx.fillStyle = '#3c495c';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crust rim highlight
    ctx.strokeStyle = '#6c829e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Mantle layer (rich crimson-to-magma gradient)
    const mantleRx = rx * 0.92;
    const mantleRy = ry * 0.92;
    const mantleGrad = ctx.createRadialGradient(cx, cy, rx * 0.45, cx, cy, mantleRx);
    mantleGrad.addColorStop(0, '#ff6d1f');
    mantleGrad.addColorStop(0.55, '#c93418');
    mantleGrad.addColorStop(1, '#78191b');
    ctx.fillStyle = mantleGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, mantleRx, mantleRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated mantle convection arcs
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 178, 86, 0.24)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = state.mantlePhase + (i / 6) * Math.PI * 2;
      const rFactor = 0.72;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * rFactor, ry * rFactor, 0, a, a + 0.55);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Outer Core (molten luminous amber-orange)
    const outerRx = rx * 0.53;
    const outerRy = ry * 0.53;
    const outerGrad = ctx.createRadialGradient(cx, cy, rx * 0.16, cx, cy, outerRx);
    outerGrad.addColorStop(0, '#ffd452');
    outerGrad.addColorStop(0.65, '#ff9800');
    outerGrad.addColorStop(1, '#e8530c');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, outerRx, outerRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4. Inner Core (incandescent white-gold sphere)
    const innerRx = rx * 0.24;
    const innerRy = ry * 0.24;
    const pulse = 1 + 0.03 * Math.sin(state.elapsedTime * 2.5);
    const innerGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, innerRx * pulse);
    innerGrad.addColorStop(0, '#ffffff');
    innerGrad.addColorStop(0.45, '#fff5bd');
    innerGrad.addColorStop(1, '#ffcf48');
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, innerRx * pulse, innerRy * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crisp boundary rings between geological strata
    ctx.strokeStyle = 'rgba(255, 236, 190, 0.26)';
    ctx.lineWidth = 1;
    for (const frac of [0.24, 0.53, 0.92]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * frac, ry * frac, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawGlobeSurface(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    oceanRx: number,
    oceanRy: number,
    state: SimState
  ): void {
    const bulge = state.metrics.visualBulgeFactor;
    const omega = state.metrics.omega;

    ctx.save();
    // Clip to outer ocean surface
    ctx.beginPath();
    ctx.ellipse(cx, cy, oceanRx, oceanRy, 0, 0, Math.PI * 2);
    ctx.clip();

    // 1. Deep ocean sphere shading
    const seaGrad = ctx.createRadialGradient(
      cx - oceanRx * 0.22,
      cy - oceanRy * 0.22,
      oceanRx * 0.08,
      cx,
      cy,
      oceanRx * 1.08
    );
    seaGrad.addColorStop(0, '#1e88e5');
    seaGrad.addColorStop(0.55, '#0e4fa3');
    seaGrad.addColorStop(1, '#06204d');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(cx - oceanRx - 2, cy - oceanRy - 2, oceanRx * 2 + 4, oceanRy * 2 + 4);

    // Subtle latitude/longitude graticule
    ctx.strokeStyle = 'rgba(130, 216, 255, 0.14)';
    ctx.lineWidth = 1;
    // Equator line (brighter)
    ctx.beginPath();
    ctx.moveTo(cx - oceanRx, cy);
    ctx.lineTo(cx + oceanRx, cy);
    ctx.stroke();
    // Tropics & polar circles
    for (const latFrac of [-0.55, -0.28, 0.28, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(cx - oceanRx, cy + oceanRy * latFrac);
      ctx.lineTo(cx + oceanRx, cy + oceanRy * latFrac);
      ctx.stroke();
    }

    // 2. Rotating continents (orthographic projection)
    for (let i = 0; i < CONTINENTS.length; i++) {
      const c = CONTINENTS[i];
      const lon = ((c.lon + state.spinAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const relLon = lon > Math.PI ? lon - Math.PI * 2 : lon;
      // Only draw front hemisphere (-PI/2 .. +PI/2)
      if (Math.abs(relLon) > Math.PI * 0.56) continue;

      const cosLat = Math.cos(c.lat * 1.15);
      const px = cx + Math.sin(relLon) * cosLat * rx * 0.96;
      const py = cy - Math.sin(c.lat * 1.15) * ry * 0.96;
      const foreshorten = Math.max(0.16, Math.cos(relLon));

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, c.rx * rx * foreshorten, c.ry * ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Equatorial Belt-Flood band (swells dramatically at >= 1.4x)
    if (omega > 1.15) {
      const floodAlpha = Math.min(0.72, (omega - 1.15) / 1.4);
      const bandHalfH = oceanRy * (0.09 + 0.19 * Math.min(1, (omega - 1.15) / 2.2));
      const beltGrad = ctx.createLinearGradient(cx, cy - bandHalfH, cx, cy + bandHalfH);
      beltGrad.addColorStop(0, 'rgba(0, 212, 255, 0)');
      beltGrad.addColorStop(0.28, `rgba(0, 206, 255, ${(floodAlpha * 0.82).toFixed(2)})`);
      beltGrad.addColorStop(0.5, `rgba(74, 242, 255, ${floodAlpha.toFixed(2)})`);
      beltGrad.addColorStop(0.72, `rgba(0, 206, 255, ${(floodAlpha * 0.82).toFixed(2)})`);
      beltGrad.addColorStop(1, 'rgba(0, 212, 255, 0)');
      ctx.fillStyle = beltGrad;
      ctx.fillRect(cx - oceanRx, cy - bandHalfH, oceanRx * 2, bandHalfH * 2);
    }

    // 4. High-speed Coriolis wind streaks
    const windAlphaBase = Math.min(0.65, 0.12 + (omega - 0.5) * 0.16);
    ctx.strokeStyle = `rgba(210, 248, 255, ${windAlphaBase.toFixed(2)})`;
    ctx.lineWidth = 1.2 + bulge * 1.1;
    for (let i = 0; i < state.windStreaks.length; i++) {
      const w = state.windStreaks[i];
      const lon = ((w.lon + state.spinAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const relLon = lon > Math.PI ? lon - Math.PI * 2 : lon;
      if (Math.abs(relLon) > Math.PI * 0.48) continue;

      const latY = cy - Math.sin(w.lat * 1.1) * oceanRy * 0.92;
      const cosLat = Math.cos(w.lat * 1.1);
      const xStart = cx + Math.sin(relLon) * cosLat * oceanRx * 0.94;
      const span = w.length * (0.65 + omega * 0.45) * oceanRx * 0.48 * Math.cos(relLon);
      const deflect = (w.lat >= 0 ? -1 : 1) * span * 0.18 * Math.min(2, omega * 0.55);

      ctx.beginPath();
      ctx.moveTo(xStart, latY);
      ctx.quadraticCurveTo(xStart + span * 0.5, latY + deflect * 0.5, xStart + span, latY + deflect);
      ctx.stroke();
    }

    // 5. Swirling Coriolis Storm Spirals (CCW in North, CW in South)
    for (let i = 0; i < state.storms.length; i++) {
      const s = state.storms[i];
      if (omega < s.minOmega) continue;

      const strength = Math.min(1, (omega - s.minOmega + 0.35) / 0.85);
      const lon = ((s.lon + state.spinAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const relLon = lon > Math.PI ? lon - Math.PI * 2 : lon;
      if (Math.abs(relLon) > Math.PI * 0.5) continue;

      const cosLat = Math.cos(s.lat * 1.12);
      const sx = cx + Math.sin(relLon) * cosLat * oceanRx * 0.92;
      const sy = cy - Math.sin(s.lat * 1.12) * oceanRy * 0.92;
      const foreshorten = Math.max(0.32, Math.cos(relLon));
      const stormRadius = (9 + omega * 5.2) * s.size * (0.55 + strength * 0.45) * (oceanRx / 145);

      this.drawCoriolisSpiral(
        ctx,
        sx,
        sy,
        stormRadius,
        foreshorten,
        s.phase,
        s.hemisphere,
        omega,
        strength
      );
    }

    // 6. Day / Night Terminator Sweep & Thermal Tint
    this.drawDayNightTerminator(ctx, cx, cy, oceanRx, oceanRy, state);

    // 7. Crisp inner atmosphere rim light
    const rimGrad = ctx.createRadialGradient(
      cx - oceanRx * 0.15,
      cy - oceanRy * 0.15,
      oceanRx * 0.72,
      cx,
      cy,
      oceanRx
    );
    rimGrad.addColorStop(0, 'rgba(56, 232, 255, 0)');
    rimGrad.addColorStop(0.84, 'rgba(56, 232, 255, 0.08)');
    rimGrad.addColorStop(1, 'rgba(130, 240, 255, 0.48)');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, oceanRx, oceanRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawCoriolisSpiral(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    foreshorten: number,
    phase: number,
    hemisphere: 1 | -1,
    omega: number,
    strength: number
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(foreshorten, 1);

    // Soft glowing cyclone cloud core
    const glow = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.15);
    const coreAlpha = Math.min(0.68, (0.28 + omega * 0.11) * strength);
    glow.addColorStop(0, `rgba(255, 255, 255, ${coreAlpha.toFixed(2)})`);
    glow.addColorStop(0.55, `rgba(170, 236, 255, ${(coreAlpha * 0.55).toFixed(2)})`);
    glow.addColorStop(1, 'rgba(140, 220, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // 3 logarithmic spiral arms (more tightly wound at higher omega)
    const arms = 3;
    const turns = 1.15 + Math.min(1.1, omega * 0.28);
    ctx.strokeStyle =
      omega > 2.8
        ? `rgba(255, 244, 248, ${(0.72 * strength).toFixed(2)})`
        : `rgba(235, 250, 255, ${(0.68 * strength).toFixed(2)})`;
    ctx.lineWidth = Math.max(1.2, radius * 0.11);
    ctx.lineCap = 'round';

    for (let a = 0; a < arms; a++) {
      const startAngle = phase + (a / arms) * Math.PI * 2;
      ctx.beginPath();
      const steps = 14;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const r = radius * (0.14 + t * 0.92);
        const theta = startAngle + hemisphere * t * Math.PI * turns;
        const px = Math.cos(theta) * r;
        const py = Math.sin(theta) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Tight storm eye at >= 1.5x
    if (omega >= 1.45) {
      ctx.fillStyle = 'rgba(10, 32, 72, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.6, radius * 0.14), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawDayNightTerminator(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    oceanRx: number,
    oceanRy: number,
    state: SimState
  ): void {
    const omega = state.metrics.omega;
    // Terminator x-offset sweeps sinusoidally across the globe
    const sweep = Math.sin(state.terminatorPhase);
    const termX = cx + sweep * oceanRx * 0.72;

    // Night darkness is deepest & sharpest at 0.5x (long 48h freezing nights), softer/blurred at 4.0x
    const contrast = Math.max(0.16, Math.min(0.62, 0.56 - (omega - 0.5) * 0.11));

    ctx.save();
    const grad = ctx.createLinearGradient(termX - oceanRx * 0.25, cy, termX + oceanRx * 0.45, cy);
    if (omega < 0.85) {
      // Slow-spin thermal contrast: warm amber sun-baked side vs icy deep-indigo night side
      grad.addColorStop(0, 'rgba(255, 168, 66, 0.24)');
      grad.addColorStop(0.45, 'rgba(255, 120, 60, 0.05)');
      grad.addColorStop(0.62, `rgba(12, 26, 68, ${(contrast * 0.72).toFixed(2)})`);
      grad.addColorStop(1, `rgba(5, 14, 42, ${contrast.toFixed(2)})`);
    } else {
      grad.addColorStop(0, 'rgba(255, 220, 160, 0.06)');
      grad.addColorStop(0.48, 'rgba(6, 14, 34, 0)');
      grad.addColorStop(1, `rgba(4, 10, 28, ${contrast.toFixed(2)})`);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(cx - oceanRx - 2, cy - oceanRy - 2, oceanRx * 2 + 4, oceanRy * 2 + 4);
    ctx.restore();
  }

  private drawPolarStripWarning(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    atmoRy: number,
    strip: number,
    elapsed: number
  ): void {
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 7.5);
    const alpha = Math.min(0.9, (strip - 0.25) * 1.1 * (0.55 + 0.45 * pulse));
    ctx.save();
    ctx.strokeStyle = `rgba(255, 68, 102, ${alpha.toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);

    // North & South polar thinning alert arcs
    ctx.beginPath();
    ctx.arc(cx, cy - atmoRy * 0.85, 30, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy + atmoRy * 0.85, 30, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = `rgba(255, 118, 140, ${alpha.toFixed(2)})`;
    ctx.textAlign = 'left';
    ctx.fillText('POLAR ATMO STRIP', cx + 30, cy - atmoRy - 18);
    ctx.restore();
  }

  private drawThermalSwingCallout(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    state: SimState
  ): void {
    const swing = Math.round(state.metrics.tempSwingC);
    const tx = cx + rx * 0.62;
    const ty = cy + ry + 26;

    ctx.save();
    ctx.font = '700 11px "Space Mono", monospace';
    const text = `48H SWING  +${swing}°C / -${swing}°C`;
    const padX = 10;
    const w = ctx.measureText(text).width + padX * 2;
    const h = 22;

    ctx.fillStyle = 'rgba(12, 22, 42, 0.86)';
    ctx.strokeStyle = 'rgba(255, 184, 77, 0.72)';
    ctx.lineWidth = 1.2;
    this.roundRect(ctx, tx - w * 0.5, ty - h * 0.5, w, h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd07a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, tx, ty + 0.5);
    ctx.restore();
  }

  private drawCrossSectionLabels(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    oceanRx: number,
    atmoRx: number,
    state: SimState
  ): void {
    const labelX = Math.max(18, cx - atmoRx - 98);
    if (cx - labelX < rx + 26) return;

    const items: Array<{ label: string; tx: number; ty: number; ly: number; color: string }> = [
      {
        label: 'Atmosphere',
        tx: cx - atmoRx * 0.62,
        ty: cy - ry * 0.72,
        ly: cy - ry * 0.96,
        color: state.metrics.stripFactor > 0.35 ? '#ff7c94' : '#7ae8ff',
      },
      {
        label: state.metrics.omega >= 1.5 ? 'Ocean Bulge' : 'Ocean Layer',
        tx: cx - oceanRx * 0.9,
        ty: cy - ry * 0.38,
        ly: cy - ry * 0.62,
        color: '#38d8ff',
      },
      {
        label: 'Crust',
        tx: cx - rx * 0.96,
        ty: cy - ry * 0.14,
        ly: cy - ry * 0.3,
        color: '#9db4cc',
      },
      {
        label: 'Mantle',
        tx: cx - rx * 0.72,
        ty: cy + ry * 0.02,
        ly: cy + ry * 0.02,
        color: '#ff8a5b',
      },
      {
        label: 'Outer Core',
        tx: cx - rx * 0.38,
        ty: cy + ry * 0.2,
        ly: cy + ry * 0.36,
        color: '#ffb84d',
      },
      {
        label: 'Inner Core',
        tx: cx - rx * 0.12,
        ty: cy + ry * 0.08,
        ly: cy + ry * 0.7,
        color: '#fff2b0',
      },
    ];

    ctx.save();
    ctx.font = '600 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const textAnchorX = Math.max(88, labelX + 74);

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      ctx.strokeStyle = 'rgba(180, 224, 255, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(textAnchorX + 6, it.ly);
      ctx.lineTo(it.tx - 10, it.ly);
      ctx.lineTo(it.tx, it.ty);
      ctx.stroke();

      // Anchor dot on stratum
      ctx.fillStyle = it.color;
      ctx.beginPath();
      ctx.arc(it.tx, it.ty, 2.6, 0, Math.PI * 2);
      ctx.fill();

      // Label text with dark readability shadow
      ctx.fillStyle = 'rgba(4, 10, 24, 0.85)';
      ctx.fillText(it.label, textAnchorX + 1, it.ly + 1);
      ctx.fillStyle = it.color;
      ctx.fillText(it.label, textAnchorX, it.ly);
    }
    ctx.restore();
  }

  private drawGeostationarySatellite(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    orbitR: number,
    rx: number,
    state: SimState,
    showLabel: boolean
  ): void {
    // Geostationary satellite orbits at the exact same angular velocity as Earth!
    const satAngle = -0.45 + state.spinAngle;
    const sx = cx + Math.cos(satAngle) * orbitR;
    const sy = cy + Math.sin(satAngle) * orbitR;

    // Sub-satellite point on Earth's surface
    const ex = cx + Math.cos(satAngle) * rx;
    const ey = cy + Math.sin(satAngle) * rx * 0.88;

    ctx.save();
    // Glowing telemetry lock beam to Earth
    const beamGrad = ctx.createLinearGradient(sx, sy, ex, ey);
    beamGrad.addColorStop(0, 'rgba(56, 232, 255, 0.65)');
    beamGrad.addColorStop(1, 'rgba(56, 232, 255, 0.04)');
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 1.25;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw crisp vector satellite oriented radially toward Earth
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(satAngle + Math.PI / 2);

    // Solar panels (left & right blue wings)
    ctx.fillStyle = '#1b6be6';
    ctx.strokeStyle = '#74e0ff';
    ctx.lineWidth = 1;
    ctx.fillRect(-20, -3.5, 13, 7);
    ctx.strokeRect(-20, -3.5, 13, 7);
    ctx.fillRect(7, -3.5, 13, 7);
    ctx.strokeRect(7, -3.5, 13, 7);

    // Satellite bus
    ctx.fillStyle = '#e5f2ff';
    ctx.fillRect(-5, -5, 10, 10);
    ctx.strokeStyle = '#38e8ff';
    ctx.strokeRect(-5, -5, 10, 10);

    // Dish facing Earth (+Y in rotated frame is downward toward center)
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 8, 4.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Blinking telemetry beacon
    const blink = 0.55 + 0.45 * Math.sin(state.elapsedTime * 6);
    ctx.fillStyle = `rgba(56, 232, 255, ${blink.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(0, -8, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Inline altitude pill badge beside satellite
    if (showLabel) {
      const altStr = `GEO ${Math.round(state.metrics.geoAltitudeKm).toLocaleString('en-US')} km`;
      ctx.font = '700 10px "Space Mono", monospace';
      const tw = ctx.measureText(altStr).width + 12;
      const th = 18;
      // Place badge slightly outward so it never covers Earth
      let bx = sx + Math.cos(satAngle) * 28;
      let by = sy + Math.sin(satAngle) * 22;
      // Keep inside viewport bounds
      bx = Math.max(tw * 0.5 + 10, Math.min(this.width - 210 - tw * 0.5, bx));
      by = Math.max(66, Math.min(this.height - 108, by));

      ctx.fillStyle = 'rgba(7, 16, 34, 0.84)';
      ctx.strokeStyle = 'rgba(56, 232, 255, 0.52)';
      ctx.lineWidth = 1;
      this.roundRect(ctx, bx - tw * 0.5, by - th * 0.5, tw, th, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#9ef4ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(altStr, bx, by + 0.5);
    }

    ctx.restore();
  }

  private drawGaleVignette(
    ctx: CanvasRenderingContext2D,
    intensity: number,
    elapsed: number
  ): void {
    const pulse = 0.72 + 0.28 * Math.sin(elapsed * 9);
    const alpha = Math.min(0.42, intensity * 0.4 * pulse);
    ctx.save();
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.5,
      Math.min(this.width, this.height) * 0.34,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.68
    );
    grad.addColorStop(0, 'rgba(255, 59, 92, 0)');
    grad.addColorStop(1, `rgba(255, 48, 86, ${alpha.toFixed(2)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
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
