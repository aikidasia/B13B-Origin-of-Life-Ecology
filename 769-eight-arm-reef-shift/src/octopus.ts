import Phaser from 'phaser';
import type { TerrainType } from './types';
import { CAMO_PALETTES, hashCell, lerpColor } from './chromatophore';

export type ArmRole = 'idle' | 'anchor' | 'task' | 'taste';

export interface ArmTarget {
  role: ArmRole;
  x: number;
  y: number;
  targetId?: string;
}

interface ArmSegment {
  x: number;
  y: number;
}

interface ArmState {
  index: number;
  baseAngleOffset: number;
  segments: ArmSegment[];
  role: ArmRole;
  targetX: number;
  targetY: number;
  targetId?: string;
  phase: number;
  spinAngle: number;
}

const NUM_ARMS = 8;
const NUM_SEGMENTS = 8;
const SEG_LEN = 11.5;

export class OctopusEntity {
  public x: number;
  public y: number;
  public vx = 0;
  public vy = 0;
  public facingAngle = 0;
  public mantleRadius = 24;

  public camo: TerrainType = 'sand';
  public prevCamo: TerrainType = 'sand';
  public shiftProgress = 1; // 0..1 wave expanding outward

  public isAnchored = false;
  public activeTaskArmCounts = new Map<string, number>();

  public dashTimer = 0;
  public hurtFlashTimer = 0;
  public invulnTimer = 0;

  private arms: ArmState[] = [];
  private graphics: Phaser.GameObjects.Graphics;
  private animTime = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.x = x;
    this.y = y;
    this.graphics = scene.add.graphics().setDepth(30);

