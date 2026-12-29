import { STORY_TYPE_MS } from "../config/constants.js";
import { MAPS } from "../data/stages.js";
import { CHARACTERS, PROLOGUE_SCENE, EPILOGUE_SCENE, FINALE_SCENE, ACT3_FINALE_SCENE, STAGE_STORIES } from "../data/story.js";
import { state } from "../core/state.js";
import { sound } from "../audio/SoundEngine.js";
import { ensureStorySaveShape } from "../storage/saveManager.js";
import {
  markPrologueSeen,
  markBriefingSeen,
  markDebriefingSeen,
  markEpilogueSeen,
  markFinaleSeen,
  markAct3FinaleSeen,
  formatStoryLineText
} from "../systems/storySystem.js";
import { renderCharacterAvatar, renderStoryBannerArt } from "../render/characterAvatarRenderer.js";
import { els } from "./dom.js";
import { enterModalPause, exitModalPauseIfClear } from "./modalPause.js";
import { updateUI } from "./hud.js";

let sceneQueue = [];
let currentScene = null;
let currentLineIdx = 0;
let fullLineText = "";
let typedLen = 0;
let typeTimer = null;
let onSequenceComplete = null;

export function isStoryModalOpen() {
  return !!(els.storyModal && !els.storyModal.classList.contains("hidden"));
}

function stopTypingTimer() {
  if (typeTimer !== null) {
    clearInterval(typeTimer);
    typeTimer = null;
  }
}

function markSceneRead(scene) {
  if (!scene) return;
  if (scene.id === "prologue") markPrologueSeen();
  else if (scene.id === "epilogue") markEpilogueSeen();
  else if (scene.id === "finale") markFinaleSeen();
  else if (scene.id === "act3_finale") markAct3FinaleSeen();
  else if (scene.id && scene.id.startsWith("briefing_")) markBriefingSeen(scene.stageId);
  else if (scene.id && scene.id.startsWith("debriefing_")) markDebriefingSeen(scene.stageId);
}

function updateProgressUi() {
  if (!els.storyProgress || !currentScene) return;
  const total = currentScene.lines.length;
  els.storyProgress.innerHTML = "";
  for (let i = 0; i < total; i++) {
    const dot = document.createElement("span");
    dot.className = `story-dot${i === currentLineIdx ? " active" : ""}`;
    els.storyProgress.appendChild(dot);
  }
  const counter = document.createElement("span");
  counter.className = "story-hint";
  counter.textContent = `${currentLineIdx + 1} / ${total} · Space/Enter 继续`;
  els.storyProgress.appendChild(counter);

  if (els.btnStoryNext) {
    const isLastLine = currentLineIdx >= total - 1;
    const hasMoreScenes = sceneQueue.length > 0;
    if (!isLastLine || hasMoreScenes) {
      els.btnStoryNext.textContent = isLastLine && hasMoreScenes ? "下一幕 →" : "继续 →";
    } else if (currentScene.id && currentScene.id.startsWith("briefing_")) {
      els.btnStoryNext.textContent = "开始部署";
    } else {
      els.btnStoryNext.textContent = "完成";
    }
  }
}

function renderCurrentLine() {
  stopTypingTimer();
  if (!currentScene || !currentScene.lines[currentLineIdx]) return;
  const line = currentScene.lines[currentLineIdx];
  const char = CHARACTERS[line.speaker] || CHARACTERS.aura;

  if (els.storyModal) {
    els.storyModal.style.setProperty("--story-accent", char.color);
  }
  if (els.storySpeakerName) els.storySpeakerName.textContent = char.name;
  if (els.storySpeakerRole) els.storySpeakerRole.textContent = `${char.title} · ${char.badge}`;
  if (els.storyAvatarCanvas) renderCharacterAvatar(els.storyAvatarCanvas, char.id);

  fullLineText = formatStoryLineText(line.text);
  typedLen = 0;
  if (els.storyText) els.storyText.textContent = "";
  updateProgressUi();

  typeTimer = setInterval(() => {
    typedLen = Math.min(fullLineText.length, typedLen + 1);
    if (els.storyText) els.storyText.textContent = fullLineText.slice(0, typedLen);
    if (typedLen % 3 === 1) sound.play("type");
    if (typedLen >= fullLineText.length) {
      stopTypingTimer();
    }
  }, STORY_TYPE_MS);
}

