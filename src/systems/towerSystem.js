import { COLS, ROWS, TILE, SELL_RATIO, TARGET_MODES } from "../config/constants.js";
import { TOWER_DEFS } from "../data/towers.js";
import { distSq } from "../core/math.js";
import { state } from "../core/state.js";
import { addShake, addFloatText, addParticles } from "../core/effects.js";
import { uiHooks } from "../core/hooks.js";
import { sound } from "../audio/SoundEngine.js";
import { damageEnemy } from "./enemySystem.js";
import { damageCrystal } from "./crystalSystem.js";
import { evaluateMedals } from "./medalSystem.js";
import { saveCheckpointIfEligible } from "../storage/checkpoint.js";
import { getActiveTechEffects } from "./techSystem.js";

export function canPlaceTower(gx, gy) {
  if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) return false;
  const cell = state.grid[gy][gx];
  if (cell !== 0 && cell !== 3) return false;
  return !state.towers.some((t) => t.gx === gx && t.gy === gy);
}

export function placeTower(typeId, gx, gy) {
  const def = TOWER_DEFS[typeId];
  if (!def || !canPlaceTower(gx, gy)) return null;
  if (state.gold < def.cost) {
    uiHooks.onToast("金币不足");
    return null;
  }
  state.gold -= def.cost;
  const boosted = state.grid[gy][gx] === 3;
  const tower = {
    id: state.nextId++,
    type: typeId,
    gx, gy,
    x: gx * TILE + TILE / 2,
    y: gy * TILE + TILE / 2,
    level: 1,
    spec: null,
    pulseCount: 0,
    focusTargetId: null,
    focusStacks: 0,
    invested: def.cost,
    boosted,
    targetMode: "first",
    angle: 0,
    cooldown: 0,
    recoil: 0,
    kills: 0,
    totalDmg: 0
  };
  state.towers.push(tower);
  if (!state.runStats) state.runStats = { peakTowers: 0, orbitalUsed: false, totalDmg: 0, orbitalDmg: 0, soldMvp: null, soldTowers: [] };
  state.runStats.peakTowers = Math.max(state.runStats.peakTowers || 0, state.towers.length);
  state.selectedTowerId = tower.id;
  sound.play("build");
  addParticles(tower.x, tower.y, boosted ? "#f59e0b" : def.color, 12, 85, 3);
  if (boosted) addFloatText(tower.x, tower.y - 18, "增幅强化!", "#fbbf24");
  saveCheckpointIfEligible();
  uiHooks.onUiUpdate();
  return tower;
}

export function getBeaconAuraForTower(tower) {
  let dmgBonus = 0;
  let rateBonus = 0;
  let rangeBonus = 0;
  let freezeImmune = false;
  const bDef = TOWER_DEFS.beacon;
  if (!bDef || !Array.isArray(state.towers)) {
    return { active: false, dmgBonus, rateBonus, rangeBonus, freezeImmune };
  }
  for (const b of state.towers) {
    if (b.type !== "beacon" || b.id === tower.id) continue;
    const lvlIdx = Math.max(0, Math.min(bDef.levels.length - 1, b.level - 1));
    const specDef = b.level >= 3 && b.spec && bDef.specs ? bDef.specs[b.spec] : null;
    const base = specDef ? { ...bDef.levels[lvlIdx], ...specDef } : bDef.levels[lvlIdx];
    let auraRange = base.auraRange || 0;
    if (b.boosted && auraRange) auraRange = Math.round(auraRange * 1.15);
    if (state.overdriveTimer > 0 && auraRange) auraRange = Math.round(auraRange * 1.10);
    if (auraRange > 0 && distSq(tower.x, tower.y, b.x, b.y) <= auraRange * auraRange) {
      dmgBonus = Math.max(dmgBonus, base.auraDmg || 0);
      rateBonus = Math.max(rateBonus, base.auraRate || 0);
      rangeBonus = Math.max(rangeBonus, base.auraRangeBonus || 0);
      if (base.auraFreezeImmune) freezeImmune = true;
    }
  }
  return {
    active: dmgBonus > 0 || rateBonus > 0,
    dmgBonus,
    rateBonus,
    rangeBonus,
    freezeImmune
  };
}

