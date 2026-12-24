import {
  GAS_SPECIES,
  GAS_SPECIES_ORDER,
  SHIFTS,
  type GameMode,
  type GasSpeciesId,
  type ShiftConfig,
  type SimulationState,
  type SolarParticle,
} from './types';

export interface SimulationCallbacks {
  onAuroraChime?: (species: GasSpeciesId) => void;
  onSubstormStart?: () => void;
  onDensityShiftStart?: () => void;
  onEchoSpawn?: () => void;
  onEchoResolve?: (success: boolean) => void;
  onShieldBreach?: () => void;
  onShiftComplete?: (nextShift: number) => void;
  onGameOver?: () => void;
  onVictory?: () => void;
}

const WAVE_SAMPLES = 72;
const MAX_PARTICLES = 210;

export class AuroraSimulation {
  public state: SimulationState;
  private callbacks: SimulationCallbacks;
  private nextEchoId = 1;
  private nextCalloutId = 1;
  private waveSampleAccum = 0;
  private spawnAccum = 0;
  private chimeCooldown = 0;

  constructor(callbacks: SimulationCallbacks = {}) {
    this.callbacks = callbacks;
    this.state = this.createInitialState('title', 'mission', 0);
  }

  private createInitialState(
    screen: SimulationState['screen'],
    mode: GameMode,
    bestScore: number
  ): SimulationState {
    const shift = SHIFTS[0];
    return {
      screen,
      mode,
      paused: false,
      time: 0,

      stormStrength: 45,
      dipoleTilt: 6,
      species: 'O_MID',

      targetTilt: shift.initialTiltTarget,
      targetStrength: shift.baseStormTarget,
      targetSpecies: shift.initialSpecies,

      shieldIntegrity: 100,
      harmony: 0,
      harmonyGoal: shift.goalHarmony,
      score: 0,
      bestScore,
      resonanceQuality: 0.72,
      streak: 0,
      shiftIndex: 1,
      shiftBannerTimer: 0,
      shiftBannerText: shift.title,

      substorm: {
        active: false,
        timer: 0,
        duration: 7,
        baseTilt: 0,
        amplitude: 22,
        frequency: 1.35,
        phase: 0,
        currentTilt: 0,
        stabilizedProgress: 0,
      },
      densityShift: {
        active: false,
        timer: 0,
        duration: 9,
        warpIntensity: 0,
        targetSpecies: 'O_MID',
        wavePhase: 0,
      },
      echoes: [],
      nextEventTimer: 6.5,

      shieldFlash: 0,
      auroraSurge: 0,
      deflectedCount: 0,
      auroraElectrons: 0,
      satellites: [
        { angle: 0.4, radius: 1.56, speed: 0.34, damaged: 0 },
        { angle: 2.5, radius: 1.72, speed: -0.26, damaged: 0 },
        { angle: 4.3, radius: 1.62, speed: 0.29, damaged: 0 },
      ],
      particles: [],
      callouts: [],

      waveHistoryTarget: Array.from({ length: WAVE_SAMPLES }, (_, i) =>
        Math.sin((i / WAVE_SAMPLES) * Math.PI * 5) * 0.58
      ),
      waveHistoryPlayer: Array.from({ length: WAVE_SAMPLES }, (_, i) =>
        Math.sin((i / WAVE_SAMPLES) * Math.PI * 5 + 0.1) * 0.56
      ),
    };
  }

  public getCurrentShift(): ShiftConfig {
    const idx = Math.max(0, Math.min(SHIFTS.length - 1, this.state.shiftIndex - 1));
    return SHIFTS[idx];
  }

  public start(mode: GameMode = 'mission'): void {
    const best = this.state.bestScore;
    this.state = this.createInitialState('playing', mode, best);
    const shift = SHIFTS[0];
    this.state.shiftBannerText =
      mode === 'sandbox' ? 'SANDBOX · FREE POLAR TUNING' : shift.title;
    this.state.shiftBannerTimer = 2.8;
    // Seed initial solar wind stream so canvas is immediately alive
    for (let i = 0; i < 65; i++) {
      this.spawnParticle(true);
    }
  }

