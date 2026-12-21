import { SAVE_KEY } from "../config/constants.js";
import { STAGES } from "../data/stages.js";
import { ENEMY_DEFS } from "../data/enemies.js";

export const saveData = { stars: {}, bestScore: {}, seenEnemies: {}, enemyKills: {} };

export function loadSave() {
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          saveData.stars = parsed.stars || {};
          saveData.bestScore = parsed.bestScore || {};
          saveData.seenEnemies = parsed.seenEnemies || {};
          saveData.enemyKills = parsed.enemyKills || {};
        }
      }
    }
  } catch (_) { /* ignore storage restrictions */ }
}

export function persistSave() {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    }
  } catch (_) { /* ignore storage restrictions */ }
}

export function clearSaveData() {
  saveData.stars = {};
  saveData.bestScore = {};
  saveData.seenEnemies = {};
  saveData.enemyKills = {};
  persistSave();
}

export function getTotalStars() {
  return STAGES.reduce((sum, s) => sum + (saveData.stars[s.id] || 0), 0);
}

export function getUnlockedCount() {
  return Object.keys(ENEMY_DEFS).filter((id) => !!saveData.seenEnemies[id]).length;
}
