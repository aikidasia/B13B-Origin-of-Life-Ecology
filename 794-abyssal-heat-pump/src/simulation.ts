import EventEmitter from 'eventemitter3';
import { AmocStatus, GameMode, SimControls, SimState } from './types';

export interface SimEvents {
  statusChange: (status: AmocStatus, prev: AmocStatus) => void;
  pulse: () => void;
  challengeComplete: (score: number, amocSv: number, collapses: number) => void;
}

export const BASELINE_CONTROLS: SimControls = {
  polarSalinity: 35.2,
  iceMelt: 0.06,
  surfaceWinds: 1.0,
  timeSpeed: 1,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export class AmocSimulation extends EventEmitter<SimEvents> {
  public controls: SimControls = { ...BASELINE_CONTROLS };
  public state: SimState;

  private alertTimer = 0;
  private challengeSurgeTimer = 0;

  constructor() {
    super();
    this.state = this.createInitialState('sandbox');
  }

  private createInitialState(mode: GameMode): SimState {
    return {
      screen: 'title',
      mode,
      status: 'nominal',
      amocSv: 18.2,
      effectiveSalinity: 34.95,
      polarDensity: 1027.65,
      europeTempC: 9.5,
      itczLatDeg: 7.5,
      sahelRainPct: 100,
      europeRainIntensity: 0.95,
      freezeLevel: 0,
      stabilityPct: 76,
      pulseBoost: 0,
      pulseCooldown: 0,
      simYears: 0,
      challengeTargetYears: 30,
      score: 0,
      collapseCount: 0,
      alertType: 'none',
      alertMessage: '',
      selectedRegionId: 'gin-seas',
    };
  }

  public start(mode: GameMode): void {
    this.controls = { ...BASELINE_CONTROLS };
    this.state = this.createInitialState(mode);
    this.state.screen = 'playing';
    this.alertTimer = 0;
    this.challengeSurgeTimer = 0;
  }

  public resetToBaseline(): void {
    const screen = this.state.screen;
    const mode = this.state.mode;
    const selected = this.state.selectedRegionId;
    this.controls = { ...BASELINE_CONTROLS };
    this.state = this.createInitialState(mode);
    this.state.screen = screen;
    this.state.selectedRegionId = selected;
    this.alertTimer = 0;
    this.challengeSurgeTimer = 0;
  }

  public setMode(mode: GameMode): void {
    this.state.mode = mode;
    if (mode === 'challenge') {
      this.resetToBaseline();
      this.state.mode = 'challenge';
      this.state.alertType = 'warning';
      this.state.alertMessage = 'MELTDOWN PROTOCOL ACTIVE — Counter Greenland melt surges to keep AMOC > 5 Sv';
      this.alertTimer = 5.5;
    } else {
      this.state.alertType = 'none';
      this.state.alertMessage = '';
    }
  }

  public setControls(partial: Partial<SimControls>): void {
    if (partial.polarSalinity !== undefined) {
      this.controls.polarSalinity = clamp(partial.polarSalinity, 31.0, 37.0);
    }
    if (partial.iceMelt !== undefined) {
      this.controls.iceMelt = clamp(partial.iceMelt, 0.0, 0.5);
    }
    if (partial.surfaceWinds !== undefined) {
      this.controls.surfaceWinds = clamp(partial.surfaceWinds, 0.4, 1.8);
    }
    if (partial.timeSpeed !== undefined) {
      this.controls.timeSpeed = clamp(partial.timeSpeed, 0, 2);
    }
  }

  public triggerSalinityPulse(): boolean {
    if (this.state.pulseCooldown > 0) return false;
    this.state.pulseBoost = 1.0;
    this.state.pulseCooldown = 6.0;
    this.emit('pulse');
    return true;
  }

  public selectRegion(id: string): void {
    this.state.selectedRegionId = id;
  }

  public step(rawDt: number): void {
    const dt = Math.min(rawDt, 0.1);
    const speed = this.state.screen === 'playing' ? this.controls.timeSpeed : 1;
    const simDt = dt * speed;

    if (simDt <= 0) return;

    // Decay pulse boost & cooldown
    if (this.state.pulseBoost > 0) {
      this.state.pulseBoost = Math.max(0, this.state.pulseBoost - simDt * 0.28);
    }
    if (this.state.pulseCooldown > 0) {
      this.state.pulseCooldown = Math.max(0, this.state.pulseCooldown - simDt);
    }

    // Challenge Mode: dynamic Greenland meltwater surges & wind shifts
    if (this.state.screen === 'playing' && this.state.mode === 'challenge') {
      this.state.simYears += simDt / 3.0; // 3 seconds per simulated year at 1x -> 90s run
      this.challengeSurgeTimer += simDt;

      // Progressive melt forcing: nudges iceMelt upward in climate waves
      const wave = 0.5 + 0.5 * Math.sin(this.state.simYears * 0.65);
      const forcingRate = (0.0085 + 0.011 * wave) * simDt;
      this.controls.iceMelt = clamp(this.controls.iceMelt + forcingRate, 0.0, 0.5);

      // Subtle polar salinity drift during peak melt
      if (wave > 0.72) {
        this.controls.polarSalinity = clamp(this.controls.polarSalinity - 0.035 * simDt, 31.0, 37.0);
      }

      // Accumulate stability score
      if (this.state.status === 'nominal') {
        this.state.score += Math.round(simDt * 42);
      } else if (this.state.status === 'weakening') {
        this.state.score += Math.round(simDt * 16);
      } else {
        this.state.score = Math.max(0, this.state.score - Math.round(simDt * 18));
      }

      if (this.state.simYears >= this.state.challengeTargetYears) {
        this.state.simYears = this.state.challengeTargetYears;
        this.state.screen = 'gameover';
        this.emit('challengeComplete', this.state.score, this.state.amocSv, this.state.collapseCount);
        return;
      }
    } else if (this.state.screen === 'playing') {
      this.state.simYears += simDt / 3.0;
    }

    // 1. Effective polar salinity (base salinity - freshwater melt dilution + salt-advection feedback + pulse)
    const freshwaterDilution = this.controls.iceMelt * 7.2;
    const saltAdvectionFeedback = ((this.state.amocSv - 14.0) / 18.0) * 0.65;
    const pulseSalinity = this.state.pulseBoost * 1.35;
    const targetSalinity = clamp(
      this.controls.polarSalinity - freshwaterDilution + saltAdvectionFeedback + pulseSalinity,
      29.2,
      38.0
    );
    this.state.effectiveSalinity = lerp(this.state.effectiveSalinity, targetSalinity, simDt * 1.4);

    // 2. Subpolar seawater density (kg/m^3)
    const targetDensity = 1024.0 + (this.state.effectiveSalinity - 30.5) * 0.82;
    this.state.polarDensity = lerp(this.state.polarDensity, targetDensity, simDt * 1.5);

    // 3. Thermohaline overturning target (Sv) with realistic nonlinear tipping point
    const densityExcess = Math.max(0, this.state.polarDensity - 1026.05);
    // Nonlinear pump efficiency: drops steeply near critical density threshold
    const pumpEfficiency = densityExcess > 0.35 ? 1.0 : Math.pow(densityExcess / 0.35, 1.8);
    const overturningSv = densityExcess * 10.05 * pumpEfficiency;
    const windAssistSv = (this.controls.surfaceWinds - 0.4) * 3.7 * (0.35 + 0.65 * pumpEfficiency);
    const targetAmoc = clamp(overturningSv + windAssistSv + this.state.pulseBoost * 2.4, 0.8, 24.0);

    // Responsive yet weighty inertia
    const responseRate = targetAmoc < this.state.amocSv ? 0.95 : 0.78;
    this.state.amocSv = lerp(this.state.amocSv, targetAmoc, simDt * responseRate);

    // 4. Status transitions with hysteresis (collapse < 5.0 Sv, recover > 6.2 Sv)
    const prevStatus = this.state.status;
    let nextStatus: AmocStatus = prevStatus;

    if (prevStatus === 'collapsed') {
      if (this.state.amocSv >= 6.4) {
        nextStatus = this.state.amocSv >= 10.5 ? 'nominal' : 'weakening';
      }
    } else {
      if (this.state.amocSv < 5.0) {
        nextStatus = 'collapsed';
      } else if (this.state.amocSv < 10.2) {
        nextStatus = 'weakening';
      } else {
        nextStatus = 'nominal';
      }
    }

    if (nextStatus !== prevStatus) {
      this.state.status = nextStatus;
      if (nextStatus === 'collapsed') {
        this.state.collapseCount += 1;
        this.state.alertType = 'freeze';
        this.state.alertMessage =
          'SUDDEN FREEZE EVENT — AMOC collapsed (< 5 Sv). Raise Polar Salinity or cut Ice-Melt to restart pump!';
        this.alertTimer = 0; // persistent while collapsed
      } else if (prevStatus === 'collapsed') {
        this.state.alertType = 'restored';
        this.state.alertMessage = 'CONVEYOR RESTORED — Subpolar downwelling resumed; Northern Europe thawing.';
        this.alertTimer = 4.5;
      } else if (nextStatus === 'weakening') {
        this.state.alertType = 'warning';
        this.state.alertMessage = 'WARNING — Thermohaline sink pump weakening toward 5.0 Sv tipping point.';
        this.alertTimer = 4.5;
      } else {
        this.state.alertType = 'none';
        this.state.alertMessage = '';
      }
      this.emit('statusChange', nextStatus, prevStatus);
    } else if (this.alertTimer > 0) {
      this.alertTimer -= simDt;
      if (this.alertTimer <= 0 && this.state.status !== 'collapsed') {
        this.state.alertType = 'none';
        this.state.alertMessage = '';
      }
    }

    // 5. Regional climate & weather shifts
    const amocNorm = clamp(this.state.amocSv / 18.2, 0, 1.25);
    const targetEuropeTemp = clamp(-6.8 + amocNorm * 16.3 + (this.controls.surfaceWinds - 1.0) * 1.1, -7.5, 13.0);
    this.state.europeTempC = lerp(this.state.europeTempC, targetEuropeTemp, simDt * 0.85);

    const targetItczLat = clamp(-2.4 + amocNorm * 9.9, -3.0, 9.5);
    this.state.itczLatDeg = lerp(this.state.itczLatDeg, targetItczLat, simDt * 0.9);

    const targetSahelRain = clamp(36 + amocNorm * 64, 34, 115);
    this.state.sahelRainPct = lerp(this.state.sahelRainPct, targetSahelRain, simDt * 0.9);

    const targetEuroRain = clamp(0.2 + amocNorm * 0.78 * (0.7 + 0.3 * this.controls.surfaceWinds), 0.15, 1.35);
    this.state.europeRainIntensity = lerp(this.state.europeRainIntensity, targetEuroRain, simDt * 1.0);

    // Sudden freeze visual coverage
    const targetFreeze =
      this.state.status === 'collapsed'
        ? clamp(1.0 - (this.state.amocSv / 5.2) * 0.25, 0.65, 1.0)
        : this.state.amocSv < 7.5
          ? clamp((7.5 - this.state.amocSv) / 3.5, 0, 0.35)
          : 0;
    this.state.freezeLevel = lerp(this.state.freezeLevel, targetFreeze, simDt * 0.95);

    this.state.stabilityPct = clamp((this.state.amocSv / 21.0) * 100, 0, 100);
  }

  public getRegionProbeCopy(regionId: string): { title: string; coords: string; body: string } {
    const s = this.state;
    switch (regionId) {
      case 'north-europe': {
        const tempStr = `${s.europeTempC >= 0 ? '+' : ''}${s.europeTempC.toFixed(1)}°C`;
        const weather =
          s.freezeLevel > 0.55
            ? 'Severe Arctic freeze! Sea ice expanding across UK & Scandinavia.'
            : s.amocSv < 10
              ? 'Cooling rapidly as North Atlantic heat transport falters.'
              : 'Mild maritime climate sustained by warm Atlantic storm tracks.';
        return {
          title: 'Northern Europe',
          coords: '58°N 5°E',
          body: `Mean Temp: ${tempStr} | Storm Track: ${Math.round(s.europeRainIntensity * 100)}%. ${weather}`,
        };
      }
      case 'gulf-stream': {
        const speedKts = (1.1 + (s.amocSv / 18.2) * 2.9 * (0.7 + 0.3 * this.controls.surfaceWinds)).toFixed(1);
        return {
          title: 'Gulf Stream Core',
          coords: '39°N 65°W',
          body: `Surface Flow: ${speedKts} kt | Transport: ${s.amocSv.toFixed(1)} Sv. Carries warm, salty tropical water northeastward.`,
        };
      }
      case 'itcz-sahel': {
        const latStr = s.itczLatDeg >= 0 ? `${s.itczLatDeg.toFixed(1)}°N` : `${Math.abs(s.itczLatDeg).toFixed(1)}°S`;
        const shiftNote =
          s.sahelRainPct < 70
            ? 'Rain belt displaced south — severe Sahel drought & NE Brazil flooding.'
            : 'Tropical rain belt aligned with West African monsoon.';
        return {
          title: 'ITCZ / Sahel Belt',
          coords: '11°N 14°W',
          body: `Rain Belt: ${latStr} | Sahel Rain: ${Math.round(s.sahelRainPct)}%. ${shiftNote}`,
        };
      }
      case 'gin-seas':
      default: {
        const sinkState =
          s.status === 'collapsed'
            ? 'SINK STALLED — Fresh meltwater cap blocks deep convection.'
            : s.status === 'weakening'
              ? 'Downwelling slowing — freshwater dilution reducing density.'
              : 'Strong dense-water plunge driving abyssal return flow.';
        return {
          title: 'GIN Seas Downwelling',
          coords: '69°N 9°W',
          body: `Salinity: ${s.effectiveSalinity.toFixed(1)} PSU | Density: ${s.polarDensity.toFixed(1)} kg/m³. ${sinkState}`,
        };
      }
    }
  }
}
