import {
  DIR_E,
  DIR_N,
  DIR_S,
  DIR_W,
  GRID_COLS,
  GRID_ROWS,
  type CellKind,
  type GameStateSnapshot,
  type GridCell,
  type GridCoord,
  type ScreenMode,
  type SimEvent,
  type ToolMode,
} from './types';

const NEIGHBORS: Array<{ dc: number; dr: number; dir: number; opp: number }> = [
  { dc: 0, dr: -1, dir: DIR_N, opp: DIR_S },
  { dc: 1, dr: 0, dir: DIR_E, opp: DIR_W },
  { dc: 0, dr: 1, dir: DIR_S, opp: DIR_N },
  { dc: -1, dr: 0, dir: DIR_W, opp: DIR_E },
];

const ROTATE_SHAPES = [
  DIR_N | DIR_S,
  DIR_E | DIR_W,
  DIR_N | DIR_E,
  DIR_E | DIR_S,
  DIR_S | DIR_W,
  DIR_W | DIR_N,
  DIR_N | DIR_E | DIR_S,
  DIR_E | DIR_S | DIR_W,
  DIR_S | DIR_W | DIR_N,
  DIR_W | DIR_N | DIR_E,
  DIR_N | DIR_E | DIR_S | DIR_W,
];

export class ThunderheadSim {
  public screen: ScreenMode = 'title';
  public wave = 1;
  public waveDischarges = 0;
  public waveTarget = 5;
  public score = 0;
  public integrity = 100;
  public surgeMeter = 0;
  public lockoutTimer = 0;
  public rodsAvailable = 3;
  public selectedTool: ToolMode = 'wire';
  public groundedCount = 0;
  public faradayCount = 0;
  public paused = false;
  public cursor: GridCoord = { col: 4, row: 3 };

  public grid: GridCell[][] = [];
  private events: SimEvent[] = [];
  private rngState = 1337;

  constructor() {
    this.initEmptyGrid();
    this.setupWave(1, true);
  }

  private rand(): number {
    // Deterministic xorshift32 for reproducible playtesting & fair layouts
    let x = this.rngState | 0;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.rngState = x;
    return ((x >>> 0) % 10000) / 10000;
  }

