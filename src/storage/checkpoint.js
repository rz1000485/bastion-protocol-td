import { COLS, ROWS, TILE, MAX_CORE_HP, TARGET_MODES } from "../config/constants.js";
import { STAGES, MAPS } from "../data/stages.js";
import { TOWER_DEFS } from "../data/towers.js";
import { MUTATOR_MAP } from "../data/mutators.js";
import { state, resetRuntimeStateFields } from "../core/state.js";
import { uiHooks } from "../core/hooks.js";
import {
  saveData,
  getTotalStars,
  writeRawCheckpoint,
  readRawCheckpoint,
  clearCheckpoint
} from "./saveManager.js";
import { loadMap } from "../systems/mapSystem.js";

export function isCheckpointEligible() {
  return !state.gameOver && !state.waveActive && (!state.victoryShown || state.endless) && (state.wave >= 1 || state.towers.length > 0);
}

export function saveCheckpoint() {
  const maxCoreHp = Math.max(1, Math.min(MAX_CORE_HP, Math.floor(Number(state.maxCoreHp) || MAX_CORE_HP)));
  const soldTowers = (state.runStats && Array.isArray(state.runStats.soldTowers))
    ? state.runStats.soldTowers
        .filter((st) => st && TOWER_DEFS[st.type])
        .map((st) => ({
          id: Number(st.id) || 0,
          type: st.type,
          level: Math.max(1, Math.min(3, Math.floor(Number(st.level) || 1))),
          spec: st.spec || null,
          kills: Math.max(0, Math.floor(Number(st.kills) || 0)),
          totalDmg: Math.max(0, Number(st.totalDmg) || 0)
        }))
    : [];

  const payload = {
    version: 1,
    savedAt: Date.now(),
    mapId: state.mapId,
    wave: Math.max(0, Math.floor(Number(state.wave) || 0)),
    gold: Math.max(0, Math.floor(Number(state.gold) || 0)),
    maxCoreHp,
    coreHp: Math.max(1, Math.min(maxCoreHp, Math.floor(Number(state.coreHp) || maxCoreHp))),
    coreShield: Math.max(0, Math.floor(Number(state.coreShield) || 0)),
    maxCoreShield: Math.max(0, Math.floor(Number(state.maxCoreShield) || 0)),
    score: Math.max(0, Math.floor(Number(state.score) || 0)),
    kills: Math.max(0, Math.floor(Number(state.kills) || 0)),
    speed: state.speed === 3 ? 3 : state.speed === 2 ? 2 : 1,
    endless: !!state.endless,
    victoryShown: !!state.victoryShown,
    activeMutators: Array.isArray(state.activeMutators) ? state.activeMutators.filter((id) => !!MUTATOR_MAP[id]) : [],
    dailyChallengeKey: (typeof state.dailyChallengeKey === "string" && state.dailyChallengeKey) ? state.dailyChallengeKey : null,
    orbitalCd: Math.max(0, Number(state.orbitalCd) || 0),
    overdriveCd: Math.max(0, Number(state.overdriveCd) || 0),
    crystals: state.crystals.map((c) => ({
      gx: c.gx,
      gy: c.gy,
      hp: c.hp,
      revealsBoost: !!c.revealsBoost
    })),
    towers: state.towers.map((t) => ({
      type: t.type,
      gx: t.gx,
      gy: t.gy,
      level: t.level,
      spec: t.spec || null,
      invested: t.invested,
      targetMode: t.targetMode,
      angle: t.angle || 0,
      kills: t.kills || 0,
      totalDmg: t.totalDmg || 0
    })),
    runStats: {
      peakTowers: state.runStats ? (state.runStats.peakTowers || state.towers.length) : state.towers.length,
      orbitalUsed: !!(state.runStats && state.runStats.orbitalUsed),
      totalDmg: state.runStats ? (state.runStats.totalDmg || 0) : 0,
      orbitalDmg: state.runStats ? (state.runStats.orbitalDmg || 0) : 0,
      soldMvp: (state.runStats && state.runStats.soldMvp) ? { ...state.runStats.soldMvp } : null,
      soldTowers
    },
    runFlags: {
      weatherRadioShown: !!(state.runFlags && state.runFlags.weatherRadioShown),
      crystalRadioShown: !!(state.runFlags && state.runFlags.crystalRadioShown),
      coreLowRadioShown: !!(state.runFlags && state.runFlags.coreLowRadioShown)
    }
  };
  writeRawCheckpoint(JSON.stringify(payload));
  return payload;
}

