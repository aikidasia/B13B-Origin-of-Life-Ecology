import { GRID_COLS, GRID_ROWS, WavePhysicsEngine, clamp } from './physics';
import type {
  CargoShip,
  ConvergenceZone,
  Particle,
  StormSurgeRuntime,
  TuningState,
  ZoneConfig,
} from './types';

export interface RenderContextState {
  zone: ZoneConfig;
  time: number;
  zoneTime: number;
  tuning: TuningState;
  surge: StormSurgeRuntime;
  ships: CargoShip[];
  selectedShipId: string | null;
  draggingWaypoint: { shipId: string; wpIndex: number } | null;
  hoverWaypoint: { shipId: string; wpIndex: number } | null;
  particles: Particle[];
  shakeTimer: number;
  shakeMagnitude: number;
  fractureFlash: number;
  speedMultiplier: number;
  isCoarsePointer: boolean;
}

export class OscilloscopeRenderer {
  private offCanvas: HTMLCanvasElement;
  private offCtx: CanvasRenderingContext2D;
  private imgData: ImageData;

  constructor() {
    this.offCanvas = document.createElement('canvas');
    this.offCanvas.width = GRID_COLS;
    this.offCanvas.height = GRID_ROWS;
    const ctx = this.offCanvas.getContext('2d');
    if (!ctx) throw new Error('Failed to create offscreen 2D context');
    this.offCtx = ctx;
    this.imgData = ctx.createImageData(GRID_COLS, GRID_ROWS);
  }

  /** Render the main 2D dark-sea oscilloscope wave tank */
  public renderTank(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    physics: WavePhysicsEngine,
    state: RenderContextState,
  ): void {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;

    ctx.save();

    // Screen shake on hull fracture or heavy rogue hit
    if (state.shakeTimer > 0) {
      const mag = state.shakeMagnitude * state.shakeTimer;
      const ox = (Math.random() - 0.5) * mag;
      const oy = (Math.random() - 0.5) * mag;
      ctx.translate(ox, oy);
    }

    // 1. Paint dark-sea heightfield into offscreen ImageData and blit smoothly
    this.paintHeightfield(physics);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.offCanvas, 0, 0, w, h);

    // 2. Subtle phosphor coordinate grid & edge ticks
    this.drawCoordinateGrid(ctx, w, h, state.zone);

    // 3. Luminous oscilloscope wave-crest scanlines (signature dark-sea oscilloscope look)
    this.drawOscilloscopeCrests(ctx, w, h, physics);

    // 4. Opposing current jet streamlines
    this.drawCurrentStreamlines(ctx, w, h, state.zone, state.surge, state.time);

    // 5. Start & Destination Ports
    this.drawPorts(ctx, w, h, state.ships, state.time);

    // 6. Telemetry Buoys
    this.drawBuoys(ctx, w, h, state.zone, physics.forecastSync, state.time);

    // 7. Constructive-Interference Convergence Zones (pulsing danger rings)
    this.drawConvergenceZones(
      ctx,
      w,
      h,
      physics.convergenceZones,
      physics.forecastSync,
      state.time,
    );

    // 8. Cargo Ship Routes & Interactive Waypoints
    this.drawRoutesAndWaypoints(ctx, w, h, state);

    // 9. Cargo Ships & Wakes
    this.drawShips(ctx, w, h, state);

    // 10. Particles (debris, shockwaves, spray)
    this.drawParticles(ctx, w, h, state.particles);

    // 11. Storm Surge wind streaks & squall vignette
    if (state.surge.intensity > 0.02) {
      this.drawStormSurgeOverlay(ctx, w, h, state.surge, state.time);
    }

