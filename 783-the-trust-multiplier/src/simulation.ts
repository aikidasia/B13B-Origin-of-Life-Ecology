import type {
  AscensionMilestone,
  PillarType,
  RegionState,
  RoundEvent,
  RoundSummary,
  SimulationSnapshot,
  TrustTier,
} from './types';

export const PILLAR_COSTS: Record<PillarType, number> = {
  water: 25,
  medicine: 30,
  education: 35,
};

export const HOARD_CHUNK = 25;
export const MAX_ROUNDS = 12;

const SHOCK_EVENTS = [
  { round: 3, name: 'Coastal Drought', targetId: 'aquaria' },
  { round: 5, name: 'Seasonal Outbreak', targetId: 'verdantia' },
  { round: 7, name: 'Solar Grid Surge', targetId: 'aurelia' },
  { round: 9, name: 'Polar Supply Freeze', targetId: 'borealis' },
  { round: 11, name: 'Orbital Dust Storm', targetId: 'helios' },
];

export function getTrustTier(trust: number): TrustTier {
  if (trust < 35) return 'disgruntled';
  if (trust < 60) return 'wary';
  if (trust < 80) return 'cooperative';
  return 'allied';
}

export function getTrustLabel(trust: number): string {
  const tier = getTrustTier(trust);
  switch (tier) {
    case 'disgruntled':
      return 'Disgruntled';
    case 'wary':
      return 'Wary';
    case 'cooperative':
      return 'Cooperative';
    case 'allied':
      return 'Allied';
  }
}

export class TrustSimulation {
  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public round = 1;
  public maxRounds = MAX_ROUNDS;
  public budget = 100;
  public hoardedThisRound = 0;
  public prosperity = 100;
  public zeroSumBaseline = 100;
  public globalMultiplier = 1.0;
  public peakMultiplier = 1.0;
  public disastersRecovered = 0;
  public selectedRegionId = 'aquaria';
  public regions: RegionState[] = [];
  public milestones: AscensionMilestone[] = [];
  public prosperityHistory: number[] = [100];
  public baselineHistory: number[] = [100];
  public lastSummary: RoundSummary | null = null;

  constructor() {
    this.reset('title');
  }