function startNextScene() {
  currentScene = sceneQueue.shift() || null;
  if (!currentScene) {
    closeStoryModalInternal();
    return;
  }
  currentLineIdx = 0;
  if (els.storyTag) els.storyTag.textContent = currentScene.tag || "战术通讯";
  if (els.storyTitle) els.storyTitle.textContent = currentScene.title || "";
  if (els.storyBannerCanvas) {
    const stageDef = currentScene.stageId ? MAPS[currentScene.stageId] : null;
    renderStoryBannerArt(els.storyBannerCanvas, currentScene.sceneArt, stageDef);
  }
  if (currentScene.id === "epilogue" || currentScene.id === "finale" || currentScene.id === "act3_finale") {
    sound.play("fanfare");
  } else {
    sound.play("radio");
  }
  renderCurrentLine();
}

function closeStoryModalInternal() {
  stopTypingTimer();
  const cb = onSequenceComplete;
  onSequenceComplete = null;
  currentScene = null;
  sceneQueue = [];
  if (els.storyModal) els.storyModal.classList.add("hidden");
  exitModalPauseIfClear();
  updateUI();
  if (typeof cb === "function") cb();
}

export function playStoryScenes(scenes, { onComplete } = {}) {
  const valid = (scenes || []).filter((s) => s && Array.isArray(s.lines) && s.lines.length > 0);
  if (valid.length === 0 || !els.storyModal) {
    if (typeof onComplete === "function") onComplete();
    return false;
  }
  enterModalPause();
  sceneQueue = valid.slice();
  onSequenceComplete = typeof onComplete === "function" ? onComplete : null;
  els.storyModal.classList.remove("hidden");
  startNextScene();
  updateUI();
  return true;
}

export function advanceStoryOrFinish() {
  if (!isStoryModalOpen() || !currentScene) return;
  if (typedLen < fullLineText.length) {
    stopTypingTimer();
    typedLen = fullLineText.length;
    if (els.storyText) els.storyText.textContent = fullLineText;
    return;
  }
  if (currentLineIdx < currentScene.lines.length - 1) {
    currentLineIdx += 1;
    renderCurrentLine();
    return;
  }
  markSceneRead(currentScene);
  startNextScene();
}

export function skipStoryModal() {
  if (!isStoryModalOpen()) return;
  if (currentScene) markSceneRead(currentScene);
  for (const s of sceneQueue) markSceneRead(s);
  closeStoryModalInternal();
}

export function handleStageEnterStory(mapId) {
  const st = ensureStorySaveShape();
  const story = STAGE_STORIES[mapId];
  if (!story || !story.briefing) return false;
  if (st.seenBriefings[mapId]) return false;
  return playStoryScenes([story.briefing]);
}

export function handleStageVictoryStory(mapId, _earnedStars, done) {
  const st = ensureStorySaveShape();
  const story = STAGE_STORIES[mapId];
  const scenes = [];
  if (story && story.debriefing && !st.seenDebriefings[mapId]) {
    scenes.push(story.debriefing);
  }
  if (mapId === "stage8" && !st.epilogueSeen) {
    scenes.push(EPILOGUE_SCENE);
  }
  if (mapId === "stage12" && !st.finaleSeen) {
    scenes.push(FINALE_SCENE);
  }
  if (mapId === "stage16" && !st.act3FinaleSeen) {
    scenes.push(ACT3_FINALE_SCENE);
  }
  if (scenes.length === 0) {
    if (typeof done === "function") done();
    return false;
  }
  return playStoryScenes(scenes, { onComplete: done });
}

export function openCurrentStageBriefing() {
  const story = STAGE_STORIES[state.mapId];
  if (!story || !story.briefing) return false;
  enterModalPause();
  if (els.stageModal && !els.stageModal.classList.contains("hidden")) {
    els.stageModal.classList.add("hidden");
  }
  if (els.codexModal && !els.codexModal.classList.contains("hidden")) {
    els.codexModal.classList.add("hidden");
  }
  return playStoryScenes([story.briefing]);
}

export function replayStoryByKey(key, subType = "briefing") {
  if (key === "prologue") return playStoryScenes([PROLOGUE_SCENE]);
  if (key === "epilogue") return playStoryScenes([EPILOGUE_SCENE]);
  if (key === "finale") return playStoryScenes([FINALE_SCENE]);
  if (key === "act3_finale") return playStoryScenes([ACT3_FINALE_SCENE]);
  const story = STAGE_STORIES[key];
  if (!story) return false;
  const scene = subType === "debriefing" ? story.debriefing : story.briefing;
  if (!scene) return false;
  return playStoryScenes([scene]);
}
