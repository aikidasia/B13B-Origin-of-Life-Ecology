import {
  CHICXULUB_LAT,
  CHICXULUB_LON,
  CONTINENT_POLYGONS,
  FOSSIL_SITES,
} from '../data/worldGeo';
import type { ChicxulubSim } from '../sim/simulation';

interface SmokeParticle {
  lat: number;
  lon: number;
  vLat: number;
  vLon: number;
  size: number;
  seed: number;
}

interface EjectaArc {
  targetLat: number;
  targetLon: number;
  phaseOffset: number;
  peakAlt: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  visible: boolean;
}

const DEG2RAD = Math.PI / 180;

export class GlobeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sim: ChicxulubSim;

  private width = 1280;
  private height = 720;
  private dpr = 1;

  // Orthographic camera center (degrees), initially centered on Chicxulub
  private centerLat = CHICXULUB_LAT;
  private centerLon = CHICXULUB_LON;
  private targetLat = CHICXULUB_LAT;
  private targetLon = CHICXULUB_LON;
  private zoom = 1.0;

  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  private smokeParticles: SmokeParticle[] = [];
  private ejectaArcs: EjectaArc[] = [];
  private stars: { x: number; y: number; r: number; a: number }[] = [];
  private clock = 0;

  private onFossilClick: (siteId: string) => void;
  private projectedFossils: { id: string; x: number; y: number; unlocked: boolean }[] = [];

  constructor(
    canvas: HTMLCanvasElement,
    sim: ChicxulubSim,
    onFossilClick: (siteId: string) => void,
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D Canvas context unavailable');
    this.ctx = ctx;
    this.sim = sim;
    this.onFossilClick = onFossilClick;

    this.initParticles();
    this.bindPointerEvents();
    this.resize();
  }

  private initParticles(): void {
    // Background starfield
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 1.3,
        a: 0.15 + Math.random() * 0.45,
      });
    }

    // 260 dark sulfate & smoke cloud particles expanding outward from Yucatan
    for (let i = 0; i < 260; i++) {
      const spread = Math.random();
      const lat = -72 + Math.random() * 144;
      const lon = -180 + Math.random() * 360;
      this.smokeParticles.push({
        lat,
        lon,
        vLat: (Math.random() - 0.5) * 2.2,
        vLon: 3.5 + Math.random() * 6.5, // prevailing stratospheric zonal winds
        size: 16 + spread * 34,
        seed: Math.random() * Math.PI * 2,
      });
    }

    // 32 ballistic superheated rock-rain ejecta arcs radiating globally
    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const distDeg = 22 + Math.random() * 110;
      const tLat = Math.max(-75, Math.min(78, CHICXULUB_LAT + Math.sin(angle) * distDeg * 0.72));
      const tLon = CHICXULUB_LON + Math.cos(angle) * distDeg;
      this.ejectaArcs.push({
        targetLat: tLat,
        targetLon: tLon,
        phaseOffset: Math.random(),
        peakAlt: 0.18 + Math.random() * 0.28,
      });
    }
  }

  private bindPointerEvents(): void {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragMoved = false;
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.targetLon -= dx * 0.28 / this.zoom;
      this.targetLat = Math.max(-75, Math.min(75, this.targetLat + dy * 0.28 / this.zoom));
    });

    const endDrag = (e: PointerEvent) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (!this.dragMoved) {
        this.hitTestFossils(e.clientX, e.clientY);
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.09 : 0.09;
        this.zoom = Math.max(0.75, Math.min(1.85, this.zoom + delta));
      },
      { passive: false },
    );
  }

  private hitTestFossils(clientX: number, clientY: number): void {
    for (const f of this.projectedFossils) {
      if (!f.unlocked) continue;
      if (Math.hypot(clientX - f.x, clientY - f.y) <= 22) {
        this.onFossilClick(f.id);
        return;
      }
    }
  }

  centerOnCrater(): void {
    this.targetLat = CHICXULUB_LAT;
    this.targetLon = CHICXULUB_LON;
    this.zoom = 1.05;
  }

  focusOnCoord(lat: number, lon: number): void {
    this.targetLat = Math.max(-70, Math.min(70, lat));
    this.targetLon = lon;
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  private getGlobeGeometry(): { cx: number; cy: number; r: number } {
    // Slightly shift globe left on wide screens so it sits balanced beside the right science panel
    const panelOffset = this.width >= 940 ? -115 : this.width >= 740 ? -80 : 0;
    const cx = this.width * 0.5 + panelOffset;
    const cy = this.height * 0.49;
    const minDim = Math.min(this.width * (this.width >= 940 ? 0.68 : 0.85), this.height * 0.72);
    const r = Math.max(95, minDim * 0.46 * this.zoom);
    return { cx, cy, r };
  }

  private project(
    latDeg: number,
    lonDeg: number,
    cx: number,
    cy: number,
    r: number,
    altScale = 1,
  ): ProjectedPoint {
    const phi = latDeg * DEG2RAD;
    const lam = lonDeg * DEG2RAD;
    const phi0 = this.centerLat * DEG2RAD;
    const lam0 = this.centerLon * DEG2RAD;

    const dLam = lam - lam0;
    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);
    const cosPhi0 = Math.cos(phi0);
    const sinPhi0 = Math.sin(phi0);

    const z = sinPhi0 * sinPhi + cosPhi0 * cosPhi * Math.cos(dLam);
    const x = cx + r * altScale * cosPhi * Math.sin(dLam);
    const y = cy - r * altScale * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * Math.cos(dLam));

    return { x, y, z, visible: z >= -0.05 };
  }

  render(dtSeconds: number): void {
    this.clock += dtSeconds;

    // Gentle camera smoothing + slow title-screen rotation
    if (this.sim.screen === 'title' && !this.isDragging) {
      this.targetLon += dtSeconds * 4.5;
    }
    this.centerLat += (this.targetLat - this.centerLat) * Math.min(1, dtSeconds * 7);
    this.centerLon += (this.targetLon - this.centerLon) * Math.min(1, dtSeconds * 7);

    // Drift smoke particles
    const windSpeed = this.sim.paused ? 0.25 : 1.0 * this.sim.speed;
    for (const p of this.smokeParticles) {
      p.lon += p.vLon * dtSeconds * windSpeed;
      if (p.lon > 180) p.lon -= 360;
      p.lat += Math.sin(this.clock * 0.4 + p.seed) * p.vLat * dtSeconds * 0.4;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep Obsidian Space Backdrop
    const bgGrad = ctx.createRadialGradient(
      this.width * 0.45,
      this.height * 0.48,
      40,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.78,
    );
    bgGrad.addColorStop(0, '#181410');
    bgGrad.addColorStop(0.5, '#0d0d11');
    bgGrad.addColorStop(1, '#070709');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle stars
    for (const s of this.stars) {
      const twinkle = s.a * (0.75 + 0.25 * Math.sin(this.clock * 1.4 + s.x * 40));
      ctx.fillStyle = `rgba(251, 191, 36, ${twinkle.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const { cx, cy, r } = this.getGlobeGeometry();
    const t = this.sim.timeline;
    const sulfateFrac = this.sim.metrics.sulfateIndex / 100;
    const deflected = this.sim.deflectionPct >= 100;

    // 2. Outer Golden-Amber Atmospheric Limb Halo
    const haloGrad = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.18);
    if (deflected) {
      haloGrad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
      haloGrad.addColorStop(0.55, 'rgba(245, 158, 11, 0.14)');
      haloGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
    } else {
      haloGrad.addColorStop(0, `rgba(245, 158, 11, ${(0.38 - sulfateFrac * 0.16).toFixed(2)})`);
      haloGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.12)');
      haloGrad.addColorStop(1, 'rgba(9, 9, 11, 0)');
    }
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // 3. Clip to Globe Sphere
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Ocean Base Fill (Obsidian-Slate with subtle golden specular)
    const oceanGrad = ctx.createRadialGradient(
      cx - r * 0.28,
      cy - r * 0.25,
      r * 0.1,
      cx,
      cy,
      r,
    );
    oceanGrad.addColorStop(0, '#1e1b16');
    oceanGrad.addColorStop(0.65, '#121216');
    oceanGrad.addColorStop(1, '#09090b');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // 4. Crisp Latitude / Longitude Graticule
    this.drawGraticule(ctx, cx, cy, r);

    // 5. Vector Continents (Golden-Amber Infographic Outlines & Obsidian Fill)
    this.drawContinents(ctx, cx, cy, r, t, sulfateFrac, deflected);

    // 6. Mega-Tsunami Wave Fronts (Phase II: Hours)
    if (!deflected && t >= 14 && t <= 62) {
      this.drawTsunamiFronts(ctx, cx, cy, r, t);
    }

    // 7. Expanding Shockwave Rings from Chicxulub (Phase I & Title Preview)
    const showPreviewWave = this.sim.screen === 'title';
    if ((!deflected && t > 0.2 && t <= 55) || showPreviewWave) {
      this.drawShockwaveRings(ctx, cx, cy, r, showPreviewWave ? ((this.clock * 7) % 24) + 1 : t);
    }

    // 8. Wildfire Hotspots across continents during Hours -> Months
    if (!deflected && t >= 26 && t <= 78) {
      this.drawWildfires(ctx, cx, cy, r, t);
    }

    // 9. Thick Dark Sulfate & Smoke Particle Fog swallowing continents
    if (!deflected && sulfateFrac > 0.04) {
      this.drawSulfateFog(ctx, cx, cy, r, sulfateFrac);
    }

    // 10. Crater Epicenter Reticle
    this.drawCraterMarker(ctx, cx, cy, r, t, deflected);

    // Inner spherical rim shadow
    const rimGrad = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
    rimGrad.addColorStop(0, 'rgba(0,0,0,0)');
    rimGrad.addColorStop(1, 'rgba(0,0,0,0.58)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    ctx.restore(); // End globe clip

    // 11. Crisp Golden-Amber Globe Rim Stroke
    ctx.strokeStyle = deflected ? 'rgba(56, 189, 248, 0.7)' : 'rgba(245, 158, 11, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // 12. Ballistic Superheated Rock-Rain / Ejecta Arcs (drawn above limb!)
    if (!deflected && t >= 10 && t <= 58) {
      this.drawEjectaArcs(ctx, cx, cy, r, t);
    }

    // 13. Incoming Bolide or Deflected Timeline Fracture Asteroid Trajectory
    this.drawAsteroidTrajectory(ctx, cx, cy, r, t, deflected);

    // 14. Interactive Fossil / Impact-Layer Site Beacons
    this.drawFossilMarkers(ctx, cx, cy, r, t);

    ctx.restore();
  }

  private drawGraticule(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.11)';
    ctx.lineWidth = 0.8;

    // Parallels (Latitude)
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 6) {
        const p = this.project(lat, lon, cx, cy, r);
        if (p.z > 0) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // Meridians (Longitude)
    for (let lon = -180; lon < 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -84; lat <= 84; lat += 6) {
        const p = this.project(lat, lon, cx, cy, r);
        if (p.z > 0) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
  }

  private drawContinents(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    t: number,
    sulfateFrac: number,
    deflected: boolean,
  ): void {
    // Heat tint during rock-rain hours; chilled desaturated obsidian during Impact Winter
    const heatPulse = !deflected && t >= 22 && t <= 52 ? Math.sin(((t - 22) / 30) * Math.PI) : 0;
    const fillR = Math.round(38 + heatPulse * 48 - sulfateFrac * 16);
    const fillG = Math.round(32 + heatPulse * 14 - sulfateFrac * 12);
    const fillB = Math.round(24 - sulfateFrac * 6);

    ctx.fillStyle = `rgb(${fillR}, ${fillG}, ${fillB})`;
    ctx.strokeStyle = deflected
      ? 'rgba(251, 191, 36, 0.82)'
      : `rgba(245, 158, 11, ${(0.85 - sulfateFrac * 0.35).toFixed(2)})`;
    ctx.lineWidth = 1.4;

    for (const poly of CONTINENT_POLYGONS) {
      ctx.beginPath();
      let visibleCount = 0;
      let started = false;
      for (const [lat, lon] of poly.coords) {
        const p = this.project(lat, lon, cx, cy, r);
        if (p.z > -0.12) {
          visibleCount++;
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
      }
      if (visibleCount >= 3) {
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  private drawShockwaveRings(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    t: number,
  ): void {
    const p = this.project(CHICXULUB_LAT, CHICXULUB_LON, cx, cy, r);
    if (!p.visible) return;

    const fade = Math.max(0, 1 - Math.max(0, t - 28) / 27);
    const ringCount = 3;
    for (let i = 0; i < ringCount; i++) {
      const progress = ((t * 0.085 + i * 0.33) % 1);
      const radius = r * (0.04 + progress * 1.15);
      const alpha = (1 - progress) * 0.85 * fade;
      if (alpha <= 0.02) continue;

      ctx.strokeStyle = i === 0
        ? `rgba(254, 240, 138, ${alpha.toFixed(3)})`
        : `rgba(245, 158, 11, ${(alpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = 3.2 - progress * 2.0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Incandescent flash at T=0..12
    if (t < 15) {
      const flashAlpha = Math.max(0, 1 - t / 15) * 0.9;
      const flashR = r * (0.1 + (t / 15) * 0.25);
      const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, flashR);
      grad.addColorStop(0, `rgba(255, 251, 235, ${flashAlpha.toFixed(2)})`);
      grad.addColorStop(0.4, `rgba(251, 191, 36, ${(flashAlpha * 0.7).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, flashR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawTsunamiFronts(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    t: number,
  ): void {
    const p = this.project(CHICXULUB_LAT, CHICXULUB_LON, cx, cy, r);
    if (!p.visible) return;

    const localT = (t - 14) / 48;
    const alpha = Math.sin(Math.min(1, localT) * Math.PI) * 0.65;
    if (alpha <= 0.02) return;

    ctx.save();
    ctx.setLineDash([8, 6]);
    for (let i = 0; i < 2; i++) {
      const waveR = r * (0.12 + ((localT * 1.4 + i * 0.35) % 0.85));
      ctx.strokeStyle = `rgba(56, 189, 248, ${(alpha * (1 - i * 0.3)).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, waveR, -Math.PI * 0.4, Math.PI * 0.9);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawEjectaArcs(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    t: number,
  ): void {
    const origin = this.project(CHICXULUB_LAT, CHICXULUB_LON, cx, cy, r);
    if (!origin.visible) return;

    const intensity = Math.sin(Math.min(1, (t - 10) / 48) * Math.PI);
    if (intensity <= 0.03) return;

    for (const arc of this.ejectaArcs) {
      const dest = this.project(arc.targetLat, arc.targetLon, cx, cy, r);
      if (!dest.visible) continue;

      const prog = ((t - 10) * 0.045 + arc.phaseOffset) % 1;
      const midX = (origin.x + dest.x) * 0.5;
      const midY = (origin.y + dest.y) * 0.5;
      const dx = midX - cx;
      const dy = midY - cy;
      const len = Math.hypot(dx, dy) || 1;
      const ctrlX = midX + (dx / len) * r * arc.peakAlt;
      const ctrlY = midY + (dy / len) * r * arc.peakAlt;

      // Subtle glowing parabolic arc
      ctx.strokeStyle = `rgba(251, 191, 36, ${(intensity * 0.22).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, dest.x, dest.y);
      ctx.stroke();

      // Superheated rock-rain fireball traveling along arc
      const inv = 1 - prog;
      const px = inv * inv * origin.x + 2 * inv * prog * ctrlX + prog * prog * dest.x;
      const py = inv * inv * origin.y + 2 * inv * prog * ctrlY + prog * prog * dest.y;

      ctx.fillStyle = `rgba(254, 240, 138, ${(intensity * 0.95).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawWildfires(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    t: number,
  ): void {
    const fireAlpha = Math.sin(Math.min(1, (t - 26) / 52) * Math.PI) * 0.78;
    const hotspots: [number, number][] = [
      [35, -96], [43, -104], [28, -102], [4, -68], [-12, -55],
      [48, 8], [22, 18], [38, 108], [-32, 138],
    ];
    for (let i = 0; i < hotspots.length; i++) {
      const [lat, lon] = hotspots[i];
      const p = this.project(lat, lon, cx, cy, r);
      if (!p.visible) continue;
      const pulse = 0.65 + 0.35 * Math.sin(this.clock * 5 + i * 1.9);
      const rad = 7 + pulse * 8;
      const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, rad);
      grad.addColorStop(0, `rgba(251, 146, 60, ${(fireAlpha * pulse).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawSulfateFog(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    sulfateFrac: number,
  ): void {
    // Global darkening haze veil
    ctx.fillStyle = `rgba(9, 9, 12, ${(sulfateFrac * 0.42).toFixed(2)})`;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Swirling thick obsidian/charcoal sulfate smoke cloud particles
    const visibleCount = Math.floor(this.smokeParticles.length * Math.min(1, sulfateFrac * 1.2));
    for (let i = 0; i < visibleCount; i++) {
      const sp = this.smokeParticles[i];
      const p = this.project(sp.lat, sp.lon, cx, cy, r);
      if (!p.visible) continue;

      const rad = sp.size * (0.72 + sulfateFrac * 0.85) * (r / 240);
      const alpha = (0.22 + sulfateFrac * 0.4) * Math.min(1, p.z + 0.35);
      const grad = ctx.createRadialGradient(p.x, p.y, rad * 0.1, p.x, p.y, rad);
      grad.addColorStop(0, `rgba(12, 11, 15, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(34, 28, 22, ${(alpha * 0.65).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(12, 11, 15, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();

      // Subtle glowing sulfate/ash fleck on every 10th cloud
      if (i % 10 === 0 && sulfateFrac > 0.25) {
        ctx.fillStyle = `rgba(245, 158, 11, ${(0.22 * sulfateFrac).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x + Math.sin(this.clock + sp.seed) * 4, p.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawCraterMarker(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    t: number,
    deflected: boolean,
  ): void {
    const p = this.project(CHICXULUB_LAT, CHICXULUB_LON, cx, cy, r);
    if (!p.visible) return;

    const pulse = 1 + 0.25 * Math.sin(this.clock * 4);
    ctx.strokeStyle = deflected ? '#38bdf8' : '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 7 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = deflected ? '#38bdf8' : t > 0.5 ? '#fef08a' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.font = '700 10px SpaceMono, monospace';
    ctx.fillStyle = deflected ? '#bae6fd' : '#fcd34d';
    ctx.fillText(deflected ? 'YUCATAN [SAFE]' : 'CHICXULUB', p.x + 11, p.y + 4);
  }

  private drawAsteroidTrajectory(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    t: number,
    deflected: boolean,
  ): void {
    if (deflected) {
      // Draw bright cyan-gold deflected miss trajectory streaking safely past the northern limb
      const startX = cx - r * 1.35;
      const startY = cy - r * 0.95;
      const endX = cx + r * 1.25;
      const endY = cy - r * 1.05;
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(cx, cy - r * 1.22, endX, endY);
      ctx.stroke();

      const prog = (this.clock * 0.28) % 1;
      const inv = 1 - prog;
      const bx = inv * inv * startX + 2 * inv * prog * cx + prog * prog * endX;
      const by = inv * inv * startY + 2 * inv * prog * (cy - r * 1.22) + prog * prog * endY;
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(bx, by, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Incoming streak right at T=0..5
    if (t <= 6) {
      const p = this.project(CHICXULUB_LAT, CHICXULUB_LON, cx, cy, r);
      if (!p.visible) return;
      const frac = Math.min(1, t / 4);
      const startX = p.x - r * 0.65;
      const startY = p.y - r * 0.55;
      const curX = startX + (p.x - startX) * frac;
      const curY = startY + (p.y - startY) * frac;

      const grad = ctx.createLinearGradient(startX, startY, curX, curY);
      grad.addColorStop(0, 'rgba(245, 158, 11, 0)');
      grad.addColorStop(1, 'rgba(254, 240, 138, 0.95)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(curX, curY);
      ctx.stroke();
    }
  }

  private drawFossilMarkers(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    t: number,
  ): void {
    this.projectedFossils = [];
    for (const site of FOSSIL_SITES) {
      const p = this.project(site.lat, site.lon, cx, cy, r);
      if (!p.visible || p.z < 0.08) continue;

      const unlocked = t >= site.unlockT || this.sim.discoveredFossils.has(site.id);
      this.projectedFossils.push({ id: site.id, x: p.x, y: p.y, unlocked });
      if (!unlocked) continue;

      const discovered = this.sim.discoveredFossils.has(site.id);
      const pulse = discovered ? 1 : 1 + 0.22 * Math.sin(this.clock * 4.5 + site.lat);
      const sz = 6.5 * pulse;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = discovered ? '#34d399' : '#fbbf24';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
      ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
      ctx.restore();

      if (!discovered) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 11 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
}
