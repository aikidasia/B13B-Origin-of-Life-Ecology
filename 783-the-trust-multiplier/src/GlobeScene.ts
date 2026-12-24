import Phaser from 'phaser';
import type { PillarType, RegionState, RoundSummary, SimulationSnapshot } from './types';
import { getTrustTier } from './simulation';

interface RegionVisual {
  id: string;
  container: Phaser.GameObjects.Container;
  halo: Phaser.GameObjects.Arc;
  selectRing: Phaser.GameObjects.Arc;
  sprite: Phaser.GameObjects.Sprite;
  labelBg: Phaser.GameObjects.Rectangle;
  nameText: Phaser.GameObjects.Text;
  trustText: Phaser.GameObjects.Text;
  pipsGraphics: Phaser.GameObjects.Graphics;
  baseX: number;
  baseY: number;
  phase: number;
}

interface ArcPacket {
  fromId: string;
  toId: string;
  t: number;
  speed: number;
  color: number;
  size: number;
  reverse: boolean;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  shape: 'circle' | 'diamond';
}

interface OrbitMonument {
  id: string;
  sprite: Phaser.GameObjects.Sprite;
  orbitRadiusFactor: number;
  angle: number;
  speed: number;
  unlocked: boolean;
}

export class GlobeScene extends Phaser.Scene {
  private backdrop!: Phaser.GameObjects.Image;
  private globeSprite!: Phaser.GameObjects.Image;
  private orbitGraphics!: Phaser.GameObjects.Graphics;
  private arcGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private starGraphics!: Phaser.GameObjects.Graphics;

  private regionVisuals = new Map<string, RegionVisual>();
  private monuments: OrbitMonument[] = [];
  private packets: ArcPacket[] = [];
  private particles: FloatingParticle[] = [];
  private stars: Array<{ x: number; y: number; r: number; phase: number; color: number }> = [];

  private globeCenterX = 640;
  private globeCenterY = 360;
  private globeRadius = 185;
  private elapsed = 0;

