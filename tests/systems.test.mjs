import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

import { COLS, ROWS, MAX_CORE_HP, SELL_RATIO, SAVE_B32_ALPHA } from "../src/config/constants.js";
import { STAGES } from "../src/data/stages.js";
import { TOWER_DEFS } from "../src/data/towers.js";
import { ENEMY_DEFS } from "../src/data/enemies.js";
import {
  CHARACTERS,
  PROLOGUE_SCENE,
  EPILOGUE_SCENE,
  STAGE_STORIES,
  EVENT_RADIOS,
  LORE_ARCHIVES
} from "../src/data/story.js";
import { state } from "../src/core/state.js";
import { registerUiHooks } from "../src/core/hooks.js";
import {
  saveData,
  clearSaveData,
  getTotalStars,
  getUnlockedCount,
  getUnlockedStoryCount,
  getTotalStoryCount
} from "../src/storage/saveManager.js";
import { encodeSaveCode, importSaveCode } from "../src/storage/saveCode.js";
import { buildMapGrid, resetGame } from "../src/systems/mapSystem.js";
import { getStageWaves, describeWave, startNextWave } from "../src/systems/waveSystem.js";
import { damageCrystal } from "../src/systems/crystalSystem.js";
import { spawnEnemy, damageEnemy, stepEnemies } from "../src/systems/enemySystem.js";
import { stepWeather } from "../src/systems/weatherSystem.js";
import {
  canPlaceTower,
  placeTower,
  getTowerStats,
  upgradeTower,
  cycleTargetMode,
  sellTower
} from "../src/systems/towerSystem.js";
import { triggerOrbitalStrike } from "../src/systems/combatSystem.js";
import { stepSimulation } from "../src/systems/simulation.js";
import {
  evaluateLoreUnlocks,
  markPrologueSeen,
  markBriefingSeen,
  markDebriefingSeen,
  markEpilogueSeen,
  formatStoryLineText,
  getStoryArchiveData
} from "../src/systems/storySystem.js";
import { palette, syncThemePalette } from "../src/render/palette.js";

describe("Map & Stage Generation", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage1");
  });

  it("builds valid 16x10 grids for all 8 stages with boosts, crystals, and portals on stages 6 & 8", () => {
    for (const stage of STAGES) {
      const built = buildMapGrid(stage);
      assert.equal(built.grid.length, ROWS);
      for (const row of built.grid) {
        assert.equal(row.length, COLS);
      }
      assert.ok(built.pathsPx.length >= 1);
      assert.ok(built.spawnTiles.length === stage.paths.length);
      assert.ok(built.boostTiles.length >= 1);
      assert.ok(built.crystals.length >= 2);
      if (stage.id === "stage6" || stage.id === "stage8") {
        assert.equal(built.portals.length, 2, `${stage.id} should have 2 teleport portals`);
      } else {
        assert.equal(built.portals.length, 0, `${stage.id} should have 0 teleport portals`);
      }
    }
  });

  it("syncThemePalette works safely in headless Node.js", () => {
    resetGame("stage5");
    syncThemePalette();
    assert.equal(palette.isLight, false);
    assert.equal(typeof palette.groundA, "string");
  });
});

