import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

import {
  COLS,
  ROWS,
  MAX_CORE_HP,
  SELL_RATIO,
  ORBITAL_COOLDOWN,
  ORBITAL_DELAY,
  OVERDRIVE_COOLDOWN,
  OVERDRIVE_DURATION,
  SAVE_B32_ALPHA,
  SAVE_SCHEMA_V3_MAGIC,
  SAVE_SCHEMA_V4_MAGIC,
  SAVE_SCHEMA_V5_MAGIC
} from "../src/config/constants.js";
import { STAGES } from "../src/data/stages.js";
import { TOWER_DEFS } from "../src/data/towers.js";
import { ENEMY_DEFS } from "../src/data/enemies.js";
import { MEDAL_DEFS } from "../src/data/medals.js";
import { TECH_NODES, TECH_NODE_MAP } from "../src/data/techTree.js";
import { MUTATOR_DEFS, MUTATOR_MAP } from "../src/data/mutators.js";
import {
  CHARACTERS,
  PROLOGUE_SCENE,
  EPILOGUE_SCENE,
  FINALE_SCENE,
  ACT3_FINALE_SCENE,
  STAGE_STORIES,
  EVENT_RADIOS,
  LORE_ARCHIVES
} from "../src/data/story.js";
import { state } from "../src/core/state.js";
import { registerUiHooks } from "../src/core/hooks.js";
import {
  saveData,
  clearSaveData,
  recordEndlessWave,
  getMaxEndlessWave,
  getTotalStars,
  getUnlockedCount,
  getUnlockedStoryCount,
  getTotalStoryCount,
  getUnlockedMedalCount,
  getTotalMedalCount,
  clearCheckpoint
} from "../src/storage/saveManager.js";
import {
  saveCheckpoint,
  saveCheckpointIfEligible,
  loadCheckpoint,
  hasCheckpoint,
  restoreCheckpoint,
  getRecommendedBootStageId
} from "../src/storage/checkpoint.js";
import { formatCompactNum } from "../src/core/math.js";
import { encodeSaveCode, importSaveCode } from "../src/storage/saveCode.js";
import { buildMapGrid, resetGame, applyPreBattleLoadout } from "../src/systems/mapSystem.js";
import {
  getStageWaves,
  describeWave,
  startNextWave,
  canCallWaveEarly,
  getEarlyWaveBonus,
  getWaveIntel
} from "../src/systems/waveSystem.js";
import { damageCrystal } from "../src/systems/crystalSystem.js";
import { spawnEnemy, damageEnemy, stepEnemies } from "../src/systems/enemySystem.js";
import { stepWeather } from "../src/systems/weatherSystem.js";
import {
  canPlaceTower,
  placeTower,
  getBeaconAuraForTower,
  getTowerStats,
  upgradeTower,
  cycleTargetMode,
  sellTower,
  getTowerDamageBreakdown,
  getRunTelemetrySummary
} from "../src/systems/towerSystem.js";
import { triggerOrbitalStrike, stepOrbitalStrikes } from "../src/systems/combatSystem.js";
import { stepSimulation } from "../src/systems/simulation.js";
import {
  evaluateLoreUnlocks,
  markPrologueSeen,
  markBriefingSeen,
  markDebriefingSeen,
  markEpilogueSeen,
  markFinaleSeen,
  markAct3FinaleSeen,
  formatStoryLineText,
  getStoryArchiveData
} from "../src/systems/storySystem.js";
import { evaluateMedals } from "../src/systems/medalSystem.js";
import {
  getTechNodeRank,
  getSpentTechStars,
  getAvailableTechStars,
  isTechSuppressed,
  getActiveTechEffects,
  upgradeTechNode,
  resetTechTree,
  setTechDisabled
} from "../src/systems/techSystem.js";
import {
  getDailyChallengeSpec,
  getCombinedMutatorEffects,
  recordMutatorAndDailyVictory
} from "../src/systems/mutatorSystem.js";
import { palette, syncThemePalette, toggleTheme } from "../src/render/palette.js";
import { addShake } from "../src/core/effects.js";
import { waveHpMultiplier } from "../src/systems/waveSystem.js";
import { getTowerNextLevelStats, getTowerSpecPreviewStats, fireTower, specializeTower } from "../src/systems/towerSystem.js";
import { stepProjectiles, triggerOverdrive } from "../src/systems/combatSystem.js";
import { prepareHiDPICanvas } from "../src/render/canvasUtils.js";
import { renderMedalEmblem } from "../src/render/medalRenderer.js";
import { renderEnemyPortrait } from "../src/render/portraitRenderer.js";
import { renderCharacterAvatar, renderStoryBannerArt } from "../src/render/characterAvatarRenderer.js";
import { els } from "../src/ui/dom.js";
import { handleGlobalKeyDown } from "../src/ui/input.js";

