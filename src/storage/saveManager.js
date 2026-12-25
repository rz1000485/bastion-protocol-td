import { SAVE_KEY } from "../config/constants.js";
import { STAGES } from "../data/stages.js";
import { ENEMY_DEFS } from "../data/enemies.js";
import { LORE_ARCHIVES } from "../data/story.js";

function createEmptyStorySave() {
  return {
    prologueSeen: false,
    epilogueSeen: false,
    seenBriefings: {},
    seenDebriefings: {},
    unlockedLore: {}
  };
}

export const saveData = {
  stars: {},
  bestScore: {},
  seenEnemies: {},
  enemyKills: {},
  story: createEmptyStorySave()
};

export function ensureStorySaveShape() {
  if (!saveData.story || typeof saveData.story !== "object") {
    saveData.story = createEmptyStorySave();
  }
  saveData.story.prologueSeen = !!saveData.story.prologueSeen;
  saveData.story.epilogueSeen = !!saveData.story.epilogueSeen;
  if (!saveData.story.seenBriefings || typeof saveData.story.seenBriefings !== "object") {
    saveData.story.seenBriefings = {};
  }
  if (!saveData.story.seenDebriefings || typeof saveData.story.seenDebriefings !== "object") {
    saveData.story.seenDebriefings = {};
  }
  if (!saveData.story.unlockedLore || typeof saveData.story.unlockedLore !== "object") {
    saveData.story.unlockedLore = {};
  }
  return saveData.story;
}

export function loadSave() {
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          saveData.stars = parsed.stars && typeof parsed.stars === "object" ? parsed.stars : {};
          saveData.bestScore = parsed.bestScore && typeof parsed.bestScore === "object" ? parsed.bestScore : {};
          saveData.seenEnemies = parsed.seenEnemies && typeof parsed.seenEnemies === "object" ? parsed.seenEnemies : {};
          saveData.enemyKills = parsed.enemyKills && typeof parsed.enemyKills === "object" ? parsed.enemyKills : {};
          const st = parsed.story && typeof parsed.story === "object" ? parsed.story : {};
          saveData.story = {
            prologueSeen: !!st.prologueSeen,
            epilogueSeen: !!st.epilogueSeen,
            seenBriefings: st.seenBriefings && typeof st.seenBriefings === "object" ? st.seenBriefings : {},
            seenDebriefings: st.seenDebriefings && typeof st.seenDebriefings === "object" ? st.seenDebriefings : {},
            unlockedLore: st.unlockedLore && typeof st.unlockedLore === "object" ? st.unlockedLore : {}
          };
        }
      }
    }
  } catch (_) { /* ignore storage restrictions */ }
  ensureStorySaveShape();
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
  saveData.story = createEmptyStorySave();
  persistSave();
}

export function recordBestScore(mapId, score) {
  if (!mapId) return false;
  const clean = Math.max(0, Math.floor(Number(score) || 0));
  const prev = saveData.bestScore[mapId] || 0;
  if (clean > prev) {
    saveData.bestScore[mapId] = clean;
    persistSave();
    return true;
  }
  return false;
}

export function getTotalStars() {
  return STAGES.reduce((sum, s) => sum + (saveData.stars[s.id] || 0), 0);
}

export function getTotalKills() {
  return Object.values(saveData.enemyKills).reduce((sum, n) => sum + (Number(n) || 0), 0);
}

export function getUnlockedCount() {
  return Object.keys(ENEMY_DEFS).filter((id) => !!saveData.seenEnemies[id]).length;
}

export function getUnlockedStoryCount() {
  const st = ensureStorySaveShape();
  let theater = st.prologueSeen ? 1 : 0;
  for (const s of STAGES) {
    if (st.seenBriefings[s.id] || st.seenDebriefings[s.id] || (saveData.stars[s.id] || 0) > 0) {
      theater += 1;
    }
  }
  if (st.epilogueSeen) theater += 1;
  const lore = LORE_ARCHIVES.filter((item) => !!st.unlockedLore[item.id]).length;
  return theater + lore;
}

export function getTotalStoryCount() {
  return 2 + STAGES.length + LORE_ARCHIVES.length;
}