  public reset(initialScreen: 'title' | 'playing' = 'playing'): void {
    this.screen = initialScreen;
    this.round = 1;
    this.budget = 100;
    this.hoardedThisRound = 0;
    this.prosperity = 100;
    this.zeroSumBaseline = 100;
    this.globalMultiplier = 1.0;
    this.peakMultiplier = 1.0;
    this.disastersRecovered = 0;
    this.selectedRegionId = 'aquaria';
    this.prosperityHistory = [100];
    this.baselineHistory = [100];
    this.lastSummary = null;

    this.regions = [
      {
        id: 'solara',
        name: 'Solara (You)',
        isPlayer: true,
        specialty: 'Strategic Hub • Coordinates global treaties',
        colorHex: '#fbbf24',
        colorInt: 0xfbbf24,
        spriteFrame: 0,
        angleDeg: 180,
        trust: 100,
        water: 2,
        medicine: 2,
        education: 2,
        investedThisRound: false,
        siphonedThisRound: false,
        shieldedThisRound: false,
      },
      {
        id: 'aquaria',
        name: 'Aquaria',
        isPlayer: false,
        specialty: 'Trade Archipelago • Multiplies maritime trade',
        colorHex: '#22d3ee',
        colorInt: 0x22d3ee,
        spriteFrame: 1,
        angleDeg: 240,
        trust: 52,
        water: 0,
        medicine: 0,
        education: 0,
        investedThisRound: false,
        siphonedThisRound: false,
        shieldedThisRound: false,
      },
      {
        id: 'verdantia',
        name: 'Verdantia',
        isPlayer: false,
        specialty: 'Bio-Basin • Accelerates global medicine',
        colorHex: '#34d399',
        colorInt: 0x34d399,
        spriteFrame: 2,
        angleDeg: 300,
        trust: 50,
        water: 0,
        medicine: 0,
        education: 0,
        investedThisRound: false,
        siphonedThisRound: false,
        shieldedThisRound: false,
      },
      {
        id: 'aurelia',
        name: 'Aurelia',
        isPlayer: false,
        specialty: 'Highland Labs • Multiplies global researchers',
        colorHex: '#fb7185',
        colorInt: 0xfb7185,
        spriteFrame: 3,
        angleDeg: 0,
        trust: 48,
        water: 0,
        medicine: 0,
        education: 0,
        investedThisRound: false,
        siphonedThisRound: false,
        shieldedThisRound: false,
      },
      {
        id: 'borealis',
        name: 'Borealis',
        isPlayer: false,
        specialty: 'Northern Grid • Clean energy & education',
        colorHex: '#60a5fa',
        colorInt: 0x60a5fa,
        spriteFrame: 1,
        angleDeg: 60,
        trust: 50,
        water: 0,
        medicine: 0,
        education: 0,
        investedThisRound: false,
        siphonedThisRound: false,
        shieldedThisRound: false,
      },
      {
        id: 'helios',
        name: 'Helios',
        isPlayer: false,
        specialty: 'Orbital Mesa • Boosts interstellar ascension',
        colorHex: '#a78bfa',
        colorInt: 0xa78bfa,
        spriteFrame: 3,
        angleDeg: 120,
        trust: 46,
        water: 0,
        medicine: 0,
        education: 0,
        investedThisRound: false,
        siphonedThisRound: false,
        shieldedThisRound: false,
      },
    ];

    this.milestones = [
      {
        id: 'telescope',
        name: 'Orbital Telescope',
        shortName: 'Telescope',
        reqMultiplier: 2.0,
        bonusMultiplier: 0.35,
        frameIndex: 0,
        unlocked: false,
        unlockedRound: null,
      },
      {
        id: 'lunar_hub',
        name: 'Lunar Research Hub',
        shortName: 'Lunar Hub',
        reqMultiplier: 3.4,
        bonusMultiplier: 0.65,
        frameIndex: 1,
        unlocked: false,
        unlockedRound: null,
      },
      {
        id: 'interstellar_ark',
        name: 'Interstellar Ark',
        shortName: 'Star Ark',
        reqMultiplier: 5.2,
        bonusMultiplier: 1.25,
        frameIndex: 2,
        unlocked: false,
        unlockedRound: null,
      },
    ];

    this.recomputeMultiplier();
  }

  public getNeighbors(): RegionState[] {
    return this.regions.filter((r) => !r.isPlayer);
  }

  public getRegion(id: string): RegionState | undefined {
    return this.regions.find((r) => r.id === id);
  }

  public selectRegion(id: string): void {
    const r = this.getRegion(id);
    if (r && !r.isPlayer) {
      this.selectedRegionId = id;
    }
  }

  public getGlobalTrust(): number {
    const neighbors = this.getNeighbors();
    const sum = neighbors.reduce((acc, r) => acc + r.trust, 0);
    return Math.round(sum / neighbors.length);
  }

  public recomputeMultiplier(): number {
    const neighbors = this.getNeighbors();
    let baseBonus = 0;
    let alliedCount = 0;
    let coopCount = 0;

    for (const r of neighbors) {
      const trustFactor = 0.35 + (r.trust / 100) * 0.95; // 0.35x to 1.30x
      const devPower = r.water * 0.16 + r.medicine * 0.21 + r.education * 0.28;
      baseBonus += devPower * trustFactor;

      if (r.trust >= 80) alliedCount++;
      if (r.trust >= 60) coopCount++;
    }

    // Metcalfe-inspired network synergy as more regions cooperate
    const networkSynergy = coopCount >= 2 ? Math.pow(coopCount - 1, 1.35) * 0.18 : 0;
    const allianceSynergy = alliedCount >= 2 ? alliedCount * 0.24 : 0;
    const milestoneBonus = this.milestones.reduce(
      (acc, m) => acc + (m.unlocked ? m.bonusMultiplier : 0),
      0
    );

    const total = Number((1.0 + baseBonus + networkSynergy + allianceSynergy + milestoneBonus).toFixed(2));
    this.globalMultiplier = Math.max(1.0, total);
    if (this.globalMultiplier > this.peakMultiplier) {
      this.peakMultiplier = this.globalMultiplier;
    }
    return this.globalMultiplier;
  }