describe("Map & Stage Generation", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage1");
  });

  it("builds valid collision-free 16x10 grids for all 16 stages with portals on stages 6, 8, 10, 12, 14 & 16", () => {
    assert.equal(STAGES.length, 16);
    const portalStages = new Set(["stage6", "stage8", "stage10", "stage12", "stage14", "stage16"]);
    for (const stage of STAGES) {
      const built = buildMapGrid(stage);
      assert.equal(built.grid.length, ROWS);
      for (const row of built.grid) {
        assert.equal(row.length, COLS);
      }
      assert.ok(built.pathsPx.length >= 1);
      assert.ok(built.spawnTiles.length === stage.paths.length);
      assert.equal(built.boostTiles.length, stage.boosts.length, `${stage.id} lost boost tiles due to path overlap`);
      assert.equal(built.crystals.length, stage.crystals.length, `${stage.id} lost crystals due to path overlap`);
      assert.equal(built.obstacles.length, stage.obstacles.length, `${stage.id} lost obstacles due to path overlap`);
      if (portalStages.has(stage.id)) {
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

  it("validates integrity of all scripts, speakers, event radios, and 18 lore archives", () => {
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
    checkScene(FINALE_SCENE, "finale");
    checkScene(ACT3_FINALE_SCENE, "act3_finale");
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
    assert.ok(validSpeakers.has(EVENT_RADIOS.weather.voidstorm.speaker));
    assert.ok(validSpeakers.has(EVENT_RADIOS.goldenCrystal.speaker));
    assert.ok(validSpeakers.has(EVENT_RADIOS.coreLow.speaker));
    assert.equal(LORE_ARCHIVES.length, 18);
    for (const item of LORE_ARCHIVES) {
      assert.ok(item.id && item.code && item.title && item.paragraphs.length >= 1);
    }
  });

  it("unlocks lore archives from prologue, stage clears, and star thresholds", () => {
    assert.equal(getUnlockedStoryCount(), 0);
    assert.equal(getTotalStoryCount(), 38);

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
    markFinaleSeen();
    assert.equal(saveData.story.unlockedLore.lore_commanders, true);
    assert.equal(saveData.story.unlockedLore.lore_omega_truth, true);
    assert.equal(saveData.story.finaleSeen, true);

    saveData.enemyKills.scout = 17;
    assert.equal(formatStoryLineText("星级:{totalStars}/击杀:{totalKills}"), "星级:17/击杀:17");

    const archive = getStoryArchiveData();
    assert.equal(archive.theaterItems.length, 20);
    assert.equal(archive.loreItems.length, 18);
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
    const midIdx = Math.floor(code.length / 2);
    const midChar = code[midIdx];
    const badCode = code.slice(0, midIdx) + (midChar === "Q" ? "N" : "Q") + code.slice(midIdx + 1);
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

describe("Bug Fixes, Balance, HiDPI & Modal Isolation", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage1");
    registerUiHooks({ onRadio: () => {}, onToast: () => {}, onUiUpdate: () => {}, onCodexRefresh: () => {}, onEndOverlay: () => {} });
  });

  it("resets screen shake magnitude and max duration when expired so old shakes do not leak", () => {
    addShake(0.32, 7.5);
    assert.equal(state.shakeMag, 7.5);
    assert.equal(state.shakeMaxTime, 0.32);

    stepSimulation(0.4);
    assert.equal(state.shakeTime, 0);
    assert.equal(state.shakeMag, 0);
    assert.equal(state.shakeMaxTime, 0);

    addShake(0.08, 2.5);
    assert.equal(state.shakeMag, 2.5);
    assert.equal(state.shakeMaxTime, 0.08);
  });

  it("persists Endless and Defeat high scores and preserves them through save code round-trip", () => {
    state.endless = true;
    state.wave = 11;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    state.score = 4000;
    stepSimulation(0.016);
    assert.equal(saveData.bestScore.stage1, state.score);
    assert.ok(saveData.bestScore.stage1 > 4000);

    const waveClearedBest = saveData.bestScore.stage1;
    state.score = waveClearedBest + 1234;
    state.coreHp = 1;
    const pts = state.pathsPx[0];
    spawnEnemy("scout", 0, 11, {
      segIndex: pts.length - 2,
      x: pts[pts.length - 1].x - 1,
      y: pts[pts.length - 1].y,
      progress: 500
    });
    const ended = stepEnemies(0.1);
    assert.equal(ended, true);
    assert.equal(state.gameOver, true);
    assert.equal(saveData.bestScore.stage1, waveClearedBest + 1234);

    const expected = saveData.bestScore.stage1;
    const code = encodeSaveCode();
    clearSaveData();
    const res = importSaveCode(code);
    assert.equal(res.ok, true);
    assert.equal(saveData.bestScore.stage1, expected);
  });

  it("scales Mortar Lv.3 burn zone, stuns Tesla Lv.3 chains, reduces Splitter child reward, and clears expired shred", () => {
    state.gold = 5000;
    const mortar = placeTower("mortar", 6, 5); // boosted tile on stage1
    assert.ok(mortar && mortar.boosted);
    assert.equal(upgradeTower(mortar.id), true);
    assert.equal(upgradeTower(mortar.id), true);
    const mStats = getTowerStats(mortar);
    state.projectiles.push({
      kind: "shell",
      sx: mortar.x,
      sy: mortar.y,
      x: mortar.x,
      y: mortar.y,
      tx: mortar.x + 20,
      ty: mortar.y,
      t: 0.99,
      dur: 0.5,
      dmg: mStats.dmg,
      splash: mStats.splash,
      armorIgnore: mStats.armorIgnore,
      burn: true,
      towerId: mortar.id
    });
    stepProjectiles(0.05);
    assert.equal(state.burnZones.length, 1);
    assert.ok(state.burnZones[0].tickDmg > 15);
    assert.equal(state.burnZones[0].tickDmg, Math.max(8, Math.round(mStats.dmg * 0.14)));

    const tesla = placeTower("tesla", 0, 0);
    assert.ok(tesla);
    assert.equal(upgradeTower(tesla.id), true);
    assert.equal(upgradeTower(tesla.id), true);
    const tStats = getTowerStats(tesla);
    const e1 = spawnEnemy("walker", 0, 1, { segIndex: 0, x: tesla.x + 40, y: tesla.y, progress: 10 });
    const e2 = spawnEnemy("walker", 0, 1, { segIndex: 0, x: tesla.x + 85, y: tesla.y, progress: 5 });
    e1.hp = 500;
    e2.hp = 500;
    fireTower(tesla, e1, tStats);
    assert.ok(e1.stunTimer > 0);
    assert.ok(e2.stunTimer > 0);

    const splitter = spawnEnemy("splitter", 0, 3);
    damageEnemy(splitter, 99999, 1.0, null);
    const children = state.enemies.filter((e) => !e.dead && e.type === "scout");
    assert.equal(children.length, 2);
    assert.equal(children[0].reward, 5);
    assert.equal(children[1].reward, 5);

    const shredTarget = spawnEnemy("bastion", 0, 1);
    shredTarget.shredAmount = 3;
    shredTarget.shredTimer = 0.05;
    stepEnemies(0.1);
    assert.equal(shredTarget.shredTimer <= 0, true);
    assert.equal(shredTarget.shredAmount, 0);
  });

  it("ensures mid-boss wave EHP exceeds preceding normal wave on stages 2 through 16 (including Overlord)", () => {
    for (const s of STAGES.slice(1)) {
      state.stageIndex = s.index;
      state.totalWaves = s.waves;
      const waves = getStageWaves(s.index, s.waves);
      const midWave = Math.ceil(s.waves / 2);
      const calcEhp = (waveNum) => {
        const mult = waveHpMultiplier(waveNum);
        return waves[waveNum - 1].reduce((sum, g) => {
          const def = ENEMY_DEFS[g.type];
          return sum + g.count * (def.hp + (def.shield || 0)) * mult;
        }, 0);
      };
      const midEhp = calcEhp(midWave);
      const prevEhp = calcEhp(midWave - 1);
      assert.ok(midEhp > prevEhp, `${s.id} midWave (${midWave}) EHP ${midEhp.toFixed(0)} should exceed prev (${midWave - 1}) EHP ${prevEhp.toFixed(0)}`);
    }
  });

  it("computes exact boosted and weather-adjusted next-level tower stats and returns null at Lv.3", () => {
    resetGame("stage5");
    state.gold = 2000;
    const cryo = placeTower("cryo", 5, 5); // boosted tile on stage5
    assert.ok(cryo && cryo.boosted);
    state.weatherActive = true;

    const lv2Preview = getTowerNextLevelStats(cryo);
    const lv2Base = TOWER_DEFS.cryo.levels[1];
    assert.ok(lv2Preview);
    assert.equal(lv2Preview.dmg, Math.round(Math.round(lv2Base.dmg * 1.25) * 1.30));
    assert.equal(lv2Preview.range, Math.round(Math.round(lv2Base.range * 1.15) * 1.25));
    assert.equal(lv2Preview.rate, +(lv2Base.rate * 0.82).toFixed(3));

    assert.equal(upgradeTower(cryo.id), true);
    const lv3Preview = getTowerNextLevelStats(cryo);
    const lv3Base = TOWER_DEFS.cryo.levels[2];
    assert.ok(lv3Preview);
    assert.equal(lv3Preview.dmg, Math.round(Math.round(lv3Base.dmg * 1.25) * 1.30));
    assert.equal(lv3Preview.range, Math.round(Math.round(lv3Base.range * 1.15) * 1.25));
    assert.equal(lv3Preview.rate, +(lv3Base.rate * 0.82).toFixed(3));

    assert.equal(upgradeTower(cryo.id), true);
    assert.equal(getTowerNextLevelStats(cryo), null);
  });

  it("prevents compounding HiDPI canvas dimensions and toggles theme cleanly in Node.js", () => {
    const prevWindow = globalThis.window;
    globalThis.window = { devicePixelRatio: 2 };
    try {
      const grad = { addColorStop() {} };
      const noop = () => {};
      const ctx = {
        setTransform: noop, clearRect: noop, save: noop, restore: noop, scale: noop,
        fillRect: noop, strokeRect: noop, beginPath: noop, moveTo: noop, lineTo: noop,
        closePath: noop, arc: noop, fill: noop, stroke: noop,
        createLinearGradient: () => grad, createRadialGradient: () => grad
      };
      const mockCanvas = { width: 64, height: 64, dataset: {}, getContext: () => ctx };
      prepareHiDPICanvas(mockCanvas, 64, 64);
      assert.equal(mockCanvas.width, 128);
      assert.equal(mockCanvas.height, 128);
      prepareHiDPICanvas(mockCanvas, 64, 64);
      assert.equal(mockCanvas.width, 128);
      assert.equal(mockCanvas.height, 128);

      const avatarCanvas = { width: 64, height: 64, dataset: {}, getContext: () => ctx };
      renderCharacterAvatar(avatarCanvas, "lin");
      renderCharacterAvatar(avatarCanvas, "aura");
      renderCharacterAvatar(avatarCanvas, "hive");
      assert.equal(avatarCanvas.width, 128);
      assert.equal(avatarCanvas.height, 128);
    } finally {
      if (prevWindow === undefined) delete globalThis.window;
      else globalThis.window = prevWindow;
    }

    const before = palette.isLight;
    toggleTheme();
    assert.equal(palette.isLight, !before);
    toggleTheme();
    assert.equal(palette.isLight, before);
  });

  it("isolates battlefield hotkeys while codex modal, stage modal, or end overlay is open", () => {
    const makeMockModal = (hidden) => {
      const set = new Set(hidden ? ["hidden"] : []);
      return {
        classList: {
          contains: (cls) => set.has(cls),
          add: (cls) => set.add(cls),
          remove: (cls) => set.delete(cls)
        }
      };
    };
    const prevCodex = els.codexModal;
    const prevStage = els.stageModal;
    const prevStory = els.storyModal;
    const prevEnd = els.endOverlay;
    try {
      els.codexModal = makeMockModal(false);
      els.stageModal = makeMockModal(true);
      els.storyModal = makeMockModal(true);
      els.endOverlay = makeMockModal(true);

      state.gold = 500;
      const tower = placeTower("vulcan", 0, 0);
      assert.ok(tower);
      state.selectedTowerId = tower.id;
      state.paused = false;

      handleGlobalKeyDown({ key: "Backspace", preventDefault() {} });
      handleGlobalKeyDown({ key: " ", preventDefault() {} });
      assert.equal(state.towers.length, 1);
      assert.equal(state.paused, false);

      handleGlobalKeyDown({ key: "Escape", preventDefault() {} });
      assert.equal(els.codexModal.classList.contains("hidden"), true);

      // End overlay blocks battlefield hotkeys too
      els.endOverlay = makeMockModal(false);
      handleGlobalKeyDown({ key: "s", preventDefault() {} });
      handleGlobalKeyDown({ key: " ", preventDefault() {} });
      assert.equal(state.towers.length, 1);
      assert.equal(state.paused, false);

      // Stage modal blocks hotkeys and closes on Escape
      els.endOverlay = makeMockModal(true);
      els.stageModal = makeMockModal(false);
      handleGlobalKeyDown({ key: "s", preventDefault() {} });
      assert.equal(state.towers.length, 1);
      handleGlobalKeyDown({ key: "Escape", preventDefault() {} });
      assert.equal(els.stageModal.classList.contains("hidden"), true);
    } finally {
      els.codexModal = prevCodex;
      els.stageModal = prevStage;
      els.storyModal = prevStory;
      els.endOverlay = prevEnd;
    }
  });
});

describe("Phase 2: Dual-Branch Lv.3 Specializations & Tactical Overdrive", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage1");
    state.gold = 10000;
    registerUiHooks({ onRadio: () => {}, onToast: () => {}, onUiUpdate: () => {}, onCodexRefresh: () => {}, onEndOverlay: () => {} });
  });

  it("enforces specialization lifecycle, investment refund, and boosted/weather preview stats", () => {
    resetGame("stage5");
    state.gold = 10000;
    const cryo = placeTower("cryo", 5, 5); // boosted tile on stage5
    assert.ok(cryo && cryo.boosted);
    assert.equal(specializeTower(cryo.id, "a"), false); // Lv.1 rejected
    assert.equal(upgradeTower(cryo.id), true);
    assert.equal(specializeTower(cryo.id, "a"), false); // Lv.2 rejected
    assert.equal(upgradeTower(cryo.id), true);
    assert.equal(specializeTower(cryo.id, "z"), false); // invalid branch rejected

    state.weatherActive = true;
    const prevA = getTowerSpecPreviewStats(cryo, "a");
    const spA = TOWER_DEFS.cryo.specs.a;
    assert.ok(prevA);
    assert.equal(prevA.dmg, Math.round(Math.round(spA.dmg * 1.25) * 1.30));
    assert.equal(prevA.range, Math.round(Math.round(spA.range * 1.15) * 1.25));
    assert.equal(prevA.rate, +(spA.rate * 0.82).toFixed(3));

    const goldBefore = state.gold;
    state.gold = spA.cost - 1;
    assert.equal(specializeTower(cryo.id, "a"), false); // insufficient gold
    state.gold = goldBefore;

    assert.equal(specializeTower(cryo.id, "a"), true);
    assert.equal(cryo.spec, "a");
    assert.equal(state.gold, goldBefore - spA.cost);
    assert.equal(specializeTower(cryo.id, "b"), false); // already specialized
    assert.equal(getTowerSpecPreviewStats(cryo, "b"), null);

    const invested = cryo.invested;
    const refund = sellTower(cryo.id);
    assert.equal(refund, Math.round(invested * SELL_RATIO));
  });

  it("applies all 5 towers' A/B specialization mechanics accurately", () => {
    // 1. Vulcan: storm vs sniper (armorIgnore + execBonus)
    const vStorm = placeTower("vulcan", 0, 0);
    upgradeTower(vStorm.id); upgradeTower(vStorm.id);
    specializeTower(vStorm.id, "a");
    assert.equal(getTowerStats(vStorm).rate, 0.08);
    assert.equal(getTowerStats(vStorm).shred, 4);

    const vSniper = placeTower("vulcan", 1, 0);
    upgradeTower(vSniper.id); upgradeTower(vSniper.id);
    specializeTower(vSniper.id, "b");
    const execTarget = spawnEnemy("bastion", 0, 1);
    execTarget.hp = Math.floor(execTarget.maxHp * 0.35);
    const execDmg = damageEnemy(execTarget, 68, 0.35, vSniper);
    // 68 * 1.35 - 10 * (1 - 0.35) = 91.8 - 6.5 = 85.3
    assert.ok(Math.abs(execDmg - 85.3) < 0.01, `expected sniper exec dmg ~85.3, got ${execDmg}`);

    // 2. Cryo: zero (brittle 25% + freeze every 3rd pulse) vs nova (1.8x shield + regenBlock)
    const cZero = placeTower("cryo", 2, 0);
    upgradeTower(cZero.id); upgradeTower(cZero.id);
    specializeTower(cZero.id, "a");
    const cWalker = spawnEnemy("walker", 0, 1, { segIndex: 0, x: cZero.x + 30, y: cZero.y, progress: 1 });
    cWalker.hp = 500;
    const czStats = getTowerStats(cZero);
    fireTower(cZero, cWalker, czStats);
    assert.equal(cWalker.brittlePct, 0.25);
    assert.equal(cWalker.stunTimer, 0);
    fireTower(cZero, cWalker, czStats);
    fireTower(cZero, cWalker, czStats);
    assert.ok(cWalker.stunTimer >= 0.22);

    const cNova = placeTower("cryo", 3, 0);
    upgradeTower(cNova.id); upgradeTower(cNova.id);
    specializeTower(cNova.id, "b");
    const cShield = spawnEnemy("shielder", 0, 1, { segIndex: 0, x: cNova.x + 30, y: cNova.y, progress: 2 });
    cShield.shield = 500;
    cShield.maxShield = 500;
    const startSh = cShield.shield;
    fireTower(cNova, cShield, getTowerStats(cNova));
    assert.ok(Math.abs(cShield.shield - (startSh - 62 * 1.8)) < 0.01, `expected nova shield hit ~${62 * 1.8}, got ${startSh - cShield.shield}`);
    assert.equal(cShield.shieldRegenDelay, 4.5);

    // 3. Mortar: napalm (burnLife 3.6 + 0.24 scale) vs cluster (3 extra pulses & splash)
    const mNapalm = placeTower("mortar", 4, 0);
    upgradeTower(mNapalm.id); upgradeTower(mNapalm.id);
    specializeTower(mNapalm.id, "a");
    const mnStats = getTowerStats(mNapalm);
    state.burnZones = [];
    state.projectiles.push({
      kind: "shell", sx: mNapalm.x, sy: mNapalm.y, x: mNapalm.x, y: mNapalm.y,
      tx: 600, ty: 300, t: 0.99, dur: 0.5, dmg: mnStats.dmg, splash: mnStats.splash,
      armorIgnore: mnStats.armorIgnore, burn: true,
      burnScale: mnStats.burnScale, burnLife: mnStats.burnLife, burnArmorIgnore: mnStats.burnArmorIgnore,
      clusterCount: 0, towerId: mNapalm.id
    });
    stepProjectiles(0.05);
    assert.equal(state.burnZones.length, 1);
    assert.equal(state.burnZones[0].life, 3.6);
    assert.equal(state.burnZones[0].tickDmg, Math.round(mnStats.dmg * 0.24));

    const mCluster = placeTower("mortar", 5, 0);
    upgradeTower(mCluster.id); upgradeTower(mCluster.id);
    specializeTower(mCluster.id, "b");
    const mcStats = getTowerStats(mCluster);
    state.pulses = [];
    const clusterTarget = spawnEnemy("walker", 0, 1, { segIndex: 0, x: 700 + Math.cos(0.4) * (mcStats.splash * 0.48), y: 300 + Math.sin(0.4) * (mcStats.splash * 0.48), progress: 3 });
    clusterTarget.hp = 1000;
    state.projectiles.push({
      kind: "shell", sx: mCluster.x, sy: mCluster.y, x: mCluster.x, y: mCluster.y,
      tx: 700, ty: 300, t: 0.99, dur: 0.5, dmg: mcStats.dmg, splash: mcStats.splash,
      armorIgnore: mcStats.armorIgnore, burn: true,
      clusterCount: mcStats.clusterCount, clusterDmgRatio: mcStats.clusterDmgRatio, clusterRadius: mcStats.clusterRadius,
      towerId: mCluster.id
    });
    stepProjectiles(0.05);
    // 1 main pulse + 3 cluster pulses = 4
    assert.equal(state.pulses.length, 4);
    assert.ok(clusterTarget.hp < 1000);

    // 4. Tesla: tempest (chains across >5 enemies) vs overload (3.0x shield + plasma splash)
    const tTempest = placeTower("tesla", 6, 0);
    upgradeTower(tTempest.id); upgradeTower(tTempest.id);
    specializeTower(tTempest.id, "a");
    state.enemies = [];
    const line = [];
    for (let i = 0; i < 7; i++) {
      const en = spawnEnemy("walker", 0, 1, { segIndex: 0, x: 200 + i * 55, y: 100, progress: 10 - i });
      en.hp = 1000;
      line.push(en);
    }
    fireTower(tTempest, line[0], getTowerStats(tTempest));
    assert.equal(line.filter((e) => e.hp < 1000).length, 7);

    const tOverload = placeTower("tesla", 7, 0);
    upgradeTower(tOverload.id); upgradeTower(tOverload.id);
    specializeTower(tOverload.id, "b");
    state.enemies = [];
    const shPrimary = spawnEnemy("shielder", 0, 1, { segIndex: 0, x: 450, y: 120, progress: 10 });
    shPrimary.shield = 1000; shPrimary.maxShield = 1000;
    const bystander = spawnEnemy("walker", 0, 1, { segIndex: 0, x: 480, y: 120, progress: 9 });
    bystander.hp = 1000;
    const toStats = getTowerStats(tOverload);
    fireTower(tOverload, shPrimary, toStats);
    assert.equal(shPrimary.shield, 1000 - toStats.dmg * 3.0);
    assert.ok(bystander.hp < 1000);

    // 5. Railgun: annihilator (+25% giantSlayer vs titan/shielded) vs hyper (0.98s rate)
    const rAnn = placeTower("railgun", 8, 0);
    upgradeTower(rAnn.id); upgradeTower(rAnn.id);
    specializeTower(rAnn.id, "a");
    const boss = spawnEnemy("titan", 0, 1);
    boss.hp = 10000;
    const rDmg = damageEnemy(boss, 520, 1.0, rAnn);
    assert.equal(rDmg, 650);

    const rHyper = placeTower("railgun", 9, 0);
    upgradeTower(rHyper.id); upgradeTower(rHyper.id);
    specializeTower(rHyper.id, "b");
    assert.equal(getTowerStats(rHyper).rate, 0.98);
  });

  it("activates Tactical Overdrive with range/rate buffs, blizzard immunity, cooldown lock, and decay", () => {
    resetGame("stage5");
    state.gold = 2000;
    const vulcan = placeTower("vulcan", 0, 0);
    state.weatherActive = true;
    const slowedStats = getTowerStats(vulcan);
    assert.equal(slowedStats.rate, +(TOWER_DEFS.vulcan.levels[0].rate * 1.15).toFixed(3));

    assert.equal(triggerOverdrive(), true);
    assert.equal(state.overdriveTimer, 5.0);
    assert.equal(state.overdriveCd, 26);
    assert.equal(triggerOverdrive(), false); // blocked on cooldown

    const ovdStats = getTowerStats(vulcan);
    assert.equal(ovdStats.range, Math.round(TOWER_DEFS.vulcan.levels[0].range * 1.10));
    // Immune to blizzard 1.15x slowdown while Overdrive is active!
    assert.equal(ovdStats.rate, +(TOWER_DEFS.vulcan.levels[0].rate * 0.74).toFixed(3));

    state.waveActive = true;
    stepSimulation(0.05);
    assert.ok(state.overdriveTimer < 5.0);
    assert.ok(state.overdriveCd < 26);
  });
});

