import {
  LOGICAL_W,
  LOGICAL_H,
  TILE,
  ORBITAL_COOLDOWN,
  ORBITAL_RADIUS,
  ORBITAL_DELAY,
  OVERDRIVE_COOLDOWN,
  OVERDRIVE_DURATION
} from "../config/constants.js";
import { distSq } from "../core/math.js";
import { state } from "../core/state.js";
import { addShake, addFloatText, addParticles } from "../core/effects.js";
import { uiHooks } from "../core/hooks.js";
import { sound } from "../audio/SoundEngine.js";
import { damageEnemy } from "./enemySystem.js";
import { damageCrystal } from "./crystalSystem.js";
import { getActiveTechEffects } from "./techSystem.js";
import { getCombinedMutatorEffects } from "./mutatorSystem.js";

export function triggerOrbitalStrike(x, y) {
  if (state.gameOver || state.orbitalCd > 0) return false;
  const tech = getActiveTechEffects();
  const mut = getCombinedMutatorEffects();
  state.orbitalCd = Math.max(6, +((ORBITAL_COOLDOWN - (tech.orbitalCdReduce || 0)) * (mut.skillCdMult || 1)).toFixed(2));
  state.orbitalMode = false;
  if (!state.runStats) state.runStats = { peakTowers: 0, orbitalUsed: false, totalDmg: 0, orbitalDmg: 0, soldMvp: null, soldTowers: [] };
  state.runStats.orbitalUsed = true;
  state.orbitalStrikes.push({
    x: Math.max(20, Math.min(LOGICAL_W - 20, x)),
    y: Math.max(20, Math.min(LOGICAL_H - 20, y)),
    timer: ORBITAL_DELAY,
    maxTimer: ORBITAL_DELAY,
    radius: ORBITAL_RADIUS,
    dmg: Math.round((180 + Math.max(1, state.wave) * 28) * (tech.orbitalDmgMult || 1))
  });
  uiHooks.onToast("轨道打击信标已锁定");
  uiHooks.onUiUpdate();
  return true;
}

export function triggerOverdrive() {
  if (state.gameOver || state.overdriveCd > 0) return false;
  const tech = getActiveTechEffects();
  const mut = getCombinedMutatorEffects();
  state.overdriveCd = Math.max(8, +((OVERDRIVE_COOLDOWN - (tech.overdriveCdReduce || 0)) * (mut.skillCdMult || 1)).toFixed(2));
  state.overdriveTimer = +((OVERDRIVE_DURATION + (tech.overdriveDurBonus || 0))).toFixed(2);
  sound.play("overdrive");
  const cx = state.coreTile[0] * TILE + TILE / 2;
  const cy = state.coreTile[1] * TILE + TILE / 2;
  state.pulses.push({ x: cx, y: cy, radius: 16, maxRadius: 240, color: "#22d3ee", life: 0.55, maxLife: 0.55 });
  for (const t of state.towers) {
    addParticles(t.x, t.y, "#38bdf8", 8, 95, 2.6);
  }
  addFloatText(cx, cy - 22, "全军超频!", "#38bdf8");
  uiHooks.onToast(`全军超频启动：全体炮塔攻速+35% / 射程+10% (${state.overdriveTimer}s)`);
  uiHooks.onUiUpdate();
  return true;
}

export function stepOrbitalStrikes(dt) {
  for (let i = state.orbitalStrikes.length - 1; i >= 0; i--) {
    const s = state.orbitalStrikes[i];
    s.timer -= dt;
    if (s.timer <= 0) {
      sound.play("orbital");
      addShake(0.32, 7.5);
      state.pulses.push({ x: s.x, y: s.y, radius: 10, maxRadius: s.radius * 1.15, color: "#f97316", life: 0.45, maxLife: 0.45 });
      state.pulses.push({ x: s.x, y: s.y, radius: 5, maxRadius: s.radius * 0.85, color: "#fef08a", life: 0.30, maxLife: 0.30 });
      addParticles(s.x, s.y, "#f97316", 34, 210, 4.5);
      addParticles(s.x, s.y, "#fef08a", 20, 150, 3.2);
      const rSq = s.radius * s.radius;
      for (const e of state.enemies) {
        if (e.dead || distSq(s.x, s.y, e.x, e.y) > rSq) continue;
        damageEnemy(e, s.dmg, 1.0, null);
        const stunDur = e.type === "overlord" ? 0.25 : e.type === "titan" ? 0.3 : 0.9;
        e.stunTimer = Math.max(e.stunTimer, stunDur);
      }
      for (let ci = state.crystals.length - 1; ci >= 0; ci--) {
        const c = state.crystals[ci];
        if (distSq(s.x, s.y, c.x, c.y) <= rSq) damageCrystal(c, s.dmg, null);
      }
      addFloatText(s.x, s.y - 18, `-${s.dmg}`, "#fde047");
      state.orbitalStrikes.splice(i, 1);
    }
  }
}

export function stepBurnZones(dt) {
  for (let i = state.burnZones.length - 1; i >= 0; i--) {
    const bz = state.burnZones[i];
    bz.life -= dt;
    bz.tick -= dt;
    if (bz.tick <= 0) {
      bz.tick = 0.25;
      const rSq = bz.radius * bz.radius;
      const srcTower = state.towers.find((t) => t.id === bz.towerId) || null;
      for (const e of state.enemies) {
        if (e.dead || distSq(bz.x, bz.y, e.x, e.y) > rSq) continue;
        damageEnemy(e, bz.tickDmg || 18, bz.armorIgnore ?? 0.65, srcTower);
      }
    }
    if (bz.life <= 0) state.burnZones.splice(i, 1);
  }
}

