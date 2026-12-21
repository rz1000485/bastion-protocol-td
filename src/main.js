import { STAGES, MAPS } from "./data/stages.js";
import { TOWER_DEFS } from "./data/towers.js";
import { ENEMY_DEFS } from "./data/enemies.js";
import { state } from "./core/state.js";
import { registerUiHooks } from "./core/hooks.js";
import { sound } from "./audio/SoundEngine.js";
import { saveData, loadSave, getTotalStars, getUnlockedCount } from "./storage/saveManager.js";
import { encodeSaveCode, importSaveCode } from "./storage/saveCode.js";
import { buildMapGrid, loadMap, resetGame } from "./systems/mapSystem.js";
import { getStageWaves, startNextWave } from "./systems/waveSystem.js";
import { damageCrystal } from "./systems/crystalSystem.js";
import { spawnEnemy, damageEnemy } from "./systems/enemySystem.js";
import {
  canPlaceTower,
  placeTower,
  getTowerStats,
  upgradeTower,
  cycleTargetMode,
  sellTower
} from "./systems/towerSystem.js";
import { triggerOrbitalStrike } from "./systems/combatSystem.js";
import { stepSimulation } from "./systems/simulation.js";
import { syncThemePalette } from "./render/palette.js";
import { initCanvas, resizeCanvas } from "./render/canvasUtils.js";
import { render } from "./render/battlefieldRenderer.js";
import { renderMiniMap } from "./render/miniMapRenderer.js";
import { renderEnemyPortrait } from "./render/portraitRenderer.js";
import { els, initDomRefs } from "./ui/dom.js";
import { showToast } from "./ui/toast.js";
import { clearModalPause } from "./ui/modalPause.js";
import { updateUI, showEndOverlay } from "./ui/hud.js";
import { buildStageModalCards, openStageModal, closeStageModal } from "./ui/stageModal.js";
import { renderCodexModal, switchCodexTab, openCodexModal, closeCodexModal } from "./ui/codexModal.js";
import { bindEvents } from "./ui/input.js";

initDomRefs();
initCanvas(typeof document !== "undefined" ? document.getElementById("game-canvas") : null);

registerUiHooks({
  onUiUpdate: updateUI,
  onToast: showToast,
  onEndOverlay: showEndOverlay,
  onCodexRefresh: () => {
    if (els.codexModal && !els.codexModal.classList.contains("hidden")) {
      renderCodexModal();
    }
  },
  onMapLoaded: (mapId) => {
    syncThemePalette();
    if (els.mapSelect) els.mapSelect.value = mapId;
  },
  onResetDom: () => {
    clearModalPause();
    if (els.endOverlay) els.endOverlay.classList.add("hidden");
    if (els.stageModal) els.stageModal.classList.add("hidden");
    if (els.codexModal) els.codexModal.classList.add("hidden");
  },
  onRender: render
});

let lastTs = 0;
let uiAccum = 0;

function loop(ts) {
  if (!lastTs) lastTs = ts;
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  stepSimulation(dt);
  render();
  uiAccum += dt;
  if (uiAccum >= 0.15) {
    uiAccum = 0;
    updateUI();
  }
  requestAnimationFrame(loop);
}

if (typeof window !== "undefined") {
  window.BastionGame = {
    state, STAGES, MAPS, TOWER_DEFS, ENEMY_DEFS, saveData,
    buildMapGrid, loadMap, resetGame, startNextWave, getStageWaves,
    canPlaceTower, placeTower, getTowerStats, upgradeTower, cycleTargetMode, sellTower,
    spawnEnemy, damageEnemy, damageCrystal, triggerOrbitalStrike,
    stepSimulation, render, renderMiniMap, renderEnemyPortrait, syncThemePalette,
    openStageModal, closeStageModal, openCodexModal, closeCodexModal,
    switchCodexTab, renderCodexModal, getUnlockedCount,
    encodeSaveCode, importSaveCode, getTotalStars, buildStageModalCards, sound
  };
}

loadSave();
resizeCanvas();
loadMap("stage1");
bindEvents();
updateUI();
render();
if (typeof requestAnimationFrame === "function") requestAnimationFrame(loop);
