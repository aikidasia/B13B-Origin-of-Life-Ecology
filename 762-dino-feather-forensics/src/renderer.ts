import { CASES } from './cases';
import type {
  CaseDef,
  MelanosomeType,
  MixupStyle,
  ToolType,
  ZoneDef,
  ZoneRuntimeState,
} from './types';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'brush' | 'sparkle' | 'mixup' | 'mote';
}

export interface RenderContextState {
  caseDef: CaseDef;
  zoneStates: Record<string, ZoneRuntimeState>;
  selectedZoneId: string | null;
  hoveredZoneId: string | null;
  uvOn: boolean;
  activeTool: ToolType;
  pointerX: number;
  pointerY: number;
  time: number;
  caseComplete: boolean;
  completeAnim: number; // 0..1
  spectroAnim: number;  // 0..1
  screen: 'title' | 'playing' | 'gameover';
}

const SLAB_CROP = { x: 184, y: 16, w: 656, h: 480 };

export class StudioRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private deskImg: HTMLImageElement | null = null;
  private slabImg: HTMLImageElement | null = null;
  private dinoImgs: Record<string, HTMLImageElement> = {};
  private grayDinos: Record<string, HTMLCanvasElement> = {};

  private scratchCanvas: HTMLCanvasElement;
  private scratchCtx: CanvasRenderingContext2D;
  private mixupCanvas: HTMLCanvasElement;
  private mixupCtx: CanvasRenderingContext2D;

  public slabRect: Rect = { x: 40, y: 80, w: 540, h: 400 };
  public easelRect: Rect = { x: 620, y: 80, w: 580, h: 400 };
  public pinCoords: Record<string, { x: number; y: number; r: number }> = {};

  public particles: Particle[] = [];
  public assetsReady = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;

    this.scratchCanvas = document.createElement('canvas');
    this.scratchCanvas.width = 700;
    this.scratchCanvas.height = 500;
    this.scratchCtx = this.scratchCanvas.getContext('2d')!;

    this.mixupCanvas = document.createElement('canvas');
    this.mixupCanvas.width = 700;
    this.mixupCanvas.height = 500;
    this.mixupCtx = this.mixupCanvas.getContext('2d')!;

    this.resize();
  }

  async loadAssets(): Promise<void> {
    const loadImg = (src: string): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed to load ${src}`));
        img.src = src;
      });

    const [desk, slab, ...dinos] = await Promise.all([
      loadImg('assets/backgrounds/studio_desk.png'),
      loadImg('assets/sprites/fossil_slab_base.png'),
      ...CASES.map((c) => loadImg(c.spritePath)),
    ]);

    this.deskImg = desk;
    this.slabImg = slab;
    CASES.forEach((c, idx) => {
      this.dinoImgs[c.id] = dinos[idx];
      this.grayDinos[c.id] = this.buildGrayLizardPlate(dinos[idx], c);
    });
    this.assetsReady = true;
  }

  /** Pre-render a desaturated 1950s gray-lizard stereotype plate from the feathered sprite */
  private buildGrayLizardPlate(img: HTMLImageElement, caseDef: CaseDef): HTMLCanvasElement {
    const { x, y, w, h } = caseDef.spriteCrop;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d')!;
    g.drawImage(img, x, y, w, h, 0, 0, w, h);

    // Desaturate and tint to drab olive-slate gray
    const imgData = g.getImageData(0, 0, w, h);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      // Compress contrast slightly for matte 1950s museum plaster/lizard look
      const m = Math.min(220, Math.max(42, lum * 0.78 + 42));
      d[i] = Math.round(m * 0.92);
      d[i + 1] = Math.round(m * 0.96);
      d[i + 2] = Math.round(m * 0.89);
    }
    g.putImageData(imgData, 0, 0);

    // Overlay subtle scaly crosshatch clipped to silhouette
    g.globalCompositeOperation = 'source-atop';
    g.strokeStyle = 'rgba(42, 48, 42, 0.22)';
    g.lineWidth = 1.2;
    const step = 12;
    g.beginPath();
    for (let sx = -h; sx < w + h; sx += step) {
      g.moveTo(sx, 0);
      g.lineTo(sx + h * 0.65, h);
      g.moveTo(sx + h * 0.65, 0);
      g.lineTo(sx, h);
    }
    g.stroke();
    g.globalCompositeOperation = 'source-over';
    return c;
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
    this.computeLayout();
  }

  private computeLayout(): void {
    const compact = this.width < 920 || this.height < 500;
    const topSafe = compact ? 52 : 66;
    const bottomSafe = compact ? 124 : 158;
    const sidePad = compact ? 12 : 24;
    const gap = compact ? 12 : 22;

    const availW = Math.max(300, this.width - sidePad * 2 - gap);
    const availH = Math.max(180, this.height - topSafe - bottomSafe);

    const slabW = Math.floor(availW * 0.49);
    const easelW = availW - slabW;

    this.slabRect = {
      x: sidePad,
      y: topSafe,
      w: slabW,
      h: availH,
    };
    this.easelRect = {
      x: sidePad + slabW + gap,
      y: topSafe,
      w: easelW,
      h: availH,
    };
  }

  spawnZoneParticles(zone: ZoneDef, kind: 'brush' | 'mixup' | 'sparkle', onEasel: boolean): void {
    const baseRect = onEasel ? this.easelRect : this.slabRect;
    const cx = onEasel
      ? baseRect.x + baseRect.w * (zone.portraitMasks[0]?.cx ?? 0.5)
      : baseRect.x + baseRect.w * zone.slabX;
    const cy = onEasel
      ? baseRect.y + baseRect.h * (zone.portraitMasks[0]?.cy ?? 0.5)
      : baseRect.y + baseRect.h * zone.slabY;

    const palette =
      kind === 'brush'
        ? ['#eab854', '#d95d24', '#38bdf8', '#2b7a4b', '#f6eed9']
        : kind === 'mixup'
          ? ['#ff3b8d', '#a3e635', '#facc15', '#fb7185']
          : ['#22d3ee', '#a78bfa', '#f0abfc'];

    const count = kind === 'sparkle' ? 14 : 24;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 45 + Math.random() * 130;
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 26,
        y: cy + (Math.random() - 0.5) * 26,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (kind === 'brush' ? 20 : 10),
        size: kind === 'brush' ? 4 + Math.random() * 6 : 3 + Math.random() * 4,
        color: palette[i % palette.length],
        alpha: 1,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        kind,
      });
    }
  }

  updateParticles(dt: number, caseComplete: boolean): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind !== 'mote') {
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
      p.alpha = 1 - p.life / p.maxLife;
    }

    // Floating jungle sunlight motes on completed easel
    if (caseComplete && this.particles.length < 70 && Math.random() < dt * 16) {
      this.particles.push({
        x: this.easelRect.x + Math.random() * this.easelRect.w,
        y: this.easelRect.y + 30 + Math.random() * (this.easelRect.h - 40),
        vx: 10 + Math.random() * 18,
        vy: -8 - Math.random() * 14,
        size: 2 + Math.random() * 3,
        color: Math.random() > 0.4 ? '#fde68a' : '#bef264',
        alpha: 0.85,
        life: 0,
        maxLife: 1.8 + Math.random() * 1.4,
        kind: 'mote',
      });
    }
  }

  hitTestZone(px: number, py: number): string | null {
    let bestId: string | null = null;
    let bestDist = Infinity;
    for (const [id, pin] of Object.entries(this.pinCoords)) {
      const dx = px - pin.x;
      const dy = py - pin.y;
      const dist = Math.hypot(dx, dy);
      const hitR = Math.max(pin.r + 14, 28);
      if (dist <= hitR && dist < bestDist) {
        bestDist = dist;
        bestId = id;
      }
    }
    return bestId;
  }

  render(state: RenderContextState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Warm Walnut Studio Desk Backdrop
    this.drawDeskBackdrop(ctx);

    // 2. Left Stage: Fossil Slab, Articulated Skeleton, UV Fluorescence, Pins, Inset Lens
    this.drawFossilStage(ctx, state);

    // 3. Right Stage: Paleo-Artist Portrait Easel
    this.drawPortraitEasel(ctx, state);

    // 4. Particles
    this.drawParticles(ctx);

    ctx.restore();
  }

  private drawDeskBackdrop(ctx: CanvasRenderingContext2D): void {
    if (this.deskImg) {
      // Cover-fit desk image
      const iw = this.deskImg.width;
      const ih = this.deskImg.height;
      const scale = Math.max(this.width / iw, this.height / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(this.deskImg, (this.width - dw) * 0.5, (this.height - dh) * 0.5, dw, dh);
    } else {
      ctx.fillStyle = '#3b2416';
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Subtle warm studio vignette
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.45,
      Math.min(this.width, this.height) * 0.2,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.72,
    );
    grad.addColorStop(0, 'rgba(255, 232, 185, 0.06)');
    grad.addColorStop(1, 'rgba(18, 10, 5, 0.48)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawFossilStage(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
    const r = this.slabRect;
    // Compute fitted limestone slab rect preserving aspect ratio
    const slabAspect = SLAB_CROP.w / SLAB_CROP.h;
    let sw = r.w;
    let sh = sw / slabAspect;
    if (sh > r.h) {
      sh = r.h;
      sw = sh * slabAspect;
    }
    const sx = r.x + (r.w - sw) * 0.5;
    const sy = r.y + (r.h - sh) * 0.5;
    const slabBox: Rect = { x: sx, y: sy, w: sw, h: sh };

    // Drop shadow under limestone slab
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    if (this.slabImg) {
      ctx.drawImage(
        this.slabImg,
        SLAB_CROP.x,
        SLAB_CROP.y,
        SLAB_CROP.w,
        SLAB_CROP.h,
        sx,
        sy,
        sw,
        sh,
      );
    } else {
      ctx.fillStyle = '#dec495';
      ctx.fillRect(sx, sy, sw, sh);
    }
    ctx.restore();

    // Small brass specimen tag at top-left of slab
    ctx.save();
    const tagText = `SLAB #${state.caseDef.caseNumber} · ${state.caseDef.shortName.toUpperCase()}`;
    ctx.font = '700 11px SpaceMono, monospace';
    const tw = ctx.measureText(tagText).width + 18;
    const tx = sx + 14;
    const ty = sy + 12;
    ctx.fillStyle = 'rgba(34, 21, 13, 0.86)';
    this.roundRect(ctx, tx, ty, tw, 22, 6);
    ctx.fill();
    ctx.strokeStyle = '#c9973b';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#f6eed9';
    ctx.fillText(tagText, tx + 9, ty + 15);
    ctx.restore();

    // Articulated mineralized dinosaur fossil skeleton on the limestone
    this.drawFossilSkeleton(ctx, slabBox, state.caseDef.skeletonPose, false);

    // UV Lamp Fluorescence Layer
    if (state.uvOn) {
      this.drawUvOverlay(ctx, slabBox, state);
    }

    // Update & draw numbered sample zone pins
    this.pinCoords = {};
    const pinR = this.width < 920 ? 14 : 16;
    for (const zone of state.caseDef.zones) {
      const px = sx + sw * zone.slabX;
      const py = sy + sh * zone.slabY;
      this.pinCoords[zone.id] = { x: px, y: py, r: pinR };
      const zState = state.zoneStates[zone.id];
      const isSelected = state.selectedZoneId === zone.id;
      const isHovered = state.hoveredZoneId === zone.id;
      this.drawZonePin(ctx, px, py, pinR, zone, zState, isSelected, isHovered, state.uvOn, state.time);
    }

    // Active Tool Inset Visuals (Microscope Lens / Spectroscope Readout / Quill Caliper)
    if (state.selectedZoneId) {
      const zone = state.caseDef.zones.find((z) => z.id === state.selectedZoneId);
      const pin = this.pinCoords[state.selectedZoneId];
      if (zone && pin) {
        if (state.activeTool === 'microscope') {
          this.drawMicroscopeInset(ctx, slabBox, pin, zone, state.time);
        } else if (state.activeTool === 'spectroscope') {
          this.drawSpectroscopeOverlay(ctx, slabBox, pin, zone, state.time, state.spectroAnim);
        } else if (state.activeTool === 'quill') {
          this.drawQuillCaliperOverlay(ctx, slabBox, pin, zone, state.time);
        }
      }
    }
  }

  private drawFossilSkeleton(
    ctx: CanvasRenderingContext2D,
    box: Rect,
    pose: CaseDef['skeletonPose'],
    isUvGlow: boolean,
  ): void {
    const px = (nx: number) => box.x + box.w * nx;
    const py = (ny: number) => box.y + box.h * ny;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (isUvGlow) {
      // Glowing fluorescent feather impressions & soft-tissue halos invisible under normal light!
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 16;

      if (pose === 'sinosauropteryx') {
        // Fluorescent ringed tail halo
        for (let i = 0; i < 9; i++) {
          const t = i / 8;
          const tx = px(0.14 + t * 0.30);
          const ty = py(0.49 + Math.sin(t * 2.5) * 0.03);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.55)' : 'rgba(56, 189, 248, 0.45)';
          ctx.beginPath();
          ctx.ellipse(tx, ty, box.w * 0.022, box.h * 0.055, -0.1, 0, Math.PI * 2);
          ctx.fill();
        }
        // Facial bandit mask UV contour
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(px(0.72), py(0.37), box.w * 0.055, box.h * 0.038, -0.15, 0, Math.PI * 2);
        ctx.stroke();
        // Dorsal fuzz halo
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.85)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(px(0.42), py(0.47));
        ctx.quadraticCurveTo(px(0.58), py(0.42), px(0.74), py(0.43));
        ctx.stroke();
        // Forelimb fuzz
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(px(0.69), py(0.56));
        ctx.lineTo(px(0.75), py(0.67));
        ctx.stroke();
      } else if (pose === 'microraptor') {
        // Diamond tail fan UV impression
        ctx.fillStyle = 'rgba(56, 189, 248, 0.42)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(px(0.11), py(0.42));
        ctx.quadraticCurveTo(px(0.22), py(0.32), px(0.36), py(0.44));
        ctx.quadraticCurveTo(px(0.23), py(0.54), px(0.11), py(0.42));
        ctx.fill();
        ctx.stroke();
        // Forelimb & hind-limb flight feather fans
        const drawFan = (ox: number, oy: number, ang: number, rad: number) => {
          ctx.strokeStyle = 'rgba(129, 140, 248, 0.85)';
          ctx.lineWidth = 2.4;
          for (let f = -3; f <= 3; f++) {
            const a = ang + f * 0.16;
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(ox + Math.cos(a) * rad, oy + Math.sin(a) * rad);
            ctx.stroke();
          }
        };
        drawFan(px(0.70), py(0.55), 1.05, box.w * 0.12);
        drawFan(px(0.53), py(0.58), 1.95, box.w * 0.12);
        // Glowing emerald quill knob dots along ulna
        ctx.fillStyle = '#34d399';
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.arc(px(0.68 + k * 0.015), py(0.55 + k * 0.022), 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Anchiornis: spiky glowing crest + spangled wing bars + tail plumes
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 3;
        for (let c = 0; c < 6; c++) {
          const a = -2.2 + c * 0.22;
          ctx.beginPath();
          ctx.moveTo(px(0.77), py(0.30));
          ctx.lineTo(px(0.77) + Math.cos(a) * box.w * 0.06, py(0.30) + Math.sin(a) * box.h * 0.1);
          ctx.stroke();
        }
        // Wing feather bars + quill knob dots
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        for (let f = 0; f < 7; f++) {
          const a = 0.45 + f * 0.14;
          ctx.beginPath();
          ctx.moveTo(px(0.64), py(0.51));
          ctx.lineTo(px(0.64) + Math.cos(a) * box.w * 0.15, py(0.51) + Math.sin(a) * box.h * 0.19);
          ctx.stroke();
        }
        ctx.fillStyle = '#34d399';
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.arc(px(0.64 + k * 0.022), py(0.51 + k * 0.015), 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
        // Tail plume outline
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(px(0.45), py(0.57));
        ctx.lineTo(px(0.14), py(0.72));
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Normal studio light: Mineralized dark-ochre fossilized skeleton embedded in sandstone
    const boneStroke = '#6d4c30';
    const boneHighlight = '#a47e56';

    const drawBone = (x1: number, y1: number, x2: number, y2: number, w: number) => {
      ctx.strokeStyle = boneStroke;
      ctx.lineWidth = w + 2.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = boneHighlight;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    // Tail spine
    const tailY = pose === 'anchiornis' ? 0.69 : pose === 'microraptor' ? 0.43 : 0.50;
    const hipX = 0.49;
    const hipY = pose === 'anchiornis' ? 0.56 : 0.53;
    const shoulderX = 0.66;
    const shoulderY = pose === 'anchiornis' ? 0.49 : 0.49;
    const headX = 0.72;
    const headY = pose === 'anchiornis' ? 0.35 : 0.37;

    // Vertebral column (tail -> hip -> shoulder -> neck -> skull)
    ctx.strokeStyle = boneStroke;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px(0.14), py(tailY));
    ctx.quadraticCurveTo(px(0.32), py((tailY + hipY) * 0.5 + 0.02), px(hipX), py(hipY));
    ctx.quadraticCurveTo(px(0.58), py(hipY - 0.04), px(shoulderX), py(shoulderY));
    ctx.quadraticCurveTo(px(0.73), py(0.42), px(headX - 0.02), py(headY + 0.01));
    ctx.stroke();

    // Small vertebrae notches
    ctx.fillStyle = boneHighlight;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const vx = px(0.15 + t * (shoulderX - 0.15));
      const vy = py(tailY + (shoulderY - tailY) * t + Math.sin(t * Math.PI) * 0.02);
      ctx.beginPath();
      ctx.arc(vx, vy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ribcage
    for (let r = 0; r < 6; r++) {
      const rx = px(0.52 + r * 0.024);
      const ry = py(0.51 - r * 0.004);
      drawBone(rx, ry, rx - 4, ry + box.h * 0.095, 2.2);
    }

    // Pelvis
    drawBone(px(hipX - 0.03), py(hipY), px(hipX + 0.03), py(hipY + 0.03), 4.5);

    // Hind legs
    drawBone(px(hipX), py(hipY + 0.01), px(hipX + 0.04), py(hipY + 0.14), 4);
    drawBone(px(hipX + 0.04), py(hipY + 0.14), px(hipX + 0.01), py(hipY + 0.24), 3);
    drawBone(px(hipX + 0.01), py(hipY + 0.24), px(hipX + 0.06), py(hipY + 0.26), 2.2);

    drawBone(px(hipX + 0.03), py(hipY + 0.02), px(hipX + 0.08), py(hipY + 0.13), 3.6);
    drawBone(px(hipX + 0.08), py(hipY + 0.13), px(hipX + 0.06), py(hipY + 0.23), 2.8);

    // Forelimbs / Wing bones
    const armLen = pose === 'sinosauropteryx' ? 0.08 : 0.14;
    drawBone(px(shoulderX), py(shoulderY + 0.02), px(shoulderX + 0.05), py(shoulderY + 0.09), 3.2);
    drawBone(
      px(shoulderX + 0.05),
      py(shoulderY + 0.09),
      px(shoulderX + 0.05 + armLen * 0.55),
      py(shoulderY + 0.09 + armLen * 0.65),
      2.6,
    );

    // Skull with orbit & jaw
    ctx.fillStyle = boneHighlight;
    ctx.strokeStyle = boneStroke;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(px(headX), py(headY), box.w * 0.048, box.h * 0.032, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Eye socket
    ctx.fillStyle = '#5a3d24';
    ctx.beginPath();
    ctx.arc(px(headX + 0.008), py(headY - 0.004), box.w * 0.012, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawUvOverlay(ctx: CanvasRenderingContext2D, slabBox: Rect, state: RenderContextState): void {
    ctx.save();
    // Clip to slab bounds
    this.roundRect(ctx, slabBox.x + 6, slabBox.y + 6, slabBox.w - 12, slabBox.h - 12, 14);
    ctx.clip();

    // Deep indigo UV ambient darkening
    ctx.fillStyle = 'rgba(20, 10, 48, 0.66)';
    ctx.fillRect(slabBox.x, slabBox.y, slabBox.w, slabBox.h);

    // Determine spotlight center (follows pointer inside slab, or selected pin / slab center)
    let spotX = slabBox.x + slabBox.w * 0.5;
    let spotY = slabBox.y + slabBox.h * 0.5;
    const pointerInSlab =
      state.pointerX >= slabBox.x &&
      state.pointerX <= slabBox.x + slabBox.w &&
      state.pointerY >= slabBox.y &&
      state.pointerY <= slabBox.y + slabBox.h;
    if (pointerInSlab) {
      spotX = state.pointerX;
      spotY = state.pointerY;
    } else if (state.selectedZoneId && this.pinCoords[state.selectedZoneId]) {
      spotX = this.pinCoords[state.selectedZoneId].x;
      spotY = this.pinCoords[state.selectedZoneId].y;
    }

    const spotR = Math.max(125, slabBox.w * 0.34);

    // Draw glowing fluorescent feather contours across the slab (brighter inside UV beam)
    ctx.save();
    ctx.globalAlpha = 0.42;
    this.drawFossilSkeleton(ctx, slabBox, state.caseDef.skeletonPose, true);
    ctx.restore();

    // Brighter focused UV beam clip
    ctx.save();
    ctx.beginPath();
    ctx.arc(spotX, spotY, spotR, 0, Math.PI * 2);
    ctx.clip();

    const beamGrad = ctx.createRadialGradient(spotX, spotY, 10, spotX, spotY, spotR);
    beamGrad.addColorStop(0, 'rgba(139, 92, 246, 0.28)');
    beamGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.14)');
    beamGrad.addColorStop(1, 'rgba(30, 14, 70, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(slabBox.x, slabBox.y, slabBox.w, slabBox.h);

    this.drawFossilSkeleton(ctx, slabBox, state.caseDef.skeletonPose, true);
    ctx.restore();

    // Subtle UV beam rim ring
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(spotX, spotY, spotR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  private drawZonePin(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    zone: ZoneDef,
    zState: ZoneRuntimeState,
    isSelected: boolean,
    isHovered: boolean,
    uvOn: boolean,
    time: number,
  ): void {
    ctx.save();
    const pulse = 1 + Math.sin(time * 4 + zone.index) * 0.08;

    // Outer halo ring
    if (isSelected || isHovered || zState.status === 'mixup') {
      ctx.beginPath();
      ctx.arc(x, y, (r + 7) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle =
        zState.status === 'mixup'
          ? '#ff5a36'
          : isSelected
            ? '#eab854'
            : uvOn
              ? '#38bdf8'
              : 'rgba(255, 243, 199, 0.85)';
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.stroke();
    }

    // Brass / status medallion
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (zState.status === 'verified') {
      ctx.fillStyle = '#2b7a4b';
    } else if (zState.status === 'mixup') {
      ctx.fillStyle = '#c84b31';
    } else if (isSelected) {
      ctx.fillStyle = '#eab854';
    } else {
      ctx.fillStyle = uvOn ? '#3b1e7a' : '#332013';
    }
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle =
      zState.status === 'verified'
        ? '#a7f3d0'
        : zState.status === 'mixup'
          ? '#fde047'
          : uvOn
            ? '#38bdf8'
            : '#eab854';
    ctx.stroke();

    // Symbol inside pin
    ctx.fillStyle = isSelected && zState.status === 'unscanned' ? '#1c1209' : '#fff9eb';
    ctx.font = `700 ${Math.round(r * 0.9)}px SpaceMono, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const glyph =
      zState.status === 'verified' ? '✓' : zState.status === 'mixup' ? '!' : String(zone.index);
    ctx.fillText(glyph, x, y + 0.5);

    // Compact label pill below pin when selected or hovered
    if (isSelected || isHovered) {
      ctx.font = '700 11px SpaceMono, monospace';
      const label = zState.status === 'mixup' ? `${zone.name} · MIXUP` : zone.name;
      const lw = ctx.measureText(label).width + 14;
      const lx = x - lw * 0.5;
      const ly = y + r + 7;
      ctx.fillStyle = 'rgba(28, 17, 10, 0.9)';
      this.roundRect(ctx, lx, ly, lw, 20, 6);
      ctx.fill();
      ctx.strokeStyle = zState.status === 'mixup' ? '#fb7185' : '#eab854';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#f6eed9';
      ctx.fillText(label, x, ly + 10.5);
    }

    ctx.restore();
  }

  private drawMicroscopeInset(
    ctx: CanvasRenderingContext2D,
    slabBox: Rect,
    pin: { x: number; y: number; r: number },
    zone: ZoneDef,
    time: number,
  ): void {
    const lensR = Math.min(54, Math.max(40, slabBox.w * 0.115));
    // Dock cleanly in bottom-left free corner (or bottom-right if pin is in bottom-left)
    const pinInBottomLeft =
      pin.x < slabBox.x + slabBox.w * 0.45 && pin.y > slabBox.y + slabBox.h * 0.52;
    const lx = pinInBottomLeft
      ? slabBox.x + slabBox.w - lensR - 18
      : slabBox.x + lensR + 18;
    const ly = slabBox.y + slabBox.h - lensR - 28;

    ctx.save();
    // Leader line from pin to brass eyepiece
    ctx.strokeStyle = '#eab854';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pin.x, pin.y);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.setLineDash([]);

    // Drop shadow behind eyepiece
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(lx, ly, lensR + 6, 0, Math.PI * 2);
    ctx.fillStyle = '#5c3c14';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Circular microscope field clip
    ctx.save();
    ctx.beginPath();
    ctx.arc(lx, ly, lensR, 0, Math.PI * 2);
    ctx.clip();

    // Microscope backlit parchment-amber or dark SEM background
    const bg = ctx.createRadialGradient(lx, ly, 4, lx, ly, lensR);
    if (zone.melanosome === 'iridescent') {
      bg.addColorStop(0, '#18243d');
      bg.addColorStop(1, '#0c1222');
    } else {
      bg.addColorStop(0, '#f4e8ce');
      bg.addColorStop(1, '#d2bc92');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(lx - lensR, ly - lensR, lensR * 2, lensR * 2);

    // Draw melanosome shapes deterministically
    this.drawMelanosomes(ctx, lx, ly, lensR, zone.melanosome, time);

    // Subtle optical reticle crosshairs
    ctx.strokeStyle =
      zone.melanosome === 'iridescent' ? 'rgba(148, 163, 184, 0.25)' : 'rgba(60, 40, 20, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx - lensR, ly);
    ctx.lineTo(lx + lensR, ly);
    ctx.moveTo(lx, ly - lensR);
    ctx.lineTo(lx, ly + lensR);
    ctx.stroke();

    // Glass highlight arc
    const glass = ctx.createLinearGradient(lx - lensR, ly - lensR, lx + lensR, ly + lensR);
    glass.addColorStop(0, 'rgba(255,255,255,0.28)');
    glass.addColorStop(0.4, 'rgba(255,255,255,0)');
    glass.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = glass;
    ctx.fillRect(lx - lensR, ly - lensR, lensR * 2, lensR * 2);

    ctx.restore();

    // Ornate double brass bezel
    ctx.strokeStyle = '#eab854';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(lx, ly, lensR + 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#7d571d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(lx, ly, lensR + 5, 0, Math.PI * 2);
    ctx.stroke();

    // Magnification caption plate below lens
    const cap =
      zone.melanosome === 'eumelanosome'
        ? '10,000× · SAUSAGE RODS'
        : zone.melanosome === 'phaeomelanosome'
          ? '10,000× · SPHERICAL'
          : zone.melanosome === 'banded_mix'
            ? '10,000× · BANDED SPHERES'
            : zone.melanosome === 'iridescent'
              ? '10,000× · FLAT PLATELETS'
              : '10,000× · BARRED B&W';
    ctx.font = '700 9.5px SpaceMono, monospace';
    const cw = ctx.measureText(cap).width + 12;
    ctx.fillStyle = 'rgba(28, 17, 10, 0.92)';
    this.roundRect(ctx, lx - cw * 0.5, ly + lensR + 6, cw, 18, 5);
    ctx.fill();
    ctx.strokeStyle = '#eab854';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#f6eed9';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cap, lx, ly + lensR + 15);

    ctx.restore();
  }

  private drawMelanosomes(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    type: MelanosomeType,
    time: number,
  ): void {
    const count = type === 'iridescent' ? 20 : 26;
    for (let i = 0; i < count; i++) {
      // Deterministic phyllotaxis-like spread
      const ang = i * 2.39996;
      const dist = Math.sqrt((i + 0.5) / count) * (r * 0.8);
      const driftX = Math.sin(time * 1.4 + i) * 1.4;
      const driftY = Math.cos(time * 1.2 + i * 1.3) * 1.4;
      const x = cx + Math.cos(ang) * dist + driftX;
      const y = cy + Math.sin(ang) * dist + driftY;

      if (type === 'eumelanosome') {
        // Sausage-shaped elongated dark rods
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang * 0.6);
        ctx.fillStyle = i % 3 === 0 ? '#1b1410' : '#362319';
        this.roundRect(ctx, -9, -3.2, 18, 6.4, 3.2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(-5, -1.6, 10, 1.4);
        ctx.restore();
      } else if (type === 'phaeomelanosome') {
        // Spherical rust-ginger globules
        const rad = 5.5 + (i % 3) * 1.1;
        const g = ctx.createRadialGradient(x - 1.5, y - 1.5, 1, x, y, rad);
        g.addColorStop(0, '#f59e0b');
        g.addColorStop(0.55, '#c8501c');
        g.addColorStop(1, '#7c2d12');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'banded_mix') {
        // Alternating vertical bands of ginger spheres and pale unpigmented cream zones
        const band = Math.floor((x - (cx - r)) / (r * 0.45)) % 2;
        if (band === 0) {
          const rad = 5.4;
          const g = ctx.createRadialGradient(x - 1.2, y - 1.2, 1, x, y, rad);
          g.addColorStop(0, '#fb923c');
          g.addColorStop(0.6, '#c84f1b');
          g.addColorStop(1, '#7c2d12');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(130, 104, 70, 0.45)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(x, y, 4.2, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (type === 'iridescent') {
        // Neatly stacked flat iridescent platelets with shifting blue-teal-violet sheen
        const row = Math.floor(i / 4);
        const col = i % 4;
        const px = cx - r * 0.52 + col * (r * 0.34) + (row % 2) * 6 + driftX * 0.4;
        const py = cy - r * 0.52 + row * (r * 0.25) + driftY * 0.4;
        const hue = 205 + Math.sin(time * 2.5 + col + row) * 38;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.18);
        ctx.fillStyle = `hsl(${hue}, 82%, 52%)`;
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1;
        this.roundRect(ctx, -12, -3.5, 24, 7, 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        // Spangled black & white barred feathers
        const stripe = Math.floor((y - (cy - r)) / (r * 0.38)) % 2;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(0.25);
        if (stripe === 0) {
          ctx.fillStyle = '#181d26';
          this.roundRect(ctx, -9, -3, 18, 6, 3);
          ctx.fill();
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1;
          this.roundRect(ctx, -8, -2.8, 16, 5.6, 2.8);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  private drawSpectroscopeOverlay(
    ctx: CanvasRenderingContext2D,
    slabBox: Rect,
    pin: { x: number; y: number; r: number },
    zone: ZoneDef,
    time: number,
    scanAnim: number,
  ): void {
    const pw = Math.min(200, slabBox.w * 0.46);
    const ph = 98;
    const placeRight = pin.x < slabBox.x + slabBox.w * 0.5;
    const px = placeRight
      ? Math.min(slabBox.x + slabBox.w - pw - 12, pin.x + 36)
      : Math.max(slabBox.x + 12, pin.x - pw - 36);
    const py = Math.max(slabBox.y + 38, Math.min(slabBox.y + slabBox.h - ph - 12, pin.y - ph * 0.5));

    ctx.save();
    // Laser scan pulse ring on the zone pin
    const ringR = pin.r + 6 + ((time * 32) % 24);
    ctx.strokeStyle = zone.peakNm > 0 ? 'rgba(56, 189, 248, 0.7)' : 'rgba(234, 184, 84, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pin.x, pin.y, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Brass-framed Spectroscope Monitor
    ctx.fillStyle = 'rgba(18, 22, 32, 0.94)';
    this.roundRect(ctx, px, py, pw, ph, 9);
    ctx.fill();
    ctx.strokeStyle = '#eab854';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#eab854';
    ctx.font = '700 10px SpaceMono, monospace';
    ctx.fillText(`SPECTRO · ${zone.spectroLabel}`, px + 10, py + 17);

    // Spectrum plot area
    const gx = px + 10;
    const gy = py + 24;
    const gw = pw - 20;
    const gh = 48;
    ctx.fillStyle = '#0d111a';
    ctx.fillRect(gx, gy, gw, gh);

    // Rainbow wavelength bar at bottom of graph
    const barGrad = ctx.createLinearGradient(gx, 0, gx + gw, 0);
    barGrad.addColorStop(0, '#7c3aed');
    barGrad.addColorStop(0.25, '#2563eb');
    barGrad.addColorStop(0.45, '#10b981');
    barGrad.addColorStop(0.68, '#eab308');
    barGrad.addColorStop(1, '#ef4444');
    ctx.fillStyle = barGrad;
    ctx.fillRect(gx, gy + gh - 5, gw, 5);

    // Spectral reflectance curve
    ctx.beginPath();
    const steps = 40;
    const sweepRatio = Math.min(1, scanAnim * 1.4);
    const maxI = Math.max(2, Math.floor(steps * sweepRatio));
    for (let i = 0; i <= maxI; i++) {
      const t = i / steps;
      const nm = 380 + t * 320;
      let val = 0.18 + Math.sin(t * 7) * 0.03;
      if (zone.peakNm > 0) {
        // Sharp structural iridescence Gaussian peak
        const d = (nm - zone.peakNm) / 26;
        val += Math.exp(-d * d) * 0.72;
      } else if (zone.melanosome === 'phaeomelanosome' || zone.melanosome === 'banded_mix') {
        // Warm reddish slope
        val += t * 0.34;
      } else if (zone.melanosome === 'spangled_quill') {
        val += 0.28 + Math.sin(t * 14) * 0.1;
      } else {
        // Deep melanin absorption (flat low curve)
        val = 0.14 + t * 0.08;
      }
      const x = gx + t * gw;
      const y = gy + gh - 8 - Math.min(0.95, val) * (gh - 12);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = zone.peakNm > 0 ? '#38bdf8' : '#f59e0b';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Footer nm labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 9px SpaceMono, monospace';
    ctx.fillText('380nm', gx, py + ph - 7);
    ctx.textAlign = 'right';
    ctx.fillText(zone.peakNm > 0 ? `PEAK ${zone.peakNm}nm` : 'NO SHEEN PEAK', gx + gw, py + ph - 7);
    ctx.textAlign = 'left';

    ctx.restore();
  }

  private drawQuillCaliperOverlay(
    ctx: CanvasRenderingContext2D,
    slabBox: Rect,
    pin: { x: number; y: number; r: number },
    zone: ZoneDef,
    time: number,
  ): void {
    const pw = Math.min(188, slabBox.w * 0.44);
    const ph = 84;
    const pinInBottomLeft =
      pin.x < slabBox.x + slabBox.w * 0.45 && pin.y > slabBox.y + slabBox.h * 0.52;
    const px = pinInBottomLeft ? slabBox.x + slabBox.w - pw - 14 : slabBox.x + 14;
    const py = slabBox.y + slabBox.h - ph - 14;

    ctx.save();
    ctx.strokeStyle = zone.hasQuillKnobs ? '#34d399' : '#eab854';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pin.x, pin.y);
    ctx.lineTo(px + pw * 0.5, py);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(31, 20, 12, 0.94)';
    this.roundRect(ctx, px, py, pw, ph, 9);
    ctx.fill();
    ctx.strokeStyle = zone.hasQuillKnobs ? '#34d399' : '#eab854';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = zone.hasQuillKnobs ? '#6ee7b7' : '#f6eed9';
    ctx.font = '700 10px SpaceMono, monospace';
    ctx.fillText(
      zone.hasQuillKnobs ? 'QUILL KNOBS: DETECTED' : 'QUILL KNOBS: NONE',
      px + 10,
      py + 17,
    );

    // Bone shaft diagram
    const bx = px + 14;
    const by = py + 47;
    const bw = pw - 28;
    ctx.strokeStyle = '#c8a97e';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + bw, by);
    ctx.stroke();

    if (zone.hasQuillKnobs) {
      // Rhythmic glowing ulnar papillae knobs along bone top edge
      const knobs = 6;
      for (let i = 0; i < knobs; i++) {
        const kx = bx + 12 + (i / (knobs - 1)) * (bw - 24);
        const pulse = 3.5 + Math.sin(time * 5 + i) * 0.6;
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(kx, by - 7, pulse, 0, Math.PI * 2);
        ctx.fill();
        // Feather rachis line emerging from each knob
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(kx, by - 8);
        ctx.lineTo(kx - 7, by - 22);
        ctx.stroke();
      }
      ctx.fillStyle = '#a7f3d0';
      ctx.font = '700 9px SpaceMono, monospace';
      ctx.fillText('ANCHORED FLIGHT FEATHERS', px + 10, py + ph - 9);
    } else {
      // Soft wispy protofeathers
      ctx.strokeStyle = 'rgba(234, 184, 84, 0.6)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 10; i++) {
        const kx = bx + 8 + (i / 9) * (bw - 16);
        ctx.beginPath();
        ctx.moveTo(kx, by - 5);
        ctx.quadraticCurveTo(kx - 4, by - 14, kx + 3, by - 19);
        ctx.stroke();
      }
      ctx.fillStyle = '#d6c3a1';
      ctx.font = '700 9px SpaceMono, monospace';
      ctx.fillText('SMOOTH BONE · DOWNY FUZZ', px + 10, py + ph - 9);
    }

    ctx.restore();
  }

  private drawPortraitEasel(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
    const r = this.easelRect;
    ctx.save();

    // Archival museum illustration plate backing
    ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    const plateGrad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    plateGrad.addColorStop(0, '#fbf5e6');
    plateGrad.addColorStop(1, '#ede0c2');
    ctx.fillStyle = plateGrad;
    this.roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.restore();

    // Double museum-plate border
    ctx.save();
    ctx.strokeStyle = '#7d571d';
    ctx.lineWidth = 2.5;
    this.roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(125, 87, 29, 0.42)';
    ctx.lineWidth = 1;
    this.roundRect(ctx, r.x + 7, r.y + 7, r.w - 14, r.h - 14, 8);
    ctx.stroke();

    // Header inside plate
    const compact = this.width < 920 || this.height < 500;
    const padX = compact ? 14 : 20;
    const titleY = r.y + (compact ? 24 : 30);

    ctx.fillStyle = '#241910';
    ctx.font = `700 ${compact ? 17 : 22}px Spectral, Georgia, serif`;
    ctx.fillText(state.caseDef.scientificName, r.x + padX, titleY);

    ctx.fillStyle = '#6c5238';
    ctx.font = `400 ${compact ? 11.5 : 13}px Spectral, Georgia, serif`;
    ctx.fillText(
      `${state.caseDef.nickname} · ${state.caseDef.era}`,
      r.x + padX,
      titleY + (compact ? 15 : 18),
    );

    // Status badge top-right of easel
    const verifiedCount = state.caseDef.zones.filter(
      (z) => state.zoneStates[z.id]?.status === 'verified',
    ).length;
    const mixupCount = state.caseDef.zones.filter(
      (z) => state.zoneStates[z.id]?.status === 'mixup',
    ).length;
    const badgeText = state.caseComplete
      ? 'VERIFIED PLATE'
      : mixupCount > 0
        ? `MIXUP DETECTED!`
        : verifiedCount === 0
          ? '1950s GRAY LIZARD'
          : `RECONSTRUCTING ${verifiedCount}/4`;
    ctx.font = '700 10px SpaceMono, monospace';
    const bw = ctx.measureText(badgeText).width + 16;
    const bx = r.x + r.w - padX - bw;
    const by = r.y + (compact ? 12 : 16);
    ctx.fillStyle = state.caseComplete
      ? '#2b7a4b'
      : mixupCount > 0
        ? '#c84b31'
        : verifiedCount === 0
          ? '#6b7280'
          : '#b47b24';
    this.roundRect(ctx, bx, by, bw, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#fff9eb';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, bx + bw * 0.5, by + 10.5);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Dinosaur portrait draw area
    const imgTop = titleY + (compact ? 22 : 28);
    const imgBox: Rect = {
      x: r.x + 16,
      y: imgTop,
      w: r.w - 32,
      h: Math.max(90, r.y + r.h - imgTop - 16),
    };

    this.drawLayeredDinoPortrait(ctx, imgBox, state);

    // Filtered Jungle Light & Stamp Finale when Case Complete
    if (state.caseComplete) {
      this.drawJungleLightFinale(ctx, r, state.time, state.completeAnim);
    }

    ctx.restore();
  }

  private drawLayeredDinoPortrait(
    ctx: CanvasRenderingContext2D,
    box: Rect,
    state: RenderContextState,
  ): void {
    const colorImg = this.dinoImgs[state.caseDef.id];
    const grayCanvas = this.grayDinos[state.caseDef.id];
    if (!colorImg || !grayCanvas) return;

    const crop = state.caseDef.spriteCrop;
    const aspect = crop.w / crop.h;
    let dw = box.w;
    let dh = dw / aspect;
    if (dh > box.h) {
      dh = box.h;
      dw = dh * aspect;
    }
    const dx = box.x + (box.w - dw) * 0.5;
    const dy = box.y + (box.h - dh) * 0.5;

    // Subtle ground shadow under dinosaur feet
    ctx.save();
    ctx.fillStyle = 'rgba(72, 54, 34, 0.14)';
    ctx.beginPath();
    ctx.ellipse(dx + dw * 0.56, dy + dh * 0.96, dw * 0.28, dh * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Composite into scratch canvas at native crop size for crisp masking
    const sw = crop.w;
    const sh = crop.h;
    if (this.scratchCanvas.width !== sw || this.scratchCanvas.height !== sh) {
      this.scratchCanvas.width = sw;
      this.scratchCanvas.height = sh;
      this.mixupCanvas.width = sw;
      this.mixupCanvas.height = sh;
    }

    const sctx = this.scratchCtx;
    sctx.clearRect(0, 0, sw, sh);

    // Layer 1: Base 1950s Drab Gray-Lizard plate
    sctx.drawImage(grayCanvas, 0, 0);

    // Layer 2: Verified feathered zones (full vibrant natural-history color!)
    if (state.caseComplete) {
      sctx.drawImage(colorImg, crop.x, crop.y, crop.w, crop.h, 0, 0, sw, sh);
    } else {
      for (const zone of state.caseDef.zones) {
        const zState = state.zoneStates[zone.id];
        if (!zState || zState.status !== 'verified') continue;
        const rev = Math.max(0.15, zState.revealProgress);
        sctx.save();
        sctx.beginPath();
        for (const m of zone.portraitMasks) {
          sctx.ellipse(
            m.cx * sw,
            m.cy * sh,
            m.rx * sw * rev,
            m.ry * sh * rev,
            m.rot ?? 0,
            0,
            Math.PI * 2,
          );
        }
        sctx.clip();
        sctx.drawImage(colorImg, crop.x, crop.y, crop.w, crop.h, 0, 0, sw, sh);
        sctx.restore();
      }
    }

    // Layer 3: Creative Mixup hybrid markings clipped strictly to the dinosaur silhouette!
    const hasMixup = state.caseDef.zones.some((z) => state.zoneStates[z.id]?.status === 'mixup');
    if (hasMixup) {
      const mctx = this.mixupCtx;
      mctx.clearRect(0, 0, sw, sh);
      mctx.drawImage(colorImg, crop.x, crop.y, crop.w, crop.h, 0, 0, sw, sh);
      mctx.globalCompositeOperation = 'source-atop';

      for (const zone of state.caseDef.zones) {
        const zState = state.zoneStates[zone.id];
        if (!zState || zState.status !== 'mixup' || !zState.mixupStyle) continue;
        mctx.save();
        mctx.beginPath();
        for (const m of zone.portraitMasks) {
          mctx.ellipse(m.cx * sw, m.cy * sh, m.rx * sw, m.ry * sh, m.rot ?? 0, 0, Math.PI * 2);
        }
        mctx.clip();
        this.paintMixupPattern(mctx, sw, sh, zState.mixupStyle, state.time);
        mctx.restore();
      }
      mctx.globalCompositeOperation = 'source-over';

      // Draw only the mixup-clipped zones onto scratchCanvas
      for (const zone of state.caseDef.zones) {
        const zState = state.zoneStates[zone.id];
        if (!zState || zState.status !== 'mixup') continue;
        sctx.save();
        sctx.beginPath();
        for (const m of zone.portraitMasks) {
          sctx.ellipse(m.cx * sw, m.cy * sh, m.rx * sw, m.ry * sh, m.rot ?? 0, 0, Math.PI * 2);
        }
        sctx.clip();
        sctx.drawImage(this.mixupCanvas, 0, 0);
        sctx.restore();
      }
    }

    // Layer 4: Glossy Iridescent Sheen pass on verified iridescent zones (or finished Microraptor)
    const hasIridescent = state.caseDef.zones.some(
      (z) => z.isIridescent && state.zoneStates[z.id]?.status === 'verified',
    );
    if (hasIridescent) {
      sctx.save();
      sctx.globalCompositeOperation = 'source-atop';
      const sweepX = ((state.time * 160) % (sw + 260)) - 130;
      const sheen = sctx.createLinearGradient(sweepX - 70, 0, sweepX + 70, sh * 0.6);
      sheen.addColorStop(0, 'rgba(56, 189, 248, 0)');
      sheen.addColorStop(0.5, state.caseComplete ? 'rgba(103, 232, 249, 0.38)' : 'rgba(96, 165, 250, 0.28)');
      sheen.addColorStop(1, 'rgba(167, 139, 250, 0)');
      sctx.fillStyle = sheen;
      sctx.fillRect(0, 0, sw, sh);
      sctx.restore();
    }

    // Blit composite dinosaur onto easel
    ctx.drawImage(this.scratchCanvas, dx, dy, dw, dh);

    // Subtle callout ring on the easel highlighting the currently selected zone
    if (state.selectedZoneId && !state.caseComplete) {
      const zone = state.caseDef.zones.find((z) => z.id === state.selectedZoneId);
      const zState = zone ? state.zoneStates[zone.id] : null;
      if (zone && zState && zone.portraitMasks[0]) {
        const m = zone.portraitMasks[0];
        ctx.save();
        ctx.strokeStyle =
          zState.status === 'mixup'
            ? '#e11d48'
            : zState.status === 'verified'
              ? 'rgba(43, 122, 75, 0.7)'
              : 'rgba(193, 135, 37, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.ellipse(
          dx + m.cx * dw,
          dy + m.cy * dh,
          m.rx * dw * 0.85,
          m.ry * dh * 0.85,
          m.rot ?? 0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  private paintMixupPattern(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    style: MixupStyle,
    time: number,
  ): void {
    const shift = (time * 18) % 36;
    if (style === 'neon_polka') {
      ctx.fillStyle = 'rgba(255, 65, 160, 0.72)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fde047';
      for (let y = 0; y < h + 28; y += 26) {
        for (let x = 0; x < w + 28; x += 26) {
          ctx.beginPath();
          ctx.arc(x + ((y / 26) % 2) * 13, y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (style === 'zebra_clown') {
      ctx.fillStyle = 'rgba(255, 250, 220, 0.78)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ff3b5c';
      ctx.lineWidth = 10;
      for (let x = -h; x < w + h; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x + shift, 0);
        ctx.lineTo(x + shift + h * 0.45, h);
        ctx.stroke();
      }
    } else if (style === 'disco_stripes') {
      const colors = ['rgba(251, 146, 60, 0.78)', 'rgba(163, 230, 53, 0.78)', 'rgba(56, 189, 248, 0.78)'];
      for (let y = 0; y < h; y += 18) {
        ctx.fillStyle = colors[Math.floor(y / 18) % colors.length];
        ctx.fillRect(0, y, w, 18);
      }
    } else {
      // acid_argyle
      ctx.fillStyle = 'rgba(34, 211, 238, 0.72)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(217, 70, 239, 0.75)';
      const s = 26;
      for (let y = 0; y < h + s; y += s) {
        for (let x = 0; x < w + s; x += s) {
          ctx.beginPath();
          ctx.moveTo(x, y - s * 0.45);
          ctx.lineTo(x + s * 0.45, y);
          ctx.lineTo(x, y + s * 0.45);
          ctx.lineTo(x - s * 0.45, y);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  private drawJungleLightFinale(
    ctx: CanvasRenderingContext2D,
    r: Rect,
    time: number,
    anim: number,
  ): void {
    ctx.save();
    this.roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
    ctx.clip();

    // Soft filtered jungle canopy sunlight beams
    for (let i = 0; i < 3; i++) {
      const sway = Math.sin(time * 0.9 + i * 1.7) * 18;
      const bx = r.x + r.w * (0.2 + i * 0.3) + sway;
      const beamGrad = ctx.createLinearGradient(bx, r.y, bx + 95, r.y + r.h);
      beamGrad.addColorStop(0, `rgba(253, 224, 71, ${0.22 * anim})`);
      beamGrad.addColorStop(0.55, `rgba(190, 242, 100, ${0.12 * anim})`);
      beamGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(bx - 24, r.y);
      ctx.lineTo(bx + 36, r.y);
      ctx.lineTo(bx + 145, r.y + r.h);
      ctx.lineTo(bx + 55, r.y + r.h);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp museum wax/ink "SCIENTIFICALLY VERIFIED" stamp
    const stampScale = 1 + Math.max(0, 1 - anim * 2.5) * 0.6;
    const sx = r.x + r.w - 102;
    const sy = r.y + r.h - 42;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-0.14);
    ctx.scale(stampScale, stampScale);
    ctx.globalAlpha = Math.min(1, anim * 2);

    ctx.strokeStyle = '#991b1b';
    ctx.fillStyle = 'rgba(254, 242, 242, 0.88)';
    ctx.lineWidth = 2.6;
    this.roundRect(ctx, -82, -20, 164, 40, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(153, 27, 27, 0.55)';
    ctx.lineWidth = 1;
    this.roundRect(ctx, -77, -15, 154, 30, 4);
    ctx.stroke();

    ctx.fillStyle = '#991b1b';
    ctx.font = '700 10.5px SpaceMono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SCIENTIFICALLY', 0, -5);
    ctx.fillText('VERIFIED PLATE', 0, 8);
    ctx.restore();

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
}