describe("Towers, Boost Pads & Weather Modifiers", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage1");
    state.gold = 2000;
  });

  it("places a tower on empty/boost tile, rejects path tile, applies +25% dmg / +15% range boost", () => {
    assert.equal(canPlaceTower(0, 2), false);
    assert.equal(placeTower("vulcan", 0, 2), null);

    assert.equal(canPlaceTower(6, 5), true);
    const boosted = placeTower("vulcan", 6, 5);
    assert.ok(boosted);
    assert.equal(boosted.boosted, true);
    const stats = getTowerStats(boosted);
    const base = TOWER_DEFS.vulcan.levels[0];
    assert.equal(stats.dmg, Math.round(base.dmg * 1.25));
    assert.equal(stats.range, Math.round(base.range * 1.15));
    assert.equal(canPlaceTower(6, 5), false);
  });

  it("applies blizzard and ionstorm weather buffs/debuffs accurately", () => {
    resetGame("stage5");
    state.gold = 2000;
    const cryo = placeTower("cryo", 0, 0);
    const vulcan = placeTower("vulcan", 1, 0);
    state.weatherActive = true;
    const cryoStats = getTowerStats(cryo);
    const vulcanStats = getTowerStats(vulcan);
    assert.equal(cryoStats.dmg, Math.round(TOWER_DEFS.cryo.levels[0].dmg * 1.30));
    assert.equal(cryoStats.range, Math.round(TOWER_DEFS.cryo.levels[0].range * 1.25));
    assert.equal(cryoStats.rate, +(TOWER_DEFS.cryo.levels[0].rate * 0.82).toFixed(3));
    assert.equal(vulcanStats.rate, +(TOWER_DEFS.vulcan.levels[0].rate * 1.15).toFixed(3));

    resetGame("stage7");
    state.gold = 2000;
    const tesla = placeTower("tesla", 0, 0);
    const rail = placeTower("railgun", 1, 0);
    state.weatherActive = true;
    assert.equal(getTowerStats(tesla).rate, +(TOWER_DEFS.tesla.levels[0].rate * 0.76).toFixed(3));
    assert.equal(getTowerStats(rail).rate, +(TOWER_DEFS.railgun.levels[0].rate * 0.76).toFixed(3));
  });

  it("upgrades to Lv.3, cycles target modes, and refunds 75% on sell", () => {
    const t = placeTower("vulcan", 0, 0);
    assert.equal(upgradeTower(t.id), true);
    assert.equal(t.level, 2);
    assert.equal(upgradeTower(t.id), true);
    assert.equal(t.level, 3);
    assert.equal(upgradeTower(t.id), false);

    const invested = TOWER_DEFS.vulcan.cost + TOWER_DEFS.vulcan.levels[0].upgCost + TOWER_DEFS.vulcan.levels[1].upgCost;
    assert.equal(t.invested, invested);

    assert.equal(cycleTargetMode(t.id), "strong");
    assert.equal(cycleTargetMode(t.id), "weak");
    assert.equal(cycleTargetMode(t.id), "close");
    assert.equal(cycleTargetMode(t.id), "first");

    const goldBeforeSell = state.gold;
    const refund = sellTower(t.id);
    assert.equal(refund, Math.round(invested * SELL_RATIO));
    assert.equal(state.gold, goldBeforeSell + refund);
    assert.equal(state.towers.length, 0);
  });
});

