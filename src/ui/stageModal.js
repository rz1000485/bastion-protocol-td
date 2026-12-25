import { BIOME_PALETTES } from "../data/biomes.js";
import { STAGES } from "../data/stages.js";
import { STAGE_STORIES } from "../data/story.js";
import { state } from "../core/state.js";
import { sound } from "../audio/SoundEngine.js";
import { saveData, getTotalStars } from "../storage/saveManager.js";
import { resetGame } from "../systems/mapSystem.js";
import { renderMiniMap } from "../render/miniMapRenderer.js";
import { els } from "./dom.js";
import { showToast } from "./toast.js";
import { enterModalPause, exitModalPauseIfClear, isStoryModalActive } from "./modalPause.js";
import { updateUI } from "./hud.js";

export function buildStageModalCards() {
  if (!els.stageGrid || typeof document === "undefined" || typeof document.createElement !== "function") return;
  els.stageGrid.innerHTML = "";
  const total = getTotalStars();
  if (els.modalTotalStars) els.modalTotalStars.textContent = `★ ${total}/${STAGES.length * 3}`;
  for (const s of STAGES) {
    const earned = saveData.stars[s.id] || 0;
    const best = saveData.bestScore[s.id] || 0;
    const endlessW = saveData.endlessBestWave ? (saveData.endlessBestWave[s.id] || 0) : 0;
    const story = STAGE_STORIES[s.id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `stage-card${s.id === state.mapId ? " active" : ""}`;
    btn.setAttribute("data-stage", s.id);
    const thumb = document.createElement("canvas");
    thumb.width = 160;
    thumb.height = 100;
    thumb.className = "stage-thumb";
    renderMiniMap(thumb, s);

    const title = document.createElement("div");
    title.className = "stage-card-title";
    title.innerHTML = `<span>第 ${s.code} 关 · ${s.name}</span><span class="stars-gold">${"★".repeat(earned)}${"☆".repeat(3 - earned)}</span>`;

    const chapter = document.createElement("div");
    chapter.className = "stage-card-chapter";
    chapter.textContent = story ? `${story.chapter} · ${BIOME_PALETTES[s.biome].name}` : BIOME_PALETTES[s.biome].name;

    const row = document.createElement("div");
    row.className = "stage-card-row";
    const rec = [];
    if (best > 0) rec.push(`最高 ${best}`);
    if (endlessW > 0) rec.push(`无尽 ${endlessW}波`);
    row.innerHTML = `<span>${s.waves}波 · ${"★".repeat(s.difficulty)}</span><span>${rec.length ? rec.join(" · ") : "未留纪录"}</span>`;

    const tag = document.createElement("div");
    tag.className = "stage-tag";
    tag.textContent = s.tag;

    btn.appendChild(thumb);
    btn.appendChild(title);
    btn.appendChild(chapter);
    btn.appendChild(row);
    btn.appendChild(tag);
    btn.addEventListener("click", () => {
      sound.unlock();
      closeStageModal();
      resetGame(s.id);
      showToast(`已进入第 ${s.code} 关：${s.name}`);
    });
    els.stageGrid.appendChild(btn);
  }
}

export function openStageModal() {
  if (isStoryModalActive()) return;
  enterModalPause();
  if (els.codexModal && !els.codexModal.classList.contains("hidden")) {
    els.codexModal.classList.add("hidden");
  }
  buildStageModalCards();
  if (els.stageModal) els.stageModal.classList.remove("hidden");
  updateUI();
}

export function closeStageModal() {
  if (els.stageModal) els.stageModal.classList.add("hidden");
  exitModalPauseIfClear();
  updateUI();
}
