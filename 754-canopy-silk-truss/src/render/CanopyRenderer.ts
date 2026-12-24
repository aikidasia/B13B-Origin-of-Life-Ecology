import Phaser from 'phaser';
import type { AntChain, SimLeaf, SimNode, TargetSeamState } from '../types';
import type { TrussSim } from '../physics/TrussSim';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../levels';

interface Raindrop {
  x: number;
  y: number;
  speed: number;
  len: number;
}

interface WindRibbon {
  x: number;
  y: number;
  len: number;
  speed: number;
  phase: number;
  alpha: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class CanopyRenderer {
  private bgGfx: Phaser.GameObjects.Graphics;
  private worldGfx: Phaser.GameObjects.Graphics;
  private fxGfx: Phaser.GameObjects.Graphics;
  private raindrops: Raindrop[] = [];
  private windRibbons: WindRibbon[] = [];
  private particles: FloatingParticle[] = [];

  constructor(scene: Phaser.Scene) {
    this.bgGfx = scene.add.graphics().setDepth(5);
    this.worldGfx = scene.add.graphics().setDepth(15);
    this.fxGfx = scene.add.graphics().setDepth(25);

    for (let i = 0; i < 85; i++) {
      this.raindrops.push({
        x: Math.random() * (WORLD_WIDTH + 200) - 100,
        y: Math.random() * WORLD_HEIGHT,
        speed: 520 + Math.random() * 280,
        len: 14 + Math.random() * 14,
      });
    }

    for (let i = 0; i < 14; i++) {
      this.windRibbons.push({
        x: Math.random() * WORLD_WIDTH,
        y: 80 + Math.random() * (WORLD_HEIGHT - 160),
        len: 80 + Math.random() * 110,
        speed: 180 + Math.random() * 140,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.18,
      });
    }
  }

  public spawnBurst(x: number, y: number, color: number, count = 12): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 170;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  }

  public render(
    sim: TrussSim,
    dt: number,
    dragState: {
      active: boolean;
      fromNodeId: string | null;
      pointerX: number;
      pointerY: number;
      snapNodeId: string | null;
      valid: boolean;
      cost: number;
    },
    hoveredChainId: string | null,
  ): void {
    this.bgGfx.clear();
    this.worldGfx.clear();
    this.fxGfx.clear();

    this.drawAtmosphere(sim);
    this.drawBranches(sim);
    this.drawLeaves(sim);
    this.drawTargetSeams(sim);
    this.drawAntChains(sim, hoveredChainId);
    this.drawAnchorNodes(sim, dragState);
    if (dragState.active && dragState.fromNodeId) {
      this.drawDragPreview(sim, dragState);
    }
    this.updateAndDrawWindAndRain(sim, dt);
    this.updateAndDrawParticles(dt);
  }

  private drawAtmosphere(sim: TrussSim): void {
    const t = sim.elapsed;
    // Animated diagonal golden sunbeams (dimmed slightly during monsoon)
    const beamAlpha = sim.monsoonActive ? 0.045 : 0.12;
    this.bgGfx.fillStyle(0xfff3b0, beamAlpha);
    for (let i = 0; i < 4; i++) {
      const shift = Math.sin(t * 0.35 + i * 1.4) * 35;
      const x0 = 110 + i * 270 + shift;
      const wTop = 85 + (i % 2) * 35;
      const wBot = wTop * 1.75;
      this.bgGfx.beginPath();
      this.bgGfx.moveTo(x0, -20);
      this.bgGfx.lineTo(x0 + wTop, -20);
      this.bgGfx.lineTo(x0 + 230 + wBot, WORLD_HEIGHT + 20);
      this.bgGfx.lineTo(x0 + 230, WORLD_HEIGHT + 20);
      this.bgGfx.closePath();
      this.bgGfx.fillPath();
    }

    // Monsoon storm tint overlay
    if (sim.monsoonActive) {
      this.bgGfx.fillStyle(0x0b2a35, 0.28);
      this.bgGfx.fillRect(-100, -100, WORLD_WIDTH + 200, WORLD_HEIGHT + 200);
    }
  }