describe("Phase 3: Endless Wave Records, Tactical Medals & SaveCode v4 Backward Compatibility", () => {
  beforeEach(() => {
    clearSaveData();
    state.newlyUnlockedMedals = new Set();
    resetGame("stage1");
    state.gold = 20000;
    registerUiHooks({ onRadio: () => {}, onToast: () => {}, onUiUpdate: () => {}, onCodexRefresh: () => {}, onEndOverlay: () => {} });
  });

  it("tracks Endless Best Wave on clear only and unlocks endless medals at waves 20 and 30", () => {
    state.endless = true;
    state.wave = 20;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    stepSimulation(0.016);

    assert.equal(saveData.endlessBestWave.stage1, 20);
    assert.equal(saveData.medals.medal_endless_20, true);
    assert.equal(!!saveData.medals.medal_endless_30, false);

    // Dying mid-Wave 25 must NOT overwrite endlessBestWave
    state.wave = 25;
    state.waveActive = true;
    state.coreHp = 1;
    const pts = state.pathsPx[0];
    spawnEnemy("scout", 0, 25, {
      segIndex: pts.length - 2,
      x: pts[pts.length - 1].x - 1,
      y: pts[pts.length - 1].y,
      progress: 500
    });
    assert.equal(stepEnemies(0.1), true);
    assert.equal(saveData.endlessBestWave.stage1, 20);

    // Clearing Wave 30 unlocks medal_endless_30
    resetGame("stage1");
    state.endless = true;
    state.wave = 30;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    stepSimulation(0.016);
    assert.equal(saveData.endlessBestWave.stage1, 30);
    assert.equal(getMaxEndlessWave(), 30);
    assert.equal(saveData.medals.medal_endless_30, true);
  });

  it("awards in-run tactical challenge medals with strict peakTowers and orbitalUsed checks", () => {
    // Specialize 4 towers -> medal_spec_squad
    for (let i = 0; i < 4; i++) {
      const t = placeTower("vulcan", i, 0);
      upgradeTower(t.id);
      upgradeTower(t.id);
      specializeTower(t.id, "a");
    }
    assert.equal(saveData.medals.medal_spec_squad, true);

    // Stage 4 victory with 0 crystals left, peakTowers = 4, and no orbital strike
    resetGame("stage4");
    state.gold = 20000;
    placeTower("vulcan", 0, 0);
    placeTower("vulcan", 1, 0);
    state.crystals = [];
    state.wave = state.totalWaves;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    stepSimulation(0.016);

    assert.equal(saveData.medals.medal_crystal_baron, true);
    assert.equal(saveData.medals.medal_minimalist, true);
    assert.equal(saveData.medals.medal_silent_sky, true);

    // Verify peakTowers > 6 blocks medal_minimalist even after selling down, and orbitalUsed blocks medal_silent_sky
    clearSaveData();
    resetGame("stage4");
    state.gold = 20000;
    const placed = [];
    for (let i = 0; i < 7; i++) placed.push(placeTower("vulcan", i, 0));
    sellTower(placed[6].id);
    sellTower(placed[5].id);
    assert.equal(state.towers.length, 5);
    assert.equal(state.runStats.peakTowers, 7);
    triggerOrbitalStrike(200, 200);
    assert.equal(state.runStats.orbitalUsed, true);

    state.wave = state.totalWaves;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    stepSimulation(0.016);
    assert.equal(!!saveData.medals.medal_minimalist, false);
    assert.equal(!!saveData.medals.medal_silent_sky, false);
  });

  it("evaluates all progression medals accurately", () => {
    saveData.stars = { stage1: 1 };
    evaluateMedals({ silent: true });
    assert.equal(saveData.medals.medal_first_clear, true);
    assert.equal(!!saveData.medals.medal_flawless, false);
    assert.equal(!!saveData.medals.medal_campaign_clear, false);

    saveData.stars = Object.fromEntries(STAGES.map((s) => [s.id, 3]));
    for (const id of Object.keys(ENEMY_DEFS)) saveData.seenEnemies[id] = true;
    saveData.enemyKills = { scout: 490, titan: 10 };
    evaluateMedals({ silent: true });

    assert.equal(saveData.medals.medal_flawless, true);
    assert.equal(saveData.medals.medal_campaign_clear, true);
    assert.equal(saveData.medals.medal_all_stars, true);
    assert.equal(saveData.medals.medal_rift_conqueror, true);
    assert.equal(saveData.medals.medal_supreme_marshal, true);
    assert.equal(saveData.medals.medal_abyss_breaker, true);
    assert.equal(saveData.medals.medal_eternal_marshal, true);
    assert.equal(saveData.medals.medal_codex_hunter, true);
    assert.equal(saveData.medals.medal_slayer_500, true);
    assert.equal(getTotalMedalCount(), 18);
    assert.ok(getUnlockedMedalCount() >= 10);
  });

  it("imports legacy 0xB3 save codes with implied medals and round-trips 0xB4 endless waves & challenge medals", () => {
    // 1. Legacy 0xB3 import (8 stages, 8 enemies)
    saveData.stars = Object.fromEntries(STAGES.slice(0, 8).map((s) => [s.id, 3]));
    saveData.enemyKills = { scout: 588, titan: 12 };
    const legacyV3 = encodeSaveCode({ schemaMagic: SAVE_SCHEMA_V3_MAGIC });

    clearSaveData();
    const resV3 = importSaveCode(legacyV3);
    assert.equal(resV3.ok, true);
    assert.equal(saveData.medals.medal_first_clear, true);
    assert.equal(saveData.medals.medal_flawless, true);
    assert.equal(saveData.medals.medal_campaign_clear, true);
    assert.equal(saveData.medals.medal_all_stars, true);
    assert.equal(saveData.medals.medal_slayer_500, true);
    assert.equal(!!saveData.medals.medal_rift_conqueror, false);

    // 2. Legacy 0xB4 round-trip & merge (8 stages, 8 enemies + medals + endless waves)
    clearSaveData();
    recordEndlessWave("stage6", 24);
    saveData.medals = { medal_minimalist: true, medal_silent_sky: true };
    const v4Code = encodeSaveCode({ schemaMagic: SAVE_SCHEMA_V4_MAGIC });

    clearSaveData();
    recordEndlessWave("stage1", 21);
    saveData.medals = { medal_crystal_baron: true };
    const resV4 = importSaveCode(v4Code);
    assert.equal(resV4.ok, true);
    assert.equal(saveData.endlessBestWave.stage6, 24);
    assert.equal(saveData.endlessBestWave.stage1, 21);
    assert.equal(saveData.medals.medal_minimalist, true);
    assert.equal(saveData.medals.medal_silent_sky, true);
    assert.equal(saveData.medals.medal_crystal_baron, true);
    assert.equal(saveData.medals.medal_endless_20, true);
    assert.equal(resV4.maxEndlessWave, 24);
  });

  it("renders all 18 HiDPI medal emblems cleanly in both locked and unlocked states", () => {
    const prevWindow = globalThis.window;
    globalThis.window = { devicePixelRatio: 2 };
    try {
      const grad = { addColorStop() {} };
      const noop = () => {};
      const ctx = {
        setTransform: noop, clearRect: noop, save: noop, restore: noop, translate: noop,
        fillRect: noop, beginPath: noop, moveTo: noop, lineTo: noop, closePath: noop,
        arc: noop, ellipse: noop, fill: noop, stroke: noop, fillText: noop,
        createLinearGradient: () => grad
      };
      for (const m of MEDAL_DEFS) {
        const mockCanvas = { width: 56, height: 56, getContext: () => ctx };
        renderMedalEmblem(mockCanvas, m, false);
        renderMedalEmblem(mockCanvas, m, true);
        assert.equal(mockCanvas.width, 112);
        assert.equal(mockCanvas.height, 112);
      }
    } finally {
      if (prevWindow === undefined) delete globalThis.window;
      else globalThis.window = prevWindow;
    }
  });
});

