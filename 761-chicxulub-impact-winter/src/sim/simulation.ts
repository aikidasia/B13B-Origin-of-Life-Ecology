import EventEmitter from 'eventemitter3';
import {
  CLADES,
  DEFENSE_PROJECTS,
  INSIGHT_DECK,
  PHASES,
  TRAITS,
} from '../data/simulationData';
import { FOSSIL_SITES } from '../data/worldGeo';
import type {
  CladeId,
  CladeState,
  DominoEvent,
  GlobalMetrics,
  InsightCard,
  PhaseId,
  PhaseInfo,
  ScreenState,
  TraitId,
} from '../types';

export interface SimEvents {
  stateChange: () => void;
  phaseChange: (phase: PhaseInfo) => void;
  dominoTriggered: (domino: DominoEvent) => void;
  fossilDiscovered: (siteId: string) => void;
  completed: () => void;
}

export class ChicxulubSim extends EventEmitter<SimEvents> {
  screen: ScreenState = 'title';
  /** Timeline progress 0..100 */
  timeline = 0;
  paused = true;
  speed = 1;
  rp = 45;

  activeTraits = new Set<TraitId>(['burrowing']);
  discoveredFossils = new Set<string>();
  playedInsights = new Set<string>();
  fundedDefenses = new Set<string>();
  shieldedDominoes = new Set<string>();

  /** Current 3-card Insight hand */
  hand: InsightCard[] = [];

  /** Clade survival states */
  clades: Record<CladeId, CladeState> = this.createInitialClades();

  /** Active bonuses from Insight Cards */
  private insightSunlightBonus = 0;
  private insightSulfateCut = 0;
  private insightCladeBoost: Partial<Record<CladeId, number>> = {};

  /** Planetary defense totals */
  deflectionPct = 0;
  private defenseSulfateCut = 0;

  /** Triggered Extinction Dominoes */
  dominoes: DominoEvent[] = [];
  private triggeredDominoIds = new Set<string>();

  /** Real-time physical metrics */
  metrics: GlobalMetrics = {
    surfaceTempC: 21.0,
    minTempC: 21.0,
    sunlightPct: 100,
    sulfateIndex: 0,
    biodiversityPct: 100,
  };

  private lastPhaseId: PhaseId = 'minutes';
  private rpAccumulator = 0;
  private hasReportedCompletion = false;

  constructor() {
    super();
    this.dealFreshHand();
    this.recomputeMetrics();
  }

  private createInitialClades(): Record<CladeId, CladeState> {
    const out = {} as Record<CladeId, CladeState>;
    for (const c of CLADES) {
      out[c.id] = { id: c.id, population: 100, extinct: false };
    }
    return out;
  }

  start(): void {
    this.screen = 'playing';
    this.paused = false;
    this.emit('stateChange');
  }

  restart(): void {
    this.screen = 'playing';
    this.timeline = 0;
    this.paused = false;
    this.speed = 1;
    this.rp = 45;
    this.activeTraits = new Set<TraitId>(['burrowing']);
    this.discoveredFossils.clear();
    this.playedInsights.clear();
    this.fundedDefenses.clear();
    this.shieldedDominoes.clear();
    this.insightSunlightBonus = 0;
    this.insightSulfateCut = 0;
    this.insightCladeBoost = {};
    this.deflectionPct = 0;
    this.defenseSulfateCut = 0;
    this.dominoes = [];
    this.triggeredDominoIds.clear();
    this.clades = this.createInitialClades();
    this.metrics.minTempC = 21.0;
    this.lastPhaseId = 'minutes';
    this.rpAccumulator = 0;
    this.hasReportedCompletion = false;
    this.dealFreshHand();
    this.recomputeMetrics();
    this.emit('stateChange');
  }

  togglePause(): boolean {
    this.paused = !this.paused;
    this.emit('stateChange');
    return this.paused;
  }

  setSpeed(s: number): void {
    this.speed = Math.max(1, Math.min(4, s));
    this.emit('stateChange');
  }

  getPhaseInfo(t = this.timeline): PhaseInfo {
    if (t < 25) return PHASES[0];
    if (t < 50) return PHASES[1];
    if (t < 75) return PHASES[2];
    return PHASES[3];
  }