export function getTowerStats(tower, levelOverride = tower.level, specOverride = tower.spec) {
  const def = TOWER_DEFS[tower.type];
  const levels = def.levels;
  const lvlIdx = Math.max(0, Math.min(levels.length - 1, levelOverride - 1));
  const specDef = levelOverride >= 3 && specOverride && def.specs ? def.specs[specOverride] : null;
  const base = specDef ? { ...levels[lvlIdx], ...specDef } : levels[lvlIdx];
  const tech = getActiveTechEffects();
  let dmg = base.dmg;
  let range = base.range;
  let rate = base.rate;
  let auraRange = base.auraRange || 0;
  if (tower.boosted) {
    dmg = Math.round(dmg * (1.25 + (tech.boostExtraDmg || 0)));
    range = Math.round(range * 1.15);
    if (auraRange) auraRange = Math.round(auraRange * 1.15);
  }
  const aura = getBeaconAuraForTower(tower);
  if (aura.active) {
    dmg = Math.round(dmg * (1 + aura.dmgBonus));
    if (aura.rangeBonus > 0) range = Math.round(range * (1 + aura.rangeBonus));
    rate = +(rate * (1 - aura.rateBonus)).toFixed(3);
  }
  if (state.weatherActive) {
    if (state.weatherType === "blizzard") {
      if (tower.type === "cryo") {
        dmg = Math.round(dmg * 1.30);
        range = Math.round(range * 1.25);
        rate = +(rate * 0.82).toFixed(3);
      } else if (state.overdriveTimer <= 0 && !aura.freezeImmune && !(tower.type === "beacon" && specOverride === "a")) {
        rate = +(rate * 1.15).toFixed(3);
      }
    } else if (state.weatherType === "ionstorm") {
      if (tower.type === "tesla" || tower.type === "railgun") {
        rate = +(rate * 0.76).toFixed(3);
      }
    } else if (state.weatherType === "voidstorm") {
      if (tower.type === "prism" || tower.type === "railgun") {
        dmg = Math.round(dmg * 1.25);
        rate = +(rate * 0.80).toFixed(3);
      }
    }
  }
  if (state.overdriveTimer > 0) {
    range = Math.round(range * 1.10);
    if (auraRange) auraRange = Math.round(auraRange * 1.10);
    rate = +(rate * 0.74).toFixed(3);
  }
  return { ...base, dmg, range, rate, auraRange, auraBuffed: aura.active };
}

export function getTowerNextLevelStats(tower) {
  if (!tower || tower.level >= 3) return null;
  return getTowerStats(tower, tower.level + 1);
}

export function getTowerSpecPreviewStats(tower, branchKey) {
  if (!tower || tower.level < 3 || tower.spec) return null;
  const def = TOWER_DEFS[tower.type];
  if (!def || !def.specs || !def.specs[branchKey]) return null;
  return getTowerStats(tower, 3, branchKey);
}

export function specializeTower(towerId, branchKey) {
  const tower = state.towers.find((t) => t.id === towerId);
  if (!tower || tower.level < 3 || tower.spec) return false;
  const def = TOWER_DEFS[tower.type];
  const spec = def && def.specs ? def.specs[branchKey] : null;
  if (!spec) return false;
  if (state.gold < spec.cost) {
    uiHooks.onToast("金币不足，无法进阶专精");
    return false;
  }
  state.gold -= spec.cost;
  tower.invested += spec.cost;
  tower.spec = branchKey;
  state.specPreview = null;
  sound.play("specialize");
  addParticles(tower.x, tower.y, branchKey === "a" ? "#fbbf24" : "#38bdf8", 22, 135, 3.8);
  addFloatText(tower.x, tower.y - 22, spec.name, branchKey === "a" ? "#fbbf24" : "#38bdf8");
  evaluateMedals();
  saveCheckpointIfEligible();
  uiHooks.onUiUpdate();
  return true;
}

export function upgradeTower(towerId) {
  const tower = state.towers.find((t) => t.id === towerId);
  if (!tower || tower.level >= 3) return false;
  const cur = TOWER_DEFS[tower.type].levels[tower.level - 1];
  if (state.gold < cur.upgCost) {
    uiHooks.onToast("金币不足，无法升级");
    return false;
  }
  state.gold -= cur.upgCost;
  tower.invested += cur.upgCost;
  tower.level += 1;
  if (tower.level >= 3) state.upgradePreview = false;
  sound.play("upgrade");
  addParticles(tower.x, tower.y, TOWER_DEFS[tower.type].color, 16, 110, 3.5);
  addFloatText(tower.x, tower.y - 20, `Lv.${tower.level}`, "#34d399");
  saveCheckpointIfEligible();
  uiHooks.onUiUpdate();
  return true;
}

