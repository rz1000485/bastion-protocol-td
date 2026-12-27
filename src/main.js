import { STAGES, MAPS } from "./data/stages.js";
import { TOWER_DEFS } from "./data/towers.js";
import { ENEMY_DEFS } from "./data/enemies.js";
import {
  CHARACTERS,
  PROLOGUE_SCENE,
  EPILOGUE_SCENE,
  FINALE_SCENE,
  STAGE_STORIES,
  LORE_ARCHIVES
} from "./data/story.js";
import { MEDAL_DEFS } from "./data/medals.js";
import { state, resetRuntimeStateFields } from "./core/state.js";
import { registerUiHooks } from "./core/hooks.js";
import { sound } from "./audio/SoundEngine.js";
import {
  saveData,
  loadSave,
  clearCheckpoint,
  recordBestScore,
  recordEndlessWave,
  getMaxEndlessWave,
  getTotalStars,
  getUnlockedCount,
  getUnlockedStoryCount,
  getTotalStoryCount,
  getUnlockedMedalCount,
  getTotalMedalCount
} from "./storage/saveManager.js";
import {
  saveCheckpoint,
  loadCheckpoint,
  restoreCheckpoint,
  getRecommendedBootStageId
} from "./storage/checkpoint.js";
import { encodeSaveCode, importSaveCode } from "./storage/saveCode.js";
import { buildMapGrid, loadMap, resetGame } from "./systems/mapSystem.js";
import { getStageWaves, startNextWave } from "./systems/waveSystem.js";
import { damageCrystal } from "./systems/crystalSystem.js";
import { spawnEnemy, damageEnemy } from "./systems/enemySystem.js";
import {
  canPlaceTower,
  placeTower,
  getTowerStats,
  getTowerNextLevelStats,
  getTowerSpecPreviewStats,
  getRunTelemetrySummary,
  upgradeTower,
  specializeTower,
  cycleTargetMode,
  sellTower
} from "./systems/towerSystem.js";
import { triggerOrbitalStrike, triggerOverdrive } from "./systems/combatSystem.js";
import { stepSimulation } from "./systems/simulation.js";
import { evaluateLoreUnlocks } from "./systems/storySystem.js";
import { evaluateMedals } from "./systems/medalSystem.js";
import { initTheme, syncThemePalette, toggleTheme } from "./render/palette.js";
import { initCanvas, resizeCanvas } from "./render/canvasUtils.js";
import { render } from "./render/battlefieldRenderer.js";
import { renderMiniMap } from "./render/miniMapRenderer.js";
import { renderEnemyPortrait } from "./render/portraitRenderer.js";
import { renderMedalEmblem } from "./render/medalRenderer.js";
import { renderCharacterAvatar, renderStoryBannerArt } from "./render/characterAvatarRenderer.js";
import { els, initDomRefs } from "./ui/dom.js";
import { showToast } from "./ui/toast.js";
import { clearModalPause } from "./ui/modalPause.js";
import { updateUI, showEndOverlay } from "./ui/hud.js";
import { buildStageModalCards, openStageModal, closeStageModal } from "./ui/stageModal.js";
import { renderCodexModal, switchCodexTab, openCodexModal, closeCodexModal } from "./ui/codexModal.js";
import { enqueueRadio, clearRadioQueue } from "./ui/radioBanner.js";
import {
  playStoryScenes,
  openCurrentStageBriefing,
  replayStoryByKey,
  handleStageEnterStory,
  handleStageVictoryStory
} from "./ui/storyModal.js";
import { bindEvents, handleGlobalKeyDown } from "./ui/input.js";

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
    clearRadioQueue();
    if (els.endOverlay) els.endOverlay.classList.add("hidden");
    if (els.stageModal) els.stageModal.classList.add("hidden");
    if (els.codexModal) els.codexModal.classList.add("hidden");
    if (els.storyModal) els.storyModal.classList.add("hidden");
  },
  onRender: render,
  onRadio: enqueueRadio,
  onStageStoryEnter: handleStageEnterStory,
  onStageVictoryStory: handleStageVictoryStory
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
    state, STAGES, MAPS, TOWER_DEFS, ENEMY_DEFS, MEDAL_DEFS, saveData,
    CHARACTERS, PROLOGUE_SCENE, EPILOGUE_SCENE, FINALE_SCENE, STAGE_STORIES, LORE_ARCHIVES,
    buildMapGrid, loadMap, resetGame, startNextWave, getStageWaves,
    canPlaceTower, placeTower, getTowerStats, getTowerNextLevelStats, getTowerSpecPreviewStats,
    getRunTelemetrySummary, upgradeTower, specializeTower, cycleTargetMode, sellTower,
    spawnEnemy, damageEnemy, damageCrystal, triggerOrbitalStrike, triggerOverdrive,
    stepSimulation, render, renderMiniMap, renderEnemyPortrait, renderMedalEmblem,
    renderCharacterAvatar, renderStoryBannerArt, syncThemePalette, toggleTheme,
    openStageModal, closeStageModal, openCodexModal, closeCodexModal,
    switchCodexTab, renderCodexModal, getUnlockedCount,
    getUnlockedStoryCount, getTotalStoryCount, evaluateLoreUnlocks,
    getUnlockedMedalCount, getTotalMedalCount, evaluateMedals,
    openCurrentStageBriefing, replayStoryByKey, enqueueRadio, handleGlobalKeyDown,
    saveCheckpoint, loadCheckpoint, restoreCheckpoint, clearCheckpoint, getRecommendedBootStageId,
    encodeSaveCode, importSaveCode, recordBestScore, recordEndlessWave, getMaxEndlessWave,
    getTotalStars, buildStageModalCards, sound
  };
}

loadSave();
evaluateLoreUnlocks({ silent: true });
evaluateMedals({ silent: true });
initTheme();
resizeCanvas();

const bootCheckpoint = loadCheckpoint();
if (bootCheckpoint && restoreCheckpoint(bootCheckpoint)) {
  bindEvents();
  updateUI();
  render();
  const cpStage = MAPS[state.mapId] || STAGES[0];
  showToast(`已自动续玩：第 ${cpStage.code} 关「${cpStage.name}」· 已完成第 ${state.wave} 波`);
} else {
  const bootStageId = getRecommendedBootStageId();
  const bootDef = MAPS[bootStageId] || STAGES[0];
  loadMap(bootDef.id);
  resetRuntimeStateFields(bootDef.startGold);
  bindEvents();
  updateUI();
  render();
  if (!saveData.story.prologueSeen) {
    const initialScenes = [PROLOGUE_SCENE];
    if (!saveData.story.seenBriefings[bootDef.id] && STAGE_STORIES[bootDef.id]) {
      initialScenes.push(STAGE_STORIES[bootDef.id].briefing);
    }
    playStoryScenes(initialScenes);
  } else {
    handleStageEnterStory(bootDef.id);
  }
}

if (typeof requestAnimationFrame === "function") requestAnimationFrame(loop);