  formatTimeline(t = this.timeline): string {
    if (t < 25) {
      const mins = (t / 25) * 60;
      const m = Math.floor(mins);
      const s = Math.floor((mins - m) * 60);
      return `T+${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
    }
    if (t < 50) {
      const hrs = 1 + ((t - 25) / 25) * 23;
      const h = Math.floor(hrs);
      const m = Math.floor((hrs - h) * 60);
      return `T+${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
    }
    if (t < 75) {
      const mos = 1 + ((t - 50) / 25) * 11;
      return `T+${mos.toFixed(1)} MONTHS`;
    }
    const yrs = 1 + ((t - 75) / 25) * 9;
    return `T+${yrs.toFixed(1)} YEARS`;
  }

  step(dtSeconds: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const clampedDt = Math.min(0.1, Math.max(0, dtSeconds));
    // Full 0..100 timeline takes ~68 seconds at 1x speed
    const advance = clampedDt * 1.48 * this.speed;
    if (this.timeline < 100) {
      this.timeline = Math.min(100, this.timeline + advance);
      // Passive paleogeophysics research income
      this.rpAccumulator += clampedDt * 2.2 * this.speed;
      if (this.rpAccumulator >= 1) {
        const gain = Math.floor(this.rpAccumulator);
        this.rp += gain;
        this.rpAccumulator -= gain;
      }
      this.recomputeMetrics();
      this.checkPhaseAndDominoes();

      if (this.timeline >= 100 && !this.hasReportedCompletion) {
        this.hasReportedCompletion = true;
        this.paused = true;
        this.screen = 'gameover';
        this.emit('completed');
      }
      this.emit('stateChange');
    }
  }

  scrubTo(targetT: number): void {
    this.timeline = Math.max(0, Math.min(100, targetT));
    if (this.timeline < 100) {
      this.hasReportedCompletion = false;
      if (this.screen === 'gameover') this.screen = 'playing';
    }
    this.recomputeMetrics();
    this.checkPhaseAndDominoes();
    this.emit('stateChange');
  }

  toggleTrait(traitId: TraitId): boolean {
    const cfg = TRAITS.find((tr) => tr.id === traitId);
    if (!cfg) return false;
    if (this.activeTraits.has(traitId)) {
      this.activeTraits.delete(traitId);
      // Refund 50% RP when toggling off to experiment freely
      this.rp += Math.floor(cfg.cost * 0.5);
    } else {
      if (this.rp < cfg.cost) return false;
      this.rp -= cfg.cost;
      this.activeTraits.add(traitId);
    }
    this.recomputeMetrics();
    this.emit('stateChange');
    return true;
  }

  dealFreshHand(costRp = 0): boolean {
    if (costRp > 0) {
      if (this.rp < costRp) return false;
      this.rp -= costRp;
    }
    const available = INSIGHT_DECK.filter((c) => !this.playedInsights.has(c.id));
    const pool = [...available];
    const picked: InsightCard[] = [];
    while (picked.length < 3 && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(idx, 1)[0]);
    }
    this.hand = picked;
    this.emit('stateChange');
    return true;
  }

  playInsight(cardId: string): boolean {
    const card = this.hand.find((c) => c.id === cardId);
    if (!card || this.rp < card.cost) return false;
    this.rp -= card.cost;
    this.playedInsights.add(card.id);
    if (card.sunlightBonus) this.insightSunlightBonus += card.sunlightBonus;
    if (card.sulfateReduction) this.insightSulfateCut += card.sulfateReduction;
    if (card.cladeBoost) {
      for (const [cid, val] of Object.entries(card.cladeBoost)) {
        const key = cid as CladeId;
        this.insightCladeBoost[key] = (this.insightCladeBoost[key] ?? 0) + (val ?? 0);
      }
    }
    if (card.dominoShield) {
      this.shieldedDominoes.add(card.dominoShield);
    }
    this.hand = this.hand.filter((c) => c.id !== cardId);
    if (this.hand.length === 0) {
      this.dealFreshHand(0);
    }
    this.recomputeMetrics();
    this.emit('stateChange');
    return true;
  }

  discoverFossil(siteId: string): boolean {
    const site = FOSSIL_SITES.find((s) => s.id === siteId);
    if (!site || this.discoveredFossils.has(siteId)) return false;
    this.discoveredFossils.add(siteId);
    this.rp += site.rewardRp;
    this.emit('fossilDiscovered', siteId);
    this.emit('stateChange');
    return true;
  }

