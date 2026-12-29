import { SAVE_KEY, CHECKPOINT_KEY } from "../config/constants.js";
import { STAGES, MAPS } from "../data/stages.js";
import { ENEMY_DEFS } from "../data/enemies.js";
import { LORE_ARCHIVES } from "../data/story.js";
import { MEDAL_DEFS } from "../data/medals.js";
import { TECH_NODES } from "../data/techTree.js";

let memoryCheckpointRaw = null;

function createEmptyStorySave() {
  return {
    prologueSeen: false,
    epilogueSeen: false,
    finaleSeen: false,
    act3FinaleSeen: false,
    seenBriefings: {},
    seenDebriefings: {},
    unlockedLore: {}
  };
}

function sanitizeTechSave(rawTech) {
  const src = rawTech && typeof rawTech === "object" ? rawTech : {};
  const out = {};
  for (const node of TECH_NODES) {
    if (!Object.prototype.hasOwnProperty.call(src, node.id)) continue;
    const val = Number(src[node.id]);
    out[node.id] = Number.isFinite(val)
      ? Math.max(0, Math.min(node.maxRank, Math.floor(val)))
      : 0;
  }
  return out;
}

export const saveData = {
  stars: {},
  bestScore: {},
  endlessBestWave: {},
  seenEnemies: {},
  enemyKills: {},
  medals: {},
  tech: {},
  techDisabled: false,
  dailyClears: 0,
  dailyBestScore: 0,
  lastDailyClearKey: "",
  contractClears: 0,
  lastStageId: "stage1",
  story: createEmptyStorySave()
};

export function ensureStorySaveShape() {
  if (!saveData.story || typeof saveData.story !== "object") {
    saveData.story = createEmptyStorySave();
  }
  saveData.story.prologueSeen = !!saveData.story.prologueSeen;
  saveData.story.epilogueSeen = !!saveData.story.epilogueSeen;
  saveData.story.finaleSeen = !!saveData.story.finaleSeen;
  saveData.story.act3FinaleSeen = !!saveData.story.act3FinaleSeen;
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

export function ensureSaveCollections() {
  if (!saveData.stars || typeof saveData.stars !== "object") saveData.stars = {};
  if (!saveData.bestScore || typeof saveData.bestScore !== "object") saveData.bestScore = {};
  if (!saveData.endlessBestWave || typeof saveData.endlessBestWave !== "object") saveData.endlessBestWave = {};
  if (!saveData.seenEnemies || typeof saveData.seenEnemies !== "object") saveData.seenEnemies = {};
  if (!saveData.enemyKills || typeof saveData.enemyKills !== "object") saveData.enemyKills = {};
  if (!saveData.medals || typeof saveData.medals !== "object") saveData.medals = {};
  saveData.tech = sanitizeTechSave(saveData.tech);
  saveData.techDisabled = !!saveData.techDisabled;
  saveData.dailyClears = Math.max(0, Math.floor(Number(saveData.dailyClears) || 0));
  saveData.dailyBestScore = Math.max(0, Math.floor(Number(saveData.dailyBestScore) || 0));
  saveData.lastDailyClearKey = typeof saveData.lastDailyClearKey === "string" ? saveData.lastDailyClearKey : "";
  saveData.contractClears = Math.max(0, Math.floor(Number(saveData.contractClears) || 0));
  if (!saveData.lastStageId || !MAPS[saveData.lastStageId]) saveData.lastStageId = "stage1";
  ensureStorySaveShape();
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
          saveData.endlessBestWave = parsed.endlessBestWave && typeof parsed.endlessBestWave === "object" ? parsed.endlessBestWave : {};
          saveData.seenEnemies = parsed.seenEnemies && typeof parsed.seenEnemies === "object" ? parsed.seenEnemies : {};
          saveData.enemyKills = parsed.enemyKills && typeof parsed.enemyKills === "object" ? parsed.enemyKills : {};
          saveData.medals = parsed.medals && typeof parsed.medals === "object" ? parsed.medals : {};
          saveData.tech = parsed.tech && typeof parsed.tech === "object" ? parsed.tech : {};
          saveData.techDisabled = !!parsed.techDisabled;
          saveData.dailyClears = Math.max(0, Math.floor(Number(parsed.dailyClears) || 0));
          saveData.dailyBestScore = Math.max(0, Math.floor(Number(parsed.dailyBestScore) || 0));
          saveData.lastDailyClearKey = typeof parsed.lastDailyClearKey === "string" ? parsed.lastDailyClearKey : "";
          saveData.contractClears = Math.max(0, Math.floor(Number(parsed.contractClears) || 0));
          saveData.lastStageId = (parsed.lastStageId && MAPS[parsed.lastStageId]) ? parsed.lastStageId : "stage1";
          const st = parsed.story && typeof parsed.story === "object" ? parsed.story : {};
          saveData.story = {
            prologueSeen: !!st.prologueSeen,
            epilogueSeen: !!st.epilogueSeen,
            finaleSeen: !!st.finaleSeen,
            act3FinaleSeen: !!st.act3FinaleSeen,
            seenBriefings: st.seenBriefings && typeof st.seenBriefings === "object" ? st.seenBriefings : {},
            seenDebriefings: st.seenDebriefings && typeof st.seenDebriefings === "object" ? st.seenDebriefings : {},
            unlockedLore: st.unlockedLore && typeof st.unlockedLore === "object" ? st.unlockedLore : {}
          };
        }
      }
    }
  } catch (_) { /* ignore storage restrictions */ }
  ensureSaveCollections();
}