describe("Combat, Enemies, Crystals, Codex & Wave Simulation", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage1");
  });

  it("unlocks enemies progressively in codex and masks unseen enemies in wave preview", () => {
    assert.equal(getUnlockedCount(), 0);
    assert.ok(describeWave(1).includes("未知敌军"));
    const scout = spawnEnemy("scout", 0, 1);
    assert.ok(scout);
    assert.equal(saveData.seenEnemies.scout, true);
    assert.equal(getUnlockedCount(), 1);
    assert.ok(describeWave(1).includes(ENEMY_DEFS.scout.name));
  });

  it("applies 2.2x shield damage multiplier for tesla/railgun and armor reduction otherwise", () => {
    const shielder = spawnEnemy("shielder", 0, 1);
    const startShield = shielder.shield;
    const tesla = { type: "tesla", kills: 0 };
    damageEnemy(shielder, 20, 1.0, tesla);
    assert.equal(shielder.shield, startShield - 44);
    assert.equal(shielder.shieldRegenDelay, 3.0);

    const bastion = spawnEnemy("bastion", 0, 1);
    const startHp = bastion.hp;
    const vulcan = { type: "vulcan", kills: 0 };
    damageEnemy(bastion, 14, 0, vulcan);
    assert.equal(bastion.hp, startHp - 4);
  });

  it("splits splitter enemy into 2 scouts on death", () => {
    state.wave = 3;
    const splitter = spawnEnemy("splitter", 0, 3);
    assert.equal(state.enemies.length, 1);
    damageEnemy(splitter, 99999, 1.0, null);
    assert.equal(splitter.dead, true);
    assert.equal(saveData.enemyKills.splitter, 1);
    const liveScouts = state.enemies.filter((e) => !e.dead && e.type === "scout");
    assert.equal(liveScouts.length, 2);
  });

  it("reveals hidden boost pad when golden crystal shatters", () => {
    resetGame("stage2");
    const golden = state.crystals.find((c) => c.revealsBoost);
    assert.ok(golden);
    const goldBefore = state.gold;
    const boostCountBefore = state.boostTiles.length;
    assert.equal(state.grid[golden.gy][golden.gx], 5);

    damageCrystal(golden, golden.hp + 10, null);
    assert.equal(state.gold, goldBefore + golden.reward);
    assert.equal(state.grid[golden.gy][golden.gx], 3);
    assert.equal(state.boostTiles.length, boostCountBefore + 1);
  });

  it("queues and detonates orbital strike and clears wave properly", () => {
    assert.equal(startNextWave(false), true);
    assert.equal(state.wave, 1);
    assert.equal(state.waveActive, true);
    const enemy = spawnEnemy("scout", 0, 1);
    assert.equal(triggerOrbitalStrike(enemy.x, enemy.y), true);
    assert.equal(state.orbitalStrikes.length, 1);
    assert.ok(state.orbitalCd > 0);

    state.spawnQueue = [];
    for (let i = 0; i < 20; i++) stepSimulation(0.05);
    assert.equal(state.orbitalStrikes.length, 0);
    assert.equal(state.waveActive, false);
    assert.equal(state.enemies.length, 0);
    assert.equal(state.coreHp, MAX_CORE_HP);
  });

  it("generates stage wave schedules for all stages", () => {
    for (const s of STAGES) {
      const waves = getStageWaves(s.index, s.waves);
      assert.equal(waves.length, s.waves);
      assert.ok(waves[waves.length - 1].some((g) => g.type === "titan"));
    }
  });
});

