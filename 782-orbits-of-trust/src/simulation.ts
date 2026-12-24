import {
  ACTIONS,
  FREEZE_DURATION,
  FRIEND_POOL,
  MAX_ENERGY,
  MAX_LIVES,
  RINGS,
  SCROLL_DRIFT_IDLE_DELAY,
  SCROLL_DRIFT_RATE,
} from './config';
import {
  AmbientDot,
  BannerMessage,
  CheckInActionId,
  FloatingLabel,
  FriendNode,
  GameStateSnapshot,
  LinkBeam,
  Particle,
  RingId,
  RippleEffect,
  ScreenMode,
} from './types';

export interface SimCallbacks {
  onCheckIn?: (ring: RingId, action: CheckInActionId) => void;
  onSocialBloom?: () => void;
  onFreeze?: () => void;
  onLifeEvent?: (positive: boolean) => void;
  onWeekAdvance?: (balanced: boolean) => void;
  onStateChange?: () => void;
  onHighScore?: (score: number) => void;
}

export class OrbitSimulation {
  public screen: ScreenMode = 'title';
  public week = 1;
  public energy = MAX_ENERGY;
  public maxEnergy = MAX_ENERGY;
  public score = 0;
  public highScore = 0;
  public lives = MAX_LIVES;
  public maxLives = MAX_LIVES;
  public blooms = 0;
  public scrollDrift = 0;
  public frozenSeconds = 0;
  public freezeReason: 'burnout' | 'scroll' | null = null;
  public selectedAction: CheckInActionId = 'text';
  public hoveredNodeId: number | null = null;
  public focusedNodeId: number | null = null;
  public gameOverReason = '';
  public paused = false;

  public friends: FriendNode[] = [];
  public ambientDots: AmbientDot[] = [];
  public ripples: RippleEffect[] = [];
  public beams: LinkBeam[] = [];
  public particles: Particle[] = [];
  public labels: FloatingLabel[] = [];
  public banner: BannerMessage | null = null;
  public elapsedTime = 0;
  public radarAngle = -Math.PI * 0.5;

