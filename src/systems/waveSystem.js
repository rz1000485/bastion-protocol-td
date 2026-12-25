import { ENEMY_DEFS } from "../data/enemies.js";
import { state } from "../core/state.js";
import { uiHooks } from "../core/hooks.js";
import { sound } from "../audio/SoundEngine.js";
import { saveData } from "../storage/saveManager.js";
import { triggerWaveStoryComms } from "./storySystem.js";

export function getStageWaves(stageIndex, totalWaves) {
  const waves = [];
  const hasSplitter = stageIndex >= 1;
  const hasShielder = stageIndex >= 3;
  const hasPhantom = stageIndex >= 8;
  const hasHarbinger = stageIndex >= 9;
  const hasMidBoss = totalWaves >= 12 || stageIndex >= 3;
  const midWave = Math.ceil(totalWaves / 2);

  for (let w = 1; w <= totalWaves; w++) {
    const list = [];
    const diff = 1 + stageIndex * 0.14;
    if (w === 1) {
      list.push({ type: "scout", count: Math.round(7 + stageIndex * 1.2), gap: Math.max(0.48, 0.72 - stageIndex * 0.03) });
      if (stageIndex >= 5) list.push({ type: "walker", count: 3, gap: 0.85 });
    } else if (w === 2) {
      list.push({ type: "scout", count: 8 + stageIndex, gap: 0.56 });
      list.push({ type: "walker", count: 3 + Math.floor(stageIndex * 0.8), gap: 0.88 });
      if (hasPhantom) list.push({ type: "phantom", count: 3 + (stageIndex - 8), gap: 0.78 });
    } else if (w === 3) {
      list.push({ type: "walker", count: 5 + Math.floor(stageIndex * 0.7), gap: 0.76 });
      list.push({ type: hasSplitter ? "splitter" : "sprinter", count: hasSplitter ? 3 + Math.floor(stageIndex / 2) : 6, gap: hasSplitter ? 1.05 : 0.52 });
      if (hasSplitter) list.push({ type: "sprinter", count: 4 + stageIndex, gap: 0.5 });
      if (hasPhantom) list.push({ type: "phantom", count: 4 + (stageIndex - 8), gap: 0.72 });
    } else if (w === totalWaves) {
      const bossCount = stageIndex >= 11 ? 4 : stageIndex >= 6 ? 3 : stageIndex >= 2 ? 2 : 1;
      list.push({ type: "titan", count: bossCount, gap: 2.2 });
      if (hasHarbinger) list.push({ type: "harbinger", count: 3 + (stageIndex - 9), gap: 1.2 });
      list.push({ type: "bastion", count: 5 + stageIndex, gap: 0.88 });
      if (hasShielder) list.push({ type: "shielder", count: 4 + Math.floor(stageIndex * 0.8), gap: 0.9 });
      if (hasSplitter) list.push({ type: "splitter", count: 4 + Math.floor(stageIndex * 0.7), gap: 0.95 });
      if (hasPhantom) list.push({ type: "phantom", count: 7 + (stageIndex - 8), gap: 0.48 });
      list.push({ type: "mender", count: 3 + Math.floor(stageIndex * 0.7), gap: 0.95 });
      list.push({ type: "sprinter", count: 10 + stageIndex, gap: 0.34 });
    } else if (hasMidBoss && w === midWave) {
      list.push({ type: "titan", count: stageIndex >= 10 ? 3 : stageIndex >= 6 ? 2 : 1, gap: 1.8 });
      if (hasHarbinger) list.push({ type: "harbinger", count: 2 + (stageIndex - 9), gap: 1.3 });
      list.push({ type: "bastion", count: 3 + Math.floor(stageIndex * 0.7), gap: 0.95 });
      if (hasShielder) list.push({ type: "shielder", count: 3 + Math.floor(stageIndex * 0.7), gap: 0.95 });
      if (hasSplitter) list.push({ type: "splitter", count: 2 + Math.floor(stageIndex * 0.5), gap: 1.0 });
      if (hasPhantom) list.push({ type: "phantom", count: 5 + (stageIndex - 8), gap: 0.55 });
      list.push({ type: "mender", count: 2 + Math.floor(stageIndex * 0.5), gap: 1.1 });
      list.push({ type: "sprinter", count: 6 + stageIndex, gap: 0.45 });
    } else {
      const p = w / totalWaves;
      if (p > 0.35) list.push({ type: "bastion", count: Math.round((2 + p * 7) * diff * 0.75), gap: Math.max(0.58, 1.25 - p * 0.45) });
      if (hasShielder && w >= 4) list.push({ type: "shielder", count: Math.round((2 + p * 5) * (0.85 + stageIndex * 0.08)), gap: Math.max(0.65, 1.1 - p * 0.3) });
      if (hasHarbinger && p > 0.40) list.push({ type: "harbinger", count: Math.max(1, Math.round(1 + p * 2.5 + (stageIndex - 9) * 0.5)), gap: 1.35 });
      if (hasSplitter && w >= 3 && w % 2 === 1) list.push({ type: "splitter", count: Math.round(2 + p * 5 + stageIndex * 0.4), gap: Math.max(0.7, 1.15 - p * 0.3) });
      if (hasPhantom && w >= 4) list.push({ type: "phantom", count: Math.round(3 + p * 6 + (stageIndex - 8) * 0.8), gap: Math.max(0.45, 0.85 - p * 0.25) });
      list.push({ type: "sprinter", count: Math.round((6 + p * 10) * diff * 0.7), gap: Math.max(0.28, 0.52 - p * 0.16) });
      if (w >= 4) list.push({ type: "mender", count: Math.round(2 + p * 4 + stageIndex * 0.35), gap: Math.max(0.72, 1.25 - p * 0.35) });
      if (p <= 0.35) list.push({ type: "walker", count: Math.round(6 + w * 0.8 + stageIndex), gap: 0.7 });
    }
    waves.push(list);
  }
  return waves;
}

