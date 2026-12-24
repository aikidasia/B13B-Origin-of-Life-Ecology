import { Direction, LevelConfig, SimState, TileRuntime, ToolMode } from './types';

const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];

export function oppositeDir(d: Direction): Direction {
  return ((d + 2) % 4) as Direction;
}

export function rotateDir(d: Direction, steps: number): Direction {
  return ((d + steps) % 4) as Direction;
}

export function getTilePorts(tile: TileRuntime): Direction[] {
  switch (tile.kind) {
    case 'PIPE_STRAIGHT':
      return [rotateDir(0, tile.rotation), rotateDir(2, tile.rotation)];
    case 'PIPE_ELBOW':
      return [rotateDir(0, tile.rotation), rotateDir(1, tile.rotation)];
    case 'PIPE_TEE':
      return [
        rotateDir(0, tile.rotation),
        rotateDir(1, tile.rotation),
        rotateDir(2, tile.rotation),
      ];
    case 'PIPE_CROSS':
      return [0, 1, 2, 3];
    case 'WINDOW_PORT':
      return [1, 3];
    case 'EVAPORATOR':
      return tile.outPorts;
    case 'COMPRESSOR':
      return [...tile.inPorts, ...tile.outPorts];
    case 'SINK_INDOOR':
    case 'SINK_OUTDOOR':
      return tile.inPorts;
    default:
      return [];
  }
}

export interface SimEventCallbacks {
  onLeakRupture?: (col: number, row: number) => void;
  onLevelComplete?: () => void;
  onOverheatFail?: (label: string) => void;
}

export class ThermoSimulation {
  public level: LevelConfig;
  public levelIndex: number;
  public grid: TileRuntime[][] = [];
  public state: SimState;
  public callbacks: SimEventCallbacks;
  public overheatReason = '';
  public totalWelds = 0;

  constructor(level: LevelConfig, levelIndex: number, score: number, callbacks: SimEventCallbacks = {}) {
    this.level = level;
    this.levelIndex = levelIndex;
    this.callbacks = callbacks;
    this.state = {
      screen: 'playing',
      levelIndex,
      levelId: level.id,
      score,
      lives: 3,
      roomTemp: level.startTemp,
      targetTemp: level.targetTemp,
      qCoolActive: 0,
      workActive: 0,
      qHotActive: 0,
      netIndoorHeat: 0,
      stabilizePct: 0,
      circuitConnected: false,
      activeLeaks: 0,
      coolantCount: level.startCoolant,
      shieldsLeft: level.shieldsAvailable,
      tool: 'ROTATE',
      player: { x: 0, y: 0, tool: 'ROTATE' },
    };
    this.buildGrid();
    this.recomputeFlux();
  }

  private buildGrid(): void {
    this.grid = [];
    for (let r = 0; r < this.level.rows; r++) {
      const row: TileRuntime[] = [];
      for (let c = 0; c < this.level.cols; c++) {
        row.push({
          col: c,
          row: r,
          kind: 'EMPTY',
          rotation: 0,
          label: '',
          inPorts: [],
          outPorts: [],
          rotatable: false,
          weakened: false,
          leaking: false,
          leakTimer: 0,
          welded: false,
          hasCoolant: false,
          hasShield: false,
          integrity: 100,
          dangerActive: false,
          flux: 'NONE',
          flowDirs: [],
          inFlowDirs: [],
        });
      }
      this.grid.push(row);
    }

    for (const bp of this.level.tiles) {
      const t = this.grid[bp.row]?.[bp.col];
      if (!t) continue;
      t.kind = bp.kind;
      t.rotation = bp.rotation ?? 0;
      t.label = bp.label ?? '';
      t.inPorts = bp.inPorts ? [...bp.inPorts] : [];
      t.outPorts = bp.outPorts ? [...bp.outPorts] : [];
      t.rotatable =
        bp.kind === 'PIPE_STRAIGHT' ||
        bp.kind === 'PIPE_ELBOW' ||
        bp.kind === 'PIPE_TEE' ||
        bp.kind === 'PIPE_CROSS';
      t.weakened = Boolean(bp.weakened);
      t.hasCoolant = Boolean(bp.hasCoolant);
    }
  }

  public getTile(col: number, row: number): TileRuntime | null {
    if (row < 0 || row >= this.level.rows || col < 0 || col >= this.level.cols) return null;
    return this.grid[row][col];
  }

  public setTool(tool: ToolMode): void {
    this.state.tool = tool;
    this.state.player.tool = tool;
  }

  public rotateTile(col: number, row: number): boolean {
    const tile = this.getTile(col, row);
    if (!tile || !tile.rotatable) return false;
    tile.rotation = (tile.rotation + 1) % 4;
    this.recomputeFlux();
    return true;
  }

