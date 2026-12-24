import EventEmitter from 'eventemitter3';
import { CORRIDORS, ERAS, REGIONS, REGION_ORDER, SPECIES, TARGET_HEARTHS, TOOLS, TRAITS } from './data';
import {
  CorridorDef,
  EncounterChoiceType,
  EraDef,
  GameState,
  RegionId,
  RegionState,
  SpeciesId,
} from './types';

export interface SimEvents {
  stateChanged: (state: GameState) => void;
  corridorTraced: (from: RegionId, to: RegionId, corridorId: string) => void;
  encounterStarted: (regionId: RegionId, species: SpeciesId) => void;
  encounterResolved: (regionId: RegionId, species: SpeciesId, choice: EncounterChoiceType) => void;
  hearthDiscovered: (regionId: RegionId) => void;
  eraChanged: (eraIndex: number, viewingEraIndex: number) => void;
  toast: (message: string) => void;
  gameEnded: (victory: boolean, reason: string) => void;
}

export class GameSimulation extends EventEmitter<SimEvents> {
  public state: GameState;
  private paused = false;

  constructor() {
    super();
    this.state = this.createInitialState('title');
  }

  private createInitialState(screen: GameState['screen']): GameState {
    const regions = {} as Record<RegionId, RegionState>;
    for (const id of REGION_ORDER) {
      regions[id] = {
        id,
        sapiensPresent: id === 'africa',
        nativePresent: true,
        allied: id === 'africa',
        encounterResolved: id === 'africa',
        hearthDiscovered: false,
      };
    }

    return {
      screen,
      eraIndex: 0,
      viewingEraIndex: 0,
      actionsLeft: 2,
      maxActionsPerEra: 2,
      vitality: 100,
      maxVitality: 100,
      sapiensGroupSize: SPECIES.sapiens.baseGroupSize,
      score: 0,
      lives: 1,
      victory: false,
      endReason: '',
      tools: [...SPECIES.sapiens.tools],
      traits: [...SPECIES.sapiens.traits],
      alliances: [],
      regions,
      activeCorridors: [],
      selectedRegionId: screen === 'playing' ? 'africa' : null,
      tracingFromRegionId: null,
      pendingEncounter: null,
      pendingHearthRegionId: null,
      journal: [],
      tutorialStep: 0,
      player: {
        activeRegion: 'africa',
        hearthsFound: 0,
        targetHearths: TARGET_HEARTHS,
      },
    };
  }

  public start(): void {
    this.state = this.createInitialState('playing');
    this.emitState();
    this.emit('eraChanged', 0, 0);
  }

  public restart(): void {
    this.start();
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public getCurrentEra(): EraDef {
    return ERAS[this.state.eraIndex];
  }

  public getViewingEra(): EraDef {
    return ERAS[this.state.viewingEraIndex];
  }

  public getOpenCorridors(eraIndex = this.state.viewingEraIndex): CorridorDef[] {
    return CORRIDORS.filter((c) => c.minEraIndex <= eraIndex);
  }

  public getReachableNeighbors(from: RegionId): RegionId[] {
    if (!this.state.regions[from].sapiensPresent) return [];
    const open = this.getOpenCorridors(this.state.eraIndex);
    const out: RegionId[] = [];
    for (const c of open) {
      if (c.from === from && !this.state.regions[c.to].sapiensPresent) {
        out.push(c.to);
      } else if (c.to === from && !this.state.regions[c.from].sapiensPresent) {
        out.push(c.from);
      }
    }
    return out;
  }

  public findIncomingOrigin(target: RegionId): RegionId | null {
    if (this.state.regions[target].sapiensPresent) return null;
    const open = this.getOpenCorridors(this.state.eraIndex);
    for (const c of open) {
      if (c.to === target && this.state.regions[c.from].sapiensPresent) return c.from;
      if (c.from === target && this.state.regions[c.to].sapiensPresent) return c.to;
    }
    return null;
  }

  public selectRegion(regionId: RegionId | null): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.pendingEncounter || this.state.pendingHearthRegionId) return;