    // 12. Hull fracture crimson flash
    if (state.fractureFlash > 0.01) {
      ctx.fillStyle = `rgba(255, 32, 72, ${clamp(state.fractureFlash * 0.42, 0, 0.45)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle CRT edge vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.36, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2,6,14,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  private paintHeightfield(physics: WavePhysicsEngine): void {
    const data = this.imgData.data;
    const hMap = physics.heightMap;
    const elev = physics.elevation;

    for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
      const H = hMap[i];
      const E = elev[i];
      const crestBoost = E > 0 ? clamp(E / 14, 0, 1) : 0;

      let r = 3;
      let g = 10;
      let b = 20;

      if (H < 10) {
        const t = H / 10;
        r = 3 + t * 5;
        g = 10 + t * 24;
        b = 20 + t * 34;
      } else if (H < 18) {
        const t = (H - 10) / 8;
        r = 8 + t * 8;
        g = 34 + t * 62;
        b = 54 + t * 72;
      } else if (H < 24) {
        const t = (H - 18) / 6;
        r = 16 + t * 175;
        g = 96 + t * 64;
        b = 126 - t * 68;
      } else if (H < 29) {
        const t = (H - 24) / 5;
        r = 191 + t * 60;
        g = 160 - t * 108;
        b = 58 + t * 24;
      } else {
        const t = clamp((H - 29) / 7, 0, 1);
        r = 251 + t * 4;
        g = 52 + t * 145;
        b = 82 + t * 130;
      }

      // Add subtle luminous crest highlight
      const hl = crestBoost * 26;
      const p = i * 4;
      data[p] = clamp(r + hl * 0.6, 0, 255);
      data[p + 1] = clamp(g + hl * 1.1, 0, 255);
      data[p + 2] = clamp(b + hl * 1.2, 0, 255);
      data[p + 3] = 255;
    }

    this.offCtx.putImageData(this.imgData, 0, 0);
  }

  private drawCoordinateGrid(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    zone: ZoneConfig,
  ): void {
    const cols = 10;
    const rows = 6;

    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
    ctx.beginPath();
    for (let c = 1; c < cols; c++) {
      const x = Math.round((c / cols) * w) + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let r = 1; r < rows; r++) {
      const y = Math.round((r / rows) * h) + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Crosshair reticles at intersections
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.22)';
    ctx.beginPath();
    for (let c = 1; c < cols; c += 2) {
      const x = (c / cols) * w;
      for (let r = 1; r < rows; r += 2) {
        const y = (r / rows) * h;
        ctx.moveTo(x - 4, y);
        ctx.lineTo(x + 4, y);
        ctx.moveTo(x, y - 4);
        ctx.lineTo(x, y + 4);
      }
    }
    ctx.stroke();

    // Subtle coordinate stamp bottom-right inside tank
    ctx.font = '600 10px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(103, 232, 249, 0.45)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${zone.latLabel}  ${zone.lonLabel} · GRID 2.5 NM`, w - 12, h - 8);
  }

  private drawOscilloscopeCrests(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    physics: WavePhysicsEngine,
  ): void {
    const scanRows = 20;
    const sampleCols = 64;
    const elev = physics.elevation;
    const hMap = physics.heightMap;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let sr = 1; sr < scanRows; sr++) {
      const ny = sr / scanRows;
      const gRow = clamp(Math.floor(ny * GRID_ROWS), 0, GRID_ROWS - 1);
      const baseY = ny * h;

      // Draw segmented trace colored by local wave intensity
      for (let sc = 0; sc < sampleCols - 1; sc++) {
        const nx0 = sc / (sampleCols - 1);
        const nx1 = (sc + 1) / (sampleCols - 1);
        const gCol0 = clamp(Math.floor(nx0 * (GRID_COLS - 1)), 0, GRID_COLS - 1);
        const gCol1 = clamp(Math.floor(nx1 * (GRID_COLS - 1)), 0, GRID_COLS - 1);

        const idx0 = gRow * GRID_COLS + gCol0;
        const idx1 = gRow * GRID_COLS + gCol1;
        const hAvg = (hMap[idx0] + hMap[idx1]) * 0.5;
        if (hAvg < 9.5) continue;

        const disp0 = -clamp(elev[idx0], -18, 28) * (h * 0.00145);
        const disp1 = -clamp(elev[idx1], -18, 28) * (h * 0.00145);

        let stroke: string;
        let lw = 1.1;
        if (hAvg >= 27.5) {
          stroke = 'rgba(255, 62, 108, 0.92)';
          lw = 2.1;
        } else if (hAvg >= 22.0) {
          stroke = 'rgba(251, 191, 36, 0.78)';
          lw = 1.6;
        } else if (hAvg >= 15.5) {
          stroke = 'rgba(34, 238, 240, 0.52)';
          lw = 1.25;
        } else {
          stroke = 'rgba(20, 184, 166, 0.26)';
          lw = 1.0;
        }

        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(nx0 * w, baseY + disp0);
        ctx.lineTo(nx1 * w, baseY + disp1);
        ctx.stroke();
      }
    }
  }

  private drawCurrentStreamlines(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    zone: ZoneConfig,
    surge: StormSurgeRuntime,
    time: number,
  ): void {
    const speed = zone.current.speed + surge.currentOffset * surge.intensity;
    const bandTop = (zone.current.yCenter - zone.current.bandWidth * 0.85) * h;
    const bandBot = (zone.current.yCenter + zone.current.bandWidth * 0.85) * h;

    // Subtle opposing current corridor tint
    const grad = ctx.createLinearGradient(0, bandTop, 0, bandBot);
    grad.addColorStop(0, 'rgba(6, 182, 212, 0)');
    grad.addColorStop(0.5, 'rgba(6, 182, 212, 0.075)');
    grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(w * 0.09, bandTop, w * 0.82, bandBot - bandTop);

    // Animated leftward chevron streamlines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1.25;
    const rows = 3;
    const cols = 7;
    const drift = (time * (0.045 + speed * 0.012)) % 1;

    for (let r = 0; r < rows; r++) {
      const ry = zone.current.yCenter + (r - 1) * zone.current.bandWidth * 0.65;
      for (let c = 0; c < cols; c++) {
        let nx = 0.12 + ((c / cols - drift + 1) % 1) * 0.76;
        const meander = 0.045 * Math.sin(nx * 5.2 + time * 0.18 + zone.id);
        const px = nx * w;
        const py = (ry + meander) * h;

        ctx.beginPath();
        ctx.moveTo(px + 10, py);
        ctx.lineTo(px - 8, py);
        ctx.moveTo(px - 3, py - 4);
        ctx.lineTo(px - 8, py);
        ctx.lineTo(px - 3, py + 4);
        ctx.stroke();
      }
    }
  }

  private drawPorts(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    ships: CargoShip[],
    time: number,
  ): void {
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.0);

    // West departure strip
    const westGrad = ctx.createLinearGradient(0, 0, w * 0.08, 0);
    westGrad.addColorStop(0, 'rgba(14, 165, 233, 0.20)');
    westGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = westGrad;
    ctx.fillRect(0, 0, w * 0.08, h);

    // East destination strip
    const eastGrad = ctx.createLinearGradient(w * 0.92, 0, w, 0);
    eastGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
    eastGrad.addColorStop(1, `rgba(16, 185, 129, ${0.18 + pulse * 0.08})`);
    ctx.fillStyle = eastGrad;
    ctx.fillRect(w * 0.92, 0, w * 0.08, h);

    // Dashed harbor boundary lines
    ctx.save();
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.moveTo(w * 0.075, 16);
    ctx.lineTo(w * 0.075, h - 16);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.beginPath();
    ctx.moveTo(w * 0.925, 16);
    ctx.lineTo(w * 0.925, h - 16);
    ctx.stroke();
    ctx.restore();

    // Destination port beacons for each ship
    for (const ship of ships) {
      const dx = ship.destX * w;
      const dy = ship.destY * h;
      ctx.save();
      ctx.strokeStyle = ship.arrived ? '#34d399' : ship.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(dx, dy, 11 + pulse * 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = ship.arrived ? 'rgba(52, 211, 153, 0.45)' : 'rgba(16, 185, 129, 0.25)';
      ctx.beginPath();
      ctx.arc(dx, dy, 6, 0, Math.PI * 2);
      ctx.fill();

      // Small port tag
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.fillStyle = '#a7f3d0';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(ship.arrived ? 'DOCKED' : 'PORT', dx - 16, dy);
      ctx.restore();
    }
  }

  private drawBuoys(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    zone: ZoneConfig,
    forecastSync: number,
    time: number,
  ): void {
    const synced = forecastSync >= 82;
    for (let i = 0; i < zone.buoys.length; i++) {
      const buoy = zone.buoys[i];
      const bx = buoy.x * w;
      const by = buoy.y * h;
      const ping = (time * 0.7 + i * 0.37) % 1;

      // Sonar ring
      ctx.strokeStyle = synced
        ? `rgba(52, 211, 153, ${(1 - ping) * 0.55})`
        : `rgba(245, 158, 11, ${(1 - ping) * 0.50})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, 5 + ping * 22, 0, Math.PI * 2);
      ctx.stroke();

      // Buoy diamond
      ctx.fillStyle = synced ? '#34d399' : '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(bx, by - 5);
      ctx.lineTo(bx + 5, by);
      ctx.lineTo(bx, by + 5);
      ctx.lineTo(bx - 5, by);
      ctx.closePath();
      ctx.fill();

      ctx.font = '600 9px "Space Mono", monospace';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(buoy.label, bx, by + 7);
    }
  }

  private drawConvergenceZones(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    zones: ConvergenceZone[],
    forecastSync: number,
    time: number,
  ): void {
    // Visibility & clarity scale with Forecast Sync (always at least faint hint above 25m)
    const syncNorm = clamp(forecastSync / 100, 0.25, 1);

    for (const cz of zones) {
      const cx = cz.x * w;
      const cy = cz.y * h;
      const radPx = cz.radius * Math.min(w, h) * 1.12;
      const pulse = 0.5 + 0.5 * Math.sin(time * (cz.isRogue ? 7.0 : 4.2));

      ctx.save();
      const baseAlpha = (0.30 + 0.65 * syncNorm) * (cz.isRogue ? 1 : 0.78);
      const color = cz.isRogue ? '255, 46, 85' : '245, 158, 11';

      // Soft radial danger glow
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radPx * 1.25);
      grad.addColorStop(0, `rgba(${color}, ${baseAlpha * 0.36})`);
      grad.addColorStop(0.65, `rgba(${color}, ${baseAlpha * 0.14})`);
      grad.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radPx * 1.25, 0, Math.PI * 2);
      ctx.fill();

      // Pulsing outer warning ring
      ctx.strokeStyle = `rgba(${color}, ${baseAlpha * (0.55 + pulse * 0.45)})`;
      ctx.lineWidth = cz.isRogue ? 2.0 : 1.4;
      ctx.setLineDash(cz.isRogue ? [6, 4] : [4, 5]);
      ctx.beginPath();
      ctx.arc(cx, cy, radPx * (0.94 + pulse * 0.12), 0, Math.PI * 2);
      ctx.stroke();

      // Inner crosshair reticle when forecast sync is decent
      if (forecastSync >= 45) {
        ctx.setLineDash([]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx - 8, cy);
        ctx.lineTo(cx + 8, cy);
        ctx.moveTo(cx, cy - 8);
        ctx.lineTo(cx, cy + 8);
        ctx.stroke();

        // Crisp peak height pill
        const label = cz.isRogue
          ? `${cz.peakHeight.toFixed(1)}m ROGUE`
          : `${cz.peakHeight.toFixed(1)}m PEAK`;
        ctx.font = '700 10px "Space Mono", monospace';
        const tw = ctx.measureText(label).width;
        const px = cx - tw / 2 - 5;
        const py = cy - radPx - 16;

        ctx.fillStyle = 'rgba(4, 11, 20, 0.82)';
        ctx.fillRect(px, py - 8, tw + 10, 15);
        ctx.strokeStyle = `rgba(${color}, ${baseAlpha * 0.8})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py - 8, tw + 10, 15);

        ctx.fillStyle = cz.isRogue ? '#ff6b8b' : '#fcd34d';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cx, py);
      }

      ctx.restore();
    }
  }

  private drawRoutesAndWaypoints(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    state: RenderContextState,
  ): void {
    for (const ship of state.ships) {
      if (ship.arrived || ship.fractured) continue;
      const isSelected = ship.id === state.selectedShipId;

      ctx.save();
      // Draw dashed projected route through unreached waypoints to destination
      ctx.strokeStyle = isSelected ? ship.color : 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = isSelected ? 2.2 : 1.4;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(ship.x * w, ship.y * h);
      for (const wp of ship.waypoints) {
        if (!wp.reached) {
          ctx.lineTo(wp.x * w, wp.y * h);
        }
      }
      ctx.lineTo(ship.destX * w, ship.destY * h);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw draggable waypoint handles
      for (let i = 0; i < ship.waypoints.length; i++) {
        const wp = ship.waypoints[i];
        if (wp.reached) continue;

        const wx = wp.x * w;
        const wy = wp.y * h;
        const isDrag =
          state.draggingWaypoint?.shipId === ship.id &&
          state.draggingWaypoint?.wpIndex === i;
        const isHover =
          state.hoverWaypoint?.shipId === ship.id &&
          state.hoverWaypoint?.wpIndex === i;

        const r = isDrag ? 11 : isHover ? 9.5 : isSelected ? 8 : 6;

        // Outer halo
        ctx.fillStyle = isDrag
          ? 'rgba(56, 189, 248, 0.35)'
          : isSelected
            ? 'rgba(56, 189, 248, 0.16)'
            : 'rgba(148, 163, 184, 0.12)';
        ctx.beginPath();
        ctx.arc(wx, wy, r + 6, 0, Math.PI * 2);
        ctx.fill();

        // Crisp node ring
        ctx.fillStyle = '#040d1a';
        ctx.strokeStyle = isDrag || isHover ? '#ffffff' : ship.color;
        ctx.lineWidth = isDrag ? 2.4 : 1.8;
        ctx.beginPath();
        ctx.arc(wx, wy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Center dot
        ctx.fillStyle = ship.color;
        ctx.beginPath();
        ctx.arc(wx, wy, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (isSelected) {
          ctx.font = '700 9px "Space Mono", monospace';
          ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(`W${i + 1}`, wx, wy - r - 4);
        }
      }
      ctx.restore();
    }
  }

  private drawShips(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    state: RenderContextState,
  ): void {
    for (const ship of state.ships) {
      if (ship.fractured || ship.arrived) continue;

      const sx = ship.x * w;
      const sy = ship.y * h;
      const isSelected = ship.id === state.selectedShipId;

      // Wake trail
      if (ship.wakeTrail.length > 1) {
        ctx.save();
        for (let i = 1; i < ship.wakeTrail.length; i++) {
          const p0 = ship.wakeTrail[i - 1];
          const p1 = ship.wakeTrail[i];
          const alpha = clamp(1 - p1.age / 3.2, 0, 1) * 0.42;
          ctx.strokeStyle = `rgba(125, 211, 252, ${alpha})`;
          ctx.lineWidth = 1.5 + (i / ship.wakeTrail.length) * 2.5;
          ctx.beginPath();
          ctx.moveTo(p0.x * w, p0.y * h);
          ctx.lineTo(p1.x * w, p1.y * h);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(sx, sy);

      // Waiting at port countdown indicator
      if (!ship.departed) {
        const remain = Math.max(0, ship.departDelay - state.zoneTime);
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.fillStyle = '#bae6fd';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`T-${remain.toFixed(0)}s`, 16, 0);
      }

      // Selection ring
      if (isSelected) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Hull stress warning ring if under stress
      if (ship.hullStress > 4) {
        const stressRatio = clamp(ship.hullStress / 100, 0, 1);
        ctx.strokeStyle =
          stressRatio > 0.65 ? '#ff2e55' : stressRatio > 0.3 ? '#f59e0b' : '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 17, -Math.PI / 2, -Math.PI / 2 + stressRatio * Math.PI * 2);
        ctx.stroke();
      }

      // Rotate to heading and draw crisp illuminated top-down cargo vessel
      ctx.rotate(ship.heading);

      // Hull body
      ctx.fillStyle = '#0c1f35';
      ctx.strokeStyle = ship.hullStress > 65 ? '#ff4d6d' : ship.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(15, 0); // Sharp bow
      ctx.lineTo(7, -6);
      ctx.lineTo(-13, -6);
      ctx.lineTo(-14, -4);
      ctx.lineTo(-14, 4);
      ctx.lineTo(-13, 6);
      ctx.lineTo(7, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cargo container bays
      ctx.fillStyle = ship.color;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(-5, -3.5, 5, 7);
      ctx.fillRect(1.5, -3.5, 4.5, 7);
      ctx.globalAlpha = 1;

      // Aft bridge / deckhouse
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-11.5, -3.5, 3.5, 7);

      // Bow headlight cone
      ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
      ctx.beginPath();
      ctx.moveTo(15, 0);
      ctx.lineTo(30, -7);
      ctx.lineTo(30, 7);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Crisp vessel label + live keel wave readout
      ctx.save();
      ctx.font = '700 10px "Space Mono", monospace';
      const waveStr = `${ship.currentWaveHeight.toFixed(0)}m`;
      const tag = `${ship.name} · ${waveStr}`;
      const tw = ctx.measureText(tag).width;
      const tx = sx - tw / 2 - 4;
      const ty = sy + 20;

      ctx.fillStyle = 'rgba(4, 10, 20, 0.84)';
      ctx.fillRect(tx, ty - 7, tw + 8, 14);
      ctx.fillStyle =
        ship.currentWaveHeight >= 25
          ? '#ff6b8b'
          : ship.currentWaveHeight >= 19
            ? '#fcd34d'
            : '#e0f2fe';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, sx, ty);
      ctx.restore();
    }
  }

  private drawParticles(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    particles: Particle[],
  ): void {
    for (const p of particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      const px = p.x * w;
      const py = p.y * h;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.type === 'ring') {
        const radius = p.size * (1.8 - alpha * 1.2);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5 * alpha;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2, radius), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(px - p.size / 2, py - p.size / 2, p.size, p.size);
      }
      ctx.restore();
    }
  }

  private drawStormSurgeOverlay(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    surge: StormSurgeRuntime,
    time: number,
  ): void {
    const k = surge.intensity;
    ctx.save();

    // Diagonal wind squall streaks
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.22 * k})`;
    ctx.lineWidth = 1.2;
    const dx = Math.cos(surge.windAngle) * 44;
    const dy = Math.sin(surge.windAngle) * 44;
    for (let i = 0; i < 26; i++) {
      const seed = i * 97.3;
      const px = (((seed * 13.7 + time * dx * 4.5) % w) + w) % w;
      const py = (((seed * 29.1 + time * dy * 4.5) % h) + h) % h;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + dx, py + dy);
      ctx.stroke();
    }

    // Pulsing amber perimeter alert glow
    const pulse = 0.5 + 0.5 * Math.sin(time * 8);
    ctx.strokeStyle = `rgba(245, 158, 11, ${(0.35 + pulse * 0.35) * k})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    ctx.restore();
  }

  /** Render the live dual-trace oscilloscope monitor (Buoy Telemetry vs. Player Forecast) */
  public renderOscilloscope(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    physics: WavePhysicsEngine,
    zone: ZoneConfig,
    playerTuning: TuningState,
    time: number,
  ): void {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;

    ctx.clearRect(0, 0, w, h);

    // Dark phosphor screen backdrop
    ctx.fillStyle = '#030b14';
    ctx.fillRect(0, 0, w, h);

    // Oscilloscope graticule
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < 8; i++) {
      const x = (i / 8) * w;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let j = 1; j < 4; j++) {
      const y = (j / 4) * h;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Center axis
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.stroke();

    const samples = 72;
    const midY = h * 0.5;
    const ampY = h * 0.36;

    // 1. Live Buoy Telemetry Trace (amber dashed)
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const val = physics.sampleOscilloscopeTrace(zone, physics.effectiveTarget, time, u);
      const px = u * w;
      const py = midY - val * ampY;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // 2. Player Oscilloscope Model Trace (luminous cyan / emerald when synced)
    const locked = physics.forecastSync >= 85;
    ctx.save();
    ctx.strokeStyle = locked ? '#34d399' : '#22d3ee';
    ctx.lineWidth = 2.0;
    ctx.shadowColor = locked ? 'rgba(52, 211, 153, 0.65)' : 'rgba(34, 211, 238, 0.65)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const val = physics.sampleOscilloscopeTrace(zone, playerTuning, time, u);
      const px = u * w;
      const py = midY - val * ampY;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Tiny legend labels
    ctx.font = '700 9px "Space Mono", monospace';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('--- BUOY', 6, 4);
    ctx.textAlign = 'right';
    ctx.fillStyle = locked ? '#34d399' : '#22d3ee';
    ctx.fillText(locked ? 'LOCKED' : 'MODEL', w - 6, 4);
  }
}
