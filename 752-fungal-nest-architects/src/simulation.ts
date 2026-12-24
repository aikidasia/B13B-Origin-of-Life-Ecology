import type {
  AirShaft,
  AntAgent,
  CasteId,
  Chamber,
  ChamberType,
  ColonySnapshot,
  PhoridFly,
  ScreenState,
  SimEvent,
  ToolMode,
  Tunnel,
} from './types';

export const WORLD_W = 1400;
export const WORLD_H = 860;
export const SURFACE_Y = 190;
export const ENTRANCE_X = 700;

export const COST_SHAFT = 12;
export const COST_GARDEN = 28;
export const COST_WASTE = 20;

export const TARGET_ANTS = 50;
export const TARGET_GARDENS = 3;
export const THRIVING_FUNGUS_THRESHOLD = 65;
export const THRIVING_MOLD_LIMIT = 25;

export const CANOPY_POSITIONS = [260, 470, 955, 1155];

export class ColonySimulation {
  public screen: ScreenState = 'title';
  public chambers: Chamber[] = [];
  public tunnels: Tunnel[] = [];
  public shafts: AirShaft[] = [];
  public ants: AntAgent[] = [];
  public flies: PhoridFly[] = [];
  public events: SimEvent[] = [];

  public biomass = 32;
  public elapsedSeconds = 0;
  public shaftsDug = 0;
  public moldPurged = 0;
  public fliesSwatted = 0;
  public highScore = 0;
  public selectedChamberId: string | null = null;
  public toolMode: ToolMode = 'inspect';
  public simSpeed: 1 | 2 = 1;
  public endlessMode = false;
  public lossReason = '';

  public castes: Record<CasteId, number> = {
    cutters: 4,
    guards: 2,
    gardeners: 5,
    trash: 3,
  };

  private nextAntId = 1;
  private nextFlyId = 1;
  private nextChamberNum = 1;
  private hatchTimer = 0;
  private flySpawnTimer = 18;
  private moldCheckTimer = 16;
  private starveTimer = 0;
  private moldAlertCooldown = 0;

  constructor() {
    this.reset('title');
  }

  public reset(initialScreen: ScreenState = 'playing'): void {
    this.screen = initialScreen;
    this.chambers = [];
    this.tunnels = [];
    this.shafts = [];
    this.ants = [];
    this.flies = [];
    this.events = [];

    this.biomass = 32;
    this.elapsedSeconds = 0;
    this.shaftsDug = 0;
    this.moldPurged = 0;
    this.fliesSwatted = 0;
    this.selectedChamberId = null;
    this.toolMode = 'inspect';
    this.simSpeed = 1;
    this.endlessMode = false;
    this.lossReason = '';

    this.nextAntId = 1;
    this.nextFlyId = 1;
    this.nextChamberNum = 1;
    this.hatchTimer = 0;
    this.flySpawnTimer = 16;
    this.moldCheckTimer = 14;
    this.starveTimer = 0;
    this.moldAlertCooldown = 0;

    this.castes = {
      cutters: 4,
      guards: 2,
      gardeners: 5,
      trash: 3,
    };

    // Starter chambers
    const brood = this.addChamberInternal('brood', 'Queen & Brood', 700, 348, 86, 54);
    const westGarden = this.addChamberInternal('garden', 'West Fungus Garden', 475, 488, 92, 60);
    westGarden.fungus = 58;
    westGarden.compost = 45;
    westGarden.co2 = 24;

    const eastGarden = this.addChamberInternal('garden', 'East Fungus Garden', 925, 502, 88, 58);
    eastGarden.fungus = 42;
    eastGarden.compost = 30;
    eastGarden.co2 = 30;

    const wasteVault = this.addChamberInternal('waste', 'Deep Waste Vault', 700, 705, 92, 54);
    wasteVault.waste = 12;
    wasteVault.co2 = 22;

    // Starter tunnels
    this.addTunnel('surface', brood.id, ENTRANCE_X, SURFACE_Y, brood.x, brood.y - brood.ry * 0.65);
    this.addTunnel(brood.id, westGarden.id, brood.x - 45, brood.y + 24, westGarden.x + 48, westGarden.y - 26);
    this.addTunnel(brood.id, eastGarden.id, brood.x + 45, brood.y + 24, eastGarden.x - 48, eastGarden.y - 26);
    this.addTunnel(westGarden.id, wasteVault.id, westGarden.x + 42, westGarden.y + 34, wasteVault.x - 52, wasteVault.y - 20);
    this.addTunnel(eastGarden.id, wasteVault.id, eastGarden.x - 42, eastGarden.y + 34, wasteVault.x + 52, wasteVault.y - 20);

    // One starter convection shaft near Brood so player immediately sees airflow
    this.shafts.push({
      id: 'shaft_starter',
      chamberId: brood.id,
      x1: brood.x + 52,
      y1: brood.y - brood.ry * 0.72,
      x2: brood.x + 86,
      y2: SURFACE_Y,
      strength: 1,
    });
    brood.hasShaft = true;

    // Spawn starter ants
    for (const caste of ['cutters', 'guards', 'gardeners', 'trash'] as CasteId[]) {
      for (let i = 0; i < this.castes[caste]; i++) {
        this.spawnAntAgent(caste);
      }
    }

    this.recomputeAirflow();
  }

