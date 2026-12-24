import Phaser from 'phaser';
import { BodyPlanConfig } from './types';

export interface DrawCreatureParams {
  plan: BodyPlanConfig;
  phase: number;      // continuous animation clock
  speedRatio: number; // 0..1
  tucked: boolean;
  hurtFlash: number;  // 0..1
  scale?: number;
}

/**
 * Draw the customizable geometric Cambrian organism onto a 2D Canvas context
 * (used for the live Body-Plan Lab Mixer preview). Creature faces UP (-Y).
 */
export function drawCreatureCanvas2D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  params: DrawCreatureParams
): void {
  const { plan, phase, speedRatio, tucked, scale = 1 } = params;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const wiggle = tucked ? 0 : Math.sin(phase * (5 + speedRatio * 6)) * (0.14 + speedRatio * 0.25);

  // 1. Compound Eyes vision arc (subtle forward cone)
  if (plan.eyes > 0 && !tucked) {
    const arcRadius = 42 + plan.eyes * 16;
    const spread = 0.42 + plan.eyes * 0.14;
    const grad = ctx.createRadialGradient(0, -14, 4, 0, -14, arcRadius);
    grad.addColorStop(0, 'rgba(72, 219, 212, 0.28)');
    grad.addColorStop(1, 'rgba(72, 219, 212, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.arc(0, -14, arcRadius, -Math.PI / 2 - spread, -Math.PI / 2 + spread);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Segmented Limbs (articulated geometric scuttling legs)
  if (plan.limbs > 0) {
    const pairs = plan.limbs * 2; // 2, 4, 6 pairs
    const legLen = tucked ? 10 : 18 + plan.limbs * 4;
    ctx.strokeStyle = '#ff9e64';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < pairs; i++) {
      const t = pairs === 1 ? 0.5 : i / (pairs - 1);
      const y = -12 + t * 34;
      const stride = tucked ? 0 : Math.sin(phase * 9 + i * 1.4) * (4 + speedRatio * 5);
      for (const side of [-1, 1]) {
        const kneeX = side * (16 + legLen * 0.55);
        const kneeY = y + stride * side * 0.6;
        const footX = side * (16 + legLen);
        const footY = y + 5 + stride * side;
        ctx.beginPath();
        ctx.moveTo(side * 12, y);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(footX, footY);
        ctx.stroke();

        // Joint dot
        ctx.fillStyle = '#ffe29a';
        ctx.beginPath();
        ctx.arc(kneeX, kneeY, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 3. Active Fins (undulating geometric diamond/ribbon side lobes)
  if (plan.fins > 0) {
    const finPairs = plan.fins; // 1..3 pairs
    const finSpan = tucked ? 12 : 24 + plan.fins * 8;
    for (let i = 0; i < finPairs; i++) {
      const y = -6 + i * 14;
      const sweep = tucked ? 0 : Math.sin(phase * 8 - i * 1.1) * (6 + speedRatio * 6);
      for (const side of [-1, 1]) {
        ctx.fillStyle = 'rgba(123, 241, 168, 0.72)';
        ctx.strokeStyle = '#d4ffe4';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(side * 12, y - 6);
        ctx.lineTo(side * (14 + finSpan), y + sweep);
        ctx.lineTo(side * (10 + finSpan * 0.65), y + 11 + sweep * 0.5);
        ctx.lineTo(side * 11, y + 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    // Geometric tail fin
    const tailWag = tucked ? 0 : Math.sin(phase * 10) * (5 + speedRatio * 6);
    ctx.fillStyle = 'rgba(72, 219, 212, 0.85)';
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(-10 - plan.fins * 3 + tailWag, 42 + plan.fins * 4);
    ctx.lineTo(tailWag * 0.5, 36 + plan.fins * 2);
    ctx.lineTo(10 + plan.fins * 3 + tailWag, 42 + plan.fins * 4);
    ctx.closePath();
    ctx.fill();
  }

  // 4. Core Geometric Segmented Organism Body
  const bodyScaleX = tucked ? 1.18 : 1.0;
  const bodyScaleY = tucked ? 0.84 : 1.0;
  ctx.save();
  ctx.scale(bodyScaleX, bodyScaleY);

  // Soft bioluminescent core
  ctx.fillStyle = '#1bb3b8';
  ctx.strokeStyle = '#a8fffb';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(16, -12);
  ctx.lineTo(14 + wiggle * 8, 16);
  ctx.lineTo(0 + wiggle * 10, 30);
  ctx.lineTo(-14 + wiggle * 8, 16);
  ctx.lineTo(-16, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner dorsal spine chevron
  ctx.fillStyle = '#0d5e6e';
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(8, -6);
  ctx.lineTo(6, 16);
  ctx.lineTo(0, 22);
  ctx.lineTo(-6, 16);
  ctx.lineTo(-8, -6);
  ctx.closePath();
  ctx.fill();

  // 5. Mineralized Shell (overlapping faceted geometric dorsal armor plates)
  if (plan.shell > 0) {
    const plates = 2 + plan.shell; // 3..5 plates
    const widthBoost = plan.shell * 3 + (tucked ? 6 : 0);
    for (let i = 0; i < plates; i++) {
      const py = -16 + i * (34 / plates);
      const pw = (17 + widthBoost) * (1 - Math.abs(i - 1) * 0.12);
      ctx.fillStyle = i % 2 === 0 ? '#f5b942' : '#d98324';
      ctx.strokeStyle = '#fff0c2';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, py - 8);
      ctx.lineTo(pw, py);
      ctx.lineTo(pw * 0.78, py + 9);
      ctx.lineTo(0, py + 5);
      ctx.lineTo(-pw * 0.78, py + 9);
      ctx.lineTo(-pw, py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // 6. Compound Eyes (faceted geometric stalked eyes)
  if (plan.eyes > 0) {
    const eyeR = 4.2 + plan.eyes * 1.4;
    const stalkX = 9 + plan.eyes * 2.5;
    const stalkY = -20 - plan.eyes * 1.8;
    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#7ef9f3';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(side * 6, -16);
      ctx.lineTo(side * stalkX, stalkY);
      ctx.stroke();

      // Faceted hexagonal eye
      ctx.fillStyle = '#fff5b8';
      ctx.strokeStyle = '#123d49';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const ex = side * stalkX + Math.cos(a) * eyeR;
        const ey = stalkY + Math.sin(a) * eyeR;
        if (k === 0) ctx.moveTo(ex, ey);
        else ctx.lineTo(ex, ey);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pupil glint
      ctx.fillStyle = '#07222b';
      ctx.beginPath();
      ctx.arc(side * stalkX, stalkY - 1, eyeR * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Simple primitive eyespots
    ctx.fillStyle = '#07222b';
    ctx.beginPath();
    ctx.arc(-5, -18, 2.2, 0, Math.PI * 2);
    ctx.arc(5, -18, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Shell tuck defensive shield ring
  if (tucked) {
    ctx.strokeStyle = plan.shell > 0 ? 'rgba(245, 185, 66, 0.85)' : 'rgba(155, 197, 202, 0.6)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

/**
 * Draw the customizable geometric Cambrian organism onto a Phaser Graphics object
 * (centered at 0,0, facing UP = -Y).
 */
export function drawCreaturePhaser(
  g: Phaser.GameObjects.Graphics,
  params: DrawCreatureParams
): void {
  const { plan, phase, speedRatio, tucked, hurtFlash } = params;
  g.clear();

  const wiggle = tucked ? 0 : Math.sin(phase * (5 + speedRatio * 6)) * (0.14 + speedRatio * 0.24);
  const flashWhite = hurtFlash > 0.25;

  // 1. Compound Eyes forward vision arc
  if (plan.eyes > 0 && !tucked) {
    const arcRadius = 52 + plan.eyes * 22;
    const spread = 0.42 + plan.eyes * 0.14;
    g.fillStyle(0x48dbd4, 0.12 + plan.eyes * 0.03);
    g.slice(0, -14, arcRadius, -Math.PI / 2 - spread, -Math.PI / 2 + spread, false);
    g.fillPath();
  }

  // 2. Segmented Limbs
  if (plan.limbs > 0) {
    const pairs = plan.limbs * 2;
    const legLen = tucked ? 9 : 16 + plan.limbs * 4;
    g.lineStyle(3, flashWhite ? 0xffffff : 0xff9e64, 1);
    for (let i = 0; i < pairs; i++) {
      const t = pairs === 1 ? 0.5 : i / (pairs - 1);
      const y = -11 + t * 30;
      const stride = tucked ? 0 : Math.sin(phase * 10 + i * 1.45) * (4 + speedRatio * 5);
      for (const side of [-1, 1]) {
        const kneeX = side * (14 + legLen * 0.55);
        const kneeY = y + stride * side * 0.6;
        const footX = side * (14 + legLen);
        const footY = y + 4 + stride * side;
        g.beginPath();
        g.moveTo(side * 11, y);
        g.lineTo(kneeX, kneeY);
        g.lineTo(footX, footY);
        g.strokePath();

        g.fillStyle(0xffe29a, 1);
        g.fillCircle(kneeX, kneeY, 2.2);
      }
    }
  }

  // 3. Active Fins
  if (plan.fins > 0) {
    const finPairs = plan.fins;
    const finSpan = tucked ? 10 : 21 + plan.fins * 7;
    for (let i = 0; i < finPairs; i++) {
      const y = -5 + i * 13;
      const sweep = tucked ? 0 : Math.sin(phase * 9 - i * 1.1) * (5 + speedRatio * 6);
      for (const side of [-1, 1]) {
        g.fillStyle(flashWhite ? 0xffffff : 0x7bf1a8, 0.78);
        g.lineStyle(1.4, 0xd4ffe4, 0.9);
        g.beginPath();
        g.moveTo(side * 11, y - 5);
        g.lineTo(side * (13 + finSpan), y + sweep);
        g.lineTo(side * (9 + finSpan * 0.65), y + 10 + sweep * 0.5);
        g.lineTo(side * 10, y + 6);
        g.closePath();
        g.fillPath();
        g.strokePath();
      }
    }
    // Tail fin
    const tailWag = tucked ? 0 : Math.sin(phase * 11) * (5 + speedRatio * 6);
    g.fillStyle(flashWhite ? 0xffffff : 0x48dbd4, 0.88);
    g.beginPath();
    g.moveTo(0, 22);
    g.lineTo(-9 - plan.fins * 2.5 + tailWag, 36 + plan.fins * 3.5);
    g.lineTo(tailWag * 0.5, 31 + plan.fins * 2);
    g.lineTo(9 + plan.fins * 2.5 + tailWag, 36 + plan.fins * 3.5);
    g.closePath();
    g.fillPath();
  }

  // 4. Core Body
  const sx = tucked ? 1.18 : 1.0;
  const sy = tucked ? 0.82 : 1.0;

  g.fillStyle(flashWhite ? 0xffffff : 0x1bb3b8, 1);
  g.lineStyle(2, 0xa8fffb, 1);
  g.beginPath();
  g.moveTo(0, -25 * sy);
  g.lineTo(14 * sx, -10 * sy);
  g.lineTo((12 + wiggle * 6) * sx, 14 * sy);
  g.lineTo((wiggle * 8) * sx, 26 * sy);
  g.lineTo((-12 + wiggle * 6) * sx, 14 * sy);
  g.lineTo(-14 * sx, -10 * sy);
  g.closePath();
  g.fillPath();
  g.strokePath();

  // Inner dorsal spine
  g.fillStyle(0x0d5e6e, 1);
  g.beginPath();
  g.moveTo(0, -17 * sy);
  g.lineTo(7 * sx, -5 * sy);
  g.lineTo(5 * sx, 14 * sy);
  g.lineTo(0, 19 * sy);
  g.lineTo(-5 * sx, 14 * sy);
  g.lineTo(-7 * sx, -5 * sy);
  g.closePath();
  g.fillPath();

  // 5. Mineralized Shell plates
  if (plan.shell > 0) {
    const plates = 2 + plan.shell;
    const widthBoost = plan.shell * 2.6 + (tucked ? 5 : 0);
    for (let i = 0; i < plates; i++) {
      const py = (-14 + i * (30 / plates)) * sy;
      const pw = (15 + widthBoost) * sx * (1 - Math.abs(i - 1) * 0.12);
      g.fillStyle(flashWhite ? 0xffffff : i % 2 === 0 ? 0xf5b942 : 0xd98324, 1);
      g.lineStyle(1.5, 0xfff0c2, 1);
      g.beginPath();
      g.moveTo(0, py - 7 * sy);
      g.lineTo(pw, py);
      g.lineTo(pw * 0.78, py + 8 * sy);
      g.lineTo(0, py + 4 * sy);
      g.lineTo(-pw * 0.78, py + 8 * sy);
      g.lineTo(-pw, py);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }
  }

  // 6. Compound Eyes
  if (plan.eyes > 0) {
    const eyeR = 3.8 + plan.eyes * 1.25;
    const stalkX = (8 + plan.eyes * 2.2) * sx;
    const stalkY = (-18 - plan.eyes * 1.6) * sy;
    for (const side of [-1, 1]) {
      g.lineStyle(2.2, 0x7ef9f3, 1);
      g.beginPath();
      g.moveTo(side * 5 * sx, -14 * sy);
      g.lineTo(side * stalkX, stalkY);
      g.strokePath();

      g.fillStyle(0xfff5b8, 1);
      g.lineStyle(1.4, 0x123d49, 1);
      g.fillCircle(side * stalkX, stalkY, eyeR);
      g.strokeCircle(side * stalkX, stalkY, eyeR);

      g.fillStyle(0x07222b, 1);
      g.fillCircle(side * stalkX, stalkY - 0.8, eyeR * 0.4);
    }
  } else {
    g.fillStyle(0x07222b, 1);
    g.fillCircle(-4.5, -16 * sy, 2);
    g.fillCircle(4.5, -16 * sy, 2);
  }

  // 7. Shell Tuck defensive ring
  if (tucked) {
    g.lineStyle(3, plan.shell > 0 ? 0xf5b942 : 0x9bc5ca, 0.85);
    g.strokeCircle(0, 0, 31 + plan.shell * 2);
    g.fillStyle(plan.shell > 0 ? 0xf5b942 : 0x9bc5ca, 0.14);
    g.fillCircle(0, 0, 31 + plan.shell * 2);
  }
}
