import { LOGICAL_W, LOGICAL_H, MAX_CORE_HP } from "../config/constants.js";
import { state } from "../core/state.js";
import { addFloatText } from "../core/effects.js";
import { uiHooks } from "../core/hooks.js";
import { saveData, persistSave, recordBestScore, recordEndlessWave, clearCheckpoint } from "../storage/saveManager.js";
import { saveCheckpoint } from "../storage/checkpoint.js";
import { stepWeather } from "./weatherSystem.js";
import { spawnEnemy, stepEnemies } from "./enemySystem.js";
import { stepTowers } from "./towerSystem.js";
import { stepOrbitalStrikes, stepBurnZones, stepProjectiles, stepVfx } from "./combatSystem.js";
import { evaluateLoreUnlocks } from "./storySystem.js";
import { evaluateMedals } from "./medalSystem.js";
import { getCombinedMutatorEffects, recordMutatorAndDailyVictory } from "./mutatorSystem.js";

export function stepSimulation(rawDt) {
  if (state.paused || state.gameOver) return;
  const dt = Math.min(rawDt, 0.05) * state.speed;
  state.time += dt;
  if (state.shakeTime > 0) {
    state.shakeTime = Math.max(0, state.shakeTime - rawDt);
    if (state.shakeTime <= 0) {
      state.shakeMag = 0;
      state.shakeMaxTime = 0;
    }
  }
  if (state.overdriveTimer > 0) state.overdriveTimer = Math.max(0, state.overdriveTimer - dt);
  if (state.waveActive && state.orbitalCd > 0) state.orbitalCd = Math.max(0, state.orbitalCd - dt);
  if (state.waveActive && state.overdriveCd > 0) state.overdriveCd = Math.max(0, state.overdriveCd - dt);

  stepWeather(dt);

  for (const c of state.crystals) {
    if (c.hitFlash > 0) c.hitFlash -= dt;
  }

  if (state.spawnQueue.length > 0) {
    state.spawnTimer -= dt;
    while (state.spawnTimer <= 0 && state.spawnQueue.length > 0) {
      const next = state.spawnQueue.shift();
      spawnEnemy(next.type, next.pathIndex);
      state.spawnTimer += next.delay;
    }
  }

  stepOrbitalStrikes(dt);
  stepBurnZones(dt);

  if (stepEnemies(dt)) return;

  stepTowers(dt);
  stepProjectiles(dt);
  stepVfx(dt);

  // Wave Clear
  if (state.waveActive && state.spawnQueue.length === 0 && state.enemies.length === 0) {
    state.waveActive = false;
    state.weatherActive = false;
    const clearBonus = 30 + state.wave * 10;
    state.gold += clearBonus;
    state.score += Math.round(clearBonus * 3 * getCombinedMutatorEffects().scoreMult);
    recordBestScore(state.mapId, state.score);
    if (state.endless && state.wave > state.totalWaves) {
      recordEndlessWave(state.mapId, state.wave);
      evaluateMedals();
    }
    addFloatText(LOGICAL_W / 2, LOGICAL_H / 2 - 40, `波次肃清 +${clearBonus}g`, "#34d399");
    if (state.wave === state.totalWaves && !state.endless && !state.victoryShown) {
      state.victoryShown = true;
      clearCheckpoint();
      const maxHp = state.maxCoreHp || MAX_CORE_HP;
      const earnedStars = state.coreHp >= maxHp ? 3 : state.coreHp >= Math.ceil(maxHp * 0.6) ? 2 : 1;
      const prevStars = saveData.stars[state.mapId] || 0;
      if (earnedStars > prevStars) saveData.stars[state.mapId] = earnedStars;
      persistSave();
      evaluateLoreUnlocks();
      recordMutatorAndDailyVictory(state.score);
      evaluateMedals({ campaignVictory: true });
      uiHooks.onStageVictoryStory(state.mapId, earnedStars, () => {
        uiHooks.onEndOverlay(true, earnedStars);
        uiHooks.onUiUpdate();
      });
    } else {
      saveCheckpoint();
      uiHooks.onToast(`第 ${state.wave} 波肃清，奖励 +${clearBonus}g`);
    }
    uiHooks.onUiUpdate();
  }
}
