export type GameScreen = 'title' | 'playing' | 'gameover';

export type ScenarioId = 'realistic' | 'gas_crisis' | 'silica_lockup';

export type AlertLevel = 'calm' | 'geyser' | 'elevated' | 'critical' | 'erupting';

export type InterventionId =
  | 'cold_water'
  | 'bleed_gas'
  | 'heat_sinks'
  | 'dampeners'
  | 'seismic_charge';

export interface InterventionState {
  id: InterventionId;
  label: string;
  shortLabel: string;
  hotkey: string;
  cooldown: number;
  maxCooldown: number;
  activeTimer: number;
  description: string;
}

export interface GeyserEvent {
  xNorm: number; // 0..1 along cross-section
  intensity: number; // 0..1
  timer: number;
  duration: number;
}

export interface ShockwavePulse {
  xNorm: number;
  yNorm: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

export interface VolcanoTelemetry {
  // User-tunable parameters
  silicaPct: number; // 45..75 (%)
  gasInflowPct: number; // 10..100 (%)
  sensorGainPct: number; // 0..100 (%)

  // Simulated geophysical state
  chamberTempC: number; // 700..980 °C
  crystalMushPct: number; // 15..95 % solid crystals (Yellowstone real ~85%)
  viscosityLog: number; // 2.5..8.5 log10(Pa*s)
  gasPressurePct: number; // 0..100 %
  gasPressureMPa: number; // 40..420 MPa
  faultStressPct: number; // 0..100 %
  eruptionRiskPct: number; // 0..100 %

  // Seismic channels
  surfaceNoise: number; // 0..1 (harmless hydrothermal geyser tremors)
  deepHarmonic: number; // 0..1 (true magma precursor tremor)
  chargeEcho: number; // 0..1 (active seismic charge reflection)
  cavityScanTimer: number; // >0 means crystal-mush cavities are mapped & revealed

  // Stratospheric Ash Cooling Model
  projectedVEI: number; // 2..8
  projectedCoolingC: number; // 0.1..8.5 °C global temp drop
  ashVolumeKm3: number; // 0.5..1000 km³

  // Alert & status
  alertLevel: AlertLevel;
  seismicDiagnosis: string;
  statusNote: string;

  // Run metrics
  scenario: ScenarioId;
  daysElapsed: number;
  score: number;
  eruptionTimer: number; // counts up during active eruption animation
  eruptionTriggered: boolean;
  interventionsUsed: number;
}

export interface VolcanoSimSnapshot extends VolcanoTelemetry {
  screen: GameScreen;
  interventions: Record<InterventionId, InterventionState>;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: { x: number; y: number };
    telemetry: VolcanoTelemetry;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  resetGame(scenario?: ScenarioId): void;
  triggerIntervention(id: InterventionId): boolean;
  setParameter(param: 'silicaPct' | 'gasInflowPct' | 'sensorGainPct', value: number): void;
  loadScenario(scenario: ScenarioId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
