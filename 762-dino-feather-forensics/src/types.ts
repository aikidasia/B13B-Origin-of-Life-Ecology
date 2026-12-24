export type ToolType = 'microscope' | 'spectroscope' | 'quill';

export type MelanosomeType =
  | 'eumelanosome'   // sausage-shaped -> black / dark brown
  | 'phaeomelanosome'// spherical -> ginger / rust-orange
  | 'banded_mix'     // alternating spherical ginger + cream/dark bands
  | 'iridescent'     // flat stacked platelets -> glossy blue-violet sheen
  | 'spangled_quill';// alternating black/white barred wing plumes with quill knobs

export type MixupStyle =
  | 'neon_polka'
  | 'zebra_clown'
  | 'disco_stripes'
  | 'acid_argyle';

export type ZoneStatus = 'unscanned' | 'mixup' | 'verified';

export interface MaskEllipse {
  /** Normalized 0..1 inside the cropped dinosaur bounding box */
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot?: number;
}

export interface DiagnosisOption {
  id: string;
  label: string;
  sublabel: string;
  swatch: string;
  mixupStyle: MixupStyle;
  mixupNote: string;
}

export interface ZoneDef {
  id: string;
  index: number;
  name: string;
  /** Pin position on the fossil slab in normalized 0..1 coordinates */
  slabX: number;
  slabY: number;
  /** Whether UV lamp reveals extra fluorescent clue/contour on this zone */
  uvRevealHint: string;
  /** Microscope visual clue */
  melanosome: MelanosomeType;
  microscopeNote: string;
  /** Spectroscope readout */
  peakNm: number; // e.g. 462 for iridescent blue-violet, 0 for non-iridescent melanin
  spectroLabel: string;
  spectroNote: string;
  /** Quill knob inspection */
  hasQuillKnobs: boolean;
  quillNote: string;
  /** Correct diagnosis option ID */
  correctOptionId: string;
  verifiedNote: string;
  /** Mask regions on the dinosaur portrait sprite (normalized 0..1 of cropped sprite) */
  portraitMasks: MaskEllipse[];
  /** Whether verified zone receives glossy iridescent specular shimmer */
  isIridescent?: boolean;
}

export interface CaseDef {
  id: string;
  caseNumber: number;
  shortName: string;
  scientificName: string;
  nickname: string;
  era: string;
  spritePath: string;
  /** Tight crop inside 1024x512 generated PNG */
  spriteCrop: { x: number; y: number; w: number; h: number };
  skeletonPose: 'sinosauropteryx' | 'microraptor' | 'anchiornis';
  options: DiagnosisOption[];
  zones: ZoneDef[];
  completionFact: string;
}

export interface ZoneRuntimeState {
  status: ZoneStatus;
  uvScanned: boolean;
  microScanned: boolean;
  spectroScanned: boolean;
  quillScanned: boolean;
  chosenOptionId: string | null;
  mixupStyle: MixupStyle | null;
  mixupNote: string | null;
  revealProgress: number; // 0..1 animated brush reveal
  lastScanTime: number;
}

export interface SaveData {
  schemaVersion: number;
  solvedCases: string[];
  highScore: number;
  currentCaseIndex: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    caseId: string;
    caseIndex: number;
    uvOn: boolean;
    activeTool: ToolType;
    selectedZoneId: string | null;
    verifiedCount: number;
    totalZones: number;
    mixupCount: number;
    caseComplete: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectZone(zoneId: string): void;
  submitDiagnosis(optionId: string): void;
  toggleUv(): void;
  setTool(tool: ToolType): void;
  selectCase(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
