import { BIOME_PALETTES } from "../data/biomes.js";
import { STAGES, MAPS } from "../data/stages.js";
import { parseLuminance } from "../core/math.js";
import { state } from "../core/state.js";

export const palette = {};

export function syncThemePalette() {
  let isLight = false;
  if (typeof document !== "undefined" && document.documentElement) {
    const root = document.documentElement;
    isLight = root.classList.contains("light");
    if (!isLight && !root.classList.contains("dark")) {
      try {
        const bgVal = getComputedStyle(root).getPropertyValue("--bg");
        const lum = parseLuminance(bgVal);
        if (lum !== null && lum > 0.52) isLight = true;
      } catch (_) { /* ignore */ }
    }
  }
  const stage = MAPS[state.mapId] || STAGES[0];
  const bp = (BIOME_PALETTES[stage.biome] || BIOME_PALETTES.steel)[isLight ? "light" : "dark"];
  for (const key of Object.keys(palette)) delete palette[key];
  Object.assign(palette, {
    isLight,
    ...bp,
    tickValid: isLight ? "rgba(5, 150, 105, 0.72)" : "rgba(16, 185, 129, 0.74)",
    tickBad: isLight ? "rgba(220, 38, 38, 0.72)" : "rgba(239, 68, 68, 0.74)",
    towerBase: isLight ? "#334155" : "#131920",
    towerRim: isLight ? "#64748b" : "#475569",
    hudText: isLight ? "#1c1917" : "#f1f5f9",
    hudMuted: isLight ? "#57534e" : "#94a3b8",
    spawnColor: isLight ? "#dc2626" : "#ef4444",
    coreColor: isLight ? "#059669" : "#10b981",
    shadow: isLight ? "rgba(28, 25, 23, 0.22)" : "rgba(0, 0, 0, 0.45)"
  });
}
