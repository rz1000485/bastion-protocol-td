import { COLS, ROWS, TILE, MAX_CORE_HP } from "../config/constants.js";
import { STAGES, MAPS } from "../data/stages.js";
import { state, resetRuntimeStateFields } from "../core/state.js";
import { uiHooks } from "../core/hooks.js";
import { initWeatherFlakes } from "./weatherSystem.js";
import { saveData, persistSave, clearCheckpoint } from "../storage/saveManager.js";
import { getActiveTechEffects } from "./techSystem.js";
import { getCombinedMutatorEffects } from "./mutatorSystem.js";

export function buildMapGrid(stageDef) {
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  for (const [ox, oy] of (stageDef.obstacles || [])) {
    if (oy >= 0 && oy < ROWS && ox >= 0 && ox < COLS) grid[oy][ox] = 2;
  }
  const pathsPx = [];
  const spawnTiles = [];
  const portals = [];
  let portalNum = 0;

  for (const path of stageDef.paths) {
    const pts = [];
    for (let i = 0; i < path.length; i++) {
      const node = path[i];
      const cx = node[0];
      const cy = node[1];
      const isTeleport = node[2] === "teleport";
      const pt = { x: cx * TILE + TILE / 2, y: cy * TILE + TILE / 2, teleport: isTeleport };
      pts.push(pt);
      if (i > 0) {
        const prev = path[i - 1];
        const px = prev[0];
        const py = prev[1];
        if (isTeleport) {
          portalNum += 1;
          if (py >= 0 && py < ROWS && px >= 0 && px < COLS) grid[py][px] = 4;
          if (cy >= 0 && cy < ROWS && cx >= 0 && cx < COLS) grid[cy][cx] = 4;
          portals.push({
            label: portalNum === 1 ? "A" : "B",
            inTile: [px, py],
            outTile: [cx, cy],
            inX: px * TILE + TILE / 2,
            inY: py * TILE + TILE / 2,
            outX: pt.x,
            outY: pt.y,
            color: portalNum % 2 === 1 ? "#06b6d4" : "#f59e0b"
          });
        } else {
          const dx = Math.sign(cx - px);
          const dy = Math.sign(cy - py);
          let x = px;
          let y = py;
          if (grid[y][x] !== 4) grid[y][x] = 1;
          while (x !== cx || y !== cy) {
            if (x !== cx) x += dx;
            else if (y !== cy) y += dy;
            if (y >= 0 && y < ROWS && x >= 0 && x < COLS && grid[y][x] !== 4) grid[y][x] = 1;
          }
        }
      } else {
        if (cy >= 0 && cy < ROWS && cx >= 0 && cx < COLS) grid[cy][cx] = 1;
        spawnTiles.push([cx, cy]);
      }
    }
    pathsPx.push(pts);
  }

  const boostTiles = [];
  for (const [bx, by] of (stageDef.boosts || [])) {
    if (by >= 0 && by < ROWS && bx >= 0 && bx < COLS && grid[by][bx] === 0) {
      grid[by][bx] = 3;
      boostTiles.push([bx, by]);
    }
  }

  const crystals = [];
  for (const cDef of (stageDef.crystals || [])) {
    const cx = cDef[0];
    const cy = cDef[1];
    const revealsBoost = !!cDef[2];
    if (cy >= 0 && cy < ROWS && cx >= 0 && cx < COLS && grid[cy][cx] === 0) {
      grid[cy][cx] = 5;
      const maxHp = 170 + (stageDef.index || 0) * 35;
      crystals.push({
        id: state.nextId++,
        gx: cx, gy: cy,
        x: cx * TILE + TILE / 2,
        y: cy * TILE + TILE / 2,
        hp: maxHp,
        maxHp,
        reward: 55 + (stageDef.index || 0) * 4,
        revealsBoost,
        hitFlash: 0
      });
    }
  }

  const firstPath = stageDef.paths[0];
  const coreTile = [firstPath[firstPath.length - 1][0], firstPath[firstPath.length - 1][1]];
  const obstacles = (stageDef.obstacles || []).filter(([ox, oy]) => grid[oy] && grid[oy][ox] === 2);
  return { grid, pathsPx, spawnTiles, coreTile, obstacles, boostTiles, crystals, portals };
}

export function loadMap(mapId) {
  const def = MAPS[mapId] || STAGES[0];
  state.mapId = def.id;
  state.stageIndex = def.index;
  state.totalWaves = def.waves;
  saveData.lastStageId = def.id;
  persistSave();
  const built = buildMapGrid(def);
  state.grid = built.grid;
  state.pathsPx = built.pathsPx;
  state.spawnTiles = built.spawnTiles;
  state.coreTile = built.coreTile;
  state.obstacles = built.obstacles;
  state.boostTiles = built.boostTiles;
  state.crystals = built.crystals;
  state.markedCrystalId = null;
  state.portals = built.portals;
  state.weatherType = def.weather || "none";
  state.weatherActive = false;
  state.weatherTimer = state.weatherType === "blizzard" ? 14 : state.weatherType === "ionstorm" ? 12 : state.weatherType === "voidstorm" ? 13 : 999;
  state.weatherFlakes = initWeatherFlakes(state.weatherType);
  uiHooks.onMapLoaded(def.id);
  return def;
}

export function applyPreBattleLoadout(baseStartGold) {
  const tech = getActiveTechEffects();
  const mut = getCombinedMutatorEffects();
  state.gold = Math.max(50, Math.round((baseStartGold + tech.startGoldBonus) * mut.startGoldMult));
  state.maxCoreHp = Math.min(MAX_CORE_HP, mut.coreHpCap || MAX_CORE_HP);
  state.coreHp = state.maxCoreHp;
  state.maxCoreShield = Math.max(0, Math.floor((tech.coreShield || 0) * (mut.coreShieldMult ?? 1)));
  state.coreShield = state.maxCoreShield;
}

export function resetGame(mapId, options = {}) {
  state.dailyChallengeKey = options.dailyKey ? String(options.dailyKey) : null;
  state.activeMutators = Array.isArray(options.mutators) ? [...options.mutators] : [];
  clearCheckpoint();
  const targetDef = loadMap(mapId || state.mapId);
  resetRuntimeStateFields(targetDef.startGold);
  applyPreBattleLoadout(targetDef.startGold);
  uiHooks.onResetDom();
  uiHooks.onUiUpdate();
  uiHooks.onRender();
  uiHooks.onStageStoryEnter(targetDef.id);
}