export function persistSave() {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    }
  } catch (_) { /* ignore storage restrictions */ }
}

export function writeRawCheckpoint(rawJson) {
  memoryCheckpointRaw = String(rawJson);
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CHECKPOINT_KEY, memoryCheckpointRaw);
    }
  } catch (_) { /* ignore storage restrictions */ }
}

export function readRawCheckpoint() {
  try {
    if (typeof localStorage !== "undefined") {
      return localStorage.getItem(CHECKPOINT_KEY);
    }
  } catch (_) { /* ignore storage restrictions */ }
  return memoryCheckpointRaw;
}

export function clearCheckpoint() {
  memoryCheckpointRaw = null;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(CHECKPOINT_KEY);
    }
  } catch (_) { /* ignore storage restrictions */ }
}

export function clearSaveData() {
  saveData.stars = {};
  saveData.bestScore = {};
  saveData.endlessBestWave = {};
  saveData.seenEnemies = {};
  saveData.enemyKills = {};
  saveData.medals = {};
  saveData.tech = {};
  saveData.techDisabled = false;
  saveData.dailyClears = 0;
  saveData.dailyBestScore = 0;
  saveData.lastDailyClearKey = "";
  saveData.contractClears = 0;
  saveData.lastStageId = "stage1";
  saveData.story = createEmptyStorySave();
  clearCheckpoint();
  persistSave();
}

export function recordBestScore(mapId, score) {
  if (!mapId) return false;
  ensureSaveCollections();
  const clean = Math.max(0, Math.floor(Number(score) || 0));
  const prev = saveData.bestScore[mapId] || 0;
  if (clean > prev) {
    saveData.bestScore[mapId] = clean;
    persistSave();
    return true;
  }
  return false;
}

export function recordEndlessWave(mapId, waveNum) {
  if (!mapId) return false;
  ensureSaveCollections();
  const clean = Math.max(0, Math.floor(Number(waveNum) || 0));
  const prev = saveData.endlessBestWave[mapId] || 0;
  if (clean > prev) {
    saveData.endlessBestWave[mapId] = clean;
    persistSave();
    return true;
  }
  return false;
}

export function getMaxEndlessWave() {
  ensureSaveCollections();
  return STAGES.reduce((max, s) => Math.max(max, saveData.endlessBestWave[s.id] || 0), 0);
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
  if (st.finaleSeen) theater += 1;
  if (st.act3FinaleSeen) theater += 1;
  const lore = LORE_ARCHIVES.filter((item) => !!st.unlockedLore[item.id]).length;
  return theater + lore;
}

export function getTotalStoryCount() {
  return 4 + STAGES.length + LORE_ARCHIVES.length;
}

export function getUnlockedMedalCount() {
  ensureSaveCollections();
  return MEDAL_DEFS.filter((m) => !!saveData.medals[m.id]).length;
}

export function getTotalMedalCount() {
  return MEDAL_DEFS.length;
}
