import { BIOME_PALETTES } from "../data/biomes.js";
import { STAGES } from "../data/stages.js";
import { state } from "../core/state.js";
import { sound } from "../audio/SoundEngine.js";
import { saveData, getTotalStars } from "../storage/saveManager.js";
import { resetGame } from "../systems/mapSystem.js";
import { renderMiniMap } from "../render/miniMapRenderer.js";
import { els } from "./dom.js";
import { showToast } from "./toast.js";
import { enterModalPause, exitModalPauseIfClear } from "./modalPause.js";
import { updateUI } from "./hud.js";

export function buildStageModalCards() {
  if (!els.stageGrid || typeof document === "undefined" || typeof document.createElement !== "function") return;
  els.stageGrid.innerHTML = "";
  const total = getTotalStars();
  if (els.modalTotalStars) els.modalTotalStars.textContent = `★ ${total}/${STAGES.length * 3}`;
  for (const s of STAGES) {
    const earned = saveData.stars[s.id] || 0;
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

    const row = document.createElement("div");
    row.className = "stage-card-row";
    row.innerHTML = `<span>${BIOME_PALETTES[s.biome].name} · ${s.waves}波</span><span>难度 ${"★".repeat(s.difficulty)}</span>`;

    const tag = document.createElement("div");
    tag.className = "stage-tag";
    tag.textContent = s.tag;

    btn.appendChild(thumb);
    btn.appendChild(title);
    btn.appendChild(row);
    btn.appendChild(tag);
    btn.addEventListener("click", () => {
      sound.unlock();
      resetGame(s.id);
      closeStageModal();
      showToast(`已进入第 ${s.code} 关：${s.name}`);
    });
    els.stageGrid.appendChild(btn);
  }
}

export function openStageModal() {
  enterModalPause();
  buildStageModalCards();
  if (els.stageModal) els.stageModal.classList.remove("hidden");
  updateUI();
}

export function closeStageModal() {
  if (els.stageModal) els.stageModal.classList.add("hidden");
  exitModalPauseIfClear();
  updateUI();
}
