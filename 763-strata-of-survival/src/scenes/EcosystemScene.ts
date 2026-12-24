import Phaser from 'phaser';
import { BIOMES, GUILDS } from '../data/eras';
import { SimulationEngine } from '../systems/SimulationEngine';
import { BiomeId } from '../types';

interface HazardParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export class EcosystemScene extends Phaser.Scene {
  private sim!: SimulationEngine;

  private backdrop!: Phaser.GameObjects.Image;
  private strataGfx!: Phaser.GameObjects.Graphics;
  private biomeGfx!: Phaser.GameObjects.Graphics;
  private foodwebGfx!: Phaser.GameObjects.Graphics;
  private corridorGfx!: Phaser.GameObjects.Graphics;
  private hazardGfx!: Phaser.GameObjects.Graphics;

  private biomeLabels = new Map<BiomeId, Phaser.GameObjects.Text>();
  private biomeSubLabels = new Map<BiomeId, Phaser.GameObjects.Text>();
  private speciesSprites = new Map<number, Phaser.GameObjects.Image>();
  private speciesBadges = new Map<number, Phaser.GameObjects.Text>();

  // Drag-to-draw Migration Corridor state
  private isDragging = false;
  private dragStartBiome: BiomeId | null = null;
  private dragPoints: { x: number; y: number }[] = [];

  // Playable map viewport bounds (kept clear of top HUD bar and bottom dock)
  private mapX = 0;
  private mapY = 0;
  private mapW = 1280;
  private mapH = 720;

  private hazardParticles: HazardParticle[] = [];

  constructor() {
    super({ key: 'EcosystemScene' });
  }

  public attachSimulation(sim: SimulationEngine): void {
    this.sim = sim;
  }

  public preload(): void {
    this.load.image('strata_backdrop', 'assets/backgrounds/strata_backdrop.png');
    this.load.image('apex_giant', 'assets/sprites/apex_giant.png');
    this.load.image('herbivore_spec', 'assets/sprites/herbivore_spec.png');
    this.load.image('generalist', 'assets/sprites/generalist.png');
    this.load.image('marine_fauna', 'assets/sprites/marine_fauna.png');
    this.load.image('flora_producer', 'assets/sprites/flora_producer.png');
  }