describe("Phase 4: Act II Rift Expedition, Prism Tower, New Enemies & SaveCode v5", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage9");
    state.gold = 20000;
    registerUiHooks({ onRadio: () => {}, onToast: () => {}, onUiUpdate: () => {}, onCodexRefresh: () => {}, onEndOverlay: () => {} });
  });

  it("ramps Prism focus damage on the same target, resets on switch, and applies Singularity & Refraction specializations", () => {
    const p1 = placeTower("prism", 0, 0);
    assert.ok(p1);
    const e1 = spawnEnemy("bastion", 0, 1, { segIndex: 0, x: p1.x + 60, y: p1.y, progress: 10 });
    e1.hp = 5000;
    e1.phaseTimer = 1.5;
    const pStats = getTowerStats(p1);

    fireTower(p1, e1, pStats);
    assert.equal(p1.focusStacks, 0);
    assert.equal(e1.phaseTimer, 0);
    assert.ok(e1.exposeTimer >= 2.5);
    const hit1 = 5000 - e1.hp;

    e1.hp = 5000;
    fireTower(p1, e1, pStats);
    assert.equal(p1.focusStacks, 1);
    const hit2 = 5000 - e1.hp;
    assert.ok(hit2 > hit1, `expected ramped hit2 (${hit2}) > hit1 (${hit1})`);

    // Target switch resets focus stacks
    const e2 = spawnEnemy("walker", 0, 1, { segIndex: 0, x: p1.x + 70, y: p1.y, progress: 5 });
    e2.hp = 5000;
    fireTower(p1, e2, pStats);
    assert.equal(p1.focusStacks, 0);

    // Branch A: Singularity (true damage, 2.4x shield, +100% ramp cap)
    upgradeTower(p1.id); upgradeTower(p1.id);
    specializeTower(p1.id, "a");
    const sStats = getTowerStats(p1);
    assert.equal(sStats.armorIgnore, 1.0);
    assert.equal(sStats.rampMax, 1.0);
    const sh = spawnEnemy("shielder", 0, 1, { segIndex: 0, x: p1.x + 80, y: p1.y, progress: 2 });
    sh.shield = 1000; sh.maxShield = 1000;
    fireTower(p1, sh, sStats);
    assert.ok(Math.abs((1000 - sh.shield) - sStats.dmg * 2.4) < 0.01);

    // Branch B: Refraction (hits 2 secondary enemies within 135px)
    const p2 = placeTower("prism", 1, 0);
    upgradeTower(p2.id); upgradeTower(p2.id);
    specializeTower(p2.id, "b");
    state.enemies = [];
    const main = spawnEnemy("walker", 0, 1, { segIndex: 0, x: p2.x + 60, y: p2.y, progress: 10 });
    const sub1 = spawnEnemy("phantom", 0, 1, { segIndex: 0, x: p2.x + 110, y: p2.y, progress: 9 });
    const sub2 = spawnEnemy("phantom", 0, 1, { segIndex: 0, x: p2.x + 60, y: p2.y + 80, progress: 8 });
    const far  = spawnEnemy("walker", 0, 1, { segIndex: 0, x: p2.x + 300, y: p2.y, progress: 7 });
    main.hp = 5000; sub1.hp = 5000; sub2.hp = 5000; far.hp = 5000;
    sub1.phaseTimer = 1.4; sub2.phaseTimer = 1.4;
    state.beams = [];
    fireTower(p2, main, getTowerStats(p2));
    assert.equal(state.beams.length, 3);
    assert.ok(main.hp < 5000);
    assert.ok(sub1.hp < 5000 || sub1.shield < sub1.maxShield);
    assert.ok(sub2.hp < 5000 || sub2.shield < sub2.maxShield);
    assert.equal(sub1.phaseTimer, 0);
    assert.equal(sub2.phaseTimer, 0);
    assert.equal(far.hp, 5000);
  });

  it("applies Phantom cloak evasion/suppression and Harbinger shield + cleanse aura", () => {
    // Phantom periodic cloak & 55% evasion vs physical damage, ignored by true damage & prism
    const ph = spawnEnemy("phantom", 0, 1, { segIndex: 0, x: 100, y: 120, progress: 1 });
    ph.shield = 0; ph.maxShield = 0;
    ph.phaseCooldown = 0.05;
    stepEnemies(0.1);
    assert.ok(ph.phaseTimer > 1.0);

    ph.hp = 1000;
    const evaded = damageEnemy(ph, 100, 0, { type: "vulcan", kills: 0 });
    // 100 * 0.45 - 2 armor = 43
    assert.equal(evaded, 43);

    ph.hp = 1000;
    const trueHit = damageEnemy(ph, 100, 1.0, { type: "railgun", kills: 0 });
    assert.equal(trueHit, 100);

    ph.hp = 1000;
    const prismHit = damageEnemy(ph, 100, 0.75, { type: "prism", kills: 0 });
    // 100 - 2 * 0.25 = 99.5 (no cloak evasion for prism)
    assert.equal(prismHit, 99.5);

    // Expose timer prevents phantom from re-entering cloak
    ph.phaseTimer = 0;
    ph.phaseCooldown = 0.01;
    ph.exposeTimer = 2.0;
    stepEnemies(0.1);
    assert.equal(ph.phaseTimer, 0);

    // Harbinger aura grants shield and trims slow/shred timers on nearby allies
    state.enemies = [];
    const hb = spawnEnemy("harbinger", 0, 1, { segIndex: 0, x: 200, y: 200, progress: 5 });
    const ally = spawnEnemy("bastion", 0, 1, { segIndex: 0, x: 240, y: 200, progress: 4 });
    ally.slowTimer = 2.0;
    ally.shredTimer = 2.0;
    hb.auraTimer = 0.05;
    stepEnemies(0.1);
    assert.ok(ally.shield > 0);
    assert.ok(ally.slowTimer <= 1.2);
    assert.ok(ally.shredTimer <= 1.2);
  });

  it("applies voidstorm weather buffs to prism/railgun and enemy regen, plus void_seal banner art", () => {
    resetGame("stage11");
    state.gold = 5000;
    const prism = placeTower("prism", 0, 0);
    const rail = placeTower("railgun", 1, 0);
    state.weatherActive = true;

    const pSt = getTowerStats(prism);
    const rSt = getTowerStats(rail);
    assert.equal(pSt.dmg, Math.round(TOWER_DEFS.prism.levels[0].dmg * 1.25));
    assert.equal(pSt.rate, +(TOWER_DEFS.prism.levels[0].rate * 0.80).toFixed(3));
    assert.equal(rSt.dmg, Math.round(TOWER_DEFS.railgun.levels[0].dmg * 1.25));
    assert.equal(rSt.rate, +(TOWER_DEFS.railgun.levels[0].rate * 0.80).toFixed(3));

    const injured = spawnEnemy("bastion", 0, 1, { segIndex: 0, x: 100, y: 100, progress: 1 });
    injured.hp = 100;
    injured.maxHp = 1000;
    stepEnemies(1.0);
    assert.equal(injured.hp, 125);

    const grad = { addColorStop() {} };
    const noop = () => {};
    const ctx = {
      setTransform: noop, clearRect: noop, save: noop, restore: noop,
      fillRect: noop, beginPath: noop, arc: noop, ellipse: noop, fill: noop,
      stroke: noop, fillText: noop,
      createLinearGradient: () => grad, createRadialGradient: () => grad
    };
    const banner = { width: 560, height: 116, dataset: {}, getContext: () => ctx };
    renderStoryBannerArt(banner, "void_seal", null);
  });

  it("round-trips 0xB5 save codes across all 12 stages, 10 enemies, 14 lore items, 14 medals, and finaleSeen", () => {
    saveData.stars = Object.fromEntries(STAGES.slice(0, 12).map((s) => [s.id, 3]));
    saveData.bestScore = { stage1: 4200, stage9: 18500, stage12: 39200 };
    saveData.endlessBestWave = { stage10: 27, stage12: 34 };
    saveData.seenEnemies = Object.fromEntries(Object.keys(ENEMY_DEFS).slice(0, 10).map((id) => [id, true]));
    saveData.enemyKills = { scout: 600, phantom: 44, harbinger: 19, titan: 15 };
    saveData.medals = { medal_rift_conqueror: true, medal_supreme_marshal: true, medal_minimalist: true };
    saveData.story = {
      prologueSeen: true,
      epilogueSeen: true,
      finaleSeen: true,
      seenBriefings: { stage9: true, stage12: true },
      seenDebriefings: { stage10: true, stage12: true },
      unlockedLore: { lore_prism_tech: true, lore_eternal_bastion: true }
    };

    const code = encodeSaveCode({ schemaMagic: SAVE_SCHEMA_V5_MAGIC });
    clearSaveData();
    const res = importSaveCode(code);
    assert.equal(res.ok, true);
    assert.equal(getTotalStars(), 36);
    assert.equal(saveData.stars.stage9, 3);
    assert.equal(saveData.stars.stage12, 3);
    assert.equal(saveData.bestScore.stage9, 18500);
    assert.equal(saveData.bestScore.stage12, 39200);
    assert.equal(saveData.endlessBestWave.stage10, 27);
    assert.equal(saveData.endlessBestWave.stage12, 34);
    assert.equal(saveData.seenEnemies.phantom, true);
    assert.equal(saveData.seenEnemies.harbinger, true);
    assert.equal(saveData.enemyKills.phantom, 44);
    assert.equal(saveData.enemyKills.harbinger, 19);
    assert.equal(saveData.story.finaleSeen, true);
    assert.equal(saveData.story.seenBriefings.stage12, true);
    assert.equal(saveData.story.unlockedLore.lore_prism_tech, true);
    assert.equal(saveData.story.unlockedLore.lore_eternal_bastion, true);
    assert.equal(saveData.medals.medal_rift_conqueror, true);
    assert.equal(saveData.medals.medal_supreme_marshal, true);
    assert.equal(saveData.medals.medal_endless_30, true);
  });
});

