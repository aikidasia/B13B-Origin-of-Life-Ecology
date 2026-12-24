import { AtmosphericAudio } from './audio';
import type {
  AlgalBloomEffect,
  DustSource,
  EcosystemZone,
  FloatingCallout,
  GameScreen,
  HudSnapshot,
  Particle,
  ParticleKind,
  PulseRing,
  RaincloudEffect,
  SimStats,
  StardustMeteor,
  UrbanCenter,
  Vec2,
  VolcanoSite,
  WindNode,
} from './types';
import {
  CYCLES,
  createInitialCities,
  createInitialDustSources,
  createInitialEcosystems,
  createInitialVolcanoes,
  sampleBaseWind,
} from './worldData';

const MAX_PARTICLES = 680;
const MAX_NODES = 8;
const NODE_COST = 15;
const NODE_REFUND = 10;
const FILTER_COST = 20;
const DISPERSE_COST = 12;

export class AerosolSimulation {
  screen: GameScreen = 'title';
  score = 0;
  highScore = 0;
  equilibrium = 0;
  biosphere = 72;
  airQuality = 94;
  energy = 55;
  readonly maxEnergy = 100;

  cycle = 1;
  cycleTimer = 0;
  elapsed = 0;

  satelliteView = false;
  paused = false;
  speed: 1 | 2 = 1;
  endReason = '';

  sources: DustSource[] = [];
  ecosystems: EcosystemZone[] = [];
  cities: UrbanCenter[] = [];
  volcanoes: VolcanoSite[] = [];
  nodes: WindNode[] = [];
  particles: Particle[] = [];
  algalBlooms: AlgalBloomEffect[] = [];
  rainclouds: RaincloudEffect[] = [];
  meteors: StardustMeteor[] = [];
  callouts: FloatingCallout[] = [];
  pulseRings: PulseRing[] = [];

  selectedNodeId: number | null = null;
  private nextNodeId = 1;
  private stardustTimer = 9;
  private volcanoGlobalTimer = 10;
  private placedAnyNode = false;
  private toggledSatellite = false;
  private upgradedCity = false;

  stats: SimStats = {
    amazonDeliveries: 0,
    algalBlooms: 0,
    cloudsSeeded: 0,
    ashDispersed: 0,
    stardustCaptured: 0,
    filtersUpgraded: 0,
  };

  private audio: AtmosphericAudio;

