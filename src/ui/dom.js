import { TOWER_DEFS } from "../data/towers.js";

export const els = {};
export const towerButtons = {};

export function initDomRefs() {
  if (typeof document === "undefined") return;
  const map = {
    mapSelect: "map-select",
    btnStageModal: "btn-stage-modal",
    stageBtnLabel: "stage-btn-label",
    hudStars: "hud-stars",
    weatherBadge: "weather-badge",
    stageModal: "stage-modal",
    stageGrid: "stage-grid",
    modalTotalStars: "modal-total-stars",
    btnCloseStageModal: "btn-close-stage-modal",
    btnCodex: "btn-codex",
    codexCount: "codex-count",
    codexNewDot: "codex-new-dot",
    codexModal: "codex-modal",
    codexTabEnemies: "codex-tab-enemies",
    codexTabTerrain: "codex-tab-terrain",
    codexTabTowers: "codex-tab-towers",
    codexContent: "codex-content",
    btnCloseCodex: "btn-close-codex",
    saveCodeInput: "save-code-input",
    btnExportSave: "btn-export-save",
    btnImportSave: "btn-import-save",
    saveCodeStatus: "save-code-status",
    btnResetSave: "btn-reset-save",
    hudGold: "hud-gold",
    hudHp: "hud-hp",
    hudWave: "hud-wave",
    hudScore: "hud-score",
    wavePreview: "wave-preview",
    btnStartWave: "btn-start-wave",
    btnOrbital: "btn-orbital",
    btnSpeed: "btn-speed",
    btnPause: "btn-pause",
    btnSound: "btn-sound",
    btnReset: "btn-reset",
    buildHint: "build-hint",
    inspEmpty: "inspector-empty",
    inspPanel: "inspector-panel",
    inspDot: "insp-dot",
    inspName: "insp-name",
    inspLevel: "insp-level",
    inspBoost: "insp-boost",
    inspKills: "insp-kills",
    inspDmg: "insp-dmg",
    inspRange: "insp-range",
    inspRate: "insp-rate",
    inspPerk: "insp-perk",
    btnUpgrade: "btn-upgrade-tower",
    btnTarget: "btn-target-mode",
    btnSell: "btn-sell-tower",
    toast: "canvas-toast",
    endOverlay: "end-overlay",
    endTitle: "end-title",
    endStars: "end-stars",
    endSubtitle: "end-subtitle",
    endWave: "end-wave",
    endKills: "end-kills",
    endScore: "end-score",
    btnNextStage: "btn-next-stage",
    btnEndless: "btn-endless",
    btnOverlayRestart: "btn-overlay-restart"
  };

  for (const [key, id] of Object.entries(map)) {
    els[key] = document.getElementById(id);
  }
  for (const id of Object.keys(TOWER_DEFS)) {
    towerButtons[id] = document.getElementById(`tower-select-${id}`);
  }
}