  public canInvest(regionId: string, pillar: PillarType): boolean {
    if (this.screen !== 'playing') return false;
    const r = this.getRegion(regionId);
    if (!r || r.isPlayer) return false;
    const cost = PILLAR_COSTS[pillar];
    if (this.budget < cost) return false;
    return r[pillar] < 3;
  }

  public invest(regionId: string, pillar: PillarType): boolean {
    if (!this.canInvest(regionId, pillar)) return false;
    const r = this.getRegion(regionId)!;
    const cost = PILLAR_COSTS[pillar];
    this.budget -= cost;
    r[pillar] += 1;
    r.investedThisRound = true;

    // Immediate trust boost
    const trustGain = pillar === 'water' ? 14 : pillar === 'medicine' ? 16 : 18;
    r.trust = Math.min(100, r.trust + trustGain);

    // Small ripple of goodwill to other neighbors when investing in Education
    if (pillar === 'education') {
      for (const other of this.getNeighbors()) {
        if (other.id !== r.id) {
          other.trust = Math.min(100, other.trust + 2);
        }
      }
    }

    this.recomputeMultiplier();
    return true;
  }

  public canHoard(): boolean {
    return this.screen === 'playing' && this.budget >= HOARD_CHUNK;
  }

  public hoard(): boolean {
    if (!this.canHoard()) return false;
    this.budget -= HOARD_CHUNK;
    this.hoardedThisRound += HOARD_CHUNK;

    // Hoarding erodes trust among neighbors not invested in this round
    for (const r of this.getNeighbors()) {
      const drop = r.investedThisRound ? 3 : 8;
      r.trust = Math.max(5, r.trust - drop);
    }

    this.recomputeMultiplier();
    return true;
  }

