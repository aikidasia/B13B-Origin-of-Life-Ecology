import EventEmitter from 'eventemitter3';
import {
  MAX_YEAR,
  SEAFLOOR_Y,
  STAGES,
  TOOLS,
  WHALE_SPAN_HALF,
  WHALE_X,
  WHALE_Y,
  WORLD_WIDTH,
  getStageForYear,
} from './config';
import type {
  CoralEntity,
  GameSnapshot,
  HagfishEntity,
  MatEntity,
  OsedaxEntity,
  RatingLabel,
  ScreenMode,
  SharkEntity,
  StageId,
  StageReport,
  ToolId,
  TubewormEntity,
} from './types';

export interface SimEvents {
  state: (snapshot: GameSnapshot) => void;
  'stage-change': (stageId: StageId) => void;
  feedback: (ev: { x: number; y: number; text: string; color: string }) => void;
  ripple: (ev: { x: number; y: number; color: number; maxRadius: number }) => void;
  'bloom-pulse': (ev: { count: number }) => void;
  'current-wave': () => void;
  'shark-spawn': (ev: { id: number }) => void;
  sfx: (key: 'deploy' | 'bloom' | 'mat_spread' | 'sonar_deter' | 'stage_shift' | 'shark_alert' | 'ui_click') => void;
  gameover: (snapshot: GameSnapshot) => void;
}

export class EcosystemSim extends EventEmitter<SimEvents> {
  screen: ScreenMode = 'title';
  year = 0;
  stage: StageId = 1;
  speed: 1 | 2 | 4 = 1;
  paused = false;
  selectedTool: ToolId = 'hagfish';

  carbonSequestered = 0;
  ecosystemHealth = 86;

  nutrients = {
    flesh: 100,
    lipids: 28,
    sulfides: 10,
  };

  cooldowns: Record<ToolId, number> = {
    hagfish: 0,
    deter: 0,
    osedax: 0,
    bloom: 0,
    mat: 0,
    tubeworm: 0,
    coral: 0,
    current: 0,
  };

  hagfish: HagfishEntity[] = [];
  sharks: SharkEntity[] = [];
  osedax: OsedaxEntity[] = [];
  mats: MatEntity[] = [];
  tubeworms: TubewormEntity[] = [];
  corals: CoralEntity[] = [];

  sharksDeterred = 0;
  bloomsTriggered = 0;
  currentsTriggered = 0;
  cameraX = WHALE_X;

  private nextId = 1;
  private sharkSpawnTimer = 4.2;
  private disruptionAccum = 0;
  private currentBoostTimer = 0;
  private stageReports = new Map<StageId, StageReport>();
  private rngState = 133742;

  constructor() {
    super();
    this.seedAmbientTitleScene();
  }

