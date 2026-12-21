import { STAGES } from "../data/stages.js";
import { TOWER_DEFS } from "../data/towers.js";
import { ENEMY_DEFS, CODEX_ENEMY_ORDER, TERRAIN_CODEX_ITEMS } from "../data/enemies.js";
import { state } from "../core/state.js";
import { sound } from "../audio/SoundEngine.js";
import { saveData, clearSaveData, getUnlockedCount } from "../storage/saveManager.js";
import { encodeSaveCode, importSaveCode } from "../storage/saveCode.js";
import { waveHpMultiplier } from "../systems/waveSystem.js";
import { renderEnemyPortrait } from "../render/portraitRenderer.js";
import { els } from "./dom.js";
import { showToast } from "./toast.js";
import { enterModalPause, exitModalPauseIfClear } from "./modalPause.js";
import { updateUI } from "./hud.js";
import { buildStageModalCards } from "./stageModal.js";

function setSaveCodeStatus(msg, kind = "") {
  if (!els.saveCodeStatus) return;
  els.saveCodeStatus.textContent = msg;
  els.saveCodeStatus.classList.remove("ok", "err");
  if (kind) els.saveCodeStatus.classList.add(kind);
}

export function renderCodexModal() {
  const unlocked = getUnlockedCount();
  const total = Object.keys(ENEMY_DEFS).length;
  if (els.codexTabEnemies) {
    els.codexTabEnemies.textContent = `敌方情报 (${unlocked}/${total})`;
    els.codexTabEnemies.classList.toggle("active", state.codexTab === "enemies");
  }
  if (els.codexTabTerrain) els.codexTabTerrain.classList.toggle("active", state.codexTab === "terrain");
  if (els.codexTabTowers) els.codexTabTowers.classList.toggle("active", state.codexTab === "towers");
  if (!els.codexContent || typeof document === "undefined" || typeof document.createElement !== "function") return;
  els.codexContent.innerHTML = "";
  const waveScale = waveHpMultiplier(Math.max(1, state.wave || 1));

  if (state.codexTab === "enemies") {
    for (const id of CODEX_ENEMY_ORDER) {
      const def = ENEMY_DEFS[id];
      const isSeen = !!saveData.seenEnemies[id];
      const isNew = state.newlyUnlocked && state.newlyUnlocked.has(id);
      const card = document.createElement("div");
      card.className = `codex-card${isSeen ? "" : " locked"}${isNew ? " is-new" : ""}`;
      const top = document.createElement("div");
      top.className = "codex-card-top";
      const port = document.createElement("canvas");
      port.width = 64;
      port.height = 64;
      port.className = "codex-portrait";
      renderEnemyPortrait(port, id, isSeen);
      const info = document.createElement("div");
      info.className = "codex-info";
      if (!isSeen) {
        info.innerHTML = `<div class="codex-title"><span>??? · 未知敌方单位</span><span class="codex-role">未解锁</span></div>
          <div class="codex-stats-grid">
            <span>生命 <b>???</b></span><span>护甲 <b>???</b></span>
            <span>移速 <b>???</b></span><span>赏金 <b>???</b></span>
          </div>
          <div class="codex-note">尚未在战场遭遇 · 首次出现后自动解锁详细数据</div>`;
      } else {
        const scaledHp = Math.round(def.hp * waveScale);
        const scaledShield = def.shield ? Math.round(def.shield * waveScale) : 0;
        const kills = saveData.enemyKills[id] || 0;
        info.innerHTML = `<div class="codex-title"><span>${def.name}${isNew ? ' <span class="codex-new-tag">新收录</span>' : ""}</span><span class="codex-role">${def.role}</span></div>
          <div class="codex-stats-grid">
            <span>生命 <b>${def.hp}</b> (当前 ${scaledHp})</span>
            ${def.shield ? `<span>护盾 <b>${def.shield}</b> (当前 ${scaledShield})</span>` : `<span>威胁 <b>-${def.coreDmg}</b> 核心</span>`}
            <span>护甲 <b>${def.armor}</b></span>
            <span>移速 <b>${def.speed}</b></span>
            <span>赏金 <b>+${def.reward}g</b></span>
            <span>已歼灭 <b>${kills}</b></span>
          </div>
          <div class="codex-trait"><strong>特性：</strong>${def.trait}</div>
          <div class="codex-counter"><strong>克制：</strong>${def.counter}</div>`;
      }
      top.appendChild(port);
      top.appendChild(info);
      card.appendChild(top);
      els.codexContent.appendChild(card);
    }
  } else if (state.codexTab === "terrain") {
    for (const it of TERRAIN_CODEX_ITEMS) {
      const card = document.createElement("div");
      card.className = "codex-card";
      card.innerHTML = `<div class="codex-title"><span>${it.title}</span><span class="codex-role">${it.badge}</span></div><div class="codex-trait">${it.desc}</div>`;
      els.codexContent.appendChild(card);
    }
  } else {
    for (const t of Object.values(TOWER_DEFS)) {
      const l1 = t.levels[0];
      const l2 = t.levels[1];
      const l3 = t.levels[2];
      const card = document.createElement("div");
      card.className = "codex-card";
      card.innerHTML = `<div class="codex-title"><span><span class="dot" style="background:${t.color};margin-right:6px;"></span>${t.name}</span><span class="codex-role">造价 ${t.cost}g</span></div>
        <div class="codex-stats-grid">
          <span>Lv.1: <b>${l1.dmg}</b>伤 / ${l1.range}距 / ${l1.rate.toFixed(2)}s</span>
          <span>Lv.2(+${l1.upgCost}g): <b>${l2.dmg}</b>伤 / ${l2.range}距 / ${l2.rate.toFixed(2)}s</span>
          <span>Lv.3(+${l2.upgCost}g): <b>${l3.dmg}</b>伤 / ${l3.range}距 / ${l3.rate.toFixed(2)}s</span>
        </div>
        <div class="codex-trait"><strong>专精：</strong>${t.perk}</div>`;
      els.codexContent.appendChild(card);
    }
    const orb = document.createElement("div");
    orb.className = "codex-card";
    orb.innerHTML = `<div class="codex-title"><span><span class="dot" style="background:#dc2626;margin-right:6px;"></span>轨道轰炸（快捷键 Q）</span><span class="codex-role">冷却 22s</span></div>
      <div class="codex-trait">免费指挥官技能，半径 95px，0.5s 激光信标预警后造成 <strong>180 + 波次×28</strong> 点真实伤害并眩晕目标（泰坦领主上限 0.3s）。</div>`;
    els.codexContent.appendChild(orb);
  }
}