  public commitRound(): RoundSummary | null {
    if (this.screen !== 'playing') return null;

    // Any leftover unspent budget is automatically hoarded
    if (this.budget > 0) {
      const leftover = this.budget;
      this.hoardedThisRound += leftover;
      this.budget = 0;
      if (leftover >= 20) {
        for (const r of this.getNeighbors()) {
          if (!r.investedThisRound) {
            r.trust = Math.max(5, r.trust - 5);
          }
        }
      }
    }

    const events: RoundEvent[] = [];
    const neighbors = this.getNeighbors();

    // Reset per-round visual markers
    for (const r of neighbors) {
      r.siphonedThisRound = false;
      r.shieldedThisRound = false;
    }

    // Reciprocal trust drift: neglected regions drift slightly down; allied regions stabilize
    for (const r of neighbors) {
      if (!r.investedThisRound && r.trust < 70) {
        r.trust = Math.max(5, r.trust - 4);
      }
    }

    this.recomputeMultiplier();

    // 1. Compute Cooperative Dividend vs. Hoard Gain
    const baseOutput = 55;
    const coopReturn = Math.round(baseOutput * this.globalMultiplier);
    const hoardGain = this.hoardedThisRound;

    // 2. Check Disgruntled Neighbor Siphoning (Trust < 35)
    let siphonLoss = 0;
    const disgruntled = neighbors.filter((r) => r.trust < 35);
    for (const r of disgruntled) {
      const stolen = Math.round(18 + (35 - r.trust) * 0.9);
      siphonLoss += stolen;
      r.siphonedThisRound = true;
      events.push({
        type: 'warning',
        headline: `${r.name} Siphoned -${stolen} Prosperity!`,
        detail: `Disgruntled neighbor (${r.trust}% trust) diverted trade routes.`,
        regionId: r.id,
      });
    }

    // 3. Check Scheduled Global/Regional Shock Events
    let disasterPrevented = false;
    let disasterRegionId: string | undefined;
    let disasterName: string | undefined;
    let disasterPenalty = 0;

    const shock = SHOCK_EVENTS.find((s) => s.round === this.round);
    if (shock) {
      const target = this.getRegion(shock.targetId);
      if (target) {
        disasterRegionId = target.id;
        disasterName = shock.name;
        const educatedNeighbors = neighbors.filter((n) => n.education >= 2).length;
        const hasAutoRecovery = target.education >= 2 || educatedNeighbors >= 3;

        if (hasAutoRecovery) {
          disasterPrevented = true;
          target.shieldedThisRound = true;
          this.disastersRecovered += 1;
          const resilienceBonus = Math.round(28 * this.globalMultiplier);
          events.push({
            type: 'positive',
            headline: `Auto-Recovery Shielded ${target.name}!`,
            detail: `Advanced Education neutralized ${shock.name} (+${resilienceBonus} resilience).`,
            regionId: target.id,
          });
          disasterPenalty = -resilienceBonus; // negative penalty = bonus
        } else {
          disasterPenalty = 45;
          target.trust = Math.max(10, target.trust - 8);
          events.push({
            type: 'warning',
            headline: `${shock.name} Hit ${target.name}!`,
            detail: `Lost -${disasterPenalty} Prosperity. Upgrade Education to Tier 2 for Auto-Recovery.`,
            regionId: target.id,
          });
        }
      }
    }

    // 4. Apply net prosperity
    const netDelta = Math.max(10, coopReturn + hoardGain - siphonLoss - disasterPenalty);
    this.prosperity += netDelta;

    // Zero-sum baseline progression (stagnant 1.0x hoarding with occasional friction)
    const baselineGain = shock ? 38 : 62;
    this.zeroSumBaseline += baselineGain;

    this.prosperityHistory.push(this.prosperity);
    this.baselineHistory.push(this.zeroSumBaseline);

    // 5. Check Planetary Ascension Milestones
    const newlyUnlocked: AscensionMilestone[] = [];
    for (const m of this.milestones) {
      if (!m.unlocked && this.globalMultiplier >= m.reqMultiplier) {
        m.unlocked = true;
        m.unlockedRound = this.round;
        newlyUnlocked.push(m);
        events.push({
          type: 'ascend',
          headline: `Ascension Unlocked: ${m.name}!`,
          detail: `Global cooperation reached ${this.globalMultiplier.toFixed(2)}× (+${m.bonusMultiplier.toFixed(2)}× permanent boost).`,
        });
      }
    }
    if (newlyUnlocked.length > 0) {
      this.recomputeMultiplier();
    }

    // Add default cooperative summary if no special events fired
    if (events.length === 0) {
      events.push({
        type: 'positive',
        headline: `Round ${this.round} Compounded: +${netDelta} Prosperity`,
        detail: `Global Multiplier at ${this.globalMultiplier.toFixed(2)}× • Reciprocal Trust ${this.getGlobalTrust()}%.`,
      });
    }

    const summary: RoundSummary = {
      round: this.round,
      coopReturn,
      hoardGain,
      siphonLoss,
      disasterPrevented,
      disasterRegionId,
      disasterName,
      newlyUnlockedMilestones: newlyUnlocked,
      events,
      netDelta,
    };
    this.lastSummary = summary;

    // 6. Advance Round or Finish Simulation
    for (const r of neighbors) {
      r.investedThisRound = false;
    }
    this.hoardedThisRound = 0;

    if (this.round >= this.maxRounds) {
      this.screen = 'gameover';
      this.budget = 0;
    } else {
      this.round += 1;
      // Next round budget grows smoothly with your multiplier so late-game feels empowering
      this.budget = Math.min(260, Math.round(95 + (this.globalMultiplier - 1) * 32));
    }

    return summary;
  }

  public getSnapshot(): SimulationSnapshot {
    return {
      screen: this.screen,
      round: this.round,
      maxRounds: this.maxRounds,
      budget: this.budget,
      hoardedThisRound: this.hoardedThisRound,
      prosperity: this.prosperity,
      zeroSumBaseline: this.zeroSumBaseline,
      globalMultiplier: this.globalMultiplier,
      peakMultiplier: this.peakMultiplier,
      globalTrust: this.getGlobalTrust(),
      disastersRecovered: this.disastersRecovered,
      selectedRegionId: this.selectedRegionId,
      regions: this.regions.map((r) => ({ ...r })),
      milestones: this.milestones.map((m) => ({ ...m })),
      prosperityHistory: [...this.prosperityHistory],
      baselineHistory: [...this.baselineHistory],
      lastSummary: this.lastSummary,
    };
  }
}
