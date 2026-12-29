import { ENEMY_DEFS } from "../data/enemies.js";
import { TOWER_DEFS } from "../data/towers.js";
import { distSq } from "../core/math.js";
import { state } from "../core/state.js";
import { addShake, addFloatText, addParticles } from "../core/effects.js";
import { uiHooks } from "../core/hooks.js";
import { sound } from "../audio/SoundEngine.js";
import { saveData, persistSave, recordBestScore, clearCheckpoint } from "../storage/saveManager.js";
import { waveHpMultiplier } from "./waveSystem.js";
import { triggerFirstEnemyRadio, triggerCoreLowRadio } from "./storySystem.js";
import { evaluateMedals } from "./medalSystem.js";
import { getCombinedMutatorEffects } from "./mutatorSystem.js";

export function spawnEnemy(typeId, pathIndex = 0, waveOverride = null, posOverride = null) {
  const def = ENEMY_DEFS[typeId];
  if (!def) return null;
  const pIdx = pathIndex % state.pathsPx.length;
  const pts = state.pathsPx[pIdx];
  const w = waveOverride !== null ? waveOverride : Math.max(1, state.wave);
  const mult = waveHpMultiplier(w);
  const mut = getCombinedMutatorEffects();
  const maxHp = posOverride && posOverride.maxHp ? posOverride.maxHp : Math.round(def.hp * mult * mut.hpMult);
  const baseShield = def.shield ? Math.round(def.shield * mult) : 0;
  const maxShield = posOverride && posOverride.maxShield !== undefined
    ? posOverride.maxShield
    : (baseShield + Math.round(maxHp * mut.extraShieldRatio));
  const enemy = {
    id: state.nextId++,
    type: typeId,
    pathIndex: pIdx,
    segIndex: posOverride ? posOverride.segIndex : 0,
    x: posOverride ? posOverride.x : pts[0].x,
    y: posOverride ? posOverride.y : pts[0].y,
    angle: 0,
    hp: maxHp,
    maxHp,
    shield: maxShield,
    maxShield,
    shieldRegenDelay: 0,
    speed: (posOverride && posOverride.speed ? posOverride.speed : def.speed) * mut.speedMult,
    armor: def.armor + mut.extraArmor,
    reward: posOverride && posOverride.reward !== undefined
      ? posOverride.reward
      : Math.max(1, Math.round(def.reward * mut.killGoldMult)),
    coreDmg: def.coreDmg,
    radius: def.radius,
    color: def.color,
    progress: posOverride ? posOverride.progress : 0,
    slowPct: 0,
    slowTimer: 0,
    brittleTimer: 0,
    brittlePct: 0,
    shredAmount: 0,
    shredTimer: 0,
    stunTimer: 0,
    healTimer: typeId === "mender" ? 1.8 : 0,
    phaseCooldown: typeId === "phantom" ? 2.2 : 0,
    phaseTimer: 0,
    exposeTimer: 0,
    auraTimer: typeId === "harbinger" ? 2.2 : 0,
    markTimer: 0,
    markPct: 0,
    overlordTimer: typeId === "overlord" ? 3.8 : 0,
    hitFlash: 0,
    dead: false
  };
  state.enemies.push(enemy);
  if (!saveData.seenEnemies[typeId]) {
    saveData.seenEnemies[typeId] = true;
    if (state.newlyUnlocked) state.newlyUnlocked.add(typeId);
    persistSave();
    evaluateMedals();
    sound.play("discover");
    uiHooks.onToast(`图鉴已收录新敌军：${def.name}`);
    triggerFirstEnemyRadio(typeId);
    uiHooks.onUiUpdate();
    uiHooks.onCodexRefresh();
  }
  return enemy;
}