  constructor(audio: AtmosphericAudio) {
    this.audio = audio;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        kind: 'phosphorus',
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 2,
        trail: [],
      });
    }
    this.resetWorld('title');
  }

  resetWorld(targetScreen: GameScreen): void {
    this.screen = targetScreen;
    this.score = 0;
    this.equilibrium = 0;
    this.biosphere = 72;
    this.airQuality = 94;
    this.energy = 55;
    this.cycle = 1;
    this.cycleTimer = 0;
    this.elapsed = 0;
    this.paused = false;
    this.speed = 1;
    this.endReason = '';
    this.selectedNodeId = null;
    this.nextNodeId = 1;
    this.stardustTimer = 9;
    this.volcanoGlobalTimer = 9;
    this.placedAnyNode = false;
    this.toggledSatellite = false;
    this.upgradedCity = false;

    this.sources = createInitialDustSources();
    this.ecosystems = createInitialEcosystems();
    this.cities = createInitialCities();
    this.volcanoes = createInitialVolcanoes();
    this.nodes = [];
    this.algalBlooms = [];
    this.rainclouds = [];
    this.meteors = [];
    this.callouts = [];
    this.pulseRings = [];
    this.stats = {
      amazonDeliveries: 0,
      algalBlooms: 0,
      cloudsSeeded: 0,
      ashDispersed: 0,
      stardustCaptured: 0,
      filtersUpgraded: 0,
    };

    for (const p of this.particles) {
      p.active = false;
      p.trail.length = 0;
    }

    // Seed one helpful starter Wind Deflector Node mid-Atlantic so players immediately
    // see how golden corridors bend toward the Amazon & Warm Gyre.
    this.nodes.push({
      id: this.nextNodeId++,
      x: 0.45,
      y: 0.48,
      angle: Math.PI * 0.89,
      strength: 1.05,
      radius: 0.115,
      pulse: 0,
    });

    // Warm-start the simulation for 5.5s so frame 1 already shows luminous golden
    // Saharan dust streams curving across the Atlantic!
    const savedScreen = this.screen;
    this.screen = 'title';
    for (let i = 0; i < 110; i++) {
      this.stepInternal(0.05, true);
    }
    this.screen = savedScreen;
    // Reset score/equilibrium cleanly after warm-start
    this.score = 0;
    this.equilibrium = 0;
    this.biosphere = 72;
    this.airQuality = 94;
    this.energy = 55;
    this.callouts.length = 0;
  }

  startGame(): void {
    this.resetWorld('playing');
    this.audio.playCycleComplete();
  }

  toggleSatellite(): void {
    this.satelliteView = !this.satelliteView;
    this.toggledSatellite = true;
    this.audio.playSatelliteToggle(this.satelliteView);
  }

  togglePause(): void {
    if (this.screen !== 'playing') return;
    this.paused = !this.paused;
  }

  toggleSpeed(): void {
    this.speed = this.speed === 1 ? 2 : 1;
  }

  sampleWind(x: number, y: number): Vec2 {
    const base = sampleBaseWind(x, y);
    let vx = base.x;
    let vy = base.y;

    for (const node of this.nodes) {
      const dx = x - node.x;
      const dy = y - node.y;
      const distSq = dx * dx + dy * dy;
      const rSq = node.radius * node.radius;
      if (distSq < rSq * 2.2) {
        const w = Math.exp(-distSq / (rSq * 0.62));
        const targetSpeed = 0.125 * node.strength;
        const nvx = Math.cos(node.angle) * targetSpeed;
        const nvy = Math.sin(node.angle) * targetSpeed;
        // Blend smoothly toward node vector and slightly pull particles into the jet core
        vx = vx * (1 - w * 0.84) + nvx * (w * 0.84);
        vy = vy * (1 - w * 0.84) + nvy * (w * 0.84);
      }
    }
    return { x: vx, y: vy };
  }

  placeNode(x: number, y: number, angle: number): WindNode | null {
    if (this.screen !== 'playing') return null;
    if (this.nodes.length >= MAX_NODES) {
      this.addCallout(x, y - 0.03, 'MAX 8 NODES', '#f8b45c');
      return null;
    }
    if (this.energy < NODE_COST) {
      this.addCallout(x, y - 0.03, 'NEED 15 ENERGY', '#f87171');
      return null;
    }
    this.energy -= NODE_COST;
    const node: WindNode = {
      id: this.nextNodeId++,
      x: clamp(x, 0.05, 0.95),
      y: clamp(y, 0.10, 0.90),
      angle,
      strength: 1.05,
      radius: 0.115,
      pulse: 1,
    };
    this.nodes.push(node);
    this.selectedNodeId = node.id;
    this.placedAnyNode = true;
    this.addPulseRing(node.x, node.y, 0.08, '#ffd36b');
    this.audio.playNodePlace();
    return node;
  }

  removeNode(id: number): boolean {
    const idx = this.nodes.findIndex((n) => n.id === id);
    if (idx === -1) return false;
    const removed = this.nodes[idx];
    this.nodes.splice(idx, 1);
    if (this.selectedNodeId === id) this.selectedNodeId = null;
    if (this.screen === 'playing') {
      this.energy = Math.min(this.maxEnergy, this.energy + NODE_REFUND);
      this.addCallout(removed.x, removed.y - 0.02, `+${NODE_REFUND} ENERGY`, '#ffd36b');
    }
    this.audio.playNodeRemove();
    return true;
  }

  clearAllNodes(): void {
    if (this.screen !== 'playing' || this.nodes.length === 0) return;
    const refund = this.nodes.length * NODE_REFUND;
    this.nodes = [];
    this.selectedNodeId = null;
    this.energy = Math.min(this.maxEnergy, this.energy + refund);
    this.audio.playNodeRemove();
  }

  upgradeOrScrubCity(cityId: string): boolean {
    if (this.screen !== 'playing') return false;
    const city = this.cities.find((c) => c.id === cityId && c.activeFromCycle <= this.cycle);
    if (!city) return false;

    // If city is below Lv 3 and we have enough energy, upgrade filter + scrub immediately
    if (city.filterLevel < 3 && this.energy >= FILTER_COST) {
      this.energy -= FILTER_COST;
      city.filterLevel += 1;
      city.pm25 = Math.max(0, city.pm25 - 38);
      city.scrubFlash = 1;
      this.upgradedCity = true;
      this.stats.filtersUpgraded += 1;
      this.airQuality = Math.min(100, this.airQuality + 5);
      this.score += 75;
      this.addPulseRing(city.x, city.y, 0.07, '#5be7ff');
      this.addCallout(city.x, city.y - 0.035, `${city.name} FILTER LV.${city.filterLevel}`, '#5be7ff');
      this.audio.playCityFilter();
      return true;
    }

    // Otherwise if city has elevated PM2.5, allow a quick emergency scrub pulse for 10 energy
    if (city.pm25 > 12 && this.energy >= 10) {
      this.energy -= 10;
      city.pm25 = Math.max(0, city.pm25 - 45);
      city.scrubFlash = 1;
      this.airQuality = Math.min(100, this.airQuality + 4);
      this.addPulseRing(city.x, city.y, 0.065, '#5be7ff');
      this.addCallout(city.x, city.y - 0.035, `${city.name} SCRUBBED`, '#7cf5ff');
      this.audio.playCityFilter();
      return true;
    }

    if (city.filterLevel >= 3) {
      this.addCallout(city.x, city.y - 0.035, 'MAX FILTER LV.3', '#94a3b8');
    } else {
      this.addCallout(city.x, city.y - 0.035, 'NEED 20 ENERGY', '#f87171');
    }
    return false;
  }

  tryDisperseAshAt(x: number, y: number): boolean {
    if (this.screen !== 'playing') return false;
    // Check if there are volcanic ash particles near (x, y)
    const radius = 0.085;
    let count = 0;
    for (const p of this.particles) {
      if (!p.active || p.kind !== 'ash') continue;
      if (hypot(p.x - x, p.y - y) <= radius) count++;
    }
    if (count < 2) return false;
    if (this.energy < DISPERSE_COST) {
      this.addCallout(x, y - 0.03, 'NEED 12 ENERGY', '#f87171');
      return false;
    }
    this.energy -= DISPERSE_COST;
    let cleared = 0;
    for (const p of this.particles) {
      if (!p.active || p.kind !== 'ash') continue;
      if (hypot(p.x - x, p.y - y) <= radius * 1.25) {
        p.active = false;
        cleared++;
      }
    }
    this.stats.ashDispersed += cleared;
    this.score += cleared * 12;
    this.airQuality = Math.min(100, this.airQuality + 2.5);
    this.addPulseRing(x, y, 0.095, '#ff7b54');
    this.addCallout(x, y - 0.03, `ASH DISPERSED (-${cleared})`, '#ff9c75');
    this.audio.playAshDisperse();
    return true;
  }

  step(dt: number): void {
    const clamped = Math.min(dt, 0.05);
    if (this.screen === 'playing' && this.paused) return;
    const effectiveDt = this.screen === 'playing' ? clamped * this.speed : clamped;
    this.stepInternal(effectiveDt, false);
  }

  // Deterministic stepping helper for window.game.sim(seconds)
  simSeconds(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds / (1 / 60)));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.stepInternal(dt, false);
    }
  }

  private stepInternal(dt: number, warmup: boolean): void {
    this.elapsed += dt;
    const isPlaying = this.screen === 'playing' && !warmup;
    const cfg = CYCLES[Math.min(this.cycle - 1, CYCLES.length - 1)];

    // Passive energy regeneration during gameplay
    if (isPlaying) {
      this.energy = Math.min(this.maxEnergy, this.energy + dt * 3.1);
      this.cycleTimer += dt;
      if (this.cycleTimer >= cfg.duration) {
        if (this.cycle < CYCLES.length) {
          this.cycle += 1;
          this.cycleTimer = 0;
          this.energy = Math.min(this.maxEnergy, this.energy + 20);
          const nextCfg = CYCLES[this.cycle - 1];
          this.addCallout(0.5, 0.22, `CYCLE ${this.cycle}: ${nextCfg.title}`, '#ffd36b');
          this.audio.playCycleComplete();
        } else {
          // Completed all 4 cycles with biosphere & air quality intact -> Victory!
          this.equilibrium = 100;
          this.triggerVictory('All 4 global aerosol cycles stabilized!');
          return;
        }
      }
    }

    // 1. Emit dust from active dust engines
    for (const src of this.sources) {
      if (src.activeFromCycle > this.cycle) continue;
      src.pulse = (src.pulse + dt * 1.4) % 1;
      src.emitTimer += dt * cfg.dustRate;
      const emitInterval = src.id === 'sahara' ? 0.12 : 0.17;
      while (src.emitTimer >= emitInterval) {
        src.emitTimer -= emitInterval;
        const r = Math.random();
        let kind: ParticleKind = 'phosphorus';
        if (src.id === 'sahara') {
          kind = r < 0.48 ? 'phosphorus' : r < 0.80 ? 'iron' : 'mineral';
        } else {
          kind = r < 0.52 ? 'iron' : 'mineral';
        }
        const spread = (Math.random() - 0.5) * 0.55;
        const dist = Math.random() * src.radius * 0.7;
        const a = Math.random() * Math.PI * 2;
        this.spawnParticle(
          kind,
          src.x + Math.cos(a) * dist,
          src.y + Math.sin(a) * dist,
          Math.cos(src.baseAngle + spread) * 0.055,
          Math.sin(src.baseAngle + spread) * 0.055,
          12 + Math.random() * 5,
        );
      }
    }

    // 2. Cosmic Micrometeorite Stardust events
    if (isPlaying) {
      this.stardustTimer -= dt;
      if (this.stardustTimer <= 0) {
        this.stardustTimer = cfg.stardustInterval * (0.85 + Math.random() * 0.3);
        this.spawnStardustMeteor();
      }
    }

    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > 16) m.trail.shift();

      // Sprinkle high-altitude stardust particles along path
      if (Math.random() < dt * 18) {
        this.spawnParticle('stardust', m.x, m.y, m.vx * 0.12, m.vy * 0.12, 11);
      }
      if (m.life >= m.maxLife) {
        this.meteors.splice(i, 1);
      }
    }

    // 3. Volcanic Ash Plumes (Cycle 2+)
    if (isPlaying && this.cycle >= 2) {
      const activeVolcanoes = this.volcanoes.filter((v) => v.activeFromCycle <= this.cycle);
      const anyActive = activeVolcanoes.some((v) => v.state !== 'dormant');
      if (!anyActive) {
        this.volcanoGlobalTimer -= dt;
        if (this.volcanoGlobalTimer <= 0 && activeVolcanoes.length > 0) {
          const v = activeVolcanoes[Math.floor(Math.random() * activeVolcanoes.length)];
          v.state = 'warning';
          v.timer = 3.2;
          this.volcanoGlobalTimer = cfg.volcanoInterval;
          this.addPulseRing(v.x, v.y, 0.075, '#ff595e');
          this.addCallout(v.x, v.y - 0.035, `SEISMIC ALERT: ${v.name}`, '#ff6b6b');
        }
      }

      for (const v of activeVolcanoes) {
        if (v.state === 'warning') {
          v.timer -= dt;
          if (v.timer <= 0) {
            v.state = 'erupting';
            v.timer = v.eruptDuration;
            this.addPulseRing(v.x, v.y, 0.11, '#ff4d4f');
            this.addCallout(v.x, v.y - 0.035, `ERUPTION: ${v.name}!`, '#ff595e');
            this.audio.playVolcanoErupt();
          }
        } else if (v.state === 'erupting') {
          v.timer -= dt;
          if (Math.random() < dt * 11) {
            const spread = (Math.random() - 0.5) * 0.7;
            this.spawnParticle(
              'ash',
              v.x + (Math.random() - 0.5) * 0.014,
              v.y + (Math.random() - 0.5) * 0.014,
              Math.cos(v.ashAngle + spread) * 0.048,
              Math.sin(v.ashAngle + spread) * 0.048,
              11 + Math.random() * 4,
            );
          }
          if (v.timer <= 0) {
            v.state = 'dormant';
          }
        }
      }
    }

    // 4. Update particles & interactions
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife || p.x < -0.02 || p.x > 1.02 || p.y < 0.02 || p.y > 0.98) {
        p.active = false;
        continue;
      }

      const wind = this.sampleWind(p.x, p.y);
      const drag = p.kind === 'ash' ? 2.2 : 3.2;
      p.vx += (wind.x - p.vx) * Math.min(1, dt * drag);
      p.vy += (wind.y - p.vy) * Math.min(1, dt * drag);

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.trail.length === 0 || hypot(p.x - p.trail[p.trail.length - 1].x, p.y - p.trail[p.trail.length - 1].y) > 0.0055) {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 7) p.trail.shift();
      }

      // Ecosystem zone absorption
      if (p.kind !== 'ash') {
        let consumed = false;
        for (const eco of this.ecosystems) {
          if (eco.activeFromCycle > this.cycle) continue;
          if (hypot(p.x - eco.x, p.y - eco.y) <= eco.radius) {
            const isMatch =
              p.kind === 'stardust' ||
              (eco.kind === 'forest' && p.kind === 'phosphorus') ||
              (eco.kind === 'ocean' && p.kind === 'iron') ||
              (eco.kind === 'cloud' && p.kind === 'mineral');

            if (isMatch) {
              consumed = true;
              const boost = p.kind === 'stardust' ? 9.5 : 3.2;
              eco.level = Math.min(100, eco.level + boost);
              eco.pulse = 1;

              if (isPlaying) {
                if (p.kind === 'stardust') {
                  this.stats.stardustCaptured += 1;
                  this.energy = Math.min(this.maxEnergy, this.energy + 6);
                  this.score += 65;
                  this.equilibrium = Math.min(100, this.equilibrium + 1.5);
                } else {
                  this.score += 18;
                  this.energy = Math.min(this.maxEnergy, this.energy + 1.15);
                  this.equilibrium = Math.min(100, this.equilibrium + 0.42);
                }
                this.biosphere = Math.min(100, this.biosphere + (p.kind === 'stardust' ? 1.8 : 0.48));

                if (eco.kind === 'forest') {
                  this.stats.amazonDeliveries += 1;
                  if (this.stats.amazonDeliveries % 6 === 1 || p.kind === 'stardust') {
                    this.addPulseRing(eco.x, eco.y, eco.radius * 1.35, '#4ade80');
                    this.addCallout(eco.x, eco.y - 0.04, '+PHOSPHORUS FERTILITY', '#6ee7b7');
                    this.audio.playAmazonFertilize();
                  }
                } else if (eco.kind === 'ocean') {
                  eco.bloomCount += 1;
                  if (eco.bloomCount % 4 === 1 || p.kind === 'stardust') {
                    this.stats.algalBlooms += 1;
                    this.algalBlooms.push({
                      x: eco.x + (Math.random() - 0.5) * eco.radius * 0.9,
                      y: eco.y + (Math.random() - 0.5) * eco.radius * 0.9,
                      radius: 0.012,
                      maxRadius: 0.055 + Math.random() * 0.024,
                      life: 0,
                      maxLife: 4.5,
                      seed: Math.random() * 100,
                    });
                    this.addCallout(eco.x, eco.y - 0.04, 'ALGAL BLOOM!', '#2dd4bf');
                    this.audio.playAlgalBloom();
                  }
                } else if (eco.kind === 'cloud') {
                  eco.bloomCount += 1;
                  if (eco.bloomCount % 4 === 1 || p.kind === 'stardust') {
                    this.stats.cloudsSeeded += 1;
                    this.rainclouds.push({
                      x: eco.x + (Math.random() - 0.5) * 0.04,
                      y: eco.y + (Math.random() - 0.5) * 0.03,
                      vx: -0.015 + Math.random() * 0.01,
                      vy: 0.004,
                      radius: 0.036,
                      life: 0,
                      maxLife: 7.5,
                    });
                    this.addCallout(eco.x, eco.y - 0.04, 'RAINCLOUD SEEDED', '#93c5fd');
                    this.audio.playRainSeed();
                  }
                }
              } else if (eco.kind === 'ocean' && Math.random() < 0.08 && this.algalBlooms.length < 4) {
                // Gentle live algal bloom on title screen
                this.algalBlooms.push({
                  x: eco.x + (Math.random() - 0.5) * eco.radius * 0.7,
                  y: eco.y + (Math.random() - 0.5) * eco.radius * 0.7,
                  radius: 0.01,
                  maxRadius: 0.05,
                  life: 0,
                  maxLife: 4.2,
                  seed: Math.random() * 100,
                });
              }
              break;
            }
          }
        }
        if (consumed) {
          p.active = false;
          continue;
        }
      }

      // Urban Center PM2.5 collisions
      for (const city of this.cities) {
        if (city.activeFromCycle > this.cycle) continue;
        if (hypot(p.x - city.x, p.y - city.y) <= city.radius) {
          const filterMitigation = city.filterLevel === 1 ? 0.8 : city.filterLevel === 2 ? 0.45 : 0.22;
          const baseImpact = p.kind === 'ash' ? 11.5 : p.kind === 'stardust' ? 0 : 4.2;
          if (baseImpact > 0 && isPlaying) {
            city.pm25 = Math.min(100, city.pm25 + baseImpact * filterMitigation);
            if (city.pm25 > 65 && city.alertCooldown <= 0) {
              city.alertCooldown = 4.0;
              this.addCallout(city.x, city.y - 0.035, `${city.name} PM2.5 HIGH!`, '#fb7185');
              this.audio.playCityAlert();
            }
          }
          p.active = false;
          break;
        }
      }
    }

    // Volcanic ash clashing with nearby golden dust particles
    if (isPlaying && this.cycle >= 2) {
      for (let i = 0; i < this.particles.length; i++) {
        const a = this.particles[i];
        if (!a.active || a.kind !== 'ash') continue;
        for (let j = 0; j < this.particles.length; j++) {
          const b = this.particles[j];
          if (!b.active || b.kind === 'ash' || b.kind === 'stardust') continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (dx * dx + dy * dy < 0.00028) {
            b.active = false;
            a.life += 1.2;
            break;
          }
        }
      }
    }

    // 5. Update ecosystems, cities, nodes, blooms, rainclouds, callouts
    let ecoDecayTotal = 0;
    for (const eco of this.ecosystems) {
      if (eco.activeFromCycle > this.cycle) continue;
      eco.pulse = Math.max(0, eco.pulse - dt * 1.8);
      if (isPlaying) {
        eco.level = Math.max(0, eco.level - dt * 1.45);
        if (eco.level < 30) {
          ecoDecayTotal += dt * 0.9;
        }
      }
    }

    let pollutedCities = 0;
    for (const city of this.cities) {
      if (city.activeFromCycle > this.cycle) continue;
      city.scrubFlash = Math.max(0, city.scrubFlash - dt * 2.2);
      city.alertCooldown = Math.max(0, city.alertCooldown - dt);
      const naturalClean = 2.4 + city.filterLevel * 2.4;
      city.pm25 = Math.max(0, city.pm25 - dt * naturalClean);
      if (city.pm25 > 55) pollutedCities += 1;
    }

    // Rainclouds hydrate & gently wash nearby cities
    for (let i = this.rainclouds.length - 1; i >= 0; i--) {
      const c = this.rainclouds[i];
      c.life += dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      for (const city of this.cities) {
        if (hypot(c.x - city.x, c.y - city.y) < 0.14) {
          city.pm25 = Math.max(0, city.pm25 - dt * 5);
        }
      }
      if (c.life >= c.maxLife) this.rainclouds.splice(i, 1);
    }

    for (let i = this.algalBlooms.length - 1; i >= 0; i--) {
      const b = this.algalBlooms[i];
      b.life += dt;
      const t = b.life / b.maxLife;
      b.radius = b.maxRadius * Math.sin(Math.min(1, t * 1.5) * Math.PI * 0.5);
      if (b.life >= b.maxLife) this.algalBlooms.splice(i, 1);
    }

    for (const n of this.nodes) {
      n.pulse = Math.max(0, n.pulse - dt * 2.2);
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life += dt;
      c.y -= dt * 0.018;
      if (c.life >= c.maxLife) this.callouts.splice(i, 1);
    }

    for (let i = this.pulseRings.length - 1; i >= 0; i--) {
      const r = this.pulseRings[i];
      r.life += dt;
      r.radius = r.maxRadius * (r.life / r.maxLife);
      if (r.life >= r.maxLife) this.pulseRings.splice(i, 1);
    }

    // 6. Planetary health & win/loss checks
    if (isPlaying) {
      if (ecoDecayTotal > 0) {
        this.biosphere = Math.max(0, this.biosphere - ecoDecayTotal);
      } else {
        this.biosphere = Math.max(0, this.biosphere - dt * 0.25);
      }

      if (pollutedCities > 0) {
        this.airQuality = Math.max(0, this.airQuality - dt * pollutedCities * 2.4);
      } else {
        this.airQuality = Math.min(100, this.airQuality + dt * 0.9);
      }

      if (this.equilibrium >= 100) {
        this.triggerVictory('Planetary Equilibrium achieved! Global dust engines are thriving.');
      } else if (this.biosphere <= 0) {
        this.triggerGameOver('Biosphere Health collapsed — Amazon & oceans were starved of mineral nutrients.');
      } else if (this.airQuality <= 0) {
        this.triggerGameOver('Urban Air Quality collapsed — unchecked PM2.5 & volcanic ash overwhelmed cities.');
      }
    }
  }

  private spawnParticle(
    kind: ParticleKind,
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number,
  ): void {
    for (const p of this.particles) {
      if (!p.active) {
        p.active = true;
        p.kind = kind;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.life = 0;
        p.maxLife = maxLife;
        p.size = kind === 'ash' ? 3.2 : kind === 'stardust' ? 2.8 : 2.2;
        p.trail.length = 0;
        p.trail.push({ x, y });
        return;
      }
    }
  }

  private spawnStardustMeteor(): void {
    const startX = 0.15 + Math.random() * 0.7;
    const startY = 0.06;
    const vx = (Math.random() - 0.5) * 0.16;
    const vy = 0.17 + Math.random() * 0.08;
    this.meteors.push({
      x: startX,
      y: startY,
      vx,
      vy,
      life: 0,
      maxLife: 2.3,
      trail: [{ x: startX, y: startY }],
    });
    this.addCallout(startX, startY + 0.04, 'COSMIC STARDUST SHOWER', '#e879f9');
    this.audio.playStardust();
  }

  private addCallout(x: number, y: number, text: string, color: string): void {
    const duplicate = this.callouts.find(
      (c) => c.text === text && c.life < 1.2 && hypot(c.x - x, c.y - y) < 0.12,
    );
    if (duplicate) return;
    if (this.callouts.length > 8) this.callouts.shift();
    this.callouts.push({ x, y, text, color, life: 0, maxLife: 2.0 });
  }

  private addPulseRing(x: number, y: number, maxRadius: number, color: string): void {
    this.pulseRings.push({ x, y, radius: 0.008, maxRadius, color, life: 0, maxLife: 0.85 });
  }

  private triggerVictory(reason: string): void {
    this.screen = 'victory';
    this.endReason = reason;
    this.score += Math.round(this.biosphere * 10 + this.airQuality * 10);
    if (this.score > this.highScore) this.highScore = this.score;
    this.audio.playCycleComplete();
  }

  private triggerGameOver(reason: string): void {
    this.screen = 'gameover';
    this.endReason = reason;
    if (this.score > this.highScore) this.highScore = this.score;
    this.audio.playGameOver();
  }

  getHintText(): string {
    if (!this.placedAnyNode) {
      return 'Drag anywhere on the map to place & aim a Wind Node — guide golden dust to the Amazon & Warm Gyre.';
    }
    if (!this.toggledSatellite) {
      return 'Tip: Toggle Thermal View [T] to spot warm ocean currents for Iron Algal Blooms & albedo cooling.';
    }
    if (this.cycle >= 2 && this.volcanoes.some((v) => v.state === 'erupting')) {
      return 'Volcanic Ash! Steer ash out to open sea or tap the ash cloud to trigger Ion Dispersal.';
    }
    if (!this.upgradedCity && this.cities.some((c) => c.pm25 > 35)) {
      return 'City PM2.5 rising! Tap a city marker to upgrade its Air-Quality Filter or deflect dust away.';
    }
    const cfg = CYCLES[Math.min(this.cycle - 1, CYCLES.length - 1)];
    return cfg.subtitle;
  }

  getHudSnapshot(): HudSnapshot {
    const cfg = CYCLES[Math.min(this.cycle - 1, CYCLES.length - 1)];
    return {
      screen: this.screen,
      score: Math.round(this.score),
      highScore: Math.round(this.highScore),
      equilibrium: Math.round(this.equilibrium),
      biosphere: Math.round(this.biosphere),
      airQuality: Math.round(this.airQuality),
      energy: Math.floor(this.energy),
      maxEnergy: this.maxEnergy,
      cycle: this.cycle,
      maxCycles: CYCLES.length,
      cycleTitle: cfg.title,
      cycleProgress: clamp(this.cycleTimer / cfg.duration, 0, 1),
      nodeCount: this.nodes.length,
      maxNodes: MAX_NODES,
      satelliteView: this.satelliteView,
      paused: this.paused,
      speed: this.speed,
      muted: this.audio.isMuted(),
      hintText: this.getHintText(),
      endReason: this.endReason,
      stats: { ...this.stats },
      selectedNodeId: this.selectedNodeId,
    };
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hypot(dx: number, dy: number): number {
  return Math.sqrt(dx * dx + dy * dy);
}
