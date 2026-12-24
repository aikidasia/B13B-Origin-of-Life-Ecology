import type { SpeciesId, Specimen } from './types';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * c);
  const g = Math.round(ag + (bg - ag) * c);
  const bl = Math.round(ab + (bb - ab) * c);
  return `rgb(${r}, ${g}, ${bl})`;
}

/**
 * Draws a crisp 2D botanical/zoological vector illustration of a specimen,
 * smoothly morphing anatomy, color, and extreme mutations from its 3 traits.
 */
export function drawSpecimenVector(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  speciesId: SpeciesId,
  specimen: Specimen,
  time = 0
): void {
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // Subtle botanical specimen plate backdrop (archival paper circle + crosshair)
  const cx = w * 0.5;
  const cy = h * 0.52;
  const plateR = Math.min(w, h) * 0.43;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, plateR, 0, Math.PI * 2);
  ctx.fillStyle = specimen.sterile ? '#E5E0D5' : '#FAF6EB';
  ctx.fill();
  ctx.strokeStyle = specimen.sterile ? 'rgba(130, 118, 104, 0.4)' : 'rgba(45, 106, 79, 0.22)';
  ctx.lineWidth = 1.25;
  ctx.setLineDash([4, 3]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Fine drafting ticks at N/E/S/W
  ctx.strokeStyle = 'rgba(28, 43, 34, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * (plateR - 4), cy + Math.sin(ang) * (plateR - 4));
    ctx.lineTo(cx + Math.cos(ang) * (plateR + 4), cy + Math.sin(ang) * (plateR + 4));
    ctx.stroke();
  }
  ctx.restore();

  if (specimen.sterile) {
    ctx.globalAlpha = 0.62;
  }

  if (speciesId === 'corn') {
    drawCorn(ctx, cx, cy, plateR, specimen, time);
  } else if (speciesId === 'dog') {
    drawDog(ctx, cx, cy, plateR, specimen, time);
  } else {
    drawBrassica(ctx, cx, cy, plateR, specimen, time);
  }

  // Sterile overlay mark (cracked helix / X)
  if (specimen.sterile) {
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = '#B5332A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - plateR * 0.35, cy - plateR * 0.35);
    ctx.lineTo(cx + plateR * 0.35, cy + plateR * 0.35);
    ctx.moveTo(cx + plateR * 0.35, cy - plateR * 0.35);
    ctx.lineTo(cx - plateR * 0.35, cy + plateR * 0.35);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCorn(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  sp: Specimen,
  time: number
): void {
  const plump = sp.traits[0] / 100; // kernel fullness & row count
  const cob = sp.traits[1] / 100;   // length & width of cob
  const sweet = sp.traits[2] / 100; // stony brown -> honey gold + silky tassel

  const brittleCob = sp.traits[1] > 92;
  const bursting = sp.traits[0] > 92;
  const sugarRot = sp.traits[2] > 92;

  const ink = '#1C2B22';
  const sway = Math.sin(time * 2.1 + sp.seed) * 0.03;

  ctx.save();
  ctx.translate(cx, cy + r * 0.14);
  ctx.rotate(brittleCob ? 0.24 + sway : sway);

  // Stalk stem
  const stalkH = r * 0.42;
  const stalkW = lerp(3.5, 9, cob);
  ctx.fillStyle = lerpColor('#6B7A47', '#4E8C57', cob);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-stalkW * 0.5, r * 0.25, stalkW, stalkH, 3);
  ctx.fill();
  ctx.stroke();

  // Brittle stalk snap crack
  if (brittleCob) {
    ctx.strokeStyle = '#B5332A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-stalkW, r * 0.42);
    ctx.lineTo(0, r * 0.37);
    ctx.lineTo(stalkW, r * 0.46);
    ctx.stroke();
  }

  // Cob dimensions
  const cobH = lerp(r * 0.72, r * 1.28, cob) * (brittleCob ? 1.12 : 1);
  const cobW = lerp(r * 0.16, r * 0.54, cob * 0.55 + plump * 0.45);
  const topY = -cobH * 0.62;
  const botY = cobH * 0.38;

  // Back husk leaves
  const huskColor = lerpColor('#7A8B52', '#3F8252', cob);
  const huskLight = lerpColor('#9AAB6B', '#68AD73', cob);
  const drawHusk = (dir: number, spread: number, lenScale: number) => {
    ctx.beginPath();
    ctx.moveTo(0, botY + 4);
    ctx.quadraticCurveTo(
      dir * (cobW * 1.15 + spread * r * 0.25),
      lerp(botY, topY, 0.35),
      dir * (cobW * 0.9 + spread * r * 0.38),
      lerp(botY, topY, 0.65 * lenScale)
    );
    ctx.quadraticCurveTo(
      dir * (cobW * 0.45),
      lerp(botY, topY, 0.48),
      0,
      botY - 4
    );
    ctx.closePath();
    ctx.fillStyle = spread > 0.5 ? huskLight : huskColor;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  };

  drawHusk(-1, 0.85, 0.95);
  drawHusk(1, 0.85, 0.92);

  // Silky tassels at top (grow fuller and warmer with sweetness)
  const silkCount = Math.round(lerp(2, 9, sweet));
  ctx.strokeStyle = lerpColor('#8D7F5E', '#E3A73B', sweet);
  ctx.lineWidth = 1.25;
  for (let i = 0; i < silkCount; i++) {
    const u = silkCount === 1 ? 0 : (i / (silkCount - 1)) * 2 - 1;
    ctx.beginPath();
    ctx.moveTo(u * cobW * 0.22, topY + 2);
    ctx.quadraticCurveTo(
      u * cobW * 0.75 + Math.sin(time * 2.5 + i) * 3,
      topY - r * 0.18,
      u * cobW * 1.15,
      topY - r * lerp(0.12, 0.28, sweet)
    );
    ctx.stroke();
  }

  // Cob core silhouette
  ctx.beginPath();
  ctx.ellipse(0, (topY + botY) * 0.5, cobW * 0.52, cobH * 0.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = lerpColor('#8E8265', '#C89828', sweet);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Kernels: Teosinte has 1-2 sparse columns of hard triangular seeds; Sweet Corn has 4-7 dense rows of plump golden kernels
  const cols = Math.max(1, Math.round(lerp(1, 6, plump * 0.65 + cob * 0.35)));
  const rows = Math.max(5, Math.round(lerp(6, 11, cob * 0.6 + plump * 0.4)));
  const kernelFill = lerpColor('#6D6249', '#F4C44E', sweet);
  const kernelHi = lerpColor('#9A8E6F', '#FFF0A8', sweet);

  for (let row = 0; row < rows; row++) {
    const v = (row + 0.5) / rows;
    const y = lerp(topY + 5, botY - 5, v);
    // Taper width along cob ellipse
    const taper = Math.sin(v * Math.PI);
    const rowHalfW = cobW * 0.46 * (0.35 + 0.65 * taper);
    const rowCols = Math.max(1, Math.round(cols * (0.45 + 0.55 * taper)));

    for (let col = 0; col < rowCols; col++) {
      const u = rowCols === 1 ? 0 : (col / (rowCols - 1)) * 2 - 1;
      const x = u * rowHalfW * 0.82;
      const kw = lerp(4.2, (cobW / Math.max(2, cols)) * 1.12, plump) * (bursting ? 1.22 : 1);
      const kh = (cobH / rows) * lerp(0.74, 0.96, plump) * (bursting ? 1.16 : 1);

      ctx.fillStyle = (row + col) % 3 === 0 ? kernelHi : kernelFill;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.1;

      if (plump < 0.28) {
        // Hard triangular teosinte seed case
        ctx.beginPath();
        ctx.moveTo(x, y - kh * 0.55);
        ctx.lineTo(x + kw * 0.55, y + kh * 0.45);
        ctx.lineTo(x - kw * 0.55, y + kh * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Plump rounded corn kernel
        ctx.beginPath();
        ctx.roundRect(x - kw * 0.5, y - kh * 0.48, kw, kh * 0.96, Math.min(kw, kh) * 0.42);
        ctx.fill();
        ctx.stroke();

        // Sweet glossy highlight
        if (sweet > 0.45) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.beginPath();
          ctx.ellipse(x - kw * 0.14, y - kh * 0.14, kw * 0.15, kh * 0.14, -0.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Bursting kernel crack marks
      if (bursting && (row + col) % 4 === 0) {
        ctx.strokeStyle = '#B5332A';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - kw * 0.25, y - kh * 0.15);
        ctx.lineTo(x + kw * 0.2, y + kh * 0.2);
        ctx.stroke();
      }
    }
  }

  // Front hugging husk petals
  drawHusk(-1, 0.22, 0.55);
  drawHusk(1, 0.22, 0.52);

  // Sugar-rot syrupy drops & tiny pests
  if (sugarRot) {
    ctx.fillStyle = '#D97706';
    for (let i = 0; i < 3; i++) {
      const dx = (i - 1) * cobW * 0.55;
      const dy = botY + 8 + ((time * 18 + i * 7) % 10);
      ctx.beginPath();
      ctx.arc(dx, dy, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Tiny buzzing dots
    ctx.fillStyle = '#1C2B22';
    for (let i = 0; i < 3; i++) {
      const ang = time * 3.5 + i * 2.1;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * (cobW * 0.95), topY + 12 + Math.sin(ang * 1.4) * 14, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawDog(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  sp: Specimen,
  time: number
): void {
  const tame = sp.traits[0] / 100;    // floppy ears, round eyes, piebald patches, soft muzzle
  const endure = sp.traits[1] / 100;  // thick winter ruff, curled sled tail, sturdy chest
  const herd = sp.traits[2] / 100;    // collie blaze, alert collar markings

  const napper = sp.traits[0] > 92;
  const zoomies = sp.traits[1] > 92;
  const circler = sp.traits[2] > 92;

  const ink = '#1C2B22';
  const baseCoat = lerpColor('#76736C', '#C48A52', tame * 0.7 + herd * 0.3);
  const darkCoat = lerpColor('#4D4B46', '#3A322C', herd * 0.75 + endure * 0.25);
  const creamCoat = lerpColor('#B7B2A6', '#F8F2E4', tame * 0.65 + endure * 0.35);

  ctx.save();
  const jitterX = zoomies ? Math.sin(time * 28) * 3.5 : 0;
  ctx.translate(cx + jitterX, cy + r * 0.08);

  // Tail (low tense wolf tail -> plush curled wagging sled tail)
  const wag = Math.sin(time * (zoomies ? 14 : 4.2) + sp.seed) * lerp(0.05, 0.28, tame);
  ctx.save();
  ctx.translate(r * 0.34, r * 0.14);
  ctx.rotate(lerp(0.65, -0.75, endure * 0.55 + tame * 0.45) + wag);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  const tailW = lerp(5, 13, endure);
  ctx.quadraticCurveTo(r * 0.28, -r * lerp(0.05, 0.42, endure), r * 0.12, -r * lerp(0.18, 0.54, endure));
  ctx.quadraticCurveTo(r * 0.02, -r * lerp(0.1, 0.28, endure), 0, tailW * 0.55);
  ctx.closePath();
  ctx.fillStyle = endure > 0.5 ? creamCoat : darkCoat;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Body & chest (sleek lean wolf -> deep sturdy sled chest)
  const bodyRx = r * lerp(0.36, 0.42, endure);
  const bodyRy = r * lerp(0.24, 0.3, endure);
  ctx.beginPath();
  ctx.ellipse(r * 0.06, r * 0.18, bodyRx, bodyRy, -0.06, 0, Math.PI * 2);
  ctx.fillStyle = baseCoat;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  // Winter sled ruff / herding white collar
  if (endure > 0.35 || herd > 0.35) {
    ctx.beginPath();
    ctx.ellipse(-r * 0.12, r * 0.12, r * lerp(0.16, 0.26, endure), r * lerp(0.18, 0.25, endure), 0.25, 0, Math.PI * 2);
    ctx.fillStyle = creamCoat;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Piebald / herding saddle patch
  if (tame > 0.45 || herd > 0.45) {
    ctx.beginPath();
    ctx.ellipse(r * 0.18, r * 0.12, r * 0.18, r * 0.13, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = darkCoat;
    ctx.fill();
  }

  // Legs
  const legSpread = zoomies ? Math.sin(time * 22) * 5 : 0;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.fillStyle = creamCoat;
  const legPositions = [-r * 0.16 - legSpread * 0.4, -r * 0.04 + legSpread * 0.4, r * 0.22 - legSpread * 0.4, r * 0.32 + legSpread * 0.4];
  for (let i = 0; i < 4; i++) {
    const lx = legPositions[i];
    const lw = lerp(6, 9, endure);
    ctx.beginPath();
    ctx.roundRect(lx - lw * 0.5, r * 0.32, lw, r * 0.26, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Head position
  const hx = -r * 0.2;
  const hy = -r * 0.16 + (napper ? r * 0.12 : 0);

  // Ears: sharp upright wolf triangles -> soft floppy dog ears!
  const drawEar = (side: number) => {
    ctx.save();
    ctx.translate(hx + side * r * 0.18, hy - r * 0.18);
    ctx.beginPath();
    if (tame < 0.45) {
      // Pointed wolf ear, gradually tilting outward
      const tilt = lerp(0, side * 0.45, tame / 0.45);
      ctx.rotate(tilt);
      ctx.moveTo(-r * 0.08, r * 0.04);
      ctx.lineTo(side * r * 0.04, -r * 0.28);
      ctx.lineTo(r * 0.1, r * 0.04);
      ctx.closePath();
    } else {
      // Floppy rounded dog ear folding down with tameness
      const flop = (tame - 0.45) / 0.55;
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(
        side * r * lerp(0.18, 0.26, flop),
        -r * lerp(0.14, 0.02, flop),
        side * r * lerp(0.14, 0.22, flop),
        r * lerp(0.08, 0.28, flop)
      );
      ctx.quadraticCurveTo(side * r * 0.04, r * lerp(0.14, 0.22, flop), -side * r * 0.04, r * 0.04);
      ctx.closePath();
    }
    ctx.fillStyle = darkCoat;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  };

  drawEar(-1);
  drawEar(1);

  // Head shape (angular wolf -> rounder friendly dog cranium)
  const headRx = r * lerp(0.24, 0.29, tame);
  const headRy = r * lerp(0.22, 0.26, tame);
  ctx.beginPath();
  ctx.ellipse(hx, hy, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.fillStyle = baseCoat;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  // Herding collie forehead blaze
  if (herd > 0.35) {
    ctx.beginPath();
    ctx.moveTo(hx, hy - headRy * 0.92);
    ctx.lineTo(hx + r * 0.06, hy + r * 0.04);
    ctx.lineTo(hx - r * 0.06, hy + r * 0.04);
    ctx.closePath();
    ctx.fillStyle = creamCoat;
    ctx.fill();
  }

  // Muzzle (long narrow wolf snout -> shorter softer dog muzzle)
  const muzzleLen = r * lerp(0.26, 0.16, tame);
  ctx.beginPath();
  ctx.ellipse(hx - muzzleLen * 0.52, hy + r * 0.08, muzzleLen * 0.65, r * 0.11, 0, 0, Math.PI * 2);
  ctx.fillStyle = creamCoat;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Nose
  ctx.beginPath();
  ctx.ellipse(hx - muzzleLen * 1.02, hy + r * 0.05, r * 0.06, r * 0.045, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1C2B22';
  ctx.fill();

  // Mouth (fierce straight wolf line -> happy smiling dog curve)
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(hx - muzzleLen * 0.9, hy + r * 0.13);
  if (tame > 0.5) {
    ctx.quadraticCurveTo(hx - muzzleLen * 0.45, hy + r * 0.2, hx - muzzleLen * 0.15, hy + r * 0.12);
  } else {
    ctx.lineTo(hx - muzzleLen * 0.2, hy + r * 0.13);
  }
  ctx.stroke();

  // Eyes (amber slanted wolf eye -> warm dark round dog eye, or sleeping arcs if Napper!)
  const ex = hx - r * 0.08;
  const ey = hy - r * 0.04;
  if (napper) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Floating Zzz
    ctx.fillStyle = '#B5332A';
    ctx.font = 'bold 11px SpaceMono, monospace';
    const floatY = (time * 12) % 12;
    ctx.fillText('Zzz', hx + r * 0.18, hy - r * 0.34 - floatY * 0.5);
  } else {
    ctx.beginPath();
    ctx.ellipse(ex, ey, r * lerp(0.05, 0.062, tame), r * lerp(0.032, 0.062, tame), lerp(-0.22, 0, tame), 0, Math.PI * 2);
    ctx.fillStyle = lerpColor('#E0A82E', '#2B1F19', tame);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    // Eye sparkle
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex - 1.5, ey - 1.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Extreme visual cues: Zoomie speed lines or Circler arrows
  if (zoomies) {
    ctx.strokeStyle = '#B5332A';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      const ly = -r * 0.05 + i * 11;
      ctx.beginPath();
      ctx.moveTo(r * 0.48, ly);
      ctx.lineTo(r * 0.72, ly);
      ctx.stroke();
    }
  }
  if (circler) {
    ctx.strokeStyle = '#B5332A';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(0, -r * 0.45, r * 0.22, time * 2, time * 2 + Math.PI * 1.45);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

function drawBrassica(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  sp: Specimen,
  time: number
): void {
  const kale = sp.traits[0] / 100;     // Leaf frill
  const broc = sp.traits[1] / 100;     // Floret dome
  const cabb = sp.traits[2] / 100;     // Tight central head

  const frillTangle = sp.traits[0] > 92;
  const boltedCrown = sp.traits[1] > 92;
  const stoneHead = sp.traits[2] > 92;

  const ink = '#1C2B22';
  const sway = Math.sin(time * 1.9 + sp.seed) * 0.025;

  ctx.save();
  ctx.translate(cx, cy + r * 0.28);
  ctx.rotate(sway);

  // Main stalk (thickens for broccoli/kale, shortens for cabbage)
  const stalkW = lerp(5, 18, Math.max(broc, kale * 0.6));
  const stalkH = r * lerp(0.55, 0.28, cabb);
  ctx.fillStyle = lerpColor('#7A9B56', '#4E8F5B', Math.max(kale, broc));
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-stalkW * 0.5, -stalkH * 0.4, stalkW, stalkH, 4);
  ctx.fill();
  ctx.stroke();

  // Outer leaves (morph into dramatic ruffled Kale rosettes as kale increases!)
  const leafCount = Math.round(lerp(4, 10, kale));
  const leafLen = r * lerp(0.38, 0.78, kale);
  const leafFill = lerpColor('#6E9B5C', '#1F6347', kale);

  for (let i = 0; i < leafCount; i++) {
    const t = leafCount === 1 ? 0 : i / (leafCount - 1);
    const angle = lerp(-Math.PI * 0.88, -Math.PI * 0.12, t);
    ctx.save();
    ctx.translate(0, -stalkH * 0.25);
    ctx.rotate(angle + Math.PI * 0.5);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    const frillAmp = lerp(1.5, 9.5, kale) * (frillTangle ? 1.45 : 1);
    const steps = 8;
    // Left scalloped edge
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      const wOff = Math.sin(u * Math.PI) * r * lerp(0.11, 0.22, kale) + Math.sin(u * Math.PI * 5) * frillAmp * 0.45;
      ctx.lineTo(-wOff, -u * leafLen);
    }
    // Right scalloped edge back
    for (let s = steps; s >= 1; s--) {
      const u = s / steps;
      const wOff = Math.sin(u * Math.PI) * r * lerp(0.11, 0.22, kale) + Math.sin(u * Math.PI * 5) * frillAmp * 0.45;
      ctx.lineTo(wOff, -u * leafLen);
    }
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? leafFill : lerpColor(leafFill, '#52B788', 0.3);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Central leaf midrib vein
    ctx.strokeStyle = 'rgba(245, 240, 228, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -leafLen * 0.82);
    ctx.stroke();
    ctx.restore();
  }

  // Broccoli floret dome (emerges when broc > 0.25)
  if (broc > 0.22) {
    const domeR = r * lerp(0.16, 0.52, broc) * (boltedCrown ? 1.15 : 1);
    const domeY = -stalkH * 0.45 - domeR * 0.45;
    const florets = Math.round(lerp(5, 15, broc));
    for (let i = 0; i < florets; i++) {
      const ang = lerp(-Math.PI * 0.95, -Math.PI * 0.05, i / Math.max(1, florets - 1));
      const dist = domeR * (i % 2 === 0 ? 0.65 : 0.34);
      const fx = Math.cos(ang) * dist;
      const fy = domeY + Math.sin(ang) * dist * 0.72;
      const fr = domeR * lerp(0.28, 0.38, broc);
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? '#2D6A4F' : '#1E513A';
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
    // Split crack if bolted mega-crown
    if (boltedCrown) {
      ctx.strokeStyle = '#B5332A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, domeY - domeR * 0.65);
      ctx.lineTo(-5, domeY - domeR * 0.2);
      ctx.lineTo(4, domeY + domeR * 0.2);
      ctx.stroke();
    }
  }

  // Cabbage / Cauliflower tight head (emerges when cabb > 0.25)
  if (cabb > 0.24) {
    const headR = r * lerp(0.16, 0.48, cabb);
    const headY = -stalkH * 0.38 - headR * 0.42;
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.fillStyle = lerpColor('#A7D397', '#DCEFD0', cabb);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Layered folded cabbage leaf arcs
    ctx.strokeStyle = '#3B7A57';
    ctx.lineWidth = 1.4;
    for (let l = 0; l < 3; l++) {
      const lr = headR * (0.82 - l * 0.22);
      ctx.beginPath();
      ctx.arc(l * 2 - 2, headY, lr, -Math.PI * 0.75 + l * 0.4, Math.PI * 0.45 + l * 0.3);
      ctx.stroke();
    }
    if (stoneHead) {
      ctx.strokeStyle = '#B5332A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-headR * 0.4, headY - headR * 0.3);
      ctx.lineTo(0, headY);
      ctx.lineTo(headR * 0.35, headY - headR * 0.15);
      ctx.moveTo(0, headY);
      ctx.lineTo(-headR * 0.1, headY + headR * 0.45);
      ctx.stroke();
    }
  }

  // Wild Mustard small yellow 4-petal flowers (prominent when wild, fade as domesticated)
  const wildness = 1 - Math.max(kale, broc, cabb);
  if (wildness > 0.22) {
    const flowers = Math.max(2, Math.round(wildness * 6));
    for (let i = 0; i < flowers; i++) {
      const fx = (i - (flowers - 1) * 0.5) * r * 0.22;
      const fy = -stalkH * 0.65 - Math.abs(Math.sin(i * 1.7 + sp.seed)) * r * 0.28;
      ctx.fillStyle = '#F2C94C';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 0.9;
      for (let p = 0; p < 4; p++) {
        const ang = (p * Math.PI) / 2 + 0.4;
        ctx.beginPath();
        ctx.ellipse(fx + Math.cos(ang) * 4, fy + Math.sin(ang) * 4, 3.2, 2.1, ang, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}