export function switchCodexTab(tabId) {
  state.codexTab = tabId;
  renderCodexModal();
}

export function openCodexModal() {
  enterModalPause();
  renderCodexModal();
  if (els.codexModal) els.codexModal.classList.remove("hidden");
  state.newlyUnlocked = new Set();
  updateUI();
}

export function closeCodexModal() {
  if (els.codexModal) els.codexModal.classList.add("hidden");
  exitModalPauseIfClear();
  updateUI();
}

export function handleExportSave() {
  sound.unlock();
  const code = encodeSaveCode();
  if (els.saveCodeInput) {
    els.saveCodeInput.value = code;
    els.saveCodeInput.focus();
    els.saveCodeInput.select();
    try { els.saveCodeInput.setSelectionRange(0, code.length); } catch (_) { /* ignore */ }
  }
  const copyFallback = () => {
    let copied = false;
    try { copied = document.execCommand && document.execCommand("copy"); } catch (_) { /* ignore */ }
    if (copied) {
      setSaveCodeStatus(`已生成并复制存档码（${code.length} 字符）`, "ok");
      showToast("存档码已复制到剪贴板");
    } else {
      setSaveCodeStatus(`已生成存档码（${code.length} 字符），请长按或 Ctrl+C 复制`, "ok");
      showToast("存档码已生成");
    }
  };
  if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(code).then(() => {
      setSaveCodeStatus(`已生成并复制存档码（${code.length} 字符）`, "ok");
      showToast("存档码已复制到剪贴板");
    }).catch(copyFallback);
  } else {
    copyFallback();
  }
}

export function handleImportSave() {
  sound.unlock();
  const raw = els.saveCodeInput ? els.saveCodeInput.value : "";
  const res = importSaveCode(raw);
  if (!res.ok) {
    setSaveCodeStatus(res.error, "err");
    showToast(res.error);
    return;
  }
  renderCodexModal();
  if (els.stageModal && !els.stageModal.classList.contains("hidden")) buildStageModalCards();
  updateUI();
  const msg = `已合并导入：★ ${res.totalStars}/${STAGES.length * 3} · 图鉴 ${res.totalSeen}/${Object.keys(ENEMY_DEFS).length}`;
  setSaveCodeStatus(msg, "ok");
  showToast(msg);
}

export function handleResetSave() {
  sound.unlock();
  if (!state.resetConfirm) {
    state.resetConfirm = true;
    if (els.btnResetSave) els.btnResetSave.textContent = "再次点击确认清空";
    clearTimeout(state._resetConfirmTimer);
    state._resetConfirmTimer = setTimeout(() => {
      state.resetConfirm = false;
      if (els.btnResetSave) els.btnResetSave.textContent = "重置图鉴与星级存档";
    }, 3000);
    return;
  }
  clearTimeout(state._resetConfirmTimer);
  state.resetConfirm = false;
  clearSaveData();
  state.newlyUnlocked = new Set();
  if (els.btnResetSave) els.btnResetSave.textContent = "重置图鉴与星级存档";
  renderCodexModal();
  updateUI();
  showToast("图鉴与星级存档已清空");
}