  public setMode(mode: GameMode): void {
    this.state.mode = mode;
    if (mode === 'sandbox') {
      this.state.shieldIntegrity = 100;
      this.state.shiftBannerText = 'SANDBOX · FREE POLAR TUNING';
      this.state.shiftBannerTimer = 2.4;
    } else {
      const shift = this.getCurrentShift();
      this.state.shiftBannerText = shift.title;
      this.state.shiftBannerTimer = 2.4;
    }
  }

  public setStormStrength(val: number): void {
    this.state.stormStrength = Math.max(0, Math.min(100, val));
  }

  public setDipoleTilt(deg: number): void {
    this.state.dipoleTilt = Math.max(-45, Math.min(45, deg));
  }

  public setSpecies(species: GasSpeciesId): void {
    this.state.species = species;
  }

  public setBestScore(best: number): void {
    if (best > this.state.bestScore) {
      this.state.bestScore = best;
    }
  }

  public addCallout(text: string, color: string, x = 0.25, y = -0.25): void {
    this.state.callouts.push({
      id: this.nextCalloutId++,
      text,
      color,
      x,
      y,
      age: 0,
      maxAge: 1.7,
    });
    if (this.state.callouts.length > 8) {
      this.state.callouts.shift();
    }
  }

  public triggerEvent(kind: 'substorm' | 'density_shift' | 'resonance_echo'): void {
    const s = this.state;
    if (kind === 'substorm') {
      const baseTilt = (Math.random() * 2 - 1) * 18;
      s.substorm = {
        active: true,
        timer: 0,
        duration: 7.5,
        baseTilt,
        amplitude: 16 + s.shiftIndex * 2.5,
        frequency: 1.15 + s.shiftIndex * 0.14,
        phase: Math.random() * Math.PI * 2,
        currentTilt: baseTilt,
        stabilizedProgress: 0,
      };
      this.addCallout('SUBSTORM SPIKE · TRACK TILT!', '#ffbe3d', 0.26, -0.34);
      this.callbacks.onSubstormStart?.();
    } else if (kind === 'density_shift') {
      const otherSpecies = GAS_SPECIES_ORDER.filter((id) => id !== s.targetSpecies);
      const nextSpecies = otherSpecies[Math.floor(Math.random() * otherSpecies.length)];
      s.targetSpecies = nextSpecies;
      s.densityShift = {
        active: true,
        timer: 0,
        duration: 9.5,
        warpIntensity: 0.9,
        targetSpecies: nextSpecies,
        wavePhase: 0,
      };
      const spec = GAS_SPECIES[nextSpecies];
      this.addCallout(`DENSITY SHIFT · MATCH ${spec.shortLabel}`, spec.primaryColor, 0.22, -0.28);
      this.callbacks.onDensityShiftStart?.();
    } else if (kind === 'resonance_echo') {
      const counterTilt = Math.max(
        -38,
        Math.min(38, Math.round((Math.random() * 2 - 1) * 32))
      );
      const counterStrength = Math.max(
        25,
        Math.min(92, Math.round(35 + Math.random() * 52))
      );
      s.echoes.push({
        id: this.nextEchoId++,
        progress: 0,
        duration: 4.8,
        targetTilt: counterTilt,
        targetStrength: counterStrength,
        resolved: false,
        success: false,
        pole: Math.random() < 0.5 ? 1 : -1,
      });
      this.addCallout(
        `RESONANCE ECHO · TILT ${counterTilt > 0 ? '+' : ''}${counterTilt}°`,
        '#2be4ff',
        0.18,
        0.3
      );
      this.callbacks.onEchoSpawn?.();
    }
  }