describe("Phase 5: Mid-Run Checkpoint Autosave, Smart Frontier Boot & Damage/MVP Telemetry", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage3");
    state.gold = 20000;
    registerUiHooks({
      onRadio: () => {},
      onToast: () => {},
      onUiUpdate: () => {},
      onCodexRefresh: () => {},
      onEndOverlay: () => {},
      onResetDom: () => {},
      onRender: () => {}
    });
  });

  it("persists and restores wave-gap checkpoints including shattered golden crystals, revealed boost pads, specs, target modes, and telemetry", () => {
    const goldCrystal = state.crystals.find((c) => c.revealsBoost);
    assert.ok(goldCrystal, "stage3 should contain a golden crystal that reveals a boost pad");
    const gx = goldCrystal.gx;
    const gy = goldCrystal.gy;

    // Shatter golden crystal -> reveals hidden boost pad at (gx, gy)
    damageCrystal(goldCrystal, 99999, null);
    assert.equal(state.grid[gy][gx], 3);

    const tower = placeTower("prism", gx, gy);
    assert.ok(tower);
    assert.equal(tower.boosted, true);
    upgradeTower(tower.id);
    upgradeTower(tower.id);
    specializeTower(tower.id, "a");
    cycleTargetMode(tower.id);
    tower.kills = 7;
    tower.totalDmg = 12345;
    state.runStats.totalDmg = 12345;
    state.coreHp = 16;
    state.score = 1850;
    state.kills = 7;
    state.speed = 2;
    state.orbitalCd = 14;
    state.overdriveCd = 9;
    state.wave = 3;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];

    // Clearing intermediate wave creates checkpoint
    stepSimulation(0.016);
    const postClearScore = state.score;
    const postClearOrbitalCd = state.orbitalCd;
    const postClearOverdriveCd = state.overdriveCd;
    const postClearTowerDmg = tower.totalDmg;
    const postClearTotalDmg = state.runStats.totalDmg;
    assert.ok(postClearScore > 1850, "clearing wave should add wave bonus score");
    assert.ok(postClearTotalDmg >= 12345);
    assert.equal(hasCheckpoint(), true);
    const saved = loadCheckpoint();
    assert.equal(saved.mapId, "stage3");
    assert.equal(saved.wave, 3);
    assert.equal(saved.towers.length, 1);

    // Simulate page reload into a clean runtime state on stage1
    resetGame("stage1");
    const ok = restoreCheckpoint(saved);
    assert.equal(ok, true);
    assert.equal(state.mapId, "stage3");
    assert.equal(state.wave, 3);
    assert.equal(state.coreHp, 16);
    assert.equal(state.score, postClearScore);
    assert.equal(state.kills, 7);
    assert.equal(state.speed, 2);
    assert.equal(state.orbitalCd, postClearOrbitalCd);
    assert.equal(state.overdriveCd, postClearOverdriveCd);
    assert.equal(state.grid[gy][gx], 3);
    assert.equal(state.towers.length, 1);
    assert.equal(state.towers[0].type, "prism");
    assert.equal(state.towers[0].level, 3);
    assert.equal(state.towers[0].spec, "a");
    assert.equal(state.towers[0].boosted, true);
    assert.equal(state.towers[0].targetMode, "strong");
    assert.equal(state.towers[0].kills, 7);
    assert.equal(state.towers[0].totalDmg, postClearTowerDmg);
    assert.equal(state.runStats.totalDmg, postClearTotalDmg);
  });

  it("clears checkpoints on campaign victory, defeat, resetGame, and clearSaveData, and re-creates on Endless entry", () => {
    state.wave = 2;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    stepSimulation(0.016);
    assert.equal(hasCheckpoint(), true);

    // Campaign victory clears checkpoint
    state.wave = state.totalWaves;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    stepSimulation(0.016);
    assert.equal(state.victoryShown, true);
    assert.equal(hasCheckpoint(), false);

    // Entering Endless Mode re-enables checkpoint saving
    state.endless = true;
    assert.equal(saveCheckpointIfEligible(), true);
    assert.equal(hasCheckpoint(), true);

    // Defeat clears checkpoint
    state.waveActive = true;
    state.coreHp = 1;
    const pts = state.pathsPx[0];
    spawnEnemy("scout", 0, state.wave, {
      segIndex: pts.length - 2,
      x: pts[pts.length - 1].x - 1,
      y: pts[pts.length - 1].y,
      progress: 500
    });
    assert.equal(stepEnemies(0.1), true);
    assert.equal(state.gameOver, true);
    assert.equal(hasCheckpoint(), false);

    // resetGame & clearSaveData also clear checkpoints
    resetGame("stage1");
    state.wave = 1;
    assert.equal(saveCheckpointIfEligible(), true);
    assert.equal(hasCheckpoint(), true);
    resetGame("stage1");
    assert.equal(hasCheckpoint(), false);

    state.wave = 1;
    assert.equal(saveCheckpointIfEligible(), true);
    assert.equal(hasCheckpoint(), true);
    clearSaveData();
    assert.equal(hasCheckpoint(), false);
  });

  it("selects smart frontier boot stage from saved progress", () => {
    // Fresh save -> stage1
    assert.equal(getRecommendedBootStageId(), "stage1");

    // Prologue seen without stars -> lastStageId
    saveData.story.prologueSeen = true;
    saveData.lastStageId = "stage5";
    assert.equal(getRecommendedBootStageId(), "stage5");

    // Cleared stages 1-3 -> recommends frontier stage4
    saveData.stars = { stage1: 3, stage2: 2, stage3: 1 };
    assert.equal(getRecommendedBootStageId(), "stage4");

    // All 12 stages cleared -> resumes lastStageId
    saveData.stars = Object.fromEntries(STAGES.map((s) => [s.id, 3]));
    saveData.lastStageId = "stage11";
    assert.equal(getRecommendedBootStageId(), "stage11");
  });

  it("tracks non-overkill effective damage across shields and HP, preserves soldMvp, and supports orbital MVP fallback", () => {
    assert.equal(formatCompactNum(950), "950");
    assert.equal(formatCompactNum(12345), "12.3k");
    assert.equal(formatCompactNum(1234567), "1.23M");

    const rail = placeTower("railgun", 0, 0);
    const vulcan = placeTower("vulcan", 1, 0);
    const scout = spawnEnemy("scout", 0, 1, { segIndex: 0, x: 100, y: 120, progress: 1 });
    const fullHp = scout.maxHp;
    // Deal massive overkill true damage -> counts only actual HP removed
    damageEnemy(scout, 520, 1.0, rail);
    assert.equal(rail.totalDmg, fullHp);
    assert.equal(state.runStats.totalDmg, fullHp);

    // Shield + HP damage both count toward effective totalDmg without overkill
    const sh = spawnEnemy("shielder", 0, 1, { segIndex: 0, x: 140, y: 120, progress: 2 });
    sh.shield = 40;
    sh.maxShield = 40;
    sh.hp = 60;
    sh.maxHp = 60;
    damageEnemy(sh, 500, 1.0, vulcan);
    assert.equal(vulcan.totalDmg, 100);
    assert.equal(state.runStats.totalDmg, fullHp + 100);

    // Selling the highest-damage tower preserves it as soldMvp
    const soldId = vulcan.id;
    sellTower(soldId);
    assert.ok(state.runStats.soldMvp);
    assert.equal(state.runStats.soldMvp.type, "vulcan");
    assert.equal(state.runStats.soldMvp.totalDmg, 100);
    const summary1 = getRunTelemetrySummary();
    assert.equal(summary1.totalDmg, fullHp + 100);
    assert.equal(summary1.mvp.isOrbital, false);
    assert.equal(summary1.mvp.type, "vulcan");
    assert.equal(summary1.mvp.totalDmg, 100);

    // Orbital strike fallback MVP when no tower dealt damage
    resetGame("stage3");
    const target = spawnEnemy("bastion", 0, 1, { segIndex: 0, x: 200, y: 200, progress: 1 });
    target.hp = 120;
    target.maxHp = 120;
    target.shield = 0;
    triggerOrbitalStrike(200, 200);
    stepOrbitalStrikes(ORBITAL_DELAY + 0.1);
    const summary2 = getRunTelemetrySummary();
    assert.equal(summary2.totalDmg, 120);
    assert.equal(summary2.mvp.isOrbital, true);
    assert.equal(summary2.mvp.sharePct, 100);
  });
});

