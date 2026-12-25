import { LOGICAL_W, LOGICAL_H } from "../config/constants.js";
import { state } from "../core/state.js";
import { uiHooks } from "../core/hooks.js";
import { triggerWeatherRadio } from "./storySystem.js";

export function initWeatherFlakes(type) {
  const list = [];
  if (type === "blizzard") {
    for (let i = 0; i < 42; i++) {
      list.push({
        x: Math.random() * LOGICAL_W,
        y: Math.random() * LOGICAL_H,
        r: 1.5 + Math.random() * 2.5,
        vx: -55 - Math.random() * 45,
        vy: 85 + Math.random() * 65
      });
    }
  } else if (type === "ionstorm") {
    for (let i = 0; i < 18; i++) {
      list.push({
        x: Math.random() * LOGICAL_W,
        y: Math.random() * LOGICAL_H,
        life: Math.random() * 0.4,
        maxLife: 0.4
      });
    }
  } else if (type === "voidstorm") {
    for (let i = 0; i < 26; i++) {
      list.push({
        x: Math.random() * LOGICAL_W,
        y: Math.random() * LOGICAL_H,
        r: 1.4 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 32,
        vy: -38 - Math.random() * 44
      });
    }
  }
  return list;
}

export function stepWeather(dt) {
  if (state.weatherType === "none") return;

  if (state.waveActive) {
    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) {
      state.weatherActive = !state.weatherActive;
      if (state.weatherType === "blizzard") {
        state.weatherTimer = state.weatherActive ? 3.8 : 14.0;
        if (state.weatherActive) {
          uiHooks.onToast("暴风雪降临！霜脉强化 +30% / 其它炮塔减速");
          triggerWeatherRadio("blizzard");
        }
      } else if (state.weatherType === "ionstorm") {
        state.weatherTimer = state.weatherActive ? 4.0 : 12.0;
        if (state.weatherActive) {
          uiHooks.onToast("电磁风暴！磁暴与电磁炮充能加速 24%");
          triggerWeatherRadio("ionstorm");
        }
      } else if (state.weatherType === "voidstorm") {
        state.weatherTimer = state.weatherActive ? 4.0 : 13.0;
        if (state.weatherActive) {
          uiHooks.onToast("虚空乱流！光棱与电磁炮强化 +25% / 敌军受裂隙活化");
          triggerWeatherRadio("voidstorm");
        }
      }
    }
  } else {
    state.weatherActive = false;
  }

  if (state.weatherType === "blizzard") {
    const mult = state.weatherActive ? 1.8 : 0.7;
    for (const f of state.weatherFlakes) {
      f.x += f.vx * mult * dt;
      f.y += f.vy * mult * dt;
      if (f.y > LOGICAL_H + 8) { f.y = -8; f.x = Math.random() * (LOGICAL_W + 120); }
      if (f.x < -12) f.x = LOGICAL_W + 12;
    }
  } else if (state.weatherType === "ionstorm" && state.weatherActive) {
    for (const f of state.weatherFlakes) {
      f.life -= dt;
      if (f.life <= 0) {
        f.x = Math.random() * LOGICAL_W;
        f.y = Math.random() * LOGICAL_H;
        f.life = 0.16 + Math.random() * 0.25;
        f.maxLife = f.life;
      }
    }
  } else if (state.weatherType === "voidstorm") {
    const mult = state.weatherActive ? 2.0 : 0.75;
    for (const f of state.weatherFlakes) {
      f.x += f.vx * mult * dt;
      f.y += f.vy * mult * dt;
      if (f.y < -8) { f.y = LOGICAL_H + 8; f.x = Math.random() * LOGICAL_W; }
      if (f.x < -8) f.x = LOGICAL_W + 8;
      if (f.x > LOGICAL_W + 8) f.x = -8;
    }
  }
}