  private rand(): number {
    // Deterministic LCG for predictable sim(seconds)
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  private seedAmbientTitleScene(): void {
    this.hagfish = [];
    this.sharks = [];
    this.osedax = [];
    this.mats = [];
    this.tubeworms = [];
    this.corals = [];
    // Populate 3 gentle hagfish swimming around the newly fallen whale for the live title backdrop
    for (let i = 0; i < 3; i++) {
      this.spawnHagfish(WHALE_X - 180 + i * 170, WHALE_Y - 60 - i * 18);
    }
  }

  resetForRun(): void {
    this.rngState = 133742;
    this.nextId = 1;
    this.screen = 'playing';
    this.year = 0;
    this.stage = 1;
    this.speed = 1;
    this.paused = false;
    this.selectedTool = 'hagfish';

    this.carbonSequestered = 0.6;
    this.ecosystemHealth = 88;
    this.nutrients = { flesh: 100, lipids: 28, sulfides: 10 };

    for (const key of Object.keys(this.cooldowns) as ToolId[]) {
      this.cooldowns[key] = 0;
    }

    this.hagfish = [];
    this.sharks = [];
    this.osedax = [];
    this.mats = [];
    this.tubeworms = [];
    this.corals = [];
    this.sharksDeterred = 0;
    this.bloomsTriggered = 0;
    this.currentsTriggered = 0;
    this.sharkSpawnTimer = 4.0;
    this.disruptionAccum = 0;
    this.currentBoostTimer = 0;
    this.stageReports.clear();

    // Two pioneer hagfish arrive immediately
    this.spawnHagfish(WHALE_X - 140, WHALE_Y - 58);
    this.spawnHagfish(WHALE_X + 120, WHALE_Y - 72);

    this.emit('stage-change', 1);
    this.emit('state', this.getSnapshot());
  }

  setPaused(p: boolean): void {
    if (this.screen !== 'playing') return;
    this.paused = p;
    this.emit('state', this.getSnapshot());
  }

  setSpeed(s: 1 | 2 | 4): void {
    this.speed = s;
    if (this.paused && this.screen === 'playing') {
      this.paused = false;
    }
    this.emit('state', this.getSnapshot());
  }

  selectTool(tool: ToolId): void {
    this.selectedTool = tool;
    this.emit('state', this.getSnapshot());
  }

  canAfford(toolId: ToolId): boolean {
    const def = TOOLS[toolId];
    if (this.cooldowns[toolId] > 0.01) return false;
    if (def.costType === 'free') return true;
    return this.nutrients[def.costType] >= def.costAmount;
  }

  private spendCost(toolId: ToolId): boolean {
    const def = TOOLS[toolId];
    if (!this.canAfford(toolId)) return false;
    if (def.costType !== 'free') {
      this.nutrients[def.costType] = Math.max(0, this.nutrients[def.costType] - def.costAmount);
    }
    this.cooldowns[toolId] = def.cooldownSec;
    return true;
  }

  triggerGlobalTool(toolId: ToolId): boolean {
    if (this.screen !== 'playing') return false;
    if (toolId === 'bloom') {
      return this.triggerOsedaxBloom();
    }
    if (toolId === 'current') {
      return this.triggerAbyssalCurrent();
    }
    if (toolId === 'deter') {
      // Find nearest active shark or pulse at whale center
      const activeShark = this.sharks.find((s) => !s.deterred);
      const tx = activeShark ? activeShark.x : WHALE_X;
      const ty = activeShark ? activeShark.y : WHALE_Y - 120;
      return this.triggerSonarDeterrent(tx, ty);
    }
    return false;
  }

  triggerActionAt(worldX: number, worldY: number): boolean {
    if (this.screen !== 'playing') return false;

    // Clicking directly on an active Sleeper Shark always deters it if cooldown is ready
    const clickedShark = this.sharks.find(
      (s) => !s.deterred && Math.hypot(s.x - worldX, s.y - worldY) < 120
    );
    if (clickedShark && this.cooldowns.deter <= 0.01) {
      return this.triggerSonarDeterrent(clickedShark.x, clickedShark.y);
    }

    const tool = this.selectedTool;
    switch (tool) {
      case 'hagfish':
        return this.deployHagfishAt(worldX, worldY);
      case 'deter':
        return this.triggerSonarDeterrent(worldX, worldY);
      case 'osedax':
        return this.deployOsedaxAt(worldX, worldY);
      case 'bloom':
        return this.triggerOsedaxBloom();
      case 'mat':
        return this.deployMatAt(worldX);
      case 'tubeworm':
        return this.deployTubewormAt(worldX);
      case 'coral':
        return this.deployCoralAt(worldX, worldY);
      case 'current':
        return this.triggerAbyssalCurrent();
    }
  }

  private spawnHagfish(x: number, y: number): void {
    const cx = Math.max(WHALE_X - 380, Math.min(WHALE_X + 380, x));
    const cy = Math.max(WHALE_Y - 210, Math.min(SEAFLOOR_Y - 18, y));
    this.hagfish.push({
      id: this.nextId++,
      x: cx,
      y: cy,
      targetX: WHALE_X + (this.rand() - 0.5) * 440,
      targetY: WHALE_Y - 45 - this.rand() * 85,
      vx: (this.rand() - 0.5) * 40,
      vy: 0,
      facingRight: this.rand() > 0.5,
      disruptedTimer: 0,
      phase: this.rand() * Math.PI * 2,
    });
  }

  private deployHagfishAt(worldX: number, worldY: number): boolean {
    if (this.hagfish.length >= 14) {
      this.emit('feedback', { x: worldX, y: worldY - 24, text: 'Scavenger capacity reached', color: '#9bc3da' });
      return false;
    }
    if (!this.spendCost('hagfish')) {
      this.emit('feedback', { x: worldX, y: worldY - 24, text: 'Need 10 Flesh', color: '#f28a8a' });
      return false;
    }
    this.spawnHagfish(worldX, worldY);
    this.carbonSequestered += 0.35;
    this.emit('ripple', { x: worldX, y: worldY, color: 0x58e1eb, maxRadius: 72 });
    this.emit('feedback', { x: worldX, y: worldY - 30, text: '+Hagfish', color: '#58e1eb' });
    this.emit('sfx', 'deploy');
    this.emit('state', this.getSnapshot());
    return true;
  }

  private triggerSonarDeterrent(worldX: number, worldY: number): boolean {
    if (!this.spendCost('deter')) {
      this.emit('feedback', { x: worldX, y: worldY - 24, text: 'Sonar recharging...', color: '#9bc3da' });
      return false;
    }
    this.emit('ripple', { x: worldX, y: worldY, color: 0x58e1eb, maxRadius: 280 });
    this.emit('sfx', 'sonar_deter');

    let deterredCount = 0;
    for (const shark of this.sharks) {
      if (!shark.deterred && Math.hypot(shark.x - worldX, shark.y - worldY) < 380) {
        shark.deterred = true;
        shark.deterTimer = 6.0;
        // Turn away from the whale center
        const goRight = shark.x >= WHALE_X;
        shark.facingRight = goRight;
        shark.vx = goRight ? 165 : -165;
        deterredCount++;
      }
    }

    if (deterredCount > 0) {
      this.sharksDeterred += deterredCount;
      const bonusCarbon = 0.85 * deterredCount;
      this.carbonSequestered += bonusCarbon;
      this.ecosystemHealth = Math.min(100, this.ecosystemHealth + 4 * deterredCount);
      this.emit('feedback', {
        x: worldX,
        y: worldY - 36,
        text: `Shark Redirected! +${bonusCarbon.toFixed(1)}t C`,
        color: '#48e5a7',
      });
    } else {
      this.emit('feedback', { x: worldX, y: worldY - 30, text: 'Sonar Pulse', color: '#58e1eb' });
    }
    this.emit('state', this.getSnapshot());
    return true;
  }

  private deployOsedaxAt(worldX: number, worldY: number): boolean {
    if (this.osedax.length >= 12) {
      this.emit('feedback', { x: worldX, y: worldY - 24, text: 'Bones fully colonized', color: '#f7b955' });
      return false;
    }
    if (!this.spendCost('osedax')) {
      this.emit('feedback', { x: worldX, y: worldY - 24, text: 'Need 10 Lipids', color: '#f7b955' });
      return false;
    }
    const clampedX = Math.max(WHALE_X - WHALE_SPAN_HALF + 25, Math.min(WHALE_X + WHALE_SPAN_HALF - 25, worldX));
    // Anchor organically along the curved whale spine/rib profile
    const norm = (clampedX - WHALE_X) / WHALE_SPAN_HALF;
    const archY = SEAFLOOR_Y - 48 - (1 - norm * norm) * 62 + (this.rand() - 0.5) * 20;
    this.osedax.push({
      id: this.nextId++,
      x: clampedX,
      y: archY,
      bloomGlow: 1.0,
      phase: this.rand() * Math.PI * 2,
    });
    this.carbonSequestered += 0.45;
    this.emit('ripple', { x: clampedX, y: archY, color: 0xf7b955, maxRadius: 80 });
    this.emit('feedback', { x: clampedX, y: archY - 36, text: '+Osedax Colony', color: '#f7b955' });
    this.emit('sfx', 'deploy');
    this.emit('state', this.getSnapshot());
    return true;
  }

  private triggerOsedaxBloom(): boolean {
    if (this.osedax.length === 0) {
      this.emit('feedback', { x: WHALE_X, y: WHALE_Y - 120, text: 'Seed Osedax worms first!', color: '#f7b955' });
      return false;
    }
    if (!this.spendCost('bloom')) {
      this.emit('feedback', { x: WHALE_X, y: WHALE_Y - 120, text: 'Bloom recharging or low Lipids', color: '#f7b955' });
      return false;
    }
    this.bloomsTriggered++;
    const lipidYield = 14 + this.osedax.length * 4.5;
    const carbonYield = 0.65 + this.osedax.length * 0.22;
    this.nutrients.lipids = Math.min(180, this.nutrients.lipids + lipidYield);
    this.carbonSequestered += carbonYield;
    this.ecosystemHealth = Math.min(100, this.ecosystemHealth + 3);

    for (const o of this.osedax) {
      o.bloomGlow = 1.6;
      this.emit('ripple', { x: o.x, y: o.y, color: 0x48e5a7, maxRadius: 95 });
    }
    this.emit('bloom-pulse', { count: this.osedax.length });
    this.emit('feedback', {
      x: WHALE_X,
      y: WHALE_Y - 155,
      text: `Osedax Bloom! +${Math.round(lipidYield)} Lipids, +${carbonYield.toFixed(1)}t C`,
      color: '#48e5a7',
    });
    this.emit('sfx', 'bloom');
    this.emit('state', this.getSnapshot());
    return true;
  }

  private deployMatAt(worldX: number): boolean {
    if (this.mats.length >= 10) {
      this.emit('feedback', { x: worldX, y: SEAFLOOR_Y - 30, text: 'Seafloor mats at max spread', color: '#48e5a7' });
      return false;
    }
    if (!this.spendCost('mat')) {
      this.emit('feedback', { x: worldX, y: SEAFLOOR_Y - 30, text: 'Need 12 Lipids', color: '#f7b955' });
      return false;
    }
    const clampedX = Math.max(260, Math.min(WORLD_WIDTH - 260, worldX));
    this.mats.push({
      id: this.nextId++,
      x: clampedX,
      y: SEAFLOOR_Y + 6 + (this.rand() - 0.5) * 14,
      radius: 46,
      maxRadius: 118 + this.rand() * 34,
      phase: this.rand() * Math.PI * 2,
    });
    this.carbonSequestered += 0.55;
    this.emit('ripple', { x: clampedX, y: SEAFLOOR_Y, color: 0x48e5a7, maxRadius: 115 });
    this.emit('feedback', { x: clampedX, y: SEAFLOOR_Y - 38, text: 'Bacterial Mat Expanding', color: '#48e5a7' });
    this.emit('sfx', 'mat_spread');
    this.emit('state', this.getSnapshot());
    return true;
  }

  private deployTubewormAt(worldX: number): boolean {
    if (this.tubeworms.length >= 14) {
      this.emit('feedback', { x: worldX, y: SEAFLOOR_Y - 40, text: 'Tubeworm fields full', color: '#58e1eb' });
      return false;
    }
    if (!this.spendCost('tubeworm')) {
      this.emit('feedback', { x: worldX, y: SEAFLOOR_Y - 40, text: 'Need 12 Sulfides', color: '#48e5a7' });
      return false;
    }
    const clampedX = Math.max(260, Math.min(WORLD_WIDTH - 260, worldX));
    const onMat = this.mats.some((m) => Math.abs(m.x - clampedX) <= m.radius + 25);
    this.tubeworms.push({
      id: this.nextId++,
      x: clampedX,
      y: SEAFLOOR_Y + 4 + (this.rand() - 0.5) * 12,
      onMat,
      phase: this.rand() * Math.PI * 2,
    });
    const bonus = onMat ? 0.85 : 0.45;
    this.carbonSequestered += bonus;
    this.emit('ripple', { x: clampedX, y: SEAFLOOR_Y - 12, color: 0x58e1eb, maxRadius: 85 });
    this.emit('feedback', {
      x: clampedX,
      y: SEAFLOOR_Y - 52,
      text: onMat ? '+Tubeworms (Mat Synergy!)' : '+Tubeworms',
      color: onMat ? '#48e5a7' : '#58e1eb',
    });
    this.emit('sfx', 'deploy');
    this.emit('state', this.getSnapshot());
    return true;
  }

  private deployCoralAt(worldX: number, worldY: number): boolean {
    if (this.corals.length >= 14) {
      this.emit('feedback', { x: worldX, y: worldY - 30, text: 'Bare-bone reef thriving at max', color: '#b497ff' });
      return false;
    }
    if (!this.spendCost('coral')) {
      this.emit('feedback', { x: worldX, y: worldY - 30, text: 'Need 12 Sulfides', color: '#48e5a7' });
      return false;
    }
    const clampedX = Math.max(320, Math.min(WORLD_WIDTH - 320, worldX));
    const nearWhale = Math.abs(clampedX - WHALE_X) <= WHALE_SPAN_HALF + 15;
    let anchorY = SEAFLOOR_Y + 2;
    if (nearWhale) {
      const norm = (clampedX - WHALE_X) / (WHALE_SPAN_HALF + 15);
      anchorY = SEAFLOOR_Y - 34 - (1 - norm * norm) * 60 + (this.rand() - 0.5) * 18;
    }
    this.corals.push({
      id: this.nextId++,
      x: clampedX,
      y: anchorY,
      scale: 0.82 + this.rand() * 0.34,
      phase: this.rand() * Math.PI * 2,
    });
    this.carbonSequestered += 1.05;
    this.ecosystemHealth = Math.min(100, this.ecosystemHealth + 2);
    this.emit('ripple', { x: clampedX, y: anchorY, color: 0xb497ff, maxRadius: 96 });
    this.emit('feedback', { x: clampedX, y: anchorY - 48, text: '+Reef Coral (+1.1t C)', color: '#b497ff' });
    this.emit('sfx', 'deploy');
    this.emit('state', this.getSnapshot());
    return true;
  }

  private triggerAbyssalCurrent(): boolean {
    if (!this.spendCost('current')) {
      this.emit('feedback', { x: WHALE_X, y: WHALE_Y - 120, text: 'Current recharging...', color: '#9bc3da' });
      return false;
    }
    this.currentsTriggered++;
    this.currentBoostTimer = 6.0;
    const sulfideBoost = 10 + this.mats.length * 1.5;
    const carbonBonus = 0.7 + this.corals.length * 0.25 + this.tubeworms.length * 0.1;
    this.nutrients.sulfides = Math.min(180, this.nutrients.sulfides + sulfideBoost);
    this.carbonSequestered += carbonBonus;
    this.ecosystemHealth = Math.min(100, this.ecosystemHealth + 3);
    this.emit('current-wave');
    this.emit('feedback', {
      x: WHALE_X,
      y: WHALE_Y - 155,
      text: `Abyssal Current! +${carbonBonus.toFixed(1)}t C`,
      color: '#b497ff',
    });
    this.emit('sfx', 'bloom');
    this.emit('state', this.getSnapshot());
    return true;
  }

  step(realDt: number): void {
    const dt = Math.min(0.1, Math.max(0, realDt));
    if (this.screen === 'title') {
      // Gentle idle swimming on title backdrop
      this.updateHagfish(dt);
      return;
    }
    if (this.screen !== 'playing' || this.paused) return;

    const simDt = dt * this.speed;

    // Cooldowns tick in sim time (slightly softened at 4x so abilities feel responsive)
    const cdDt = dt * (1 + (this.speed - 1) * 0.55);
    for (const key of Object.keys(this.cooldowns) as ToolId[]) {
      if (this.cooldowns[key] > 0) {
        this.cooldowns[key] = Math.max(0, this.cooldowns[key] - cdDt);
      }
    }
    if (this.currentBoostTimer > 0) {
      this.currentBoostTimer = Math.max(0, this.currentBoostTimer - simDt);
    }

    // Advance simulated years
    const stageDef = STAGES[this.stage];
    const prevStage = this.stage;
    this.year = Math.min(MAX_YEAR, this.year + stageDef.yearsPerSec * simDt);
    const nextStage = getStageForYear(this.year);

    if (nextStage !== prevStage) {
      this.recordStageReport(prevStage);
      this.stage = nextStage;
      this.onEnterStage(nextStage);
    }

    // Update entities & nutrient transfer
    this.updateSharks(simDt);
    this.updateHagfish(simDt);
    this.updateOsedax(simDt);
    this.updateMats(simDt);
    this.updateTubeworms(simDt);
    this.updateCorals(simDt);
    this.updateHealth(simDt);

    if (this.year >= MAX_YEAR) {
      this.recordStageReport(4);
      this.screen = 'gameover';
      this.emit('sfx', 'stage_shift');
      this.emit('gameover', this.getSnapshot());
      this.emit('state', this.getSnapshot());
    }
  }

  private onEnterStage(stageId: StageId): void {
    const def = STAGES[stageId];
    this.selectedTool = def.tools[0];
    // Ecological succession handoff bonuses so the player always has starter nutrients for the new stage
    if (stageId === 2) {
      this.nutrients.lipids = Math.min(180, this.nutrients.lipids + 22);
      // Seed 1 natural pioneer Osedax cluster
      if (this.osedax.length === 0) {
        this.osedax.push({ id: this.nextId++, x: WHALE_X - 40, y: SEAFLOOR_Y - 102, bloomGlow: 1.2, phase: 0 });
      }
    } else if (stageId === 3) {
      this.nutrients.lipids = Math.min(180, this.nutrients.lipids + 18);
      this.nutrients.sulfides = Math.min(180, this.nutrients.sulfides + 18);
      if (this.mats.length === 0) {
        this.mats.push({ id: this.nextId++, x: WHALE_X + 180, y: SEAFLOOR_Y + 6, radius: 55, maxRadius: 125, phase: 0 });
      }
    } else if (stageId === 4) {
      this.nutrients.sulfides = Math.min(180, this.nutrients.sulfides + 24);
      if (this.corals.length === 0) {
        this.corals.push({ id: this.nextId++, x: WHALE_X - 85, y: SEAFLOOR_Y - 88, scale: 0.95, phase: 0 });
      }
    }
    this.emit('stage-change', stageId);
    this.emit('sfx', 'stage_shift');
    this.emit('state', this.getSnapshot());
  }

  private updateSharks(simDt: number): void {
    // Sleeper sharks patrol in Stage 1 and occasionally early Stage 2
    if (this.stage === 1 || (this.stage === 2 && this.year < 5.5)) {
      this.sharkSpawnTimer -= simDt;
      if (this.sharkSpawnTimer <= 0 && this.sharks.length < 2) {
        this.sharkSpawnTimer = this.stage === 1 ? 8.5 : 13.5;
        const fromLeft = this.rand() > 0.5;
        const shark: SharkEntity = {
          id: this.nextId++,
          x: fromLeft ? 180 : WORLD_WIDTH - 180,
          y: SEAFLOOR_Y - 160 - this.rand() * 110,
          vx: fromLeft ? 74 : -74,
          facingRight: fromLeft,
          deterred: false,
          deterTimer: 0,
          phase: this.rand() * Math.PI * 2,
        };
        this.sharks.push(shark);
        this.emit('shark-spawn', { id: shark.id });
        this.emit('sfx', 'shark_alert');
      }
    }

    for (let i = this.sharks.length - 1; i >= 0; i--) {
      const s = this.sharks[i];
      s.phase += simDt * 2.2;
      s.x += s.vx * simDt;
      s.y += Math.sin(s.phase) * 10 * simDt;

      if (s.deterred) {
        s.deterTimer -= simDt;
      } else {
        // Patrol near the carcass: disrupt nearby hagfish
        for (const h of this.hagfish) {
          if (Math.hypot(h.x - s.x, h.y - s.y) < 220) {
            h.disruptedTimer = 2.0;
            this.disruptionAccum += simDt * 0.5;
          }
        }
      }

      if (s.x < -180 || s.x > WORLD_WIDTH + 180) {
        this.sharks.splice(i, 1);
      }
    }
  }

  private updateHagfish(simDt: number): void {
    let activeFeeders = 0;
    for (let i = this.hagfish.length - 1; i >= 0; i--) {
      const h = this.hagfish[i];
      h.phase += simDt * 3.8;
      if (this.stage >= 3) {
        // Soft tissue is gone: mobile scavengers swim gently out into the abyss
        const leaveDir = h.id % 2 === 0 ? 1 : -1;
        h.vx += leaveDir * 85 * simDt;
        h.vy -= 14 * simDt;
        h.x += h.vx * simDt;
        h.y += h.vy * simDt;
        h.facingRight = leaveDir > 0;
        if (h.x < -80 || h.x > WORLD_WIDTH + 80) {
          this.hagfish.splice(i, 1);
        }
        continue;
      }

      if (h.disruptedTimer > 0) {
        h.disruptedTimer = Math.max(0, h.disruptedTimer - simDt);
        // Scatter away from carcass center slightly
        const fleeDir = h.x < WHALE_X ? -1 : 1;
        h.vx += fleeDir * 95 * simDt;
        h.vy -= 28 * simDt;
      } else {
        // Swim gracefully toward feeding target along the whale carcass
        const dx = h.targetX - h.x;
        const dy = h.targetY - h.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 28) {
          h.targetX = WHALE_X + (this.rand() - 0.5) * (WHALE_SPAN_HALF * 1.75);
          h.targetY = SEAFLOOR_Y - 38 - this.rand() * 110;
        } else {
          h.vx += (dx / dist) * 68 * simDt;
          h.vy += (dy / dist) * 52 * simDt;
        }
        activeFeeders++;
      }

      // Smooth drag
      h.vx *= Math.pow(0.28, simDt);
      h.vy *= Math.pow(0.28, simDt);
      h.x = Math.max(240, Math.min(WORLD_WIDTH - 240, h.x + h.vx * simDt));
      h.y = Math.max(260, Math.min(SEAFLOOR_Y - 18, h.y + h.vy * simDt));
      if (Math.abs(h.vx) > 4) {
        h.facingRight = h.vx > 0;
      }
    }

    // Nutrient conversion from hagfish in Stage 1–2
    if (this.stage <= 2 && activeFeeders > 0) {
      const rate = this.stage === 1 ? 1.0 : 0.35;
      const fleshUsed = Math.min(this.nutrients.flesh, activeFeeders * 0.42 * rate * simDt);
      // Slight gentle regeneration of available flesh reserve in Stage 1 so 40-ton whale sustains deployment
      if (this.stage === 1 && this.nutrients.flesh < 55) {
        this.nutrients.flesh += 1.4 * simDt;
      }
      this.nutrients.flesh = Math.max(0, this.nutrients.flesh - fleshUsed * 0.3);
      this.nutrients.lipids = Math.min(180, this.nutrients.lipids + activeFeeders * 0.55 * rate * simDt);
      this.carbonSequestered += activeFeeders * 0.048 * rate * simDt;
    }
  }

