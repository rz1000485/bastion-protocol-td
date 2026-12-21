import { state } from "../core/state.js";
import { els } from "./dom.js";

let modalPauseBackup = null;

export function enterModalPause() {
  if (modalPauseBackup === null) {
    modalPauseBackup = state.paused;
    state.paused = true;
  }
}

export function exitModalPauseIfClear() {
  const stageOpen = els.stageModal && !els.stageModal.classList.contains("hidden");
  const codexOpen = els.codexModal && !els.codexModal.classList.contains("hidden");
  const storyOpen = els.storyModal && !els.storyModal.classList.contains("hidden");
  if (!stageOpen && !codexOpen && !storyOpen && modalPauseBackup !== null) {
    state.paused = modalPauseBackup;
    modalPauseBackup = null;
  }
}

export function clearModalPause() {
  modalPauseBackup = null;
}
