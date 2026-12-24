import { LevelConfig } from './types';

// Directions: 0=N, 1=E, 2=S, 3=W

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    code: 'CASE 1/4',
    title: 'The Open Fridge Paradox',
    subtitle: 'Sealed Room — Why an open fridge warms your room',
    mode: 'SEALED_FRIDGE',
    cols: 8,
    rows: 5,
    wallCol: -1,
    outdoorSide: 'NONE',
    qCool: 200,
    work: 100,
    qHot: 300,
    startTemp: 24.0,
    targetTemp: 27.5,
    outdoorTemp: 24.0,
    shieldsAvailable: 1,
    startCoolant: 0,
    hint: 'Rotate valves to connect Fridge → Compressor → Exhaust. Shield the fragile sensor & weld the leak with Coolant!',
    findingTitle: 'Paradox Proven: Net Heater (+100 J/s)',
    findingText:
      'Energy is conserved! Opening the fridge pulls 200 J/s from room air, adds 100 J/s of electrical compressor work (+W), and dumps 300 J/s right back into the same sealed room. Net room heat = +100 J/s!',
    tiles: [
      { col: 0, row: 2, kind: 'EVAPORATOR', label: 'OPEN FRIDGE', outPorts: [1] },
      { col: 1, row: 2, kind: 'PIPE_STRAIGHT', rotation: 0 }, // needs 1 (E-W)
      { col: 2, row: 2, kind: 'PIPE_ELBOW', rotation: 2 },    // needs 3 (W-N)
      { col: 2, row: 1, kind: 'PIPE_ELBOW', rotation: 0 },    // needs 1 (E-S)
      { col: 3, row: 1, kind: 'COMPRESSOR', label: 'COMP +100W', inPorts: [3], outPorts: [1] },
      { col: 4, row: 1, kind: 'PIPE_STRAIGHT', rotation: 0, weakened: true }, // needs 1 (E-W), leaks!
      { col: 5, row: 1, kind: 'PIPE_ELBOW', rotation: 3 },    // needs 2 (S-W)
      { col: 5, row: 2, kind: 'PIPE_STRAIGHT', rotation: 1 }, // needs 0 (N-S)
      { col: 5, row: 3, kind: 'PIPE_ELBOW', rotation: 2 },    // needs 0 (N-E)
      { col: 6, row: 3, kind: 'SINK_INDOOR', label: 'BACK COILS', inPorts: [3] },
      // Fragile zone adjacent to hot pipe (4,1) and (5,2)
      { col: 4, row: 2, kind: 'FRAGILE', label: 'LAB SENSOR' },
      // Collectible Coolant canisters
      { col: 1, row: 3, kind: 'EMPTY', hasCoolant: true },
      { col: 6, row: 1, kind: 'EMPTY', hasCoolant: true },
    ],
  },
  {
    id: 2,
    code: 'CASE 2/4',
    title: 'Window Venting (AC Mode)',
    subtitle: 'Place condenser coils outside the window to cool the room',
    mode: 'AC_MODE',
    cols: 8,
    rows: 5,
    wallCol: 5,
    outdoorSide: 'RIGHT',
    qCool: 250,
    work: 100,
    qHot: 350,
    startTemp: 30.0,
    targetTemp: 21.0,
    outdoorTemp: 33.0,
    shieldsAvailable: 2,
    startCoolant: 0,
    hint: 'Pump indoor heat through the Window Port to the Outdoor Exhaust. Shield both indoor fragile zones & weld the leaks!',
    findingTitle: 'Air Conditioner Mode (-250 J/s Indoors)',
    findingText:
      'Same fridge physics—different wall! By routing the 350 J/s condenser exhaust outside the window, the indoor room loses 250 J/s and cools down to 21.0°C while the outside air absorbs the waste heat.',
    tiles: [
      // Exterior wall at col 5 with Window Port at (5,1)
      { col: 5, row: 0, kind: 'WALL' },
      { col: 5, row: 1, kind: 'WINDOW_PORT', label: 'WINDOW' },
      { col: 5, row: 2, kind: 'WALL' },
      { col: 5, row: 3, kind: 'WALL' },
      { col: 5, row: 4, kind: 'WALL' },

      // Indoor Evaporator -> Compressor -> Window
      { col: 0, row: 3, kind: 'EVAPORATOR', label: 'INDOOR COIL', outPorts: [1] },
      { col: 1, row: 3, kind: 'PIPE_ELBOW', rotation: 1 },    // needs 3 (W-N)
      { col: 1, row: 2, kind: 'PIPE_STRAIGHT', rotation: 1 }, // needs 0 (N-S)
      { col: 1, row: 1, kind: 'PIPE_ELBOW', rotation: 3 },    // needs 1 (E-S)
      { col: 2, row: 1, kind: 'COMPRESSOR', label: 'COMP +100W', inPorts: [3], outPorts: [1] },
      { col: 3, row: 1, kind: 'PIPE_STRAIGHT', rotation: 0, weakened: true }, // needs 1 (E-W)
      { col: 4, row: 1, kind: 'PIPE_STRAIGHT', rotation: 0 }, // needs 1 (E-W)

      // Outdoor Window -> Exhaust
      { col: 6, row: 1, kind: 'PIPE_ELBOW', rotation: 0 },    // needs 2 (S-W)
      { col: 6, row: 2, kind: 'PIPE_STRAIGHT', rotation: 1, weakened: true }, // needs 0 (N-S)
      { col: 6, row: 3, kind: 'PIPE_ELBOW', rotation: 3 },    // needs 0 (N-E)
      { col: 7, row: 3, kind: 'SINK_OUTDOOR', label: 'OUTDOOR VENT', inPorts: [3] },

      // Fragile Zones
      { col: 3, row: 2, kind: 'FRAGILE', label: 'MICROSCOPE' },
      { col: 4, row: 2, kind: 'FRAGILE', label: 'GLASS PROBE' },

      // Coolant Canisters
      { col: 2, row: 3, kind: 'EMPTY', hasCoolant: true },
      { col: 4, row: 3, kind: 'EMPTY', hasCoolant: true },
      { col: 7, row: 1, kind: 'EMPTY', hasCoolant: true },
    ],
  },
  {
    id: 3,
    code: 'CASE 3/4',
    title: 'Winter Heat Pump Mode',
    subtitle: 'Reverse the loop: pull heat from cold winter air into the house',
    mode: 'HEAT_PUMP',
    cols: 8,
    rows: 5,
    wallCol: 2,
    outdoorSide: 'LEFT',
    qCool: 250,
    work: 100,
    qHot: 350,
    startTemp: 14.0,
    targetTemp: 22.0,
    outdoorTemp: -5.0,
    shieldsAvailable: 2,
    startCoolant: 0,
    hint: 'Even -5°C winter air holds thermal energy! Pull ambient heat inside through the window to deliver 350 J/s of heating.',
    findingTitle: 'Heat Pump Efficiency: COP 3.5× (350% Output!)',
    findingText:
      'A winter heat pump runs an air conditioner in reverse! By moving 250 J/s from cold outdoor air plus 100 J/s of electricity, it delivers 350 J/s of cozy heat indoors—3.5× more efficient than an electric space heater!',
    tiles: [
      // Exterior wall at col 2 with Window Port at (2,2)
      { col: 2, row: 0, kind: 'WALL' },
      { col: 2, row: 1, kind: 'WALL' },
      { col: 2, row: 2, kind: 'WINDOW_PORT', label: 'WINDOW' },
      { col: 2, row: 3, kind: 'WALL' },
      { col: 2, row: 4, kind: 'WALL' },

      // Outdoor Evaporator (-5°C winter air still has heat!)
      { col: 0, row: 1, kind: 'EVAPORATOR', label: 'WINTER COIL', outPorts: [1] },
      { col: 1, row: 1, kind: 'PIPE_ELBOW', rotation: 0 }, // needs 2 (S-W)
      { col: 1, row: 2, kind: 'PIPE_ELBOW', rotation: 3 }, // needs 0 (N-E)

      // Indoor Compressor -> Radiator
      { col: 3, row: 2, kind: 'COMPRESSOR', label: 'COMP +100W', inPorts: [3], outPorts: [1] },
      { col: 4, row: 2, kind: 'PIPE_ELBOW', rotation: 1 }, // needs 3 (W-N)
      { col: 4, row: 1, kind: 'PIPE_ELBOW', rotation: 2, weakened: true }, // needs 1 (E-S)
      { col: 5, row: 1, kind: 'PIPE_STRAIGHT', rotation: 0 }, // needs 1 (E-W)
      { col: 6, row: 1, kind: 'PIPE_ELBOW', rotation: 3, weakened: true }, // needs 2 (S-W)
      { col: 6, row: 2, kind: 'PIPE_STRAIGHT', rotation: 1 }, // needs 0 (N-S)
      { col: 6, row: 3, kind: 'PIPE_ELBOW', rotation: 2 }, // needs 0 (N-E)
      { col: 7, row: 3, kind: 'SINK_INDOOR', label: 'RADIATOR', inPorts: [3] },

      // Fragile Zones
      { col: 5, row: 2, kind: 'FRAGILE', label: 'THERMOGRAPH' },
      { col: 5, row: 0, kind: 'FRAGILE', label: 'SMOKE NODE' },

      // Coolant Canisters
      { col: 0, row: 3, kind: 'EMPTY', hasCoolant: true },
      { col: 4, row: 3, kind: 'EMPTY', hasCoolant: true },
      { col: 7, row: 1, kind: 'EMPTY', hasCoolant: true },
    ],
  },
  {
    id: 4,
    code: 'CASE 4/4',
    title: 'Dual-Vent Thermal Crisis',
    subtitle: 'Master Case — Split 550 J/s exhaust across two exterior window vents',
    mode: 'AC_MODE',
    cols: 8,
    rows: 5,
    wallCol: 5,
    outdoorSide: 'RIGHT',
    qCool: 400,
    work: 150,
    qHot: 550,
    startTemp: 34.0,
    targetTemp: 20.0,
    outdoorTemp: 36.0,
    shieldsAvailable: 3,
    startCoolant: 1,
    hint: 'Rotate the T-Valve to split hot exhaust through BOTH window ports. Deploy 3 Shields & weld the pressurized leaks!',
    findingTitle: 'Master Thermodynamics Detective!',
    findingText:
      'All 4 thermal cases solved! Whether cooling a heatwave lab or warming a winter home, heat is never destroyed—only moved across boundaries with compressor work added.',
    tiles: [
      // Exterior wall at col 5 with TWO window ports at (5,1) and (5,3)
      { col: 5, row: 0, kind: 'WALL' },
      { col: 5, row: 1, kind: 'WINDOW_PORT', label: 'VENT A' },
      { col: 5, row: 2, kind: 'WALL' },
      { col: 5, row: 3, kind: 'WINDOW_PORT', label: 'VENT B' },
      { col: 5, row: 4, kind: 'WALL' },

      // Main trunk
      { col: 0, row: 2, kind: 'EVAPORATOR', label: 'CRYO CORE', outPorts: [1] },
      { col: 1, row: 2, kind: 'PIPE_STRAIGHT', rotation: 0 }, // needs 1 (E-W)
      { col: 2, row: 2, kind: 'COMPRESSOR', label: 'COMP +150W', inPorts: [3], outPorts: [1] },
      { col: 3, row: 2, kind: 'PIPE_STRAIGHT', rotation: 0, weakened: true }, // needs 1 (E-W)
      { col: 4, row: 2, kind: 'PIPE_TEE', rotation: 0 }, // needs 2 (S,W,N)

      // Top Branch
      { col: 4, row: 1, kind: 'PIPE_ELBOW', rotation: 3 }, // needs 1 (E-S)
      { col: 6, row: 1, kind: 'PIPE_STRAIGHT', rotation: 0, weakened: true }, // needs 1 (E-W)
      { col: 7, row: 1, kind: 'SINK_OUTDOOR', label: 'EXHAUST A', inPorts: [3] },

      // Bottom Branch
      { col: 4, row: 3, kind: 'PIPE_ELBOW', rotation: 2 }, // needs 0 (N-E)
      { col: 6, row: 3, kind: 'PIPE_STRAIGHT', rotation: 0 }, // needs 1 (E-W)
      { col: 7, row: 3, kind: 'SINK_OUTDOOR', label: 'EXHAUST B', inPorts: [3] },

      // 3 Fragile Zones
      { col: 3, row: 1, kind: 'FRAGILE', label: 'CRYO VIALS' },
      { col: 3, row: 3, kind: 'FRAGILE', label: 'SERVER RACK' },
      { col: 6, row: 2, kind: 'FRAGILE', label: 'DRONE BAY' },

      // Coolant Canisters
      { col: 1, row: 1, kind: 'EMPTY', hasCoolant: true },
      { col: 1, row: 3, kind: 'EMPTY', hasCoolant: true },
      { col: 7, row: 2, kind: 'EMPTY', hasCoolant: true },
    ],
  },
];