  private updateOsedax(simDt: number): void {
    for (const o of this.osedax) {
      o.phase += simDt * 2.1;
      if (o.bloomGlow > 0) {
        o.bloomGlow = Math.max(0, o.bloomGlow - simDt * 0.65);
      }
    }
    if (this.osedax.length > 0 && this.stage >= 2 && this.stage <= 3) {
      const stageFactor = this.stage === 2 ? 1.0 : 0.5;
      this.nutrients.lipids = Math.min(180, this.nutrients.lipids + this.osedax.length * 0.62 * stageFactor * simDt);
      this.carbonSequestered += this.osedax.length * 0.045 * stageFactor * simDt;
    }
  }

  private updateMats(simDt: number): void {
    let totalCoverage = 0;
    for (const m of this.mats) {
      m.phase += simDt * 1.6;
      if (m.radius < m.maxRadius) {
        m.radius = Math.min(m.maxRadius, m.radius + 7.5 * simDt);
      }
      totalCoverage += m.radius / 110;
    }
    if (totalCoverage > 0 && this.stage >= 3) {
      const stageFactor = this.stage === 3 ? 1.0 : 0.65;
      this.nutrients.sulfides = Math.min(180, this.nutrients.sulfides + totalCoverage * 0.85 * stageFactor * simDt);
      this.carbonSequestered += totalCoverage * 0.052 * stageFactor * simDt;
    }
  }

