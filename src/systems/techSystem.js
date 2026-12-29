import { TECH_NODES, TECH_NODE_MAP } from "../data/techTree.js";
import { state } from "../core/state.js";
import { uiHooks } from "../core/hooks.js";
import { sound } from "../audio/SoundEngine.js";
import {
  saveData,
  ensureSaveCollections,
  persistSave,
  getTotalStars
} from "../storage/saveManager.js";

export function getTechNodeRank(nodeId) {
  const node = TECH_NODE_MAP[nodeId];
  if (!node) return 0;
  ensureSaveCollections();
  const raw = Number(saveData.tech[nodeId]);
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(node.maxRank, Math.floor(raw)));
}

export function getSpentTechStars() {
  let total = 0;
  for (const node of TECH_NODES) {
    const rank = getTechNodeRank(node.id);
    for (let i = 0; i < rank; i++) {
      total += node.costs[i] || 0;
    }
  }
  return total;
}

export function getAvailableTechStars() {
  return Math.max(0, getTotalStars() - getSpentTechStars());
}

export function getNextTechCost(nodeId) {
  const node = TECH_NODE_MAP[nodeId];
  if (!node) return null;
  const rank = getTechNodeRank(nodeId);
  if (rank >= node.maxRank) return null;
  return node.costs[rank] ?? null;
}

export function isTechSuppressed() {
  return Boolean(saveData.techDisabled || state.dailyChallengeKey);
}

export function getActiveTechEffects() {
  if (isTechSuppressed()) {
    return {
      startGoldBonus: 0,
      coreShield: 0,
      orbitalDmgMult: 1,
      orbitalCdReduce: 0,
      overdriveDurBonus: 0,
      overdriveCdReduce: 0,
      crystalGoldMult: 1,
      crystalDmgMult: 1,
      boostExtraDmg: 0,
      sellRatioBonus: 0
    };
  }

  const supplyRank = getTechNodeRank("supply_drop");
  const aegisRank = getTechNodeRank("aegis_core");
  const orbitalRank = getTechNodeRank("orbital_calibration");
  const overdriveRank = getTechNodeRank("overdrive_capacitor");
  const crystalRank = getTechNodeRank("crystal_refinery");
  const engRank = getTechNodeRank("tactical_engineering");

  const orbitalVal = orbitalRank > 0 ? TECH_NODE_MAP.orbital_calibration.values[orbitalRank - 1] : null;
  const overdriveVal = overdriveRank > 0 ? TECH_NODE_MAP.overdrive_capacitor.values[overdriveRank - 1] : null;
  const crystalVal = crystalRank > 0 ? TECH_NODE_MAP.crystal_refinery.values[crystalRank - 1] : null;
  const engVal = engRank > 0 ? TECH_NODE_MAP.tactical_engineering.values[engRank - 1] : null;

  return {
    startGoldBonus: supplyRank > 0 ? TECH_NODE_MAP.supply_drop.values[supplyRank - 1] : 0,
    coreShield: aegisRank > 0 ? TECH_NODE_MAP.aegis_core.values[aegisRank - 1] : 0,
    orbitalDmgMult: orbitalVal ? orbitalVal.dmgMult : 1,
    orbitalCdReduce: orbitalVal ? orbitalVal.cdReduce : 0,
    overdriveDurBonus: overdriveVal ? overdriveVal.durBonus : 0,
    overdriveCdReduce: overdriveVal ? overdriveVal.cdReduce : 0,
    crystalGoldMult: crystalVal ? crystalVal.goldMult : 1,
    crystalDmgMult: crystalVal ? crystalVal.dmgMult : 1,
    boostExtraDmg: engVal ? engVal.boostExtraDmg : 0,
    sellRatioBonus: engVal ? engVal.sellBonus : 0
  };
}

export function upgradeTechNode(nodeId) {
  ensureSaveCollections();
  const node = TECH_NODE_MAP[nodeId];
  if (!node) {
    return { ok: false, error: "未知科技节点" };
  }
  const rank = getTechNodeRank(nodeId);
  if (rank >= node.maxRank) {
    return { ok: false, error: "该科技节点已满级" };
  }
  const cost = node.costs[rank];
  const available = getAvailableTechStars();
  if (available < cost) {
    return { ok: false, error: "可用战术星章不足" };
  }
  saveData.tech[nodeId] = rank + 1;
  persistSave();
  sound.play("tech");
  uiHooks.onUiUpdate();
  uiHooks.onCodexRefresh();
  return {
    ok: true,
    rank: rank + 1,
    spentCost: cost,
    availableStars: getAvailableTechStars()
  };
}

export function resetTechTree() {
  ensureSaveCollections();
  for (const node of TECH_NODES) {
    saveData.tech[node.id] = 0;
  }
  persistSave();
  sound.play("tech");
  uiHooks.onUiUpdate();
  uiHooks.onCodexRefresh();
  return true;
}

export function setTechDisabled(flag) {
  ensureSaveCollections();
  saveData.techDisabled = Boolean(flag);
  persistSave();
  uiHooks.onUiUpdate();
  uiHooks.onCodexRefresh();
  return saveData.techDisabled;
}