  private drawBranches(sim: TrussSim): void {
    const g = this.worldGfx;
    for (const branch of sim.level.branches) {
      const pts = branch.points;
      if (pts.length < 2) continue;

      // Deep bark shadow stroke
      g.lineStyle(branch.thickness + 8, 0x2c1b0e, 1);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();

      // Main warm tropical wood
      g.lineStyle(branch.thickness, 0x5c3a21, 1);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();

      // Sunlit upper bark highlight
      g.lineStyle(Math.max(4, branch.thickness * 0.34), 0x8a5b36, 0.9);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y - branch.thickness * 0.22);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y - branch.thickness * 0.22);
      }
      g.strokePath();

      // Rounded tip cap
      const tip = pts[pts.length - 1];
      g.fillStyle(0x4a2e19, 1);
      g.fillCircle(tip.x, tip.y, branch.thickness * 0.48);
    }
  }

  private drawLeaves(sim: TrussSim): void {
    for (const leaf of sim.leaves.values()) {
      this.drawGeometricLeaf(leaf);
    }
  }

  private drawGeometricLeaf(leaf: SimLeaf): void {
    const g = this.worldGfx;
    const { pivot, length, width, colorHex } = leaf.def;
    const cosA = Math.cos(leaf.angle);
    const sinA = Math.sin(leaf.angle);
    const nx = -sinA;
    const ny = cosA;

    const toWorld = (along: number, perp: number) => ({
      x: pivot.x + cosA * along + nx * perp,
      y: pivot.y + sinA * along + ny * perp,
    });

    // Crisp geometric 10-point tropical leaf silhouette
    const upperPts = [
      toWorld(0, 0),
      toWorld(length * 0.18, -width * 0.36),
      toWorld(length * 0.44, -width * 0.52),
      toWorld(length * 0.72, -width * 0.4),
      toWorld(length * 0.92, -width * 0.16),
      toWorld(length, 0),
    ];
    const lowerPts = [
      toWorld(length, 0),
      toWorld(length * 0.92, width * 0.16),
      toWorld(length * 0.72, width * 0.4),
      toWorld(length * 0.44, width * 0.52),
      toWorld(length * 0.18, width * 0.36),
      toWorld(0, 0),
    ];

    // Drop shadow behind leaf
    g.fillStyle(0x092414, 0.28);
    g.beginPath();
    g.moveTo(upperPts[0].x + 4, upperPts[0].y + 8);
    for (let i = 1; i < upperPts.length; i++) g.lineTo(upperPts[i].x + 4, upperPts[i].y + 8);
    for (let i = 1; i < lowerPts.length; i++) g.lineTo(lowerPts[i].x + 4, lowerPts[i].y + 8);
    g.closePath();
    g.fillPath();

    // Sunlit upper half
    g.fillStyle(colorHex, 0.96);
    g.beginPath();
    g.moveTo(upperPts[0].x, upperPts[0].y);
    for (let i = 1; i < upperPts.length; i++) g.lineTo(upperPts[i].x, upperPts[i].y);
    g.closePath();
    g.fillPath();

    // Richer shaded lower half (gives crisp folded geometric vector look!)
    const darkerHex = this.darkenHex(colorHex, 0.82);
    g.fillStyle(darkerHex, 0.96);
    g.beginPath();
    g.moveTo(lowerPts[0].x, lowerPts[0].y);
    for (let i = 1; i < lowerPts.length; i++) g.lineTo(lowerPts[i].x, lowerPts[i].y);
    g.closePath();
    g.fillPath();

    // Crisp outer leaf outline
    g.lineStyle(2.5, 0x184f26, 0.95);
    g.beginPath();
    g.moveTo(upperPts[0].x, upperPts[0].y);
    for (let i = 1; i < upperPts.length; i++) g.lineTo(upperPts[i].x, upperPts[i].y);
    for (let i = 1; i < lowerPts.length; i++) g.lineTo(lowerPts[i].x, lowerPts[i].y);
    g.closePath();
    g.strokePath();

    // Geometric lateral veins
    g.lineStyle(1.8, 0xa8f07a, 0.48);
    for (const frac of [0.24, 0.42, 0.6, 0.78]) {
      const base = toWorld(length * frac, 0);
      const uTip = toWorld(length * (frac + 0.12), -width * (0.44 - Math.abs(frac - 0.5) * 0.5));
      const lTip = toWorld(length * (frac + 0.12), width * (0.44 - Math.abs(frac - 0.5) * 0.5));
      g.lineBetween(base.x, base.y, uTip.x, uTip.y);
      g.lineBetween(base.x, base.y, lTip.x, lTip.y);
    }

    // Central sunlit midrib
    const tip = toWorld(length * 0.95, 0);
    g.lineStyle(3.5, 0xc9f78d, 0.85);
    g.lineBetween(pivot.x, pivot.y, tip.x, tip.y);

    // Stem hinge knot
    g.fillStyle(0x734926, 1);
    g.fillCircle(pivot.x, pivot.y, 9);
    g.lineStyle(2, 0xd4a46a, 0.9);
    g.strokeCircle(pivot.x, pivot.y, 9);

    // Rainwater load droplets pooling on leaf if waterLoad > 6
    if (leaf.waterLoad > 6) {
      const drops = Math.min(5, Math.ceil(leaf.waterLoad / 20));
      for (let i = 0; i < drops; i++) {
        const f = 0.35 + i * 0.13;
        const p = toWorld(length * f, width * 0.24);
        const r = 4 + (leaf.waterLoad / 100) * 5;
        g.fillStyle(0x66d9ff, 0.72);
        g.fillCircle(p.x, p.y, r);
        g.fillStyle(0xffffff, 0.7);
        g.fillCircle(p.x - r * 0.3, p.y - r * 0.3, r * 0.32);
      }
    }
  }

  private drawTargetSeams(sim: TrussSim): void {
    const g = this.worldGfx;
    const t = sim.elapsed;

    for (const seam of sim.seams) {
      const nA = sim.nodes.get(seam.def.nodeA);
      const nB = sim.nodes.get(seam.def.nodeB);
      if (!nA || !nB) continue;

      if (seam.sealed) {
        this.drawSilkSeam(seam, nA, nB, t);
      } else {
        this.drawUnsealedGap(seam, nA, nB, t);
      }
    }
  }

  private drawUnsealedGap(
    seam: TargetSeamState,
    nA: SimNode,
    nB: SimNode,
    t: number,
  ): void {
    const g = this.worldGfx;
    const dx = nB.x - nA.x;
    const dy = nB.y - nA.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    // Dashed seam guide with crisp dark backing for sunlit-sky legibility
    const color = seam.readyToSeal ? 0x7ef9ff : 0xffe066;
    const alpha = seam.readyToSeal ? 1.0 : 0.92;

    const dash = 12;
    const gap = 8;
    for (let d = 8; d < dist - 8; d += dash + gap) {
      const end = Math.min(dist - 8, d + dash);
      g.lineStyle(seam.readyToSeal ? 6.5 : 5, 0x0b2619, 0.52);
      g.lineBetween(nA.x + ux * d, nA.y + uy * d, nA.x + ux * end, nA.y + uy * end);
      g.lineStyle(seam.readyToSeal ? 3.5 : 2.6, color, alpha);
      g.lineBetween(nA.x + ux * d, nA.y + uy * d, nA.x + ux * end, nA.y + uy * end);
    }

    const midX = (nA.x + nB.x) * 0.5;
    const midY = (nA.y + nB.y) * 0.5;

    // Ready-to-weave luminous pulsing halo!
    if (seam.readyToSeal) {
      const pulse = 1 + Math.sin(t * 7) * 0.14;
      g.fillStyle(0x7ef9ff, 0.22);
      g.fillCircle(midX, midY, 26 * pulse);
      g.lineStyle(2.5, 0xfff5c0, 0.9);
      g.strokeCircle(midX, midY, 20 * pulse);
    } else if (seam.waterPool > 8) {
      // Shimmering water droplets pooling in unsealed gap
      const poolR = 7 + (seam.waterPool / 100) * 14;
      g.fillStyle(0x38bdf8, 0.58);
      g.fillCircle(midX, midY + 8, poolR);
      g.fillStyle(0xbae6fd, 0.7);
      g.fillCircle(midX - poolR * 0.3, midY + 4, poolR * 0.35);
    }
  }

  private drawSilkSeam(
    seam: TargetSeamState,
    nA: SimNode,
    nB: SimNode,
    t: number,
  ): void {
    const g = this.fxGfx;
    const prog = seam.weaveProgress;
    const dx = nB.x - nA.x;
    const dy = nB.y - nA.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;

    const endX = nA.x + dx * prog;
    const endY = nA.y + dy * prog;

    // Soft translucent silk glow ribbon
    const shimmer = 0.28 + Math.sin(t * 5) * 0.08;
    g.lineStyle(22, 0x99f6e4, shimmer);
    g.lineBetween(nA.x, nA.y, endX, endY);

    g.lineStyle(11, 0xfef9c3, 0.55);
    g.lineBetween(nA.x, nA.y, endX, endY);

    // Cross-hatched translucent silk strands
    const steps = Math.max(4, Math.floor((dist * prog) / 14));
    g.lineStyle(2, 0xffffff, 0.88);
    for (let i = 0; i < steps; i++) {
      const f0 = (i / steps) * prog;
      const f1 = ((i + 1) / steps) * prog;
      const w = 11;
      const x0 = nA.x + dx * f0;
      const y0 = nA.y + dy * f0;
      const x1 = nA.x + dx * f1;
      const y1 = nA.y + dy * f1;
      g.lineBetween(x0 + nx * w, y0 + ny * w, x1 - nx * w, y1 - ny * w);
      g.lineBetween(x0 - nx * w, y0 - ny * w, x1 + nx * w, y1 + ny * w);
    }

    // Core luminous silk seam
    g.lineStyle(3.2, 0xffffff, 0.95);
    g.lineBetween(nA.x, nA.y, endX, endY);

    // Animated Weaver Larva zipping along while weaving!
    if (prog < 0.99) {
      const lx = endX;
      const ly = endY;
      // Plump pearly-cream larva body
      g.fillStyle(0xfffbe6, 1);
      g.fillEllipse(lx, ly, 18, 11);
      g.lineStyle(1.8, 0xd6c391, 1);
      g.strokeEllipse(lx, ly, 18, 11);
      // Glowing silk extrusion tip
      g.fillStyle(0x7ef9ff, 0.9);
      g.fillCircle(lx, ly, 5);
    }
  }

  private drawAntChains(sim: TrussSim, hoveredChainId: string | null): void {
    const g = this.worldGfx;

    for (const chain of sim.chains) {
      if (chain.snapped) continue;
      const pts = chain.points;
      if (pts.length < 2) continue;

      const isHovered = chain.id === hoveredChainId;
      const tensionColor = this.getTensionColor(chain.tension);

      // Subtle tensile aura / hover highlight
      if (isHovered) {
        g.lineStyle(16, 0xfff3b0, 0.35);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
      } else if (chain.tension > 0.55) {
        const pulse = chain.tension > 0.85 ? 0.45 + Math.sin(sim.elapsed * 22) * 0.25 : 0.22;
        g.lineStyle(12, tensionColor, pulse);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
      }

      // Draw each stylized Weaver Ant along its chain segment!
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const jitter =
          chain.tension > 0.8
            ? Math.sin(chain.animPhase * 3 + i * 2.1) * (chain.tension - 0.78) * 6.5
            : 0;
        const mx = (p0.x + p1.x) * 0.5;
        const my = (p0.y + p1.y) * 0.5 + jitter;
        const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);

        this.drawStylizedWeaverAnt(
          g,
          mx,
          my,
          angle,
          Math.min(1.18, Math.max(0.75, segLen / 30)),
          tensionColor,
          chain.animPhase + i * 0.9,
          isHovered,
        );
      }
    }
  }

  private drawStylizedWeaverAnt(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    angle: number,
    scale: number,
    tensionColor: number,
    phase: number,
    highlight: boolean,
  ): void {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const nx = -sin;
    const ny = cos;

    const pt = (along: number, perp: number) => ({
      x: cx + cos * along * scale + nx * perp * scale,
      y: cy + sin * along * scale + ny * perp * scale,
    });

    const wiggle = Math.sin(phase) * 1.4;

    // Articulated gripping legs reaching toward neighbors
    g.lineStyle(1.8 * scale, 0x3b1a08, 0.95);
    const legPairs = [
      { base: -3, tipA: -13, tipP: 7 + wiggle },
      { base: 0, tipA: 1, tipP: 9 - wiggle },
      { base: 4, tipA: 13, tipP: 7 + wiggle },
    ];
    for (const lp of legPairs) {
      const b = pt(lp.base, 0);
      const t1 = pt(lp.tipA, lp.tipP);
      const t2 = pt(lp.tipA, -lp.tipP);
      g.lineBetween(b.x, b.y, t1.x, t1.y);
      g.lineBetween(b.x, b.y, t2.x, t2.y);
    }

    // Grasping mandibles at front linking into the next ant
    const headPos = pt(9.5, 0);
    const mandL = pt(15.5, -3.2);
    const mandR = pt(15.5, 3.2);
    g.lineStyle(2.1 * scale, 0x4a1d06, 1);
    g.lineBetween(headPos.x, headPos.y, mandL.x, mandL.y);
    g.lineBetween(headPos.x, headPos.y, mandR.x, mandR.y);

    // Body colors: rich weaver-ant amber-terracotta tinted by tensile stress
    const bodyFill = highlight ? 0xffe066 : tensionColor;
    const darkOutline = 0x3b1605;

    // Gaster (abdomen, back)
    const gaster = pt(-8.5, 0);
    g.fillStyle(bodyFill, 1);
    g.fillCircle(gaster.x, gaster.y, 5.4 * scale);
    g.lineStyle(1.5, darkOutline, 0.95);
    g.strokeCircle(gaster.x, gaster.y, 5.4 * scale);

    // Sunlit highlight dot on gaster
    const gHi = pt(-9.5, -1.8);
    g.fillStyle(0xfff3c4, 0.65);
    g.fillCircle(gHi.x, gHi.y, 1.8 * scale);

    // Thorax (middle)
    const thorax = pt(0.5, 0);
    g.fillStyle(bodyFill, 1);
    g.fillCircle(thorax.x, thorax.y, 4.1 * scale);
    g.lineStyle(1.4, darkOutline, 0.95);
    g.strokeCircle(thorax.x, thorax.y, 4.1 * scale);

    // Head (front)
    g.fillStyle(bodyFill, 1);
    g.fillCircle(headPos.x, headPos.y, 4.3 * scale);
    g.lineStyle(1.4, darkOutline, 0.95);
    g.strokeCircle(headPos.x, headPos.y, 4.3 * scale);

    // Expressive dark eyes
    const eyeL = pt(10.8, -2.0);
    const eyeR = pt(10.8, 2.0);
    g.fillStyle(0x1a0b04, 1);
    g.fillCircle(eyeL.x, eyeL.y, 1.2 * scale);
    g.fillCircle(eyeR.x, eyeR.y, 1.2 * scale);
  }

  private drawAnchorNodes(
    sim: TrussSim,
    dragState: {
      active: boolean;
      fromNodeId: string | null;
      snapNodeId: string | null;
    },
  ): void {
    const g = this.worldGfx;
    const pulse = 1 + Math.sin(sim.elapsed * 4.2) * 0.1;

    for (const node of sim.nodes.values()) {
      const isSource = dragState.active && dragState.fromNodeId === node.id;
      const isSnap = dragState.active && dragState.snapNodeId === node.id;
      const r = isSource || isSnap ? 13 : node.isSeamNode ? 10.5 : 9;

      // Soft outer glow
      if (isSnap || isSource) {
        g.fillStyle(0xfff59d, 0.38);
        g.fillCircle(node.x, node.y, 22 * pulse);
      } else if (node.isSeamNode) {
        g.fillStyle(0x7ef9ff, 0.24);
        g.fillCircle(node.x, node.y, 16 * pulse);
      }

      // Node fill
      const fill =
        node.kind === 'branch'
          ? 0xf5b841
          : node.isSeamNode
            ? 0x7ef9ff
            : 0xc9f78d;
      g.fillStyle(fill, 1);
      g.fillCircle(node.x, node.y, r);

      // Crisp dark ring
      g.lineStyle(2.5, 0x163820, 0.95);
      g.strokeCircle(node.x, node.y, r);

      // Inner center dot
      g.fillStyle(0x163820, 0.85);
      g.fillCircle(node.x, node.y, 3);
    }
  }

  private drawDragPreview(
    sim: TrussSim,
    dragState: {
      fromNodeId: string | null;
      pointerX: number;
      pointerY: number;
      snapNodeId: string | null;
      valid: boolean;
      cost: number;
    },
  ): void {
    const from = dragState.fromNodeId ? sim.nodes.get(dragState.fromNodeId) : null;
    if (!from) return;

    const snap = dragState.snapNodeId ? sim.nodes.get(dragState.snapNodeId) : null;
    const tx = snap ? snap.x : dragState.pointerX;
    const ty = snap ? snap.y : dragState.pointerY;

    const g = this.fxGfx;
    const color = dragState.valid ? 0x9ef01a : 0xff595e;

    // Outer translucent beam
    g.lineStyle(8, color, 0.28);
    g.lineBetween(from.x, from.y, tx, ty);

    // Dotted ant-spacing preview
    const dist = Math.hypot(tx - from.x, ty - from.y);
    const steps = Math.max(2, Math.round(dist / 30));
    g.fillStyle(color, 0.92);
    for (let i = 1; i < steps; i++) {
      const f = i / steps;
      g.fillCircle(from.x + (tx - from.x) * f, from.y + (ty - from.y) * f, 4.5);
    }

    // Target cursor ring
    g.lineStyle(2.5, color, 0.95);
    g.strokeCircle(tx, ty, snap ? 18 : 11);
  }

  private updateAndDrawWindAndRain(sim: TrussSim, dt: number): void {
    const g = this.fxGfx;
    const windSpeed = sim.windForceX * 4.2;
    const gustAlpha = 0.16 + sim.gustIntensity * 0.42;

    // Sweeping wind ribbons
    for (const r of this.windRibbons) {
      r.x += (windSpeed + (windSpeed >= 0 ? 75 : -75)) * (r.speed / 220) * dt;
      r.phase += dt * 4.5;
      if (r.x > WORLD_WIDTH + 160) r.x = -160;
      if (r.x < -160) r.x = WORLD_WIDTH + 160;

      g.lineStyle(2.2, 0xfefce8, r.alpha * gustAlpha * 2.2);
      g.beginPath();
      const segs = 6;
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const px = r.x + f * r.len;
        const py = r.y + Math.sin(r.phase + f * 4.2) * (6 + sim.gustIntensity * 8);
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    }

    // Monsoon or pre-drizzle raindrops
    const rainActive = sim.monsoonActive || sim.level.preDrizzle > 0;
    if (!rainActive) return;

    const dropCount = sim.monsoonActive
      ? this.raindrops.length
      : Math.floor(this.raindrops.length * sim.level.preDrizzle * 1.4);
    const slantX = sim.windForceX * 1.8;

    g.lineStyle(2, 0xbae6fd, sim.monsoonActive ? 0.68 : 0.38);
    for (let i = 0; i < dropCount; i++) {
      const d = this.raindrops[i];
      d.x += slantX * dt;
      d.y += d.speed * dt;
      if (d.y > WORLD_HEIGHT + 20) {
        d.y = -20 - Math.random() * 60;
        d.x = Math.random() * (WORLD_WIDTH + 300) - 150;
      }
      if (d.x > WORLD_WIDTH + 180) d.x -= WORLD_WIDTH + 300;
      if (d.x < -180) d.x += WORLD_WIDTH + 300;

      g.lineBetween(d.x, d.y, d.x - slantX * 0.025, d.y - d.len);
    }
  }

  private updateAndDrawParticles(dt: number): void {
    const g = this.fxGfx;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      const a = 1 - p.life / p.maxLife;
      g.fillStyle(p.color, a);
      g.fillCircle(p.x, p.y, p.size * a);
    }
  }

  private getTensionColor(tension: number): number {
    if (tension < 0.45) return 0xe59028; // warm healthy weaver-ant amber
    if (tension < 0.78) return 0xff7b1c; // strained bright orange
    return 0xff3b30; // critical tensile crimson
  }

  private darkenHex(hex: number, factor: number): number {
    const r = Math.floor(((hex >> 16) & 0xff) * factor);
    const g = Math.floor(((hex >> 8) & 0xff) * factor);
    const b = Math.floor((hex & 0xff) * factor);
    return (r << 16) | (g << 8) | b;
  }

  public destroy(): void {
    this.bgGfx.destroy();
    this.worldGfx.destroy();
    this.fxGfx.destroy();
  }
}