  public step(rawDt: number): void {
    const dt = Math.min(0.05, Math.max(0, rawDt));
    if (dt <= 0) return;

    const s = this.state;
    if (s.paused) return;

    s.time += dt;
    s.shieldFlash = Math.max(0, s.shieldFlash - dt * 2.2);
    s.auroraSurge = Math.max(0, s.auroraSurge - dt * 1.4);
    if (s.shiftBannerTimer > 0) {
      s.shiftBannerTimer = Math.max(0, s.shiftBannerTimer - dt);
    }
    if (this.chimeCooldown > 0) {
      this.chimeCooldown = Math.max(0, this.chimeCooldown - dt);
    }

    // Update satellites
    for (const sat of s.satellites) {
      sat.angle += sat.speed * dt;
      sat.damaged = Math.max(0, sat.damaged - dt * 1.8);
    }

    // Update callouts
    for (let i = s.callouts.length - 1; i >= 0; i--) {
      const c = s.callouts[i];
      c.age += dt;
      c.y -= dt * 0.045;
      if (c.age >= c.maxAge) {
        s.callouts.splice(i, 1);
      }
    }

    // Title screen runs a serene live background animation
    if (s.screen !== 'playing') {
      s.dipoleTilt = Math.sin(s.time * 0.45) * 14;
      s.stormStrength = 48 + Math.sin(s.time * 0.32) * 16;
      s.resonanceQuality = 0.85;
      this.updateParticles(dt, true);
      this.updateOscilloscopeHistory(dt);
      return;
    }

    const shift = this.getCurrentShift();

    // Update active space-weather events
    this.updateEvents(dt, shift);

    // Compute alignment & resonance quality
    const activeTargetTilt = s.substorm.active ? s.substorm.currentTilt : s.targetTilt;
    const tiltError = Math.abs(s.dipoleTilt - activeTargetTilt);
    const tiltScore = Math.max(0, 1 - tiltError / 28);

    const strengthError = Math.abs(s.stormStrength - s.targetStrength);
    const strengthScore = Math.max(0, 1 - strengthError / 36);

    const speciesMatch = s.species === s.targetSpecies ? 1 : 0.18;

    // Combined instant resonance quality (0..1)
    const instantResonance =
      (tiltScore * 0.44 + strengthScore * 0.28 + speciesMatch * 0.28) *
      (s.species === s.targetSpecies ? 1 : 0.72);
    s.resonanceQuality += (instantResonance - s.resonanceQuality) * Math.min(1, dt * 6);

    // Substorm tracking check
    if (s.substorm.active) {
      if (tiltError < 11) {
        s.substorm.stabilizedProgress = Math.min(1, s.substorm.stabilizedProgress + dt * 0.34);
        if (s.substorm.stabilizedProgress >= 1) {
          s.substorm.active = false;
          s.auroraSurge = 1;
          s.harmony = Math.min(s.harmonyGoal, s.harmony + 18);
          s.score += Math.round(220 * (1 + s.streak * 0.15));
          s.streak += 1;
          this.addCallout('SUBSTORM STABILIZED +220', '#18f2a2', 0.28, -0.32);
          this.callbacks.onAuroraChime?.(s.species);
        }
      } else {
        s.substorm.stabilizedProgress = Math.max(0, s.substorm.stabilizedProgress - dt * 0.08);
      }
    }

    // Harmony & Score accumulation
    if (s.resonanceQuality > 0.56) {
      const rate = (s.resonanceQuality - 0.45) * (s.species === s.targetSpecies ? 16.5 : 6.0);
      s.harmony += rate * dt;
      s.score += rate * 12 * dt;
      if (s.score > s.bestScore) {
        s.bestScore = Math.floor(s.score);
      }
      if (s.resonanceQuality > 0.8 && this.chimeCooldown <= 0) {
        this.callbacks.onAuroraChime?.(s.species);
        this.chimeCooldown = 1.9;
      }
    }

    // Shield integrity dynamics (only in mission mode)
    if (s.mode === 'mission') {
      const pressureLoad = shift.solarPressure / 100;
      const underShielded = Math.max(0, 0.52 - tiltScore) * (8.5 + pressureLoad * 9.5);
      const stormOverload =
        s.stormStrength > s.targetStrength + 24 ? (s.stormStrength - s.targetStrength - 24) * 0.14 : 0;
      const substormDrain = s.substorm.active && tiltError > 15 ? 4.8 : 0;
      const totalDrain = (underShielded + stormOverload + substormDrain) * dt;

      if (totalDrain > 0.01) {
        s.shieldIntegrity = Math.max(0, s.shieldIntegrity - totalDrain);
        if (totalDrain > 0.12) {
          s.shieldFlash = Math.min(1, s.shieldFlash + 0.35);
          this.callbacks.onShieldBreach?.();
        }
      } else if (s.resonanceQuality > 0.72) {
        // Gentle shield regeneration when in harmony
        s.shieldIntegrity = Math.min(100, s.shieldIntegrity + 2.8 * dt);
      }

      // Check shift completion
      if (s.harmony >= s.harmonyGoal) {
        this.advanceShift();
      } else if (s.shieldIntegrity <= 0) {
        s.shieldIntegrity = 0;
        s.screen = 'gameover';
        this.callbacks.onGameOver?.();
      }
    } else {
      // Sandbox mode: harmony cycles peacefully and shield stays full
      s.shieldIntegrity = 100;
      if (s.harmony >= s.harmonyGoal) {
        s.harmony = 0;
        s.auroraSurge = 0.85;
      }
    }

    this.updateParticles(dt, false);
    this.updateOscilloscopeHistory(dt);
  }

