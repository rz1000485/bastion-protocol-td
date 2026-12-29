import { LOGICAL_W, LOGICAL_H, COLS, ROWS, TILE } from "../config/constants.js";
import { STAGES } from "../data/stages.js";
import { state } from "../core/state.js";
import { sound } from "../audio/SoundEngine.js";
import { resetGame } from "../systems/mapSystem.js";
import { startNextWave } from "../systems/waveSystem.js";
import { toggleCrystalMark } from "../systems/crystalSystem.js";
import { placeTower, upgradeTower, specializeTower, cycleTargetMode, sellTower } from "../systems/towerSystem.js";
import { triggerOrbitalStrike, triggerOverdrive } from "../systems/combatSystem.js";
import { saveCheckpointIfEligible } from "../storage/checkpoint.js";
import { getCanvas, resizeCanvas } from "../render/canvasUtils.js";
import { syncThemePalette, toggleTheme } from "../render/palette.js";
import { render } from "../render/battlefieldRenderer.js";
import { els, towerButtons } from "./dom.js";
import { showToast } from "./toast.js";
import { isStageModalOpen, isCodexModalOpen, isEndOverlayOpen } from "./modalPause.js";
import { updateUI } from "./hud.js";
import { buildStageModalCards, openStageModal, closeStageModal } from "./stageModal.js";
import {
  renderCodexModal,
  switchCodexTab,
  openCodexModal,
  openTechModal,
  closeCodexModal,
  handleExportSave,
  handleImportSave,
  handleResetSave
} from "./codexModal.js";
import { dismissRadio } from "./radioBanner.js";
import {
  isStoryModalOpen,
  advanceStoryOrFinish,
  skipStoryModal,
  openCurrentStageBriefing
} from "./storyModal.js";

export function getLogicalPos(clientX, clientY) {
  const canvas = getCanvas();
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
    y: ((clientY - rect.top) / rect.height) * LOGICAL_H
  };
}

export function handleCanvasClick(clientX, clientY) {
  sound.unlock();
  const pos = getLogicalPos(clientX, clientY);
  const gx = Math.floor(pos.x / TILE);
  const gy = Math.floor(pos.y / TILE);
  if (state.orbitalMode) { triggerOrbitalStrike(pos.x, pos.y); return; }

  const crystal = state.crystals.find((c) => c.gx === gx && c.gy === gy);
  if (crystal) {
    state.selectedEnemyId = null;
    toggleCrystalMark(crystal);
    return;
  }

  const existing = state.towers.find((t) => t.gx === gx && t.gy === gy);
  if (existing) {
    if (state.selectedTowerId !== existing.id) {
      state.upgradePreview = false;
      state.specPreview = null;
    }
    state.selectedTowerId = existing.id;
    state.selectedEnemyId = null;
    state.selectedBuild = null;
    updateUI();
    return;
  }
  if (state.selectedBuild) {
    const placed = placeTower(state.selectedBuild, gx, gy);
    if (placed) {
      state.selectedEnemyId = null;
      updateUI();
    } else if (state.grid[gy] && state.grid[gy][gx] !== 0 && state.grid[gy][gx] !== 3) {
      state.selectedTowerId = null;
      state.selectedEnemyId = null;
      state.upgradePreview = false;
      state.specPreview = null;
      updateUI();
    }
  } else {
    let hit = null;
    let bestDistSq = Infinity;
    for (const e of state.enemies) {
      if (e.dead) continue;
      const r = (e.radius || 12) + 14;
      const dx = pos.x - e.x;
      const dy = pos.y - e.y;
      const d2 = dx * dx + dy * dy;
      if (d2 <= r * r && d2 < bestDistSq) {
        bestDistSq = d2;
        hit = e;
      }
    }
    if (hit) {
      state.selectedEnemyId = hit.id;
      state.selectedTowerId = null;
      state.upgradePreview = false;
      state.specPreview = null;
      updateUI();
      render();
      return;
    }
    state.selectedTowerId = null;
    state.selectedEnemyId = null;
    state.upgradePreview = false;
    state.specPreview = null;
    state.waveIntelOpen = false;
    updateUI();
  }
}

