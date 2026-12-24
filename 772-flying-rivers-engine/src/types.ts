export type ScreenState = 'title' | 'playing' | 'gameover';

export type ToolId = 'corridor' | 'seeding' | 'satellite';

export type ZoneType =
  | 'atlantic_gateway'
  | 'central_amazon'
  | 'andean_foothills'
  | 'southern_arc'
  | 'inland_plains';

export interface SectorConfig {
  id: number;
  name: string;
  zone: ZoneType;
  /** Normalized coordinates (0..1) on the 2048x1024 satellite backdrop */
  u: number;
  v: number;
  /** Upstream moisture weight (0 = coastal source, 1 = deep inland) */
  inlandDepth: number;
  initialCanopy: number;
}

export interface SectorState extends SectorConfig {
  neighbors: number[];
  canopy: number;          // 0..100
  moisture: number;        // 0..100
  buffer: number;          // 0..100 fire-resistant bio-corridor strength
  fire: number;            // 0..100 active mega firestorm intensity
  droughtRisk: number;     // 0..100 buildup toward firestorm ignition
  phosphorus: number;      // 0..100 temporary Saharan dust fertilization boost
  rainFxTimer: number;     // seconds remaining for local cloud-seeding rain visual
  plantFxTimer: number;    // seconds remaining for bio-corridor growth pulse
}

export interface DustPlumeState {
  active: boolean;
  /** 0..1 progress across NE Atlantic into the Amazon */
  progress: number;
  /** Seconds until next Saharan dust pulse */
  nextPulseIn: number;
}

export interface SimEventAlert {
  text: string;
  kind: 'info' | 'fire' | 'dust' | 'milestone';
  duration: number;
}

export interface SimSnapshot {
  screen: ScreenState;
  paused: boolean;
  score: number;
  /** Tipping stability 0..100 (acts as lives/integrity bar) */
  lives: number;
  year: number;
  yearsSustained: number;
  monthIndex: number;
  season: 'WET' | 'DRY';
  fluxBillionTons: number;
  peakFluxBillionTons: number;
  moistureRecyclingPct: number;
  tippingThresholdPct: number;
  deforestationPct: number;
  carbonOutputMt: number;
  energy: number;
  maxEnergy: number;
  activeTool: ToolId;
  seedingCooldown: number;
  seedingMaxCooldown: number;
  satelliteCooldown: number;
  satelliteMaxCooldown: number;
  satelliteActiveTimer: number;
  satelliteScanWave: number; // 0..1 visual sweep
  firestormCount: number;
  firesDoused: number;
  corridorsPlanted: number;
  dust: DustPlumeState;
  inTippingDanger: boolean;
  player: {
    tool: ToolId;
    energy: number;
  };
}

export interface GameHandle {
  state: SimSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restart(): void;
  selectTool(tool: ToolId): void;
  triggerSatellite(): boolean;
  applyToolAtSector(sectorId: number, tool?: ToolId): boolean;
  getSectors(): SectorState[];
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