  private updateEvents(dt: number, shift: ShiftConfig): void {
    const s = this.state;

    // Gentle drift of base target tilt & strength between events
    if (!s.substorm.active && s.mode === 'mission') {
      s.targetTilt =
        shift.initialTiltTarget + Math.sin(s.time * 0.22) * (8 + s.shiftIndex * 2.5);
      s.targetStrength = Math.max(
        20,
        Math.min(92, shift.baseStormTarget + Math.cos(s.time * 0.18) * 10)
      );
    }

    // Active substorm update
    if (s.substorm.active) {
      s.substorm.timer += dt;
      s.substorm.currentTilt = Math.max(
        -42,
        Math.min(
          42,
          s.substorm.baseTilt +
            Math.sin(s.substorm.timer * s.substorm.frequency + s.substorm.phase) *
              s.substorm.amplitude
        )
      );
      if (s.substorm.timer >= s.substorm.duration) {
        s.substorm.active = false;
        if (s.mode === 'mission') {
          s.shieldIntegrity = Math.max(0, s.shieldIntegrity - 8);
          s.shieldFlash = 0.85;
          s.streak = 0;
          this.addCallout('SUBSTORM SURGE -8% SHIELD', '#ff5470', 0.25, -0.24);
          this.callbacks.onShieldBreach?.();
        }
      }
    }

    // Active density shift update
    if (s.densityShift.active) {
      s.densityShift.timer += dt;
      s.densityShift.wavePhase += dt * 3.1;
      const tNorm = s.densityShift.timer / s.densityShift.duration;
      s.densityShift.warpIntensity = Math.sin(Math.min(1, tNorm) * Math.PI);
      if (s.densityShift.timer >= s.densityShift.duration) {
        s.densityShift.active = false;
        s.densityShift.warpIntensity = 0;
      }
    }

    // Active resonance echoes update
    for (let i = s.echoes.length - 1; i >= 0; i--) {
      const echo = s.echoes[i];
      echo.progress += dt / echo.duration;

      if (echo.progress >= 1 && !echo.resolved) {
        echo.resolved = true;
        const tiltDiff = Math.abs(s.dipoleTilt - echo.targetTilt);
        const strDiff = Math.abs(s.stormStrength - echo.targetStrength);
        if (tiltDiff <= 14 && strDiff <= 22) {
          echo.success = true;
          s.auroraSurge = 1;
          s.harmony = Math.min(s.harmonyGoal, s.harmony + 22);
          s.score += Math.round(260 * (1 + s.streak * 0.15));
          s.streak += 1;
          this.addCallout('ECHO COUNTER-TUNED +260', '#2be4ff', 0.2, 0.22);
          this.callbacks.onEchoResolve?.(true);
        } else {
          echo.success = false;
          if (s.mode === 'mission') {
            s.shieldIntegrity = Math.max(0, s.shieldIntegrity - 10);
            s.shieldFlash = 0.9;
            s.streak = 0;
            this.addCallout('ECHO REBOUND -10% SHIELD', '#ff5470', 0.2, 0.22);
          }
          this.callbacks.onEchoResolve?.(false);
        }
      }

      if (echo.progress >= 1.25) {
        s.echoes.splice(i, 1);
      }
    }

    // Schedule next space-weather event in mission mode
    if (s.mode === 'mission') {
      s.nextEventTimer -= dt;
      if (s.nextEventTimer <= 0) {
        const pool = shift.allowedEvents;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        // Avoid overlapping two substorms
        if (chosen === 'substorm' && s.substorm.active) {
          this.triggerEvent('density_shift');
        } else {
          this.triggerEvent(chosen);
        }
        s.nextEventTimer = shift.eventInterval * (0.85 + Math.random() * 0.35);
      }
    }
  }