describe("Phase 6: Act III Stages, Beacon Support Tower & Abyssal Overlord", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage13");
    state.gold = 20000;
    registerUiHooks({
      onRadio: () => {},
      onToast: () => {},
      onUiUpdate: () => {},
      onCodexRefresh: () => {},
      onEndOverlay: () => {},
      onResetDom: () => {},
      onRender: () => {}
    });
  });

  it("applies Beacon passive aura non-stacking dmg/rate buffs and Spec A range + blizzard freeze immunity", () => {
    resetGame("stage5");
    state.gold = 20000;

    const vulcan = placeTower("vulcan", 1, 0);
    const beacon1 = placeTower("beacon", 0, 0);
    assert.ok(vulcan && beacon1);

    // Lv.1 Beacon aura: +10% dmg, -10% rate
    const vBase = TOWER_DEFS.vulcan.levels[0];
    let vStats = getTowerStats(vulcan);
    assert.equal(vStats.auraBuffed, true);
    assert.equal(vStats.dmg, Math.round(vBase.dmg * 1.10));
    assert.equal(vStats.rate, +(vBase.rate * (1 - 0.10)).toFixed(3));

    // Duplicate Lv.1 Beacon within auraRange must NOT stack
    const beacon2 = placeTower("beacon", 2, 0);
    assert.ok(beacon2);
    const aura = getBeaconAuraForTower(vulcan);
    assert.equal(aura.dmgBonus, 0.10);
    assert.equal(aura.rateBonus, 0.10);
    vStats = getTowerStats(vulcan);
    assert.equal(vStats.dmg, Math.round(vBase.dmg * 1.10));
    assert.equal(vStats.rate, +(vBase.rate * (1 - 0.10)).toFixed(3));

    // Upgrade beacon1 to Lv.3 + Spec A (beacon_command): +26% dmg, -22% rate, +12% range, freeze immune
    assert.equal(upgradeTower(beacon1.id), true);
    assert.equal(upgradeTower(beacon1.id), true);
    assert.equal(specializeTower(beacon1.id, "a"), true);

    // Activate blizzard on stage5 -> both vulcan (covered by aura) and beacon1 (spec A) ignore 1.15x slowdown
    state.weatherActive = true;
    const cmdStats = getTowerStats(vulcan);
    assert.equal(cmdStats.dmg, Math.round(vBase.dmg * (1 + 0.26)));
    assert.equal(cmdStats.range, Math.round(vBase.range * (1 + 0.12)));
    assert.equal(cmdStats.rate, +(vBase.rate * (1 - 0.22)).toFixed(3));

    const b1Stats = getTowerStats(beacon1);
    // beacon2 (Lv.1) gives beacon1 -10% rate, and beacon1 Spec A is immune to blizzard 1.15x slowdown
    assert.equal(b1Stats.rate, +(TOWER_DEFS.beacon.specs.a.rate * (1 - 0.10)).toFixed(3));
  });

  it("fires Beacon active pulse to strip stealth, amplify tower/orbital damage via markPct, and apply Spec B shield strip + slow", () => {
    const beacon = placeTower("beacon", 0, 0);
    const vulcan = placeTower("vulcan", 1, 0);
    assert.ok(beacon && vulcan);

    const ph = spawnEnemy("phantom", 0, 1, { segIndex: 0, x: beacon.x + 60, y: beacon.y, progress: 10 });
    ph.hp = 5000;
    ph.maxHp = 5000;
    ph.shield = 0;
    ph.maxShield = 0;
    ph.phaseTimer = 1.5;
    ph.exposeTimer = 0;

    fireTower(beacon, ph, getTowerStats(beacon));
    assert.equal(ph.phaseTimer, 0);
    assert.ok(ph.exposeTimer >= 3.0);
    assert.ok(ph.markTimer >= 3.5);
    assert.equal(ph.markPct, 0.15);

    // Subsequent tower damage amplified by +15%
    const hpAfterPulse = ph.hp;
    const towerHit = damageEnemy(ph, 100, 1.0, vulcan);
    assert.ok(Math.abs(towerHit - 115) < 0.01, `expected marked tower hit 115, got ${towerHit}`);
    assert.ok(Math.abs((hpAfterPulse - ph.hp) - 115) < 0.01);

    // Subsequent orbital damage amplified by +15%
    ph.hp = 5000;
    state.wave = 1;
    triggerOrbitalStrike(ph.x, ph.y);
    stepOrbitalStrikes(ORBITAL_DELAY + 0.1);
    const expectedOrbital = (180 + 1 * 28) * 1.15;
    assert.ok(Math.abs((5000 - ph.hp) - expectedOrbital) < 0.01, `expected marked orbital dmg ${expectedOrbital}, got ${5000 - ph.hp}`);

    // Spec B: beacon_breaker strips 140 shield, applies 35% mark, and slows enemies
    assert.equal(upgradeTower(beacon.id), true);
    assert.equal(upgradeTower(beacon.id), true);
    assert.equal(specializeTower(beacon.id, "b"), true);

    const sh = spawnEnemy("shielder", 0, 1, { segIndex: 0, x: beacon.x + 70, y: beacon.y, progress: 5 });
    sh.shield = 500;
    sh.maxShield = 500;
    sh.hp = 1000;
    fireTower(beacon, sh, getTowerStats(beacon));
    // 140 shieldStrip + (76 * 2.2) shield damage from true damage hit = 307.2 total shield removed
    const expectedShieldLost = 140 + TOWER_DEFS.beacon.specs.b.dmg * 2.2;
    assert.ok(Math.abs((500 - sh.shield) - expectedShieldLost) < 0.01);
    assert.equal(sh.markPct, 0.35);
    assert.equal(sh.slowPct, 0.28);
    assert.ok(sh.slowTimer >= 1.3);
  });

  it("enforces Overlord slow resistance, shield pulse + phantom summon, ACT3_FINALE_SCENE unlock & HiDPI renders", () => {
    const ov = spawnEnemy("overlord", 0, 1);
    assert.ok(ov);
    ov.slowPct = 0.68;
    ov.slowTimer = 3.0;
    ov.overlordTimer = 10; // isolate movement check first
    const x0 = ov.x;
    const y0 = ov.y;
    stepEnemies(0.5);
    const distMoved = Math.hypot(ov.x - x0, ov.y - y0);
    const expectedDist = ov.speed * (1 - 0.35) * 0.5;
    assert.ok(Math.abs(distMoved - expectedDist) < 0.05, `Overlord moved ${distMoved}, expected <=35% slow dist ${expectedDist}`);

    // Singularity shield pulse + rift phantom summon
    const ally = spawnEnemy("bastion", 0, 1, { segIndex: 0, x: ov.x + 40, y: ov.y, progress: 2 });
    ally.shield = 0;
    ally.maxShield = 0;
    ov.overlordTimer = 0.05;
    stepEnemies(0.1);
    assert.ok(ov.overlordTimer > 3.5);
    assert.ok(ally.shield > 0, "Overlord pulse should grant shield to nearby allies");
    const summoned = state.enemies.find((e) => e.type === "phantom" && e.reward === 4 && e.maxShield === 0);
    assert.ok(summoned, "Overlord should summon a rift phantom minion");

    // ACT3_FINALE_SCENE unlock & archive data
    assert.equal(ACT3_FINALE_SCENE.sceneArt, "abyss_singularity");
    markAct3FinaleSeen();
    assert.equal(saveData.story.act3FinaleSeen, true);
    const archive = getStoryArchiveData();
    const act3Entry = archive.theaterItems.find((item) => item.key === "act3_finale");
    assert.ok(act3Entry && act3Entry.unlocked === true);
    assert.ok(getUnlockedStoryCount() >= 1);

    // Headless HiDPI render of abyss_singularity banner & overlord portrait
    const prevWindow = globalThis.window;
    globalThis.window = { devicePixelRatio: 2 };
    try {
      const grad = { addColorStop() {} };
      const noop = () => {};
      const ctx = {
        setTransform: noop, clearRect: noop, save: noop, restore: noop, translate: noop, scale: noop,
        fillRect: noop, strokeRect: noop, beginPath: noop, moveTo: noop, lineTo: noop, closePath: noop,
        arc: noop, ellipse: noop, fill: noop, stroke: noop, fillText: noop, setLineDash: noop,
        createLinearGradient: () => grad, createRadialGradient: () => grad
      };
      const banner = { width: 560, height: 116, dataset: {}, getContext: () => ctx };
      renderStoryBannerArt(banner, "abyss_singularity", null);
      assert.equal(banner.width, 1120);
      assert.equal(banner.height, 232);

      const portrait = { width: 64, height: 64, dataset: {}, getContext: () => ctx };
      renderEnemyPortrait(portrait, "overlord", false);
      renderEnemyPortrait(portrait, "overlord", true);
      assert.equal(portrait.width, 128);
      assert.equal(portrait.height, 128);
    } finally {
      if (prevWindow === undefined) delete globalThis.window;
      else globalThis.window = prevWindow;
    }
  });
});