export function cycleTargetMode(towerId) {
  const tower = state.towers.find((t) => t.id === towerId);
  if (!tower) return null;
  tower.targetMode = TARGET_MODES[(TARGET_MODES.indexOf(tower.targetMode) + 1) % TARGET_MODES.length];
  saveCheckpointIfEligible();
  uiHooks.onUiUpdate();
  return tower.targetMode;
}

export function sellTower(towerId) {
  const idx = state.towers.findIndex((t) => t.id === towerId);
  if (idx === -1) return 0;
  const tower = state.towers[idx];
  if (!state.runStats) state.runStats = { peakTowers: 0, orbitalUsed: false, totalDmg: 0, orbitalDmg: 0, soldMvp: null, soldTowers: [] };
  if ((tower.totalDmg || 0) > ((state.runStats.soldMvp && state.runStats.soldMvp.totalDmg) || 0)) {
    state.runStats.soldMvp = {
      type: tower.type,
      level: tower.level,
      spec: tower.spec || null,
      kills: tower.kills || 0,
      totalDmg: tower.totalDmg || 0
    };
  }
  if (!Array.isArray(state.runStats.soldTowers)) state.runStats.soldTowers = [];
  if ((tower.totalDmg || 0) > 0) {
    state.runStats.soldTowers.push({
      id: tower.id,
      type: tower.type,
      level: tower.level,
      spec: tower.spec || null,
      kills: tower.kills || 0,
      totalDmg: tower.totalDmg || 0
    });
    state.runStats.soldTowers.sort((a, b) => (b.totalDmg || 0) - (a.totalDmg || 0));
    if (state.runStats.soldTowers.length > 8) state.runStats.soldTowers.length = 8;
  }
  const tech = getActiveTechEffects();
  const refund = Math.round(tower.invested * Math.min(0.95, SELL_RATIO + (tech.sellRatioBonus || 0)));
  state.gold += refund;
  state.towers.splice(idx, 1);
  if (state.selectedTowerId === towerId) {
    state.selectedTowerId = null;
    state.upgradePreview = false;
    state.specPreview = null;
  }
  sound.play("sell");
  addParticles(tower.x, tower.y, "#eab308", 10, 75, 2.8);
  addFloatText(tower.x, tower.y - 12, `+${refund}g`, "#facc15");
  saveCheckpointIfEligible();
  uiHooks.onUiUpdate();
  return refund;
}

export function getTowerDamageBreakdown(limit = 5) {
  const entries = [];
  for (const t of state.towers) {
    if ((t.totalDmg || 0) <= 0) continue;
    const def = TOWER_DEFS[t.type];
    const specShort = t.spec && def?.specs?.[t.spec] ? def.specs[t.spec].short : null;
    const title = specShort ? `${def.name}·${specShort}` : `${def ? def.name : t.type} Lv.${t.level}`;
    entries.push({
      key: `tower_${t.id}`,
      type: t.type,
      title,
      color: def ? def.color : "#38bdf8",
      dmg: t.totalDmg || 0,
      kills: t.kills || 0,
      isSold: false,
      isOrbital: false
    });
  }
  const soldList = (state.runStats && Array.isArray(state.runStats.soldTowers)) ? state.runStats.soldTowers : [];
  for (let i = 0; i < soldList.length; i++) {
    const s = soldList[i];
    if ((s.totalDmg || 0) <= 0) continue;
    const def = TOWER_DEFS[s.type];
    const specShort = s.spec && def?.specs?.[s.spec] ? def.specs[s.spec].short : null;
    const title = specShort ? `${def.name}·${specShort}` : `${def ? def.name : s.type} Lv.${s.level}`;
    entries.push({
      key: `sold_${s.id ?? i}`,
      type: s.type,
      title,
      color: def ? def.color : "#94a3b8",
      dmg: s.totalDmg || 0,
      kills: s.kills || 0,
      isSold: true,
      isOrbital: false
    });
  }
  const orbitalDmg = state.runStats ? (state.runStats.orbitalDmg || 0) : 0;
  if (orbitalDmg > 0) {
    entries.push({
      key: "orbital",
      type: "orbital",
      title: "天基轨道轰炸",
      color: "#f97316",
      dmg: orbitalDmg,
      kills: 0,
      isSold: false,
      isOrbital: true
    });
  }
  const sumOfEntries = entries.reduce((sum, e) => sum + e.dmg, 0);
  const effectiveTotal = Math.max(1, Math.round(state.runStats?.totalDmg || 0), sumOfEntries);
  entries.sort((a, b) => b.dmg - a.dmg);
  return entries.slice(0, limit).map((e) => ({
    key: e.key,
    type: e.type,
    title: e.title,
    color: e.color,
    totalDmg: Math.round(e.dmg),
    kills: e.kills,
    sharePct: Math.min(100, Math.round((e.dmg / effectiveTotal) * 100)),
    isSold: e.isSold,
    isOrbital: e.isOrbital
  }));
}