  fundDefense(projectId: string): boolean {
    const proj = DEFENSE_PROJECTS.find((d) => d.id === projectId);
    if (!proj || this.fundedDefenses.has(projectId)) return false;
    if (this.rp < proj.cost) return false;
    this.rp -= proj.cost;
    this.fundedDefenses.add(projectId);
    this.deflectionPct = Math.min(100, this.deflectionPct + proj.deflectionGain);
    this.defenseSulfateCut = Math.min(95, this.defenseSulfateCut + proj.sulfateCut);

    if (this.deflectionPct >= 100 && !this.triggeredDominoIds.has('fracture_averted')) {
      this.triggeredDominoIds.add('fracture_averted');
      const ev: DominoEvent = {
        id: 'fracture_averted',
        title: 'TIMELINE FRACTURED: IMPACT AVERTED',
        detail: 'Bolide deflected clear of Earth! Late Cretaceous megafauna endure untouched.',
        triggeredAtT: this.timeline,
        mitigated: true,
        isFracture: true,
      };
      this.dominoes.unshift(ev);
      this.emit('dominoTriggered', ev);
    } else if (this.deflectionPct >= 38 && !this.triggeredDominoIds.has('fracture_glancing')) {
      this.triggeredDominoIds.add('fracture_glancing');
      const ev: DominoEvent = {
        id: 'fracture_glancing',
        title: 'TIMELINE FRACTURED: DEEP-OCEAN SHIFT',
        detail: 'Strike diverted off Yucatan gypsum shelf—stratospheric sulfate yield cut sharply.',
        triggeredAtT: this.timeline,
        mitigated: true,
        isFracture: true,
      };
      this.dominoes.unshift(ev);
      this.emit('dominoTriggered', ev);
    }

    this.recomputeMetrics();
    this.emit('stateChange');
    return true;
  }

  getTimelineStatusLabel(): string {
    if (this.deflectionPct >= 100) return 'IMPACT AVERTED';
    if (this.deflectionPct >= 38) return 'GLANCING STRIKE';
    if (this.metrics.biodiversityPct >= 52) return 'MITIGATED K–PG';
    return 'HISTORIC K–PG';
  }

  private recomputeMetrics(): void {
    const t = this.timeline;
    // Deflection severity factor: 1.0 = full historic Yucatan strike, 0.0 = complete miss
    const severity = this.deflectionPct >= 100
      ? 0.04
      : Math.max(0.22, 1 - (this.deflectionPct / 100) * 0.72);

    // 1. Atmospheric Sulfate & Soot Index (0..100)
    let rawSulfate = 0;
    if (t > 12) {
      const ramp = Math.min(1, (t - 12) / 48);
      const decay = t > 82 ? ((t - 82) / 18) * 0.22 : 0;
      rawSulfate = (ramp - decay) * 96 * severity;
    }
    const sulfate = Math.max(
      0,
      Math.min(100, rawSulfate - this.insightSulfateCut * 0.85 - this.defenseSulfateCut * 0.45),
    );

    // 2. Sunlight / Photosynthesis (%)
    const baseSunDrop = sulfate * 0.96;
    const sunlight = Math.max(
      2,
      Math.min(100, 100 - baseSunDrop + (t > 20 ? this.insightSunlightBonus : 0)),
    );

    // 3. Global Surface Temperature (°C): starts at +21°C (warm Late Cretaceous),
    // brief infrared heat spike in Hours (t=25..48), then crashes into sulfate impact winter (-10°C)
    let temp = 21.0;
    if (t >= 20 && t <= 50) {
      const pulse = Math.sin(((t - 20) / 30) * Math.PI);
      temp += pulse * 14.5 * severity;
    }
    if (t > 45) {
      const winterFactor = Math.min(1, (t - 45) / 36);
      const recovery = t > 86 ? ((t - 86) / 14) * 5.5 : 0;
      temp -= winterFactor * (sulfate / 100) * 32.5 - recovery;
    }

    this.metrics.sulfateIndex = Math.round(sulfate);
    this.metrics.sunlightPct = Math.round(sunlight);
    this.metrics.surfaceTempC = Math.round(temp * 10) / 10;
    if (this.metrics.surfaceTempC < this.metrics.minTempC) {
      this.metrics.minTempC = this.metrics.surfaceTempC;
    }

    // 4. Clade Population Dynamics
    const heatStress = t > 15 ? Math.min(1, (t - 15) / 35) * severity : 0;
    const darknessStress = (100 - sunlight) / 100;
    const winterStress = t > 52 ? Math.min(1, (t - 52) / 42) * (sulfate / 100) : 0;

    let totalPop = 0;
    for (const cfg of CLADES) {
      // Trait protection multiplier
      let traitShield = 0;
      for (const tr of this.activeTraits) {
        const aff = cfg.traitAffinities[tr] ?? 0;
        traitShield += aff * 0.24;
      }
      traitShield = Math.min(0.74, traitShield);

      const rawDamage =
        (heatStress * 26 * cfg.heatSensitivity +
          darknessStress * 48 * cfg.darknessSensitivity +
          winterStress * 42 * cfg.sulfateSensitivity) *
        (1 - traitShield);

      const insightBonus = this.insightCladeBoost[cfg.id] ?? 0;
      // Extinction domino extra penalty if unshielded
      let dominoPenalty = 0;
      if (
        cfg.id === 'non_avian_dinos' &&
        t > 58 &&
        !this.shieldedDominoes.has('canopy_collapse') &&
        severity > 0.3
      ) {
        dominoPenalty += 14 * severity;
      }
      if (
        cfg.id === 'marine_reptiles' &&
        t > 66 &&
        !this.shieldedDominoes.has('acid_rain') &&
        severity > 0.3
      ) {
        dominoPenalty += 12 * severity;
      }

      const pop = Math.max(0, Math.min(100, Math.round(100 - rawDamage - dominoPenalty + insightBonus)));
      this.clades[cfg.id] = {
        id: cfg.id,
        population: pop,
        extinct: pop <= 4,
      };
      totalPop += pop;
    }

    this.metrics.biodiversityPct = Math.round(totalPop / CLADES.length);
  }