  private advanceShift(): void {
    const s = this.state;
    s.auroraSurge = 1;
    s.score += 500 * s.shiftIndex;
    if (s.score > s.bestScore) {
      s.bestScore = Math.floor(s.score);
    }

    if (s.shiftIndex >= SHIFTS.length) {
      s.screen = 'victory';
      this.callbacks.onVictory?.();
      return;
    }

    s.shiftIndex += 1;
    const next = this.getCurrentShift();
    s.harmony = 0;
    s.harmonyGoal = next.goalHarmony;
    s.shieldIntegrity = Math.min(100, s.shieldIntegrity + 22);
    s.targetSpecies = next.initialSpecies;
    s.targetTilt = next.initialTiltTarget;
    s.targetStrength = next.baseStormTarget;
    s.substorm.active = false;
    s.echoes = [];
    s.nextEventTimer = 5.0;
    s.shiftBannerText = next.title;
    s.shiftBannerTimer = 3.2;

    this.addCallout(`SHIFT ${s.shiftIndex} ENGAGED!`, '#18f2a2', 0.15, -0.35);
    this.callbacks.onShiftComplete?.(s.shiftIndex);
  }

  private spawnParticle(prefill = false): void {
    const s = this.state;
    if (s.particles.length >= MAX_PARTICLES) return;

    const stormNorm = s.stormStrength / 100;
    const speed = 0.42 + stormNorm * 0.65 + Math.random() * 0.22;
    const p: SolarParticle = {
      x: prefill ? -1.15 + Math.random() * 1.4 : -1.18 - Math.random() * 0.1,
      y: (Math.random() * 2 - 1) * 0.56,
      vx: speed,
      vy: (Math.random() * 2 - 1) * 0.04,
      size: 1.5 + Math.random() * 2.2 + stormNorm * 1.1,
      energy: 0.45 + stormNorm * 0.55,
      state: 'incoming',
      funnelPole: Math.random() < 0.5 ? 1 : -1,
      funnelT: 0,
      life: 0,
      maxLife: 3.4 + Math.random() * 1.5,
      hue: 22 + Math.random() * 26 - stormNorm * 12, // gold -> amber -> crimson
    };
    s.particles.push(p);
  }

