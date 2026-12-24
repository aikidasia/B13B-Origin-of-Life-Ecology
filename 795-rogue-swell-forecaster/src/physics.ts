import type {
  CargoShip,
  ConvergenceZone,
  StormSurgeRuntime,
  TuningState,
  ZoneConfig,
} from './types';

export const GRID_COLS = 128;
export const GRID_ROWS = 76;

const TWO_PI = Math.PI * 2;
const DEG_TO_RAD = Math.PI / 180;

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function wrapDeg(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function angularDiffDeg(a: number, b: number): number {
  let d = Math.abs(wrapDeg(a) - wrapDeg(b));
  if (d > 180) d = 360 - d;
  return d;
}

export interface WaveFieldSnapshot {
  /** Signed surface elevation in meters (-18..+35) for each grid cell */
  elevation: Float32Array;
  /** Wave height (crest-to-trough effective height in meters, 0..38) */
  heightMap: Float32Array;
  /** Detected high-risk constructive interference convergence zones */
  convergenceZones: ConvergenceZone[];
  /** Global peak wave height in meters across the tank */
  maxWaveHeight: number;
  /** Calculated rogue-wave probability (0..99) */
  rogueProbability: number;
  /** Live target parameters including any active storm surge shift */
  effectiveTarget: TuningState;
  /** How closely the player's oscilloscope dials match the ocean telemetry (0..100) */
  forecastSync: number;
  /** Per-dial lock flags for crisp HUD feedback */
  locks: { freq: boolean; current: boolean; phase: boolean };
}

export class WavePhysicsEngine {
  public elevation = new Float32Array(GRID_COLS * GRID_ROWS);
  public heightMap = new Float32Array(GRID_COLS * GRID_ROWS);
  public convergenceZones: ConvergenceZone[] = [];
  public maxWaveHeight = 14;
  public rogueProbability = 20;
  public forecastSync = 50;
  public locks = { freq: false, current: false, phase: false };
  public effectiveTarget: TuningState = { frequency: 0.13, currentSpeed: 3.2, phaseDeg: 110 };

  /** Compute live effective ocean target parameters accounting for active storm surges */
  public computeEffectiveTarget(zone: ZoneConfig, surge: StormSurgeRuntime): TuningState {
    const k = surge.intensity;
    return {
      frequency: clamp(zone.targetTuning.frequency + surge.freqOffset * k, 0.06, 0.24),
      currentSpeed: clamp(zone.targetTuning.currentSpeed + surge.currentOffset * k, 0.5, 6.0),
      phaseDeg: wrapDeg(zone.targetTuning.phaseDeg + surge.phaseOffset * k),
    };
  }

  /** Compute Forecast Sync (0..100%) comparing player's tuning to true ocean telemetry */
  public computeForecastSync(
    playerTuning: TuningState,
    target: TuningState,
  ): { sync: number; locks: { freq: boolean; current: boolean; phase: boolean } } {
    const freqErr = Math.abs(playerTuning.frequency - target.frequency) / 0.065;
    const currErr = Math.abs(playerTuning.currentSpeed - target.currentSpeed) / 2.2;
    const phaseErr = angularDiffDeg(playerTuning.phaseDeg, target.phaseDeg) / 85;

    const freqScore = clamp(1 - freqErr, 0, 1);
    const currScore = clamp(1 - currErr, 0, 1);
    const phaseScore = clamp(1 - phaseErr, 0, 1);

    const sync = Math.round(((freqScore * 0.36 + currScore * 0.34 + phaseScore * 0.30) ** 0.85) * 100);
    return {
      sync: clamp(sync, 0, 100),
      locks: {
        freq: Math.abs(playerTuning.frequency - target.frequency) <= 0.012,
        current: Math.abs(playerTuning.currentSpeed - target.currentSpeed) <= 0.35,
        phase: angularDiffDeg(playerTuning.phaseDeg, target.phaseDeg) <= 16,
      },
    };
  }

  /**
   * Evaluate exact wave height (meters) at normalized coordinates (x, y) and time t.
   * Uses the true ocean state (zone + surge) plus subtle harmonic response from player's
   * oscilloscope tuning so the live wave tank feels physically responsive.
   */
  public sampleOcean(
    zone: ZoneConfig,
    surge: StormSurgeRuntime,
    t: number,
    x: number,
    y: number,
    tuningOverride?: TuningState,
  ): { elevation: number; height: number; currentStrength: number } {
    const target = tuningOverride ?? this.effectiveTarget;
    const freqScale = target.frequency / Math.max(0.05, zone.targetTuning.frequency);
    const phaseRad = (target.phaseDeg - zone.targetTuning.phaseDeg) * DEG_TO_RAD;
    const currentSpeed = target.currentSpeed;
    const ampBoost = 1 + surge.ampBoost * surge.intensity;

    // Opposing current jet profile (Gaussian across Y with gentle meander in X)
    const meander = 0.065 * Math.sin(x * 4.8 + t * 0.22 + zone.id);
    const dyCurrent = y - (zone.current.yCenter + meander);
    const currentGauss = Math.exp(
      -(dyCurrent * dyCurrent) / (2 * zone.current.bandWidth * zone.current.bandWidth),
    );
    const currentStrength = currentSpeed * currentGauss;

    // Safe port approach aprons on far left (x < 0.09) and far right (x > 0.91)
    const leftFade = clamp((x - 0.04) / 0.09, 0, 1);
    const rightFade = clamp((0.96 - x) / 0.09, 0, 1);
    const harborCalm = leftFade * rightFade;

    let eta = 0;
    let absSum = 0;
    let cosAcc = 0;
    let sinAcc = 0;

    // Doppler wavelength compression from opposing current
    const doppler = 1 + currentStrength * 0.045;

    for (let i = 0; i < zone.swells.length; i++) {
      const band = zone.swells[i];
      const k = band.frequency * freqScale * doppler * TWO_PI;
      const cosA = Math.cos(band.angle);
      const sinA = Math.sin(band.angle);
      // Crossing swells shift relative phase
      const bandPhase = band.phase + (i % 2 === 1 ? phaseRad : -phaseRad * 0.35);
      const arg = k * (x * cosA + y * sinA * 0.78) - band.speed * t + bandPhase;

      const amp = band.amplitude * ampBoost * (0.82 + currentStrength * 0.065);
      const c = Math.cos(arg);
      const s = Math.sin(arg);
      eta += amp * c;
      absSum += Math.abs(amp * c);
      cosAcc += amp * c;
      sinAcc += amp * s;
    }

    // Constructive interference focusing (crossing-swell envelope + opposing current)
    const resultant = Math.hypot(cosAcc, sinAcc);
    const ambientSea = (absSum * 0.62 + resultant * 0.48) * 0.85;

    // Localized rogue-wave constructive convergence packets inside the shipping corridor
    // Positioned so straight-line routes encounter real hazards and must bend around them
    const pShift = phaseRad * 0.22;
    const p1X = 0.36 + 0.09 * Math.sin(t * 0.24 + zone.id * 1.1 + pShift);
    const p1Y = zone.current.yCenter + 0.05 * Math.cos(t * 0.20 + zone.id * 1.7);

    const p2X = 0.65 + 0.09 * Math.cos(t * 0.21 - zone.id * 0.8 - pShift);
    const p2Y = zone.current.yCenter - 0.14 * Math.sin(t * 0.18 + zone.id * 2.3);

    const p3X = 0.50 + 0.14 * Math.sin(t * 0.15 + zone.id * 2.9 + pShift * 0.6);
    const p3Y = clamp(zone.current.yCenter + 0.22 * Math.cos(t * 0.19 - zone.id), 0.20, 0.80);

    const d1 = ((x - p1X) / 0.115) ** 2 + ((y - p1Y) / 0.135) ** 2;
    const d2 = ((x - p2X) / 0.115) ** 2 + ((y - p2Y) / 0.135) ** 2;
    const d3 = ((x - p3X) / 0.105) ** 2 + ((y - p3Y) / 0.125) ** 2;

    const pulse1 = 0.72 + 0.28 * Math.sin(t * 0.9 + zone.id) ** 2;
    const pulse2 = 0.68 + 0.32 * Math.cos(t * 0.82 - zone.id * 1.3) ** 2;
    const pulse3 = zone.id >= 2 ? 0.65 + 0.35 * Math.sin(t * 0.75 + zone.id * 2) ** 2 : 0.35;

    const focusPacket =
      Math.exp(-d1) * pulse1 +
      Math.exp(-d2) * pulse2 +
      Math.exp(-d3) * pulse3;

    const currentBoost = 1 + currentStrength * 0.075;
    const rogueSpike =
      focusPacket * (14.5 + currentStrength * 1.4) * zone.focusGain * (1 + surge.ampBoost * surge.intensity * 0.65);

    // Effective crest-to-trough wave height in meters (capped cleanly to realistic 35m max)
    const rawHeight = (ambientSea * currentBoost + rogueSpike) * (0.28 + 0.72 * harborCalm);
    const height = clamp(rawHeight, 0, 35.5);
    const elevation = clamp(
      (eta * 0.95 + Math.sin(x * 18 - t * 2.4) * focusPacket * 7.5) * (0.35 + 0.65 * harborCalm),
      -18,
      26,
    );

    return { elevation, height, currentStrength };
  }

  /**
   * Sample 1D oscilloscope trace at normalized u ∈ [0, 1] for either
   * the ocean buoy telemetry (true state) or the player's oscilloscope dial model.
   */
  public sampleOscilloscopeTrace(
    zone: ZoneConfig,
    tuning: TuningState,
    t: number,
    u: number,
  ): number {
    const freqScale = tuning.frequency / 0.13;
    const phaseRad = tuning.phaseDeg * DEG_TO_RAD;
    const currFactor = 0.65 + (tuning.currentSpeed / 6.0) * 0.65;

    const w1 = Math.sin(u * TWO_PI * 2.2 * freqScale - t * 2.8);
    const w2 = Math.sin(u * TWO_PI * 3.1 * freqScale - t * 2.1 + phaseRad);
    const w3 =
      zone.swells.length >= 3
        ? 0.45 * Math.sin(u * TWO_PI * 1.6 * freqScale + t * 1.6 - phaseRad * 0.5)
        : 0;

    return ((w1 + w2 * 0.85 + w3) / (1.85 + (zone.swells.length >= 3 ? 0.45 : 0))) * currFactor;
  }

  /** Recompute the full 2D wave tank field and locate rogue convergence zones */
  public updateField(
    zone: ZoneConfig,
    playerTuning: TuningState,
    surge: StormSurgeRuntime,
    t: number,
  ): WaveFieldSnapshot {
    this.effectiveTarget = this.computeEffectiveTarget(zone, surge);
    const syncInfo = this.computeForecastSync(playerTuning, this.effectiveTarget);
    this.forecastSync = syncInfo.sync;
    this.locks = syncInfo.locks;

    // Blend slightly with player's tuning for visual feedback when exploring,
    // while keeping actual physical hazards anchored to effectiveTarget
    let maxH = 0;

    for (let row = 0; row < GRID_ROWS; row++) {
      const y = (row + 0.5) / GRID_ROWS;
      const rowOff = row * GRID_COLS;
      for (let col = 0; col < GRID_COLS; col++) {
        const x = (col + 0.5) / GRID_COLS;
        const sample = this.sampleOcean(zone, surge, t, x, y, this.effectiveTarget);
        const idx = rowOff + col;
        this.elevation[idx] = sample.elevation;
        this.heightMap[idx] = sample.height;
        if (sample.height > maxH) maxH = sample.height;
      }
    }

    this.maxWaveHeight = maxH;

    // Detect local maxima (convergence zones) via coarse stride scan + non-max suppression
    const candidates: ConvergenceZone[] = [];
    const stride = 4;
    for (let row = 6; row < GRID_ROWS - 6; row += stride) {
      for (let col = 12; col < GRID_COLS - 12; col += stride) {
        const h = this.heightMap[row * GRID_COLS + col];
        if (h < 21.5) continue;

        // Check local neighborhood peak
        let isLocalMax = true;
        for (let dr = -stride; dr <= stride && isLocalMax; dr += stride) {
          for (let dc = -stride; dc <= stride; dc += stride) {
            if (dr === 0 && dc === 0) continue;
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < GRID_ROWS && nc >= 0 && nc < GRID_COLS) {
              if (this.heightMap[nr * GRID_COLS + nc] > h) {
                isLocalMax = false;
                break;
              }
            }
          }
        }
        if (isLocalMax) {
          const x = (col + 0.5) / GRID_COLS;
          const y = (row + 0.5) / GRID_ROWS;
          const severity = clamp((h - 20) / 14, 0, 1);
          candidates.push({
            x,
            y,
            peakHeight: h,
            radius: 0.048 + severity * 0.036,
            severity,
            isRogue: h >= 26.5,
          });
        }
      }
    }

    // Sort strongest first and merge nearby peaks within 0.14 normalized distance
    candidates.sort((a, b) => b.peakHeight - a.peakHeight);
    const merged: ConvergenceZone[] = [];
    for (const c of candidates) {
      let tooClose = false;
      for (const m of merged) {
        const dist = Math.hypot(c.x - m.x, (c.y - m.y) * 0.72);
        if (dist < 0.13) {
          tooClose = true;
          break;
        }
      }
      if (!tooClose) {
        merged.push(c);
        if (merged.length >= 6) break;
      }
    }
    this.convergenceZones = merged;

    // Rogue-wave probability based on player's tuned model (so tuning sliders dynamically
    // move the probability meter) blended with live ocean risk
    const tunedCurrRisk = clamp((playerTuning.currentSpeed / 5.5) * 48, 0, 52);
    const tunedFreqRisk = clamp(((playerTuning.frequency - 0.06) / 0.18) * 28, 0, 30);
    const phaseCoherence = Math.abs(Math.cos((playerTuning.phaseDeg - this.effectiveTarget.phaseDeg) * 0.5 * DEG_TO_RAD));
    const livePeakRisk = clamp(((maxH - 16) / 16) * 85, 10, 96);
    const syncWeight = this.forecastSync / 100;
    const rawProb =
      livePeakRisk * (0.45 + 0.55 * syncWeight) +
      (tunedCurrRisk + tunedFreqRisk * phaseCoherence) * (0.55 - 0.55 * syncWeight);
    this.rogueProbability = Math.round(clamp(rawProb, 8, 99));

    return {
      elevation: this.elevation,
      heightMap: this.heightMap,
      convergenceZones: this.convergenceZones,
      maxWaveHeight: this.maxWaveHeight,
      rogueProbability: this.rogueProbability,
      effectiveTarget: this.effectiveTarget,
      forecastSync: this.forecastSync,
      locks: this.locks,
    };
  }

  /** Fast bilinear lookup of current wave height at normalized ship coordinate (x, y) */
  public getWaveHeightAt(x: number, y: number): number {
    const fx = clamp(x * GRID_COLS - 0.5, 0, GRID_COLS - 1.001);
    const fy = clamp(y * GRID_ROWS - 0.5, 0, GRID_ROWS - 1.001);
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;

    const i00 = y0 * GRID_COLS + x0;
    const h00 = this.heightMap[i00];
    const h10 = this.heightMap[i00 + 1];
    const h01 = this.heightMap[i00 + GRID_COLS];
    const h11 = this.heightMap[i00 + GRID_COLS + 1];

    const top = h00 + (h10 - h00) * tx;
    const bot = h01 + (h11 - h01) * tx;
    return top + (bot - top) * ty;
  }

  /** Advance one cargo ship along its waypoints and compute hull stress */
  public stepShip(
    ship: CargoShip,
    zoneTime: number,
    dt: number,
    speedMultiplier: number,
  ): {
    justDeparted: boolean;
    justArrived: boolean;
    justFractured: boolean;
    creaking: boolean;
  } {
    const result = {
      justDeparted: false,
      justArrived: false,
      justFractured: false,
      creaking: false,
    };

    if (ship.arrived || ship.fractured) return result;

    if (!ship.departed) {
      if (zoneTime >= ship.departDelay) {
        ship.departed = true;
        result.justDeparted = true;
      } else {
        return result;
      }
    }

    // Find next unreached waypoint, or destination port
    let targetX = ship.destX;
    let targetY = ship.destY;
    let activeWpIndex = -1;
    for (let i = 0; i < ship.waypoints.length; i++) {
      if (!ship.waypoints[i].reached) {
        targetX = ship.waypoints[i].x;
        targetY = ship.waypoints[i].y;
        activeWpIndex = i;
        break;
      }
    }

    const dx = targetX - ship.x;
    const dy = targetY - ship.y;
    const dist = Math.hypot(dx, dy);

    const stepDist = ship.speed * speedMultiplier * dt;
    if (dist <= Math.max(0.022, stepDist)) {
      if (activeWpIndex >= 0) {
        ship.waypoints[activeWpIndex].reached = true;
      } else {
        ship.x = ship.destX;
        ship.y = ship.destY;
        ship.arrived = true;
        result.justArrived = true;
        return result;
      }
    } else {
      const desiredHeading = Math.atan2(dy, dx);
      // Smooth angular steering
      let diff = desiredHeading - ship.heading;
      while (diff > Math.PI) diff -= TWO_PI;
      while (diff < -Math.PI) diff += TWO_PI;
      ship.heading += diff * Math.min(1, dt * 6.5);

      ship.vx = Math.cos(ship.heading) * ship.speed * speedMultiplier;
      ship.vy = Math.sin(ship.heading) * ship.speed * speedMultiplier;
      ship.x = clamp(ship.x + ship.vx * dt, 0.02, 0.98);
      ship.y = clamp(ship.y + ship.vy * dt, 0.05, 0.95);
    }

    // Wake trail update
    if (
      ship.wakeTrail.length === 0 ||
      Math.hypot(
        ship.x - ship.wakeTrail[ship.wakeTrail.length - 1].x,
        ship.y - ship.wakeTrail[ship.wakeTrail.length - 1].y,
      ) > 0.012
    ) {
      ship.wakeTrail.push({ x: ship.x, y: ship.y, age: 0 });
      if (ship.wakeTrail.length > 26) ship.wakeTrail.shift();
    }
    for (let i = ship.wakeTrail.length - 1; i >= 0; i--) {
      ship.wakeTrail[i].age += dt;
      if (ship.wakeTrail[i].age > 3.2) ship.wakeTrail.splice(i, 1);
    }

    // Wave height & hull structural stress physics
    const localWave = this.getWaveHeightAt(ship.x, ship.y);
    ship.currentWaveHeight = localWave;
    if (localWave > ship.maxWaveEncountered) {
      ship.maxWaveEncountered = localWave;
    }

    // Safe harbor buffer near ports
    const inHarbor = ship.x < 0.085 || ship.x > 0.915;
    if (!inHarbor) {
      if (localWave >= 29.0) {
        // Direct 30m rogue wave impact: extreme structural stress spike
        ship.hullStress = clamp(ship.hullStress + 95 * dt, 0, 100);
        ship.warningTimer += dt;
        result.creaking = true;
      } else if (localWave >= 23.5) {
        // High-risk constructive swell zone
        const excess = (localWave - 23.5) / 5.5; // 0..1
        ship.hullStress = clamp(ship.hullStress + (16 + excess * 36) * dt, 0, 100);
        ship.warningTimer += dt;
        result.creaking = true;
      } else if (localWave >= 18.5) {
        // Heavy chop: mild stress
        ship.hullStress = clamp(ship.hullStress + 4.5 * dt, 0, 100);
      } else {
        // Calm corridor: slight structural recovery
        ship.hullStress = clamp(ship.hullStress - 5.5 * dt, 0, 100);
      }

      if (ship.hullStress >= 100) {
        ship.fractured = true;
        result.justFractured = true;
      }
    }

    return result;
  }
}
