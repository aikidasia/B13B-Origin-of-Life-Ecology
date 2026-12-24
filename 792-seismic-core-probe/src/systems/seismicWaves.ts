import Phaser from 'phaser';
import { getLayerAtY } from '../config/layers';
import { DensityAnomalyState, LayerId } from '../types';

export interface WaveRay {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dirX: number;
  dirY: number;
  alive: boolean;
  blockedByLiquid: boolean;
  refracted: boolean;
  lastLayerId: LayerId;
  trail: { x: number; y: number }[];
}

export interface ShadowMark {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  alpha: number;
  length: number;
}

export interface SeismicPulseWave {
  originX: number;
  originY: number;
  heavy: boolean;
  maxRange: number;
  elapsed: number;
  duration: number;
  pRays: WaveRay[];
  sRays: WaveRay[];
  shadowMarks: ShadowMark[];
  hitScanIds: Set<string>;
  hitAnomalyIds: Set<string>;
  hitBarrierIds: Set<string>;
  triggeredShadowEvent: boolean;
}

const NUM_RAYS = 40;

export class SeismicWaveSystem {
  public pulses: SeismicPulseWave[] = [];
  private persistentShadows: ShadowMark[] = [];

  clear(): void {
    this.pulses = [];
    this.persistentShadows = [];
  }