export function saveCheckpointIfEligible() {
  if (!isCheckpointEligible()) return false;
  saveCheckpoint();
  return true;
}

export function loadCheckpoint() {
  const raw = readRawCheckpoint();
  if (!raw) return null;
  try {
    const cp = JSON.parse(raw);
    if (!cp || cp.version !== 1 || !MAPS[cp.mapId] || !(Number(cp.coreHp) > 0) || !Array.isArray(cp.towers) || !Array.isArray(cp.crystals)) {
      clearCheckpoint();
      return null;
    }
    return cp;
  } catch (_) {
    clearCheckpoint();
    return null;
  }
}

export function hasCheckpoint() {
  return !!loadCheckpoint();
}

export function restoreCheckpoint(cp = loadCheckpoint()) {
  if (!cp || !MAPS[cp.mapId]) return false;
  const def = MAPS[cp.mapId];
  loadMap(def.id);
  resetRuntimeStateFields(def.startGold);

  state.activeMutators = Array.isArray(cp.activeMutators) ? cp.activeMutators.filter((id) => !!MUTATOR_MAP[id]) : [];
  state.dailyChallengeKey = (typeof cp.dailyChallengeKey === "string" && cp.dailyChallengeKey) ? cp.dailyChallengeKey : null;

  // Reconcile crystals and any hidden boost pads revealed by shattered golden crystals
  const savedMap = new Map();
  for (const c of cp.crystals) {
    if (c && Number.isInteger(c.gx) && Number.isInteger(c.gy)) {
      savedMap.set(`${c.gx},${c.gy}`, c);
    }
  }
  for (let i = state.crystals.length - 1; i >= 0; i--) {
    const live = state.crystals[i];
    const saved = savedMap.get(`${live.gx},${live.gy}`);
    if (saved) {
      live.hp = Math.max(1, Math.min(live.maxHp, Number(saved.hp) || live.maxHp));
    } else {
      state.crystals.splice(i, 1);
      if (live.revealsBoost) {
        state.grid[live.gy][live.gx] = 3;
        if (!state.boostTiles.some(([bx, by]) => bx === live.gx && by === live.gy)) {
          state.boostTiles.push([live.gx, live.gy]);
        }
      } else {
        state.grid[live.gy][live.gx] = 0;
      }
    }
  }

  // Reconstruct towers after boost pads are reconciled
  const occupied = new Set();
  for (const st of cp.towers) {
    if (!st || !TOWER_DEFS[st.type]) continue;
    const gx = st.gx;
    const gy = st.gy;
    if (!Number.isInteger(gx) || !Number.isInteger(gy) || gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) continue;
    const cell = state.grid[gy][gx];
    if (cell !== 0 && cell !== 3) continue;
    const key = `${gx},${gy}`;
    if (occupied.has(key)) continue;
    occupied.add(key);

    const tDef = TOWER_DEFS[st.type];
    const level = Math.max(1, Math.min(3, Math.floor(Number(st.level) || 1)));
    const spec = (level >= 3 && st.spec && tDef.specs && tDef.specs[st.spec]) ? st.spec : null;
    const targetMode = TARGET_MODES.includes(st.targetMode) ? st.targetMode : "first";
    let fallbackInvested = tDef.cost;
    for (let li = 0; li < level - 1; li++) fallbackInvested += tDef.levels[li].upgCost || 0;
    if (spec) fallbackInvested += tDef.specs[spec].cost || 0;

    state.towers.push({
      id: state.nextId++,
      type: st.type,
      gx,
      gy,
      x: gx * TILE + TILE / 2,
      y: gy * TILE + TILE / 2,
      level,
      spec,
      pulseCount: 0,
      focusTargetId: null,
      focusStacks: 0,
      invested: Math.max(tDef.cost, Math.floor(Number(st.invested) || fallbackInvested)),
      boosted: cell === 3,
      targetMode,
      angle: Number(st.angle) || 0,
      cooldown: 0,
      recoil: 0,
      kills: Math.max(0, Math.floor(Number(st.kills) || 0)),
      totalDmg: Math.max(0, Number(st.totalDmg) || 0)
    });
  }

  const maxCoreHp = Math.max(1, Math.min(MAX_CORE_HP, Math.floor(Number(cp.maxCoreHp) || MAX_CORE_HP)));
  state.gold = Math.max(0, Math.floor(Number(cp.gold) || 0));
  state.maxCoreHp = maxCoreHp;
  state.coreHp = Math.max(1, Math.min(maxCoreHp, Math.floor(Number(cp.coreHp) || maxCoreHp)));
  state.coreShield = Math.max(0, Math.floor(Number(cp.coreShield) || 0));
  state.maxCoreShield = Math.max(0, Math.floor(Number(cp.maxCoreShield) || 0));
  state.wave = Math.max(0, Math.floor(Number(cp.wave) || 0));
  state.score = Math.max(0, Math.floor(Number(cp.score) || 0));
  state.kills = Math.max(0, Math.floor(Number(cp.kills) || 0));
  state.speed = cp.speed === 3 ? 3 : cp.speed === 2 ? 2 : 1;
  state.endless = !!cp.endless;
  state.victoryShown = !!cp.victoryShown;
  state.orbitalCd = Math.max(0, Number(cp.orbitalCd) || 0);
  state.overdriveCd = Math.max(0, Number(cp.overdriveCd) || 0);
  state.runStats = {
    peakTowers: Math.max(Number(cp.runStats?.peakTowers) || 0, state.towers.length),
    orbitalUsed: !!cp.runStats?.orbitalUsed,
    totalDmg: Math.max(0, Number(cp.runStats?.totalDmg) || 0),
    orbitalDmg: Math.max(0, Number(cp.runStats?.orbitalDmg) || 0),
    soldMvp: (cp.runStats && cp.runStats.soldMvp && TOWER_DEFS[cp.runStats.soldMvp.type]) ? { ...cp.runStats.soldMvp } : null,
    soldTowers: Array.isArray(cp.runStats?.soldTowers)
      ? cp.runStats.soldTowers
          .filter((st) => st && TOWER_DEFS[st.type])
          .map((st) => ({
            id: Number(st.id) || 0,
            type: st.type,
            level: Math.max(1, Math.min(3, Math.floor(Number(st.level) || 1))),
            spec: (st.spec && TOWER_DEFS[st.type].specs && TOWER_DEFS[st.type].specs[st.spec]) ? st.spec : null,
            kills: Math.max(0, Math.floor(Number(st.kills) || 0)),
            totalDmg: Math.max(0, Number(st.totalDmg) || 0)
          }))
      : []
  };
  state.runFlags = {
    weatherRadioShown: !!cp.runFlags?.weatherRadioShown,
    crystalRadioShown: !!cp.runFlags?.crystalRadioShown,
    coreLowRadioShown: !!cp.runFlags?.coreLowRadioShown
  };

  uiHooks.onResetDom();
  uiHooks.onUiUpdate();
  uiHooks.onRender();
  return true;
}

export function getRecommendedBootStageId() {
  const totalStars = getTotalStars();
  if (totalStars === 0 && !(saveData.story && saveData.story.prologueSeen)) {
    return "stage1";
  }
  if (totalStars > 0) {
    const frontier = STAGES.find((s) => (saveData.stars[s.id] || 0) === 0);
    if (frontier) return frontier.id;
    return (saveData.lastStageId && MAPS[saveData.lastStageId]) ? saveData.lastStageId : STAGES[STAGES.length - 1].id;
  }
  return (saveData.lastStageId && MAPS[saveData.lastStageId]) ? saveData.lastStageId : "stage1";
}