export function stepProjectiles(dt) {
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const p = state.projectiles[i];
    const srcTower = state.towers.find((t) => t.id === p.towerId) || null;
    if (p.kind === "bullet") {
      const crystal = p.crystalId ? state.crystals.find((c) => c.id === p.crystalId && c.hp > 0) : null;
      const target = p.targetId ? state.enemies.find((e) => e.id === p.targetId && !e.dead) : null;
      if (crystal) { p.tx = crystal.x; p.ty = crystal.y; }
      else if (target) { p.tx = target.x; p.ty = target.y; }
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const d = Math.hypot(dx, dy);
      const step = p.speed * dt;
      if (d <= step + 6) {
        if (crystal) {
          damageCrystal(crystal, p.dmg, srcTower);
          addParticles(p.tx, p.ty, "#34d399", 4, 65, 2);
        } else if (target) {
          if (p.shred > 0) {
            target.shredAmount = Math.max(target.shredAmount, p.shred);
            target.shredTimer = Math.max(target.shredTimer, p.shredDur);
          }
          damageEnemy(target, p.dmg, p.armorIgnore, srcTower);
          addParticles(p.tx, p.ty, "#fbbf24", 4, 65, 2);
        }
        state.projectiles.splice(i, 1);
      } else {
        p.x += (dx / d) * step;
        p.y += (dy / d) * step;
      }
    } else if (p.kind === "shell") {
      p.t += dt / p.dur;
      if (p.t >= 1) {
        sound.play("boom");
        addShake(0.11, 2.8);
        state.pulses.push({ x: p.tx, y: p.ty, radius: 8, maxRadius: p.splash, color: "#f97316", life: 0.30, maxLife: 0.30 });
        addParticles(p.tx, p.ty, "#fb923c", 14, 120, 3.2);
        const rSq = p.splash * p.splash;
        for (const e of state.enemies) {
          if (e.dead || distSq(p.tx, p.ty, e.x, e.y) > rSq) continue;
          damageEnemy(e, p.dmg, p.armorIgnore, srcTower);
        }
        if (state.waveActive) {
          for (let ci = state.crystals.length - 1; ci >= 0; ci--) {
            const c = state.crystals[ci];
            if (distSq(p.tx, p.ty, c.x, c.y) <= rSq) damageCrystal(c, p.dmg, srcTower);
          }
        }
        if (p.burn) {
          state.burnZones.push({
            x: p.tx,
            y: p.ty,
            radius: p.splash * 0.65,
            life: p.burnLife || 2.5,
            tick: 0.25,
            tickDmg: Math.max(8, Math.round(p.dmg * (p.burnScale || 0.14))),
            armorIgnore: p.burnArmorIgnore || 0.65,
            towerId: p.towerId
          });
        }
        if (p.clusterCount > 0) {
          const cCount = p.clusterCount;
          const cDmg = Math.round(p.dmg * (p.clusterDmgRatio || 0.45));
          const cRad = p.clusterRadius || 48;
          const cRadSq = cRad * cRad;
          for (let k = 0; k < cCount; k++) {
            const ang = (k * Math.PI * 2) / cCount + 0.4;
            const cx = p.tx + Math.cos(ang) * (p.splash * 0.48);
            const cy = p.ty + Math.sin(ang) * (p.splash * 0.48);
            state.pulses.push({ x: cx, y: cy, radius: 5, maxRadius: cRad, color: "#fbbf24", life: 0.24, maxLife: 0.24 });
            addParticles(cx, cy, "#fde047", 6, 85, 2.4);
            for (const e of state.enemies) {
              if (e.dead || distSq(cx, cy, e.x, e.y) > cRadSq) continue;
              damageEnemy(e, cDmg, p.armorIgnore, srcTower);
            }
          }
        }
        state.projectiles.splice(i, 1);
      } else {
        p.x = p.sx + (p.tx - p.sx) * p.t;
        p.y = p.sy + (p.ty - p.sy) * p.t;
      }
    }
  }
}

export function stepVfx(dt) {
  for (let i = state.beams.length - 1; i >= 0; i--) {
    state.beams[i].life -= dt;
    if (state.beams[i].life <= 0) state.beams.splice(i, 1);
  }
  for (let i = state.arcs.length - 1; i >= 0; i--) {
    state.arcs[i].life -= dt;
    if (state.arcs[i].life <= 0) state.arcs.splice(i, 1);
  }
  for (let i = state.pulses.length - 1; i >= 0; i--) {
    const pl = state.pulses[i];
    pl.life -= dt;
    const k = 1 - pl.life / pl.maxLife;
    pl.radius = pl.maxRadius * (0.18 + 0.82 * (1 - Math.pow(1 - k, 3)));
    if (pl.life <= 0) state.pulses.splice(i, 1);
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.94;
    pt.vy *= 0.94;
    pt.life -= dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.floatTexts.length - 1; i >= 0; i--) {
    const ft = state.floatTexts[i];
    ft.y += ft.vy * dt;
    ft.life -= dt;
    if (ft.life <= 0) state.floatTexts.splice(i, 1);
  }
}
