import { MAX_CORE_HP } from "../config/constants.js";
import { STAGES } from "../data/stages.js";
import { MUTATOR_DEFS, MUTATOR_MAP, DAILY_CODENAME_PARTS } from "../data/mutators.js";
import { state } from "../core/state.js";
import { saveData, ensureSaveCollections, persistSave } from "../storage/saveManager.js";

function fnv1a32(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h === 0 ? 0x6D2B79F5 : h >>> 0;
}

export function getTodayDateKey(now = new Date()) {
  const d = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getDailyChallengeSpec(dateKey = getTodayDateKey()) {
  const cleanKey = String(dateKey);
  let s = fnv1a32(`BastionDaily::v1::${cleanKey}`);
  const nextU32 = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17; s >>>= 0;
    s ^= s << 5; s >>>= 0;
    return s >>> 0;
  };

  const stagePool = STAGES.slice(3);
  const stageDef = stagePool[nextU32() % stagePool.length];

  const idx1 = nextU32() % MUTATOR_DEFS.length;
  const m1 = MUTATOR_DEFS[idx1];
  const candidates2 = MUTATOR_DEFS.filter((m, idx) => {
    if (idx === idx1) return false;
    if (
      (m1.id === "austerity" && m.id === "fragile_core") ||
      (m1.id === "fragile_core" && m.id === "austerity")
    ) {
      return false;
    }
    return true;
  });
  const m2 = candidates2[nextU32() % candidates2.length];

  const prefix = DAILY_CODENAME_PARTS.prefixes[nextU32() % DAILY_CODENAME_PARTS.prefixes.length];
  const suffix = DAILY_CODENAME_PARTS.suffixes[nextU32() % DAILY_CODENAME_PARTS.suffixes.length];
  const codename = `${prefix}${suffix}`;
  const scoreMult = +(1 + m1.scoreBonus + m2.scoreBonus + 0.20).toFixed(2);

  return {
    dateKey: cleanKey,
    codename,
    stageId: stageDef.id,
    stageName: stageDef.name,
    mutatorIds: [m1.id, m2.id],
    scoreMult
  };
}

export function getCombinedMutatorEffects(
  mutatorIds = state.activeMutators,
  isDaily = Boolean(state.dailyChallengeKey)
) {
  const out = {
    hpMult: 1,
    extraArmor: 0,
    speedMult: 1,
    gapMult: 1,
    startGoldMult: 1,
    killGoldMult: 1,
    extraShieldRatio: 0,
    skillCdMult: 1,
    coreHpCap: MAX_CORE_HP,
    coreShieldMult: 1,
    scoreMult: 1
  };
  let bonusSum = 0;
  const seen = new Set();
  if (Array.isArray(mutatorIds)) {
    for (const id of mutatorIds) {
      if (seen.has(id)) continue;
      const def = MUTATOR_MAP[id];
      if (!def) continue;
      seen.add(id);
      const e = def.effects || {};
      if (e.hpMult != null) out.hpMult *= e.hpMult;
      if (e.extraArmor != null) out.extraArmor += e.extraArmor;
      if (e.speedMult != null) out.speedMult *= e.speedMult;
      if (e.gapMult != null) out.gapMult *= e.gapMult;
      if (e.startGoldMult != null) out.startGoldMult *= e.startGoldMult;
      if (e.killGoldMult != null) out.killGoldMult *= e.killGoldMult;
      if (e.extraShieldRatio != null) out.extraShieldRatio += e.extraShieldRatio;
      if (e.skillCdMult != null) out.skillCdMult *= e.skillCdMult;
      if (e.coreHpCap != null) out.coreHpCap = Math.min(out.coreHpCap, e.coreHpCap);
      if (e.coreShieldMult != null) out.coreShieldMult *= e.coreShieldMult;
      bonusSum += def.scoreBonus || 0;
    }
  }
  out.scoreMult = +(1 + bonusSum + (isDaily ? 0.20 : 0)).toFixed(2);
  return out;
}

export function togglePendingMutator(mutatorId) {
  if (!Array.isArray(state.pendingMutators)) {
    state.pendingMutators = [];
  }
  if (!MUTATOR_MAP[mutatorId]) {
    return [...state.pendingMutators];
  }
  const idx = state.pendingMutators.indexOf(mutatorId);
  if (idx >= 0) {
    state.pendingMutators.splice(idx, 1);
  } else {
    state.pendingMutators.push(mutatorId);
  }
  return [...state.pendingMutators];
}

export function clearPendingMutators() {
  state.pendingMutators = [];
}

export function recordMutatorAndDailyVictory(finalScore = state.score) {
  ensureSaveCollections();
  const cleanScore = Math.max(0, Math.floor(Number(finalScore) || 0));
  let isDaily = false;
  let newDailyBest = false;

  if (state.dailyChallengeKey) {
    isDaily = true;
    saveData.dailyClears = (saveData.dailyClears || 0) + 1;
    saveData.lastDailyClearKey = String(state.dailyChallengeKey);
    if (cleanScore > (saveData.dailyBestScore || 0)) {
      saveData.dailyBestScore = cleanScore;
      newDailyBest = true;
    }
  }

  const contractCount = Array.isArray(state.activeMutators) ? state.activeMutators.length : 0;
  if (contractCount >= 2) {
    saveData.contractClears = (saveData.contractClears || 0) + 1;
  }

  if (isDaily || contractCount >= 2) {
    persistSave();
  }

  return { isDaily, newDailyBest, contractCount };
}
