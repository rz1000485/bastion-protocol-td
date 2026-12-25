import { state } from "./state.js";

export function addShake(dur, mag) {
  if (state.shakeTime <= 0) {
    state.shakeMag = 0;
    state.shakeMaxTime = 0;
  }
  state.shakeTime = Math.max(state.shakeTime, dur);
  state.shakeMaxTime = Math.max(state.shakeMaxTime, state.shakeTime);
  state.shakeMag = Math.max(state.shakeMag, mag);
}

export function addFloatText(x, y, text, color) {
  state.floatTexts.push({ x, y, vy: -34, text, color, life: 0.78, maxLife: 0.78 });
}

export function addParticles(x, y, color, count, speed, size) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = speed * (0.4 + Math.random() * 0.8);
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      color, size: size * (0.6 + Math.random() * 0.7),
      life: 0.25 + Math.random() * 0.28, maxLife: 0.53
    });
  }
  if (state.particles.length > 280) state.particles.splice(0, state.particles.length - 280);
}