  public start(): void {
    if (this.screen === 'title') {
      this.screen = 'playing';
      this.pushEvent({
        type: 'toast',
        message: 'Colony awakened! Balance workers and dig Air Shafts to vent CO2.',
        tone: 'good',
      });
    }
  }

  public getTotalAnts(): number {
    return this.castes.cutters + this.castes.guards + this.castes.gardeners + this.castes.trash;
  }

  public getThrivingGardens(): number {
    return this.chambers.filter(
      (c) =>
        c.type === 'garden' &&
        c.fungus >= THRIVING_FUNGUS_THRESHOLD &&
        c.mold < THRIVING_MOLD_LIMIT,
    ).length;
  }

  public getAverageCo2(): number {
    const active = this.chambers.filter((c) => c.type !== 'waste');
    if (active.length === 0) return 0;
    const sum = active.reduce((acc, c) => acc + c.co2, 0);
    return Math.round(sum / active.length);
  }

  public getMaxMold(): number {
    let m = 0;
    for (const c of this.chambers) {
      if (c.type === 'garden' && c.mold > m) m = c.mold;
    }
    return Math.round(m);
  }

  public getScore(): number {
    const totalFungus = this.chambers
      .filter((c) => c.type === 'garden')
      .reduce((acc, c) => acc + c.fungus, 0);
    return Math.round(
      this.getTotalAnts() * 20 +
        totalFungus * 4 +
        this.shaftsDug * 45 +
        this.moldPurged * 30 +
        this.fliesSwatted * 25,
    );
  }

  public getSnapshot(): ColonySnapshot {
    const score = this.getScore();
    if (score > this.highScore) this.highScore = score;
    return {
      screen: this.screen,
      score,
      highScore: this.highScore,
      elapsedSeconds: this.elapsedSeconds,
      biomass: Math.floor(this.biomass),
      totalAnts: this.getTotalAnts(),
      targetAnts: TARGET_ANTS,
      thrivingGardens: this.getThrivingGardens(),
      targetGardens: TARGET_GARDENS,
      avgCo2: this.getAverageCo2(),
      maxMold: this.getMaxMold(),
      shaftsDug: this.shaftsDug,
      moldPurged: Math.floor(this.moldPurged),
      fliesSwatted: this.fliesSwatted,
      castes: { ...this.castes },
      selectedChamberId: this.selectedChamberId,
      toolMode: this.toolMode,
      simSpeed: this.simSpeed,
      endlessMode: this.endlessMode,
      lossReason: this.lossReason,
    };
  }

  public allocateCaste(caste: CasteId, delta: number): boolean {
    if (delta === 0) return false;
    const allCastes: CasteId[] = ['cutters', 'guards', 'gardeners', 'trash'];
    const total = this.getTotalAnts();
    if (total <= 1) return false;

    if (delta > 0) {
      // Pull 1 worker from the largest other caste
      const donor = allCastes
        .filter((c) => c !== caste && this.castes[c] > 0)
        .sort((a, b) => this.castes[b] - this.castes[a])[0];
      if (!donor) return false;
      this.castes[donor] -= 1;
      this.castes[caste] += 1;
      this.reassignOneAgent(donor, caste);
      this.pushEvent({ type: 'sfx', sfx: 'click' });
      return true;
    } else {
      if (this.castes[caste] <= 0) return false;
      // Move 1 worker to the smallest other caste
      const receiver = allCastes
        .filter((c) => c !== caste)
        .sort((a, b) => this.castes[a] - this.castes[b])[0];
      if (!receiver) return false;
      this.castes[caste] -= 1;
      this.castes[receiver] += 1;
      this.reassignOneAgent(caste, receiver);
      this.pushEvent({ type: 'sfx', sfx: 'click' });
      return true;
    }
  }

