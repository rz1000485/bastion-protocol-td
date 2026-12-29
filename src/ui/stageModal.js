import { BIOME_PALETTES } from "../data/biomes.js";
import { STAGES, MAPS } from "../data/stages.js";
import { STAGE_STORIES } from "../data/story.js";
import { MUTATOR_DEFS, MUTATOR_MAP } from "../data/mutators.js";
import { state } from "../core/state.js";
import { sound } from "../audio/SoundEngine.js";
import { saveData, getTotalStars } from "../storage/saveManager.js";
import { resetGame } from "../systems/mapSystem.js";
import {
  getDailyChallengeSpec,
  getCombinedMutatorEffects,
  togglePendingMutator,
  clearPendingMutators
} from "../systems/mutatorSystem.js";
import { renderMiniMap } from "../render/miniMapRenderer.js";
import { els } from "./dom.js";
import { showToast } from "./toast.js";
import { enterModalPause, exitModalPauseIfClear, isStoryModalActive } from "./modalPause.js";
import { updateUI } from "./hud.js";

export function renderStageChallengePanel() {
  if (!els.stageChallengePanel || typeof document === "undefined" || typeof document.createElement !== "function") return;
  const panel = els.stageChallengePanel;
  panel.innerHTML = "";

  const spec = getDailyChallengeSpec();
  const stageDef = MAPS[spec.stageId];
  const clearedToday = saveData.lastDailyClearKey === spec.dateKey;
  const dailyRecordText = saveData.dailyBestScore > 0 ? `历史最高 ${saveData.dailyBestScore}` : "今日待挑战";

  const dailyCard = document.createElement("div");
  dailyCard.className = "daily-raid-card";

  const mutBadges = spec.mutatorIds.map((id) => {
    const m = MUTATOR_MAP[id];
    if (!m) return "";
    return `<span class="daily-mut-pill" style="border-color:${m.color};color:${m.color}">${m.name}</span>`;
  }).join("");

  dailyCard.innerHTML = `<div class="daily-raid-info">
    <div class="daily-raid-head">
      <span class="daily-raid-tag">每日突袭 · ${spec.dateKey}</span>
      <span class="daily-raid-codename">行动代号：${spec.codename}</span>
      ${clearedToday ? '<span class="daily-clear-badge">今日已达成</span>' : ""}
    </div>
    <div class="daily-raid-meta">
      <span>目标防区：第 ${stageDef ? stageDef.code : "?"} 关 · ${spec.stageName}</span>
      <span class="daily-raid-mult">积分倍率 ×${spec.scoreMult}（标准公平科技）</span>
      <span>${dailyRecordText}</span>
    </div>
    <div class="daily-raid-mutators">${mutBadges}</div>
  </div>`;

  const launchBtn = document.createElement("button");
  launchBtn.type = "button";
  launchBtn.className = "btn btn-primary daily-raid-launch";
  launchBtn.textContent = "出击每日突袭";
  launchBtn.addEventListener("click", () => {
    sound.unlock();
    closeStageModal();
    resetGame(spec.stageId, { mutators: spec.mutatorIds, dailyKey: spec.dateKey });
    showToast(`每日突袭启动：${spec.codename}`);
  });
  dailyCard.appendChild(launchBtn);
  panel.appendChild(dailyCard);

  const pending = Array.isArray(state.pendingMutators) ? state.pendingMutators : [];
  const combined = getCombinedMutatorEffects(pending, false);

  const contractBox = document.createElement("div");
  contractBox.className = "mutator-contract-box";

  const contractHead = document.createElement("div");
  contractHead.className = "mutator-contract-head";
  contractHead.innerHTML = `<span class="mutator-contract-title">战术风险合约（自由叠加 · 开启 ≥2 项通关可解锁勋章）</span>
    <span class="mutator-contract-mult">当前合约积分 <strong>×${combined.scoreMult}</strong></span>`;

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "btn mutator-clear-btn";
  clearBtn.textContent = "清空合约";
  clearBtn.disabled = pending.length === 0;
  clearBtn.addEventListener("click", () => {
    sound.unlock();
    clearPendingMutators();
    renderStageChallengePanel();
  });
  contractHead.appendChild(clearBtn);
  contractBox.appendChild(contractHead);

  const grid = document.createElement("div");
  grid.className = "mutator-toggle-grid";
  for (const m of MUTATOR_DEFS) {
    const isActive = pending.includes(m.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `mutator-toggle${isActive ? " active" : ""}`;
    btn.style.setProperty("--mut-color", m.color);
    btn.innerHTML = `<div class="mutator-toggle-top">
        <span>${m.name}</span>
        <span class="mutator-bonus">+${Math.round(m.scoreBonus * 100)}%</span>
      </div>
      <div class="mutator-toggle-desc">${m.desc.replace(/（总积分[^）]*）/g, "")}</div>`;
    btn.addEventListener("click", () => {
      sound.unlock();
      togglePendingMutator(m.id);
      renderStageChallengePanel();
    });
    grid.appendChild(btn);
  }
  contractBox.appendChild(grid);
  panel.appendChild(contractBox);
}

export function buildStageModalCards() {
  if (!els.stageGrid || typeof document === "undefined" || typeof document.createElement !== "function") return;
  renderStageChallengePanel();
  els.stageGrid.innerHTML = "";
  const total = getTotalStars();
  if (els.modalTotalStars) els.modalTotalStars.textContent = `★ ${total}/${STAGES.length * 3}`;
  for (const s of STAGES) {
    const earned = saveData.stars[s.id] || 0;
    const best = saveData.bestScore[s.id] || 0;
    const endlessW = saveData.endlessBestWave ? (saveData.endlessBestWave[s.id] || 0) : 0;
    const story = STAGE_STORIES[s.id];
    const diffStr = typeof s.difficulty === "number" ? "★".repeat(s.difficulty) : String(s.difficulty || "");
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
    row.innerHTML = `<span>${s.waves}波 · ${diffStr}</span><span>${rec.length ? rec.join(" · ") : "未留纪录"}</span>`;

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
      const mutators = Array.isArray(state.pendingMutators) ? [...state.pendingMutators] : [];
      resetGame(s.id, { mutators });
      showToast(
        mutators.length > 0
          ? `已进入第 ${s.code} 关：${s.name}（已启用 ${mutators.length} 项战术合约）`
          : `已进入第 ${s.code} 关：${s.name}`
      );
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