  private updateTubeworms(simDt: number): void {
    let synergyPower = 0;
    for (const t of this.tubeworms) {
      t.phase += simDt * 2.4;
      // Dynamically check if an expanding mat reached this tubeworm
      if (!t.onMat && this.mats.some((m) => Math.abs(m.x - t.x) <= m.radius + 25)) {
        t.onMat = true;
      }
      synergyPower += t.onMat ? 1.45 : 0.75;
    }
    if (synergyPower > 0 && this.stage >= 3) {
      const boost = this.currentBoostTimer > 0 ? 1.4 : 1.0;
      this.carbonSequestered += synergyPower * 0.068 * boost * simDt;
    }
  }

  private updateCorals(simDt: number): void {
    for (const c of this.corals) {
      c.phase += simDt * 1.5;
    }
    if (this.corals.length > 0 && this.stage === 4) {
      const boost = this.currentBoostTimer > 0 ? 1.55 : 1.0;
      this.carbonSequestered += this.corals.length * 0.095 * boost * simDt;
    }
  }

  private updateHealth(simDt: number): void {
    // Gentle ecological health balance based on stage activity vs shark disruption
    let targetHealth = 72;
    if (this.stage === 1) {
      targetHealth = 68 + Math.min(26, this.hagfish.length * 4.5) + Math.min(12, this.sharksDeterred * 6);
    } else if (this.stage === 2) {
      targetHealth = 68 + Math.min(24, this.osedax.length * 4) + Math.min(12, this.bloomsTriggered * 6);
    } else if (this.stage === 3) {
      targetHealth = 68 + Math.min(18, this.mats.length * 3.5) + Math.min(18, this.tubeworms.length * 3);
    } else {
      targetHealth = 70 + Math.min(24, this.corals.length * 3.5) + Math.min(10, this.currentsTriggered * 4);
    }
    const activeDisrupted = this.hagfish.filter((h) => h.disruptedTimer > 0).length;
    targetHealth = Math.max(40, Math.min(100, targetHealth - activeDisrupted * 4));
    this.ecosystemHealth += (targetHealth - this.ecosystemHealth) * Math.min(1, simDt * 0.9);
  }

