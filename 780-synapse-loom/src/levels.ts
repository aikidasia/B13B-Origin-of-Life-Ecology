import { LevelDef } from './types';

export const MODALITY_COLORS = {
  color: '#ff7eb6',   // Coral-Pink
  shape: '#5ef2c2',   // Mint
  motion: '#66d9ff',  // Sky-Cyan
} as const;

export const MODULE_COLORS = {
  sensory: '#ff7eb6',
  memory: '#c49bff',    // Lavender
  attention: '#ffd97d', // Soft Gold
  relay: '#8be9fd',     // Sky-Mint
  core: '#e8dcff',      // Iridescent Pearl
} as const;

export const LEVELS: LevelDef[] = [
  {
    id: 'layer-1-reflex',
    index: 0,
    name: 'Layer 1: Basic Reflex',
    subtitle: 'Sensory Pathway',
    perceptTitle: 'Simple Sensation — Light Detected',
    perceptInsight:
      'A single feedforward pathway turns raw photoreception into an immediate reflex, before memory or attention even awaken.',
    hint: 'Drag a wire from the Coral Color node at the bottom straight up to the Awareness Core at the top.',
    cols: 9,
    rows: 6,
    blockedCells: [
      { col: 3, row: 2 },
      { col: 5, row: 2 },
    ],
    presetNodes: [
      { id: 's-color', kind: 'sensory', col: 4, row: 5, modality: 'color', label: 'Color' },
      { id: 'core-1', kind: 'core', col: 4, row: 0, label: 'Awareness Core' },
    ],
    inventory: {
      memory: 1,
      attention: 0,
      relay: 2,
    },
    goal: {
      modalities: ['color'],
      requireStabilized: false,
      requireAmplified: false,
      targetCoherence: 100,
    },
  },
  {
    id: 'layer-2-memory',
    index: 1,
    name: 'Layer 2: Predictive Echo',
    subtitle: 'Feedback Loop',
    perceptTitle: 'Persistent Hue — Stable Red',
    perceptInsight:
      'By feeding predictions from Memory back down to Sensory input, prediction error cancels out and a fleeting spark becomes a stable impression.',
    hint: 'Place a Memory module between Color and Core. Wire Color → Memory → Core, then wire Memory → Color to close the feedback loop!',
    cols: 9,
    rows: 6,
    blockedCells: [
      { col: 2, row: 2 },
      { col: 6, row: 2 },
    ],
    presetNodes: [
      { id: 's-color', kind: 'sensory', col: 4, row: 5, modality: 'color', label: 'Color' },
      { id: 'core-1', kind: 'core', col: 4, row: 0, label: 'Awareness Core' },
    ],
    inventory: {
      memory: 2,
      attention: 0,
      relay: 2,
    },
    goal: {
      modalities: ['color'],
      requireStabilized: true,
      requireAmplified: false,
      targetCoherence: 100,
    },
  },
  {
    id: 'layer-3-attention',
    index: 2,
    name: 'Layer 3: Focused Spotlight',
    subtitle: 'Attention Amplification',
    perceptTitle: 'Bound Object — Luminous Sphere',
    perceptInsight:
      'Attention spotlights bind separate color and shape streams together, amplifying their clarity so higher cortical layers can register a unified form.',
    hint: 'Place an Attention module in the middle. Wire both Color and Shape into Attention, then route Attention up to the Awareness Core.',
    cols: 9,
    rows: 6,
    blockedCells: [
      { col: 4, row: 3 },
      { col: 1, row: 2 },
      { col: 7, row: 2 },
    ],
    presetNodes: [
      { id: 's-color', kind: 'sensory', col: 2, row: 5, modality: 'color', label: 'Color' },
      { id: 's-shape', kind: 'sensory', col: 6, row: 5, modality: 'shape', label: 'Shape' },
      { id: 'core-1', kind: 'core', col: 4, row: 0, label: 'Awareness Core' },
    ],
    inventory: {
      memory: 2,
      attention: 2,
      relay: 3,
    },
    goal: {
      modalities: ['color', 'shape'],
      requireStabilized: false,
      requireAmplified: true,
      targetCoherence: 100,
    },
  },
  {
    id: 'layer-4-apple',
    index: 3,
    name: 'Layer 4: The Red Apple',
    subtitle: 'Unified Percept',
    perceptTitle: 'Conscious Percept — A Red Apple',
    perceptInsight:
      'Neither the color neuron nor the shape neuron knows an apple—yet when predictive memory loops stabilize both streams under focused attention, the percept emerges.',
    hint: 'Wire Color and Shape into Memory (with a feedback wire back to Color or Shape to stabilize!), then route Memory → Attention → Awareness Core.',
    cols: 9,
    rows: 6,
    blockedCells: [
      { col: 3, row: 2 },
      { col: 5, row: 2 },
      { col: 4, row: 4 },
    ],
    presetNodes: [
      { id: 's-color', kind: 'sensory', col: 2, row: 5, modality: 'color', label: 'Red Hue' },
      { id: 's-shape', kind: 'sensory', col: 6, row: 5, modality: 'shape', label: 'Round Form' },
      { id: 'core-1', kind: 'core', col: 4, row: 0, label: 'Red Apple Core' },
    ],
    inventory: {
      memory: 3,
      attention: 2,
      relay: 3,
    },
    goal: {
      modalities: ['color', 'shape'],
      requireStabilized: true,
      requireAmplified: true,
      targetCoherence: 100,
    },
  },
  {
    id: 'layer-5-world',
    index: 4,
    name: 'Layer 5: World-Modeling',
    subtitle: 'Emergent Ant-Hill Mind',
    perceptTitle: 'Unified World-Model — Living Consciousness',
    perceptInsight:
      'Like an ant colony building a cathedral without a blueprint, layered loops of color, shape, motion, memory, and attention weave a living model of reality.',
    hint: 'Merge Color, Shape, and Motion through Memory-Prediction loops and Attention-Spotlights, then feed the stabilized, amplified stream into the Apex Core.',
    cols: 9,
    rows: 6,
    blockedCells: [
      { col: 2, row: 3 },
      { col: 6, row: 3 },
      { col: 4, row: 2 },
    ],
    presetNodes: [
      { id: 's-color', kind: 'sensory', col: 1, row: 5, modality: 'color', label: 'Color' },
      { id: 's-shape', kind: 'sensory', col: 4, row: 5, modality: 'shape', label: 'Shape' },
      { id: 's-motion', kind: 'sensory', col: 7, row: 5, modality: 'motion', label: 'Motion' },
      { id: 'core-1', kind: 'core', col: 4, row: 0, label: 'Apex Awareness' },
    ],
    inventory: {
      memory: 4,
      attention: 3,
      relay: 4,
    },
    goal: {
      modalities: ['color', 'shape', 'motion'],
      requireStabilized: true,
      requireAmplified: true,
      targetCoherence: 100,
    },
  },
  {
    id: 'sandbox-loom',
    index: 5,
    name: 'Open Loom',
    subtitle: 'Free-Play Sandbox',
    perceptTitle: 'Infinite Resonance',
    perceptInsight:
      'Experiment freely with multi-layer neural topologies, nested feedback loops, and emergent prism harmonies.',
    hint: 'Place any sensory emitters, memory loops, attention spotlights, relays, or awareness cores freely.',
    isSandbox: true,
    cols: 9,
    rows: 6,
    blockedCells: [],
    presetNodes: [
      { id: 'sb-color', kind: 'sensory', col: 2, row: 5, modality: 'color', label: 'Color' },
      { id: 'sb-shape', kind: 'sensory', col: 4, row: 5, modality: 'shape', label: 'Shape' },
      { id: 'sb-motion', kind: 'sensory', col: 6, row: 5, modality: 'motion', label: 'Motion' },
      { id: 'sb-core', kind: 'core', col: 4, row: 0, label: 'Awareness Core' },
    ],
    inventory: {
      memory: 99,
      attention: 99,
      relay: 99,
    },
    goal: {
      modalities: ['color', 'shape', 'motion'],
      requireStabilized: true,
      requireAmplified: true,
      targetCoherence: 100,
    },
  },
];