  private initEmptyGrid(): void {
    this.grid = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      const row: GridCell[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        row.push(this.makeCell(c, r, 'empty'));
      }
      this.grid.push(row);
    }
  }

  private makeCell(col: number, row: number, kind: CellKind): GridCell {
    return {
      col,
      row,
      kind,
      mask: 0,
      charge: 0,
      chargeRate: 0,
      overload: 0,
      ventCooldown: 0,
      rodCharges: kind === 'rod' ? 2 : 0,
      hasGroundedPath: false,
      energized: false,
      faradayShielded: false,
      flashTimer: 0,
      damageTimer: 0,
    };
  }

  public getCell(col: number, row: number): GridCell | null {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return this.grid[row][col];
  }

  public startNewGame(): void {
    this.rngState = 42079 + Math.floor(Date.now() % 10000);
    this.screen = 'playing';
    this.wave = 1;
    this.waveDischarges = 0;
    this.waveTarget = 5;
    this.score = 0;
    this.integrity = 100;
    this.surgeMeter = 0;
    this.lockoutTimer = 0;
    this.rodsAvailable = 3;
    this.selectedTool = 'wire';
    this.groundedCount = 0;
    this.faradayCount = 0;
    this.paused = false;
    this.events = [];
    this.setupWave(1, false);
  }

  public setupWave(waveNum: number, isTitlePreview: boolean): void {
    this.wave = waveNum;
    this.waveDischarges = 0;
    this.waveTarget = 4 + waveNum;
    this.initEmptyGrid();

    const baseRate = 6.2 + (waveNum - 1) * 1.45;

    if (waveNum === 1) {
      // Curated, crystal-clear opening wave demonstrating every mechanic immediately
      this.placeSpecial(1, 1, 'storm', baseRate, 28);
      this.placeSpecial(7, 1, 'storm', baseRate * 0.92, 10);
      this.placeSpecial(1, 5, 'ground');
      this.placeSpecial(7, 5, 'ground');
      this.placeSpecial(4, 3, 'observatory');
      this.placeSpecial(2, 3, 'car');
      this.placeSpecial(6, 3, 'airplane');

      // Pre-place an intuitive partial Faraday path around the car on the left
      // leaving just 1-2 tiles for the player to complete!
      this.setWire(1, 2, DIR_N | DIR_S);
      this.setWire(1, 3, DIR_N | DIR_S);
      if (isTitlePreview) {
        this.setWire(1, 4, DIR_N | DIR_S);
        this.setWire(7, 2, DIR_N | DIR_S);
        this.setWire(7, 3, DIR_N | DIR_S);
        this.setWire(7, 4, DIR_N | DIR_S);
      }
    } else {
      // Procedural escalating squall layout with guaranteed spacing
      const occupied = new Set<string>();
      const key = (c: number, r: number) => `${c},${r}`;
      const take = (c: number, r: number): boolean => {
        if (c < 0 || c >= GRID_COLS || r < 0 || r >= GRID_ROWS) return false;
        if (occupied.has(key(c, r))) return false;
        occupied.add(key(c, r));
        return true;
      };

      // Place 2-3 ground nodes in lower / outer rows
      const groundCount = waveNum >= 4 ? 3 : 2;
      const groundCandidates: GridCoord[] = [
        { col: 1, row: 5 },
        { col: 7, row: 5 },
        { col: 4, row: 6 },
        { col: 0, row: 4 },
        { col: 8, row: 4 },
      ];
      this.shuffle(groundCandidates);
      for (let i = 0; i < groundCount && i < groundCandidates.length; i++) {
        const g = groundCandidates[i];
        if (take(g.col, g.row)) {
          this.placeSpecial(g.col, g.row, 'ground');
        }
      }

      // Place 2-3 hilltop observatories in central band
      const obsCount = Math.min(3, 1 + Math.floor(waveNum / 2));
      const obsCandidates: GridCoord[] = [
        { col: 4, row: 3 },
        { col: 3, row: 4 },
        { col: 5, row: 4 },
        { col: 4, row: 2 },
      ];
      this.shuffle(obsCandidates);
      for (let i = 0; i < obsCount && i < obsCandidates.length; i++) {
        const o = obsCandidates[i];
        if (take(o.col, o.row)) {
          this.placeSpecial(o.col, o.row, 'observatory');
        }
      }

      // Place cars & airplanes (Faraday targets) in interior cells with perimeter space
      const vehicleSpots: GridCoord[] = [
        { col: 2, row: 3 },
        { col: 6, row: 3 },
        { col: 2, row: 2 },
        { col: 6, row: 2 },
        { col: 3, row: 2 },
        { col: 5, row: 2 },
      ];
      this.shuffle(vehicleSpots);
      let placedCars = 0;
      let placedPlanes = 0;
      const targetVehicles = Math.min(4, 2 + Math.floor(waveNum / 3));
      for (const spot of vehicleSpots) {
        if (placedCars + placedPlanes >= targetVehicles) break;
        if (!take(spot.col, spot.row)) continue;
        if (placedCars <= placedPlanes) {
          this.placeSpecial(spot.col, spot.row, 'car');
          placedCars++;
        } else {
          this.placeSpecial(spot.col, spot.row, 'airplane');
          placedPlanes++;
        }
      }

      // Place 2-4 storm updraft cells along upper/side ridge
      const stormCount = Math.min(4, 2 + Math.floor((waveNum - 1) / 2));
      const stormSpots: GridCoord[] = [
        { col: 1, row: 0 },
        { col: 7, row: 0 },
        { col: 4, row: 0 },
        { col: 0, row: 1 },
        { col: 8, row: 1 },
        { col: 2, row: 0 },
        { col: 6, row: 0 },
      ];
      this.shuffle(stormSpots);
      for (let i = 0; i < stormCount && i < stormSpots.length; i++) {
        const s = stormSpots[i];
        if (take(s.col, s.row)) {
          const stagger = (i * 18) % 45;
          const jitter = 0.88 + this.rand() * 0.24;
          this.placeSpecial(s.col, s.row, 'storm', baseRate * jitter, stagger);
        }
      }
    }

    this.recomputeLivePaths();
  }

  private shuffle<T>(arr: T[]): void {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.rand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
  }

  private placeSpecial(
    col: number,
    row: number,
    kind: CellKind,
    chargeRate = 0,
    initialCharge = 0
  ): void {
    const cell = this.makeCell(col, row, kind);
    cell.chargeRate = chargeRate;
    cell.charge = initialCharge;
    if (kind === 'storm' || kind === 'ground' || kind === 'rod') {
      cell.mask = DIR_N | DIR_E | DIR_S | DIR_W;
    }
    this.grid[row][col] = cell;
  }

  private setWire(col: number, row: number, mask: number): void {
    const cell = this.makeCell(col, row, 'wire');
    cell.mask = mask;
    this.grid[row][col] = cell;
  }

  public isConductive(cell: GridCell | null): boolean {
    if (!cell) return false;
    return (
      cell.kind === 'wire' ||
      cell.kind === 'storm' ||
      cell.kind === 'ground' ||
      cell.kind === 'rod'
    );
  }

  public interactCell(
    col: number,
    row: number,
    overrideTool?: ToolMode,
    isDrag = false,
    prevCoord?: GridCoord | null
  ): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (this.lockoutTimer > 0) {
      if (!isDrag) {
        this.events.push({ type: 'lockout', col, row, label: 'LOCKED OUT' });
      }
      return false;
    }

    const cell = this.getCell(col, row);
    if (!cell) return false;
    const tool = overrideTool ?? this.selectedTool;
    this.cursor = { col, row };

    // Clicking a storm cell in wire or vent mode vents its updraft charge!
    if (cell.kind === 'storm' && (tool === 'vent' || (tool === 'wire' && !isDrag))) {
      return this.ventStormCell(cell);
    }

    if (tool === 'erase') {
      if (cell.kind === 'wire') {
        this.grid[row][col] = this.makeCell(col, row, 'empty');
        this.recomputeLivePaths();
        this.events.push({ type: 'erase', col, row });
        return true;
      }
      return false;
    }

    if (tool === 'rod') {
      if (cell.kind === 'empty' && this.rodsAvailable > 0) {
        this.rodsAvailable--;
        this.placeSpecial(col, row, 'rod');
        this.connectNeighborsTo(col, row);
        this.recomputeLivePaths();
        this.events.push({ type: 'rod', col, row, label: 'ROD DEPLOYED' });
        return true;
      }
      return false;
    }

    if (tool === 'wire') {
      if (cell.kind === 'empty') {
        let mask = 0;
        // Connect toward dragged previous cell if adjacent
        if (prevCoord) {
          const dc = prevCoord.col - col;
          const dr = prevCoord.row - row;
          const nb = NEIGHBORS.find((n) => n.dc === dc && n.dr === dr);
          if (nb) {
            mask |= nb.dir;
            const prevCell = this.getCell(prevCoord.col, prevCoord.row);
            if (prevCell && prevCell.kind === 'wire') {
              prevCell.mask |= nb.opp;
            }
          }
        }
        // Auto-connect to adjacent conductive tiles
        for (const n of NEIGHBORS) {
          const adj = this.getCell(col + n.dc, row + n.dr);
          if (adj && this.isConductive(adj)) {
            mask |= n.dir;
            if (adj.kind === 'wire') {
              adj.mask |= n.opp;
            }
          }
        }
        if (mask === 0) {
          mask = DIR_E | DIR_W;
        }
        this.setWire(col, row, mask);
        this.recomputeLivePaths();
        this.events.push({ type: 'place', col, row });
        return true;
      } else if (cell.kind === 'wire') {
        if (isDrag && prevCoord) {
          const dc = prevCoord.col - col;
          const dr = prevCoord.row - row;
          const nb = NEIGHBORS.find((n) => n.dc === dc && n.dr === dr);
          if (nb) {
            const before = cell.mask;
            cell.mask |= nb.dir;
            const prevCell = this.getCell(prevCoord.col, prevCoord.row);
            if (prevCell && prevCell.kind === 'wire') {
              prevCell.mask |= nb.opp;
            }
            if (cell.mask !== before) {
              this.recomputeLivePaths();
              this.events.push({ type: 'place', col, row });
              return true;
            }
          }
          return false;
        } else if (!isDrag) {
          // Rotate wire 90 degrees clockwise, or cycle to next shape if symmetric
          const rotated = this.rotateMaskCW(cell.mask);
          if (rotated === cell.mask) {
            const idx = ROTATE_SHAPES.indexOf(cell.mask);
            cell.mask = ROTATE_SHAPES[(idx + 1) % ROTATE_SHAPES.length];
          } else {
            cell.mask = rotated;
          }
          this.recomputeLivePaths();
          this.events.push({ type: 'rotate', col, row });
          return true;
        }
      }
    }

    return false;
  }

  private connectNeighborsTo(col: number, row: number): void {
    for (const n of NEIGHBORS) {
      const adj = this.getCell(col + n.dc, row + n.dr);
      if (adj && adj.kind === 'wire') {
        adj.mask |= n.opp;
      }
    }
  }

  private rotateMaskCW(mask: number): number {
    let next = 0;
    if (mask & DIR_N) next |= DIR_E;
    if (mask & DIR_E) next |= DIR_S;
    if (mask & DIR_S) next |= DIR_W;
    if (mask & DIR_W) next |= DIR_N;
    return next;
  }

  private ventStormCell(cell: GridCell): boolean {
    if (cell.ventCooldown > 0 || cell.charge < 8) return false;
    cell.charge = Math.max(0, cell.charge - 30);
    cell.ventCooldown = 1.25;
    cell.flashTimer = 0.3;
    this.score += 25;
    this.events.push({
      type: 'vent',
      col: cell.col,
      row: cell.row,
      value: 25,
      label: 'UPDRAFT VENTED',
    });
    return true;
  }

  public triggerReadyDischarges(): boolean {
    if (this.screen !== 'playing' || this.paused || this.lockoutTimer > 0) return false;
    let fired = false;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid[r][c];
        if (cell.kind === 'storm' && cell.hasGroundedPath && cell.charge >= 55) {
          this.executeStormDischarge(cell);
          fired = true;
        }
      }
    }
    return fired;
  }

  public countReadyDischarges(): number {
    let count = 0;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid[r][c];
        if (cell.kind === 'storm' && cell.hasGroundedPath && cell.charge >= 55) {
          count++;
        }
      }
    }
    return count;
  }

  public step(dt: number): void {
    const clampedDt = Math.min(dt, 0.1);
    if (this.paused) return;

    // Decay visual timers even on title screen
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid[r][c];
        if (cell.flashTimer > 0) cell.flashTimer = Math.max(0, cell.flashTimer - clampedDt);
        if (cell.damageTimer > 0) cell.damageTimer = Math.max(0, cell.damageTimer - clampedDt);
        if (cell.ventCooldown > 0) cell.ventCooldown = Math.max(0, cell.ventCooldown - clampedDt);
        if (cell.kind === 'wire' && cell.overload > 0) {
          cell.overload = Math.max(0, cell.overload - 9.5 * clampedDt);
        }
      }
    }

    if (this.screen === 'title') {
      // Gentle preview animation on title screen
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const cell = this.grid[r][c];
          if (cell.kind === 'storm') {
            cell.charge += 12 * clampedDt;
            if (cell.charge >= 100) {
              cell.charge = 0;
              const path = this.findGroundedPath(cell.col, cell.row);
              if (path) {
                this.events.push({ type: 'discharge', col: cell.col, row: cell.row, path });
              }
            }
          }
        }
      }
      return;
    }

    if (this.screen !== 'playing') return;

    // Lockout countdown
    if (this.lockoutTimer > 0) {
      this.lockoutTimer = Math.max(0, this.lockoutTimer - clampedDt);
      if (this.lockoutTimer === 0) {
        this.surgeMeter = 22;
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c < GRID_COLS; c++) {
            const cell = this.grid[r][c];
            if (cell.kind === 'wire') {
              cell.overload = Math.max(0, cell.overload - 45);
            }
          }
        }
      }
    } else if (this.surgeMeter > 0) {
      this.surgeMeter = Math.max(0, this.surgeMeter - 5.5 * clampedDt);
    }

    // Build storm updraft charge separation
    const readyToFire: GridCell[] = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid[r][c];
        if (cell.kind === 'storm') {
          cell.charge += cell.chargeRate * clampedDt;
          if (cell.charge >= 100) {
            readyToFire.push(cell);
          }
        }
      }
    }

    for (const stormCell of readyToFire) {
      if (this.screen !== 'playing') break;
      this.executeStormDischarge(stormCell);
    }
  }

  private executeStormDischarge(stormCell: GridCell): void {
    stormCell.charge = 0;
    stormCell.flashTimer = 0.55;
    const path = this.findGroundedPath(stormCell.col, stormCell.row);

    if (path && path.length >= 2) {
      // Controlled Ground Strike!
      this.groundedCount++;
      this.waveDischarges++;
      this.score += 100;

      // Light up path and accumulate thermal overload on wires
      const overloadedWires: GridCell[] = [];
      const shieldedVehicles = new Set<GridCell>();

      for (const coord of path) {
        const c = this.getCell(coord.col, coord.row);
        if (!c) continue;
        c.flashTimer = 0.55;
        if (c.kind === 'wire') {
          c.overload += 36;
          if (c.overload > 100) {
            overloadedWires.push(c);
          }
          // Check adjacent cars & airplanes for Faraday-cage bonus!
          for (const n of NEIGHBORS) {
            const adj = this.getCell(c.col + n.dc, c.row + n.dr);
            if (adj && (adj.kind === 'car' || adj.kind === 'airplane')) {
              shieldedVehicles.add(adj);
            }
          }
        }
      }

      this.events.push({
        type: 'discharge',
        col: stormCell.col,
        row: stormCell.row,
        path,
        value: 100,
        label: 'GROUNDED +100',
      });

      // Award Faraday-cage shielding bonuses
      for (const v of shieldedVehicles) {
        this.faradayCount++;
        this.score += 150;
        v.flashTimer = 0.7;
        this.events.push({
          type: 'faraday',
          col: v.col,
          row: v.row,
          value: 150,
          label: 'FARADAY +150',
        });
      }

      // Cascading grid surges if any wire overheated
      if (overloadedWires.length > 0) {
        this.triggerCascadingSurge(overloadedWires);
      }

      // Check wave clear
      if (this.waveDischarges >= this.waveTarget && this.screen === 'playing') {
        const nextWave = this.wave + 1;
        this.score += 250 * this.wave;
        this.integrity = Math.min(100, this.integrity + 12);
        this.rodsAvailable = Math.min(5, this.rodsAvailable + 2);
        this.surgeMeter = Math.max(0, this.surgeMeter - 25);
        this.events.push({
          type: 'waveClear',
          value: nextWave,
          label: `SQUALL CLEARED — WAVE ${nextWave}`,
        });
        this.setupWave(nextWave, false);
      }
      return;
    }

    // Uncontrolled Strike! Check if a Lightning Rod can intercept it
    const targets = this.collectVulnerableTargets();
    const primaryTarget = this.findNearestCell(stormCell, targets);
    const interceptor = this.findInterceptingRod(stormCell, primaryTarget);

    if (interceptor) {
      interceptor.rodCharges--;
      interceptor.flashTimer = 0.65;
      this.score += 75;
      this.groundedCount++;
      this.waveDischarges++;
      this.addSurge(12);
      this.events.push({
        type: 'intercept',
        col: stormCell.col,
        row: stormCell.row,
        target: { col: interceptor.col, row: interceptor.row },
        value: 75,
        label: 'ROD INTERCEPT +75',
      });
      if (interceptor.rodCharges <= 0) {
        this.grid[interceptor.row][interceptor.col] = this.makeCell(
          interceptor.col,
          interceptor.row,
          'empty'
        );
        this.recomputeLivePaths();
      }
      if (this.waveDischarges >= this.waveTarget && this.screen === 'playing') {
        const nextWave = this.wave + 1;
        this.score += 250 * this.wave;
        this.integrity = Math.min(100, this.integrity + 12);
        this.rodsAvailable = Math.min(5, this.rodsAvailable + 2);
        this.events.push({
          type: 'waveClear',
          value: nextWave,
          label: `SQUALL CLEARED — WAVE ${nextWave}`,
        });
        this.setupWave(nextWave, false);
      }
      return;
    }

    // Direct uncontrolled strike on Observatory or Vehicle!
    const victim = primaryTarget ?? stormCell;
    const dmg = victim.kind === 'observatory' ? 20 : 15;
    victim.damageTimer = 0.65;
    this.integrity = Math.max(0, this.integrity - dmg);
    this.addSurge(34);
    this.events.push({
      type: 'damage',
      col: stormCell.col,
      row: stormCell.row,
      target: { col: victim.col, row: victim.row },
      value: dmg,
      label: `STRIKE -${dmg}%`,
    });

    if (this.integrity <= 0) {
      this.screen = 'gameover';
      this.events.push({ type: 'gameover' });
    }
  }

  private triggerCascadingSurge(overloadedWires: GridCell[]): void {
    const surgeDrain = Math.min(18, 6 + overloadedWires.length * 3);
    this.integrity = Math.max(0, this.integrity - surgeDrain);
    this.addSurge(26 + overloadedWires.length * 10);

    for (const w of overloadedWires) {
      w.overload = 85;
      w.damageTimer = 0.6;
      // Cascade thermal load into neighboring wires
      for (const n of NEIGHBORS) {
        const adj = this.getCell(w.col + n.dc, w.row + n.dr);
        if (adj && adj.kind === 'wire') {
          adj.overload = Math.min(115, adj.overload + 24);
          adj.damageTimer = 0.45;
        }
      }
    }

    const first = overloadedWires[0];
    this.events.push({
      type: 'surge',
      col: first.col,
      row: first.row,
      value: surgeDrain,
      label: `CASCADING SURGE -${surgeDrain}%`,
    });

    if (this.integrity <= 0) {
      this.screen = 'gameover';
      this.events.push({ type: 'gameover' });
    }
  }

  private addSurge(amount: number): void {
    if (this.lockoutTimer > 0) return;
    this.surgeMeter = Math.min(100, this.surgeMeter + amount);
    if (this.surgeMeter >= 100) {
      this.lockoutTimer = 3.5;
      this.events.push({
        type: 'lockout',
        label: 'SYSTEM LOCKOUT!',
      });
    }
  }

  private collectVulnerableTargets(): GridCell[] {
    const list: GridCell[] = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid[r][c];
        if (
          cell.kind === 'observatory' ||
          cell.kind === 'car' ||
          cell.kind === 'airplane'
        ) {
          list.push(cell);
        }
      }
    }
    return list;
  }

  private findNearestCell(from: GridCell, list: GridCell[]): GridCell | null {
    let best: GridCell | null = null;
    let bestDist = Infinity;
    for (const item of list) {
      const d = Math.hypot(item.col - from.col, item.row - from.row);
      if (d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    return best;
  }

  private findInterceptingRod(
    storm: GridCell,
    target: GridCell | null
  ): GridCell | null {
    const rods: GridCell[] = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid[r][c];
        if (cell.kind === 'rod' && cell.rodCharges > 0) {
          rods.push(cell);
        }
      }
    }
    for (const rod of rods) {
      const nearTarget =
        target !== null &&
        Math.abs(rod.col - target.col) <= 1 &&
        Math.abs(rod.row - target.row) <= 1;
      const nearStorm =
        Math.abs(rod.col - storm.col) <= 1 && Math.abs(rod.row - storm.row) <= 1;
      if (nearTarget || nearStorm) {
        return rod;
      }
    }
    return null;
  }

  public findGroundedPath(startCol: number, startRow: number): GridCoord[] | null {
    const start = this.getCell(startCol, startRow);
    if (!start) return null;

    const queue: GridCoord[] = [{ col: startCol, row: startRow }];
    const parent = new Map<string, GridCoord | null>();
    const key = (c: number, r: number) => `${c},${r}`;
    parent.set(key(startCol, startRow), null);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const currCell = this.getCell(curr.col, curr.row);
      if (!currCell) continue;

      if (
        (curr.col !== startCol || curr.row !== startRow) &&
        (currCell.kind === 'ground' || currCell.kind === 'rod')
      ) {
        // Reconstruct path
        const path: GridCoord[] = [];
        let node: GridCoord | null = curr;
        while (node) {
          path.push(node);
          node = parent.get(key(node.col, node.row)) ?? null;
        }
        path.reverse();
        return path;
      }

      for (const n of NEIGHBORS) {
        if ((currCell.mask & n.dir) === 0) continue;
        const nc = curr.col + n.dc;
        const nr = curr.row + n.dr;
        const nextCell = this.getCell(nc, nr);
        if (!nextCell) continue;
        if (!this.isConductive(nextCell)) continue;
        if (nextCell.kind === 'storm') continue;
        if ((nextCell.mask & n.opp) === 0) continue;

        const nKey = key(nc, nr);
        if (parent.has(nKey)) continue;
        parent.set(nKey, curr);
        queue.push({ col: nc, row: nr });
      }
    }

    return null;
  }

  public recomputeLivePaths(): void {
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid[r][c];
        cell.hasGroundedPath = false;
        cell.energized = false;
        cell.faradayShielded = false;
      }
    }

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid[r][c];
        if (cell.kind !== 'storm') continue;
        const path = this.findGroundedPath(c, r);
        if (path) {
          cell.hasGroundedPath = true;
          for (const p of path) {
            const pc = this.getCell(p.col, p.row);
            if (!pc) continue;
            pc.energized = true;
            if (pc.kind === 'wire') {
              for (const n of NEIGHBORS) {
                const adj = this.getCell(pc.col + n.dc, pc.row + n.dr);
                if (adj && (adj.kind === 'car' || adj.kind === 'airplane')) {
                  adj.faradayShielded = true;
                }
              }
            }
          }
        }
      }
    }
  }

  public drainEvents(): SimEvent[] {
    if (this.events.length === 0) return [];
    const copy = this.events;
    this.events = [];
    return copy;
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      wave: this.wave,
      waveDischarges: this.waveDischarges,
      waveTarget: this.waveTarget,
      score: this.score,
      integrity: Math.round(this.integrity),
      surgeMeter: Math.round(this.surgeMeter),
      lockoutTimer: Number(this.lockoutTimer.toFixed(2)),
      rodsAvailable: this.rodsAvailable,
      selectedTool: this.selectedTool,
      groundedCount: this.groundedCount,
      faradayCount: this.faradayCount,
      readyDischarges: this.countReadyDischarges(),
      lives: Math.max(0, Math.ceil(this.integrity / 20)),
      player: { ...this.cursor },
    };
  }
}