  public create(): void {
    // Reset per-scene collections safely on restart
    this.speciesSprites.clear();
    this.speciesBadges.clear();
    this.biomeLabels.clear();
    this.biomeSubLabels.clear();
    this.isDragging = false;
    this.dragStartBiome = null;
    this.dragPoints = [];

    // Full-bleed geological strata backdrop
    this.backdrop = this.add.image(0, 0, 'strata_backdrop').setOrigin(0.5, 0.5).setAlpha(0.72);

    this.strataGfx = this.add.graphics().setDepth(1);
    this.biomeGfx = this.add.graphics().setDepth(2);
    this.foodwebGfx = this.add.graphics().setDepth(3);
    this.corridorGfx = this.add.graphics().setDepth(4);
    this.hazardGfx = this.add.graphics().setDepth(12);

    // Biome labels
    for (const b of BIOMES) {
      const label = this.add
        .text(0, 0, b.shortName, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '13px',
          color: '#e6edf3',
          stroke: '#0d1117',
          strokeThickness: 4,
          letterSpacing: 1.5,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(5);

      const sub = this.add
        .text(0, 0, b.isRefuge ? 'SAFE REFUGE' : b.isMarine ? 'MARINE SHELF' : 'TERRESTRIAL', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '10px',
          color: b.isRefuge ? '#22d3ee' : '#94a3b8',
          stroke: '#0d1117',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(5);

      this.biomeLabels.set(b.id, label);
      this.biomeSubLabels.set(b.id, sub);
    }

    // Seed ambient hazard particle pool
    this.hazardParticles = [];
    for (let i = 0; i < 65; i++) {
      this.hazardParticles.push({
        x: Math.random(),
        y: Math.random(),
        vx: -0.06 - Math.random() * 0.08,
        vy: 0.25 + Math.random() * 0.35,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.35 + Math.random() * 0.55,
      });
    }

    // Interactive Migration Corridor drawing
    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (!this.sim || this.sim.screen !== 'playing') return;
      const n = this.screenToMap(ptr.x, ptr.y);
      if (n.y < 0 || n.y > 1 || n.x < 0 || n.x > 1) return;
      const biome = this.sim.findBiomeAt(n.x, n.y);
      if (biome) {
        this.isDragging = true;
        this.dragStartBiome = biome;
        this.dragPoints = [{ x: n.x, y: n.y }];
      }
    });

    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (!this.isDragging) return;
      const n = this.screenToMap(ptr.x, ptr.y);
      const last = this.dragPoints[this.dragPoints.length - 1];
      const dx = n.x - last.x;
      const dy = n.y - last.y;
      if (dx * dx + dy * dy > 0.0004) {
        this.dragPoints.push({
          x: Phaser.Math.Clamp(n.x, 0.02, 0.98),
          y: Phaser.Math.Clamp(n.y, 0.02, 0.98),
        });
      }
    });

    const finishDrag = (ptr: Phaser.Input.Pointer) => {
      if (!this.isDragging || !this.dragStartBiome) return;
      const n = this.screenToMap(ptr.x, ptr.y);
      const endBiome = this.sim.findBiomeAt(n.x, n.y);
      if (endBiome && endBiome !== this.dragStartBiome) {
        const endCenter = this.sim.biomes[endBiome];
        const path = [...this.dragPoints, { x: endCenter.x, y: endCenter.y }];
        this.sim.addMigrationCorridor(this.dragStartBiome, endBiome, path);
      }
      this.isDragging = false;
      this.dragStartBiome = null;
      this.dragPoints = [];
    };

    this.input.on('pointerup', finishDrag);
    this.input.on('pointerupoutside', finishDrag);

    this.handleResize(this.scale.gameSize);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = Math.max(320, gameSize.width);
    const h = Math.max(240, gameSize.height);

    // Cover full viewport with strata backdrop
    this.backdrop.setPosition(w * 0.5, h * 0.5);
    const scaleX = w / this.backdrop.width;
    const scaleY = h / this.backdrop.height;
    this.backdrop.setScale(Math.max(scaleX, scaleY));

    // Reserve clean vertical band between Top HUD + Crisis Strip and Bottom Infographic Dock
    const topSafe = h < 460 ? 78 : 132;
    const bottomSafe = h < 460 ? 114 : 186;
    const sidePad = Math.max(12, w * 0.02);

    this.mapX = sidePad;
    this.mapY = topSafe;
    this.mapW = Math.max(260, w - sidePad * 2);
    this.mapH = Math.max(120, h - topSafe - bottomSafe);
  }

  private mapToScreen(nx: number, ny: number): { x: number; y: number } {
    return {
      x: this.mapX + nx * this.mapW,
      y: this.mapY + ny * this.mapH,
    };
  }

  private screenToMap(sx: number, sy: number): { x: number; y: number } {
    return {
      x: (sx - this.mapX) / this.mapW,
      y: (sy - this.mapY) / this.mapH,
    };
  }

  public update(_time: number, deltaMs: number): void {
    if (!this.sim) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.sim.step(dt);

    this.drawStrataGrid();
    this.drawBiomes();
    this.drawFoodwebLinks();
    this.drawMigrationCorridors();
    this.syncSpeciesSprites();
    this.drawHazards(dt);
  }

  private drawStrataGrid(): void {
    const g = this.strataGfx;
    g.clear();
    const w = this.scale.width;
    const h = this.scale.height;

    // Subtle geological coordinate grid
    g.lineStyle(1, 0x38bdf8, 0.07);
    const cols = 10;
    const rows = 6;
    for (let i = 1; i < cols; i++) {
      const x = (w / cols) * i;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.strokePath();
    }
    for (let j = 1; j < rows; j++) {
      const y = (h / rows) * j;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.strokePath();
    }

    // Glowing strata boundary frame around active map area
    g.lineStyle(1, 0x22d3ee, 0.14);
    g.strokeRoundedRect(this.mapX, this.mapY, this.mapW, this.mapH, 10);
  }

  private drawBiomes(): void {
    const g = this.biomeGfx;
    g.clear();
    const era = this.sim.currentEra;
    const pulse = 0.5 + 0.5 * Math.sin(this.sim.elapsed * 2.8);

    for (const cfg of BIOMES) {
      const b = this.sim.biomes[cfg.id];
      const center = this.mapToScreen(b.x, b.y);
      const rx = b.rx * this.mapW;
      const ry = b.ry * this.mapH;
      const isSafe = cfg.id === era.safeRefuge;

      // Outer bathymetry / continental shelf glow
      const outerPts = this.buildPolygonPoints(center.x, center.y, rx * 1.12, ry * 1.12, cfg.shapeOffsets);
      g.fillStyle(cfg.strokeColor, isSafe ? 0.12 + pulse * 0.06 : 0.07);
      g.fillPoints(outerPts, true);

      // Main landmass / basin fill
      const mainPts = this.buildPolygonPoints(center.x, center.y, rx, ry, cfg.shapeOffsets);
      let fillColor = cfg.color;
      if (b.hazardLevel > 0.35) {
        fillColor = this.sim.env.anoxiaIntensity > 0.4 && cfg.isMarine
          ? 0x251438
          : this.sim.env.glaciationIntensity > 0.4
          ? 0x162b3d
          : 0x3b1822;
      }
      g.fillStyle(fillColor, 0.84);
      g.fillPoints(mainPts, true);

      // Crisp contour border
      const strokeCol = b.hazardLevel > 0.45 ? 0xfb7185 : isSafe ? 0x22d3ee : cfg.strokeColor;
      g.lineStyle(isSafe ? 2.4 : 1.7, strokeCol, isSafe ? 0.85 : 0.62);
      g.strokePoints(mainPts, true);

      // Inner geological strata elevation ring
      const innerPts = this.buildPolygonPoints(center.x, center.y, rx * 0.68, ry * 0.68, cfg.shapeOffsets);
      g.lineStyle(1, strokeCol, 0.25);
      g.strokePoints(innerPts, true);

      // Position biome labels near top rim of each landmass
      const lbl = this.biomeLabels.get(cfg.id);
      const sub = this.biomeSubLabels.get(cfg.id);
      if (lbl && sub) {
        lbl.setPosition(center.x, center.y - ry * 0.78);
        sub.setPosition(center.x, center.y - ry * 0.78 + 14);
        if (isSafe) {
          sub.setText('★ SAFE REFUGE');
          sub.setColor('#22d3ee');
        } else if (b.hazardLevel > 0.45) {
          sub.setText('▲ HAZARD ZONE');
          sub.setColor('#fb7185');
        } else {
          sub.setText(cfg.isMarine ? 'MARINE SHELF' : 'TERRESTRIAL');
          sub.setColor('#94a3b8');
        }
      }
    }
  }

  private buildPolygonPoints(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    offsets: number[]
  ): Phaser.Math.Vector2[] {
    const pts: Phaser.Math.Vector2[] = [];
    const n = offsets.length;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2;
      const r = offsets[i];
      pts.push(new Phaser.Math.Vector2(cx + Math.cos(ang) * rx * r, cy + Math.sin(ang) * ry * r));
    }
    return pts;
  }

  private drawFoodwebLinks(): void {
    const g = this.foodwebGfx;
    g.clear();

    const alive = this.sim.getAliveSpecies();
    const flora = alive.filter((s) => s.guild === 'flora');
    const herbivores = alive.filter((s) => s.guild === 'herbivore_spec');
    const apex = alive.filter((s) => s.guild === 'apex_giant');

    // Subtle trophic filaments: Flora -> Herbivores
    for (const h of herbivores) {
      const nearestFlora = this.findNearest(h, flora);
      if (nearestFlora) {
        const p1 = this.mapToScreen(nearestFlora.x, nearestFlora.y);
        const p2 = this.mapToScreen(h.x, h.y);
        g.lineStyle(1, h.stressed ? 0xfb7185 : 0x34d399, h.stressed ? 0.35 : 0.16);
        g.beginPath();
        g.moveTo(p1.x, p1.y);
        g.lineTo(p2.x, p2.y);
        g.strokePath();
      }
    }

    // Subtle trophic filaments: Herbivores -> Apex Giants
    for (const a of apex) {
      const nearestPrey = this.findNearest(a, herbivores);
      if (nearestPrey) {
        const p1 = this.mapToScreen(nearestPrey.x, nearestPrey.y);
        const p2 = this.mapToScreen(a.x, a.y);
        g.lineStyle(1.1, a.stressed ? 0xf43f5e : 0xfbbf24, a.stressed ? 0.42 : 0.18);
        g.beginPath();
        g.moveTo(p1.x, p1.y);
        g.lineTo(p2.x, p2.y);
        g.strokePath();
      }
    }

    // Adaptive Radiation evolutionary branching lines while spawnAnim < 1
    for (const s of alive) {
      if (s.spawnAnim < 1 && s.parentX !== undefined && s.parentY !== undefined) {
        const p1 = this.mapToScreen(s.parentX, s.parentY);
        const p2 = this.mapToScreen(s.x, s.y);
        const alpha = (1 - s.spawnAnim) * 0.9;
        g.lineStyle(2.4, GUILDS[s.guild].colorNum, alpha);
        g.beginPath();
        g.moveTo(p1.x, p1.y);
        g.lineTo(p2.x, p2.y);
        g.strokePath();
      }
    }
  }

  private findNearest<T extends { x: number; y: number }>(
    src: { x: number; y: number },
    pool: T[]
  ): T | null {
    let best: T | null = null;
    let bestD = Infinity;
    for (const p of pool) {
      const dx = p.x - src.x;
      const dy = p.y - src.y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  private drawMigrationCorridors(): void {
    const g = this.corridorGfx;
    g.clear();

    // Active corridors
    for (const cor of this.sim.corridors) {
      if (cor.points.length < 2) continue;
      const fade = Math.min(1, cor.ttl / 4);
      const pts = cor.points.map((p) => this.mapToScreen(p.x, p.y));

      // Outer bioluminescent halo
      g.lineStyle(8, 0x22d3ee, 0.16 * fade);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();

      // Core glowing cyan path
      g.lineStyle(2.5, 0x67e8f9, 0.85 * fade);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();

      // Animated directional flow pulses along path
      const pulseT = (this.sim.elapsed * 0.55) % 1;
      for (let k = 0; k < 3; k++) {
        const t = (pulseT + k / 3) % 1;
        const pos = this.sampleScreenPath(pts, t);
        g.fillStyle(0xffffff, 0.9 * fade);
        g.fillCircle(pos.x, pos.y, 3.2);
      }
    }

    // Live drag preview corridor
    if (this.isDragging && this.dragPoints.length >= 2) {
      const pts = this.dragPoints.map((p) => this.mapToScreen(p.x, p.y));
      g.lineStyle(6, 0x34d399, 0.25);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();

      g.lineStyle(2.2, 0x34d399, 0.95);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();
    }
  }

  private sampleScreenPath(pts: { x: number; y: number }[], t: number): { x: number; y: number } {
    const scaled = t * (pts.length - 1);
    const idx = Math.min(pts.length - 2, Math.floor(scaled));
    const localT = scaled - idx;
    return {
      x: pts[idx].x + (pts[idx + 1].x - pts[idx].x) * localT,
      y: pts[idx].y + (pts[idx + 1].y - pts[idx].y) * localT,
    };
  }

  private syncSpeciesSprites(): void {
    const aliveIds = new Set<number>();
    const mapScale = Phaser.Math.Clamp(Math.min(this.mapW / 1180, this.mapH / 440), 0.62, 1.15);

    for (const node of this.sim.species) {
      if (!node.alive) continue;
      aliveIds.add(node.id);

      const meta = GUILDS[node.guild];
      let sprite = this.speciesSprites.get(node.id);
      if (!sprite) {
        sprite = this.add.image(0, 0, meta.spriteKey).setDepth(7);
        this.speciesSprites.set(node.id, sprite);
      }

      const pos = this.mapToScreen(node.x, node.y);
      const bob = Math.sin(this.sim.elapsed * 3.1 + node.phaseOffset) * (node.guild === 'flora' ? 1.2 : 2.6);
      sprite.setPosition(pos.x, pos.y + bob);

      // Uniform sprite scale sized to role (Apex giants larger, generalists nimble & compact)
      const basePx =
        node.guild === 'apex_giant'
          ? 52
          : node.guild === 'herbivore_spec'
          ? 44
          : node.guild === 'marine_fauna'
          ? 40
          : node.guild === 'flora'
          ? 38
          : 34;

      const maxDim = Math.max(sprite.width || 256, sprite.height || 256);
      const scale = (basePx / maxDim) * mapScale * (0.35 + 0.65 * node.spawnAnim);
      sprite.setScale(scale);
      sprite.setFlipX(node.vx < -0.002);

      // Health / stress ring drawn beneath sprite
      const ringColor = node.pivotedToRoots
        ? 0x22d3ee
        : node.stressed
        ? 0xf43f5e
        : meta.colorNum;
      this.corridorGfx.lineStyle(1.6, ringColor, node.stressed ? 0.85 : 0.45);
      this.corridorGfx.strokeCircle(pos.x, pos.y + 8 * mapScale, (basePx * 0.34) * mapScale);

      // Subtle tint on severe stress
      if (node.stressed && node.health < 50) {
        sprite.setTint(0xff99aa);
      } else {
        sprite.clearTint();
      }

      // Diet pivot badge ("ROOTS") for adaptable generalists during Acid Rain / Ash Veil
      let badge = this.speciesBadges.get(node.id);
      if (node.pivotedToRoots) {
        if (!badge) {
          badge = this.add
            .text(pos.x, pos.y - 18, 'ROOTS', {
              fontFamily: 'SpaceMono, monospace',
              fontSize: '9px',
              color: '#22d3ee',
              backgroundColor: 'rgba(13,17,23,0.85)',
              padding: { x: 3, y: 1 },
            })
            .setOrigin(0.5, 1)
            .setDepth(9);
          this.speciesBadges.set(node.id, badge);
        }
        badge.setPosition(pos.x, pos.y - 14 * mapScale);
        badge.setVisible(true);
      } else if (badge) {
        badge.setVisible(false);
      }
    }

    // Clean up extinct species sprites & badges
    for (const [id, sprite] of this.speciesSprites.entries()) {
      if (!aliveIds.has(id)) {
        sprite.destroy();
        this.speciesSprites.delete(id);
        const badge = this.speciesBadges.get(id);
        if (badge) {
          badge.destroy();
          this.speciesBadges.delete(id);
        }
      }
    }
  }

  private drawHazards(dt: number): void {
    const g = this.hazardGfx;
    g.clear();
    const w = this.scale.width;
    const h = this.scale.height;
    const env = this.sim.env;

    // 1. Supervolcano / Impact Ash Veil darkening sky
    if (env.ashVeilIntensity > 0.05) {
      g.fillStyle(0x0b0c12, env.ashVeilIntensity * 0.46);
      g.fillRect(0, 0, w, h);
    }

    // 2. Glaciation frost tint
    if (env.glaciationIntensity > 0.05) {
      g.fillStyle(0x38bdf8, env.glaciationIntensity * 0.12);
      g.fillRect(0, 0, w, h);
    }

    // 3. Greenhouse warming crimson-amber haze
    if (env.warmingIntensity > 0.05) {
      g.fillStyle(0xf97316, env.warmingIntensity * 0.13);
      g.fillRect(0, 0, w, h);
    }

    // 4. Falling Acid Rain Squall streaks OR Ash Veil / Glaciation particles
    const showAcid = env.acidRainIntensity > 0.12;
    const showAsh = env.ashVeilIntensity > 0.12;
    const showIce = env.glaciationIntensity > 0.12;

    if (showAcid || showAsh || showIce) {
      for (const p of this.hazardParticles) {
        const speedMult = showAcid ? 2.4 : 0.7;
        p.x = (p.x + p.vx * dt * speedMult + 1) % 1;
        p.y = (p.y + p.vy * dt * speedMult + 1) % 1;
        const sx = p.x * w;
        const sy = p.y * h;

        if (showAcid) {
          g.lineStyle(1.4, 0xa3e635, p.alpha * env.acidRainIntensity * 0.85);
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(sx - 6, sy + 18);
          g.strokePath();
        } else if (showAsh) {
          g.fillStyle(0xe2e8f0, p.alpha * env.ashVeilIntensity * 0.75);
          g.fillCircle(sx, sy, p.size);
        } else if (showIce) {
          g.fillStyle(0x7dd3fc, p.alpha * env.glaciationIntensity * 0.75);
          g.fillCircle(sx, sy, p.size * 0.9);
        }
      }
    }

    // 5. K-Pg Asteroid Impact flash + expanding shockwave ring
    if (env.impactFlash > 0.02) {
      g.fillStyle(0xfdf4ff, env.impactFlash * 0.55);
      g.fillRect(0, 0, w, h);
      const r = (1 - env.impactFlash) * Math.max(w, h) * 0.85;
      g.lineStyle(5, 0xe879f9, env.impactFlash * 0.9);
      g.strokeCircle(this.mapX + this.mapW * 0.45, this.mapY + this.mapH * 0.48, r);
    }

    // 6. Adaptive Radiation emerald-cyan burst wave
    if (this.sim.radiationFlash > 0.02) {
      const r = (1 - this.sim.radiationFlash) * Math.max(w, h) * 0.75;
      g.lineStyle(4, 0x34d399, this.sim.radiationFlash * 0.85);
      g.strokeCircle(w * 0.5, h * 0.5, r);
    }
  }
}