  private rateScore(score: number): RatingLabel {
    if (score >= 78) return 'Thriving';
    if (score >= 48) return 'Balanced';
    return 'Sparse';
  }

  private recordStageReport(stageId: StageId): void {
    if (this.stageReports.has(stageId)) return;
    let score = 50;
    let detail = '';
    if (stageId === 1) {
      score = Math.min(100, Math.round(35 + this.hagfish.length * 9 + this.sharksDeterred * 14 - Math.min(20, this.disruptionAccum * 2)));
      detail = `${this.hagfish.length} hagfish deployed • ${this.sharksDeterred} sharks redirected`;
    } else if (stageId === 2) {
      score = Math.min(100, Math.round(30 + this.osedax.length * 10 + this.bloomsTriggered * 16));
      detail = `${this.osedax.length} Osedax colonies • ${this.bloomsTriggered} bone blooms`;
    } else if (stageId === 3) {
      const matSynergy = this.tubeworms.filter((t) => t.onMat).length;
      score = Math.min(100, Math.round(28 + this.mats.length * 9 + this.tubeworms.length * 7 + matSynergy * 4));
      detail = `${this.mats.length} bacterial mats • ${this.tubeworms.length} tubeworm clusters`;
    } else {
      score = Math.min(100, Math.round(30 + this.corals.length * 9 + this.currentsTriggered * 10));
      detail = `${this.corals.length} reef clusters • ${this.currentsTriggered} abyssal currents`;
    }
    this.stageReports.set(stageId, {
      stageId,
      name: STAGES[stageId].shortName,
      rating: this.rateScore(score),
      score: Math.max(20, score),
      detail,
    });
  }

