import Phaser from 'phaser';
import { SOLUTIONS, SOLUTION_ORDER } from './data';
import type { SolutionId } from '../types';

function makeCanvasTex(
  scene: Phaser.Scene,
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, size, size);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  draw(ctx, size);
  ctx.restore();
  tex.refresh();
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  sides: number,
  rot = -Math.PI / 2,
): void {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rot + (i * Math.PI * 2) / sides;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawCrabSilhouette(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Broad hexagonal carapace
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.56, cy - r * 0.08);
  ctx.lineTo(cx - r * 0.34, cy - r * 0.42);
  ctx.lineTo(cx + r * 0.34, cy - r * 0.42);
  ctx.lineTo(cx + r * 0.56, cy - r * 0.08);
  ctx.lineTo(cx + r * 0.40, cy + r * 0.32);
  ctx.lineTo(cx - r * 0.40, cy + r * 0.32);
  ctx.closePath();
  ctx.fill();

  // Eye stalks
  ctx.lineWidth = r * 0.1;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * r * 0.18, cy - r * 0.38);
    ctx.lineTo(cx + dir * r * 0.24, cy - r * 0.54);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + dir * r * 0.25, cy - r * 0.56, r * 0.075, 0, Math.PI * 2);
    ctx.fill();
  }

  // Twin chelae (claws) curving up
  ctx.lineWidth = r * 0.12;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * r * 0.46, cy - r * 0.2);
    ctx.lineTo(cx + dir * r * 0.72, cy - r * 0.44);
    ctx.lineTo(cx + dir * r * 0.56, cy - r * 0.68);
    ctx.stroke();

    // Pincer crescent
    ctx.beginPath();
    ctx.arc(cx + dir * r * 0.54, cy - r * 0.68, r * 0.19, dir === -1 ? 0.5 : Math.PI - 0.5, dir === -1 ? Math.PI * 1.65 : Math.PI * 2.5, dir === 1);
    ctx.fill();
  }

  // 3 pairs of side-stepping legs
  ctx.lineWidth = r * 0.095;
  const legYs = [-0.02, 0.14, 0.28];
  const legSpans = [0.84, 0.88, 0.74];
  for (let i = 0; i < 3; i++) {
    for (const dir of [-1, 1]) {
      const y0 = cy + r * legYs[i];
      ctx.beginPath();
      ctx.moveTo(cx + dir * r * 0.42, y0);
      ctx.lineTo(cx + dir * r * (legSpans[i] - 0.12), y0 + r * 0.05);
      ctx.lineTo(cx + dir * r * legSpans[i], y0 + r * 0.28);
      ctx.stroke();
    }
  }
}

function drawTorpedoSilhouette(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  // Streamlined fuselage facing right
  ctx.moveTo(cx + r * 0.82, cy);
  ctx.quadraticCurveTo(cx + r * 0.42, cy - r * 0.36, cx - r * 0.18, cy - r * 0.26);
  ctx.lineTo(cx - r * 0.62, cy - r * 0.08);
  // Lunate tail fin
  ctx.lineTo(cx - r * 0.86, cy - r * 0.46);
  ctx.quadraticCurveTo(cx - r * 0.72, cy, cx - r * 0.86, cy + r * 0.46);
  ctx.lineTo(cx - r * 0.62, cy + r * 0.08);
  ctx.lineTo(cx - r * 0.18, cy + r * 0.26);
  ctx.quadraticCurveTo(cx + r * 0.42, cy + r * 0.36, cx + r * 0.82, cy);
  ctx.closePath();
  ctx.fill();

  // Dorsal stabilizer fin
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.16, cy - r * 0.24);
  ctx.lineTo(cx - r * 0.12, cy - r * 0.66);
  ctx.lineTo(cx - r * 0.24, cy - r * 0.22);
  ctx.closePath();
  ctx.fill();

  // Pectoral hydrofoil
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.24, cy + r * 0.2);
  ctx.lineTo(cx - r * 0.08, cy + r * 0.56);
  ctx.lineTo(cx - r * 0.16, cy + r * 0.2);
  ctx.closePath();
  ctx.fill();
}

function drawCameraEyeSilhouette(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, bg: string): void {
  // Almond optical chamber
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.84, cy);
  ctx.quadraticCurveTo(cx, cy - r * 0.74, cx + r * 0.84, cy);
  ctx.quadraticCurveTo(cx, cy + r * 0.74, cx - r * 0.84, cy);
  ctx.closePath();
  ctx.fill();

  // Inner sclera ring
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
  ctx.fill();

  // Iris + lens aperture
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
  ctx.fill();

  // Crisp specular lens glint
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx + r * 0.11, cy - r * 0.11, r * 0.095, 0, Math.PI * 2);
  ctx.fill();
}