describe("Story & Lore Progression + Radio Triggers", () => {
  beforeEach(() => {
    clearSaveData();
    state.newlyUnlockedStory = new Set();
    registerUiHooks({ onRadio: () => {}, onToast: () => {}, onUiUpdate: () => {}, onCodexRefresh: () => {} });
    resetGame("stage1");
  });

  it("validates integrity of all scripts, speakers, event radios, and 10 lore archives", () => {
    const validSpeakers = new Set(Object.keys(CHARACTERS));
    const checkScene = (scene, label) => {
      assert.ok(scene && scene.id && scene.title && Array.isArray(scene.lines) && scene.lines.length >= 2, label);
      for (const line of scene.lines) {
        assert.ok(validSpeakers.has(line.speaker), `${label} invalid speaker ${line.speaker}`);
        assert.ok(typeof line.text === "string" && line.text.trim().length > 0, `${label} empty line`);
      }
    };

    checkScene(PROLOGUE_SCENE, "prologue");
    checkScene(EPILOGUE_SCENE, "epilogue");
    for (const s of STAGES) {
      const st = STAGE_STORIES[s.id];
      assert.ok(st, `missing story for ${s.id}`);
      checkScene(st.briefing, `${s.id}.briefing`);
      checkScene(st.debriefing, `${s.id}.debriefing`);
      assert.ok(st.waveComms && st.waveComms[1], `${s.id} should have wave 1 comm`);
      for (const comm of Object.values(st.waveComms)) {
        assert.ok(validSpeakers.has(comm.speaker));
        assert.ok(comm.text.trim().length > 0);
      }
    }
    for (const enemyId of Object.keys(ENEMY_DEFS)) {
      const c = EVENT_RADIOS.firstEnemy[enemyId];
      assert.ok(c && validSpeakers.has(c.speaker) && c.text.trim().length > 0, `firstEnemy.${enemyId}`);
    }
    assert.ok(validSpeakers.has(EVENT_RADIOS.weather.blizzard.speaker));
    assert.ok(validSpeakers.has(EVENT_RADIOS.weather.ionstorm.speaker));
    assert.ok(validSpeakers.has(EVENT_RADIOS.goldenCrystal.speaker));
    assert.ok(validSpeakers.has(EVENT_RADIOS.coreLow.speaker));
    assert.equal(LORE_ARCHIVES.length, 10);
    for (const item of LORE_ARCHIVES) {
      assert.ok(item.id && item.code && item.title && item.paragraphs.length >= 1);
    }
  });

  it("unlocks lore archives from prologue, stage clears, and star thresholds", () => {
    assert.equal(getUnlockedStoryCount(), 0);
    assert.equal(getTotalStoryCount(), 20);

    markPrologueSeen();
    assert.equal(saveData.story.unlockedLore.lore_protocol, true);
    assert.ok(state.newlyUnlockedStory.has("lore_protocol"));

    markBriefingSeen("stage1");
    markDebriefingSeen("stage1");
    assert.equal(saveData.story.unlockedLore.lore_crystals, true);

    saveData.stars = { stage1: 3, stage2: 3 };
    evaluateLoreUnlocks();
    assert.equal(saveData.story.unlockedLore.lore_boost_pads, true);
    assert.equal(saveData.story.unlockedLore.lore_orbital, true);

    saveData.stars = { stage1: 3, stage2: 3, stage3: 3, stage4: 3, stage5: 3, stage8: 2 };
    markEpilogueSeen();
    assert.equal(saveData.story.unlockedLore.lore_commanders, true);
    assert.equal(saveData.story.unlockedLore.lore_omega_truth, true);

    saveData.enemyKills.scout = 17;
    assert.equal(formatStoryLineText("星级:{totalStars}/击杀:{totalKills}"), "星级:17/击杀:17");

    const archive = getStoryArchiveData();
    assert.equal(archive.theaterItems.length, 10);
    assert.equal(archive.loreItems.length, 10);
  });

  it("fires real-time radio hooks for waves, first enemy, weather, golden crystal, and low core with anti-spam", () => {
    const received = [];
    registerUiHooks({ onRadio: (comm) => received.push(comm) });

    // Wave 1 radio
    startNextWave(false);
    assert.equal(received.length, 1);

    // First enemy radio
    spawnEnemy("scout", 0, 1);
    assert.equal(received.length, 2);
    spawnEnemy("scout", 0, 1);
    assert.equal(received.length, 2); // already seen

    // Golden crystal radio (anti-spam once per run)
    resetGame("stage3");
    const goldens = state.crystals.filter((c) => c.revealsBoost);
    assert.ok(goldens.length >= 2);
    damageCrystal(goldens[0], 9999, null);
    assert.equal(received.length, 3);
    damageCrystal(goldens[1], 9999, null);
    assert.equal(received.length, 3);

    // Weather radio (once per run)
    resetGame("stage5");
    state.waveActive = true;
    state.weatherTimer = 0.01;
    stepWeather(0.05);
    assert.equal(state.weatherActive, true);
    assert.equal(received.length, 4);
    state.weatherActive = false;
    state.weatherTimer = 0.01;
    stepWeather(0.05);
    assert.equal(received.length, 4);

    // Low core HP radio (once per run)
    resetGame("stage1");
    state.coreHp = 9;
    const pts = state.pathsPx[0];
    const runner = spawnEnemy("scout", 0, 1, {
      segIndex: pts.length - 2,
      x: pts[pts.length - 1].x - 1,
      y: pts[pts.length - 1].y,
      progress: 100
    });
    const beforeLow = received.length;
    stepEnemies(0.1);
    assert.equal(runner.coreDmg, 1);
    assert.equal(state.coreHp, 8);
    assert.equal(received.length, beforeLow + 1);

    const runner2 = spawnEnemy("scout", 0, 1, {
      segIndex: pts.length - 2,
      x: pts[pts.length - 1].x - 1,
      y: pts[pts.length - 1].y,
      progress: 100
    });
    assert.ok(runner2);
    stepEnemies(0.1);
    assert.equal(state.coreHp, 7);
    assert.equal(received.length, beforeLow + 1);
  });
});

