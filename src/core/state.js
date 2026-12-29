import { MAX_CORE_HP } from "../config/constants.js";

export const state = {
  mapId: "stage1",
  stageIndex: 0,
  totalWaves: 10,
  grid: [],
  pathsPx: [],
  spawnTiles: [],
  coreTile: [15, 6],
  obstacles: [],
  boostTiles: [],
  crystals: [],
  markedCrystalId: null,
  portals: [],
  weatherType: "none",
  weatherTimer: 10,
  weatherActive: false,
  weatherFlakes: [],
  gold: 260,
  coreHp: MAX_CORE_HP,
  maxCoreHp: MAX_CORE_HP,
  coreShield: 0,
  maxCoreShield: 0,
  wave: 0,
  score: 0,
  kills: 0,
  speed: 1,
  paused: false,
  endless: false,
  gameOver: false,
  victoryShown: false,
  selectedBuild: null,
  selectedTowerId: null,
  selectedEnemyId: null,
  previewLanes: false,
  waveIntelOpen: false,
  activeMutators: [],
  pendingMutators: [],
  dailyChallengeKey: null,
  orbitalMode: false,
  orbitalCd: 0,
  orbitalStrikes: [],
  waveActive: false,
  spawnQueue: [],
  spawnTimer: 0,
  towers: [],
  enemies: [],
  projectiles: [],
  beams: [],
  arcs: [],
  pulses: [],
  burnZones: [],
  particles: [],
  floatTexts: [],
  hoverTile: null,
  newlyUnlocked: new Set(),
  newlyUnlockedStory: new Set(),
  newlyUnlockedMedals: new Set(),
  runStats: {
    peakTowers: 0,
    orbitalUsed: false,
    totalDmg: 0,
    orbitalDmg: 0,
    soldMvp: null,
    soldTowers: []
  },
  runFlags: {
    weatherRadioShown: false,
    crystalRadioShown: false,
    coreLowRadioShown: false
  },
  codexTab: "enemies",
  resetConfirm: false,
  _resetConfirmTimer: null,
  hoverPos: null,
  time: 0,
  shakeTime: 0,
  shakeMaxTime: 0,
  shakeMag: 0,
  upgradePreview: false,
  overdriveCd: 0,
  overdriveTimer: 0,
  specPreview: null,
  nextId: 1
};

export function resetRuntimeStateFields(startGold) {
  state.gold = startGold;
  state.coreHp = MAX_CORE_HP;
  state.maxCoreHp = MAX_CORE_HP;
  state.coreShield = 0;
  state.maxCoreShield = 0;
  state.wave = 0;
  state.score = 0;
  state.kills = 0;
  state.paused = false;
  state.endless = false;
  state.gameOver = false;
  state.victoryShown = false;
  state.selectedBuild = null;
  state.selectedTowerId = null;
  state.selectedEnemyId = null;
  state.previewLanes = false;
  state.waveIntelOpen = false;
  state.orbitalMode = false;
  state.orbitalCd = 0;
  state.orbitalStrikes = [];
  state.waveActive = false;
  state.spawnQueue = [];
  state.spawnTimer = 0;
  state.towers = [];
  state.enemies = [];
  state.projectiles = [];
  state.beams = [];
  state.arcs = [];
  state.pulses = [];
  state.burnZones = [];
  state.particles = [];
  state.floatTexts = [];
  state.shakeTime = 0;
  state.shakeMaxTime = 0;
  state.shakeMag = 0;
  state.upgradePreview = false;
  state.overdriveCd = 0;
  state.overdriveTimer = 0;
  state.specPreview = null;
  state.runStats = {
    peakTowers: 0,
    orbitalUsed: false,
    totalDmg: 0,
    orbitalDmg: 0,
    soldMvp: null,
    soldTowers: []
  };
  state.runFlags = {
    weatherRadioShown: false,
    crystalRadioShown: false,
    coreLowRadioShown: false
  };
}