function drawEcholocationSilhouette(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';

  // Stylized acoustic emitter head (left side)
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.68, cy - r * 0.52);
  ctx.lineTo(cx - r * 0.44, cy - r * 0.2);
  ctx.lineTo(cx - r * 0.26, cy - r * 0.2);
  ctx.lineTo(cx - r * 0.1, cy - r * 0.52);
  ctx.lineTo(cx - r * 0.14, cy + r * 0.1);
  ctx.quadraticCurveTo(cx - r * 0.36, cy + r * 0.42, cx - r * 0.62, cy + r * 0.1);
  ctx.closePath();
  ctx.fill();

  // Radiating concentric sonar arcs to the right
  ctx.lineWidth = r * 0.11;
  const radii = [0.28, 0.52, 0.76];
  for (const rad of radii) {
    ctx.beginPath();
    ctx.arc(cx - r * 0.06, cy, r * rad, -0.68, 0.68);
    ctx.stroke();
  }
}

function drawFlightSilhouette(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  // Swept geometric airfoil wings + keeled body
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.46); // beak/head
  ctx.lineTo(cx + r * 0.14, cy - r * 0.18);
  ctx.lineTo(cx + r * 0.86, cy - r * 0.44); // right wingtip
  ctx.lineTo(cx + r * 0.64, cy + r * 0.16);
  ctx.lineTo(cx + r * 0.16, cy + r * 0.1);
  ctx.lineTo(cx + r * 0.22, cy + r * 0.58); // tail flare right
  ctx.lineTo(cx, cy + r * 0.42);
  ctx.lineTo(cx - r * 0.22, cy + r * 0.58); // tail flare left
  ctx.lineTo(cx - r * 0.16, cy + r * 0.1);
  ctx.lineTo(cx - r * 0.64, cy + r * 0.16);
  ctx.lineTo(cx - r * 0.86, cy - r * 0.44); // left wingtip
  ctx.lineTo(cx - r * 0.14, cy - r * 0.18);
  ctx.closePath();
  ctx.fill();
}

function drawPressureGlyph(ctx: CanvasRenderingContext2D, id: SolutionId, cx: number, cy: number, r: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = r * 0.11;

  if (id === 'carcinization') {
    // Seafloor rocky bed + bidirectional sideways arrows
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.72, cy + r * 0.42);
    ctx.lineTo(cx - r * 0.42, cy + r * 0.18);
    ctx.lineTo(cx - r * 0.1, cy + r * 0.36);
    ctx.lineTo(cx + r * 0.26, cy + r * 0.14);
    ctx.lineTo(cx + r * 0.72, cy + r * 0.42);
    ctx.stroke();

    // Side-scuttling double arrow above
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.58, cy - r * 0.18);
    ctx.lineTo(cx + r * 0.58, cy - r * 0.18);
    ctx.moveTo(cx - r * 0.38, cy - r * 0.38);
    ctx.lineTo(cx - r * 0.58, cy - r * 0.18);
    ctx.lineTo(cx - r * 0.38, cy + r * 0.02);
    ctx.moveTo(cx + r * 0.38, cy - r * 0.38);
    ctx.lineTo(cx + r * 0.58, cy - r * 0.18);
    ctx.lineTo(cx + r * 0.38, cy + r * 0.02);
    ctx.stroke();
  } else if (id === 'torpedo') {
    // Three laminar flow current streamlines + chevron
    for (const dy of [-0.34, 0, 0.34]) {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.7, cy + r * dy);
      ctx.bezierCurveTo(
        cx - r * 0.2,
        cy + r * (dy - 0.16),
        cx + r * 0.2,
        cy + r * (dy + 0.16),
        cx + r * 0.65,
        cy + r * dy,
      );
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.42, cy - r * 0.22);
    ctx.lineTo(cx + r * 0.72, cy);
    ctx.lineTo(cx + r * 0.42, cy + r * 0.22);
    ctx.stroke();
  } else if (id === 'camera_eye') {
    // Focal light rays converging through a biconvex lens
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.18, r * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (const dy of [-0.38, 0, 0.38]) {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.74, cy + r * dy);
      ctx.lineTo(cx, cy + r * dy * 0.85);
      ctx.lineTo(cx + r * 0.72, cy);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx + r * 0.72, cy, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'echolocation') {
    // Crescent moon + dark echo waves
    ctx.beginPath();
    ctx.arc(cx - r * 0.32, cy - r * 0.08, r * 0.34, 0.4, Math.PI * 1.75);
    ctx.quadraticCurveTo(cx - r * 0.34, cy - r * 0.08, cx - r * 0.02, cy + r * 0.05);
    ctx.fill();
    for (const rad of [0.24, 0.48, 0.72]) {
      ctx.beginPath();
      ctx.arc(cx + r * 0.02, cy + r * 0.04, r * rad, -0.75, 0.75);
      ctx.stroke();
    }
  } else {
    // Upward thermal lift wind currents
    for (const dx of [-0.36, 0, 0.36]) {
      ctx.beginPath();
      ctx.moveTo(cx + r * dx, cy + r * 0.56);
      ctx.quadraticCurveTo(cx + r * (dx - 0.18), cy, cx + r * dx, cy - r * 0.54);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.28, cy - r * 0.28);
    ctx.lineTo(cx, cy - r * 0.62);
    ctx.lineTo(cx + r * 0.28, cy - r * 0.28);
    ctx.stroke();
  }
}

