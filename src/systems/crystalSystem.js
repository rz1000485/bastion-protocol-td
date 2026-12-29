import { state } from "../core/state.js";
import { addFloatText, addParticles } from "../core/effects.js";
import { uiHooks } from "../core/hooks.js";
import { sound } from "../audio/SoundEngine.js";
import { triggerGoldenCrystalRadio } from "./storySystem.js";
import { getActiveTechEffects } from "./techSystem.js";

export function damageCrystal(crystal, rawDmg, sourceTower = null) {
  if (!crystal || crystal.hp <= 0) return 0;
  const tech = getActiveTechEffects();
  const effDmg = Math.round(rawDmg * (tech.crystalDmgMult || 1));
  const dealt = Math.min(Math.max(0, crystal.hp), effDmg);
  crystal.hp -= effDmg;
  if (dealt > 0) {
    if (sourceTower) sourceTower.totalDmg = (sourceTower.totalDmg || 0) + dealt;
    if (!state.runStats) state.runStats = { peakTowers: 0, orbitalUsed: false, totalDmg: 0, orbitalDmg: 0, soldMvp: null, soldTowers: [] };
    state.runStats.totalDmg = (state.runStats.totalDmg || 0) + dealt;
    if (!sourceTower) state.runStats.orbitalDmg = (state.runStats.orbitalDmg || 0) + dealt;
  }
  crystal.hitFlash = 0.08;
  if (crystal.hp <= 0) {
    const idx = state.crystals.findIndex((c) => c.id === crystal.id);
    if (idx !== -1) state.crystals.splice(idx, 1);
    if (state.markedCrystalId === crystal.id) state.markedCrystalId = null;
    const goldGain = Math.round(crystal.reward * (tech.crystalGoldMult || 1));
    state.gold += goldGain;
    state.score += Math.round(goldGain * 3);
    if (sourceTower) sourceTower.kills += 1;
    if (crystal.revealsBoost) {
      state.grid[crystal.gy][crystal.gx] = 3;
      state.boostTiles.push([crystal.gx, crystal.gy]);
      uiHooks.onToast(`晶簇碎裂！获得 +${goldGain}g 并显露增幅台`);
      triggerGoldenCrystalRadio();
    } else {
      state.grid[crystal.gy][crystal.gx] = 0;
      uiHooks.onToast(`晶簇碎裂！获得 +${goldGain}g`);
    }
    sound.play("crystal");
    addParticles(crystal.x, crystal.y, crystal.revealsBoost ? "#f59e0b" : "#34d399", 18, 130, 3.6);
    addFloatText(crystal.x, crystal.y - 16, `+${goldGain}g`, "#6ee7b7");
    uiHooks.onUiUpdate();
  }
  return effDmg;
}

export function toggleCrystalMark(crystal) {
  if (!crystal) return;
  state.markedCrystalId = state.markedCrystalId === crystal.id ? null : crystal.id;
  uiHooks.onToast(state.markedCrystalId === crystal.id ? "已集火能量晶簇（战斗波次中炮塔将优先击破）" : "已取消集火");
  uiHooks.onUiUpdate();
}