  private snapshot: SimulationSnapshot | null = null;
  private onSelectRegionCallback?: (regionId: string) => void;
  private onReadyCallback?: () => void;
  private boundResizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GlobeScene' });
  }

  public bindCallbacks(
    onSelectRegion: (regionId: string) => void,
    onReady: () => void
  ): void {
    this.onSelectRegionCallback = onSelectRegion;
    this.onReadyCallback = onReady;
  }

  public preload(): void {
    this.load.image('space_backdrop', 'assets/backgrounds/space_backdrop.png');
    this.load.image('globe_core', 'assets/sprites/globe_core.png');
    this.load.spritesheet('region_nodes', 'assets/sprites/region_nodes_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('ascension_milestones', 'assets/sprites/ascension_milestones_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('pillar_icons', 'assets/sprites/pillar_icons_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    this.regionVisuals.clear();
    this.monuments = [];
    this.packets = [];
    this.particles = [];
    this.elapsed = 0;

    // 1. Space backdrop
    this.backdrop = this.add.image(0, 0, 'space_backdrop').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Subtle animated geometric starfield
    this.starGraphics = this.add.graphics().setDepth(1);
    this.stars = [];
    const starColors = [0x38bdf8, 0xfbbf24, 0x34d399, 0xa78bfa, 0xf8fafc];
    for (let i = 0; i < 42; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        color: starColors[i % starColors.length],
      });
    }

    // 3. Orbital treaty table rings
    this.orbitGraphics = this.add.graphics().setDepth(2);

    // 4. Central geometric globe
    this.globeSprite = this.add.image(0, 0, 'globe_core').setOrigin(0.5, 0.5).setDepth(3);

    // 5. Connection arcs & traveling packets
    this.arcGraphics = this.add.graphics().setDepth(4);

    // 6. Floating FX & particle bursts
    this.fxGraphics = this.add.graphics().setDepth(12);

    // 7. Create Orbiting Ascension Monuments (initially hidden)
    const monumentDefs = [
      { id: 'telescope', frame: 0, radiusFactor: 1.56, angle: -0.9, speed: 0.22 },
      { id: 'lunar_hub', frame: 1, radiusFactor: 1.72, angle: 1.1, speed: -0.17 },
      { id: 'interstellar_ark', frame: 2, radiusFactor: 1.88, angle: 2.6, speed: 0.28 },
    ];
    for (const def of monumentDefs) {
      const sprite = this.add
        .sprite(0, 0, 'ascension_milestones', def.frame)
        .setDepth(9)
        .setVisible(false)
        .setScale(0.14);
      this.monuments.push({
        id: def.id,
        sprite,
        orbitRadiusFactor: def.radiusFactor,
        angle: def.angle,
        speed: def.speed,
        unlocked: false,
      });
    }

    // Bind resize listener cleanly and unsubscribe on shutdown
    this.boundResizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResizeHandler);
    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
      }
    });

    if (this.snapshot) {
      this.syncState(this.snapshot);
    }

    this.layoutScene(this.scale.width, this.scale.height);
    this.onReadyCallback?.();
  }

  public syncState(snap: SimulationSnapshot): void {
    this.snapshot = snap;
    if (!this.backdrop) return;

    // Build region visuals on first sync
    if (this.regionVisuals.size === 0) {
      for (const region of snap.regions) {
        this.createRegionVisual(region);
      }
      this.layoutScene(this.scale.width, this.scale.height);
    }

    // Update each region visual
    for (const region of snap.regions) {
      const vis = this.regionVisuals.get(region.id);
      if (!vis) continue;

      const isSelected = region.id === snap.selectedRegionId && snap.screen === 'playing';
      vis.selectRing.setVisible(isSelected);

      const tier = getTrustTier(region.trust);
      const haloColor = region.isPlayer
        ? 0xfbbf24
        : tier === 'disgruntled'
          ? 0xfb7185
          : tier === 'wary'
            ? 0xfbbf24
            : tier === 'cooperative'
              ? 0x22d3ee
              : 0x34d399;
      vis.halo.setStrokeStyle(isSelected ? 4 : 2.5, haloColor, isSelected ? 0.95 : 0.65);

      if (region.isPlayer) {
        vis.trustText.setText(`HOME • ${snap.globalMultiplier.toFixed(2)}×`);
        vis.trustText.setColor('#fbbf24');
      } else {
        vis.trustText.setText(`${region.trust}% Trust`);
        vis.trustText.setColor(
          tier === 'disgruntled'
            ? '#fda4af'
            : tier === 'wary'
              ? '#fde68a'
              : tier === 'cooperative'
                ? '#67e8f9'
                : '#6ee7b7'
        );
      }

      // Draw tiny tier pips (Water / Medicine / Education) cleanly below the label box
      vis.pipsGraphics.clear();
      if (!region.isPlayer) {
        const startX = -25;
        const y = vis.labelBg.y + 19;
        const groups: Array<{ count: number; color: number }> = [
          { count: region.water, color: 0x22d3ee },
          { count: region.medicine, color: 0x34d399 },
          { count: region.education, color: 0xfbbf24 },
        ];
        groups.forEach((g, gi) => {
          const gx = startX + gi * 20;
          for (let i = 0; i < 3; i++) {
            vis.pipsGraphics.fillStyle(i < g.count ? g.color : 0x334155, i < g.count ? 1 : 0.65);
            vis.pipsGraphics.fillCircle(gx + i * 5, y, 2.2);
          }
        });
      }
    }

    // Update monuments
    for (const m of this.monuments) {
      const mData = snap.milestones.find((ms) => ms.id === m.id);
      const unlocked = Boolean(mData?.unlocked);
      if (unlocked && !m.unlocked) {
        m.unlocked = true;
        m.sprite.setVisible(true);
        m.sprite.setScale(0.02);
        this.tweens.add({
          targets: m.sprite,
          scale: Math.max(0.11, this.globeRadius / 1350),
          duration: 650,
          ease: 'Back.easeOut',
        });
        this.spawnBurst(this.globeCenterX, this.globeCenterY, 0xfbbf24, 28, 170);
      } else {
        m.unlocked = unlocked;
        m.sprite.setVisible(unlocked);
      }
    }

    this.rebuildPackets(snap);
  }

  private createRegionVisual(region: RegionState): void {
    const container = this.add.container(0, 0).setDepth(6);

    const halo = this.add.circle(0, 0, 42, region.colorInt, 0.14);
    halo.setStrokeStyle(2.5, region.colorInt, 0.7);

    const selectRing = this.add.circle(0, 0, 50, 0x22d3ee, 0.08);
    selectRing.setStrokeStyle(3, 0x22d3ee, 0.95);
    selectRing.setVisible(false);

    const sprite = this.add.sprite(0, 0, 'region_nodes', region.spriteFrame);
    sprite.setScale(0.15);

    // Subtle distinct tint for Borealis & Helios so all 6 nodes read uniquely
    if (region.id === 'borealis') {
      sprite.setTint(0x93c5fd);
    } else if (region.id === 'helios') {
      sprite.setTint(0xd8b4fe);
    }

    const labelBg = this.add.rectangle(0, 38, 92, 30, 0x070d24, 0.84);
    labelBg.setStrokeStyle(1, region.colorInt, 0.55);

    const nameText = this.add
      .text(0, 31, region.isPlayer ? 'SOLARA' : region.name.toUpperCase(), {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5, 0.5);

    const trustText = this.add
      .text(0, 43, region.isPlayer ? 'HOME' : `${region.trust}% Trust`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0.5, 0.5);

    const pipsGraphics = this.add.graphics();

    container.add([selectRing, halo, sprite, labelBg, nameText, trustText, pipsGraphics]);

    if (!region.isPlayer) {
      sprite.setInteractive({ useHandCursor: true });
      sprite.on('pointerdown', () => {
        this.onSelectRegionCallback?.(region.id);
        this.tweens.add({
          targets: sprite,
          scale: sprite.scale * 1.14,
          duration: 90,
          yoyo: true,
          ease: 'Sine.easeOut',
        });
      });
    }

    this.regionVisuals.set(region.id, {
      id: region.id,
      container,
      halo,
      selectRing,
      sprite,
      labelBg,
      nameText,
      trustText,
      pipsGraphics,
      baseX: 0,
      baseY: 0,
      phase: (region.angleDeg * Math.PI) / 180,
    });
  }

  private rebuildPackets(snap: SimulationSnapshot): void {
    this.packets = [];
    const neighbors = snap.regions.filter((r) => !r.isPlayer);

    for (const r of neighbors) {
      const tier = getTrustTier(r.trust);
      const count = tier === 'allied' ? 4 : tier === 'cooperative' ? 3 : tier === 'wary' ? 1 : 1;
      const color =
        tier === 'disgruntled'
          ? 0xfb7185
          : tier === 'wary'
            ? 0xfbbf24
            : tier === 'cooperative'
              ? 0x22d3ee
              : 0x34d399;

      for (let i = 0; i < count; i++) {
        this.packets.push({
          fromId: 'solara',
          toId: r.id,
          t: i / count,
          speed: 0.24 + (r.trust / 100) * 0.36 + (snap.globalMultiplier - 1) * 0.04,
          color,
          size: tier === 'allied' ? 4.2 : 3.2,
          reverse: tier === 'disgruntled',
        });
      }
    }

    // Cross-neighbor trade packets when multiple neighbors are cooperative/allied!
    const coopNeighbors = neighbors.filter((r) => r.trust >= 60);
    for (let i = 0; i < coopNeighbors.length; i++) {
      const a = coopNeighbors[i];
      const b = coopNeighbors[(i + 1) % coopNeighbors.length];
      if (a.id !== b.id) {
        this.packets.push({
          fromId: a.id,
          toId: b.id,
          t: Math.random(),
          speed: 0.28 + (snap.globalMultiplier - 1) * 0.05,
          color: 0xfbbf24,
          size: 3.4,
          reverse: false,
        });
      }
    }
  }

  public triggerInvestFx(regionId: string, pillar: PillarType): void {
    const vis = this.regionVisuals.get(regionId);
    if (!vis) return;
    const color = pillar === 'water' ? 0x22d3ee : pillar === 'medicine' ? 0x34d399 : 0xfbbf24;
    this.spawnBurst(vis.container.x, vis.container.y, color, 18, 120);
    this.tweens.add({
      targets: vis.halo,
      scale: 1.35,
      alpha: 1,
      duration: 220,
      yoyo: true,
      ease: 'Cubic.easeOut',
    });
  }

  public triggerHoardFx(): void {
    const vis = this.regionVisuals.get('solara');
    if (!vis) return;
    this.spawnBurst(vis.container.x, vis.container.y, 0xfb7185, 14, 95);
  }

  public triggerRoundCommitFx(summary: RoundSummary): void {
    // Radiate energy from center globe
    this.spawnBurst(this.globeCenterX, this.globeCenterY, 0x22d3ee, 20, 145);

    if (summary.siphonLoss > 0 && this.snapshot) {
      for (const r of this.snapshot.regions) {
        if (r.siphonedThisRound) {
          const vis = this.regionVisuals.get(r.id);
          if (vis) this.spawnBurst(vis.container.x, vis.container.y, 0xfb7185, 22, 130);
        }
      }
    }

    if (summary.disasterPrevented && summary.disasterRegionId) {
      const vis = this.regionVisuals.get(summary.disasterRegionId);
      if (vis) this.spawnBurst(vis.container.x, vis.container.y, 0x34d399, 26, 150);
    }

    if (summary.newlyUnlockedMilestones.length > 0) {
      this.spawnBurst(this.globeCenterX, this.globeCenterY, 0xfbbf24, 36, 210);
    }
  }

  private spawnBurst(x: number, y: number, color: number, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = speed * (0.45 + Math.random() * 0.7);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        size: 3 + Math.random() * 4.5,
        color,
        shape: i % 2 === 0 ? 'circle' : 'diamond',
      });
    }
  }

  private layoutScene(width: number, height: number): void {
    if (!this.backdrop || !this.globeSprite) return;

    // Cover space backdrop
    const bgScale = Math.max(width / 2048, height / 1024) * 1.04;
    this.backdrop.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Compute safe framing center for the globe so side HUD panels don't cover it
    const isPortrait = height > width * 1.05;
    const isShortMobile = height <= 460;

    if (isPortrait) {
      this.globeCenterX = width * 0.5;
      this.globeCenterY = height * 0.34;
      this.globeRadius = Math.min(width * 0.34, height * 0.21);
    } else if (isShortMobile) {
      this.globeCenterX = width * 0.48;
      this.globeCenterY = height * 0.54;
      this.globeRadius = Math.min(width * 0.16, height * 0.33);
    } else {
      // Desktop / wide editor pane: center horizontally slightly left of center because right panel is slightly wider
      const leftMargin = Math.min(280, width * 0.28);
      const rightMargin = Math.min(312, width * 0.32);
      const freeWidth = Math.max(240, width - leftMargin - rightMargin);
      this.globeCenterX = leftMargin + freeWidth * 0.5;
      this.globeCenterY = height * 0.52;
      this.globeRadius = Math.min(freeWidth * 0.36, height * 0.31, 215);
    }

    const globeScale = (this.globeRadius * 1.56) / 512;
    this.globeSprite.setPosition(this.globeCenterX, this.globeCenterY).setScale(globeScale);

    const nodeScale = Math.max(0.085, Math.min(0.155, this.globeRadius / 1280));
    const ringRadius = this.globeRadius * 1.04;

    if (this.snapshot) {
      for (const region of this.snapshot.regions) {
        const vis = this.regionVisuals.get(region.id);
        if (!vis) continue;
        const rad = (region.angleDeg * Math.PI) / 180;
        vis.baseX = this.globeCenterX + Math.cos(rad) * ringRadius;
        vis.baseY = this.globeCenterY + Math.sin(rad) * ringRadius;
        vis.container.setPosition(vis.baseX, vis.baseY);
        vis.sprite.setScale(nodeScale);

        const haloR = Math.max(24, this.globeRadius * 0.22);
        vis.halo.setRadius(haloR);
        vis.selectRing.setRadius(haloR + 7);
        const labelY = haloR + 12;
        vis.labelBg.setPosition(0, labelY);
        vis.nameText.setPosition(0, labelY - 6);
        vis.trustText.setPosition(0, labelY + 6);
      }
    }

    const monumentScale = Math.max(0.095, Math.min(0.15, this.globeRadius / 1300));
    for (const m of this.monuments) {
      m.sprite.setScale(monumentScale);
    }
  }

  public stepSimulationVisuals(dtSeconds: number): void {
    this.elapsed += dtSeconds;

    if (this.globeSprite) {
      this.globeSprite.rotation += dtSeconds * 0.045;
    }

    // 1. Twinkling geometric stars
    this.starGraphics.clear();
    const w = this.scale.width;
    const h = this.scale.height;
    for (const st of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.elapsed * 1.8 + st.phase));
      this.starGraphics.fillStyle(st.color, alpha);
      this.starGraphics.fillCircle(st.x * w, st.y * h, st.r);
    }

    // 2. Orbital treaty rings
    this.orbitGraphics.clear();
    this.orbitGraphics.lineStyle(1.5, 0x38bdf8, 0.22);
    this.orbitGraphics.strokeCircle(this.globeCenterX, this.globeCenterY, this.globeRadius * 1.04);
    this.orbitGraphics.lineStyle(1, 0xa78bfa, 0.16);
    this.orbitGraphics.strokeCircle(this.globeCenterX, this.globeCenterY, this.globeRadius * 1.38);

    // Gentle bobbing on region nodes
    for (const vis of this.regionVisuals.values()) {
      const bobY = Math.sin(this.elapsed * 1.8 + vis.phase) * 3.5;
      vis.container.setPosition(vis.baseX, vis.baseY + bobY);
      if (vis.selectRing.visible) {
        const pulse = 1 + Math.sin(this.elapsed * 5.2) * 0.06;
        vis.selectRing.setScale(pulse);
      }
    }

    // 3. Glowing connection arcs & traveling packets
    this.arcGraphics.clear();
    if (this.snapshot) {
      const solara = this.regionVisuals.get('solara');
      if (solara) {
        for (const region of this.snapshot.regions) {
          if (region.isPlayer) continue;
          const target = this.regionVisuals.get(region.id);
          if (!target) continue;

          const tier = getTrustTier(region.trust);
          const arcColor =
            tier === 'disgruntled'
              ? 0xfb7185
              : tier === 'wary'
                ? 0xfbbf24
                : tier === 'cooperative'
                  ? 0x22d3ee
                  : 0x34d399;
          const arcAlpha = tier === 'allied' ? 0.65 : tier === 'cooperative' ? 0.48 : 0.26;
          const arcWidth = tier === 'allied' ? 3 : tier === 'cooperative' ? 2.2 : 1.5;

          this.drawQuadArc(
            solara.container.x,
            solara.container.y,
            this.globeCenterX,
            this.globeCenterY,
            target.container.x,
            target.container.y,
            arcColor,
            arcAlpha,
            arcWidth
          );
        }
      }

      // Draw & advance packets
      for (const p of this.packets) {
        p.t = (p.t + dtSeconds * p.speed) % 1;
        const fromVis = this.regionVisuals.get(p.fromId);
        const toVis = this.regionVisuals.get(p.toId);
        if (!fromVis || !toVis) continue;

        const t = p.reverse ? 1 - p.t : p.t;
        const pos = this.sampleQuadArc(
          fromVis.container.x,
          fromVis.container.y,
          this.globeCenterX,
          this.globeCenterY,
          toVis.container.x,
          toVis.container.y,
          t
        );

        this.arcGraphics.fillStyle(p.color, 0.32);
        this.arcGraphics.fillCircle(pos.x, pos.y, p.size * 2.1);
        this.arcGraphics.fillStyle(0xffffff, 0.95);
        this.arcGraphics.fillCircle(pos.x, pos.y, p.size * 0.85);
      }
    }

    // 4. Orbiting Ascension Monuments
    for (const m of this.monuments) {
      if (!m.unlocked) continue;
      m.angle += dtSeconds * m.speed;
      const r = this.globeRadius * m.orbitRadiusFactor;
      const mx = this.globeCenterX + Math.cos(m.angle) * r;
      const my = this.globeCenterY + Math.sin(m.angle) * r * 0.72;
      m.sprite.setPosition(mx, my);
      m.sprite.rotation = Math.sin(this.elapsed * 1.5 + m.angle) * 0.12;
    }

    // 5. Particle bursts
    this.fxGraphics.clear();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dtSeconds;
      if (pt.life >= pt.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dtSeconds;
      pt.y += pt.vy * dtSeconds;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      const alpha = 1 - pt.life / pt.maxLife;
      const sz = pt.size * (0.5 + 0.5 * alpha);
      this.fxGraphics.fillStyle(pt.color, alpha);
      if (pt.shape === 'circle') {
        this.fxGraphics.fillCircle(pt.x, pt.y, sz);
      } else {
        this.fxGraphics.beginPath();
        this.fxGraphics.moveTo(pt.x, pt.y - sz);
        this.fxGraphics.lineTo(pt.x + sz, pt.y);
        this.fxGraphics.lineTo(pt.x, pt.y + sz);
        this.fxGraphics.lineTo(pt.x - sz, pt.y);
        this.fxGraphics.closePath();
        this.fxGraphics.fillPath();
      }
    }
  }

  private sampleQuadArc(
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    t: number
  ): { x: number; y: number } {
    const inv = 1 - t;
    return {
      x: inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
      y: inv * inv * y0 + 2 * inv * t * cy + t * t * y1,
    };
  }

  private drawQuadArc(
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    color: number,
    alpha: number,
    width: number
  ): void {
    this.arcGraphics.lineStyle(width, color, alpha);
    this.arcGraphics.beginPath();
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const p = this.sampleQuadArc(x0, y0, cx, cy, x1, y1, i / steps);
      if (i === 0) {
        this.arcGraphics.moveTo(p.x, p.y);
      } else {
        this.arcGraphics.lineTo(p.x, p.y);
      }
    }
    this.arcGraphics.strokePath();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulationVisuals(dt);
  }
}