describe("Phase 6: Commander Tech Tree & Core Energy Shield", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage1");
    registerUiHooks({
      onRadio: () => {},
      onToast: () => {},
      onUiUpdate: () => {},
      onCodexRefresh: () => {},
      onEndOverlay: () => {},
      onResetDom: () => {},
      onRender: () => {}
    });
  });

  it("tracks star budget math, upgradeTechNode, resetTechTree, and purist setTechDisabled suppression", () => {
    assert.equal(getTotalStars(), 0);
    assert.equal(getSpentTechStars(), 0);
    assert.equal(getAvailableTechStars(), 0);
    assert.equal(upgradeTechNode("supply_drop").ok, false);

    saveData.stars = { stage1: 3, stage2: 3 };
    assert.equal(getTotalStars(), 6);
    assert.equal(getAvailableTechStars(), 6);

    const r1 = upgradeTechNode("supply_drop");
    assert.equal(r1.ok, true);
    assert.equal(r1.rank, 1);
    assert.equal(getSpentTechStars(), 1);
    assert.equal(getAvailableTechStars(), 5);

    assert.equal(upgradeTechNode("supply_drop").ok, true); // cost 2 -> spent 3
    assert.equal(upgradeTechNode("supply_drop").ok, true); // cost 2 -> spent 5
    assert.equal(getTechNodeRank("supply_drop"), 3);
    assert.equal(getSpentTechStars(), 5);
    assert.equal(getAvailableTechStars(), 1);
    assert.equal(upgradeTechNode("supply_drop").ok, false); // rank 4 costs 3 > 1

    setTechDisabled(true);
    assert.equal(isTechSuppressed(), true);
    assert.equal(getActiveTechEffects().startGoldBonus, 0);

    setTechDisabled(false);
    assert.equal(isTechSuppressed(), false);
    assert.equal(getActiveTechEffects().startGoldBonus, 90);

    resetTechTree();
    for (const node of TECH_NODES) {
      assert.equal(getTechNodeRank(node.id), 0);
    }
    assert.equal(getSpentTechStars(), 0);
    assert.equal(getAvailableTechStars(), 6);
  });

  it("applies supply_drop and aegis_core in applyPreBattleLoadout and absorbs breaches without losing 3-star rating", () => {
    saveData.stars = { stage1: 3, stage2: 3, stage3: 3, stage4: 3 }; // 12 stars
    assert.equal(upgradeTechNode("supply_drop").ok, true);
    assert.equal(upgradeTechNode("supply_drop").ok, true); // rank 2 -> +55 gold (3 stars)
    assert.equal(upgradeTechNode("aegis_core").ok, true);
    assert.equal(upgradeTechNode("aegis_core").ok, true); // rank 2 -> +4 coreShield (3 stars)

    resetGame("stage1");
    assert.equal(state.gold, 260 + 55);
    assert.equal(state.coreShield, 4);
    assert.equal(state.maxCoreShield, 4);
    assert.equal(state.coreHp, MAX_CORE_HP);

    // Core breach absorbed fully by coreShield
    const pts = state.pathsPx[0];
    spawnEnemy("bastion", 0, 1, {
      segIndex: pts.length - 2,
      x: pts[pts.length - 1].x - 1,
      y: pts[pts.length - 1].y,
      progress: 500
    });
    assert.equal(stepEnemies(0.1), false);
    assert.equal(state.coreShield, 2);
    assert.equal(state.coreHp, MAX_CORE_HP);

    // Clearing campaign with full coreHp after shield absorbed breach preserves 3★
    saveData.stars.stage1 = 0;
    state.wave = state.totalWaves;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    stepSimulation(0.016);
    assert.equal(saveData.stars.stage1, 3);

    // Overflow breach damage spills into coreHp once coreShield hits 0
    state.gameOver = false;
    state.victoryShown = false;
    state.coreShield = 2;
    state.coreHp = 20;
    spawnEnemy("titan", 0, 1, {
      segIndex: pts.length - 2,
      x: pts[pts.length - 1].x - 1,
      y: pts[pts.length - 1].y,
      progress: 500
    });
    stepEnemies(0.1);
    assert.equal(state.coreShield, 0);
    assert.equal(state.coreHp, 17);
  });

  it("applies orbital_calibration, overdrive_capacitor, crystal_refinery, and tactical_engineering tech effects", () => {
    saveData.stars = Object.fromEntries(STAGES.slice(0, 11).map((s) => [s.id, 3])); // 33 stars
    for (const id of ["orbital_calibration", "overdrive_capacitor", "crystal_refinery", "tactical_engineering"]) {
      for (let r = 0; r < 4; r++) {
        assert.equal(upgradeTechNode(id).ok, true, `${id} rank ${r + 1}`);
      }
    }

    resetGame("stage1");
    state.gold = 5000;

    // 1. Orbital calibration rank 4 (+65% dmg, -6.0s cd)
    assert.equal(triggerOrbitalStrike(200, 200), true);
    assert.equal(state.orbitalCd, ORBITAL_COOLDOWN - 6.0);
    assert.equal(state.orbitalStrikes[0].dmg, Math.round((180 + 1 * 28) * 1.65));

    // 2. Overdrive capacitor rank 4 (+3.0s duration, -6.0s cd)
    assert.equal(triggerOverdrive(), true);
    assert.equal(state.overdriveTimer, OVERDRIVE_DURATION + 3.0);
    assert.equal(state.overdriveCd, OVERDRIVE_COOLDOWN - 6.0);

    // 3. Crystal refinery rank 4 (+85% crystal dmg & gold yield)
    const crystal = state.crystals[0];
    const startCryHp = crystal.hp;
    const goldBeforeCry = state.gold;
    damageCrystal(crystal, 100, null);
    assert.equal(startCryHp - crystal.hp, Math.round(100 * 1.85));
    damageCrystal(crystal, 99999, null);
    assert.equal(state.gold, goldBeforeCry + Math.round(crystal.reward * 1.85));

    // 4. Tactical engineering rank 4 (+16% boost pad dmg, +13% sell refund = 88%)
    const boosted = placeTower("vulcan", 6, 5);
    assert.ok(boosted && boosted.boosted);
    assert.equal(getTowerStats(boosted).dmg, Math.round(TOWER_DEFS.vulcan.levels[0].dmg * (1.25 + 0.16)));
    const refund = sellTower(boosted.id);
    assert.equal(refund, Math.round(boosted.invested * (SELL_RATIO + 0.13)));
  });
});

describe("Phase 6: Tactical Mutators & Deterministic Daily Raid", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage1");
    registerUiHooks({
      onRadio: () => {},
      onToast: () => {},
      onUiUpdate: () => {},
      onCodexRefresh: () => {},
      onEndOverlay: () => {},
      onResetDom: () => {},
      onRender: () => {}
    });
  });

  it("generates deterministic Daily Raid specs and suppresses Tech Tree during Daily Raid runs", () => {
    const spec1 = getDailyChallengeSpec("2026-12-28");
    const spec2 = getDailyChallengeSpec("2026-12-28");
    assert.deepEqual(spec1, spec2);
    assert.equal(spec1.dateKey, "2026-12-28");
    assert.equal(spec1.mutatorIds.length, 2);
    assert.notEqual(spec1.mutatorIds[0], spec1.mutatorIds[1]);
    assert.ok(STAGES.slice(3).some((s) => s.id === spec1.stageId));
    assert.ok(typeof spec1.codename === "string" && spec1.codename.length > 0);

    const m1 = MUTATOR_MAP[spec1.mutatorIds[0]];
    const m2 = MUTATOR_MAP[spec1.mutatorIds[1]];
    assert.equal(spec1.scoreMult, +(1 + m1.scoreBonus + m2.scoreBonus + 0.20).toFixed(2));

    // Tech Tree must be suppressed in Daily Raid even if unlocked & enabled
    saveData.stars = { stage1: 3, stage2: 3, stage3: 3 };
    upgradeTechNode("supply_drop");
    assert.equal(isTechSuppressed(), false);

    resetGame(spec1.stageId, { dailyKey: spec1.dateKey, mutators: spec1.mutatorIds });
    assert.equal(isTechSuppressed(), true);
    assert.equal(getActiveTechEffects().startGoldBonus, 0);
  });

  it("applies all 6 mutators' exact stat, economy, cooldown, coreHpCap, and scoreMult modifiers", () => {
    // Prepare aegis_core rank 4 (+8 shield) to verify fragile_core coreShieldMult: 0.5
    saveData.stars = { stage1: 3, stage2: 3, stage3: 3 };
    for (let i = 0; i < 4; i++) upgradeTechNode("aegis_core");

    // 1. ironclad: +20% HP, +6 armor, +20% score
    resetGame("stage1", { mutators: ["ironclad"] });
    assert.equal(getCombinedMutatorEffects().scoreMult, 1.20);
    const ironE = spawnEnemy("walker", 0, 1);
    assert.equal(ironE.maxHp, Math.round(ENEMY_DEFS.walker.hp * 1.20));
    assert.equal(ironE.armor, ENEMY_DEFS.walker.armor + 6);

    // 2. blitz: +20% speed, -15% spawn gap, +20% score
    resetGame("stage1", { mutators: ["blitz"] });
    assert.equal(getCombinedMutatorEffects().scoreMult, 1.20);
    const blitzE = spawnEnemy("scout", 0, 1);
    assert.equal(blitzE.speed, ENEMY_DEFS.scout.speed * 1.20);
    startNextWave(false);
    assert.equal(state.spawnQueue[0].delay, +(0.72 * 0.85).toFixed(3));

    // 3. austerity: -25% start gold, -15% kill gold, +25% score
    resetGame("stage1", { mutators: ["austerity"] });
    assert.equal(getCombinedMutatorEffects().scoreMult, 1.25);
    assert.equal(state.gold, Math.round(STAGES[0].startGold * 0.75));
    const austE = spawnEnemy("walker", 0, 1);
    assert.equal(austE.reward, Math.max(1, Math.round(ENEMY_DEFS.walker.reward * 0.85)));

    // 4. phase_surge: +25% maxHp as shield, +20% score
    resetGame("stage1", { mutators: ["phase_surge"] });
    assert.equal(getCombinedMutatorEffects().scoreMult, 1.20);
    const surgeE = spawnEnemy("scout", 0, 1);
    assert.equal(surgeE.maxShield, Math.round(surgeE.maxHp * 0.25));

    // 5. emp_interference: +45% skill cooldowns, +15% score
    resetGame("stage1", { mutators: ["emp_interference"] });
    assert.equal(getCombinedMutatorEffects().scoreMult, 1.15);
    triggerOrbitalStrike(200, 200);
    assert.equal(state.orbitalCd, +(ORBITAL_COOLDOWN * 1.45).toFixed(2));
    triggerOverdrive();
    assert.equal(state.overdriveCd, +(OVERDRIVE_COOLDOWN * 1.45).toFixed(2));

    // 6. fragile_core: coreHpCap = 10, coreShield halved, +30% score
    resetGame("stage1", { mutators: ["fragile_core"] });
    assert.equal(getCombinedMutatorEffects().scoreMult, 1.30);
    assert.equal(state.maxCoreHp, 10);
    assert.equal(state.coreHp, 10);
    assert.equal(state.maxCoreShield, 4);
    assert.equal(state.coreShield, 4);

    // Combined mutators + Daily bonus (+20%)
    const combined = getCombinedMutatorEffects(["ironclad", "fragile_core"], true);
    assert.equal(combined.scoreMult, 1.70);
  });

  it("records Daily Raid clears/best score and unlocks medal_daily_vanguard and medal_contract_victor", () => {
    const spec = getDailyChallengeSpec("2026-12-28");
    resetGame(spec.stageId, { dailyKey: spec.dateKey, mutators: [] });
    state.score = 15400;
    state.wave = state.totalWaves;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    stepSimulation(0.016);

    assert.equal(saveData.dailyClears, 1);
    assert.equal(saveData.lastDailyClearKey, "2026-12-28");
    assert.ok(saveData.dailyBestScore >= 15400);
    assert.equal(saveData.medals.medal_daily_vanguard, true);
    assert.equal(saveData.contractClears, 0);
    assert.equal(!!saveData.medals.medal_contract_victor, false);

    // Clearing with >= 2 mutators records contractClears and unlocks medal_contract_victor
    resetGame("stage1", { mutators: ["ironclad", "blitz"] });
    state.wave = state.totalWaves;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    stepSimulation(0.016);

    assert.equal(saveData.contractClears, 1);
    assert.equal(saveData.medals.medal_contract_victor, true);
  });
});