export function getWaveRecipe(waveNum) {
  if (waveNum <= state.totalWaves) {
    const all = getStageWaves(state.stageIndex, state.totalWaves);
    return all[waveNum - 1];
  }
  const extra = waveNum - state.totalWaves;
  const recipe = [];
  if (waveNum % 5 === 0 || extra % 3 === 0) {
    recipe.push({ type: "titan", count: Math.min(5, 1 + Math.floor(extra / 3)), gap: 1.9 });
  }
  if (extra >= 2) {
    recipe.push({ type: "harbinger", count: 2 + Math.floor(extra * 0.6), gap: Math.max(0.75, 1.25 - extra * 0.03) });
  }
  recipe.push({ type: "shielder", count: 6 + Math.floor(extra * 1.1), gap: Math.max(0.45, 0.88 - extra * 0.03) });
  recipe.push({ type: "splitter", count: 5 + Math.floor(extra * 0.9), gap: Math.max(0.5, 0.95 - extra * 0.03) });
  recipe.push({ type: "bastion", count: 8 + Math.floor(extra * 1.2), gap: Math.max(0.42, 0.85 - extra * 0.03) });
  recipe.push({ type: "phantom", count: 5 + extra, gap: Math.max(0.35, 0.72 - extra * 0.02) });
  recipe.push({ type: "mender", count: 5 + Math.floor(extra * 0.8), gap: Math.max(0.48, 0.92 - extra * 0.02) });
  recipe.push({ type: "sprinter", count: 12 + extra * 2, gap: Math.max(0.22, 0.35 - extra * 0.01) });
  return recipe;
}

export function waveHpMultiplier(waveNum) {
  const stageScale = 1 + state.stageIndex * 0.13;
  let mult = stageScale * (1 + (waveNum - 1) * 0.22);
  if (waveNum > state.totalWaves) mult *= Math.pow(1.20, waveNum - state.totalWaves);
  return mult;
}

export function describeWave(waveNum) {
  const recipe = getWaveRecipe(waveNum);
  return `下一波：${recipe.map((g) => `${saveData.seenEnemies[g.type] ? ENEMY_DEFS[g.type].name : "未知敌军"}×${g.count}`).join("、")}`;
}

export function startNextWave(allowEarlyBonus) {
  if (state.gameOver) return false;
  if (state.waveActive && state.spawnQueue.length > 0) return false;
  if (state.waveActive && !allowEarlyBonus) return false;
  if (state.waveActive && state.spawnQueue.length === 0) {
    const bonus = 25;
    state.gold += bonus;
    state.score += bonus * 2;
    uiHooks.onToast(`提前迎战奖励 +${bonus}g`);
  }
  state.wave += 1;
  state.waveActive = true;
  const recipe = getWaveRecipe(state.wave);
  const queue = [];
  let laneIdx = 0;
  for (const group of recipe) {
    for (let i = 0; i < group.count; i++) {
      queue.push({ type: group.type, delay: group.gap, pathIndex: laneIdx % state.pathsPx.length });
      laneIdx++;
    }
  }
  state.spawnQueue = queue;
  state.spawnTimer = 0.1;
  sound.play("wave");
  const hasBoss = recipe.some((g) => g.type === "titan");
  uiHooks.onToast(hasBoss ? `警报：第 ${state.wave} 波出现泰坦领主！` : `第 ${state.wave} 波开始`);
  triggerWaveStoryComms(state.mapId, state.wave);
  uiHooks.onUiUpdate();
  return true;
}