export function handleGlobalKeyDown(e) {
  if (!e) return;
  const k = String(e.key || "").toLowerCase();
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || e.target.tagName === "TEXTAREA")) {
    if (k === "escape" && isCodexModalOpen()) {
      e.preventDefault?.();
      e.target.blur?.();
      closeCodexModal();
    }
    return;
  }
  if (isStoryModalOpen()) {
    if (k === " " || k === "enter") {
      e.preventDefault?.();
      sound.unlock();
      advanceStoryOrFinish();
    } else if (k === "escape") {
      e.preventDefault?.();
      sound.unlock();
      skipStoryModal();
    }
    return;
  }
  if (isCodexModalOpen()) {
    if (k === "escape" || k === "c" || k === "t") {
      e.preventDefault?.();
      closeCodexModal();
    }
    return;
  }
  if (isStageModalOpen()) {
    if (k === "escape") {
      e.preventDefault?.();
      closeStageModal();
    }
    return;
  }
  if (isEndOverlayOpen()) {
    return;
  }
  if (k === "1") { state.selectedBuild = "vulcan"; state.orbitalMode = false; state.selectedTowerId = null; state.selectedEnemyId = null; state.upgradePreview = false; state.specPreview = null; updateUI(); }
  else if (k === "2") { state.selectedBuild = "cryo"; state.orbitalMode = false; state.selectedTowerId = null; state.selectedEnemyId = null; state.upgradePreview = false; state.specPreview = null; updateUI(); }
  else if (k === "3") { state.selectedBuild = "mortar"; state.orbitalMode = false; state.selectedTowerId = null; state.selectedEnemyId = null; state.upgradePreview = false; state.specPreview = null; updateUI(); }
  else if (k === "4") { state.selectedBuild = "tesla"; state.orbitalMode = false; state.selectedTowerId = null; state.selectedEnemyId = null; state.upgradePreview = false; state.specPreview = null; updateUI(); }
  else if (k === "5") { state.selectedBuild = "railgun"; state.orbitalMode = false; state.selectedTowerId = null; state.selectedEnemyId = null; state.upgradePreview = false; state.specPreview = null; updateUI(); }
  else if (k === "6") { state.selectedBuild = "prism"; state.orbitalMode = false; state.selectedTowerId = null; state.selectedEnemyId = null; state.upgradePreview = false; state.specPreview = null; updateUI(); }
  else if (k === "7") { state.selectedBuild = "beacon"; state.orbitalMode = false; state.selectedTowerId = null; state.selectedEnemyId = null; state.upgradePreview = false; state.specPreview = null; updateUI(); }
  else if (k === "q") {
    if (state.orbitalCd <= 0 && !state.gameOver) {
      state.orbitalMode = !state.orbitalMode;
      if (state.orbitalMode) state.selectedBuild = null;
      updateUI();
    }
  } else if (k === "w") {
    sound.unlock();
    triggerOverdrive();
  } else if (k === "b") {
    sound.unlock();
    openCurrentStageBriefing();
  } else if (k === "c") {
    openCodexModal();
  } else if (k === "t") {
    sound.unlock();
    openTechModal();
  } else if (k === "n") {
    sound.unlock();
    startNextWave(true);
  } else if (k === "v") {
    sound.unlock();
    state.speed = state.speed === 1 ? 2 : state.speed === 2 ? 3 : 1;
    updateUI();
  } else if (k === " ") {
    e.preventDefault?.();
    state.paused = !state.paused;
    updateUI();
  } else if (k === "u" && state.selectedTowerId) {
    upgradeTower(state.selectedTowerId);
  } else if (k === "z" && state.selectedTowerId) {
    sound.unlock();
    specializeTower(state.selectedTowerId, "a");
  } else if (k === "x" && state.selectedTowerId) {
    sound.unlock();
    specializeTower(state.selectedTowerId, "b");
  } else if ((k === "s" || k === "backspace" || k === "delete") && state.selectedTowerId) {
    e.preventDefault?.();
    sellTower(state.selectedTowerId);
  } else if (k === "escape") {
    state.selectedBuild = null;
    state.selectedTowerId = null;
    state.selectedEnemyId = null;
    state.upgradePreview = false;
    state.specPreview = null;
    state.orbitalMode = false;
    state.waveIntelOpen = false;
    updateUI();
  }
}