describe("Phase 6: Battlefield QoL & 0xB6 SaveCode + Checkpoint Round-Trip", () => {
  beforeEach(() => {
    clearSaveData();
    resetGame("stage1");
    state.gold = 20000;
    registerUiHooks({
      onRadio: () => {},
      onToast: () => {},
      onUiUpdate: () => {},
      onCodexRefresh: () => {},
      onEndOverlay: () => {},
      onResetDom: () => {},
      onRender: () => {}
    });
  });

  it("governs canCallWaveEarly, dynamic getEarlyWaveBonus, and mutator-scaled getWaveIntel", () => {
    assert.equal(canCallWaveEarly(), false);

    startNextWave(false);
    assert.equal(canCallWaveEarly(), false); // spawnQueue still has enemies
    state.spawnQueue = [];
    assert.equal(canCallWaveEarly(), true);

    assert.equal(getEarlyWaveBonus(), 27); // 25 + min(55, 0*5 + 1*2)
    for (let i = 0; i < 4; i++) spawnEnemy("scout", 0, 1);
    assert.equal(getEarlyWaveBonus(), 47); // 25 + min(55, 4*5 + 2)
    for (let i = 0; i < 12; i++) spawnEnemy("scout", 0, 1);
    assert.equal(getEarlyWaveBonus(), 80); // capped at 25 + 55

    // Final campaign wave blocks early wave call; endless mode allows it
    state.wave = state.totalWaves;
    state.endless = false;
    assert.equal(canCallWaveEarly(), false);
    state.endless = true;
    assert.equal(canCallWaveEarly(), true);

    // Wave intel masks unseen enemies and scales seen enemies by mutators
    clearSaveData();
    resetGame("stage1", { mutators: ["ironclad", "blitz", "phase_surge"] });
    const masked = getWaveIntel(1);
    assert.equal(masked[0].known, false);
    assert.equal(masked[0].name, "未知敌军");

    spawnEnemy("scout", 0, 1); // discovers scout
    const revealed = getWaveIntel(1);
    const expectedHp = Math.round(ENEMY_DEFS.scout.hp * waveHpMultiplier(1) * 1.20);
    assert.equal(revealed[0].known, true);
    assert.equal(revealed[0].name, ENEMY_DEFS.scout.name);
    assert.equal(revealed[0].hp, expectedHp);
    assert.equal(revealed[0].shield, Math.round(expectedHp * 0.25));
    assert.equal(revealed[0].armor, ENEMY_DEFS.scout.armor + 6);
    assert.equal(revealed[0].speed, Math.round(ENEMY_DEFS.scout.speed * 1.20));
  });

  it("ranks active towers, sold towers, and Orbital Strike in getTowerDamageBreakdown", () => {
    const rail = placeTower("railgun", 0, 0);
    const vulcan = placeTower("vulcan", 1, 0);
    const prism = placeTower("prism", 2, 0);
    rail.totalDmg = 500;
    rail.kills = 2;
    vulcan.totalDmg = 900;
    vulcan.kills = 6;
    prism.totalDmg = 200;
    prism.kills = 1;
    state.runStats.orbitalDmg = 650;
    state.runStats.totalDmg = 2250;

    sellTower(vulcan.id);

    const breakdown = getTowerDamageBreakdown(5);
    assert.equal(breakdown.length, 4);
    assert.equal(breakdown[0].isSold, true);
    assert.equal(breakdown[0].type, "vulcan");
    assert.equal(breakdown[0].totalDmg, 900);
    assert.equal(breakdown[0].kills, 6);
    assert.equal(breakdown[1].isOrbital, true);
    assert.equal(breakdown[1].totalDmg, 650);
    assert.equal(breakdown[2].isSold, false);
    assert.equal(breakdown[2].type, "railgun");
    assert.equal(breakdown[2].totalDmg, 500);
    assert.equal(breakdown[3].type, "prism");
    assert.equal(breakdown[3].totalDmg, 200);
  });

  it("round-trips Phase 6 checkpoint fields including 3x speed, coreShield, maxCoreHp, activeMutators, dailyChallengeKey, and soldTowers", () => {
    resetGame("stage13", { dailyKey: "2026-12-28", mutators: ["fragile_core", "ironclad"] });
    state.gold = 20000;
    state.speed = 3;
    state.coreShield = 3;
    state.maxCoreShield = 4;

    const soldOne = placeTower("vulcan", 0, 0);
    soldOne.totalDmg = 1450;
    soldOne.kills = 8;
    state.runStats.totalDmg = 1450;
    sellTower(soldOne.id);

    const keeper = placeTower("beacon", 1, 0);
    keeper.totalDmg = 320;
    state.runStats.totalDmg += 320;

    state.wave = 4;
    state.waveActive = true;
    state.spawnQueue = [];
    state.enemies = [];
    stepSimulation(0.016);

    assert.equal(hasCheckpoint(), true);
    const saved = loadCheckpoint();
    resetGame("stage1");
    assert.equal(restoreCheckpoint(saved), true);

    assert.equal(state.mapId, "stage13");
    assert.equal(state.speed, 3);
    assert.equal(state.coreShield, 3);
    assert.equal(state.maxCoreShield, 4);
    assert.equal(state.maxCoreHp, 10);
    assert.equal(state.coreHp, 10);
    assert.deepEqual(state.activeMutators, ["fragile_core", "ironclad"]);
    assert.equal(state.dailyChallengeKey, "2026-12-28");
    assert.equal(state.runStats.soldTowers.length, 1);
    assert.equal(state.runStats.soldTowers[0].totalDmg, 1450);

    const bd = getTowerDamageBreakdown(5);
    assert.equal(bd[0].isSold, true);
    assert.equal(bd[0].totalDmg, 1450);
  });

  it("round-trips 0xB6 save codes across 16 stages (48 stars), 11 enemies, 18 lore, 18 medals, tech tree, daily/contract stats & clamps star budgets", () => {
    saveData.stars = Object.fromEntries(STAGES.map((s) => [s.id, 3]));
    saveData.bestScore = { stage1: 4200, stage16: 88000 };
    saveData.endlessBestWave = { stage16: 42 };
    saveData.seenEnemies = Object.fromEntries(Object.keys(ENEMY_DEFS).map((id) => [id, true]));
    saveData.enemyKills = { scout: 600, titan: 15, overlord: 7 };
    saveData.medals = Object.fromEntries(MEDAL_DEFS.map((m) => [m.id, true]));
    saveData.story = {
      prologueSeen: true,
      epilogueSeen: true,
      finaleSeen: true,
      act3FinaleSeen: true,
      seenBriefings: { stage16: true },
      seenDebriefings: { stage16: true },
      unlockedLore: Object.fromEntries(LORE_ARCHIVES.map((l) => [l.id, true]))
    };
    saveData.tech = {
      supply_drop: 4,
      aegis_core: 3,
      orbital_calibration: 2,
      overdrive_capacitor: 1,
      crystal_refinery: 2,
      tactical_engineering: 4
    };
    saveData.techDisabled = true;
    saveData.dailyClears = 5;
    saveData.dailyBestScore = 54321;
    saveData.contractClears = 3;

    const code = encodeSaveCode();
    clearSaveData();
    const res = importSaveCode(code);
    assert.equal(res.ok, true);
    assert.equal(getTotalStars(), 48);
    assert.equal(saveData.stars.stage16, 3);
    assert.equal(saveData.bestScore.stage16, 88000);
    assert.equal(saveData.endlessBestWave.stage16, 42);
    assert.equal(saveData.seenEnemies.overlord, true);
    assert.equal(saveData.enemyKills.overlord, 7);
    assert.equal(saveData.story.act3FinaleSeen, true);
    assert.equal(saveData.story.seenBriefings.stage16, true);
    assert.equal(saveData.story.seenDebriefings.stage16, true);
    assert.equal(saveData.story.unlockedLore.lore_eternal_dawn, true);
    assert.equal(getUnlockedMedalCount(), 18);
    assert.equal(saveData.medals.medal_abyss_breaker, true);
    assert.equal(saveData.medals.medal_eternal_marshal, true);
    assert.equal(saveData.medals.medal_contract_victor, true);
    assert.equal(saveData.medals.medal_daily_vanguard, true);
    assert.equal(getTechNodeRank("supply_drop"), 4);
    assert.equal(getTechNodeRank("aegis_core"), 3);
    assert.equal(getTechNodeRank("orbital_calibration"), 2);
    assert.equal(getTechNodeRank("overdrive_capacitor"), 1);
    assert.equal(getTechNodeRank("crystal_refinery"), 2);
    assert.equal(getTechNodeRank("tactical_engineering"), 4);
    assert.equal(saveData.techDisabled, true);
    assert.equal(saveData.dailyClears, 5);
    assert.equal(saveData.dailyBestScore, 54321);
    assert.equal(saveData.contractClears, 3);

    // Star-budget clamping on import: 3 stars cannot fund rank-4 nodes (cost 8 each)
    clearSaveData();
    saveData.stars = { stage1: 3 };
    saveData.tech = { supply_drop: 4, aegis_core: 4 };
    const overBudgetCode = encodeSaveCode();

    clearSaveData();
    const clampedRes = importSaveCode(overBudgetCode);
    assert.equal(clampedRes.ok, true);
    assert.equal(getTotalStars(), 3);
    assert.equal(getSpentTechStars(), 3);
    assert.equal(getTechNodeRank("supply_drop"), 2);
    assert.equal(getTechNodeRank("aegis_core"), 0);
  });

  it("handles Phase 6 hotkeys (7, v, n, Escape) and isolates them while Codex modal is open (t closes)", () => {
    const makeMockModal = (initiallyHidden) => {
      const classes = new Set(initiallyHidden ? ["hidden"] : []);
      return {
        classList: {
          contains: (c) => classes.has(c),
          add: (c) => classes.add(c),
          remove: (c) => classes.delete(c)
        }
      };
    };

    const prevCodex = els.codexModal;
    const prevStage = els.stageModal;
    const prevStory = els.storyModal;
    const prevEnd = els.endOverlay;

    try {
      els.codexModal = makeMockModal(true);
      els.stageModal = makeMockModal(true);
      els.storyModal = makeMockModal(true);
      els.endOverlay = makeMockModal(true);

      state.selectedEnemyId = 999;
      state.waveIntelOpen = true;
      state.speed = 1;

      handleGlobalKeyDown({ key: "7", preventDefault() {} });
      assert.equal(state.selectedBuild, "beacon");
      assert.equal(state.selectedEnemyId, null);

      handleGlobalKeyDown({ key: "v", preventDefault() {} });
      assert.equal(state.speed, 2);
      handleGlobalKeyDown({ key: "v", preventDefault() {} });
      assert.equal(state.speed, 3);
      handleGlobalKeyDown({ key: "v", preventDefault() {} });
      assert.equal(state.speed, 1);

      assert.equal(state.wave, 0);
      assert.equal(state.waveActive, false);
      handleGlobalKeyDown({ key: "n", preventDefault() {} });
      assert.equal(state.wave, 1);
      assert.equal(state.waveActive, true);

      state.selectedEnemyId = 42;
      state.waveIntelOpen = true;
      handleGlobalKeyDown({ key: "Escape", preventDefault() {} });
      assert.equal(state.selectedBuild, null);
      assert.equal(state.selectedEnemyId, null);
      assert.equal(state.waveIntelOpen, false);

      // Modal isolation while Codex modal is open
      els.codexModal.classList.remove("hidden");
      handleGlobalKeyDown({ key: "7", preventDefault() {} });
      handleGlobalKeyDown({ key: "v", preventDefault() {} });
      assert.equal(state.selectedBuild, null);
      assert.equal(state.speed, 1);

      handleGlobalKeyDown({ key: "t", preventDefault() {} });
      assert.equal(els.codexModal.classList.contains("hidden"), true);
    } finally {
      els.codexModal = prevCodex;
      els.stageModal = prevStage;
      els.storyModal = prevStory;
      els.endOverlay = prevEnd;
    }
  });
});
