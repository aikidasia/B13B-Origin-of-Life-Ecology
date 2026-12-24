import {
  DEEP_RETURN_LABRADOR,
  DEEP_RETURN_PRIMARY,
  LAND_POLYGONS,
  LonLat,
  MID_ATLANTIC_RIDGE,
  REGION_STATIONS,
  SINK_ZONES,
  SURFACE_WARM_GYRE,
  SURFACE_WARM_IRMINGER,
  SURFACE_WARM_PRIMARY,
} from './geoData';
import { SimControls, SimState } from './types';

interface Vec2 {
  x: number;
  y: number;
}

interface FlowParticle {
  t: number;
  speedMul: number;
  lateralOffset: number;
  size: number;
  pathIndex: number;
}

interface RippleWave {
  lon: number;
  lat: number;
  age: number;
  maxAge: number;
}

interface FrostCrystal {
  lon: number;
  lat: number;
  radius: number;
  rot: number;
  threshold: number;
}

/** Sample a smooth Catmull-Rom spline in [lon, lat] space */
function sampleSpline(points: LonLat[], samplesPerSeg = 14): LonLat[] {
  if (points.length < 2) return points;
  const out: LonLat[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    for (let s = 0; s < samplesPerSeg; s++) {
      const t = s / samplesPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const lon =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const lat =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([lon, lat]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

export class OceanMapRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private consoleReservedRight = 300;
  private time = 0;

  // Pre-sampled smooth current splines in lon/lat
  private surfacePaths: LonLat[][];
  private deepPaths: LonLat[][];
  private ridgePath: LonLat[];

  // Particles
  private surfaceParticles: FlowParticle[] = [];
  private deepParticles: FlowParticle[] = [];
  private ripples: RippleWave[] = [];
  private frostCrystals: FrostCrystal[] = [];
  private hoveredStationId: string | null = null;

  // Map geographic bounds
  private readonly minLon = -96;
  private readonly maxLon = 36;
  private readonly minLat = -24;
  private readonly maxLat = 78;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;

    this.surfacePaths = [
      sampleSpline(SURFACE_WARM_PRIMARY, 16),
      sampleSpline(SURFACE_WARM_GYRE, 14),
      sampleSpline(SURFACE_WARM_IRMINGER, 14),
    ];
    this.deepPaths = [
      sampleSpline(DEEP_RETURN_PRIMARY, 16),
      sampleSpline(DEEP_RETURN_LABRADOR, 14),
    ];
    this.ridgePath = sampleSpline(MID_ATLANTIC_RIDGE, 10);

    this.initParticles();
    this.initFrostCrystals();
    this.resize();
  }

  private initParticles(): void {
    // Deterministic seeded PRNG so visuals are rich and consistent
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // 145 warm surface current particles
    for (let i = 0; i < 145; i++) {
      const pathIndex = i < 95 ? 0 : i < 125 ? 1 : 2;
      this.surfaceParticles.push({
        t: rand(),
        speedMul: 0.78 + rand() * 0.45,
        lateralOffset: (rand() - 0.5) * 16,
        size: 1.8 + rand() * 2.2,
        pathIndex,
      });
    }

    // 115 deep sapphire return particles
    for (let i = 0; i < 115; i++) {
      const pathIndex = i < 92 ? 0 : 1;
      this.deepParticles.push({
        t: rand(),
        speedMul: 0.72 + rand() * 0.42,
        lateralOffset: (rand() - 0.5) * 14,
        size: 1.6 + rand() * 2.0,
        pathIndex,
      });
    }
  }

  private initFrostCrystals(): void {
    let seed = 9001;
    const rand = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    // Spread crystals over Northern Europe, UK, Iceland, North Atlantic
    for (let i = 0; i < 42; i++) {
      const lon = -26 + rand() * 54;
      const lat = 48 + rand() * 24;
      this.frostCrystals.push({
        lon,
        lat,
        radius: 9 + rand() * 17,
        rot: rand() * Math.PI,
        threshold: rand() * 0.75,
      });
    }
  }

  public setConsoleReservedRight(px: number): void {
    this.consoleReservedRight = px;
  }

  public setHoveredStation(id: string | null): void {
    this.hoveredStationId = id;
  }

  public spawnRipple(lon: number, lat: number): void {
    this.ripples.push({ lon, lat, age: 0, maxAge: 1.8 });
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
  }

  /** Project [lon, lat] into canvas CSS pixel coordinates with Mercator-like aesthetic compression */
  public project(lon: number, lat: number): Vec2 {
    const padLeft = 18;
    const padRight = this.consoleReservedRight > 0 ? this.consoleReservedRight + 16 : 18;
    const padTop = 64;
    const padBottom = 18;

    const availW = Math.max(220, this.width - padLeft - padRight);
    const availH = Math.max(180, this.height - padTop - padBottom);

    const normX = (lon - this.minLon) / (this.maxLon - this.minLon);
    // Gentle non-linear latitude scaling for sleek cartographic Atlantic look
    const latToY = (deg: number) => Math.sin((deg * Math.PI) / 180) * 0.55 + (deg / 90) * 0.45;
    const yMin = latToY(this.minLat);
    const yMax = latToY(this.maxLat);
    const normY = 1 - (latToY(lat) - yMin) / (yMax - yMin);

    return {
      x: padLeft + normX * availW,
      y: padTop + normY * availH,
    };
  }

  public hitTestMap(clientX: number, clientY: number): { stationId?: string; isSink?: boolean } {
    // Check stations first
    for (const st of REGION_STATIONS) {
      const p = this.project(st.lon, st.lat);
      const dist = Math.hypot(clientX - p.x, clientY - p.y);
      if (dist <= 26) {
        return { stationId: st.id, isSink: st.id === 'gin-seas' };
      }
    }
    // Check GIN Seas downwelling zone
    const sink = SINK_ZONES[0];
    const sp = this.project(sink.lon, sink.lat);
    if (Math.hypot(clientX - sp.x, clientY - sp.y) <= 46) {
      return { stationId: 'gin-seas', isSink: true };
    }
    return {};
  }

  public render(dt: number, state: SimState, controls: SimControls): void {
    const speedMul = state.screen === 'playing' ? Math.max(0.15, controls.timeSpeed) : 1;
    this.time += dt * speedMul;

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawOceanBackdrop(ctx, state);
    this.drawGraticuleAndBathymetry(ctx);
    this.drawLandmasses(ctx, state);
    this.drawSahelDrought(ctx, state);
    this.drawGlacialMeltPlume(ctx, controls);
    this.drawDeepReturnStreams(ctx, dt * speedMul, state);
    this.drawSurfaceWarmStreams(ctx, dt * speedMul, state, controls);
    this.drawDownwellingSinks(ctx, state);
    this.drawWeatherAndRainfall(ctx, state);
    this.drawFreezeOverlay(ctx, state);
    this.drawRipples(ctx, dt);
    this.drawRegionStations(ctx, state);

    ctx.restore();
  }

  private drawOceanBackdrop(ctx: CanvasRenderingContext2D, state: SimState): void {
    const grad = ctx.createRadialGradient(
      this.width * 0.42,
      this.height * 0.46,
      40,
      this.width * 0.45,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.85
    );
    grad.addColorStop(0, '#071b33');
    grad.addColorStop(0.55, '#041022');
    grad.addColorStop(1, '#020711');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle cold cyan atmosphere wash during Sudden Freeze Event
    if (state.freezeLevel > 0.05) {
      const fGrad = ctx.createRadialGradient(
        this.width * 0.52,
        this.height * 0.25,
        20,
        this.width * 0.52,
        this.height * 0.28,
        this.width * 0.48
      );
      fGrad.addColorStop(0, `rgba(165, 243, 252, ${0.18 * state.freezeLevel})`);
      fGrad.addColorStop(1, 'rgba(165, 243, 252, 0)');
      ctx.fillStyle = fGrad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  private drawGraticuleAndBathymetry(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;

    // Longitude lines every 20°
    for (let lon = -80; lon <= 20; lon += 20) {
      const top = this.project(lon, this.maxLat);
      const bot = this.project(lon, this.minLat);
      ctx.beginPath();
      ctx.moveTo(top.x, top.y);
      ctx.lineTo(bot.x, bot.y);
      ctx.stroke();
    }

    // Latitude lines every 15° (with equator dashed)
    for (let lat = -15; lat <= 75; lat += 15) {
      const left = this.project(this.minLon, lat);
      const right = this.project(this.maxLon, lat);
      ctx.save();
      if (lat === 0) {
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.22)';
        ctx.setLineDash([6, 6]);
      }
      ctx.beginPath();
      ctx.moveTo(left.x, left.y);
      ctx.lineTo(right.x, right.y);
      ctx.stroke();
      ctx.restore();

      // Subtle latitude label on left edge
      ctx.fillStyle = 'rgba(134, 168, 201, 0.45)';
      ctx.font = '10px "Space Mono", monospace';
      const label = lat === 0 ? 'EQ' : lat > 0 ? `${lat}°N` : `${Math.abs(lat)}°S`;
      ctx.fillText(label, left.x + 4, left.y - 4);
    }

    // Mid-Atlantic Ridge bathymetric vector spine
    ctx.beginPath();
    this.ridgePath.forEach((pt, idx) => {
      const p = this.project(pt[0], pt[1]);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawLandmasses(ctx: CanvasRenderingContext2D, state: SimState): void {
    ctx.save();
    for (const poly of LAND_POLYGONS) {
      ctx.beginPath();
      poly.points.forEach((pt, idx) => {
        const p = this.project(pt[0], pt[1]);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();

      // Dynamic landmass fill: Greenland is icy slate; Northern Europe shifts toward frost blue during freeze
      if (poly.isGreenland) {
        ctx.fillStyle = '#18324a';
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.65)';
      } else if (poly.isNorthEurope && state.freezeLevel > 0.05) {
        const f = state.freezeLevel;
        const r = Math.round(14 + f * 30);
        const g = Math.round(30 + f * 65);
        const b = Math.round(48 + f * 82);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.strokeStyle = `rgba(165, 243, 252, ${0.42 + f * 0.5})`;
      } else {
        ctx.fillStyle = '#0d1f35';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
      }

      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Subtle outer coastal shelf glow
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Clean geographic region watermarks
    ctx.fillStyle = 'rgba(134, 168, 201, 0.36)';
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    const labels: Array<[string, number, number]> = [
      ['NORTH AMERICA', -78, 46],
      ['GREENLAND', -41, 72],
      ['EUROPE', 14, 52],
      ['AFRICA', 8, 22],
      ['SOUTH AMERICA', -58, -10],
      ['NORTH ATLANTIC', -36, 33],
    ];
    for (const [text, lon, lat] of labels) {
      const p = this.project(lon, lat);
      ctx.fillText(text, p.x, p.y);
    }
    ctx.restore();
  }

  private drawSahelDrought(ctx: CanvasRenderingContext2D, state: SimState): void {
    if (state.sahelRainPct >= 82) return;
    const droughtIntensity = Math.min(1, (82 - state.sahelRainPct) / 42);
    const center = this.project(-4, 14.5);
    const rx = 86;
    const ry = 30;

    ctx.save();
    const grad = ctx.createRadialGradient(center.x, center.y, 8, center.x, center.y, rx);
    grad.addColorStop(0, `rgba(245, 158, 11, ${0.38 * droughtIntensity})`);
    grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    if (droughtIntensity > 0.25) {
      ctx.fillStyle = `rgba(251, 191, 36, ${0.75 * droughtIntensity})`;
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SAHEL DRYING', center.x, center.y + 3);
    }
    ctx.restore();
  }

  private drawGlacialMeltPlume(ctx: CanvasRenderingContext2D, controls: SimControls): void {
    const meltRatio = controls.iceMelt / 0.5;
    if (meltRatio < 0.04) return;

    const origin = this.project(-30, 66);
    const maxR = 24 + meltRatio * 125;

    ctx.save();
    const grad = ctx.createRadialGradient(origin.x, origin.y, 4, origin.x, origin.y, maxR);
    grad.addColorStop(0, `rgba(165, 243, 252, ${0.42 * meltRatio})`);
    grad.addColorStop(0.55, `rgba(103, 232, 249, ${0.2 * meltRatio})`);
    grad.addColorStop(1, 'rgba(103, 232, 249, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, maxR, 0, Math.PI * 2);
    ctx.fill();

    // Animated freshwater filament arcs drifting into the GIN Seas
    ctx.strokeStyle = `rgba(165, 243, 252, ${0.35 * meltRatio})`;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      const phase = ((this.time * 0.45 + i * 0.33) % 1);
      const r = 16 + phase * maxR * 0.92;
      ctx.globalAlpha = (1 - phase) * meltRatio * 0.65;
      ctx.beginPath();
      ctx.arc(origin.x, origin.y, r, -0.35, 1.35);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDeepReturnStreams(ctx: CanvasRenderingContext2D, dt: number, state: SimState): void {
    const flowNorm = Math.max(0.06, state.amocSv / 18.2);
    const alpha = Math.min(1, 0.25 + flowNorm * 0.72);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Glowing sapphire deep-return ribbons
    for (let pIdx = 0; pIdx < this.deepPaths.length; pIdx++) {
      const path = this.deepPaths[pIdx];
      const isPrimary = pIdx === 0;
      const baseW = (isPrimary ? 11 : 6.5) * (0.45 + flowNorm * 0.65);

      ctx.beginPath();
      path.forEach((pt, idx) => {
        const p = this.project(pt[0], pt[1]);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });

      // Outer abyssal glow
      ctx.strokeStyle = `rgba(37, 99, 235, ${0.22 * alpha})`;
      ctx.lineWidth = baseW * 2.1;
      ctx.stroke();

      // Core sapphire vector ribbon
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.52 * alpha})`;
      ctx.lineWidth = baseW * 0.7;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -this.time * 32 * flowNorm;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Animated abyssal particles flowing southward
    ctx.globalCompositeOperation = 'lighter';
    for (const part of this.deepParticles) {
      part.t = (part.t + dt * (0.045 + flowNorm * 0.14) * part.speedMul) % 1;
      const path = this.deepPaths[part.pathIndex];
      const { pos, dir } = this.samplePathScreen(path, part.t);
      const nx = -dir.y;
      const ny = dir.x;
      const px = pos.x + nx * part.lateralOffset * 0.65;
      const py = pos.y + ny * part.lateralOffset * 0.65;

      const tailLen = (6 + flowNorm * 12) * part.speedMul;
      ctx.strokeStyle = `rgba(96, 165, 250, ${0.35 + 0.55 * alpha})`;
      ctx.lineWidth = part.size;
      ctx.beginPath();
      ctx.moveTo(px - dir.x * tailLen, py - dir.y * tailLen);
      ctx.lineTo(px, py);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawSurfaceWarmStreams(
    ctx: CanvasRenderingContext2D,
    dt: number,
    state: SimState,
    controls: SimControls
  ): void {
    const flowNorm = Math.max(0.05, state.amocSv / 18.2);
    const windBoost = 0.72 + controls.surfaceWinds * 0.28;
    const intensity = Math.min(1.15, flowNorm * windBoost);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let pIdx = 0; pIdx < this.surfacePaths.length; pIdx++) {
      const path = this.surfacePaths[pIdx];
      const isPrimary = pIdx === 0;
      const baseW = (isPrimary ? 12.5 : 6.5) * (0.38 + flowNorm * 0.72);

      // Color shifts from blazing crimson/amber (healthy) to dim muted violet-amber (stalled)
      const glowColor =
        flowNorm > 0.35
          ? `rgba(255, 59, 92, ${0.18 + 0.22 * flowNorm})`
          : `rgba(180, 83, 120, ${0.14 + 0.16 * flowNorm})`;
      const coreColor =
        flowNorm > 0.35
          ? `rgba(255, 110, 84, ${0.42 + 0.48 * flowNorm})`
          : `rgba(217, 119, 130, ${0.28 + 0.3 * flowNorm})`;

      ctx.beginPath();
      path.forEach((pt, idx) => {
        const p = this.project(pt[0], pt[1]);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });

      // Outer crimson bloom
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = baseW * 2.3;
      ctx.stroke();

      // Bright warm core ribbon
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = baseW * 0.62;
      ctx.stroke();
    }

    // Glowing surface flow streaks
    ctx.globalCompositeOperation = 'lighter';
    for (const part of this.surfaceParticles) {
      part.t = (part.t + dt * (0.04 + intensity * 0.17) * part.speedMul) % 1;
      const path = this.surfacePaths[part.pathIndex];
      const { pos, dir } = this.samplePathScreen(path, part.t);
      const nx = -dir.y;
      const ny = dir.x;
      const px = pos.x + nx * part.lateralOffset * 0.65;
      const py = pos.y + ny * part.lateralOffset * 0.65;

      const tailLen = (7 + intensity * 16) * part.speedMul;
      // Warm amber at tropics cooling toward crimson-rose near subpolar sink
      const warmMix = 1 - part.t;
      const r = 255;
      const g = Math.round(62 + warmMix * 125 * Math.min(1, flowNorm + 0.2));
      const b = Math.round(70 + (1 - warmMix) * 75);
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.32 + 0.62 * Math.min(1, flowNorm + 0.15)})`;
      ctx.lineWidth = part.size;
      ctx.beginPath();
      ctx.moveTo(px - dir.x * tailLen, py - dir.y * tailLen);
      ctx.lineTo(px, py);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDownwellingSinks(ctx: CanvasRenderingContext2D, state: SimState): void {
    const flowNorm = Math.max(0.05, state.amocSv / 18.2);

    ctx.save();
    for (const sink of SINK_ZONES) {
      const p = this.project(sink.lon, sink.lat);
      const baseR = (sink.primary ? 28 : 17) * (0.45 + flowNorm * 0.65 + state.pulseBoost * 0.35);

      // Abyssal plunge halo
      const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, baseR * 1.45);
      if (state.status === 'collapsed') {
        grad.addColorStop(0, 'rgba(165, 243, 252, 0.45)');
        grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.15)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      } else {
        grad.addColorStop(0, 'rgba(37, 99, 235, 0.85)');
        grad.addColorStop(0.45, 'rgba(56, 189, 248, 0.45)');
        grad.addColorStop(0.75, 'rgba(255, 77, 109, 0.22)');
        grad.addColorStop(1, 'rgba(37, 99, 235, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, baseR * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Pulsing inward-contracting depth rings (visualizing sinking water!)
      const ringCount = sink.primary ? 3 : 2;
      for (let i = 0; i < ringCount; i++) {
        const phase = ((this.time * (0.45 + flowNorm * 0.85) + i / ringCount) % 1);
        const r = baseR * (1.18 - phase * 0.92);
        ctx.strokeStyle =
          phase < 0.45
            ? `rgba(255, 95, 118, ${(1 - phase) * 0.65 * flowNorm})`
            : `rgba(56, 189, 248, ${phase * 0.85})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(2, r), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Spiraling vector arcs
      const spin = this.time * (0.8 + flowNorm * 2.4);
      ctx.strokeStyle = state.status === 'collapsed' ? 'rgba(165, 243, 252, 0.5)' : 'rgba(125, 211, 252, 0.8)';
      ctx.lineWidth = 1.6;
      for (let a = 0; a < 3; a++) {
        const startA = spin + (a * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, baseR * 0.55, startA, startA + 0.9);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private drawWeatherAndRainfall(ctx: CanvasRenderingContext2D, state: SimState): void {
    ctx.save();

    // 1. ITCZ Tropical Rain Belt spanning equatorial Atlantic
    const leftPt = this.project(-52, state.itczLatDeg);
    const rightPt = this.project(-8, state.itczLatDeg + 1.5);
    const midX = (leftPt.x + rightPt.x) * 0.5;
    const midY = (leftPt.y + rightPt.y) * 0.5;

    ctx.beginPath();
    ctx.moveTo(leftPt.x, leftPt.y);
    ctx.quadraticCurveTo(midX, midY - 10, rightPt.x, rightPt.y);
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.24)';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(45, 212, 191, 0.72)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = this.time * 18;
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated diagonal rain streaks inside the ITCZ band
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) {
      const frac = i / 15;
      const rx = leftPt.x + (rightPt.x - leftPt.x) * frac;
      const ry = leftPt.y + (rightPt.y - leftPt.y) * frac - 6 + Math.sin(frac * Math.PI) * -5;
      const dropPhase = (this.time * 1.9 + i * 0.27) % 1;
      const dy = dropPhase * 14;
      ctx.beginPath();
      ctx.moveTo(rx - 2, ry + dy - 5);
      ctx.lineTo(rx + 2, ry + dy + 2);
      ctx.stroke();
    }

    // ITCZ label
    ctx.fillStyle = 'rgba(94, 234, 212, 0.85)';
    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    const latLabel = state.itczLatDeg >= 0 ? `${state.itczLatDeg.toFixed(1)}°N` : `${Math.abs(state.itczLatDeg).toFixed(1)}°S`;
    ctx.fillText(`ITCZ RAIN BELT (${latLabel})`, midX, midY - 16);

    // 2. European Atlantic Storm Track (visible when AMOC is delivering warm moisture)
    if (state.europeRainIntensity > 0.35 && state.freezeLevel < 0.7) {
      const stormAlpha = Math.min(0.65, (state.europeRainIntensity - 0.25) * (1 - state.freezeLevel * 0.7));
      const p1 = this.project(-28, 50);
      const p2 = this.project(-4, 56);
      const p3 = this.project(14, 60);
      ctx.strokeStyle = `rgba(186, 230, 253, ${stormAlpha * 0.55})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = -this.time * 26;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.quadraticCurveTo(p2.x, p2.y - 12, p3.x, p3.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  private drawFreezeOverlay(ctx: CanvasRenderingContext2D, state: SimState): void {
    if (state.freezeLevel <= 0.04) return;
    const f = state.freezeLevel;

    ctx.save();
    // Translucent sea-ice / frost sheet expanding from Iceland across UK & Scandinavia
    const center = this.project(2, 60);
    const rx = (55 + f * 155) * (this.width / 1280);
    const ry = (38 + f * 105) * (this.height / 720);

    const grad = ctx.createRadialGradient(center.x, center.y, 12, center.x, center.y, Math.max(rx, ry));
    grad.addColorStop(0, `rgba(186, 246, 255, ${0.34 * f})`);
    grad.addColorStop(0.6, `rgba(103, 232, 249, ${0.18 * f})`);
    grad.addColorStop(1, 'rgba(103, 232, 249, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, rx, ry, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Crystalline hex-frost vector nodes
    for (const c of this.frostCrystals) {
      if (f < c.threshold) continue;
      const localAlpha = Math.min(1, (f - c.threshold) / 0.25);
      const p = this.project(c.lon, c.lat);
      const r = c.radius * (0.6 + 0.4 * localAlpha);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(c.rot + Math.sin(this.time * 0.6 + c.lon) * 0.05);
      ctx.strokeStyle = `rgba(207, 250, 254, ${0.55 * localAlpha})`;
      ctx.lineWidth = 1.1;

      // Draw crisp 6-point vector ice crystal
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.stroke();

      // Inner hexagon ring
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        const hx = Math.cos(ang) * r * 0.5;
        const hy = Math.sin(ang) * r * 0.5;
        if (k === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    if (f > 0.55) {
      const lblPt = this.project(4, 62);
      ctx.fillStyle = `rgba(224, 249, 255, ${0.95 * f})`;
      ctx.font = '700 13px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ARCTIC FREEZE ZONE', lblPt.x, lblPt.y);
    }

    ctx.restore();
  }

  private drawRipples(ctx: CanvasRenderingContext2D, dt: number): void {
    if (this.ripples.length === 0) return;
    ctx.save();
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.age += dt;
      if (rp.age >= rp.maxAge) {
        this.ripples.splice(i, 1);
        continue;
      }
      const prog = rp.age / rp.maxAge;
      const p = this.project(rp.lon, rp.lat);
      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - prog) * 0.9})`;
      ctx.lineWidth = 2.5 * (1 - prog * 0.5);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 12 + prog * 95, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRegionStations(ctx: CanvasRenderingContext2D, state: SimState): void {
    ctx.save();
    for (const st of REGION_STATIONS) {
      const p = this.project(st.lon, st.lat);
      const isSelected = state.selectedRegionId === st.id;
      const isHovered = this.hoveredStationId === st.id;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 3.2 + st.lon);

      // Outer ring
      ctx.strokeStyle = isSelected
        ? '#ffffff'
        : isHovered
          ? 'rgba(165, 243, 252, 0.9)'
          : 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = isSelected ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, (isSelected ? 10 : 7) + pulse * 2.5, 0, Math.PI * 2);
      ctx.stroke();

      // Core beacon dot
      ctx.fillStyle = isSelected ? '#38bdf8' : '#e2f1ff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, isSelected ? 4.2 : 3.0, 0, Math.PI * 2);
      ctx.fill();

      // Compact tag
      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.textAlign = 'left';
      const tag = st.id === 'gin-seas' ? 'SINK PUMP' : st.id === 'north-europe' ? 'N. EUROPE' : st.id === 'gulf-stream' ? 'GULF STREAM' : 'ITCZ / SAHEL';
      const tw = ctx.measureText(tag).width + 10;
      const bx = p.x + 12;
      const by = p.y - 9;

      ctx.fillStyle = isSelected ? 'rgba(14, 42, 76, 0.92)' : 'rgba(5, 14, 28, 0.78)';
      ctx.strokeStyle = isSelected ? 'rgba(56, 189, 248, 0.85)' : 'rgba(56, 189, 248, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 17, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isSelected ? '#ffffff' : '#bae6fd';
      ctx.fillText(tag, bx + 5, by + 12);
    }
    ctx.restore();
  }

  private samplePathScreen(path: LonLat[], t: number): { pos: Vec2; dir: Vec2 } {
    const fIdx = t * (path.length - 1);
    const i0 = Math.floor(fIdx);
    const i1 = Math.min(path.length - 1, i0 + 1);
    const frac = fIdx - i0;

    const lon = path[i0][0] + (path[i1][0] - path[i0][0]) * frac;
    const lat = path[i0][1] + (path[i1][1] - path[i0][1]) * frac;
    const pos = this.project(lon, lat);

    const nextIdx = Math.min(path.length - 1, i0 + 1);
    const prevIdx = Math.max(0, nextIdx - 1);
    const pA = this.project(path[prevIdx][0], path[prevIdx][1]);
    const pB = this.project(path[nextIdx][0], path[nextIdx][1]);
    const dx = pB.x - pA.x;
    const dy = pB.y - pA.y;
    const len = Math.hypot(dx, dy) || 1;
    return { pos, dir: { x: dx / len, y: dy / len } };
  }
}
