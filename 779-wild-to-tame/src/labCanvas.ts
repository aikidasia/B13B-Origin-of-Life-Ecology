interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'circle' | 'leaf';
  rot: number;
}

export class LabBackgroundCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private motes: Mote[] = [];
  private bursts: BurstParticle[] = [];
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.resize();
    this.seedMotes();
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private seedMotes(): void {
    const colors = ['rgba(45, 106, 79, 0.22)', 'rgba(217, 155, 38, 0.24)', 'rgba(53, 96, 108, 0.18)'];
    this.motes = [];
    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 2 + Math.random() * 3.5,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 12,
        alpha: 0.35 + Math.random() * 0.45,
        color: colors[i % colors.length]
      });
    }
  }

  spawnBurst(x: number, y: number, color: string, count = 16, shape: 'circle' | 'leaf' = 'circle'): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 45 + Math.random() * 130;
      this.bursts.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 3 + Math.random() * 4.5,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
        color,
        shape,
        rot: Math.random() * Math.PI * 2
      });
    }
  }

  spawnBreedWave(accentColor: string): void {
    this.spawnBurst(this.width * 0.5, this.height * 0.46, accentColor, 22, 'leaf');
  }

  spawnMilestoneCelebration(): void {
    const palette = ['#D99B26', '#2D6A4F', '#52B788', '#E07A5F'];
    for (let i = 0; i < 4; i++) {
      this.spawnBurst(
        this.width * (0.25 + i * 0.17),
        this.height * 0.38,
        palette[i % palette.length],
        18,
        'leaf'
      );
    }
  }

  update(dt: number): void {
    const safeDt = Math.min(dt, 0.1);
    this.time += safeDt;

    for (const m of this.motes) {
      m.x += m.vx * safeDt + Math.sin(this.time + m.y * 0.01) * 4 * safeDt;
      m.y += m.vy * safeDt;
      if (m.y < -12) {
        m.y = this.height + 12;
        m.x = Math.random() * this.width;
      }
      if (m.x < -12) m.x = this.width + 12;
      if (m.x > this.width + 12) m.x = -12;
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const p = this.bursts[i];
      p.life += safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vy += 120 * safeDt;
      p.rot += safeDt * 3;
      if (p.life >= p.maxLife) {
        this.bursts.splice(i, 1);
      }
    }
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Warm archival parchment radial gradient
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    grad.addColorStop(0, '#F8F4E9');
    grad.addColorStop(1, '#E8DFC8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Crisp botanical drafting grid
    const gridStep = 40;
    ctx.strokeStyle = 'rgba(45, 106, 79, 0.065)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += gridStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y <= h; y += gridStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Subtle animated DNA double-helix watermark along left margin
    ctx.save();
    ctx.strokeStyle = 'rgba(45, 106, 79, 0.08)';
    ctx.lineWidth = 1.5;
    const helixX = Math.max(26, w * 0.03);
    ctx.beginPath();
    for (let y = 0; y <= h; y += 14) {
      const ox = Math.sin(y * 0.025 + this.time * 0.7) * 14;
      if (y === 0) ctx.moveTo(helixX + ox, y);
      else ctx.lineTo(helixX + ox, y);
    }
    ctx.stroke();
    ctx.beginPath();
    for (let y = 0; y <= h; y += 14) {
      const ox = Math.sin(y * 0.025 + this.time * 0.7 + Math.PI) * 14;
      if (y === 0) ctx.moveTo(helixX + ox, y);
      else ctx.lineTo(helixX + ox, y);
    }
    ctx.stroke();
    ctx.restore();

    // Floating pollen motes
    for (const m of this.motes) {
      ctx.save();
      ctx.globalAlpha = m.alpha;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Burst particles
    for (const p of this.bursts) {
      const alpha = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'leaf') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