  getReports(): StageReport[] {
    const out: StageReport[] = [];
    for (const id of [1, 2, 3, 4] as StageId[]) {
      const existing = this.stageReports.get(id);
      if (existing) {
        out.push(existing);
      } else {
        out.push({
          stageId: id,
          name: STAGES[id].shortName,
          rating: 'Balanced',
          score: 60,
          detail: 'In progress',
        });
      }
    }
    return out;
  }

  getSnapshot(): GameSnapshot {
    const totalScore = Math.round(this.carbonSequestered * 100 + this.ecosystemHealth * 5);
    return {
      screen: this.screen,
      year: Number(this.year.toFixed(2)),
      stage: this.stage,
      speed: this.speed,
      paused: this.paused,
      selectedTool: this.selectedTool,
      carbonSequestered: Number(this.carbonSequestered.toFixed(2)),
      ecosystemHealth: Math.round(this.ecosystemHealth),
      score: totalScore,
      lives: Math.max(1, Math.round(this.ecosystemHealth / 20)),
      nutrients: {
        flesh: Math.round(this.nutrients.flesh),
        lipids: Math.round(this.nutrients.lipids),
        sulfides: Math.round(this.nutrients.sulfides),
      },
      cooldowns: { ...this.cooldowns },
      counts: {
        hagfish: this.hagfish.length,
        sharksActive: this.sharks.filter((s) => !s.deterred).length,
        sharksDeterred: this.sharksDeterred,
        osedax: this.osedax.length,
        blooms: this.bloomsTriggered,
        mats: this.mats.length,
        tubeworms: this.tubeworms.length,
        corals: this.corals.length,
      },
      player: {
        cameraX: Math.round(this.cameraX),
        selectedTool: this.selectedTool,
      },
      reports: this.getReports(),
    };
  }
}