export function damageEnemy(enemy, rawDmg, armorIgnore = 0, sourceTower = null) {
  if (enemy.dead) return 0;
  const srcType = sourceTower ? sourceTower.type : null;
  const specDef = (sourceTower && sourceTower.spec && TOWER_DEFS[srcType] && TOWER_DEFS[srcType].specs)
    ? TOWER_DEFS[srcType].specs[sourceTower.spec]
    : null;
  let dmg = rawDmg;
  if (enemy.phaseTimer > 0 && armorIgnore < 1 && srcType !== "prism") {
    dmg *= 0.45;
  }
  if (specDef) {
    if (specDef.execBonus && enemy.maxHp > 0 && enemy.hp / enemy.maxHp <= 0.4) {
      dmg *= (1 + specDef.execBonus);
    }
    if (specDef.giantSlayer && (enemy.type === "titan" || enemy.type === "overlord" || enemy.type === "harbinger" || enemy.maxShield > 0)) {
      dmg *= (1 + specDef.giantSlayer);
    }
  }
  if (enemy.markTimer > 0 && enemy.markPct > 0) {
    dmg *= (1 + enemy.markPct);
  }
  let shieldDealt = 0;
  if (enemy.shield > 0) {
    enemy.shieldRegenDelay = 3.0;
    const shieldMult = (specDef && specDef.shieldMult)
      ? specDef.shieldMult
      : ((srcType === "tesla" || srcType === "railgun" || armorIgnore >= 1) ? 2.2 : 1.0);
    const shieldHit = dmg * shieldMult;
    const absorbed = Math.min(enemy.shield, shieldHit);
    enemy.shield -= absorbed;
    shieldDealt = absorbed;
    dmg = Math.max(0, dmg - absorbed / shieldMult);
    enemy.hitFlash = 0.08;
    if (dmg <= 0) {
      if (shieldDealt > 0) {
        if (sourceTower) sourceTower.totalDmg = (sourceTower.totalDmg || 0) + shieldDealt;
        if (!state.runStats) state.runStats = { peakTowers: 0, orbitalUsed: false, totalDmg: 0, orbitalDmg: 0, soldMvp: null, soldTowers: [] };
        state.runStats.totalDmg = (state.runStats.totalDmg || 0) + shieldDealt;
        if (!sourceTower) state.runStats.orbitalDmg = (state.runStats.orbitalDmg || 0) + shieldDealt;
      }
      return absorbed;
    }
  }
  const effArmor = Math.max(0, enemy.armor - (enemy.shredTimer > 0 ? enemy.shredAmount : 0)) * (1 - armorIgnore);
  let hpDmg = armorIgnore >= 1 ? dmg : Math.max(dmg * 0.2, dmg - effArmor);
  if (enemy.slowTimer > 0 && enemy.brittleTimer > 0) {
    hpDmg *= (1 + (enemy.brittlePct || 0.15));
  }
  const effectiveHpDmg = Math.min(Math.max(0, enemy.hp), hpDmg);
  const totalDealt = shieldDealt + effectiveHpDmg;
  if (totalDealt > 0) {
    if (sourceTower) sourceTower.totalDmg = (sourceTower.totalDmg || 0) + totalDealt;
    if (!state.runStats) state.runStats = { peakTowers: 0, orbitalUsed: false, totalDmg: 0, orbitalDmg: 0, soldMvp: null, soldTowers: [] };
    state.runStats.totalDmg = (state.runStats.totalDmg || 0) + totalDealt;
    if (!sourceTower) state.runStats.orbitalDmg = (state.runStats.orbitalDmg || 0) + totalDealt;
  }
  enemy.hp -= hpDmg;
  enemy.hitFlash = 0.08;
  if (enemy.hp <= 0) {
    enemy.dead = true;
    if (state.selectedEnemyId === enemy.id) state.selectedEnemyId = null;
    state.gold += enemy.reward;
    state.kills += 1;
    saveData.enemyKills[enemy.type] = (saveData.enemyKills[enemy.type] || 0) + 1;
    persistSave();
    evaluateMedals();
    const baseMult = enemy.type === "overlord" ? 14 : enemy.type === "titan" ? 10 : enemy.type === "harbinger" ? 6 : 4;
    state.score += Math.round(enemy.reward * baseMult * getCombinedMutatorEffects().scoreMult);
    if (sourceTower) sourceTower.kills += 1;
    sound.play("kill");
    addParticles(
      enemy.x,
      enemy.y,
      enemy.color,
      enemy.type === "overlord" ? 32 : enemy.type === "titan" ? 26 : 9,
      enemy.type === "overlord" ? 180 : enemy.type === "titan" ? 160 : 95,
      enemy.type === "overlord" ? 5 : enemy.type === "titan" ? 4.5 : 3
    );
    addFloatText(enemy.x, enemy.y - enemy.radius, `+${enemy.reward}g`, "#facc15");
    if (enemy.type === "splitter") {
      const sp1 = spawnEnemy("scout", enemy.pathIndex, Math.max(1, state.wave), { segIndex: enemy.segIndex, x: enemy.x, y: enemy.y, progress: enemy.progress, speed: 98, reward: 5 });
      const sp2 = spawnEnemy("scout", enemy.pathIndex, Math.max(1, state.wave), { segIndex: enemy.segIndex, x: enemy.x, y: enemy.y, progress: enemy.progress, speed: 114, reward: 5 });
      if (sp1) addParticles(sp1.x, sp1.y, "#facc15", 6, 80, 2.5);
      if (sp2) addFloatText(enemy.x, enemy.y - enemy.radius - 14, "裂殖×2", "#fde047");
    }
  }
  return hpDmg;
}