  public collectCoolant(col: number, row: number): boolean {
    const tile = this.getTile(col, row);
    if (!tile || !tile.hasCoolant) return false;
    tile.hasCoolant = false;
    this.state.coolantCount += 1;
    this.state.score += 75;
    return true;
  }

  public toggleShield(col: number, row: number): 'placed' | 'removed' | 'none' {
    const tile = this.getTile(col, row);
    if (!tile) return 'none';
    if (tile.hasShield) {
      tile.hasShield = false;
      this.state.shieldsLeft += 1;
      this.recomputeFlux();
      return 'removed';
    }
    // Shields can be deployed onto FRAGILE zones (insulating them) or EMPTY tiles (thermal barrier)
    if ((tile.kind === 'FRAGILE' || tile.kind === 'EMPTY') && !tile.hasCoolant && this.state.shieldsLeft > 0) {
      tile.hasShield = true;
      this.state.shieldsLeft -= 1;
      this.recomputeFlux();
      return 'placed';
    }
    return 'none';
  }

  public weldTile(col: number, row: number): 'welded' | 'no_coolant' | 'invalid' {
    const tile = this.getTile(col, row);
    if (!tile || !tile.weakened || tile.welded) return 'invalid';
    if (this.state.coolantCount <= 0) return 'no_coolant';
    this.state.coolantCount -= 1;
    tile.welded = true;
    tile.leaking = false;
    tile.leakTimer = 0;
    this.totalWelds += 1;
    this.state.score += 150;
    this.recomputeFlux();
    return 'welded';
  }

