import { CHANNEL_ORDER, EDUCATIONAL_FACTS, SURGE_EVENTS, UPGRADES } from './data';
import type { ChannelId, DayReport, SimState, SurgeEvent, UpgradeId } from './types';

export interface SimCallbacks {
  onSurge?: (ev: SurgeEvent) => void;
  onDayComplete?: (report: DayReport) => void;
  onGameOver?: (reason: string) => void;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export class MetabolicSim {
  public state: SimState;
  private cb: SimCallbacks;
  private eventIndex = 0;

  constructor(cb: SimCallbacks = {}) {
    this.cb = cb;
    this.state = this.createInitialState(0, 1);
  }

  public createInitialState(highScore: number, bestDay: number): SimState {
    return {
      screen: 'title',
      paused: false,
      day: 1,
      dayTime: 0,
      dayDuration: 30,
      score: 0,
      highScore,
      bestDay,
      insight: 20,

      budgetCap: 2400,
      totalBurn: 2400,
      channels: {
        basal: 1220,
        movement: 340,
        stress: 440,
        repair: 400,
      },

      nutritionIntake: 2420,
      weight: 70.0,
      health: 76,
      lives: 3,

      fulcrumTarget: 0,
      fulcrumAngle: 0,
      fulcrumVelocity: 0,

      warningActive: false,
      warningReason: '',
      warningIntensity: 0,

      activeEvent: null,
      nextEventIn: 5.5,

      upgrades: {
        mitochondria: 0,
        cortisolBuffer: 0,
        activeRecovery: 0,
      },

      selectedChannel: 'movement',
      profileLabel: 'Office Worker',

      lastReport: null,
      gameOverReason: '',

      dayHealthSum: 0,
      dayStressSum: 0,
      daySamples: 0,
    };
  }

  public setRecords(highScore: number, bestDay: number): void {
    this.state.highScore = Math.max(this.state.highScore, highScore);
    this.state.bestDay = Math.max(this.state.bestDay, bestDay);
  }

  public startNewGame(): void {
    const { highScore, bestDay } = this.state;
    this.state = this.createInitialState(highScore, bestDay);
    this.state.screen = 'playing';
    // Start Day 1 in an "Office Worker" baseline (elevated stress, low movement)
    // so boosting Movement immediately shows Stress siphoning into Repair, and the first Surge triggers the Warning Siren!
    this.state.channels = {
      basal: 1250,
      movement: 300,
      stress: 400,
      repair: 450,
    };
    this.recomputeDerived();
  }

  public getBasalFloor(): number {
    return Math.max(880, 1020 - this.state.upgrades.mitochondria * 28);
  }

  public getUpgradeCost(id: UpgradeId): number {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return 999;
    return def.baseCost + this.state.upgrades[id] * def.costStep;
  }

  public buyUpgrade(id: UpgradeId): boolean {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return false;
    const lvl = this.state.upgrades[id];
    if (lvl >= def.maxLevel) return false;
    const cost = this.getUpgradeCost(id);
    if (this.state.insight < cost) return false;

    this.state.insight -= cost;
    this.state.upgrades[id] = lvl + 1;
    this.recomputeDerived();
    return true;
  }

  public nextDay(): void {
    if (this.state.screen !== 'summary') return;
    this.state.day += 1;
    this.state.bestDay = Math.max(this.state.bestDay, this.state.day);
    this.state.dayTime = 0;
    this.state.dayHealthSum = 0;
    this.state.dayStressSum = 0;
    this.state.daySamples = 0;
    this.state.activeEvent = null;
    this.state.nextEventIn = Math.max(3.5, 5.5 - this.state.day * 0.25);
    this.state.lastReport = null;
    this.state.screen = 'playing';
    this.recomputeDerived();
  }

  public endDayNow(): void {
    if (this.state.screen !== 'playing') return;
    this.completeDay();
  }

  public setNutrition(kcal: number): void {
    this.state.nutritionIntake = Math.round(clamp(kcal, 1800, 3000) / 10) * 10;
  }

  public adjustNutrition(delta: number): void {
    this.setNutrition(this.state.nutritionIntake + delta);
  }

  public adjustChannel(id: ChannelId, delta: number): void {
    this.setChannel(id, this.state.channels[id] + delta);
  }

  /**
   * Constrained Energy Model allocator:
   * Total across all 4 channels stays pinned to `budgetCap` (2400 kcal).
   * Raising Movement preferentially siphons energy out of Stress Inflammation
   * (demonstrating the Constrained Energy Model) and boosts Repair!
   */
  public setChannel(id: ChannelId, rawTarget: number): void {
    const cap = this.state.budgetCap;
    const ch = this.state.channels;
    const mins: Record<ChannelId, number> = {
      basal: 700,
      movement: 80,
      stress: 60,
      repair: 120,
    };
    const maxs: Record<ChannelId, number> = {
      basal: 1650,
      movement: 1050,
      stress: 950,
      repair: 950,
    };

    const target = clamp(rawTarget, mins[id], maxs[id]);
    const oldVal = ch[id];
    const delta = target - oldVal;
    if (Math.abs(delta) < 0.5) return;

    ch[id] = target;

    if (id === 'movement' && delta > 0) {
      // Constrained Energy Paradox: increasing Movement actively pulls from Stress Inflammation first!
      const siphonEfficiency = 0.72 + this.state.upgrades.activeRecovery * 0.06;
      const desiredStressPull = delta * siphonEfficiency;
      const availableStress = Math.max(0, ch.stress - mins.stress);
      const pulledFromStress = Math.min(desiredStressPull, availableStress);
      ch.stress -= pulledFromStress;

      // Active Recovery bonus: if Stress had extra inflammation, redirect a bit more from Stress into Repair!
      const bonusRedirect = Math.min(
        Math.max(0, ch.stress - mins.stress),
        delta * (0.14 + this.state.upgrades.activeRecovery * 0.05)
      );
      ch.stress -= bonusRedirect;
      ch.repair = Math.min(maxs.repair, ch.repair + bonusRedirect);

      // Rebalance any remaining difference from Basal & Repair proportionally
      this.rebalanceToCap(id, mins, maxs);
    } else if (id === 'stress' && delta < 0) {
      // Trimming stress directly feeds Repair & Movement
      const freed = -delta;
      ch.repair = Math.min(maxs.repair, ch.repair + freed * 0.65);
      ch.movement = Math.min(maxs.movement, ch.movement + freed * 0.35);
      this.rebalanceToCap(id, mins, maxs);
    } else {
      this.rebalanceToCap(id, mins, maxs);
    }

    this.recomputeDerived();
  }

  private rebalanceToCap(
    locked: ChannelId,
    mins: Record<ChannelId, number>,
    maxs: Record<ChannelId, number>
  ): void {
    const ch = this.state.channels;
    const cap = this.state.budgetCap;

    for (let pass = 0; pass < 3; pass++) {
      const sum = ch.basal + ch.movement + ch.stress + ch.repair;
      let diff = cap - sum;
      if (Math.abs(diff) < 0.1) break;

      const others = CHANNEL_ORDER.filter((k) => k !== locked);
      const weights = others.map((k) => {
        if (diff > 0) return Math.max(0, maxs[k] - ch[k]);
        return Math.max(0, ch[k] - mins[k]);
      });
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      if (totalWeight <= 0.001) break;

      for (let i = 0; i < others.length; i++) {
        const k = others[i];
        const share = (weights[i] / totalWeight) * diff;
        ch[k] = clamp(ch[k] + share, mins[k], maxs[k]);
      }
    }

    // Final exact integer snap on basal if tiny float drift
    const sum = ch.basal + ch.movement + ch.stress + ch.repair;
    if (Math.abs(cap - sum) > 0.01) {
      ch.basal = clamp(ch.basal + (cap - sum), mins.basal, maxs.basal);
    }
  }

  private spawnSurgeEvent(): void {
    const tpl = SURGE_EVENTS[this.eventIndex % SURGE_EVENTS.length];
    this.eventIndex += 1;
    // Slight day scaling for negative stress surges
    const dayScale = 1 + (this.state.day - 1) * 0.1;
    const bufferMult = Math.max(0.25, 1 - this.state.upgrades.cortisolBuffer * 0.18);

    const ev: SurgeEvent = {
      ...tpl,
      remaining: tpl.duration,
      stressPush:
        tpl.stressPush > 0
          ? tpl.stressPush * dayScale * bufferMult
          : tpl.stressPush,
    };

    this.state.activeEvent = ev;
    this.cb.onSurge?.(ev);
  }

  private completeDay(): void {
    const s = this.state;
    const samples = Math.max(1, s.daySamples);
    const avgHealth = s.dayHealthSum / samples;
    const avgStress = s.dayStressSum / samples;

    const healthBonus = Math.round(avgHealth * 0.45);
    const stressBonus = Math.max(0, Math.round((380 - avgStress) * 0.08));
    const weightPenalty = Math.abs(s.weight - 70) > 6 ? -8 : 8;
    const insightEarned = Math.max(18, healthBonus + stressBonus + weightPenalty);

    s.insight += insightEarned;
    s.score += Math.round(avgHealth * 10 + stressBonus * 6 + s.day * 50);
    s.highScore = Math.max(s.highScore, s.score);
    s.bestDay = Math.max(s.bestDay, s.day);

    const report: DayReport = {
      day: s.day,
      insightEarned,
      avgHealth: Math.round(avgHealth),
      avgStress: Math.round(avgStress),
      weightEnd: Math.round(s.weight * 10) / 10,
      totalBurn: Math.round(s.totalBurn),
      profileLabel: s.profileLabel,
      fact: EDUCATIONAL_FACTS[(s.day - 1) % EDUCATIONAL_FACTS.length],
    };

    s.lastReport = report;
    s.activeEvent = null;
    s.warningActive = false;
    s.warningIntensity = 0;
    s.screen = 'summary';
    this.cb.onDayComplete?.(report);
  }

  private recomputeDerived(): void {
    const s = this.state;
    const ch = s.channels;

    // Constrained Energy Model: even doubling Movement only nudges Total Daily Burn slightly (~2360..2475 kcal)
    const activityNudge = clamp((ch.movement - 360) * 0.11, -45, 75);
    s.totalBurn = Math.round(s.budgetCap + activityNudge);

    // Educational lifestyle profile
    if (ch.movement >= 560 && ch.stress <= 260) {
      s.profileLabel = 'Hunter-Gatherer';
    } else if (ch.movement >= 400 && ch.stress <= 360) {
      s.profileLabel = 'Active Planner';
    } else if (ch.stress >= 430) {
      s.profileLabel = 'Overstressed Desk';
    } else {
      s.profileLabel = 'Office Worker';
    }

    // Check warning thresholds
    const basalFloor = this.getBasalFloor() + (s.activeEvent?.basalDemandDelta ?? 0);
    let warnReason = '';
    if (ch.stress > 430) {
      warnReason = 'HIGH STRESS INFLAMMATION';
    } else if (ch.basal < basalFloor - 40) {
      warnReason = 'BASAL METABOLISM STARVED';
    } else if (ch.repair < 240) {
      warnReason = 'CELLULAR REPAIR DEFICIT';
    } else if (s.health < 30) {
      warnReason = 'CRITICAL LONGEVITY DROP';
    } else if (s.weight < 56 || s.weight > 86) {
      warnReason = s.weight > 86 ? 'CALORIE SURPLUS WEIGHT GAIN' : 'CALORIE DEFICIT WEIGHT LOSS';
    }

    s.warningActive = warnReason.length > 0 && s.screen === 'playing';
    s.warningReason = warnReason;

    // Fulcrum balance target (-1 = heavy stress/starvation left, +1 = healthy vitality right)
    const stressLoad = clamp((ch.stress - 220) / 360, 0, 1.2);
    const basalStarve = ch.basal < basalFloor ? clamp((basalFloor - ch.basal) / 220, 0, 1) : 0;
    const repairDeficit = ch.repair < 300 ? clamp((300 - ch.repair) / 180, 0, 0.9) : 0;
    const leftLoad = stressLoad + basalStarve + repairDeficit;

    const movementVitality = clamp((ch.movement - 180) / 480, 0, 0.85);
    const repairVitality = clamp((ch.repair - 260) / 420, 0, 0.85);
    const rightLoad = (movementVitality + repairVitality) * 0.72;

    s.fulcrumTarget = clamp(rightLoad - leftLoad, -1, 1);

    // Lives mirror (1..3) for standard HUD/playtest compatibility
    if (s.health <= 0) s.lives = 0;
    else if (s.health < 34) s.lives = 1;
    else if (s.health < 67) s.lives = 2;
    else s.lives = 3;
  }

  public step(dt: number): void {
    const s = this.state;
    const clampedDt = clamp(dt, 0, 0.1);

    // Animate fulcrum spring even on title screen (gentle idle motion)
    if (s.screen === 'title') {
      const t = performance.now() * 0.001;
      s.fulcrumTarget = Math.sin(t * 0.9) * 0.18;
      this.stepFulcrum(clampedDt);
      return;
    }

    if (s.screen !== 'playing' || s.paused) {
      this.stepFulcrum(clampedDt);
      return;
    }

    s.dayTime += clampedDt;

    // Random Metabolic Surge Event timer
    if (s.activeEvent) {
      s.activeEvent.remaining -= clampedDt;
      const ev = s.activeEvent;

      // Apply continuous event pressure to channels while maintaining constrained cap
      if (Math.abs(ev.stressPush) > 0.1) {
        this.applyEventShift('stress', ev.stressPush * clampedDt);
      }
      if (Math.abs(ev.movementPush) > 0.1) {
        this.applyEventShift('movement', ev.movementPush * clampedDt);
      }

      if (ev.remaining <= 0) {
        s.activeEvent = null;
        s.nextEventIn = Math.max(4.5, 8.0 - s.day * 0.35);
      }
    } else {
      s.nextEventIn -= clampedDt;
      if (s.nextEventIn <= 0 && s.dayTime < s.dayDuration - 5) {
        this.spawnSurgeEvent();
      }
    }

    // Subtle baseline sedentary drift (life naturally nudges stress up slightly if movement is low)
    if (s.channels.movement < 340) {
      const sedentaryStress = (340 - s.channels.movement) * 0.028 * clampedDt;
      this.applyEventShift('stress', sedentaryStress);
    }

    this.recomputeDerived();
    this.stepFulcrum(clampedDt);

    // Nutrition drives Weight (Intake - Constrained Burn)
    const effectiveIntake = s.nutritionIntake + (s.activeEvent?.intakeDelta ?? 0);
    const kcalBalance = effectiveIntake - s.totalBurn;
    s.weight = clamp(s.weight + (kcalBalance / 1500) * clampedDt, 46, 98);

    // Exercise + Repair + Low Stress drive Health & Longevity
    const ch = s.channels;
    const basalFloor = this.getBasalFloor() + (s.activeEvent?.basalDemandDelta ?? 0);
    const mitoMult = 1 + s.upgrades.mitochondria * 0.15;
    const eventRepairMult = s.activeEvent?.repairMult ?? 1.0;

    // Movement amplifies Repair effectiveness (Constrained Energy synergy)
    const movementSynergy = clamp(0.65 + (ch.movement / 600) * 0.65, 0.65, 1.45);
    const repairGain =
      Math.max(0, (ch.repair - 270) / 140) * movementSynergy * mitoMult * eventRepairMult * 2.2;

    let healthDelta = repairGain;

    // Stress Inflammation drain
    if (ch.stress > 340) {
      healthDelta -= ((ch.stress - 340) / 90) * 3.1;
    }
    // Basal starvation drain
    if (ch.basal < basalFloor) {
      healthDelta -= ((basalFloor - ch.basal) / 80) * 3.6;
    }
    // Repair starvation drain
    if (ch.repair < 260) {
      healthDelta -= ((260 - ch.repair) / 70) * 2.6;
    }
    // Extreme weight drift penalty
    const weightDev = Math.abs(s.weight - 70);
    if (weightDev > 10) {
      healthDelta -= (weightDev - 10) * 0.28;
    }

    s.health = clamp(s.health + healthDelta * clampedDt, 0, 100);

    // Score ticks up steadily when healthy
    if (s.health >= 45 && !s.warningActive) {
      s.score += Math.round((s.health * 0.18 + (ch.movement / 200)) * clampedDt * 10);
      s.highScore = Math.max(s.highScore, s.score);
    }

    // Smooth warning siren pulse intensity
    const targetWarn = s.warningActive ? 1 : 0;
    s.warningIntensity += (targetWarn - s.warningIntensity) * Math.min(1, clampedDt * 6);

    // Track day averages
    s.dayHealthSum += s.health;
    s.dayStressSum += ch.stress;
    s.daySamples += 1;

    // Check loss condition
    if (s.health <= 0.1) {
      s.health = 0;
      s.lives = 0;
      s.screen = 'gameover';
      s.warningActive = false;
      s.gameOverReason =
        ch.stress > 420
          ? 'Chronic Stress Inflammation overwhelmed cellular repair.'
          : ch.basal < basalFloor
          ? 'Basal Metabolism fell too low to sustain organ function.'
          : 'Cellular Longevity collapsed under metabolic imbalance.';
      this.cb.onGameOver?.(s.gameOverReason);
      return;
    }

    if (s.weight <= 48 || s.weight >= 96) {
      s.lives = 0;
      s.screen = 'gameover';
      s.warningActive = false;
      s.gameOverReason =
        s.weight >= 96
          ? 'Sustained Nutrition surplus drove severe metabolic overload.'
          : 'Sustained Nutrition deficit caused severe energy depletion.';
      this.cb.onGameOver?.(s.gameOverReason);
      return;
    }

    // Check day completion
    if (s.dayTime >= s.dayDuration) {
      this.completeDay();
    }
  }

  private applyEventShift(id: ChannelId, delta: number): void {
    const ch = this.state.channels;
    const mins: Record<ChannelId, number> = {
      basal: 700,
      movement: 80,
      stress: 60,
      repair: 120,
    };
    const maxs: Record<ChannelId, number> = {
      basal: 1650,
      movement: 1050,
      stress: 950,
      repair: 950,
    };
    ch[id] = clamp(ch[id] + delta, mins[id], maxs[id]);
    this.rebalanceToCap(id, mins, maxs);
  }

  private stepFulcrum(dt: number): void {
    const s = this.state;
    const stiffness = 18;
    const damping = 5.5;
    const acc = (s.fulcrumTarget - s.fulcrumAngle) * stiffness - s.fulcrumVelocity * damping;
    s.fulcrumVelocity += acc * dt;
    s.fulcrumAngle = clamp(s.fulcrumAngle + s.fulcrumVelocity * dt, -1.15, 1.15);
  }
}