  private checkPhaseAndDominoes(): void {
    const phase = this.getPhaseInfo();
    if (phase.id !== this.lastPhaseId) {
      this.lastPhaseId = phase.id;
      this.emit('phaseChange', phase);
    }

    if (this.deflectionPct >= 100) return;

    const tryDomino = (
      id: string,
      condition: boolean,
      title: string,
      detail: string,
      mitigated: boolean,
    ) => {
      if (!condition || this.triggeredDominoIds.has(id)) return;
      this.triggeredDominoIds.add(id);
      const ev: DominoEvent = {
        id,
        title: mitigated ? `${title} [MITIGATED]` : title,
        detail,
        triggeredAtT: this.timeline,
        mitigated,
      };
      this.dominoes.unshift(ev);
      if (this.dominoes.length > 6) this.dominoes.pop();
      this.emit('dominoTriggered', ev);
    };

    tryDomino(
      'thermal_firestorm',
      this.timeline >= 32,
      'DOMINO: THERMAL FIRESTORM',
      'Re-entering rock-rain ignites continental forests. Burrowing & Flight shelter survivors.',
      this.shieldedDominoes.has('thermal_firestorm') || this.activeTraits.has('burrowing'),
    );

    tryDomino(
      'canopy_collapse',
      this.metrics.sunlightPct <= 28 && this.timeline >= 52,
      'DOMINO: CANOPY COLLAPSE',
      'Sunlight plunges below photosynthesis threshold. Large herbivores face starvation.',
      this.shieldedDominoes.has('canopy_collapse') || this.activeTraits.has('seed_eating'),
    );

    tryDomino(
      'acid_rain',
      this.metrics.sulfateIndex >= 64 && this.timeline >= 64,
      'DOMINO: OCEAN ACIDIFICATION',
      'Sulfuric acid rain collapses surface plankton chains, devastating marine reptiles.',
      this.shieldedDominoes.has('acid_rain'),
    );

    tryDomino(
      'apex_starvation',
      this.clades.non_avian_dinos.population <= 28 && this.timeline >= 74,
      'DOMINO: APEX TROPHIC CASCADE',
      'Large non-avian dinosaurs cross extinction threshold while small mammals & birds radiate.',
      this.shieldedDominoes.has('apex_starvation') || this.deflectionPct >= 38,
    );
  }
}
