import { state } from "../core/state.js";
import { els } from "./dom.js";

let modalPauseBackup = null;

export function enterModalPause() {
  if (modalPauseBackup === null) {
    modalPauseBackup = state.paused;
    state.paused = true;
  }
}

export function isStageModalOpen() {
  return !!(els.stageModal && !els.stageModal.classList.contains("hidden"));
}

export function isCodexModalOpen() {
  return !!(els.codexModal && !els.codexModal.classList.contains("hidden"));
}

export function isStoryModalActive() {
  return !!(els.storyModal && !els.storyModal.classList.contains("hidden"));
}

export function isEndOverlayOpen() {
  return !!(els.endOverlay && !els.endOverlay.classList.contains("hidden"));
}

export function isAnyModalOpen() {
  return isStageModalOpen() || isCodexModalOpen() || isStoryModalActive();
}

export function exitModalPauseIfClear() {
  if (!isAnyModalOpen() && modalPauseBackup !== null) {
    state.paused = modalPauseBackup;
    modalPauseBackup = null;
  }
}

export function clearModalPause() {
  modalPauseBackup = null;
}