  emitPulse(x: number, y: number, maxRange: number, heavy: boolean): SeismicPulseWave {
    const startLayer = getLayerAtY(y);
    const pRays: WaveRay[] = [];
    const sRays: WaveRay[] = [];
    const effectiveRange = heavy ? maxRange * 1.28 : maxRange;

    for (let i = 0; i < NUM_RAYS; i++) {
      const angle = (i / NUM_RAYS) * Math.PI * 2;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      pRays.push({
        x,
        y,
        vx: dx * startLayer.pWaveSpeed,
        vy: dy * startLayer.pWaveSpeed,
        dirX: dx,
        dirY: dy,
        alive: true,
        blockedByLiquid: false,
        refracted: false,
        lastLayerId: startLayer.id,
        trail: [{ x, y }],
      });
      sRays.push({
        x,
        y,
        vx: dx * startLayer.sWaveSpeed,
        vy: dy * startLayer.sWaveSpeed,
        dirX: dx,
        dirY: dy,
        alive: !startLayer.blocksSWaves,
        blockedByLiquid: startLayer.blocksSWaves,
        refracted: false,
        lastLayerId: startLayer.id,
        trail: [{ x, y }],
      });
    }

    const pulse: SeismicPulseWave = {
      originX: x,
      originY: y,
      heavy,
      maxRange: effectiveRange,
      elapsed: 0,
      duration: Math.max(0.85, effectiveRange / 360),
      pRays,
      sRays,
      shadowMarks: [],
      hitScanIds: new Set(),
      hitAnomalyIds: new Set(),
      hitBarrierIds: new Set(),
      triggeredShadowEvent: false,
    };

    // If fired inside Liquid Outer Core, immediately show S-wave blockage burst
    if (startLayer.blocksSWaves) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const mark: ShadowMark = {
          x: x + Math.cos(a) * 34,
          y: y + Math.sin(a) * 34,
          dirX: Math.cos(a),
          dirY: Math.sin(a),
          alpha: 0.9,
          length: 110,
        };
        pulse.shadowMarks.push(mark);
        this.persistentShadows.push({ ...mark });
      }
      pulse.triggeredShadowEvent = true;
    }

    this.pulses.push(pulse);
    return pulse;
  }

  update(
    dt: number,
    anomalies: DensityAnomalyState[],
    callbacks: {
      onAnomalyRefract: (anomaly: DensityAnomalyState, pulse: SeismicPulseWave) => void;
      onShadowZone: (x: number, y: number, pulse: SeismicPulseWave) => void;
    }
  ): void {
    // Fade persistent shadow rays gently
    for (let i = this.persistentShadows.length - 1; i >= 0; i--) {
      this.persistentShadows[i].alpha -= dt * 0.22;
      if (this.persistentShadows[i].alpha <= 0) {
        this.persistentShadows.splice(i, 1);
      }
    }

    for (let pIdx = this.pulses.length - 1; pIdx >= 0; pIdx--) {
      const pulse = this.pulses[pIdx];
      pulse.elapsed += dt;

      if (pulse.elapsed >= pulse.duration) {
        this.pulses.splice(pIdx, 1);
        continue;
      }

      // Advance P-waves (travel through solid & liquid, bend on boundaries & density anomalies)
      for (const ray of pulse.pRays) {
        if (!ray.alive) continue;
        const layer = getLayerAtY(ray.y);
        if (layer.id !== ray.lastLayerId) {
          // Snell-like visual refraction across geological boundary
          const bend = (layer.refractionIndex - 1.0) * 0.22 * (ray.dirX >= 0 ? 1 : -1);
          const angle = Math.atan2(ray.dirY, ray.dirX) + bend;
          ray.dirX = Math.cos(angle);
          ray.dirY = Math.sin(angle);
          ray.lastLayerId = layer.id;
          ray.refracted = true;
        }

        // Density anomaly lensing
        for (const anom of anomalies) {
          const dx = ray.x - anom.x;
          const dy = ray.y - anom.y;
          const distSq = dx * dx + dy * dy;
          const r = anom.radius * 1.15;
          if (distSq < r * r && distSq > 4) {
            const dist = Math.sqrt(distSq);
            // Bend wave tangentially around high-density anomaly lens
            const nx = dx / dist;
            const ny = dy / dist;
            const cross = ray.dirX * ny - ray.dirY * nx;
            const turn = (cross >= 0 ? 1 : -1) * anom.refractionStrength * dt * 5.2;
            const a = Math.atan2(ray.dirY, ray.dirX) + turn;
            ray.dirX = Math.cos(a);
            ray.dirY = Math.sin(a);
            ray.refracted = true;
            if (!pulse.hitAnomalyIds.has(anom.id)) {
              pulse.hitAnomalyIds.add(anom.id);
              callbacks.onAnomalyRefract(anom, pulse);
            }
          }
        }

        const speed = layer.pWaveSpeed * (pulse.heavy ? 1.15 : 1.0);
        ray.x += ray.dirX * speed * dt;
        ray.y += ray.dirY * speed * dt;

        const distFromOrigin = Math.hypot(ray.x - pulse.originX, ray.y - pulse.originY);
        if (distFromOrigin > pulse.maxRange) {
          ray.alive = false;
        } else if (ray.trail.length < 10) {
          const last = ray.trail[ray.trail.length - 1];
          if (Math.hypot(ray.x - last.x, ray.y - last.y) > 22) {
            ray.trail.push({ x: ray.x, y: ray.y });
          }
        }
      }

      // Advance S-waves (solid only; blocked at Liquid Outer Core casting S-wave shadow zone!)
      for (const ray of pulse.sRays) {
        if (!ray.alive) continue;
        const layer = getLayerAtY(ray.y);
        if (layer.blocksSWaves) {
          ray.alive = false;
          ray.blockedByLiquid = true;
          const mark: ShadowMark = {
            x: ray.x,
            y: ray.y,
            dirX: ray.dirX,
            dirY: ray.dirY,
            alpha: 0.92,
            length: 190,
          };
          pulse.shadowMarks.push(mark);
          this.persistentShadows.push({ ...mark });
          if (!pulse.triggeredShadowEvent) {
            pulse.triggeredShadowEvent = true;
            callbacks.onShadowZone(ray.x, ray.y, pulse);
          }
          continue;
        }

        for (const anom of anomalies) {
          const dx = ray.x - anom.x;
          const dy = ray.y - anom.y;
          const distSq = dx * dx + dy * dy;
          const r = anom.radius * 1.08;
          if (distSq < r * r && distSq > 4) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const cross = ray.dirX * ny - ray.dirY * nx;
            const turn = (cross >= 0 ? 1 : -1) * anom.refractionStrength * dt * 4.2;
            const a = Math.atan2(ray.dirY, ray.dirX) + turn;
            ray.dirX = Math.cos(a);
            ray.dirY = Math.sin(a);
            ray.refracted = true;
          }
        }

        const speed = layer.sWaveSpeed * (pulse.heavy ? 1.12 : 1.0);
        ray.x += ray.dirX * speed * dt;
        ray.y += ray.dirY * speed * dt;

        const distFromOrigin = Math.hypot(ray.x - pulse.originX, ray.y - pulse.originY);
        if (distFromOrigin > pulse.maxRange * 0.85) {
          ray.alive = false;
        }
      }
    }
  }

  render(g: Phaser.GameObjects.Graphics): void {
    // Draw persistent S-wave shadow zone beams first
    for (const s of this.persistentShadows) {
      const a = Math.max(0, Math.min(1, s.alpha));
      const ex = s.x + s.dirX * s.length;
      const ey = s.y + s.dirY * s.length;
      g.lineStyle(2.5, 0xc56bff, a * 0.55);
      // Dashed shadow ray
      const segments = 5;
      for (let i = 0; i < segments; i += 2) {
        const t0 = i / segments;
        const t1 = (i + 1) / segments;
        g.beginPath();
        g.moveTo(s.x + (ex - s.x) * t0, s.y + (ey - s.y) * t0);
        g.lineTo(s.x + (ex - s.x) * t1, s.y + (ey - s.y) * t1);
        g.strokePath();
      }
      // Small diamond absorption glyph at the liquid boundary
      g.fillStyle(0xe59dff, a * 0.85);
      g.fillCircle(s.x, s.y, 3.5);
    }

    for (const pulse of this.pulses) {
      const progress = pulse.elapsed / pulse.duration;
      const alpha = Math.max(0, 1 - progress * progress);

      // Expanding origin shock ring for heavy shatter pulse
      if (pulse.heavy && progress < 0.5) {
        const r = progress * 2 * pulse.maxRange * 0.72;
        g.lineStyle(5, 0xfff0a6, (1 - progress * 2) * 0.85);
        g.strokeCircle(pulse.originX, pulse.originY, r);
      }

      // Draw P-wavefront (glowing cyan-white refracting polygon)
      const pColor = pulse.heavy ? 0x9ef8ff : 0x38e2ff;
      g.lineStyle(pulse.heavy ? 10 : 7, pColor, alpha * 0.24);
      g.beginPath();
      for (let i = 0; i <= pulse.pRays.length; i++) {
        const r = pulse.pRays[i % pulse.pRays.length];
        if (i === 0) g.moveTo(r.x, r.y);
        else g.lineTo(r.x, r.y);
      }
      g.strokePath();

      g.lineStyle(pulse.heavy ? 4.5 : 3.2, pColor, alpha * 0.96);
      g.beginPath();
      for (let i = 0; i <= pulse.pRays.length; i++) {
        const r = pulse.pRays[i % pulse.pRays.length];
        if (i === 0) g.moveTo(r.x, r.y);
        else g.lineTo(r.x, r.y);
      }
      g.strokePath();

      // Secondary crisp outer P-wave halo
      g.lineStyle(1.6, 0xffffff, alpha * 0.55);
      g.beginPath();
      for (let i = 0; i <= pulse.pRays.length; i++) {
        const r = pulse.pRays[i % pulse.pRays.length];
        if (i === 0) g.moveTo(r.x, r.y);
        else g.lineTo(r.x, r.y);
      }
      g.strokePath();

      // Highlight refracted P-wave trajectories
      for (const r of pulse.pRays) {
        if (r.refracted && r.trail.length > 1) {
          g.lineStyle(2, 0x7df9ff, alpha * 0.45);
          g.beginPath();
          g.moveTo(r.trail[0].x, r.trail[0].y);
          for (let j = 1; j < r.trail.length; j++) {
            g.lineTo(r.trail[j].x, r.trail[j].y);
          }
          g.lineTo(r.x, r.y);
          g.strokePath();
        }
      }

      // Draw S-wavefront (amber-orange transverse wave, broken where liquid blocks it!)
      g.lineStyle(pulse.heavy ? 4.2 : 3.2, 0xff9d2e, alpha * 0.94);
      for (let i = 0; i < pulse.sRays.length; i++) {
        const a = pulse.sRays[i];
        const b = pulse.sRays[(i + 1) % pulse.sRays.length];
        if (a.blockedByLiquid || b.blockedByLiquid) continue;
        // Subtle shear wiggle along segment midpoint
        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        const wiggle = Math.sin(pulse.elapsed * 26 + i * 1.4) * 5;
        const nx = a.dirX * wiggle;
        const ny = a.dirY * wiggle;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(mx + nx, my + ny);
        g.lineTo(b.x, b.y);
        g.strokePath();
      }
    }
  }
}
