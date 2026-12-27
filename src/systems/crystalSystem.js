import { state } from "../core/state.js";
import { addFloatText, addParticles } from "../core/effects.js";
import { uiHooks } from "../core/hooks.js";
import { sound } from "../audio/SoundEngine.js";
import { triggerGoldenCrystalRadio } from "./storySystem.js";

export function damageCrystal(crystal, rawDmg, sourceTower = null) {
  if (!crystal || crystal.hp <= 0) return 0;
  const dealt = Math.min(Math.max(0, crystal.hp), rawDmg);
  crystal.hp -= rawDmg;
  if (sourceTower && dealt > 0) {
    sourceTower.totalDmg = (sourceTower.totalDmg || 0) + dealt;
  }
  crystal.hitFlash = 0.08;
  if (crystal.hp <= 0) {
    const idx = state.crystals.findIndex((c) => c.id === crystal.id);
    if (idx !== -1) state.crystals.splice(idx, 1);
    if (state.markedCrystalId === crystal.id) state.markedCrystalId = null;
    state.gold += crystal.reward;
    state.score += crystal.reward * 3;
    if (sourceTower) sourceTower.kills += 1;
    if (crystal.revealsBoost) {
      state.grid[crystal.gy][crystal.gx] = 3;
      state.boostTiles.push([crystal.gx, crystal.gy]);
      uiHooks.onToast(`晶簇碎裂！获得 +${crystal.reward}g 并显露增幅台`);
      triggerGoldenCrystalRadio();
    } else {
      state.grid[crystal.gy][crystal.gx] = 0;
      uiHooks.onToast(`晶簇碎裂！获得 +${crystal.reward}g`);
    }
    sound.play("crystal");
    addParticles(crystal.x, crystal.y, crystal.revealsBoost ? "#f59e0b" : "#34d399", 18, 130, 3.6);
    addFloatText(crystal.x, crystal.y - 16, `+${crystal.reward}g`, "#6ee7b7");
    uiHooks.onUiUpdate();
  }
  return rawDmg;
}

export function toggleCrystalMark(crystal) {
  if (!crystal) return;
  state.markedCrystalId = state.markedCrystalId === crystal.id ? null : crystal.id;
  uiHooks.onToast(state.markedCrystalId === crystal.id ? "已集火能量晶簇（战斗波次中炮塔将优先击破）" : "已取消集火");
  uiHooks.onUiUpdate();
}