  private updateParticles(dt: number, demoMode: boolean): void {
    const s = this.state;
    const stormNorm = s.stormStrength / 100;
    const spawnRate = 28 + stormNorm * 68;
    this.spawnAccum += spawnRate * dt;
    while (this.spawnAccum >= 1) {
      this.spawnAccum -= 1;
      this.spawnParticle(false);
    }

    // Earth center in normalized world coordinates
    const earthX = 0.22;
    const earthY = 0.0;
    // Magnetopause standoff distance compresses inward with higher storm strength
    const bowRadius = 0.46 - stormNorm * 0.13;
    const tiltRad = (s.dipoleTilt * Math.PI) / 180;

    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.life += dt;

      if (p.state === 'incoming') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Check interaction with bow shock / magnetopause parabola around Earth
        const dx = p.x - earthX;
        const dy = p.y - earthY;
        const dist = Math.hypot(dx, dy);

        // Polar cusp angle relative to tilted dipole
        const poleX = Math.sin(tiltRad);
        const poleY = -Math.cos(tiltRad);
        const alignmentWithPole = Math.abs((dx * poleX + dy * poleY) / (dist || 1));

        if (dist < bowRadius && dx < 0.08) {
          // Decide whether particle funnels into polar cusp, deflects around bow shock, or breaches
          const funnelChance = 0.24 + s.resonanceQuality * 0.22;
          const breachChance = demoMode
            ? 0
            : Math.max(0, 0.34 - s.resonanceQuality * 0.36) * (0.4 + stormNorm * 0.6);

          const roll = Math.random();
          if (roll < funnelChance || alignmentWithPole > 0.72) {
            p.state = 'funneled';
            p.funnelPole = dy < 0 ? 1 : -1;
            p.funnelT = 0;
            s.auroraElectrons += 1;
          } else if (roll < funnelChance + breachChance) {
            p.state = 'breach';
            p.vx *= 0.85;
            p.vy = -dy * 1.1;
          } else {
            p.state = 'deflected';
            const pushDir = dy >= 0 ? 1 : -1;
            p.vy = pushDir * (0.34 + Math.random() * 0.32) + Math.sin(tiltRad) * 0.18;
            p.vx = p.vx * 0.72 + 0.12;
            s.deflectedCount += 1;
          }
        }
      } else if (p.state === 'deflected') {
        // Curve smoothly around magnetopause flanks
        const dx = p.x - earthX;
        const dy = p.y - earthY;
        const dist = Math.hypot(dx, dy);
        if (dist < bowRadius * 1.12) {
          const nx = dx / (dist || 1);
          const ny = dy / (dist || 1);
          p.vx += nx * 0.9 * dt;
          p.vy += ny * 1.2 * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      } else if (p.state === 'funneled') {
        // Spiral down polar cusp field line toward North or South magnetic pole
        p.funnelT += dt * 1.35;
        const t = Math.min(1, p.funnelT);
        const poleSign = p.funnelPole; // +1 north (up/-y), -1 south (down/+y)
        const targetAngle = tiltRad + (poleSign === 1 ? -Math.PI / 2 : Math.PI / 2);
        const startR = bowRadius * 0.92;
        const endR = 0.15;
        const r = startR * (1 - t) + endR * t;
        const spiralAngle = targetAngle + (1 - t) * (poleSign === 1 ? -0.75 : 0.75);
        p.x = earthX + Math.cos(spiralAngle) * r;
        p.y = earthY + Math.sin(spiralAngle) * r;
        if (t >= 1) {
          p.life = p.maxLife; // absorbed into aurora!
        }
      } else if (p.state === 'breach') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const dist = Math.hypot(p.x - earthX, p.y - earthY);
        if (dist < 0.16) {
          p.life = p.maxLife;
          // Flash nearest satellite
          if (s.satellites.length > 0) {
            s.satellites[Math.floor(Math.random() * s.satellites.length)].damaged = 1;
          }
        }
      }

      if (p.life >= p.maxLife || p.x > 1.35 || Math.abs(p.y) > 0.95) {
        s.particles.splice(i, 1);
      }
    }
  }

  private updateOscilloscopeHistory(dt: number): void {
    const s = this.state;
    this.waveSampleAccum += dt;
    if (this.waveSampleAccum < 0.035) return;
    this.waveSampleAccum = 0;

    const activeTargetTilt = s.substorm.active ? s.substorm.currentTilt : s.targetTilt;
    const tFreq = 3.2 + (s.targetStrength / 100) * 3.5;
    const pFreq = 3.2 + (s.stormStrength / 100) * 3.5;

    const targetSample =
      Math.sin(s.time * tFreq + (activeTargetTilt * Math.PI) / 90) *
      (0.35 + (s.targetStrength / 100) * 0.55);
    const playerSample =
      Math.sin(s.time * pFreq + (s.dipoleTilt * Math.PI) / 90) *
      (0.35 + (s.stormStrength / 100) * 0.55);

    s.waveHistoryTarget.push(targetSample);
    s.waveHistoryPlayer.push(playerSample);
    if (s.waveHistoryTarget.length > WAVE_SAMPLES) s.waveHistoryTarget.shift();
    if (s.waveHistoryPlayer.length > WAVE_SAMPLES) s.waveHistoryPlayer.shift();
  }
}