  private nextNodeId = 1;
  private usedNameIdx = 0;
  private idleTimer = 0;
  private rngState = 48271;
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.buildAmbientDots();
    this.setupInitialNetwork();
  }

  public setHighScore(val: number): void {
    if (Number.isFinite(val) && val > this.highScore) {
      this.highScore = Math.floor(val);
    }
  }

  private rand(): number {
    this.rngState = (this.rngState * 16807) % 2147483647;
    return (this.rngState - 1) / 2147483646;
  }

  private buildAmbientDots(): void {
    this.ambientDots = [];
    const counts: Record<RingId, number> = { 0: 0, 1: 10, 2: 28, 3: 56 };
    ([1, 2, 3] as RingId[]).forEach((ringId) => {
      const count = counts[ringId];
      for (let i = 0; i < count; i++) {
        this.ambientDots.push({
          ring: ringId,
          angle: (i / count) * Math.PI * 2 + (this.rand() - 0.5) * 0.14,
          radiusJitter: (this.rand() - 0.5) * 0.045,
          size: 1.2 + this.rand() * 1.3,
          alpha: 0.14 + this.rand() * 0.22,
        });
      }
    });
  }

  private takeNextFriendMeta(): { name: string; archetype: string } {
    const entry = FRIEND_POOL[this.usedNameIdx % FRIEND_POOL.length];
    this.usedNameIdx++;
    return entry;
  }

  private setupInitialNetwork(): void {
    this.friends = [];
    this.ripples = [];
    this.beams = [];
    this.particles = [];
    this.labels = [];
    this.banner = null;
    this.nextNodeId = 1;
    this.usedNameIdx = 0;

    // 14 clean, readable starting connections across Dunbar rings
    const layout: Array<{ ring: RingId; count: number; baseTrust: number; offset: number }> = [
      { ring: 0, count: 3, baseTrust: 78, offset: 0.3 },
      { ring: 1, count: 4, baseTrust: 64, offset: 0.7 },
      { ring: 2, count: 4, baseTrust: 48, offset: 0.2 },
      { ring: 3, count: 3, baseTrust: 34, offset: 1.05 },
    ];

    for (const group of layout) {
      const ringCfg = RINGS[group.ring];
      for (let i = 0; i < group.count; i++) {
        const meta = this.takeNextFriendMeta();
        const angle = group.offset + (i / group.count) * Math.PI * 2 + (this.rand() - 0.5) * 0.18;
        this.friends.push({
          id: this.nextNodeId++,
          name: meta.name,
          archetype: meta.archetype,
          ring: group.ring,
          visualRadiusRatio: ringCfg.radiusRatio,
          angle,
          orbitDir: group.ring % 2 === 0 ? 1 : -1,
          trust: Math.round(group.baseTrust + (this.rand() - 0.5) * 10),
          displayTrust: Math.round(group.baseTrust),
          checkedInThisWeek: false,
          streak: 0,
          bloomCooldown: 0,
          urgentShock: false,
          pulse: 0,
          spawnScale: 1,
        });
      }
    }
  }

  public startNewRun(): void {
    this.screen = 'playing';
    this.week = 1;
    this.energy = MAX_ENERGY;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.blooms = 0;
    this.scrollDrift = 0;
    this.frozenSeconds = 0;
    this.freezeReason = null;
    this.idleTimer = 0;
    this.selectedAction = 'text';
    this.hoveredNodeId = null;
    this.focusedNodeId = null;
    this.gameOverReason = '';
    this.paused = false;
    this.rngState = 48271 + Math.floor(Date.now() % 10000);
    this.setupInitialNetwork();
    this.showBanner(
      'Week 1 · New Rhythm',
      'Tap friends to check in. Keep 1+ Energy to avoid burnout freeze.',
      'info',
      3.8
    );
    this.callbacks.onStateChange?.();
  }

  public selectAction(action: CheckInActionId): void {
    this.selectedAction = action;
    this.callbacks.onStateChange?.();
  }

  public showBanner(title: string, desc: string, tone: BannerMessage['tone'], duration = 3.6): void {
    this.banner = { title, desc, tone, remaining: duration };
    this.callbacks.onStateChange?.();
  }

  public getNodeNormalizedPos(node: FriendNode): { x: number; y: number } {
    return {
      x: Math.cos(node.angle) * node.visualRadiusRatio,
      y: Math.sin(node.angle) * node.visualRadiusRatio,
    };
  }

  public performCheckIn(nodeId: number, actionOverride?: CheckInActionId): boolean {
    if (this.screen !== 'playing' || this.frozenSeconds > 0) return false;
    const node = this.friends.find((f) => f.id === nodeId);
    if (!node) return false;

    let action = ACTIONS[actionOverride ?? this.selectedAction];
    if (this.energy < action.cost) {
      // Friendly fallback to Quick Text if player still has 1 energy
      if (this.energy >= ACTIONS.text.cost && action.id !== 'text') {
        action = ACTIONS.text;
        this.selectedAction = 'text';
      } else {
        this.showBanner('Out of Energy', 'End the week to rest and replenish your energy.', 'info', 2.2);
        return false;
      }
    }

    this.energy = Math.max(0, this.energy - action.cost);
    this.idleTimer = 0;
    this.scrollDrift = Math.max(0, this.scrollDrift - (action.cost * 14 + 12));
    this.focusedNodeId = node.id;

    const affected: FriendNode[] = action.ringWide
      ? this.friends.filter((f) => f.ring === node.ring)
      : [node];

    let totalGainScore = 0;
    for (const target of affected) {
      const mult = target.urgentShock ? 1.5 : 1;
      const gain = Math.round(action.trustGain * mult);
      target.trust = Math.min(100, target.trust + gain);
      target.checkedInThisWeek = true;
      target.urgentShock = false;
      target.pulse = 1;
      totalGainScore += Math.round(gain * (1.2 - target.ring * 0.15));

      const pos = this.getNodeNormalizedPos(target);
      this.beams.push({ targetNodeId: target.id, color: action.color, life: 1 });
      this.spawnParticles(pos.x, pos.y, RINGS[target.ring].color, action.ringWide ? 6 : 10);
      this.labels.push({
        x: pos.x,
        y: pos.y - 0.04,
        text: `+${gain}`,
        color: action.color,
        life: 1.15,
        maxLife: 1.15,
      });

      this.tryPromoteNode(target);
      this.checkSocialBloom(target);
    }

    const primaryPos = this.getNodeNormalizedPos(node);
    this.ripples.push({
      x: action.ringWide ? 0 : primaryPos.x,
      y: action.ringWide ? 0 : primaryPos.y,
      radius: action.ringWide ? RINGS[node.ring].radiusRatio * 0.88 : 0.02,
      maxRadius: action.ringWide ? RINGS[node.ring].radiusRatio * 1.12 : 0.22,
      color: action.color,
      alpha: 0.85,
      lineWidth: action.ringWide ? 3 : 2,
    });

    this.addScore(totalGainScore);
    this.callbacks.onCheckIn?.(node.ring, action.id);

    // Pushing emotional energy all the way to 0 triggers a temporary burnout freeze
    if (this.energy === 0) {
      this.triggerFreeze('burnout');
    }

    this.callbacks.onStateChange?.();
    return true;
  }

  private tryPromoteNode(node: FriendNode): void {
    const cfg = RINGS[node.ring];
    if (cfg.promoteAt === null || node.trust < cfg.promoteAt) return;
    const nextRing = (node.ring - 1) as RingId;
    const nextCfg = RINGS[nextRing];
    const inTarget = this.friends.filter((f) => f.ring === nextRing).length;
    if (inTarget >= nextCfg.maxActiveNodes) return;

    node.ring = nextRing;
    const pos = this.getNodeNormalizedPos(node);
    this.labels.push({
      x: pos.x,
      y: pos.y - 0.09,
      text: `→ ${nextCfg.name}`,
      color: nextCfg.color,
      life: 1.6,
      maxLife: 1.6,
    });
    this.addScore(45);
  }

  private checkSocialBloom(node: FriendNode): void {
    if (node.ring !== 0 || node.trust < 96 || node.bloomCooldown > 0) return;

    node.bloomCooldown = 2;
    this.blooms++;
    this.addScore(150);
    this.energy = Math.min(this.maxEnergy, this.energy + 2);

    const pos = this.getNodeNormalizedPos(node);
    this.ripples.push({
      x: pos.x,
      y: pos.y,
      radius: 0.03,
      maxRadius: 1.25,
      color: '#ffca80',
      alpha: 1,
      lineWidth: 4,
      isBloom: true,
    });
    this.ripples.push({
      x: 0,
      y: 0,
      radius: 0.15,
      maxRadius: 1.15,
      color: '#ff8f8f',
      alpha: 0.85,
      lineWidth: 3,
      isBloom: true,
    });
    this.spawnParticles(pos.x, pos.y, '#ffdf9e', 22);

    // Unlock up to 2 fresh community connections on the outer edge
    const spawned = this.spawnOuterConnections(2);
    const unlockMsg =
      spawned > 0
        ? `${node.name}'s deep trust sparked ${spawned} new outer-edge connection${spawned > 1 ? 's' : ''} (+2 Energy)!`
        : `${node.name}'s deep trust radiates across your network (+2 Energy, +150 Score)!`;
    this.showBanner('Social Bloom!', unlockMsg, 'bloom', 4.0);
    this.callbacks.onSocialBloom?.();
  }

  private spawnOuterConnections(count: number): number {
    let spawned = 0;
    for (let i = 0; i < count; i++) {
      const targetRing: RingId =
        this.friends.filter((f) => f.ring === 3).length < RINGS[3].maxActiveNodes
          ? 3
          : this.friends.filter((f) => f.ring === 2).length < RINGS[2].maxActiveNodes
            ? 2
            : 3;
      if (this.friends.filter((f) => f.ring === targetRing).length >= RINGS[targetRing].maxActiveNodes) {
        break;
      }
      const meta = this.takeNextFriendMeta();
      const angle = this.findOpenAngle(targetRing);
      const node: FriendNode = {
        id: this.nextNodeId++,
        name: meta.name,
        archetype: meta.archetype,
        ring: targetRing,
        visualRadiusRatio: 1.16, // glides smoothly in from outer edge
        angle,
        orbitDir: targetRing % 2 === 0 ? 1 : -1,
        trust: 40,
        displayTrust: 40,
        checkedInThisWeek: true,
        streak: 1,
        bloomCooldown: 0,
        urgentShock: false,
        pulse: 1,
        spawnScale: 0.1,
      };
      this.friends.push(node);
      spawned++;
    }
    return spawned;
  }

  private findOpenAngle(ring: RingId): number {
    const peers = this.friends.filter((f) => f.ring === ring);
    if (peers.length === 0) return this.rand() * Math.PI * 2;
    let bestAngle = 0;
    let bestMinDist = -1;
    for (let i = 0; i < 16; i++) {
      const candidate = (i / 16) * Math.PI * 2 + this.rand() * 0.15;
      let minDist = Math.PI;
      for (const p of peers) {
        const diff = Math.abs(Math.atan2(Math.sin(candidate - p.angle), Math.cos(candidate - p.angle)));
        if (diff < minDist) minDist = diff;
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestAngle = candidate;
      }
    }
    return bestAngle;
  }

  private triggerFreeze(reason: 'burnout' | 'scroll'): void {
    this.frozenSeconds = FREEZE_DURATION;
    this.freezeReason = reason;
    this.scrollDrift = 0;
    this.idleTimer = 0;

    // Mild loneliness chill on unchecked friends
    const chill = reason === 'scroll' ? 6 : 4;
    for (const f of this.friends) {
      if (!f.checkedInThisWeek) {
        f.trust = Math.max(0, f.trust - chill);
      }
    }

    this.ripples.push({
      x: 0,
      y: 0,
      radius: 0.05,
      maxRadius: 1.2,
      color: '#84a9d8',
      alpha: 0.9,
      lineWidth: 4,
    });

    if (reason === 'burnout') {
      this.showBanner(
        'Energy Depleted · Rings Frozen',
        'Overextending to 0 Energy pauses all orbits for recovery, then starts next week.',
        'freeze',
        FREEZE_DURATION + 0.5
      );
    } else {
      this.energy = Math.max(1, this.energy - 2);
      this.showBanner(
        'Passive Scroll Loop · Rings Frozen',
        'Doomscrolling numbed your orbits (-2 Energy). Check in regularly to stay connected.',
        'freeze',
        FREEZE_DURATION + 0.5
      );
    }
    this.callbacks.onFreeze?.();
  }

  public endWeek(): void {
    if (this.screen !== 'playing') return;
    if (this.frozenSeconds > 0 && this.freezeReason === 'scroll') return;

    const keptBoundary = this.energy >= 1;
    if (keptBoundary) {
      this.addScore(35);
      for (const f of this.friends) {
        if (f.ring === 0) {
          f.trust = Math.min(100, f.trust + 4);
        }
      }
    }

    let driftedAwayCount = 0;
    const survivors: FriendNode[] = [];

    for (const f of this.friends) {
      if (f.bloomCooldown > 0) f.bloomCooldown--;

      if (f.checkedInThisWeek) {
        f.streak++;
        if (f.streak >= 2) {
          f.trust = Math.min(100, f.trust + 4);
        }
      } else {
        f.streak = 0;
        const decay = RINGS[f.ring].weeklyDecay;
        f.trust = Math.max(0, f.trust - decay);
      }

      f.checkedInThisWeek = false;
      f.urgentShock = false;

      // Check outward drift
      const cfg = RINGS[f.ring];
      if (f.trust <= 0 && f.ring === 3) {
        driftedAwayCount++;
        const pos = this.getNodeNormalizedPos(f);
        this.labels.push({
          x: pos.x,
          y: pos.y,
          text: `${f.name} drifted away`,
          color: '#a89ec0',
          life: 1.8,
          maxLife: 1.8,
        });
        continue;
      } else if (f.ring < 3 && f.trust < cfg.demoteBelow) {
        f.ring = (f.ring + 1) as RingId;
      }

      survivors.push(f);
    }

    this.friends = survivors;

    // Check resilience loss
    const avgTrust = this.getAverageTrust();
    if (driftedAwayCount > 0) {
      this.lives = Math.max(0, this.lives - driftedAwayCount);
    } else if (avgTrust < 24 && this.week >= 2) {
      this.lives = Math.max(0, this.lives - 1);
      this.showBanner(
        'Loneliness Warning',
        'Overall warmth dropped below 24% (-1 Resilience). Check in across rings!',
        'freeze',
        3.6
      );
    }

    if (this.lives <= 0 || this.friends.length === 0) {
      this.screen = 'gameover';
      this.gameOverReason =
        driftedAwayCount > 0
          ? 'Too many ties drifted past the outer edge. Small, steady check-ins keep every orbit alive.'
          : 'Chronic isolation dimmed your network. Balance energy across close and outer circles.';
      this.callbacks.onStateChange?.();
      return;
    }

    // Advance week
    this.week++;
    this.energy = this.maxEnergy;
    this.scrollDrift = 0;
    this.idleTimer = 0;
    this.addScore(Math.round(avgTrust * 0.8));

    this.callbacks.onWeekAdvance?.(keptBoundary);

    // Periodic unexpected Life-Event Shock every 2 weeks (starting Week 2)
    if (this.week % 2 === 0) {
      this.triggerLifeEvent();
    } else if (keptBoundary) {
      this.showBanner(
        `Week ${this.week} · Balanced Rest`,
        'Keeping healthy energy boundaries warmed your inner circle (+4 Inner Trust).',
        'info',
        3.0
      );
    }

    this.callbacks.onStateChange?.();
  }

  private triggerLifeEvent(): void {
    const roll = this.week % 8;

    if (roll === 2) {
      // Friend moves across town — shifts outward 1 ring
      const candidate =
        this.friends.find((f) => f.ring === 1) ?? this.friends.find((f) => f.ring === 0);
      if (candidate && candidate.ring < 3) {
        candidate.ring = (candidate.ring + 1) as RingId;
        candidate.trust = Math.max(22, candidate.trust - 14);
        candidate.urgentShock = true;
        candidate.pulse = 1;
        this.showBanner(
          'Life Event · Moved Across Town',
          `${candidate.name} relocated and shifted outward. Check in for 1.5x Trust!`,
          'event',
          4.2
        );
        this.callbacks.onLifeEvent?.(false);
        return;
      }
    }

    if (roll === 4) {
      // Neighborhood Potluck — pulls outer ties closer
      const outer = this.friends.filter((f) => f.ring >= 2).slice(0, 2);
      for (const f of outer) {
        f.trust = Math.min(100, f.trust + 18);
        f.pulse = 1;
        this.tryPromoteNode(f);
      }
      this.showBanner(
        'Life Event · Neighborhood Potluck',
        'Shared laughter warmed your outer community rings (+18 Trust)!',
        'bloom',
        3.8
      );
      this.callbacks.onLifeEvent?.(true);
      return;
    }

    if (roll === 6) {
      // Rough Week for a Confidant — needs support
      const confidant =
        this.friends.find((f) => f.ring === 0) ?? this.friends[0];
      if (confidant) {
        confidant.trust = Math.max(28, confidant.trust - 18);
        confidant.urgentShock = true;
        confidant.pulse = 1;
        this.showBanner(
          'Life Event · Rough Week',
          `${confidant.name} is going through a tough stretch. Reach out for 1.5x Trust!`,
          'event',
          4.2
        );
        this.callbacks.onLifeEvent?.(false);
        return;
      }
    }

    // Roll 0 (Weeks 8, 16, ...): New Job Crunch across 2 friends + new coworker on outer ring
    const affected = this.friends.filter((f) => f.ring <= 2).slice(0, 2);
    for (const f of affected) {
      f.trust = Math.max(20, f.trust - 12);
      f.urgentShock = true;
      f.pulse = 1;
    }
    this.spawnOuterConnections(1);
    this.showBanner(
      'Life Event · Career Transition',
      'Busy schedules strained 2 close ties, while a new colleague entered your outer ring.',
      'event',
      4.2
    );
    this.callbacks.onLifeEvent?.(false);
  }

  private addScore(points: number): void {
    if (points <= 0) return;
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.callbacks.onHighScore?.(this.highScore);
    }
  }

  private spawnParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + this.rand() * 0.5;
      const spd = 0.08 + this.rand() * 0.2;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2 + this.rand() * 2.5,
        color,
        life: 0.7 + this.rand() * 0.45,
        maxLife: 1.15,
      });
    }
  }

  public getAverageTrust(): number {
    if (this.friends.length === 0) return 0;
    const sum = this.friends.reduce((acc, f) => acc + f.trust, 0);
    return Math.round(sum / this.friends.length);
  }

  public getRingCounts(): [number, number, number, number] {
    const counts: [number, number, number, number] = [0, 0, 0, 0];
    for (const f of this.friends) {
      counts[f.ring]++;
    }
    return counts;
  }

  public step(rawDt: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, Math.max(0, rawDt));
    this.elapsedTime += dt;

    // Gentle radar sweep (slows to a halt when frozen)
    const frozen = this.frozenSeconds > 0;
    if (!frozen) {
      this.radarAngle = (this.radarAngle + dt * 0.28) % (Math.PI * 2);
    }

    // Handle freeze countdown
    if (this.frozenSeconds > 0) {
      this.frozenSeconds = Math.max(0, this.frozenSeconds - dt);
      if (this.frozenSeconds === 0) {
        const reason = this.freezeReason;
        this.freezeReason = null;
        if (reason === 'burnout' && this.screen === 'playing') {
          this.endWeek();
        } else {
          this.callbacks.onStateChange?.();
        }
      }
    } else if (this.screen === 'playing') {
      // Passive scrolling drift when idle
      this.idleTimer += dt;
      if (this.idleTimer > SCROLL_DRIFT_IDLE_DELAY) {
        this.scrollDrift = Math.min(100, this.scrollDrift + SCROLL_DRIFT_RATE * dt);
        if (this.scrollDrift >= 100) {
          this.triggerFreeze('scroll');
        }
      }
    }

    // Banner countdown
    if (this.banner) {
      this.banner.remaining -= dt;
      if (this.banner.remaining <= 0) {
        this.banner = null;
        this.callbacks.onStateChange?.();
      }
    }

    // Update friends' smooth orbital motion and visual interpolation
    const orbitScale = frozen ? 0 : this.screen === 'title' ? 0.65 : 1;
    for (const f of this.friends) {
      const cfg = RINGS[f.ring];
      f.angle += cfg.orbitSpeed * f.orbitDir * orbitScale * dt;
      f.visualRadiusRatio += (cfg.radiusRatio - f.visualRadiusRatio) * Math.min(1, dt * 4.2);
      f.displayTrust += (f.trust - f.displayTrust) * Math.min(1, dt * 6.0);
      f.pulse = Math.max(0, f.pulse - dt * 1.4);
      f.spawnScale = Math.min(1, f.spawnScale + dt * 2.5);
    }

    // Gentle ambient dot drift
    if (!frozen) {
      for (const dot of this.ambientDots) {
        dot.angle += RINGS[dot.ring].orbitSpeed * 0.45 * dt;
      }
    }

    // Update ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      const speed = r.isBloom ? 0.65 : 0.42;
      r.radius += speed * dt;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
      if (r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
      }
    }

    // Update beams
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt * 1.5;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Update floating labels
    for (let i = this.labels.length - 1; i >= 0; i--) {
      const l = this.labels[i];
      l.y -= 0.06 * dt;
      l.life -= dt;
      if (l.life <= 0) this.labels.splice(i, 1);
    }
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      week: this.week,
      energy: this.energy,
      maxEnergy: this.maxEnergy,
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      maxLives: this.maxLives,
      blooms: this.blooms,
      scrollDrift: Math.round(this.scrollDrift),
      frozenSeconds: Math.round(this.frozenSeconds * 100) / 100,
      selectedAction: this.selectedAction,
      hoveredNodeId: this.hoveredNodeId,
      focusedNodeId: this.focusedNodeId,
      activeFriends: this.friends.length,
      averageTrust: this.getAverageTrust(),
      ringCounts: this.getRingCounts(),
      gameOverReason: this.gameOverReason,
      player: {
        x: 0,
        y: 0,
        energy: this.energy,
        selectedAction: this.selectedAction,
      },
    };
  }
}