  public canDigChamber(type: 'garden' | 'waste', x: number, y: number): { ok: boolean; reason?: string } {
    const cost = type === 'garden' ? COST_GARDEN : COST_WASTE;
    if (this.biomass < cost) {
      return { ok: false, reason: `Need ${cost} Biomass` };
    }
    if (x < 130 || x > WORLD_W - 130) {
      return { ok: false, reason: 'Too close to nest boundary' };
    }
    if (type === 'garden' && (y < 295 || y > 625)) {
      return { ok: false, reason: 'Place Fungus Gardens in mid soil' };
    }
    if (type === 'waste' && (y < 575 || y > 790)) {
      return { ok: false, reason: 'Place Waste Vaults in deep soil' };
    }
    for (const c of this.chambers) {
      const dx = c.x - x;
      const dy = c.y - y;
      if (Math.hypot(dx, dy) < 155) {
        return { ok: false, reason: 'Too close to another chamber' };
      }
    }
    return { ok: true };
  }

  public digChamber(type: 'garden' | 'waste', x: number, y: number): boolean {
    const check = this.canDigChamber(type, x, y);
    if (!check.ok) {
      if (check.reason) {
        this.pushEvent({ type: 'toast', message: check.reason, tone: 'warn' });
      }
      return false;
    }

    const cost = type === 'garden' ? COST_GARDEN : COST_WASTE;
    this.biomass -= cost;

    const countOfType = this.chambers.filter((c) => c.type === type).length + 1;
    const label = type === 'garden' ? `Fungus Garden #${countOfType}` : `Waste Vault #${countOfType}`;
    const rx = type === 'garden' ? 88 : 90;
    const ry = type === 'garden' ? 58 : 52;

    const created = this.addChamberInternal(type, label, x, y, rx, ry);
    if (type === 'garden') {
      created.fungus = 18;
      created.compost = 18;
      created.co2 = 16;
    } else {
      created.waste = 0;
      created.co2 = 14;
    }

    // Connect to the 1–2 nearest existing chambers
    const nearest = [...this.chambers]
      .filter((c) => c.id !== created.id)
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))
      .slice(0, 2);

    for (const target of nearest) {
      this.addTunnel(created.id, target.id, created.x, created.y, target.x, target.y);
    }

    this.selectedChamberId = created.id;
    this.recomputeAirflow();
    this.pushEvent({ type: 'sfx', sfx: 'dig' });
    this.pushEvent({ type: 'particles', x, y, color: 0xe6a56e, count: 18 });
    this.pushEvent({
      type: 'toast',
      message: `${label} excavated!`,
      tone: 'good',
    });
    return true;
  }

  public findChamberAt(x: number, y: number, padding = 18): Chamber | null {
    for (const c of this.chambers) {
      const nx = (x - c.x) / (c.rx + padding);
      const ny = (y - c.y) / (c.ry + padding);
      if (nx * nx + ny * ny <= 1) return c;
    }
    return null;
  }

  public digAirShaftAt(x: number, y: number): boolean {
    if (this.biomass < COST_SHAFT) {
      this.pushEvent({ type: 'toast', message: `Need ${COST_SHAFT} Biomass to dig an Air Shaft`, tone: 'warn' });
      return false;
    }

    // Pick clicked chamber or nearest chamber below click
    let chamber = this.findChamberAt(x, y, 26);
    if (!chamber) {
      chamber = [...this.chambers]
        .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] ?? null;
    }
    if (!chamber) return false;

    return this.digAirShaftForChamber(chamber.id, x);
  }

  public digAirShaftForChamber(chamberId: string, preferredSurfaceX?: number): boolean {
    const chamber = this.chambers.find((c) => c.id === chamberId);
    if (!chamber) return false;
    if (this.biomass < COST_SHAFT) {
      this.pushEvent({ type: 'toast', message: `Need ${COST_SHAFT} Biomass to dig an Air Shaft`, tone: 'warn' });
      return false;
    }

    // Count shafts already attached to this chamber (max 2 per chamber)
    const existing = this.shafts.filter((s) => s.chamberId === chamber.id).length;
    if (existing >= 2) {
      this.pushEvent({ type: 'toast', message: `${chamber.name} already has maximum ventilation!`, tone: 'info' });
      return false;
    }

    this.biomass -= COST_SHAFT;
    this.shaftsDug += 1;

    const offsetSign = existing === 0 ? (chamber.x < ENTRANCE_X ? -1 : 1) : (chamber.x < ENTRANCE_X ? 1 : -1);
    const x1 = chamber.x + offsetSign * chamber.rx * 0.35;
    const y1 = chamber.y - chamber.ry * 0.78;
    let x2 = preferredSurfaceX !== undefined
      ? Math.max(90, Math.min(WORLD_W - 90, preferredSurfaceX))
      : Math.max(90, Math.min(WORLD_W - 90, x1 + offsetSign * 36));
    // Keep away from exact main entrance mound
    if (Math.abs(x2 - ENTRANCE_X) < 55) {
      x2 = ENTRANCE_X + (x2 < ENTRANCE_X ? -65 : 65);
    }

    this.shafts.push({
      id: `shaft_${Date.now()}_${this.shaftsDug}`,
      chamberId: chamber.id,
      x1,
      y1,
      x2,
      y2: SURFACE_Y,
      strength: 1,
    });
    chamber.hasShaft = true;

    this.recomputeAirflow();
    this.pushEvent({ type: 'sfx', sfx: 'dig' });
    this.pushEvent({ type: 'particles', x: x2, y: SURFACE_Y + 8, color: 0x6ef3d6, count: 14 });
    this.pushEvent({ type: 'particles', x: x1, y: y1, color: 0xe6a56e, count: 14 });
    this.pushEvent({
      type: 'toast',
      message: `Convection Air Shaft opened for ${chamber.name} — CO2 venting!`,
      tone: 'good',
    });
    return true;
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.1);
    if (this.screen === 'title') {
      // Gentle living background motion on title screen without resource drain or hazards
      this.updateAntAgents(clampedDt * 0.85, false);
      return;
    }
    if (this.screen !== 'playing') return;

    const simDt = clampedDt * this.simSpeed;
    this.elapsedSeconds += simDt;
    if (this.moldAlertCooldown > 0) this.moldAlertCooldown -= simDt;

    this.recomputeAirflow();
    this.updateChambers(simDt);
    this.updateAntAgents(simDt, true);
    this.updateFlies(simDt);
    this.updateHatchingAndEndState(simDt);
  }

  private recomputeAirflow(): void {
    const shaftCounts = new Map<string, number>();
    for (const s of this.shafts) {
      shaftCounts.set(s.chamberId, (shaftCounts.get(s.chamberId) ?? 0) + s.strength);
    }

    for (const c of this.chambers) {
      const direct = shaftCounts.get(c.id) ?? 0;
      // Check connected neighbor shafts for partial passive convection
      let neighborVent = 0;
      for (const t of this.tunnels) {
        const otherId = t.fromId === c.id ? t.toId : t.toId === c.id ? t.fromId : null;
        if (!otherId) continue;
        if (otherId === 'surface') neighborVent += 0.35;
        else neighborVent += (shaftCounts.get(otherId) ?? 0) * 0.25;
      }
      c.airflow = Math.min(1.8, 0.18 + direct * 0.85 + neighborVent);
    }
  }

  private updateChambers(dt: number): void {
    const gardens = this.chambers.filter((c) => c.type === 'garden');
    const vaults = this.chambers.filter((c) => c.type === 'waste');
    const gardenerCount = this.castes.gardeners;
    const guardCount = this.castes.guards;
    const trashCount = this.castes.trash;

    // Periodic Escovopsis mold outbreak check
    this.moldCheckTimer -= dt;
    if (this.moldCheckTimer <= 0 && gardens.length > 0) {
      this.moldCheckTimer = Math.max(9, 18 - this.elapsedSeconds * 0.025);
      // Higher risk in gardens with high CO2 or waste
      const candidate = [...gardens].sort((a, b) => (b.co2 + b.waste) - (a.co2 + a.waste))[0];
      if (candidate && candidate.fungus > 8) {
        const risk = (candidate.co2 * 0.011 + candidate.waste * 0.012) - guardCount * 0.04;
        if (risk > 0.32 || (this.elapsedSeconds > 26 && candidate.mold < 4 && Math.random() < 0.45)) {
          const boost = 8 + Math.min(12, candidate.co2 * 0.12);
          const wasClean = candidate.mold < 5;
          candidate.mold = Math.min(100, candidate.mold + boost);
          if (wasClean && this.moldAlertCooldown <= 0) {
            this.moldAlertCooldown = 14;
            this.pushEvent({ type: 'sfx', sfx: 'mold' });
            this.pushEvent({
              type: 'toast',
              message: `Escovopsis mold spotted in ${candidate.name}! Gardeners & Trash Crew responding.`,
              tone: 'warn',
            });
          }
        }
      }
    }

    for (const c of this.chambers) {
      if (c.bioGlowTimer > 0) c.bioGlowTimer = Math.max(0, c.bioGlowTimer - dt);

      if (c.type === 'brood') {
        const co2Gen = 0.7 + this.getTotalAnts() * 0.045;
        const co2Vent = c.airflow * 2.6;
        c.co2 = Math.max(8, Math.min(100, c.co2 + (co2Gen - co2Vent) * dt));
      } else if (c.type === 'garden') {
        const shareGardeners = gardens.length > 0 ? gardenerCount / gardens.length : 0;
        const shareTrash = gardens.length > 0 ? trashCount / gardens.length : 0;

        // CO2 generation vs convection venting
        const co2Gen = 1.05 + c.fungus * 0.032 + shareGardeners * 0.16;
        const co2Vent = c.airflow * 3.15;
        c.co2 = Math.max(8, Math.min(100, c.co2 + (co2Gen - co2Vent) * dt));

        // CO2 efficiency factor
        const co2Factor = c.co2 < 52 ? 1.0 : c.co2 < 75 ? 0.52 : 0.15;

        // Gardeners convert compost into glowing fungus + Colony Biomass
        if (c.compost > 0.5 && shareGardeners > 0 && c.fungus > 0) {
          const workRate = Math.min(2.6, 0.55 + shareGardeners * 0.45) * co2Factor;
          const usedCompost = Math.min(c.compost, workRate * 1.15 * dt);
          c.compost -= usedCompost;
          const growth = usedCompost * 0.92;
          c.fungus = Math.min(100, c.fungus + growth);
          // Harvest edible fungal gongylidia into colony biomass
          this.biomass += usedCompost * 0.36;
          // Spent compost accumulates as waste
          c.waste = Math.min(100, c.waste + usedCompost * 0.42);
        } else if (c.fungus > 0) {
          // Mild natural decay if completely untended or starved of compost
          const decay = (shareGardeners === 0 ? 0.55 : 0.18) * dt;
          c.fungus = Math.max(0, c.fungus - decay);
        }

        // High CO2 suffocation stress
        if (c.co2 > 78 && c.fungus > 0) {
          c.fungus = Math.max(0, c.fungus - (c.co2 - 75) * 0.06 * dt);
        }

        // Escovopsis mold dynamics
        if (c.mold > 0.2) {
          const moldSpread = (0.55 + c.co2 * 0.015 + c.waste * 0.014) * dt;
          const antibioticSuppress = shareGardeners * 0.72 * dt;
          const guardSpotBonus = guardCount * 0.08 * dt;
          const trashClean = shareTrash * 0.35 * dt;

          const netMold = moldSpread - (antibioticSuppress + guardSpotBonus + trashClean);
          if (antibioticSuppress > 0.01) {
            c.bioGlowTimer = 0.45;
          }
          const prevMold = c.mold;
          c.mold = Math.max(0, Math.min(100, c.mold + netMold));
          if (prevMold > c.mold) {
            this.moldPurged += (prevMold - c.mold) * 0.25;
          }
          // Mold consumes fungus
          c.fungus = Math.max(0, c.fungus - c.mold * 0.032 * dt);
        }
      } else if (c.type === 'waste') {
        const co2Gen = 0.5 + c.waste * 0.025;
        const co2Vent = c.airflow * 2.5;
        c.co2 = Math.max(10, Math.min(100, c.co2 + (co2Gen - co2Vent) * dt));
        // Vaults slowly decompose waste when ventilated
        const decomp = (0.35 + c.airflow * 0.55) * dt;
        c.waste = Math.max(0, c.waste - decomp);
      }
    }

    // If all waste vaults are near full (>92%), warn mildly via slower waste hauling
    if (vaults.length === 0) {
      for (const g of gardens) {
        g.waste = Math.min(100, g.waste + 0.15 * dt);
      }
    }
  }

  private updateFlies(dt: number): void {
    this.flySpawnTimer -= dt;
    if (this.flySpawnTimer <= 0 && this.flies.length < 2) {
      this.flySpawnTimer = Math.max(15, 28 - this.elapsedSeconds * 0.04);
      const side = Math.random() < 0.5 ? -1 : 1;
      const fly: PhoridFly = {
        id: this.nextFlyId++,
        x: side < 0 ? 60 : WORLD_W - 60,
        y: 85 + Math.random() * 55,
        vx: 0,
        vy: 0,
        hp: 100,
        targetX: ENTRANCE_X + (Math.random() - 0.5) * 320,
        targetY: SURFACE_Y - 34,
        harassTimer: 0,
      };
      this.flies.push(fly);
      this.pushEvent({
        type: 'toast',
        message: 'Parasitic phorid fly hovering above the nest! Guards intercepting.',
        tone: 'warn',
      });
    }

    const guardsOnSurface = this.castes.guards;

    for (let i = this.flies.length - 1; i >= 0; i--) {
      const fly = this.flies[i];
      const dx = fly.targetX - fly.x;
      const dy = fly.targetY - fly.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 18) {
        fly.targetX = ENTRANCE_X + (Math.random() - 0.5) * 440;
        fly.targetY = SURFACE_Y - 22 - Math.random() * 48;
      } else {
        const speed = 105;
        fly.vx = (dx / dist) * speed;
        fly.vy = (dy / dist) * speed + Math.sin(this.elapsedSeconds * 9 + fly.id) * 18;
        fly.x += fly.vx * dt;
        fly.y += fly.vy * dt;
      }

      // Hitchhiker guards repel flies
      if (guardsOnSurface > 0) {
        fly.hp -= (14 + guardsOnSurface * 9.5) * dt;
      } else {
        fly.hp -= 3 * dt; // eventually leaves
      }

      // If unguarded, fly harasses cutters and can seed mold spores
      fly.harassTimer += dt;
      if (fly.harassTimer >= 5.5) {
        fly.harassTimer = 0;
        if (guardsOnSurface < 2) {
          const gardens = this.chambers.filter((c) => c.type === 'garden' && c.fungus > 5);
          if (gardens.length > 0) {
            const g = gardens[Math.floor(Math.random() * gardens.length)];
            g.mold = Math.min(100, g.mold + 6);
          }
        }
      }

      if (fly.hp <= 0) {
        this.fliesSwatted += 1;
        this.pushEvent({ type: 'sfx', sfx: 'swat' });
        this.pushEvent({ type: 'particles', x: fly.x, y: fly.y, color: 0xf5c56b, count: 10 });
        this.flies.splice(i, 1);
      }
    }
  }

  private updateHatchingAndEndState(dt: number): void {
    const gardens = this.chambers.filter((c) => c.type === 'garden');
    const totalFungus = gardens.reduce((acc, c) => acc + c.fungus, 0);
    const brood = this.chambers.find((c) => c.type === 'brood');

    // Colony hatches new ants from fungal biomass when gardens are alive
    if (totalFungus > 15 && this.biomass >= 10) {
      const hatchRate = 0.14 + Math.min(0.45, totalFungus * 0.0022);
      this.hatchTimer += dt * hatchRate;
      if (this.hatchTimer >= 1) {
        this.hatchTimer = 0;
        this.biomass = Math.max(0, this.biomass - 4);
        // Smart auto-assign new worker to keep ratios healthy
        const nextCaste = this.pickBestCasteForNewAnt();
        this.castes[nextCaste] += 1;
        this.spawnAntAgent(nextCaste);
        this.pushEvent({ type: 'sfx', sfx: 'hatch' });
        if (brood) {
          this.pushEvent({ type: 'particles', x: brood.x, y: brood.y, color: 0x6ef3d6, count: 8 });
        }
      }
    }

    // Check Loss Condition
    if (gardens.length === 0 || totalFungus <= 0.1) {
      this.starveTimer += dt;
      if (this.starveTimer >= 2.5) {
        this.screen = 'gameover';
        this.lossReason = 'All fungus gardens perished from neglect, CO2 buildup, or Escovopsis mold.';
        this.pushEvent({ type: 'sfx', sfx: 'gameover' });
        return;
      }
    } else {
      this.starveTimer = 0;
    }

    // Check Victory Condition
    if (
      !this.endlessMode &&
      this.getTotalAnts() >= TARGET_ANTS &&
      this.getThrivingGardens() >= TARGET_GARDENS
    ) {
      this.screen = 'victory';
      this.pushEvent({ type: 'sfx', sfx: 'victory' });
    }
  }

  private pickBestCasteForNewAnt(): CasteId {
    const total = Math.max(1, this.getTotalAnts());
    const targets: Record<CasteId, number> = {
      cutters: 0.30,
      guards: 0.15,
      gardeners: 0.35,
      trash: 0.20,
    };
    let best: CasteId = 'gardeners';
    let maxDeficit = -999;
    for (const c of ['cutters', 'guards', 'gardeners', 'trash'] as CasteId[]) {
      const deficit = targets[c] - this.castes[c] / total;
      if (deficit > maxDeficit) {
        maxDeficit = deficit;
        best = c;
      }
    }
    return best;
  }

  private updateAntAgents(dt: number, applyEconomy: boolean): void {
    const gardens = this.chambers.filter((c) => c.type === 'garden');
    const vaults = this.chambers.filter((c) => c.type === 'waste');
    const brood = this.chambers.find((c) => c.type === 'brood');

    for (const ant of this.ants) {
      if (ant.bioAuraTimer > 0) ant.bioAuraTimer = Math.max(0, ant.bioAuraTimer - dt);

      // Follow waypoints if any
      if (ant.waypoints.length > 0) {
        const wp = ant.waypoints[0];
        const dx = wp.x - ant.x;
        const dy = wp.y - ant.y;
        const dist = Math.hypot(dx, dy);
        const speed = ant.caste === 'guards' ? 112 : ant.cargo !== 'none' ? 76 : 94;

        if (dist < 8) {
          ant.x = wp.x;
          ant.y = wp.y;
          ant.waypoints.shift();
        } else {
          ant.vx = (dx / dist) * speed;
          ant.vy = (dy / dist) * speed;
          ant.x += ant.vx * dt;
          ant.y += ant.vy * dt;
          if (Math.abs(ant.vx) > 4) {
            ant.facing = ant.vx >= 0 ? 1 : -1;
          }
        }
        continue;
      }

      // State machine once destination reached
      ant.stateTimer -= dt;
      if (ant.stateTimer > 0) continue;

      if (ant.caste === 'cutters') {
        if (ant.state === 'to_surface') {
          ant.state = 'harvesting';
          ant.stateTimer = 0.9;
          ant.cargo = 'leaf';
          if (applyEconomy && Math.random() < 0.25) {
            this.pushEvent({ type: 'sfx', sfx: 'snip' });
          }
        } else if (ant.state === 'harvesting') {
          // Pick garden needing compost most
          const target = [...gardens].sort((a, b) => a.compost - b.compost)[0];
          if (target && brood) {
            ant.targetChamberId = target.id;
            ant.state = 'to_garden';
            ant.waypoints = [
              { x: ENTRANCE_X, y: SURFACE_Y },
              { x: brood.x, y: brood.y },
              { x: target.x + (Math.random() - 0.5) * 44, y: target.y + 14 },
            ];
          } else {
            ant.stateTimer = 1;
          }
        } else {
          // Arrived at garden — deposit leaf compost
          if (applyEconomy && ant.cargo === 'leaf' && ant.targetChamberId) {
            const g = gardens.find((c) => c.id === ant.targetChamberId);
            if (g) {
              g.compost = Math.min(100, g.compost + 7.5);
            }
          }
          ant.cargo = 'none';
          ant.state = 'to_surface';
          const canopyX = CANOPY_POSITIONS[ant.id % CANOPY_POSITIONS.length] + (Math.random() - 0.5) * 50;
          ant.waypoints = [
            ...(brood ? [{ x: brood.x, y: brood.y }] : []),
            { x: ENTRANCE_X, y: SURFACE_Y },
            { x: canopyX, y: SURFACE_Y - 4 },
          ];
        }
      } else if (ant.caste === 'gardeners') {
        // Patrol inside fungus gardens, prioritizing any with mold
        const moldy = gardens.filter((g) => g.mold > 3).sort((a, b) => b.mold - a.mold)[0];
        const target = moldy ?? gardens[ant.id % Math.max(1, gardens.length)];
        if (target) {
          ant.targetChamberId = target.id;
          ant.state = 'tending';
          ant.stateTimer = 1.1 + Math.random() * 1.1;
          if (target.mold > 3 || Math.random() < 0.35) {
            ant.bioAuraTimer = 1.0;
            if (applyEconomy && target.mold > 5 && Math.random() < 0.2) {
              this.pushEvent({ type: 'sfx', sfx: 'bio' });
            }
          }
          const nearTarget = Math.hypot(ant.x - target.x, ant.y - target.y) < 120;
          ant.waypoints = nearTarget
            ? [{ x: target.x + (Math.random() - 0.5) * (target.rx * 1.1), y: target.y + (Math.random() - 0.5) * (target.ry * 0.65) }]
            : [
                ...(brood ? [{ x: brood.x, y: brood.y }] : []),
                { x: target.x + (Math.random() - 0.5) * 40, y: target.y + 8 },
              ];
        }
      } else if (ant.caste === 'trash') {
        if (ant.state !== 'to_waste') {
          // Pick dirtiest or moldiest garden
          const dirty = [...gardens].sort((a, b) => (b.waste + b.mold * 1.5) - (a.waste + a.mold * 1.5))[0];
          const vault = [...vaults].sort((a, b) => a.waste - b.waste)[0];
          if (dirty && vault) {
            const atGarden = Math.hypot(ant.x - dirty.x, ant.y - dirty.y) < 110;
            if (!atGarden) {
              ant.targetChamberId = dirty.id;
              ant.state = 'to_garden';
              ant.waypoints = [
                ...(brood ? [{ x: brood.x, y: brood.y }] : []),
                { x: dirty.x + (Math.random() - 0.5) * 40, y: dirty.y + 18 },
              ];
            } else {
              // Pick up waste or mold clump
              if (applyEconomy) {
                if (dirty.mold > 4) {
                  dirty.mold = Math.max(0, dirty.mold - 4.5);
                  this.moldPurged += 1;
                  ant.cargo = 'mold';
                } else if (dirty.waste > 3) {
                  dirty.waste = Math.max(0, dirty.waste - 6.5);
                  ant.cargo = 'waste';
                }
              } else {
                ant.cargo = 'waste';
              }
              ant.targetChamberId = vault.id;
              ant.state = 'to_waste';
              ant.waypoints = [{ x: vault.x + (Math.random() - 0.5) * 52, y: vault.y + 12 }];
            }
          } else {
            ant.stateTimer = 1.2;
          }
        } else {
          // Deposit in waste vault
          if (applyEconomy && ant.cargo !== 'none' && ant.targetChamberId) {
            const v = vaults.find((c) => c.id === ant.targetChamberId);
            if (v) v.waste = Math.min(100, v.waste + 5.5);
          }
          ant.cargo = 'none';
          ant.state = 'to_garden';
          ant.stateTimer = 0.4;
        }
      } else {
        // Hitchhiker Guards: patrol surface entrance and upper tunnels
        ant.state = 'patrol';
        ant.stateTimer = 0.6 + Math.random() * 0.8;
        const goSurface = Math.random() < 0.68 || this.flies.length > 0;
        if (goSurface) {
          const targetX = this.flies.length > 0
            ? Math.max(150, Math.min(WORLD_W - 150, this.flies[0].x))
            : ENTRANCE_X + (Math.random() - 0.5) * 460;
          ant.waypoints = [
            ...(ant.y > SURFACE_Y + 40 && brood ? [{ x: brood.x, y: brood.y }, { x: ENTRANCE_X, y: SURFACE_Y }] : []),
            { x: targetX, y: SURFACE_Y - 3 },
          ];
        } else if (brood) {
          const g = gardens[Math.floor(Math.random() * gardens.length)];
          ant.waypoints = g
            ? [{ x: ENTRANCE_X, y: SURFACE_Y }, { x: brood.x, y: brood.y }, { x: g.x, y: g.y }]
            : [{ x: ENTRANCE_X, y: SURFACE_Y }, { x: brood.x, y: brood.y }];
        }
      }
    }
  }

  private addChamberInternal(
    type: ChamberType,
    name: string,
    x: number,
    y: number,
    rx: number,
    ry: number,
  ): Chamber {
    const chamber: Chamber = {
      id: `ch_${this.nextChamberNum++}`,
      name,
      type,
      x,
      y,
      rx,
      ry,
      fungus: 0,
      compost: 0,
      co2: 20,
      waste: 0,
      mold: 0,
      airflow: 0.4,
      hasShaft: false,
      bioGlowTimer: 0,
    };
    this.chambers.push(chamber);
    return chamber;
  }

  private addTunnel(
    fromId: string,
    toId: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
  ): void {
    this.tunnels.push({
      id: `tun_${this.tunnels.length + 1}`,
      fromId,
      toId,
      x1,
      y1,
      x2,
      y2,
    });
  }

  private spawnAntAgent(caste: CasteId): void {
    const brood = this.chambers.find((c) => c.type === 'brood');
    const startX = (brood?.x ?? ENTRANCE_X) + (Math.random() - 0.5) * 40;
    const startY = (brood?.y ?? 350) + (Math.random() - 0.5) * 20;

    const agent: AntAgent = {
      id: this.nextAntId++,
      caste,
      x: startX,
      y: startY,
      vx: 0,
      vy: 0,
      facing: Math.random() < 0.5 ? 1 : -1,
      cargo: 'none',
      targetChamberId: null,
      state: caste === 'cutters' ? 'to_surface' : caste === 'guards' ? 'patrol' : 'to_garden',
      stateTimer: Math.random() * 0.4,
      waypoints: [],
      bioAuraTimer: 0,
    };
    this.ants.push(agent);
  }

  private reassignOneAgent(from: CasteId, to: CasteId): void {
    const agent = this.ants.find((a) => a.caste === from);
    if (!agent) return;
    agent.caste = to;
    agent.cargo = 'none';
    agent.waypoints = [];
    agent.stateTimer = 0;
    agent.state = to === 'cutters' ? 'to_surface' : to === 'guards' ? 'patrol' : 'to_garden';
  }

  private pushEvent(ev: SimEvent): void {
    this.events.push(ev);
  }

  public drainEvents(): SimEvent[] {
    if (this.events.length === 0) return [];
    const out = this.events;
    this.events = [];
    return out;
  }
}