export function bindEvents() {
  const canvas = getCanvas();
  if (!canvas) return;
  let lastTouchTs = 0;
  const updateHover = (clientX, clientY) => {
    const pos = getLogicalPos(clientX, clientY);
    state.hoverPos = pos;
    const gx = Math.floor(pos.x / TILE);
    const gy = Math.floor(pos.y / TILE);
    state.hoverTile = gx >= 0 && gx < COLS && gy >= 0 && gy < ROWS ? [gx, gy] : null;
  };
  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("WeixinJSBridgeReady", () => sound.unlock(), false);
    document.addEventListener("click", (e) => {
      if (!state.waveIntelOpen) return;
      const target = e.target;
      if (target && typeof target.closest === "function" && target.closest(".wave-intel-anchor")) return;
      state.waveIntelOpen = false;
      updateUI();
    });
  }
  canvas.addEventListener("pointermove", (e) => updateHover(e.clientX, e.clientY));
  canvas.addEventListener("pointerleave", () => { state.hoverPos = null; state.hoverTile = null; });
  canvas.addEventListener("touchstart", (e) => {
    sound.unlock();
    if (e.touches && e.touches[0]) { e.preventDefault(); updateHover(e.touches[0].clientX, e.touches[0].clientY); }
  }, { passive: false });
  canvas.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches[0]) { e.preventDefault(); updateHover(e.touches[0].clientX, e.touches[0].clientY); }
  }, { passive: false });
  canvas.addEventListener("touchend", (e) => {
    if (e.changedTouches && e.changedTouches[0]) {
      e.preventDefault();
      lastTouchTs = Date.now();
      handleCanvasClick(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }
  }, { passive: false });
  canvas.addEventListener("click", (e) => {
    if (Date.now() - lastTouchTs < 450) return;
    handleCanvasClick(e.clientX, e.clientY);
  });
  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    state.selectedBuild = null;
    state.selectedTowerId = null;
    state.selectedEnemyId = null;
    state.upgradePreview = false;
    state.specPreview = null;
    state.orbitalMode = false;
    state.waveIntelOpen = false;
    updateUI();
  });
  for (const [id, btn] of Object.entries(towerButtons)) {
    if (!btn) continue;
    btn.addEventListener("click", () => {
      sound.unlock();
      state.orbitalMode = false;
      state.selectedTowerId = null;
      state.selectedEnemyId = null;
      state.upgradePreview = false;
      state.specPreview = null;
      state.selectedBuild = state.selectedBuild === id ? null : id;
      updateUI();
    });
  }
  if (els.mapSelect) els.mapSelect.addEventListener("change", () => { sound.unlock(); resetGame(els.mapSelect.value); });
  if (els.btnStageModal) els.btnStageModal.addEventListener("click", () => { sound.unlock(); openStageModal(); });
  if (els.btnCloseStageModal) els.btnCloseStageModal.addEventListener("click", closeStageModal);
  if (els.stageModal) els.stageModal.addEventListener("click", (e) => { if (e.target === els.stageModal) closeStageModal(); });
  if (els.btnBriefing) els.btnBriefing.addEventListener("click", () => { sound.unlock(); openCurrentStageBriefing(); });
  if (els.btnTech) els.btnTech.addEventListener("click", () => { sound.unlock(); openTechModal(); });
  if (els.btnCodex) els.btnCodex.addEventListener("click", () => { sound.unlock(); openCodexModal(); });
  if (els.btnCloseCodex) els.btnCloseCodex.addEventListener("click", closeCodexModal);
  if (els.codexModal) els.codexModal.addEventListener("click", (e) => { if (e.target === els.codexModal) closeCodexModal(); });
  if (els.codexTabEnemies) els.codexTabEnemies.addEventListener("click", () => { sound.unlock(); switchCodexTab("enemies"); });
  if (els.codexTabTerrain) els.codexTabTerrain.addEventListener("click", () => { sound.unlock(); switchCodexTab("terrain"); });
  if (els.codexTabTowers) els.codexTabTowers.addEventListener("click", () => { sound.unlock(); switchCodexTab("towers"); });
  if (els.codexTabTech) els.codexTabTech.addEventListener("click", () => { sound.unlock(); switchCodexTab("tech"); });
  if (els.codexTabMedals) els.codexTabMedals.addEventListener("click", () => { sound.unlock(); switchCodexTab("medals"); });
  if (els.codexTabStory) els.codexTabStory.addEventListener("click", () => { sound.unlock(); switchCodexTab("story"); });
  if (els.btnCloseEnemyInsp) {
    els.btnCloseEnemyInsp.addEventListener("click", () => {
      sound.unlock();
      state.selectedEnemyId = null;
      updateUI();
      render();
    });
  }

  if (els.btnRadioClose) els.btnRadioClose.addEventListener("click", () => { sound.unlock(); dismissRadio(); });
  if (els.btnStoryNext) els.btnStoryNext.addEventListener("click", () => { sound.unlock(); advanceStoryOrFinish(); });
  if (els.storyDialogueBox) els.storyDialogueBox.addEventListener("click", () => { sound.unlock(); advanceStoryOrFinish(); });
  if (els.btnStorySkip) els.btnStorySkip.addEventListener("click", () => { sound.unlock(); skipStoryModal(); });

  if (els.btnExportSave) els.btnExportSave.addEventListener("click", handleExportSave);
  if (els.btnImportSave) els.btnImportSave.addEventListener("click", handleImportSave);
  if (els.saveCodeInput) {
    els.saveCodeInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); handleImportSave(); }
    });
  }
  if (els.btnResetSave) els.btnResetSave.addEventListener("click", handleResetSave);

  if (els.wavePreview) {
    els.wavePreview.addEventListener("pointerenter", () => { state.previewLanes = true; render(); });
    els.wavePreview.addEventListener("pointerleave", () => { state.previewLanes = false; render(); });
    els.wavePreview.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.unlock();
      state.waveIntelOpen = !state.waveIntelOpen;
      updateUI();
    });
  }
  if (els.btnStartWave) {
    els.btnStartWave.addEventListener("pointerenter", () => { state.previewLanes = true; render(); });
    els.btnStartWave.addEventListener("pointerleave", () => { state.previewLanes = false; render(); });
    els.btnStartWave.addEventListener("click", () => { sound.unlock(); startNextWave(true); });
  }
  els.btnOrbital.addEventListener("click", () => {
    sound.unlock();
    if (state.orbitalCd > 0) return;
    state.orbitalMode = !state.orbitalMode;
    if (state.orbitalMode) state.selectedBuild = null;
    updateUI();
  });
  if (els.btnOverdrive) {
    els.btnOverdrive.addEventListener("click", () => {
      sound.unlock();
      triggerOverdrive();
    });
  }
  els.btnSpeed.addEventListener("click", () => { sound.unlock(); state.speed = state.speed === 1 ? 2 : state.speed === 2 ? 3 : 1; updateUI(); });
  els.btnPause.addEventListener("click", () => { sound.unlock(); state.paused = !state.paused; updateUI(); });
  if (els.btnTheme) els.btnTheme.addEventListener("click", () => { sound.unlock(); toggleTheme(); });
  els.btnSound.addEventListener("click", () => { sound.toggleMute(); updateUI(); });
  els.btnReset.addEventListener("click", () => {
    sound.unlock();
    resetGame(state.mapId, { mutators: state.activeMutators, dailyKey: state.dailyChallengeKey });
  });
  els.btnOverlayRestart.addEventListener("click", () => {
    sound.unlock();
    resetGame(state.mapId, { mutators: state.activeMutators, dailyKey: state.dailyChallengeKey });
  });
  if (els.btnNextStage) {
    els.btnNextStage.addEventListener("click", () => {
      sound.unlock();
      const nextIdx = Math.min(STAGES.length - 1, state.stageIndex + 1);
      resetGame(STAGES[nextIdx].id, { mutators: state.dailyChallengeKey ? [] : state.activeMutators });
      showToast(`第 ${STAGES[nextIdx].code} 关：${STAGES[nextIdx].name}`);
    });
  }
  els.btnEndless.addEventListener("click", () => {
    sound.unlock();
    state.endless = true;
    saveCheckpointIfEligible();
    els.endOverlay.classList.add("hidden");
    showToast("无尽模式开启：敌军强度持续飙升！");
    updateUI();
  });
  els.btnUpgrade.addEventListener("click", () => { sound.unlock(); upgradeTower(state.selectedTowerId); });
  els.btnUpgrade.addEventListener("pointerenter", () => { if (state.selectedTowerId) { state.upgradePreview = true; updateUI(); } });
  els.btnUpgrade.addEventListener("focus", () => { if (state.selectedTowerId) { state.upgradePreview = true; updateUI(); } });
  els.btnUpgrade.addEventListener("pointerleave", () => { state.upgradePreview = false; updateUI(); });
  els.btnUpgrade.addEventListener("blur", () => { state.upgradePreview = false; updateUI(); });
  if (els.btnSpecA) {
    els.btnSpecA.addEventListener("click", () => { sound.unlock(); specializeTower(state.selectedTowerId, "a"); });
    els.btnSpecA.addEventListener("pointerenter", () => { if (state.selectedTowerId) { state.specPreview = "a"; updateUI(); } });
    els.btnSpecA.addEventListener("focus", () => { if (state.selectedTowerId) { state.specPreview = "a"; updateUI(); } });
    els.btnSpecA.addEventListener("pointerleave", () => { state.specPreview = null; updateUI(); });
    els.btnSpecA.addEventListener("blur", () => { state.specPreview = null; updateUI(); });
  }
  if (els.btnSpecB) {
    els.btnSpecB.addEventListener("click", () => { sound.unlock(); specializeTower(state.selectedTowerId, "b"); });
    els.btnSpecB.addEventListener("pointerenter", () => { if (state.selectedTowerId) { state.specPreview = "b"; updateUI(); } });
    els.btnSpecB.addEventListener("focus", () => { if (state.selectedTowerId) { state.specPreview = "b"; updateUI(); } });
    els.btnSpecB.addEventListener("pointerleave", () => { state.specPreview = null; updateUI(); });
    els.btnSpecB.addEventListener("blur", () => { state.specPreview = null; updateUI(); });
  }
  els.btnTarget.addEventListener("click", () => { sound.unlock(); cycleTargetMode(state.selectedTowerId); });
  els.btnSell.addEventListener("click", () => { sound.unlock(); sellTower(state.selectedTowerId); });

  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("keydown", handleGlobalKeyDown);

    window.addEventListener("themechange", () => {
      syncThemePalette();
      render();
      if (isCodexModalOpen()) renderCodexModal();
      if (isStageModalOpen()) buildStageModalCards();
      updateUI();
    });
    window.addEventListener("resize", () => { resizeCanvas(); render(); });
  }
}
