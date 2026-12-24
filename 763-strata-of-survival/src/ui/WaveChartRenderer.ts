import { WaveSample } from '../types';

interface SeriesConfig {
  key: 'flora' | 'generalist' | 'herbivore_spec' | 'marine_fauna' | 'apex_giant';
  stroke: string;
  fillTop: string;
  fillBottom: string;
}

const SERIES: SeriesConfig[] = [
  { key: 'flora', stroke: '#34d399', fillTop: 'rgba(52,211,153,0.42)', fillBottom: 'rgba(52,211,153,0.06)' },
  { key: 'generalist', stroke: '#22d3ee', fillTop: 'rgba(34,211,238,0.45)', fillBottom: 'rgba(34,211,238,0.06)' },
  { key: 'herbivore_spec', stroke: '#fbbf24', fillTop: 'rgba(251,191,36,0.42)', fillBottom: 'rgba(251,191,36,0.06)' },
  { key: 'marine_fauna', stroke: '#a78bfa', fillTop: 'rgba(167,139,250,0.42)', fillBottom: 'rgba(167,139,250,0.06)' },
  { key: 'apex_giant', stroke: '#fb7185', fillTop: 'rgba(251,113,133,0.48)', fillBottom: 'rgba(251,113,133,0.08)' },
];

export class WaveChartRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for wave chart');
    this.ctx = ctx;
  }

  public render(samples: WaveSample[]): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(120, Math.floor(parent.clientWidth));
    const h = Math.max(54, Math.floor(parent.clientHeight));

    if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Clear with deep geological slate
    ctx.fillStyle = '#0a0f16';
    ctx.fillRect(0, 0, w, h);

    // Subtle sedimentary strata gridlines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const gy = Math.round((h / 4) * i) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    if (samples.length < 2) {
      ctx.restore();
      return;
    }

    const padTop = 14;
    const padBottom = 6;
    const usableH = h - padTop - padBottom;

    // Find max stacked total for smooth auto-scaling
    let maxTotal = 24;
    for (const s of samples) {
      const total = s.flora + s.generalist + s.herbivore_spec + s.marine_fauna + s.apex_giant;
      if (total > maxTotal) maxTotal = total;
    }

    const stepX = w / (samples.length - 1);

    // Build stacked cumulative heights
    const baselines: number[][] = [];
    let prev = new Array<number>(samples.length).fill(0);
    for (const ser of SERIES) {
      const next = samples.map((s, idx) => prev[idx] + s[ser.key]);
      baselines.push(next);
      prev = next;
    }

    // Draw stacked glowing areas from top layer down so glow lines pop
    for (let sIdx = SERIES.length - 1; sIdx >= 0; sIdx--) {
      const ser = SERIES[sIdx];
      const topVals = baselines[sIdx];
      const botVals = sIdx === 0 ? new Array<number>(samples.length).fill(0) : baselines[sIdx - 1];

      const grad = ctx.createLinearGradient(0, padTop, 0, h - padBottom);
      grad.addColorStop(0, ser.fillTop);
      grad.addColorStop(1, ser.fillBottom);

      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const x = i * stepX;
        const y = h - padBottom - (topVals[i] / maxTotal) * usableH;
        if (i === 0) ctx.moveTo(x, y);
        else {
          const prevX = (i - 1) * stepX;
          const prevY = h - padBottom - (topVals[i - 1] / maxTotal) * usableH;
          const cx = (prevX + x) * 0.5;
          ctx.bezierCurveTo(cx, prevY, cx, y, x, y);
        }
      }
      for (let i = samples.length - 1; i >= 0; i--) {
        const x = i * stepX;
        const y = h - padBottom - (botVals[i] / maxTotal) * usableH;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Bioluminescent top ridge stroke
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const x = i * stepX;
        const y = h - padBottom - (topVals[i] / maxTotal) * usableH;
        if (i === 0) ctx.moveTo(x, y);
        else {
          const prevX = (i - 1) * stepX;
          const prevY = h - padBottom - (topVals[i - 1] / maxTotal) * usableH;
          const cx = (prevX + x) * 0.5;
          ctx.bezierCurveTo(cx, prevY, cx, y, x, y);
        }
      }
      ctx.strokeStyle = ser.stroke;
      ctx.lineWidth = 1.6;
      ctx.shadowColor = ser.stroke;
      ctx.shadowBlur = 7;
      ctx.stroke();
      ctx.restore();
    }

    // Draw vertical Extinction Shock & Adaptive Radiation markers
    ctx.font = '9px SpaceMono, monospace';
    ctx.textBaseline = 'top';
    let lastLabelX = -100;
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      if (!s.marker) continue;
      const x = Math.round(i * stepX) + 0.5;
      const color =
        s.marker === 'shock'
          ? '#fb7185'
          : s.marker === 'radiation'
          ? '#34d399'
          : 'rgba(148,163,184,0.45)';

      ctx.save();
      ctx.strokeStyle = color;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
      ctx.setLineDash([]);

      const labelText = s.marker === 'shock' ? 'SHOCK' : s.markerLabel;
      if (labelText && x - lastLabelX >= 56) {
        ctx.fillStyle = color;
        ctx.fillText(labelText, Math.min(w - 64, x + 3), 2);
        lastLabelX = x;
      }
      ctx.restore();
    }

    ctx.restore();
  }
}