export function getRunTelemetrySummary() {
  const totalDmg = Math.round(state.runStats ? (state.runStats.totalDmg || 0) : 0);
  const orbitalDmg = Math.round(state.runStats ? (state.runStats.orbitalDmg || 0) : 0);
  let best = null;
  for (const t of state.towers) {
    if ((t.totalDmg || 0) > ((best && best.totalDmg) || 0)) {
      best = t;
    }
  }
  const sold = state.runStats && state.runStats.soldMvp;
  if (sold && (sold.totalDmg || 0) > ((best && best.totalDmg) || 0)) {
    best = sold;
  }
  if (best && (best.totalDmg || 0) > 0) {
    const def = TOWER_DEFS[best.type];
    const specShort = best.spec && def.specs && def.specs[best.spec] ? def.specs[best.spec].short : null;
    const title = specShort ? `${def.name}·${specShort}` : `${def.name} Lv.${best.level}`;
    const mvpDmg = Math.round(best.totalDmg);
    const effectiveTotal = Math.max(totalDmg, mvpDmg);
    const sharePct = Math.min(100, Math.round((mvpDmg / Math.max(1, effectiveTotal)) * 100));
    return {
      totalDmg: effectiveTotal,
      orbitalDmg,
      mvp: {
        isOrbital: false,
        type: best.type,
        name: def.name,
        title,
        totalDmg: mvpDmg,
        kills: best.kills || 0,
        sharePct
      }
    };
  }
  if (orbitalDmg > 0) {
    return {
      totalDmg: Math.max(totalDmg, orbitalDmg),
      orbitalDmg,
      mvp: {
        isOrbital: true,
        type: "orbital",
        name: "轨道轰炸",
        title: "天基轨道轰炸",
        totalDmg: orbitalDmg,
        kills: 0,
        sharePct: 100
      }
    };
  }
  return { totalDmg, orbitalDmg, mvp: null };
}

export function pickTarget(tower, range) {
  const rSq = range * range;
  // 1. Marked crystal priority ONLY during active combat
  if (state.waveActive && state.markedCrystalId !== null) {
    const mc = state.crystals.find((c) => c.id === state.markedCrystalId && c.hp > 0);
    if (mc && distSq(tower.x, tower.y, mc.x, mc.y) <= rSq) {
      return { isCrystal: true, crystal: mc, x: mc.x, y: mc.y };
    }
  }
  // 2. Enemy target selection
  let best = null;
  let bestScore = -Infinity;
  for (const e of state.enemies) {
    if (e.dead) continue;
    const dSq = distSq(tower.x, tower.y, e.x, e.y);
    if (dSq > rSq) continue;
    let score = 0;
    switch (tower.targetMode) {
      case "first":  score = e.progress; break;
      case "strong": score = (e.hp + e.shield) * 1000 + e.progress; break;
      case "weak":   score = -(e.hp + e.shield) * 1000 + e.progress; break;
      case "close":  score = -dSq; break;
    }
    if (score > bestScore) { bestScore = score; best = e; }
  }
  if (best) return best;
  // 3. Auto-target closest crystal if idle during active wave (non-cryo, non-beacon)
  if (state.waveActive && tower.type !== "cryo" && tower.type !== "beacon" && state.crystals.length > 0) {
    let bestC = null;
    let bestDSq = rSq;
    for (const c of state.crystals) {
      if (c.hp <= 0) continue;
      const d2 = distSq(tower.x, tower.y, c.x, c.y);
      if (d2 <= bestDSq) { bestDSq = d2; bestC = c; }
    }
    if (bestC) return { isCrystal: true, crystal: bestC, x: bestC.x, y: bestC.y };
  }
  return null;
}