export function generateVectorTextures(scene: Phaser.Scene): void {
  const S = 128; // power-of-two for crisp WebGL mipmapping

  // 1. Convergent Geometric Silhouette Badges (for Trait Kits & Phylogenetic Tree)
  for (const id of SOLUTION_ORDER) {
    const sol = SOLUTIONS[id];
    makeCanvasTex(scene, `badge_${id}`, S, (ctx, s) => {
      const cx = s / 2;
      const cy = s / 2;
      const r = s * 0.44;

      // Distinct geometric badge backing per solution
      ctx.fillStyle = sol.lightHex;
      ctx.strokeStyle = sol.colorHex;
      ctx.lineWidth = 6;
      if (id === 'carcinization') {
        drawPolygon(ctx, cx, cy, r, 6, 0);
      } else if (id === 'torpedo') {
        drawPolygon(ctx, cx, cy, r, 4, 0); // diamond
      } else if (id === 'camera_eye') {
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
      } else if (id === 'echolocation') {
        drawPolygon(ctx, cx, cy, r, 8, Math.PI / 8); // octagon
      } else {
        drawPolygon(ctx, cx, cy, r, 5, -Math.PI / 2); // pentagon
      }
      ctx.fill();
      ctx.stroke();

      // Inner silhouette
      const ir = s * 0.29;
      if (id === 'carcinization') drawCrabSilhouette(ctx, cx, cy + 3, ir, sol.darkHex);
      else if (id === 'torpedo') drawTorpedoSilhouette(ctx, cx, cy, ir, sol.darkHex);
      else if (id === 'camera_eye') drawCameraEyeSilhouette(ctx, cx, cy, ir, sol.darkHex, sol.lightHex);
      else if (id === 'echolocation') drawEcholocationSilhouette(ctx, cx, cy, ir, sol.darkHex);
      else drawFlightSilhouette(ctx, cx, cy + 2, ir, sol.darkHex);
    });

    // 2. Selection Pressure Badges (circular drafting stamp)
    makeCanvasTex(scene, `pressure_${id}`, S, (ctx, s) => {
      const cx = s / 2;
      const cy = s / 2;
      const r = s * 0.43;

      ctx.fillStyle = '#FFFDF7';
      ctx.strokeStyle = sol.colorHex;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Subtle dashed inner measurement ring
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = sol.colorHex;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      drawPressureGlyph(ctx, id, cx, cy, s * 0.28, sol.darkHex);
    });
  }

  // 3. Fossil / Extinction icon (ammonite spiral)
  makeCanvasTex(scene, 'icon_fossil', S, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    ctx.fillStyle = '#E5DAC6';
    ctx.strokeStyle = '#6D5D4B';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ammonite spiral
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 5.2; a += 0.12) {
      const rad = 3 + a * 2.2;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });

  // 4. Neutral Ancestral Specimen icon (DNA/embryonic geometric bud)
  makeCanvasTex(scene, 'icon_ancestor', 64, (ctx, s) => {
    const cx = s / 2;
    const cy = s / 2;
    ctx.fillStyle = '#2C3A47';
    ctx.strokeStyle = '#C99A45';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Simple branching node glyph
    ctx.strokeStyle = '#F5EFE2';
    ctx.fillStyle = '#F5EFE2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 12);
    ctx.lineTo(cx, cy - 2);
    ctx.lineTo(cx - 10, cy - 11);
    ctx.moveTo(cx, cy - 2);
    ctx.lineTo(cx + 10, cy - 11);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 10, cy - 11, 3.5, 0, Math.PI * 2);
    ctx.arc(cx + 10, cy - 11, 3.5, 0, Math.PI * 2);
    ctx.arc(cx, cy + 12, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 5. Particle dot
  makeCanvasTex(scene, 'particle_dot', 32, (ctx, s) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.42, 0, Math.PI * 2);
    ctx.fill();
  });
}
