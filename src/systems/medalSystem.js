import { STAGES } from "../data/stages.js";
import { ENEMY_DEFS } from "../data/enemies.js";
import { MEDAL_DEFS } from "../data/medals.js";
import { state } from "../core/state.js";
import { uiHooks } from "../core/hooks.js";
import { sound } from "../audio/SoundEngine.js";
import {
  saveData,
  ensureSaveCollections,
  persistSave,
  getTotalStars,
  getTotalKills,
  getUnlockedCount,
  getMaxEndlessWave
} from "../storage/saveManager.js";

function isMedalEarned(medalId, campaignVictory) {
  switch (medalId) {
    case "medal_first_clear":
      return STAGES.some((s) => (saveData.stars[s.id] || 0) >= 1);
    case "medal_flawless":
      return STAGES.some((s) => (saveData.stars[s.id] || 0) >= 3);
    case "medal_campaign_clear":
      return STAGES.slice(0, 8).every((s) => (saveData.stars[s.id] || 0) >= 1);
    case "medal_all_stars":
      return getTotalStars() >= 24;
    case "medal_crystal_baron":
      return campaignVictory && state.crystals.length === 0;
    case "medal_spec_squad":
      return Array.isArray(state.towers) && state.towers.filter((t) => !!t.spec).length >= 4;
    case "medal_minimalist": {
      const peak = state.runStats ? state.runStats.peakTowers : state.towers.length;
      return campaignVictory && peak <= 6;
    }
    case "medal_silent_sky":
      return campaignVictory && state.stageIndex >= 3 && !(state.runStats && state.runStats.orbitalUsed);
    case "medal_codex_hunter":
      return getUnlockedCount() >= Object.keys(ENEMY_DEFS).length;
    case "medal_slayer_500":
      return getTotalKills() >= 500 && (saveData.enemyKills.titan || 0) >= 10;
    case "medal_endless_20":
      return getMaxEndlessWave() >= 20;
    case "medal_endless_30":
      return getMaxEndlessWave() >= 30;
    case "medal_rift_conqueror":
      return STAGES.slice(0, 12).every((s) => (saveData.stars[s.id] || 0) >= 1);
    case "medal_supreme_marshal":
      return getTotalStars() >= 36;
    case "medal_abyss_breaker":
      return STAGES.every((s) => (saveData.stars[s.id] || 0) >= 1);
    case "medal_eternal_marshal":
      return getTotalStars() >= STAGES.length * 3;
    case "medal_contract_victor":
      return (saveData.contractClears || 0) >= 1 || (campaignVictory && Array.isArray(state.activeMutators) && state.activeMutators.length >= 2);
    case "medal_daily_vanguard":
      return (saveData.dailyClears || 0) >= 1 || (campaignVictory && Boolean(state.dailyChallengeKey));
    default:
      return false;
  }
}

export function evaluateMedals({ silent = false, campaignVictory = false } = {}) {
  ensureSaveCollections();
  const unlockedNow = [];
  for (const medal of MEDAL_DEFS) {
    if (saveData.medals[medal.id]) continue;
    if (isMedalEarned(medal.id, campaignVictory)) {
      saveData.medals[medal.id] = true;
      unlockedNow.push(medal);
      if (!silent && state.newlyUnlockedMedals) {
        state.newlyUnlockedMedals.add(medal.id);
      }
    }
  }
  if (unlockedNow.length > 0) {
    persistSave();
    if (!silent) {
      sound.play("medal");
      uiHooks.onToast(
        unlockedNow.length > 1
          ? `荣获 ${unlockedNow.length} 枚战术勋章：【${unlockedNow[0].name}】等`
          : `荣获战术勋章：【${unlockedNow[0].name}】`
      );
      uiHooks.onCodexRefresh();
      uiHooks.onUiUpdate();
    }
  }
  return unlockedNow;
}