export function fireTower(tower, target, stats) {
  const isCry = !!target.isCrystal;
  const tx = target.x;
  const ty = target.y;
  tower.angle = Math.atan2(ty - tower.y, tx - tower.x);
  tower.recoil = 1.0;

  if (tower.type === "vulcan") {
    sound.play("vulcan");
    const mx = tower.x + Math.cos(tower.angle) * 20;
    const my = tower.y + Math.sin(tower.angle) * 20;
    state.projectiles.push({
      kind: "bullet", x: mx, y: my,
      targetId: isCry ? null : target.id,
      crystalId: isCry ? target.crystal.id : null,
      tx, ty, speed: 560, dmg: stats.dmg, armorIgnore: stats.armorIgnore || 0,
      shred: stats.shred || 0, shredDur: stats.shredDur || 0,
      color: tower.spec === "b" ? "#fb923c" : "#fbbf24", towerId: tower.id
    });
    addParticles(mx, my, "#fde68a", 3, 75, 2);
  } else if (tower.type === "cryo") {
    sound.play("cryo");
    tower.pulseCount = (tower.pulseCount || 0) + 1;
    const doFreeze = !!(stats.freezeEvery && tower.pulseCount % stats.freezeEvery === 0);
    state.pulses.push({ x: tower.x, y: tower.y, radius: 14, maxRadius: stats.range, color: tower.spec === "b" ? "#38bdf8" : "#06b6d4", life: 0.36, maxLife: 0.36 });
    const rSq = stats.range * stats.range;
    const slowCap = stats.titanSlowCap || 0.25;
    for (const e of state.enemies) {
      if (e.dead || distSq(tower.x, tower.y, e.x, e.y) > rSq) continue;
      const capSlow = e.type === "titan" ? Math.min(slowCap, stats.slow) : stats.slow;
      if (capSlow >= e.slowPct || e.slowTimer <= 0.1) e.slowPct = capSlow;
      e.slowTimer = Math.max(e.slowTimer, stats.slowDur);
      if (stats.brittle) {
        e.brittleTimer = Math.max(e.brittleTimer, stats.slowDur);
        e.brittlePct = Math.max(e.brittlePct || 0, stats.brittlePct || 0.15);
      }
      if (doFreeze && e.type !== "titan") {
        const fStun = e.type === "overlord" ? Math.min(0.25, stats.freezeStun || 0.22) : (stats.freezeStun || 0.22);
        e.stunTimer = Math.max(e.stunTimer, fStun);
      }
      damageEnemy(e, stats.dmg, 0.25, tower);
      if (stats.regenBlock && e.maxShield > 0) {
        e.shieldRegenDelay = Math.max(e.shieldRegenDelay, stats.regenBlock);
      }
    }
    if (state.waveActive && state.markedCrystalId !== null) {
      const mc = state.crystals.find((c) => c.id === state.markedCrystalId && c.hp > 0);
      if (mc && distSq(tower.x, tower.y, mc.x, mc.y) <= rSq) damageCrystal(mc, stats.dmg, tower);
    }
  } else if (tower.type === "mortar") {
    sound.play("mortar");
    const mx = tower.x + Math.cos(tower.angle) * 16;
    const my = tower.y + Math.sin(tower.angle) * 16;
    const flight = Math.max(0.32, Math.min(0.75, Math.hypot(tx - mx, ty - my) / 330));
    state.projectiles.push({
      kind: "shell", sx: mx, sy: my, x: mx, y: my, tx, ty,
      t: 0, dur: flight, dmg: stats.dmg, splash: stats.splash,
      armorIgnore: stats.armorIgnore, burn: !!stats.burn,
      burnScale: stats.burnScale || 0.14,
      burnLife: stats.burnLife || 2.5,
      burnArmorIgnore: stats.burnArmorIgnore || 0.65,
      clusterCount: stats.clusterCount || 0,
      clusterDmgRatio: stats.clusterDmgRatio || 0.45,
      clusterRadius: stats.clusterRadius || 48,
      towerId: tower.id
    });
  } else if (tower.type === "tesla") {
    sound.play("tesla");
    const chainPts = [{ x: tower.x, y: tower.y - 6 }, { x: tx, y: ty }];
    if (isCry) {
      damageCrystal(target.crystal, stats.dmg, tower);
    } else {
      const hitSet = new Set([target.id]);
      let curDmg = stats.dmg;
      if (stats.stun) {
        const stunDur = target.type === "overlord" ? Math.min(0.25, stats.stun) : target.type === "titan" ? Math.min(0.3, stats.stun) : stats.stun;
        target.stunTimer = Math.max(target.stunTimer, stunDur);
      }
      damageEnemy(target, curDmg, 1.0, tower);
      if (stats.arcSplash) {
        const sRad = stats.arcSplash;
        const sRadSq = sRad * sRad;
        const sDmg = Math.round(stats.dmg * (stats.arcSplashRatio || 0.35));
        state.pulses.push({ x: target.x, y: target.y, radius: 8, maxRadius: sRad, color: "#38bdf8", life: 0.26, maxLife: 0.26 });
        for (const e of state.enemies) {
          if (e.dead || e.id === target.id) continue;
          if (distSq(target.x, target.y, e.x, e.y) <= sRadSq) {
            damageEnemy(e, sDmg, 1.0, tower);
          }
        }
      }
      let last = target;
      const jumpR = stats.jumpRange || 110;
      const jumpSq = jumpR * jumpR;
      const chainDecay = stats.chainDecay || 0.8;
      for (let c = 1; c < stats.chains; c++) {
        curDmg *= chainDecay;
        let nextE = null;
        let bestDSq = jumpSq;
        for (const e of state.enemies) {
          if (e.dead || hitSet.has(e.id)) continue;
          const d2 = distSq(last.x, last.y, e.x, e.y);
          if (d2 <= bestDSq) { bestDSq = d2; nextE = e; }
        }
        if (!nextE) break;
        hitSet.add(nextE.id);
        chainPts.push({ x: nextE.x, y: nextE.y });
        if (stats.stun) {
          const stunDur = nextE.type === "overlord" ? Math.min(0.25, stats.stun) : nextE.type === "titan" ? Math.min(0.3, stats.stun) : stats.stun;
          nextE.stunTimer = Math.max(nextE.stunTimer, stunDur);
        }
        damageEnemy(nextE, curDmg, 1.0, tower);
        last = nextE;
      }
    }
    state.arcs.push({ pts: chainPts, life: 0.22, maxLife: 0.22 });
    addParticles(tx, ty, "#fef08a", 5, 90, 2.2);
  } else if (tower.type === "railgun") {
    sound.play("railgun");
    const ex = tower.x + Math.cos(tower.angle) * stats.range;
    const ey = tower.y + Math.sin(tower.angle) * stats.range;
    state.beams.push({ x1: tower.x, y1: tower.y, x2: ex, y2: ey, width: stats.beamW, life: 0.28, maxLife: 0.28, spec: tower.spec || null });
    const dx = Math.cos(tower.angle);
    const dy = Math.sin(tower.angle);
    for (const e of state.enemies) {
      if (e.dead) continue;
      const rx = e.x - tower.x;
      const ry = e.y - tower.y;
      const proj = rx * dx + ry * dy;
      if (proj < -6 || proj > stats.range) continue;
      if (Math.abs(rx * (-dy) + ry * dx) <= stats.beamW * 0.5 + e.radius) {
        damageEnemy(e, stats.dmg, 1.0, tower);
        addParticles(e.x, e.y, "#6ee7b7", 6, 110, 2.5);
      }
    }
    for (let i = state.crystals.length - 1; i >= 0; i--) {
      const c = state.crystals[i];
      if (!state.waveActive) break;
      const rx = c.x - tower.x;
      const ry = c.y - tower.y;
      const proj = rx * dx + ry * dy;
      if (proj < -6 || proj > stats.range) continue;
      if (Math.abs(rx * (-dy) + ry * dx) <= stats.beamW * 0.5 + 16) {
        damageCrystal(c, stats.dmg, tower);
      }
    }
    addShake(0.08, 2.5);
  } else if (tower.type === "prism") {
    sound.play("prism");
    const tKey = isCry ? `cry_${target.crystal.id}` : `en_${target.id}`;
    if (tower.focusTargetId === tKey) {
      tower.focusStacks = Math.min(12, (tower.focusStacks || 0) + 1);
    } else {
      tower.focusTargetId = tKey;
      tower.focusStacks = 0;
    }
    const rampMult = 1 + Math.min(stats.rampMax || 0.6, tower.focusStacks * (stats.rampStep || 0.15));
    const finalDmg = Math.round(stats.dmg * rampMult);
    state.beams.push({
      x1: tower.x,
      y1: tower.y,
      x2: tx,
      y2: ty,
      width: 6 + Math.min(6, tower.focusStacks * 1.1),
      life: 0.16,
      maxLife: 0.16,
      kind: "prism",
      spec: tower.spec || null
    });
    if (isCry) {
      damageCrystal(target.crystal, finalDmg, tower);
    } else {
      target.phaseTimer = 0;
      target.exposeTimer = Math.max(target.exposeTimer || 0, stats.exposeDur || 3.0);
      damageEnemy(target, finalDmg, stats.armorIgnore ?? 0.75, tower);
      if (stats.refractCount > 0) {
        const refRangeSq = (stats.refractRange || 135) * (stats.refractRange || 135);
        const candidates = state.enemies
          .filter((e) => !e.dead && e.id !== target.id)
          .map((e) => ({ e, d2: distSq(tx, ty, e.x, e.y) }))
          .filter((it) => it.d2 <= refRangeSq)
          .sort((a, b) => a.d2 - b.d2)
          .slice(0, stats.refractCount);
        const refDmg = Math.round(finalDmg * (stats.refractRatio || 0.55));
        for (const { e: sub } of candidates) {
          sub.phaseTimer = 0;
          sub.exposeTimer = Math.max(sub.exposeTimer || 0, stats.exposeDur || 3.0);
          damageEnemy(sub, refDmg, stats.armorIgnore ?? 0.85, tower);
          state.beams.push({
            x1: tx,
            y1: ty,
            x2: sub.x,
            y2: sub.y,
            width: 4.5,
            life: 0.16,
            maxLife: 0.16,
            kind: "prism",
            spec: tower.spec || null
          });
        }
      }
    }
    addParticles(tx, ty, "#e9d5ff", 4, 80, 2.0);
  } else if (tower.type === "beacon") {
    sound.play("beacon");
    const pColor = tower.spec === "a" ? "#fbbf24" : tower.spec === "b" ? "#38bdf8" : "#14b8a6";
    state.pulses.push({ x: tower.x, y: tower.y, radius: 14, maxRadius: stats.range, color: pColor, life: 0.40, maxLife: 0.40 });
    const rSq = stats.range * stats.range;
    for (const e of state.enemies) {
      if (e.dead || distSq(tower.x, tower.y, e.x, e.y) > rSq) continue;
      e.phaseTimer = 0;
      e.exposeTimer = Math.max(e.exposeTimer || 0, stats.exposeDur || 3.0);
      if (stats.shieldStrip && e.shield > 0) {
        const stripped = Math.min(e.shield, stats.shieldStrip);
        e.shield -= stripped;
        e.shieldRegenDelay = 3.0;
        tower.totalDmg = (tower.totalDmg || 0) + stripped;
        if (!state.runStats) state.runStats = { peakTowers: 0, orbitalUsed: false, totalDmg: 0, orbitalDmg: 0, soldMvp: null, soldTowers: [] };
        state.runStats.totalDmg = (state.runStats.totalDmg || 0) + stripped;
      }
      damageEnemy(e, stats.dmg, 1.0, tower);
      e.markTimer = Math.max(e.markTimer || 0, stats.markDur || 3.5);
      e.markPct = Math.max(e.markPct || 0, stats.markPct || 0.15);
      if (stats.pulseSlow) {
        const capS = (e.type === "titan" || e.type === "overlord") ? Math.min(0.20, stats.pulseSlow) : stats.pulseSlow;
        if (capS >= e.slowPct || e.slowTimer <= 0.1) e.slowPct = capS;
        e.slowTimer = Math.max(e.slowTimer, stats.pulseSlowDur || 1.3);
      }
    }
    if (state.waveActive && state.markedCrystalId !== null) {
      const mc = state.crystals.find((c) => c.id === state.markedCrystalId && c.hp > 0);
      if (mc && distSq(tower.x, tower.y, mc.x, mc.y) <= rSq) damageCrystal(mc, stats.dmg, tower);
    }
  }
}

export function stepTowers(dt) {
  for (const t of state.towers) {
    if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 6);
    if (t.cooldown > 0) t.cooldown -= dt;
    if (t.cooldown <= 0) {
      const stats = getTowerStats(t);
      const target = pickTarget(t, stats.range);
      if (target) {
        fireTower(t, target, stats);
        t.cooldown = stats.rate;
      }
    }
  }
}