  public recomputeFlux(): void {
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const t = this.grid[r][c];
        t.flux = 'NONE';
        t.flowDirs = [];
        t.inFlowDirs = [];
        t.dangerActive = false;
      }
    }

    const poweredCompressors = new Set<TileRuntime>();
    const coolQueue: TileRuntime[] = [];

    // 1. Seed COOL flux from EVAPORATORs
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const t = this.grid[r][c];
        if (t.kind === 'EVAPORATOR') {
          t.flux = 'COOL';
          coolQueue.push(t);
        }
      }
    }

    while (coolQueue.length > 0) {
      const cur = coolQueue.shift()!;
      const outDirs = cur.kind === 'EVAPORATOR' ? cur.outPorts : getTilePorts(cur);
      for (const dir of outDirs) {
        const next = this.getTile(cur.col + DX[dir], cur.row + DY[dir]);
        if (!next) continue;
        const opp = oppositeDir(dir);
        if (next.kind === 'COMPRESSOR') {
          if (next.inPorts.includes(opp)) {
            poweredCompressors.add(next);
            if (!cur.flowDirs.includes(dir)) cur.flowDirs.push(dir);
            if (!next.inFlowDirs.includes(opp)) next.inFlowDirs.push(opp);
          }
          continue;
        }
        if (
          next.kind === 'PIPE_STRAIGHT' ||
          next.kind === 'PIPE_ELBOW' ||
          next.kind === 'PIPE_TEE' ||
          next.kind === 'PIPE_CROSS' ||
          next.kind === 'WINDOW_PORT'
        ) {
          const nextPorts = getTilePorts(next);
          if (nextPorts.includes(opp)) {
            if (next.flux === 'NONE') {
              next.flux = 'COOL';
              coolQueue.push(next);
            }
            if (!cur.flowDirs.includes(dir) && !next.flowDirs.includes(opp)) {
              cur.flowDirs.push(dir);
              if (!next.inFlowDirs.includes(opp)) next.inFlowDirs.push(opp);
            }
          }
        }
      }
    }

    // 2. Seed HOT flux from powered COMPRESSORs
    const hotQueue: TileRuntime[] = [];
    for (const comp of poweredCompressors) {
      comp.flux = 'HOT';
      hotQueue.push(comp);
    }

    while (hotQueue.length > 0) {
      const cur = hotQueue.shift()!;
      const outDirs = cur.kind === 'COMPRESSOR' ? cur.outPorts : getTilePorts(cur);
      for (const dir of outDirs) {
        const next = this.getTile(cur.col + DX[dir], cur.row + DY[dir]);
        if (!next) continue;
        const opp = oppositeDir(dir);
        if (next.kind === 'EVAPORATOR' || next.kind === 'COMPRESSOR') continue;
        const nextPorts = getTilePorts(next);
        if (!nextPorts.includes(opp)) continue;

        if (next.flux !== 'HOT') {
          next.flux = 'HOT';
          if (next.kind !== 'SINK_INDOOR' && next.kind !== 'SINK_OUTDOOR') {
            hotQueue.push(next);
          }
        }
        if (!cur.flowDirs.includes(dir) && !next.flowDirs.includes(opp)) {
          cur.flowDirs.push(dir);
          if (!next.inFlowDirs.includes(opp)) next.inFlowDirs.push(opp);
        }
      }
    }

    // 3. Evaluate sinks, leaks, and fragile zone thermal exposure
    let totalSinks = 0;
    let connectedSinks = 0;
    let activeLeaks = 0;

    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const t = this.grid[r][c];
        if (t.kind === 'SINK_INDOOR' || t.kind === 'SINK_OUTDOOR') {
          totalSinks++;
          if (t.flux === 'HOT') connectedSinks++;
        }
        if (t.leaking && !t.welded) {
          activeLeaks++;
        }
      }
    }

    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const t = this.grid[r][c];
        if (t.kind !== 'FRAGILE') continue;
        if (t.hasShield) {
          t.dangerActive = false;
          continue;
        }
        let exposed = false;
        for (let d = 0; d < 4; d++) {
          const nb = this.getTile(c + DX[d], r + DY[d]);
          if (!nb) continue;
          if (nb.flux === 'HOT' || (nb.leaking && !nb.welded)) {
            exposed = true;
            break;
          }
        }
        t.dangerActive = exposed;
      }
    }

    const compActive = poweredCompressors.size > 0;
    this.state.qCoolActive = compActive ? this.level.qCool : 0;
    this.state.workActive = compActive ? this.level.work : 0;
    this.state.qHotActive = compActive ? this.level.qHot : 0;
    this.state.circuitConnected = totalSinks > 0 && connectedSinks === totalSinks;
    this.state.activeLeaks = activeLeaks;

    if (!compActive) {
      this.state.netIndoorHeat = 0;
    } else if (this.level.mode === 'SEALED_FRIDGE') {
      this.state.netIndoorHeat = this.level.qHot - this.level.qCool; // +W
    } else if (this.level.mode === 'AC_MODE') {
      this.state.netIndoorHeat = this.state.circuitConnected ? -this.level.qCool : this.level.work;
    } else {
      // HEAT_PUMP
      this.state.netIndoorHeat = this.state.circuitConnected ? this.level.qHot : 0;
    }
  }

  public getAnyFragileDanger(): boolean {
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        if (this.grid[r][c].kind === 'FRAGILE' && this.grid[r][c].dangerActive) return true;
      }
    }
    return false;
  }

  public step(dt: number): void {
    if (this.state.screen !== 'playing') return;

    let leakTriggered = false;
    let activeLeaks = 0;

    // 1. Pressure leaks on weakened joints when pressurized by HOT flux
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const t = this.grid[r][c];
        if (t.weakened && !t.welded) {
          if (t.flux === 'HOT' && !t.leaking) {
            t.leakTimer += dt;
            if (t.leakTimer >= 0.9) {
              t.leaking = true;
              leakTriggered = true;
              this.callbacks.onLeakRupture?.(c, r);
            }
          }
          if (t.leaking) activeLeaks++;
        }
      }
    }
    if (leakTriggered) {
      this.recomputeFlux();
    }
    this.state.activeLeaks = activeLeaks;

    // 2. Fragile zone integrity drain / recovery
    let anyDanger = false;
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const t = this.grid[r][c];
        if (t.kind !== 'FRAGILE') continue;
        if (t.dangerActive && !t.hasShield) {
          anyDanger = true;
          // Check if adjacent to an active steam leak (drains faster)
          let nearLeak = false;
          for (let d = 0; d < 4; d++) {
            const nb = this.getTile(c + DX[d], r + DY[d]);
            if (nb && nb.leaking && !nb.welded) nearLeak = true;
          }
          const drainRate = nearLeak ? 14 : 7.5;
          t.integrity = Math.max(0, t.integrity - drainRate * dt);
          if (t.integrity <= 0) {
            this.state.screen = 'gameover';
            this.overheatReason = `${t.label || 'Fragile Zone'} overheated from unshielded thermal exhaust! Deploy a Shield (🛡) onto fragile zones before routing hot flux.`;
            this.callbacks.onOverheatFail?.(t.label || 'Fragile Zone');
            return;
          }
        } else {
          // Gentle recovery when safe or shielded
          t.integrity = Math.min(100, t.integrity + 8 * dt);
        }
      }
    }

    // 3. Stabilization & Room Temperature progression
    const canStabilize = this.state.circuitConnected && activeLeaks === 0 && !anyDanger;
    if (canStabilize) {
      this.state.stabilizePct = Math.min(100, this.state.stabilizePct + 32 * dt);
    } else {
      this.state.stabilizePct = Math.max(0, this.state.stabilizePct - 18 * dt);
    }

    const frac = this.state.stabilizePct / 100;
    const targetDisplayTemp =
      this.level.startTemp + (this.level.targetTemp - this.level.startTemp) * frac;
    this.state.roomTemp += (targetDisplayTemp - this.state.roomTemp) * Math.min(1, dt * 4.5);

    if (this.state.stabilizePct >= 100) {
      this.state.roomTemp = this.level.targetTemp;
      this.state.score += 1000 + this.state.coolantCount * 100;
      this.state.screen = 'level_complete';
      this.callbacks.onLevelComplete?.();
    }
  }
}
