import EventEmitter from 'eventemitter3';
import {
  COOL_COOLDOWN,
  COOL_COST,
  COOL_DELTA,
  CORAL_PLACEMENTS,
  DEBRIS_BLOCK_RADIUS,
  DEBRIS_CLEAR_ENERGY,
  DEBRIS_CLEAR_SCORE,
  DEBRIS_SLOTS,
  DEFEAT_MAX_ALGAE,
  ENERGY_REGEN_PER_SEC,
  FISH_COOLDOWN,
  FISH_COST,
  FISH_LIFETIME,
  MAX_DEBRIS,
  MAX_ENERGY,
  MAX_PARROTFISH,
  MISSION_DURATION_SEC,
  PH_COOLDOWN,
  PH_COST,
  PH_DELTA,
  PHASES,
  STARTING_ENERGY,
  VICTORY_MIN_HEALTH,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './config';
import {
  CoralState,
  DebrisState,
  ParrotfishState,
  ReefHudSnapshot,
  ScreenState,
} from './types';

export interface SimulationEvents {
  coolPulse: (x: number, y: number, blockedCount: number) => void;
  carbonatePulse: (x: number, y: number, blockedCount: number) => void;
  fishDeployed: (fish: ParrotfishState) => void;
  fishGrazed: (fish: ParrotfishState, coral: CoralState, amount: number) => void;
  debrisSpawned: (debris: DebrisState) => void;
  debrisCleared: (debris: DebrisState) => void;
  coralRecovered: (coral: CoralState) => void;
  coralStressSpark: (coral: CoralState) => void;
  phaseChanged: (phase: number, banner: string, isDanger: boolean) => void;
  banner: (text: string, tone: 'info' | 'danger' | 'positive') => void;
  gameEnded: (victory: boolean, reason: string) => void;
}

export class ReefSimulation {
  public readonly events = new EventEmitter<SimulationEvents>();

  public screen: ScreenState = 'title';
  public corals: CoralState[] = [];
  public debris: DebrisState[] = [];
  public parrotfish: ParrotfishState[] = [];

  public tempAnomaly = 0.45; // °C above baseline (0.0 .. 3.5)
  public oceanPh = 8.12; // 7.60 .. 8.20
  public energy = STARTING_ENERGY;
  public score = 0;
  public highScore = 0;
  public elapsed = 0;
  public currentPhase = 1;
  public debrisCleared = 0;
  public endReason = '';

  public coolCooldown = 0;
  public phCooldown = 0;
  public fishCooldown = 0;

  private nextDebrisId = 1;
  private nextFishId = 1;
  private debrisTimer = 8.5;
  private heatwaveWarningCooldown = 0;
  private stressSparkTimer = 0;
  private scoreAccum = 0;

  constructor() {
    this.reset('title');
  }

  public reset(targetScreen: ScreenState = 'playing'): void {
    this.screen = targetScreen;
    this.tempAnomaly = 0.45;
    this.oceanPh = 8.12;
    this.energy = STARTING_ENERGY;
    this.score = 0;
    this.elapsed = 0;
    this.currentPhase = 1;
    this.debrisCleared = 0;
    this.endReason = '';
    this.coolCooldown = 0;
    this.phCooldown = 0;
    this.fishCooldown = 0;
    this.debrisTimer = 7.5;
    this.heatwaveWarningCooldown = 0;
    this.stressSparkTimer = 0;
    this.scoreAccum = 0;
    this.nextDebrisId = 1;
    this.nextFishId = 1;

    this.corals = CORAL_PLACEMENTS.map((p, idx) => ({
      id: idx + 1,
      species: p.species,
      x: p.x,
      y: p.y,
      scale: p.scale,
      rotation: p.rotation,
      symbiosis: 82 + (idx % 3) * 4,
      health: 86 + (idx % 2) * 4,
      macroalgae: 8 + (idx % 3) * 3,
      stress: 0,
      blocked: false,
      recoveredRecently: false,
    }));

    this.debris = [];
    this.parrotfish = [];

    // Start with 2 patrolling parrotfish so the reef feels immediately alive
    this.spawnParrotfishInternal(310, 310);
    this.spawnParrotfishInternal(960, 420);

    if (targetScreen === 'playing') {
      this.events.emit('phaseChanged', 1, PHASES[0].banner, false);
    }
  }

  public start(): void {
    this.reset('playing');
  }

  public setHighScore(score: number): void {
    if (Number.isFinite(score) && score > this.highScore) {
      this.highScore = Math.floor(score);
    }
  }

  public step(dt: number): void {
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);

    // On title screen, gently animate parrotfish swimming around the living reef
    if (this.screen === 'title') {
      this.updateParrotfish(clampedDt, true);
      return;
    }

    if (this.screen !== 'playing') {
      return;
    }

    this.elapsed += clampedDt;
    this.coolCooldown = Math.max(0, this.coolCooldown - clampedDt);
    this.phCooldown = Math.max(0, this.phCooldown - clampedDt);
    this.fishCooldown = Math.max(0, this.fishCooldown - clampedDt);
    this.heatwaveWarningCooldown = Math.max(0, this.heatwaveWarningCooldown - clampedDt);

    // Phase progression
    const phaseCfg = this.getActivePhaseConfig();
    if (phaseCfg.phase !== this.currentPhase) {
      this.currentPhase = phaseCfg.phase;
      this.events.emit(
        'phaseChanged',
        phaseCfg.phase,
        phaseCfg.banner,
        phaseCfg.phase >= 2,
      );
      // Bonus score for surviving into the next phase
      this.score += 120;
    }

    // Regenerate conservation energy
    this.energy = Math.min(MAX_ENERGY, this.energy + ENERGY_REGEN_PER_SEC * clampedDt);

    // Environmental drift: heatwave pushes temp anomaly up; acidification pulls pH down
    const wavePulse = Math.sin(this.elapsed * 0.42) * 0.22;
    const desiredTemp = phaseCfg.targetTemp + wavePulse;
    const tempDelta = (desiredTemp - this.tempAnomaly) * phaseCfg.tempDriftRate * clampedDt;
    this.tempAnomaly = clamp(this.tempAnomaly + tempDelta, 0.0, 3.5);

    const heatAcidBoost = this.tempAnomaly > 1.3 ? (this.tempAnomaly - 1.3) * 0.005 : 0;
    this.oceanPh = clamp(
      this.oceanPh - (phaseCfg.acidificationRate + heatAcidBoost) * clampedDt,
      7.60,
      8.20,
    );

    // Storm debris spawning
    this.debrisTimer -= clampedDt;
    if (this.debrisTimer <= 0 && this.debris.length < MAX_DEBRIS) {
      this.spawnDebris();
      this.debrisTimer = phaseCfg.debrisInterval;
    }
    for (const d of this.debris) {
      d.age += clampedDt;
    }

    // Mark corals blocked by storm surge debris dead zones
    for (const coral of this.corals) {
      coral.blocked = this.isPointBlocked(coral.x, coral.y);
    }

    // Update coral symbiosis, bleaching, recovery, and macroalgae smothering
    this.stressSparkTimer -= clampedDt;
    const emitSparks = this.stressSparkTimer <= 0;
    if (emitSparks) {
      this.stressSparkTimer = 0.48;
    }

    for (const coral of this.corals) {
      const localTemp = this.tempAnomaly + (coral.blocked ? 0.35 : 0);
      const localPh = this.oceanPh - (coral.blocked ? 0.05 : 0);

      // Thermal stress threshold at +1.15°C: zooxanthellae leak toxic oxygen radicals (ROS)
      const thermalStress = clamp((localTemp - 1.1) / 1.85, 0, 1);
      const phStress = clamp((7.96 - localPh) / 0.32, 0, 1);
      coral.stress = clamp(thermalStress * 0.78 + phStress * 0.32, 0, 1);

      const wasBleached = coral.symbiosis < 38;

      if (thermalStress > 0.04) {
        // Expelling zooxanthellae -> bleaching toward chalk-white
        const bleachRate = (3.4 + thermalStress * 10.5) * (coral.blocked ? 1.25 : 1.0);
        coral.symbiosis = clamp(coral.symbiosis - bleachRate * clampedDt, 0, 100);
        if (emitSparks && thermalStress > 0.22 && coral.symbiosis > 4) {
          this.events.emit('coralStressSpark', coral);
        }
      } else if (localPh >= 7.98 && coral.macroalgae < 65) {
        // Stable cool water + healthy carbonate availability -> zooxanthellae recolonize
        const phBonus = clamp((localPh - 7.96) / 0.22, 0.25, 1.35);
        const recoverRate = 5.4 * phBonus * (coral.blocked ? 0.45 : 1.0);
        coral.symbiosis = clamp(coral.symbiosis + recoverRate * clampedDt, 0, 100);
      }

      // Trigger recovery chime when a bleached coral crosses back into vibrant symbiosis
      if (wasBleached && coral.symbiosis >= 52 && !coral.recoveredRecently) {
        coral.recoveredRecently = true;
        this.score += 45;
        this.events.emit('coralRecovered', coral);
      } else if (coral.symbiosis < 30) {
        coral.recoveredRecently = false;
      }

      // Macroalgae grows much faster on bleached/exposed rock and under warm nutrient conditions
      const bleachedVulnerability = 1.0 + ((100 - coral.symbiosis) / 100) * 1.45;
      const algaeGrowth =
        (1.05 + (localTemp > 1.2 ? 0.45 : 0)) *
        bleachedVulnerability *
        phaseCfg.algaeGrowthMult *
        (coral.blocked ? 1.25 : 1.0);
      coral.macroalgae = clamp(coral.macroalgae + algaeGrowth * clampedDt, 0, 100);

      // Coral structural health depends on symbiosis (90% of food!) and absence of smothering algae
      let healthDelta = 0;
      if (coral.symbiosis < 35) {
        healthDelta -= (35 - coral.symbiosis) * 0.14;
      } else if (coral.symbiosis > 62 && localPh >= 7.96 && coral.macroalgae < 45) {
        healthDelta += 2.6 * ((localPh - 7.92) / 0.25);
      }

      if (coral.macroalgae > 40) {
        healthDelta -= (coral.macroalgae - 40) * 0.095;
      }

      coral.health = clamp(coral.health + healthDelta * clampedDt, 0, 100);
    }

    // Update grazing parrotfish
    this.updateParrotfish(clampedDt, false);

    // Passive score accumulation for healthy vibrant reef
    const avgHealth = this.getAverageHealth();
    const avgAlgae = this.getAverageMacroalgae();
    this.scoreAccum += (avgHealth / 100) * 12 * clampedDt;
    if (this.scoreAccum >= 1) {
      const pts = Math.floor(this.scoreAccum);
      this.score += pts;
      this.scoreAccum -= pts;
    }

    // Heatwave warning feedback
    if (this.tempAnomaly >= 1.85 && this.heatwaveWarningCooldown <= 0) {
      this.heatwaveWarningCooldown = 14;
      this.events.emit(
        'banner',
        'Heatwave Spike! Corals are expelling algae — trigger Cool Pulse!',
        'danger',
      );
    }

    // Check loss conditions
    if (avgHealth <= 1.0) {
      this.finishGame(false, 'All coral colonies collapsed under prolonged bleaching.');
      return;
    }
    if (avgAlgae >= DEFEAT_MAX_ALGAE) {
      this.finishGame(false, 'Invasive macroalgae completely smothered the reef.');
      return;
    }

    // Check mission completion at 120s
    if (this.elapsed >= MISSION_DURATION_SEC) {
      if (avgHealth >= VICTORY_MIN_HEALTH && avgAlgae < 65) {
        this.score += Math.round(avgHealth * 5);
        this.finishGame(
          true,
          `You balanced the reef through all 3 heatwave phases with ${Math.round(avgHealth)}% living coral health!`,
        );
      } else {
        this.finishGame(
          false,
          `Heatwaves subsided, but reef health (${Math.round(avgHealth)}%) fell short of the ${VICTORY_MIN_HEALTH}% recovery threshold.`,
        );
      }
    }
  }

  public useCool(originX = WORLD_WIDTH / 2, originY = WORLD_HEIGHT / 2): boolean {
    if (this.screen !== 'playing') return false;
    if (this.energy < COOL_COST || this.coolCooldown > 0) return false;

    this.energy -= COOL_COST;
    this.coolCooldown = COOL_COOLDOWN;

    const blockedCount = this.corals.filter((c) => c.blocked).length;
    const flowEfficiency = 1 - (blockedCount / this.corals.length) * 0.45;
    this.tempAnomaly = clamp(this.tempAnomaly + COOL_DELTA * flowEfficiency, 0.0, 3.5);

    // Direct local relief on unblocked corals
    for (const coral of this.corals) {
      const mult = coral.blocked ? 0.35 : 1.0;
      coral.symbiosis = clamp(coral.symbiosis + 4.5 * mult, 0, 100);
    }

    this.score += 15;
    this.events.emit('coolPulse', originX, originY, blockedCount);
    if (blockedCount >= 3) {
      this.events.emit(
        'banner',
        'Storm debris is blocking cooling currents — click debris to clear it!',
        'info',
      );
    }
    return true;
  }

  public useCarbonate(originX = WORLD_WIDTH / 2, originY = WORLD_HEIGHT / 2): boolean {
    if (this.screen !== 'playing') return false;
    if (this.energy < PH_COST || this.phCooldown > 0) return false;

    this.energy -= PH_COST;
    this.phCooldown = PH_COOLDOWN;

    const blockedCount = this.corals.filter((c) => c.blocked).length;
    const flowEfficiency = 1 - (blockedCount / this.corals.length) * 0.45;
    this.oceanPh = clamp(this.oceanPh + PH_DELTA * flowEfficiency, 7.60, 8.20);

    for (const coral of this.corals) {
      const mult = coral.blocked ? 0.35 : 1.0;
      if (this.tempAnomaly < 1.55) {
        coral.symbiosis = clamp(coral.symbiosis + 5.0 * mult, 0, 100);
      }
      coral.health = clamp(coral.health + 4.0 * mult, 0, 100);
    }

    this.score += 15;
    this.events.emit('carbonatePulse', originX, originY, blockedCount);
    return true;
  }

  public deployParrotfish(targetX?: number, targetY?: number): boolean {
    if (this.screen !== 'playing') return false;
    if (this.energy < FISH_COST || this.fishCooldown > 0) return false;
    if (this.parrotfish.length >= MAX_PARROTFISH) return false;

    this.energy -= FISH_COST;
    this.fishCooldown = FISH_COOLDOWN;

    // Spawn from left or right reef edge
    const fromLeft = this.nextFishId % 2 === 1;
    const sx = fromLeft ? 130 : WORLD_WIDTH - 130;
    const sy = targetY ?? 220 + ((this.nextFishId * 97) % 300);
    const fish = this.spawnParrotfishInternal(sx, sy);

    if (targetX !== undefined && targetY !== undefined) {
      // Pick closest coral to tap point
      let best: CoralState | null = null;
      let bestDist = Infinity;
      for (const c of this.corals) {
        const d = Math.hypot(c.x - targetX, c.y - targetY);
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
      if (best) fish.targetCoralId = best.id;
    }

    this.score += 20;
    this.events.emit('fishDeployed', fish);
    return true;
  }

  public clearDebrisById(id: number): boolean {
    if (this.screen !== 'playing') return false;
    const idx = this.debris.findIndex((d) => d.id === id);
    if (idx === -1) return false;

    const [removed] = this.debris.splice(idx, 1);
    this.debrisCleared += 1;
    this.energy = Math.min(MAX_ENERGY, this.energy + DEBRIS_CLEAR_ENERGY);
    this.score += DEBRIS_CLEAR_SCORE;
    this.events.emit('debrisCleared', removed);
    this.events.emit(
      'banner',
      `Current restored! +${DEBRIS_CLEAR_ENERGY} Flow Energy`,
      'positive',
    );
    return true;
  }

  public clearFirstDebris(): boolean {
    if (this.debris.length === 0) return false;
    return this.clearDebrisById(this.debris[0].id);
  }

  public isPointBlocked(x: number, y: number): boolean {
    for (const d of this.debris) {
      if (Math.hypot(x - d.x, y - d.y) <= d.radius) {
        return true;
      }
    }
    return false;
  }

  public getAverageHealth(): number {
    if (this.corals.length === 0) return 0;
    return this.corals.reduce((sum, c) => sum + c.health, 0) / this.corals.length;
  }

  public getAverageSymbiosis(): number {
    if (this.corals.length === 0) return 0;
    return this.corals.reduce((sum, c) => sum + c.symbiosis, 0) / this.corals.length;
  }

  public getAverageMacroalgae(): number {
    if (this.corals.length === 0) return 0;
    return this.corals.reduce((sum, c) => sum + c.macroalgae, 0) / this.corals.length;
  }

  public getFulcrumTilt(): number {
    // Returns -1 (heavy stress/collapse) to +1 (thriving symbiosis equilibrium)
    const tempScore = clamp(1 - (this.tempAnomaly - 0.5) / 2.2, -1, 1);
    const phScore = clamp((this.oceanPh - 7.92) / 0.24, -1, 1);
    const algaeScore = clamp(1 - this.getAverageMacroalgae() / 55, -1, 1);
    const symbiosisScore = clamp((this.getAverageSymbiosis() - 45) / 45, -1, 1);
    return clamp(tempScore * 0.35 + phScore * 0.2 + algaeScore * 0.25 + symbiosisScore * 0.2, -1, 1);
  }

  public getSnapshot(): ReefHudSnapshot {
    return {
      screen: this.screen,
      reefHealth: this.getAverageHealth(),
      avgSymbiosis: this.getAverageSymbiosis(),
      tempAnomaly: this.tempAnomaly,
      oceanPh: this.oceanPh,
      avgMacroalgae: this.getAverageMacroalgae(),
      fulcrumTilt: this.getFulcrumTilt(),
      energy: this.energy,
      maxEnergy: MAX_ENERGY,
      phase: this.currentPhase,
      totalPhases: PHASES.length,
      timeRemaining: Math.max(0, MISSION_DURATION_SEC - this.elapsed),
      score: Math.floor(this.score),
      highScore: Math.max(this.highScore, Math.floor(this.score)),
      parrotfishCount: this.parrotfish.length,
      maxParrotfish: MAX_PARROTFISH,
      debrisCount: this.debris.length,
      debrisCleared: this.debrisCleared,
      coolCooldown: this.coolCooldown,
      phCooldown: this.phCooldown,
      fishCooldown: this.fishCooldown,
      endReason: this.endReason,
    };
  }

  private getActivePhaseConfig() {
    let active = PHASES[0];
    for (const p of PHASES) {
      if (this.elapsed >= p.startElapsed) {
        active = p;
      }
    }
    return active;
  }

  private spawnDebris(): void {
    // Choose a slot that doesn't already have debris nearby
    const freeSlots = DEBRIS_SLOTS.filter(
      (slot) => !this.debris.some((d) => Math.hypot(d.x - slot.x, d.y - slot.y) < 110),
    );
    if (freeSlots.length === 0) return;
    const slot = freeSlots[(this.nextDebrisId - 1) % freeSlots.length];
    const d: DebrisState = {
      id: this.nextDebrisId++,
      x: slot.x + ((this.nextDebrisId * 23) % 30) - 15,
      y: slot.y + ((this.nextDebrisId * 17) % 24) - 12,
      radius: DEBRIS_BLOCK_RADIUS,
      rotation: ((this.nextDebrisId * 1.1) % (Math.PI * 2)),
      age: 0,
    };
    this.debris.push(d);
    this.events.emit('debrisSpawned', d);
    this.events.emit(
      'banner',
      'Storm surge debris washed in! Click or tap it to unblock reef currents.',
      'danger',
    );
  }

  private spawnParrotfishInternal(x: number, y: number): ParrotfishState {
    const fish: ParrotfishState = {
      id: this.nextFishId++,
      x,
      y,
      vx: x < WORLD_WIDTH / 2 ? 95 : -95,
      vy: 0,
      angle: x < WORLD_WIDTH / 2 ? 0 : Math.PI,
      targetCoralId: null,
      lifetime: 0,
      maxLifetime: FISH_LIFETIME,
      grazeCooldown: 0,
      swimPhase: this.nextFishId * 1.3,
    };
    this.parrotfish.push(fish);
    return fish;
  }

  private updateParrotfish(dt: number, ambientOnly: boolean): void {
    for (let i = this.parrotfish.length - 1; i >= 0; i--) {
      const fish = this.parrotfish[i];
      fish.swimPhase += dt * 7.2;
      fish.grazeCooldown = Math.max(0, fish.grazeCooldown - dt);

      if (!ambientOnly) {
        fish.lifetime += dt;
        if (fish.lifetime >= fish.maxLifetime) {
          this.parrotfish.splice(i, 1);
          continue;
        }
      }

      // Find best coral target (highest macroalgae, or gentle orbit on title)
      let target = this.corals.find((c) => c.id === fish.targetCoralId) ?? null;
      if (!target || (!ambientOnly && target.macroalgae < 8)) {
        target = this.pickBestAlgaeCoral(fish);
        fish.targetCoralId = target ? target.id : null;
      }

      if (target) {
        const dx = target.x - fish.x;
        const dy = target.y - fish.y;
        const dist = Math.hypot(dx, dy);
        const speed = ambientOnly ? 72 : 122;

        if (dist > 34) {
          const desiredVx = (dx / dist) * speed;
          const desiredVy = (dy / dist) * speed;
          fish.vx += (desiredVx - fish.vx) * Math.min(1, dt * 3.8);
          fish.vy += (desiredVy - fish.vy) * Math.min(1, dt * 3.8);
        } else {
          // Orbit gently around the coral while grazing
          const tangentX = -dy / Math.max(1, dist);
          const tangentY = dx / Math.max(1, dist);
          fish.vx += (tangentX * speed * 0.55 - fish.vx) * Math.min(1, dt * 4.2);
          fish.vy += (tangentY * speed * 0.55 - fish.vy) * Math.min(1, dt * 4.2);

          if (!ambientOnly && fish.grazeCooldown <= 0 && target.macroalgae > 1) {
            const eaten = Math.min(target.macroalgae, 9.5);
            target.macroalgae = clamp(target.macroalgae - eaten, 0, 100);
            fish.grazeCooldown = 0.62;
            this.score += Math.round(eaten * 1.2);
            this.events.emit('fishGrazed', fish, target, eaten);
          }
        }
      }

      fish.x = clamp(fish.x + fish.vx * dt, 90, WORLD_WIDTH - 90);
      fish.y = clamp(fish.y + fish.vy * dt, 110, WORLD_HEIGHT - 110);

      if (Math.hypot(fish.vx, fish.vy) > 6) {
        const desiredAngle = Math.atan2(fish.vy, fish.vx);
        fish.angle = lerpAngle(fish.angle, desiredAngle, Math.min(1, dt * 6.5));
      }
    }
  }

  private pickBestAlgaeCoral(fish: ParrotfishState): CoralState | null {
    let best: CoralState | null = null;
    let bestScore = -Infinity;
    for (const c of this.corals) {
      const dist = Math.hypot(c.x - fish.x, c.y - fish.y);
      const priority = c.macroalgae * 2.4 - dist * 0.06;
      if (priority > bestScore) {
        bestScore = priority;
        best = c;
      }
    }
    return best;
  }

  private finishGame(victory: boolean, reason: string): void {
    this.screen = victory ? 'victory' : 'gameover';
    this.endReason = reason;
    if (this.score > this.highScore) {
      this.highScore = Math.floor(this.score);
    }
    this.events.emit('gameEnded', victory, reason);
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}