export function stepEnemies(dt) {
  const weatherSpeedBoost = state.weatherActive
    ? (state.weatherType === "ionstorm" ? 1.10 : state.weatherType === "voidstorm" ? 1.08 : 1.0)
    : 1.0;
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.dead) {
      if (state.selectedEnemyId === e.id) state.selectedEnemyId = null;
      state.enemies.splice(i, 1);
      continue;
    }
    if (e.hitFlash > 0) e.hitFlash -= dt;
    if (e.slowTimer > 0) { e.slowTimer -= dt; if (e.slowTimer <= 0) e.slowPct = 0; }
    if (e.brittleTimer > 0) { e.brittleTimer -= dt; if (e.brittleTimer <= 0) e.brittlePct = 0; }
    if (e.shredTimer > 0) { e.shredTimer -= dt; if (e.shredTimer <= 0) e.shredAmount = 0; }
    if (e.stunTimer > 0) e.stunTimer -= dt;
    if (e.exposeTimer > 0) e.exposeTimer = Math.max(0, e.exposeTimer - dt);
    if (e.phaseTimer > 0) e.phaseTimer = Math.max(0, e.phaseTimer - dt);
    if (e.markTimer > 0) { e.markTimer -= dt; if (e.markTimer <= 0) e.markPct = 0; }

    if (state.weatherActive && state.weatherType === "voidstorm" && e.hp < e.maxHp) {
      e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.025 * dt);
    }

    // Phantom Phase Cloak
    if (e.type === "phantom" && e.phaseTimer <= 0 && e.exposeTimer <= 0) {
      e.phaseCooldown -= dt;
      if (e.phaseCooldown <= 0) {
        e.phaseTimer = 1.6;
        e.phaseCooldown = 3.6;
        addParticles(e.x, e.y, "#c084fc", 6, 70, 2.2);
      }
    }

    // Harbinger Shield & Cleanse Aura
    if (e.type === "harbinger") {
      e.auraTimer -= dt;
      if (e.auraTimer <= 0) {
        e.auraTimer = 2.6;
        state.pulses.push({ x: e.x, y: e.y, radius: 12, maxRadius: 100, color: "#ec4899", life: 0.42, maxLife: 0.42 });
        const aSq = 100 * 100;
        for (const ally of state.enemies) {
          if (ally.dead) continue;
          if (distSq(e.x, e.y, ally.x, ally.y) <= aSq) {
            const boost = Math.round(ally.maxHp * 0.14);
            const cap = Math.max(ally.maxShield, Math.round(ally.maxHp * 0.28));
            ally.shield = Math.min(cap, ally.shield + boost);
            ally.maxShield = Math.max(ally.maxShield, ally.shield);
            if (ally.slowTimer > 0) ally.slowTimer = Math.max(0, ally.slowTimer - 0.8);
            if (ally.shredTimer > 0) ally.shredTimer = Math.max(0, ally.shredTimer - 0.8);
          }
        }
      }
    }

    // Abyssal Overlord Shield Pulse & Rift Minion Summon
    if (e.type === "overlord") {
      e.overlordTimer -= dt;
      if (e.overlordTimer <= 0) {
        e.overlordTimer = 4.2;
        state.pulses.push({ x: e.x, y: e.y, radius: 16, maxRadius: 115, color: "#ec4899", life: 0.48, maxLife: 0.48 });
        const oSq = 115 * 115;
        for (const ally of state.enemies) {
          if (ally.dead) continue;
          if (distSq(e.x, e.y, ally.x, ally.y) <= oSq) {
            const boost = Math.round(ally.maxHp * 0.12);
            const cap = Math.max(ally.maxShield, Math.round(ally.maxHp * 0.35));
            ally.shield = Math.min(cap, ally.shield + boost);
            ally.maxShield = Math.max(ally.maxShield, ally.shield);
          }
        }
        if (state.enemies.length < 45) {
          spawnEnemy("phantom", e.pathIndex, Math.max(1, state.wave), {
            segIndex: e.segIndex,
            x: e.x,
            y: e.y,
            progress: e.progress,
            reward: 4,
            maxHp: Math.max(40, Math.round(e.maxHp * 0.08)),
            maxShield: 0
          });
          addFloatText(e.x, e.y - e.radius - 12, "奇点召唤", "#f472b6");
        }
      }
    }

    // Shielder Regen
    if (e.maxShield > 0 && e.shield < e.maxShield) {
      if (e.shieldRegenDelay > 0) e.shieldRegenDelay -= dt;
      else e.shield = Math.min(e.maxShield, e.shield + 22 * dt);
    }

    // Mender Heal Pulse
    if (e.type === "mender") {
      e.healTimer -= dt;
      if (e.healTimer <= 0) {
        e.healTimer = 2.2;
        state.pulses.push({ x: e.x, y: e.y, radius: 10, maxRadius: 90, color: "#22c55e", life: 0.42, maxLife: 0.42 });
        const hSq = 90 * 90;
        for (const ally of state.enemies) {
          if (ally.dead || ally.hp >= ally.maxHp) continue;
          if (distSq(e.x, e.y, ally.x, ally.y) <= hSq) {
            ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.12));
          }
        }
      }
    }

    if (e.stunTimer <= 0) {
      const pts = state.pathsPx[e.pathIndex];
      const phaseBoost = e.phaseTimer > 0 ? (e.slowTimer > 0 ? 1.10 : 1.20) : 1.0;
      const effSlow = e.type === "overlord" ? Math.min(e.slowPct, 0.35) : e.slowPct;
      let remain = e.speed * weatherSpeedBoost * phaseBoost * (1 - effSlow) * dt;
      while (remain > 0 && e.segIndex < pts.length - 1) {
        const targetPt = pts[e.segIndex + 1];
        if (targetPt.teleport) {
          const dx = targetPt.x - e.x;
          const dy = targetPt.y - e.y;
          if (Math.hypot(dx, dy) > 1 && e.segIndex < pts.length - 1) {
            addParticles(e.x, e.y, "#06b6d4", 10, 95, 2.8);
            e.x = targetPt.x;
            e.y = targetPt.y;
            e.segIndex += 1;
            if (e.segIndex < pts.length - 1) {
              const nextPt = pts[e.segIndex + 1];
              e.angle = Math.atan2(nextPt.y - e.y, nextPt.x - e.x);
            }
            e.progress += 60;
            sound.play("teleport");
            addParticles(e.x, e.y, "#f59e0b", 10, 95, 2.8);
            continue;
          }
        }
        const dx = targetPt.x - e.x;
        const dy = targetPt.y - e.y;
        const d = Math.hypot(dx, dy);
        if (d <= remain) {
          e.x = targetPt.x;
          e.y = targetPt.y;
          e.segIndex += 1;
          e.progress += d;
          remain -= d;
        } else {
          e.x += (dx / d) * remain;
          e.y += (dy / d) * remain;
          e.angle = Math.atan2(dy, dx);
          e.progress += remain;
          remain = 0;
        }
      }
      if (e.segIndex >= pts.length - 1) {
        if (state.selectedEnemyId === e.id) state.selectedEnemyId = null;
        const absorbed = Math.min(state.coreShield || 0, e.coreDmg);
        state.coreShield = Math.max(0, (state.coreShield || 0) - absorbed);
        const hpLoss = e.coreDmg - absorbed;
        if (hpLoss > 0) {
          state.coreHp = Math.max(0, state.coreHp - hpLoss);
          sound.play("core");
          addShake(0.24, 5.5);
          addParticles(e.x, e.y, "#ef4444", 14, 120, 3.5);
          addFloatText(e.x, e.y - 16, `-${hpLoss} 核心`, "#ef4444");
        } else if (absorbed > 0 && hpLoss === 0) {
          sound.play("shieldHit");
          addShake(0.14, 3.0);
          addParticles(e.x, e.y, "#22d3ee", 12, 105, 3.0);
          addFloatText(e.x, e.y - 16, `护盾 -${absorbed}`, "#22d3ee");
        }
        state.enemies.splice(i, 1);
        if (state.coreHp > 0 && state.coreHp <= Math.ceil((state.maxCoreHp || 20) * 0.4)) {
          triggerCoreLowRadio();
        }
        if (state.coreHp <= 0) {
          state.gameOver = true;
          recordBestScore(state.mapId, state.score);
          clearCheckpoint();
          uiHooks.onEndOverlay(false);
          uiHooks.onUiUpdate();
          return true;
        }
      }
    }
  }
  return false;
}
