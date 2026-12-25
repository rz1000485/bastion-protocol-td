import { BIOME_PALETTES } from "../data/biomes.js";
import { STAGES, MAPS } from "../data/stages.js";
import { parseLuminance } from "../core/math.js";
import { state } from "../core/state.js";

export const palette = {};
const THEME_KEY = "bastion_td_theme";
let mediaBound = false;
let themePreference = null;

export function applyThemePreference(mode) {
  themePreference = mode === "light" || mode === "dark" ? mode : null;
  if (typeof document !== "undefined" && document.documentElement) {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    if (themePreference) {
      root.classList.add(themePreference);
    }
  }
  syncThemePalette();
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof Event === "function") {
    window.dispatchEvent(new Event("themechange"));
  }
}

export function initTheme() {
  let saved = null;
  try {
    if (typeof localStorage !== "undefined") {
      saved = localStorage.getItem(THEME_KEY);
    }
  } catch (_) { /* ignore storage restrictions */ }
  themePreference = saved === "light" || saved === "dark" ? saved : null;
  if (typeof document !== "undefined" && document.documentElement && themePreference) {
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(themePreference);
  }
  if (!mediaBound && typeof window !== "undefined" && typeof window.matchMedia === "function") {
    mediaBound = true;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    if (mq && typeof mq.addEventListener === "function") {
      mq.addEventListener("change", () => {
        let override = null;
        try {
          if (typeof localStorage !== "undefined") override = localStorage.getItem(THEME_KEY);
        } catch (_) { /* ignore */ }
        if (override !== "light" && override !== "dark") {
          themePreference = null;
          syncThemePalette();
          if (typeof window.dispatchEvent === "function" && typeof Event === "function") {
            window.dispatchEvent(new Event("themechange"));
          }
        }
      });
    }
  }
  syncThemePalette();
}

export function toggleTheme() {
  const next = palette.isLight ? "dark" : "light";
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(THEME_KEY, next);
    }
  } catch (_) { /* ignore storage restrictions */ }
  applyThemePreference(next);
  return next;
}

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
  } else if (themePreference === "light" || themePreference === "dark") {
    isLight = themePreference === "light";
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
