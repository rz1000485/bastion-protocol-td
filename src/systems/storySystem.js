import { STAGES } from "../data/stages.js";
import {
  CHARACTERS,
  PROLOGUE_SCENE,
  EPILOGUE_SCENE,
  FINALE_SCENE,
  ACT3_FINALE_SCENE,
  STAGE_STORIES,
  EVENT_RADIOS,
  LORE_ARCHIVES
} from "../data/story.js";
import { state } from "../core/state.js";
import { uiHooks } from "../core/hooks.js";
import {
  saveData,
  ensureStorySaveShape,
  persistSave,
  getTotalStars,
  getTotalKills,
  getUnlockedStoryCount,
  getTotalStoryCount
} from "../storage/saveManager.js";

export function evaluateLoreUnlocks({ silent = false } = {}) {
  const st = ensureStorySaveShape();
  const totalStars = getTotalStars();
  const unlockedNow = [];
  for (const item of LORE_ARCHIVES) {
    if (st.unlockedLore[item.id]) continue;
    const rule = item.unlockRule;
    if (!rule) continue;
    let met = false;
    if (rule.type === "prologue") {
      met = !!st.prologueSeen;
    } else if (rule.type === "stageClear") {
      met = (saveData.stars[rule.stageId] || 0) > 0 || !!st.seenDebriefings[rule.stageId];
    } else if (rule.type === "stars") {
      met = totalStars >= rule.count;
    }
    if (met) {
      st.unlockedLore[item.id] = true;
      unlockedNow.push(item);
      if (!silent && state.newlyUnlockedStory) {
        state.newlyUnlockedStory.add(item.id);
      }
    }
  }
  if (unlockedNow.length > 0) {
    persistSave();
    if (!silent) {
      uiHooks.onToast(`图鉴已解锁机密档案：${unlockedNow[0].code} ${unlockedNow[0].title}`);
      uiHooks.onCodexRefresh();
      uiHooks.onUiUpdate();
    }
  }
  return unlockedNow;
}

export function markPrologueSeen() {
  const st = ensureStorySaveShape();
  st.prologueSeen = true;
  persistSave();
  evaluateLoreUnlocks();
  uiHooks.onUiUpdate();
}

export function markBriefingSeen(stageId) {
  if (!stageId) return;
  const st = ensureStorySaveShape();
  st.seenBriefings[stageId] = true;
  persistSave();
  uiHooks.onUiUpdate();
}

export function markDebriefingSeen(stageId) {
  if (!stageId) return;
  const st = ensureStorySaveShape();
  st.seenDebriefings[stageId] = true;
  persistSave();
  evaluateLoreUnlocks();
  uiHooks.onUiUpdate();
}

export function markEpilogueSeen() {
  const st = ensureStorySaveShape();
  st.epilogueSeen = true;
  persistSave();
  evaluateLoreUnlocks();
  uiHooks.onUiUpdate();
}

export function markFinaleSeen() {
  const st = ensureStorySaveShape();
  st.finaleSeen = true;
  persistSave();
  evaluateLoreUnlocks();
  uiHooks.onUiUpdate();
}

export function markAct3FinaleSeen() {
  const st = ensureStorySaveShape();
  st.act3FinaleSeen = true;
  persistSave();
  evaluateLoreUnlocks();
  uiHooks.onUiUpdate();
  uiHooks.onCodexRefresh();
}

export function formatStoryLineText(text) {
  return String(text || "")
    .replaceAll("{totalStars}", String(getTotalStars()))
    .replaceAll("{totalKills}", String(getTotalKills()));
}

export function emitRadio(commObj) {
  if (!commObj || !commObj.text) return null;
  const char = CHARACTERS[commObj.speaker] || CHARACTERS.aura;
  const payload = {
    speaker: char.id,
    name: char.name,
    title: char.title,
    badge: char.badge,
    color: char.color,
    text: commObj.text
  };
  uiHooks.onRadio(payload);
  return payload;
}