    for (let i = 0; i < NUM_ARMS; i++) {
      // Spread 8 arms cleanly around the mantle (slight gap at front eyes)
      const angle = (i / NUM_ARMS) * Math.PI * 2 + Math.PI / 8;
      const segments: ArmSegment[] = [];
      for (let s = 0; s < NUM_SEGMENTS; s++) {
        segments.push({
          x: x + Math.cos(angle) * (this.mantleRadius * 0.7 + s * SEG_LEN),
          y: y + Math.sin(angle) * (this.mantleRadius * 0.7 + s * SEG_LEN),
        });
      }
      this.arms.push({
        index: i,
        baseAngleOffset: angle,
        segments,
        role: 'idle',
        targetX: segments[NUM_SEGMENTS - 1].x,
        targetY: segments[NUM_SEGMENTS - 1].y,
        phase: i * 0.85,
        spinAngle: i * 1.1,
      });
    }
  }

  public setPosition(x: number, y: number): void {
    const dx = x - this.x;
    const dy = y - this.y;
    this.x = x;
    this.y = y;
    for (const arm of this.arms) {
      for (const seg of arm.segments) {
        seg.x += dx;
        seg.y += dy;
      }
    }
  }

  public shiftCamo(next: TerrainType): boolean {
    if (this.camo === next) return false;
    this.prevCamo = this.camo;
    this.camo = next;
    this.shiftProgress = 0;
    return true;
  }

  public assignArmTasks(
    nearbyAnchors: Array<{ id: string; x: number; y: number; radius: number }>,
    nearbyTasks: Array<{ id: string; x: number; y: number; radius: number; kind: 'jar' | 'chest' }>,
    nearbyPatches: Array<{ x: number; y: number; radius: number }>
  ): void {
    this.activeTaskArmCounts.clear();
    this.isAnchored = false;

    // Reset all arm roles first
    for (const arm of this.arms) {
      arm.role = 'idle';
      arm.targetId = undefined;
    }

    const usedArms = new Set<number>();

    // Helper: pick closest free arm to a world point
    const pickClosestArm = (tx: number, ty: number): ArmState | null => {
      let best: ArmState | null = null;
      let bestDist = Infinity;
      for (const arm of this.arms) {
        if (usedArms.has(arm.index)) continue;
        const root = arm.segments[0];
        const d = Math.hypot(root.x - tx, root.y - ty);
        if (d < bestDist) {
          bestDist = d;
          best = arm;
        }
      }
      return best;
    };

    // 1. Assign up to 2 arms per nearby task (jar unscrewing / rusty lock turning)
    for (const task of nearbyTasks) {
      const dist = Math.hypot(task.x - this.x, task.y - this.y);
      if (dist <= 135) {
        const armsWanted = dist < 95 ? 3 : 2;
        let assigned = 0;
        for (let k = 0; k < armsWanted; k++) {
          const arm = pickClosestArm(task.x, task.y);
          if (!arm) break;
          usedArms.add(arm.index);
          arm.role = 'task';
          arm.targetId = task.id;
          // Orbiting grip points on the jar lid or chest lock
          const orbitR = task.kind === 'jar' ? 18 : 15;
          const spin = this.animTime * (task.kind === 'jar' ? 3.2 : 2.2) + k * ((Math.PI * 2) / armsWanted);
          arm.targetX = task.x + Math.cos(spin) * orbitR;
          arm.targetY = task.y + Math.sin(spin) * orbitR;
          assigned++;
        }
        if (assigned > 0) {
          this.activeTaskArmCounts.set(task.id, assigned);
        }
      }
    }

    // 2. Assign up to 2 arms to anchor onto nearby rocks (resists currents!)
    for (const rock of nearbyAnchors) {
      const dist = Math.hypot(rock.x - this.x, rock.y - this.y);
      if (dist <= rock.radius + 108) {
        for (let k = 0; k < 2; k++) {
          const arm = pickClosestArm(rock.x, rock.y);
          if (!arm) break;
          usedArms.add(arm.index);
          arm.role = 'anchor';
          arm.targetId = rock.id;
          const angleToOcto = Math.atan2(this.y - rock.y, this.x - rock.x);
          const gripAngle = angleToOcto + (k === 0 ? -0.45 : 0.45);
          arm.targetX = rock.x + Math.cos(gripAngle) * (rock.radius * 0.78);
          arm.targetY = rock.y + Math.sin(gripAngle) * (rock.radius * 0.78);
          this.isAnchored = true;
        }
        break;
      }
    }

    // 3. One free arm tastes/inspects nearby coral if close
    if (nearbyPatches.length > 0 && Math.hypot(this.vx, this.vy) < 90) {
      const patch = nearbyPatches[0];
      const dist = Math.hypot(patch.x - this.x, patch.y - this.y);
      if (dist < patch.radius + 75) {
        const arm = pickClosestArm(patch.x, patch.y);
        if (arm) {
          usedArms.add(arm.index);
          arm.role = 'taste';
          const ang = Math.atan2(patch.y - this.y, patch.x - this.x);
          const reach = Math.min(dist, 72);
          arm.targetX = this.x + Math.cos(ang + Math.sin(this.animTime * 3) * 0.25) * reach;
          arm.targetY = this.y + Math.sin(ang + Math.sin(this.animTime * 3) * 0.25) * reach;
        }
      }
    }
  }

  public update(dt: number): void {
    this.animTime += dt;
    if (this.shiftProgress < 1) {
      this.shiftProgress = Math.min(1, this.shiftProgress + dt * 3.8);
    }
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.hurtFlashTimer > 0) this.hurtFlashTimer = Math.max(0, this.hurtFlashTimer - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    const speed = Math.hypot(this.vx, this.vy);
    if (speed > 18) {
      const targetAngle = Math.atan2(this.vy, this.vx);
      let diff = targetAngle - this.facingAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.facingAngle += diff * Math.min(1, dt * 10);
    }

    // Update all 8 procedural arms with smooth FABRIK-style constraints
    for (const arm of this.arms) {
      const rootAngle = this.facingAngle + arm.baseAngleOffset;
      const rootX = this.x + Math.cos(rootAngle) * (this.mantleRadius * 0.68);
      const rootY = this.y + Math.sin(rootAngle) * (this.mantleRadius * 0.68);
      arm.segments[0].x = rootX;
      arm.segments[0].y = rootY;

      if (arm.role === 'idle') {
        // Streamline behind when dashing/swimming fast, fan out gently when still
        const swimBlend = Math.min(1, speed / 220);
        const trailAngle = this.facingAngle + Math.PI;
        const spread = ((arm.index - 3.5) / 3.5) * 0.55;
        const idleAngle = rootAngle + Math.sin(this.animTime * 2.2 + arm.phase) * 0.28;

        // Blend angle smoothly
        const sinA = Math.sin(idleAngle) * (1 - swimBlend) + Math.sin(trailAngle + spread) * swimBlend;
        const cosA = Math.cos(idleAngle) * (1 - swimBlend) + Math.cos(trailAngle + spread) * swimBlend;
        const dirAngle = Math.atan2(sinA, cosA);

        const reach = (NUM_SEGMENTS - 1) * SEG_LEN * (0.78 + 0.14 * swimBlend);
        const wave = Math.sin(this.animTime * (3.2 + swimBlend * 5) + arm.phase) * (12 - 5 * swimBlend);
        const perpX = -Math.sin(dirAngle);
        const perpY = Math.cos(dirAngle);

        arm.targetX = rootX + Math.cos(dirAngle) * reach + perpX * wave;
        arm.targetY = rootY + Math.sin(dirAngle) * reach + perpY * wave;
      }

      // Smoothly move tip toward target
      const tip = arm.segments[NUM_SEGMENTS - 1];
      const followRate = arm.role === 'idle' ? 9 : 16;
      tip.x += (arm.targetX - tip.x) * Math.min(1, dt * followRate);
      tip.y += (arm.targetY - tip.y) * Math.min(1, dt * followRate);

      // FABRIK 2-pass solver: backward from tip, then forward from root
      for (let pass = 0; pass < 2; pass++) {
        // Backward pass
        for (let s = NUM_SEGMENTS - 2; s >= 0; s--) {
          const next = arm.segments[s + 1];
          const cur = arm.segments[s];
          const dx = cur.x - next.x;
          const dy = cur.y - next.y;
          const d = Math.hypot(dx, dy) || 0.001;
          cur.x = next.x + (dx / d) * SEG_LEN;
          cur.y = next.y + (dy / d) * SEG_LEN;
        }
        // Pin root and forward pass
        arm.segments[0].x = rootX;
        arm.segments[0].y = rootY;
        for (let s = 1; s < NUM_SEGMENTS; s++) {
          const prev = arm.segments[s - 1];
          const cur = arm.segments[s];
          const dx = cur.x - prev.x;
          const dy = cur.y - prev.y;
          const d = Math.hypot(dx, dy) || 0.001;
          // Add subtle sinusoidal organic curl to mid-segments
          const curl =
            arm.role === 'idle'
              ? Math.sin(this.animTime * 3.5 + arm.phase + s * 0.65) * 0.8
              : 0;
          cur.x = prev.x + (dx / d) * SEG_LEN + (-dy / d) * curl;
          cur.y = prev.y + (dy / d) * SEG_LEN + (dx / d) * curl;
        }
      }
    }
  }

  public render(isMatched: boolean, stealthAlphaBoost = 0): void {
    const g = this.graphics;
    g.clear();

    const curPal = CAMO_PALETTES[this.camo];
    const prevPal = CAMO_PALETTES[this.prevCamo];
    const step = Math.floor(this.animTime * 7); // dynamic pixel-shifting chromatophore ticks

    // When matched & hidden, gently blend alpha slightly so camouflage feels tactile
    const bodyAlpha = isMatched ? 0.88 - stealthAlphaBoost * 0.14 : 1.0;
    const isHurtFlash = this.hurtFlashTimer > 0 && Math.floor(this.hurtFlashTimer * 24) % 2 === 0;

    // 1. Soft seabed shadow under octopus
    g.fillStyle(0x03202d, 0.28);
    g.fillEllipse(this.x + 4, this.y + 6, this.mantleRadius * 2.3, this.mantleRadius * 1.9);

    // 2. Draw all 8 arms (outline -> base chromatophore -> suckers & pixel-shifting dots)
    for (const arm of this.arms) {
      // Draw outline pass
      for (let s = 0; s < NUM_SEGMENTS - 1; s++) {
        const a = arm.segments[s];
        const b = arm.segments[s + 1];
        const t = s / (NUM_SEGMENTS - 1);
        const radius = 8.4 * (1 - t * 0.68);
        g.lineStyle((radius + 2.4) * 2, isHurtFlash ? 0xffffff : curPal.outline, bodyAlpha);
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.strokePath();
      }

      // Draw filled body + chromatophore wave pass
      for (let s = 0; s < NUM_SEGMENTS - 1; s++) {
        const a = arm.segments[s];
        const b = arm.segments[s + 1];
        const t = s / (NUM_SEGMENTS - 1);
        const radius = 8.4 * (1 - t * 0.68);

        // Radial chromatophore wave from mantle (0) out to arm tip (1)
        const wavePos = Math.max(0, Math.min(1, (this.shiftProgress * 1.35 - t * 0.7) * 2.5));
        const segColor = isHurtFlash
          ? 0xff5a67
          : lerpColor(prevPal.base, curPal.base, wavePos);

        g.lineStyle(radius * 2, segColor, bodyAlpha);
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.strokePath();

        // Rounded joint cap
        g.fillStyle(segColor, bodyAlpha);
        g.fillCircle(b.x, b.y, radius);

        // Suction cups & dynamic chromatophore pigment pixels along arm
        const midX = (a.x + b.x) * 0.5;
        const midY = (a.y + b.y) * 0.5;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const nx = -dy / d;
        const ny = dx / d;

        if (s >= 1 && s < NUM_SEGMENTS - 1) {
          // Pale suction cup bumps on edges
          const cupOff = radius * 0.72;
          g.fillStyle(curPal.sucker, bodyAlpha * 0.85);
          g.fillCircle(midX + nx * cupOff, midY + ny * cupOff, Math.max(1.5, radius * 0.28));
          g.fillCircle(midX - nx * cupOff, midY - ny * cupOff, Math.max(1.5, radius * 0.28));

          // Dynamic pixel-shifting chromatophore spot
          const h = hashCell(arm.index * 11 + s, s, step);
          const spotCol = h > 0.62 ? curPal.highlight : h > 0.28 ? curPal.mid : curPal.accent;
          const spotSize = Math.max(2, radius * 0.52);
          g.fillStyle(spotCol, bodyAlpha * 0.9);
          g.fillRect(midX - spotSize * 0.5, midY - spotSize * 0.5, spotSize, spotSize);
        }
      }

      // Highlight suction anchor or task grip ring at arm tip
      const tip = arm.segments[NUM_SEGMENTS - 1];
      if (arm.role === 'anchor') {
        g.lineStyle(2.5, 0x52f2e0, 0.9);
        g.strokeCircle(tip.x, tip.y, 7 + Math.sin(this.animTime * 7) * 1.5);
      } else if (arm.role === 'task') {
        g.lineStyle(2.5, 0xffd166, 0.95);
        g.strokeCircle(tip.x, tip.y, 6.5 + Math.sin(this.animTime * 10) * 1.5);
      }
    }

    // 3. Draw Central Octopus Mantle (elongated slightly toward facingAngle, squashed on Jet Dash)
    const dashStretch = this.dashTimer > 0 ? 1.24 : 1.0 + Math.sin(this.animTime * 3.4) * 0.04;
    const dashSquash = this.dashTimer > 0 ? 0.82 : 1.0 - Math.sin(this.animTime * 3.4) * 0.03;

    const mantleWave = Math.min(1, this.shiftProgress * 2.4);
    const mantleBase = isHurtFlash ? 0xff4d5a : lerpColor(prevPal.base, curPal.base, mantleWave);
    const mantleMid = lerpColor(prevPal.mid, curPal.mid, mantleWave);
    const mantleHi = lerpColor(prevPal.highlight, curPal.highlight, mantleWave);

    // Build rotated mantle polygon (organic bulbous cephalopod head)
    const cos = Math.cos(this.facingAngle);
    const sin = Math.sin(this.facingAngle);
    const toWorld = (lx: number, ly: number) => ({
      x: this.x + lx * cos - ly * sin,
      y: this.y + lx * sin + ly * cos,
    });

    const pts: Array<{ x: number; y: number }> = [];
    const steps = 20;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      // Bulbous rear mantle dome, slightly tapered front head
      const lobe = a > Math.PI * 0.45 && a < Math.PI * 1.55 ? 1.18 : 0.96;
      const lx = Math.cos(a) * this.mantleRadius * 1.12 * dashStretch * lobe - 3;
      const ly = Math.sin(a) * this.mantleRadius * 0.96 * dashSquash;
      pts.push(toWorld(lx, ly));
    }

    // Outer dark teal outline
    g.fillStyle(curPal.outline, bodyAlpha);
    g.beginPath();
    pts.forEach((p, idx) => {
      const ox = this.x + (p.x - this.x) * 1.11;
      const oy = this.y + (p.y - this.y) * 1.11;
      if (idx === 0) g.moveTo(ox, oy);
      else g.lineTo(ox, oy);
    });
    g.closePath();
    g.fillPath();

    // Main mantle fill
    g.fillStyle(mantleBase, bodyAlpha);
    g.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    });
    g.closePath();
    g.fillPath();

    // 4. Dynamic Pixel-Shifting Chromatophore & Papillae Mosaic on the Mantle!
    const gridSpacing = 7;
    for (let gx = -22; gx <= 18; gx += gridSpacing) {
      for (let gy = -17; gy <= 17; gy += gridSpacing) {
        if ((gx * gx) / (25 * 25) + (gy * gy) / (20 * 20) > 0.78) continue;
        const p = toWorld(gx, gy);
        const h = hashCell(gx, gy, step);
        let cellColor = mantleMid;
        if (curPal.pattern === 'maze') {
          cellColor = ((gx + gy + step) & 1) === 0 ? mantleHi : mantleMid;
        } else if (curPal.pattern === 'branch') {
          cellColor = h > 0.55 ? mantleHi : h > 0.25 ? curPal.accent : mantleMid;
        } else if (curPal.pattern === 'stripe') {
          cellColor = Math.abs(gy) % 14 < 7 ? mantleHi : mantleMid;
        } else {
          cellColor = h > 0.65 ? curPal.highlight : h > 0.3 ? mantleMid : curPal.accent;
        }
        const sz = 3.8 + (h * 2.2);
        g.fillStyle(cellColor, bodyAlpha * 0.88);
        g.fillRect(p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);

        // Raised papillae texture bumps (peaks that snap up when camouflaged)
        if (h > 0.78) {
          g.fillStyle(curPal.papillae, bodyAlpha * 0.92);
          g.fillCircle(p.x, p.y, 1.8);
        }
      }
    }

    // Expanding chromatophore shift wave ring
    if (this.shiftProgress < 1) {
      const waveR = this.mantleRadius * 0.5 + this.shiftProgress * 68;
      g.lineStyle(3.5, curPal.highlight, (1 - this.shiftProgress) * 0.9);
      g.strokeCircle(this.x, this.y, waveR);
    }

    // 5. Expressive Cephalopod Eyes (horizontal bar pupils!)
    const leftEye = toWorld(12, -10);
    const rightEye = toWorld(12, 10);
    for (const eye of [leftEye, rightEye]) {
      g.fillStyle(curPal.outline, bodyAlpha);
      g.fillCircle(eye.x, eye.y, 6.2);
      g.fillStyle(0xfff4c2, bodyAlpha);
      g.fillCircle(eye.x, eye.y, 4.6);
      // Horizontal slit pupil oriented with facing angle
      const px1 = eye.x + Math.cos(this.facingAngle) * -2.2 - Math.sin(this.facingAngle) * 0;
      const py1 = eye.y + Math.sin(this.facingAngle) * -2.2 + Math.cos(this.facingAngle) * 0;
      const px2 = eye.x + Math.cos(this.facingAngle) * 2.6;
      const py2 = eye.y + Math.sin(this.facingAngle) * 2.6;
      g.lineStyle(2.4, 0x0b1f29, bodyAlpha);
      g.beginPath();
      g.moveTo(px1, py1);
      g.lineTo(px2, py2);
      g.strokePath();
      // Gloss dot
      g.fillStyle(0xffffff, bodyAlpha);
      g.fillCircle(eye.x + 1.2, eye.y - 1.4, 1.3);
    }
  }

  public destroy(): void {
    this.graphics.destroy();
  }
}