    // Snap back to live era if user was scrubbing history
    if (this.state.viewingEraIndex !== this.state.eraIndex) {
      this.state.viewingEraIndex = this.state.eraIndex;
      this.emit('eraChanged', this.state.eraIndex, this.state.viewingEraIndex);
    }

    // If currently tracing a corridor, clicking a valid destination completes the migration
    if (this.state.tracingFromRegionId && regionId) {
      const validTargets = this.getReachableNeighbors(this.state.tracingFromRegionId);
      if (validTargets.includes(regionId)) {
        this.traceCorridor(this.state.tracingFromRegionId, regionId);
        return;
      }
      if (regionId === this.state.tracingFromRegionId) {
        this.state.tracingFromRegionId = null;
        this.emitState();
        return;
      }
      this.state.tracingFromRegionId = null;
    }

    this.state.selectedRegionId = regionId;
    if (regionId && this.state.regions[regionId].sapiensPresent) {
      this.state.player.activeRegion = regionId;
    }
    this.emitState();
  }

  public beginTrace(from: RegionId): boolean {
    if (this.state.screen !== 'playing' || this.state.actionsLeft <= 0) return false;
    if (this.state.viewingEraIndex !== this.state.eraIndex) {
      this.state.viewingEraIndex = this.state.eraIndex;
    }
    const targets = this.getReachableNeighbors(from);
    if (targets.length === 0) {
      this.emit('toast', 'No new open corridors from here in this era. Advance Era to unlock more routes.');
      return false;
    }
    this.state.tracingFromRegionId = from;
    this.state.selectedRegionId = from;
    this.emitState();
    return true;
  }

  public cancelTrace(): void {
    if (!this.state.tracingFromRegionId) return;
    this.state.tracingFromRegionId = null;
    this.emitState();
  }

  public traceCorridor(from: RegionId, to: RegionId): boolean {
    if (this.state.screen !== 'playing') return false;
    if (this.state.pendingEncounter || this.state.pendingHearthRegionId) return false;
    if (this.state.actionsLeft <= 0) {
      this.emit('toast', 'No actions left this era. Advance Era to continue.');
      return false;
    }
    if (!this.state.regions[from].sapiensPresent || this.state.regions[to].sapiensPresent) {
      return false;
    }
    const corridor = this.getOpenCorridors(this.state.eraIndex).find(
      (c) => (c.from === from && c.to === to) || (c.from === to && c.to === from),
    );
    if (!corridor) return false;

    this.state.actionsLeft -= 1;
    this.state.tracingFromRegionId = null;
    this.state.selectedRegionId = to;
    this.state.player.activeRegion = to;
    this.state.regions[to].sapiensPresent = true;
    if (!this.state.activeCorridors.includes(corridor.id)) {
      this.state.activeCorridors.push(corridor.id);
    }
    this.state.score += 100;
    if (this.state.tutorialStep === 0) {
      this.state.tutorialStep = 1;
    }

    // Check biome hazard on entry
    const targetDef = REGIONS[to];
    if (targetDef.hazard && !this.state.traits.includes(targetDef.hazard)) {
      const dmg = targetDef.id === 'tibet' ? 14 : 8;
      this.state.vitality = Math.max(1, this.state.vitality - dmg);
      this.emit('toast', `Harsh ${targetDef.hazardLabel} in ${targetDef.shortName}! (-${dmg} Vitality)`);
    } else {
      this.emit('toast', `Migration wave reached ${targetDef.shortName}! (+100 Score)`);
    }

    this.emit('corridorTraced', from, to, corridor.id);

    // Trigger encounter if another hominid species inhabits this region
    if (targetDef.nativeSpecies !== 'sapiens' && !this.state.regions[to].encounterResolved) {
      const era = this.getCurrentEra();
      const scarcityLevel =
        era.vitalityPenalty >= 15
          ? 'Severe Scarcity'
          : era.vitalityPenalty >= 8
          ? 'Seasonal Scarcity'
          : 'Contested Foraging Grounds';
      this.state.pendingEncounter = {
        regionId: to,
        otherSpecies: targetDef.nativeSpecies,
        scarcityLevel,
        resolved: false,
      };
      this.emit('encounterStarted', to, targetDef.nativeSpecies);
    }

    this.emitState();
    return true;
  }

  public resolveEncounter(choice: EncounterChoiceType): boolean {
    const enc = this.state.pendingEncounter;
    if (!enc || this.state.screen !== 'playing') return false;

    const species = SPECIES[enc.otherSpecies];
    const region = this.state.regions[enc.regionId];
    const era = this.getCurrentEra();

    if (choice === 'trade') {
      if (!this.state.tools.includes(species.signatureTool)) {
        this.state.tools.push(species.signatureTool);
      }
      const risk = era.vitalityPenalty >= 15 ? -5 : 8;
      this.state.vitality = Math.max(5, Math.min(this.state.maxVitality, this.state.vitality + risk));
      this.state.score += 130;
      this.emit(
        'toast',
        `Toolkit exchanged! Gained ${TOOLS[species.signatureTool].name} (${risk >= 0 ? '+' : ''}${risk} Vitality).`,
      );
    } else if (choice === 'genetic') {
      if (!this.state.traits.includes(species.signatureTrait)) {
        this.state.traits.push(species.signatureTrait);
      }
      this.state.vitality = Math.min(this.state.maxVitality, this.state.vitality + 10);
      this.state.score += 160;
      this.emit(
        'toast',
        `Genetic exchange! Acquired ${TRAITS[species.signatureTrait].name} (+10 Vitality).`,
      );
    } else if (choice === 'cultural') {
      region.allied = true;
      if (!this.state.alliances.includes(enc.otherSpecies)) {
        this.state.alliances.push(enc.otherSpecies);
      }
      this.state.sapiensGroupSize += 25;
      this.state.vitality = Math.min(this.state.maxVitality, this.state.vitality + 14);
      this.state.score += 150;
      this.emit(
        'toast',
        `Songs & folklore shared! Allied with ${species.name} (+25 Kin, +14 Vitality).`,
      );
    }

    region.encounterResolved = true;
    this.state.pendingEncounter = null;
    this.emit('encounterResolved', enc.regionId, enc.otherSpecies, choice);
    this.emitState();
    return true;
  }

  public exploreHearth(regionId: RegionId): boolean {
    if (this.state.screen !== 'playing') return false;
    if (this.state.pendingEncounter || this.state.pendingHearthRegionId) return false;
    if (this.state.actionsLeft <= 0) {
      this.emit('toast', 'No actions left this era. Advance Era to explore further.');
      return false;
    }
    const region = this.state.regions[regionId];
    if (!region.sapiensPresent || region.hearthDiscovered) return false;

    this.state.actionsLeft -= 1;
    region.hearthDiscovered = true;
    this.state.player.hearthsFound += 1;
    this.state.score += 250;
    this.state.vitality = Math.min(this.state.maxVitality, this.state.vitality + 12);
    this.state.pendingHearthRegionId = regionId;
    if (this.state.tutorialStep === 0) {
      this.state.tutorialStep = 1;
    }

    const def = REGIONS[regionId];
    this.state.journal.unshift({
      id: `hearth-${regionId}`,
      regionId,
      siteName: def.hearth.siteName,
      eraLabel: this.getCurrentEra().kyaLabel,
      charredBones: def.hearth.charredBones,
      roastedSeeds: def.hearth.roastedSeeds,
      entryText: def.hearth.journalEntry,
    });

    this.emit('hearthDiscovered', regionId);
    this.emitState();
    return true;
  }

  public closeHearthModal(): void {
    if (!this.state.pendingHearthRegionId) return;
    this.state.pendingHearthRegionId = null;

    // Immediate master victory if all 6 hearths are discovered
    if (this.state.player.hearthsFound >= REGION_ORDER.length) {
      this.finishGame(
        true,
        'Master Cartographer! You uncovered all six ancient hearths across Africa, Eurasia, Tibet, and Flores.',
      );
      return;
    }
    this.emitState();
  }

  public dismissTutorial(): void {
    this.state.tutorialStep = 2;
    this.emitState();
  }

  public scrubToEra(index: number): void {
    if (this.state.screen !== 'playing') return;
    if (index < 0 || index > this.state.eraIndex) return;
    this.state.viewingEraIndex = index;
    this.emit('eraChanged', this.state.eraIndex, this.state.viewingEraIndex);
    this.emitState();
  }

  public advanceEra(): boolean {
    if (this.state.screen !== 'playing') return false;
    if (this.state.pendingEncounter || this.state.pendingHearthRegionId) return false;

    this.state.tracingFromRegionId = null;

    // Final era completion check
    if (this.state.eraIndex >= ERAS.length - 1) {
      if (this.state.player.hearthsFound >= TARGET_HEARTHS && this.state.vitality > 0) {
        this.state.score += this.state.vitality * 5 + this.state.alliances.length * 100;
        this.finishGame(
          true,
          `Homo sapiens endured to 30,000 years ago with ${this.state.player.hearthsFound} ancient hearths uncovered and ${this.state.alliances.length} cross-species alliances forged.`,
        );
      } else {
        this.finishGame(
          false,
          `The Ice Age peaked before ${TARGET_HEARTHS} ancient hearths were documented (${this.state.player.hearthsFound}/${TARGET_HEARTHS} found).`,
        );
      }
      return true;
    }

    // Advance to next era and apply its climate crisis
    this.state.eraIndex += 1;
    this.state.viewingEraIndex = this.state.eraIndex;
    this.state.actionsLeft = this.state.maxActionsPerEra;

    const era = this.getCurrentEra();
    let penalty = era.vitalityPenalty;

    // Mitigate crisis via genetic traits, tools, and alliances
    let mitigations = 0;
    for (const trait of era.mitigatedBy) {
      if (this.state.traits.includes(trait)) mitigations += 1;
    }
    if (this.state.tools.includes('bone_needle') && (era.crisisType === 'glacial_advance' || era.crisisType === 'glacial_maximum')) {
      mitigations += 1;
    }
    if (this.state.tools.includes('fire_kit') && era.crisisType === 'volcanic_winter') {
      mitigations += 1;
    }
    const allianceShield = Math.min(8, this.state.alliances.length * 3);

    penalty = Math.max(0, penalty - mitigations * 6 - allianceShield);

    if (era.crisisType === 'green_sahara') {
      this.state.vitality = Math.min(this.state.maxVitality, this.state.vitality + 10);
      this.emit('toast', `${era.kyaLabel}: ${era.crisisName}! Lush corridors open (+10 Vitality).`);
    } else if (penalty > 0) {
      this.state.vitality = Math.max(0, this.state.vitality - penalty);
      this.emit('toast', `${era.kyaLabel}: ${era.crisisName}! (-${penalty} Vitality)`);
    } else {
      this.emit('toast', `${era.kyaLabel}: ${era.crisisName} weathered by your adaptations & alliances!`);
    }

    this.emit('eraChanged', this.state.eraIndex, this.state.viewingEraIndex);

    if (this.state.vitality <= 0) {
      this.finishGame(
        false,
        `During the ${era.crisisName} (${era.kyaLabel}), prolonged scarcity and climate shock collapsed your migrating bands.`,
      );
      return true;
    }

    this.emitState();
    return true;
  }

  private finishGame(victory: boolean, reason: string): void {
    this.state.screen = 'gameover';
    this.state.victory = victory;
    this.state.endReason = reason;
    this.state.lives = victory ? 1 : 0;
    this.emit('gameEnded', victory, reason);
    this.emitState();
  }

  private emitState(): void {
    this.emit('stateChanged', this.state);
  }
}