export function triggerWaveStoryComms(stageId, waveNum) {
  const stageStory = STAGE_STORIES[stageId];
  const comm = stageStory && stageStory.waveComms ? stageStory.waveComms[waveNum] : null;
  if (!comm) return null;
  return emitRadio(comm);
}

export function triggerFirstEnemyRadio(typeId) {
  const comm = EVENT_RADIOS.firstEnemy ? EVENT_RADIOS.firstEnemy[typeId] : null;
  if (!comm) return null;
  return emitRadio(comm);
}

export function triggerWeatherRadio(weatherType) {
  if (!state.runFlags) state.runFlags = {};
  if (state.runFlags.weatherRadioShown) return null;
  const comm = EVENT_RADIOS.weather ? EVENT_RADIOS.weather[weatherType] : null;
  if (!comm) return null;
  state.runFlags.weatherRadioShown = true;
  return emitRadio(comm);
}

export function triggerGoldenCrystalRadio() {
  if (!state.runFlags) state.runFlags = {};
  if (state.runFlags.crystalRadioShown) return null;
  state.runFlags.crystalRadioShown = true;
  return emitRadio(EVENT_RADIOS.goldenCrystal);
}

export function triggerCoreLowRadio() {
  if (!state.runFlags) state.runFlags = {};
  if (state.runFlags.coreLowRadioShown) return null;
  state.runFlags.coreLowRadioShown = true;
  return emitRadio(EVENT_RADIOS.coreLow);
}

export function getStoryArchiveData() {
  const st = ensureStorySaveShape();
  const theaterItems = [
    {
      key: "prologue",
      title: PROLOGUE_SCENE.title,
      badge: "序章",
      unlocked: !!st.prologueSeen,
      canBriefing: false,
      canDebriefing: false,
      hint: "启动战役时自动播放"
    }
  ];

  for (const s of STAGES) {
    const story = STAGE_STORIES[s.id];
    const hasBriefing = !!st.seenBriefings[s.id];
    const hasDebriefing = !!st.seenDebriefings[s.id] || (saveData.stars[s.id] || 0) > 0;
    theaterItems.push({
      key: s.id,
      title: `第 ${s.code} 关 · ${s.name}`,
      badge: story ? story.chapter : `第 ${s.code} 章`,
      unlocked: hasBriefing || hasDebriefing,
      canBriefing: hasBriefing || hasDebriefing,
      canDebriefing: hasDebriefing,
      hint: `进入第 ${s.code} 关解锁战前简报，通关解锁战后通讯`
    });
    if (s.id === "stage8") {
      theaterItems.push({
        key: "epilogue",
        title: EPILOGUE_SCENE.title,
        badge: "第一幕终章",
        unlocked: !!st.epilogueSeen,
        canBriefing: false,
        canDebriefing: false,
        hint: "通关第 8 关「终焉星环」后解锁"
      });
    }
    if (s.id === "stage12") {
      theaterItems.push({
        key: "finale",
        title: FINALE_SCENE.title,
        badge: "大终章",
        unlocked: !!st.finaleSeen,
        canBriefing: false,
        canDebriefing: false,
        hint: "通关第 12 关「母巢王座」后解锁"
      });
    }
    if (s.id === "stage16") {
      theaterItems.push({
        key: "act3_finale",
        title: ACT3_FINALE_SCENE.title,
        badge: "第三幕终章",
        unlocked: Boolean(st.act3FinaleSeen || (saveData.stars.stage16 || 0) > 0),
        canBriefing: false,
        canDebriefing: false,
        hint: "通关第 16 关「深渊母核」后解锁"
      });
    }
  }

  const loreItems = LORE_ARCHIVES.map((item) => ({
    ...item,
    unlocked: !!st.unlockedLore[item.id],
    isNew: !!(state.newlyUnlockedStory && state.newlyUnlockedStory.has(item.id))
  }));

  return {
    theaterItems,
    loreItems,
    unlockedCount: getUnlockedStoryCount(),
    totalCount: getTotalStoryCount()
  };
}