describe("Prefix-Free Encrypted Save Code Round-Trip & Merge", () => {
  beforeEach(() => {
    clearSaveData();
  });

  it("encodes without BP prefix, rejects legacy BP1/BP2 & tampered codes, and OR/max-merges story + combat save data", () => {
    saveData.stars = { stage1: 3, stage4: 2, stage8: 1 };
    saveData.bestScore = { stage1: 5400, stage8: 12345 };
    saveData.seenEnemies = { scout: true, shielder: true, titan: true };
    saveData.enemyKills = { scout: 42, titan: 3 };
    saveData.story = {
      prologueSeen: true,
      epilogueSeen: true,
      seenBriefings: { stage1: true, stage4: true, stage8: true },
      seenDebriefings: { stage1: true, stage8: true },
      unlockedLore: { lore_protocol: true, lore_crystals: true, lore_omega_truth: true }
    };

    const code = encodeSaveCode();
    const alphaPattern = new RegExp(`^[${SAVE_B32_ALPHA}]+$`);
    assert.match(code, alphaPattern);
    assert.equal(code.includes("-"), false);
    assert.equal(code.startsWith("BP"), false);

    // Rejects legacy prefixed formats
    assert.equal(importSaveCode("BP1-0-1-0-7-Y3S").ok, false);
    assert.equal(importSaveCode("BP2-Q7W2E9R4T5Y8U3P6").ok, false);

    // Rejects tampered payload
    const lastChar = code[code.length - 1];
    const badCode = code.slice(0, -1) + (lastChar === "Q" ? "7" : "Q");
    assert.equal(importSaveCode(badCode).ok, false);

    // Merge into partial local save (keeps higher stats & ORs story/lore flags)
    clearSaveData();
    saveData.stars = { stage1: 2, stage2: 3 };
    saveData.bestScore = { stage1: 9999 };
    saveData.seenEnemies = { walker: true };
    saveData.enemyKills = { scout: 10, walker: 7 };
    saveData.story.seenBriefings = { stage2: true };
    saveData.story.unlockedLore = { lore_boost_pads: true };

    const res = importSaveCode(code.toLowerCase());
    assert.equal(res.ok, true);
    assert.equal(saveData.stars.stage1, 3);
    assert.equal(saveData.stars.stage2, 3);
    assert.equal(saveData.stars.stage4, 2);
    assert.equal(saveData.stars.stage8, 1);
    assert.equal(getTotalStars(), 9);
    assert.equal(saveData.bestScore.stage1, 9999);
    assert.equal(saveData.bestScore.stage8, 12345);
    assert.equal(saveData.enemyKills.scout, 42);
    assert.equal(saveData.enemyKills.walker, 7);
    assert.equal(saveData.enemyKills.titan, 3);
    assert.equal(getUnlockedCount(), 4);
    assert.equal(saveData.story.prologueSeen, true);
    assert.equal(saveData.story.epilogueSeen, true);
    assert.equal(saveData.story.seenBriefings.stage1, true);
    assert.equal(saveData.story.seenBriefings.stage2, true);
    assert.equal(saveData.story.seenBriefings.stage8, true);
    assert.equal(saveData.story.seenDebriefings.stage1, true);
    assert.equal(saveData.story.seenDebriefings.stage8, true);
    assert.equal(saveData.story.unlockedLore.lore_protocol, true);
    assert.equal(saveData.story.unlockedLore.lore_boost_pads, true);
    assert.equal(saveData.story.unlockedLore.lore_omega_truth, true);
    // Implied unlock from merged totalStars >= 6
    assert.equal(saveData.story.unlockedLore.lore_orbital, true);
  });
});
