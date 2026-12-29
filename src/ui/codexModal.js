import { STAGES, MAPS } from "../data/stages.js";
import { TOWER_DEFS } from "../data/towers.js";
import { ENEMY_DEFS, CODEX_ENEMY_ORDER, TERRAIN_CODEX_ITEMS } from "../data/enemies.js";
import { MEDAL_DEFS, MEDAL_TIER_LABELS } from "../data/medals.js";
import { TECH_NODES } from "../data/techTree.js";
import { state } from "../core/state.js";
import { sound } from "../audio/SoundEngine.js";
import {
  saveData,
  clearSaveData,
  getTotalStars,
  getTotalKills,
  getMaxEndlessWave,
  getUnlockedCount,
  getUnlockedStoryCount,
  getTotalStoryCount,
  getUnlockedMedalCount,
  getTotalMedalCount
} from "../storage/saveManager.js";
import { encodeSaveCode, importSaveCode } from "../storage/saveCode.js";
import { waveHpMultiplier } from "../systems/waveSystem.js";
import { getStoryArchiveData } from "../systems/storySystem.js";
import { applyPreBattleLoadout } from "../systems/mapSystem.js";
import {
  getTechNodeRank,
  getSpentTechStars,
  getAvailableTechStars,
  getNextTechCost,
  upgradeTechNode,
  resetTechTree,
  setTechDisabled
} from "../systems/techSystem.js";
import { renderEnemyPortrait } from "../render/portraitRenderer.js";
import { renderMedalEmblem } from "../render/medalRenderer.js";
import { render } from "../render/battlefieldRenderer.js";
import { els } from "./dom.js";
import { showToast } from "./toast.js";
import { enterModalPause, exitModalPauseIfClear, isStoryModalActive } from "./modalPause.js";
import { updateUI } from "./hud.js";
import { buildStageModalCards } from "./stageModal.js";
import { replayStoryByKey } from "./storyModal.js";

function setSaveCodeStatus(msg, kind = "") {
  if (!els.saveCodeStatus) return;
  els.saveCodeStatus.textContent = msg;
  els.saveCodeStatus.classList.remove("ok", "err");
  if (kind) els.saveCodeStatus.classList.add(kind);
}

function syncPreBattleLoadoutIfReady() {
  if (state.wave !== 0 || state.waveActive || state.towers.length > 0) return;
  const stageDef = MAPS[state.mapId];
  if (!stageDef) return;
  const expectedCrystals = Array.isArray(stageDef.crystals) ? stageDef.crystals.length : 0;
  const untouchedCrystals = state.crystals.length === expectedCrystals && state.crystals.every((c) => c.hp === c.maxHp);
  if (untouchedCrystals) {
    applyPreBattleLoadout(stageDef.startGold);
    render();
    updateUI();
  }
}

export function renderCodexModal() {
  const unlocked = getUnlockedCount();
  const total = Object.keys(ENEMY_DEFS).length;
  const storyUnlocked = getUnlockedStoryCount();
  const storyTotal = getTotalStoryCount();
  const medalUnlocked = getUnlockedMedalCount();
  const medalTotal = getTotalMedalCount();
  const availTech = getAvailableTechStars();

  if (els.codexTabEnemies) {
    els.codexTabEnemies.textContent = `敌方情报 (${unlocked}/${total})`;
    els.codexTabEnemies.classList.toggle("active", state.codexTab === "enemies");
  }
  if (els.codexTabTerrain) els.codexTabTerrain.classList.toggle("active", state.codexTab === "terrain");
  if (els.codexTabTowers) els.codexTabTowers.classList.toggle("active", state.codexTab === "towers");
  if (els.codexTabTech) {
    els.codexTabTech.textContent = `指挥科技 (★${availTech})`;
    els.codexTabTech.classList.toggle("active", state.codexTab === "tech");
  }
  if (els.codexTabMedals) {
    els.codexTabMedals.textContent = `战术勋章 (${medalUnlocked}/${medalTotal})`;
    els.codexTabMedals.classList.toggle("active", state.codexTab === "medals");
  }
  if (els.codexTabStory) {
    els.codexTabStory.textContent = `剧情档案 (${storyUnlocked}/${storyTotal})`;
    els.codexTabStory.classList.toggle("active", state.codexTab === "story");
  }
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
  } else if (state.codexTab === "towers") {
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
        <div class="codex-trait"><strong>专精：</strong>${t.perk}</div>
        ${t.specs ? `<div class="codex-trait"><strong>专精A (${t.specs.a.name} +${t.specs.a.cost}g)：</strong>${t.specs.a.desc}</div>
        <div class="codex-trait"><strong>专精B (${t.specs.b.name} +${t.specs.b.cost}g)：</strong>${t.specs.b.desc}</div>` : ""}`;
      els.codexContent.appendChild(card);
    }
    const orb = document.createElement("div");
    orb.className = "codex-card";
    orb.innerHTML = `<div class="codex-title"><span><span class="dot" style="background:#dc2626;margin-right:6px;"></span>轨道轰炸（快捷键 Q）</span><span class="codex-role">冷却 22s</span></div>
      <div class="codex-trait">免费指挥官技能，半径 95px，0.5s 激光信标预警后造成 <strong>180 + 波次×28</strong> 点真实伤害并眩晕目标（泰坦领主上限 0.3s）。</div>`;
    els.codexContent.appendChild(orb);
    const ovd = document.createElement("div");
    ovd.className = "codex-card";
    ovd.innerHTML = `<div class="codex-title"><span><span class="dot" style="background:#0284c7;margin-right:6px;"></span>全军超频（快捷键 W）</span><span class="codex-role">冷却 26s · 持续 5s</span></div>
      <div class="codex-trait">免费指挥官技能，立即使场上全体炮塔<strong>攻速 +35%（间隔×0.74）/ 射程 +10%</strong>，并在持续期间免疫极寒暴风雪减速影响。</div>`;
    els.codexContent.appendChild(ovd);
  } else if (state.codexTab === "tech") {
    const spentTech = getSpentTechStars();
    const totalStars = getTotalStars();

    const techHead = document.createElement("div");
    techHead.className = "codex-section-header tech-summary-header";

    const headText = document.createElement("div");
    headText.className = "tech-summary-text";
    headText.innerHTML = `<strong>指挥部科技树</strong> · 可用星章 <span class="stars-gold">★ ${availTech}</span>（已投入 ${spentTech} / 总计 ${totalStars}）${state.dailyChallengeKey ? '<span class="tech-daily-lock">每日突袭强制采用标准无科技模式</span>' : ""}`;

    const headActions = document.createElement("div");
    headActions.className = "tech-summary-actions";

    const puristBtn = document.createElement("button");
    puristBtn.type = "button";
    puristBtn.className = `btn${saveData.techDisabled ? " btn-primary" : ""}`;
    puristBtn.textContent = saveData.techDisabled ? "标准无科技模式：已开启（点击恢复科技）" : "标准无科技模式：关闭";
    puristBtn.addEventListener("click", () => {
      sound.unlock();
      const next = setTechDisabled(!saveData.techDisabled);
      syncPreBattleLoadoutIfReady();
      showToast(next ? "已开启标准无科技模式" : "已恢复指挥部科技加成");
    });

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn btn-sell";
    resetBtn.textContent = "免费重置全部科技";
    resetBtn.disabled = spentTech === 0;
    resetBtn.addEventListener("click", () => {
      sound.unlock();
      resetTechTree();
      syncPreBattleLoadoutIfReady();
      showToast("已免费重置全部科技节点");
    });

    headActions.appendChild(puristBtn);
    headActions.appendChild(resetBtn);
    techHead.appendChild(headText);
    techHead.appendChild(headActions);
    els.codexContent.appendChild(techHead);

    for (const node of TECH_NODES) {
      const rank = getTechNodeRank(node.id);
      const cost = getNextTechCost(node.id);
      const isMax = rank >= node.maxRank;
      const canAfford = cost !== null && availTech >= cost;

      const card = document.createElement("div");
      card.className = `codex-card tech-card${saveData.techDisabled ? " tech-suppressed" : ""}`;
      card.style.setProperty("--tech-color", node.color);

      const title = document.createElement("div");
      title.className = "codex-title";
      title.innerHTML = `<span><span class="lore-code">${node.code}</span><span class="dot" style="background:${node.color};margin-right:6px;"></span>${node.name}</span><span class="codex-role tech-rank-badge">Lv.${rank}/${node.maxRank}</span>`;

      const desc = document.createElement("div");
      desc.className = "codex-trait";
      desc.textContent = node.desc;

      const effects = document.createElement("div");
      effects.className = "tech-effects-row";
      effects.innerHTML = `<span class="tech-cur-effect">当前：<strong>${node.formatEffect(rank)}</strong></span>
        <span class="tech-next-effect">下一级：${isMax ? "已满级" : node.formatNextEffect(rank + 1)}</span>`;

      const actionRow = document.createElement("div");
      actionRow.className = "tech-card-actions";
      const upgBtn = document.createElement("button");
      upgBtn.type = "button";
      upgBtn.className = `btn${isMax ? "" : " btn-primary"}`;
      upgBtn.textContent = isMax ? "已满级" : `升级 (消耗 ${cost}★)`;
      upgBtn.disabled = isMax || !canAfford;
      upgBtn.addEventListener("click", () => {
        sound.unlock();
        const res = upgradeTechNode(node.id);
        if (res.ok) {
          syncPreBattleLoadoutIfReady();
          showToast(`${node.name} 升至 Lv.${res.rank}`);
        } else {
          showToast(res.error || "可用星章不足");
        }
      });
      actionRow.appendChild(upgBtn);

      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(effects);
      card.appendChild(actionRow);
      els.codexContent.appendChild(card);
    }
  } else if (state.codexTab === "medals") {
    const summaryHead = document.createElement("div");
    summaryHead.className = "codex-section-header";
    summaryHead.innerHTML = `<span>指挥官荣誉室 · 已授勋 ${medalUnlocked}/${medalTotal}</span><span>总星级 ★ ${getTotalStars()}/${STAGES.length * 3} · 累计歼敌 ${getTotalKills()} · 无尽最高 ${getMaxEndlessWave()}波</span>`;
    els.codexContent.appendChild(summaryHead);

    for (const m of MEDAL_DEFS) {
      const isEarned = !!(saveData.medals && saveData.medals[m.id]);
      const isNew = !!(state.newlyUnlockedMedals && state.newlyUnlockedMedals.has(m.id));
      const card = document.createElement("div");
      card.className = `codex-card${isEarned ? "" : " locked"}${isNew ? " is-new" : ""}`;
      const top = document.createElement("div");
      top.className = "codex-card-top";
      const emblem = document.createElement("canvas");
      emblem.width = 56;
      emblem.height = 56;
      emblem.className = "codex-medal-emblem";
      renderMedalEmblem(emblem, m, isEarned);
      const info = document.createElement("div");
      info.className = "codex-info";
      info.innerHTML = `<div class="codex-title"><span><span class="lore-code">${m.code}</span>${m.name}${isNew ? ' <span class="codex-new-tag">新授勋</span>' : ""}</span><span class="codex-role medal-tier-${m.tier}">${MEDAL_TIER_LABELS[m.tier] || m.tier}</span></div>
        <div class="codex-trait">${m.desc}</div>
        <div class="${isEarned ? "codex-counter" : "codex-note"}">${isEarned ? "状态：已荣获此勋章" : "状态：尚未达成"}</div>`;
      top.appendChild(emblem);
      top.appendChild(info);
      card.appendChild(top);
      els.codexContent.appendChild(card);
    }
  } else {
    const archive = getStoryArchiveData();

    const theaterHead = document.createElement("div");
    theaterHead.className = "codex-section-header";
    theaterHead.innerHTML = `<span>战役通讯回放</span><span>点击已解锁条目可重温演出</span>`;
    els.codexContent.appendChild(theaterHead);

    for (const item of archive.theaterItems) {
      const card = document.createElement("div");
      card.className = `codex-card${item.unlocked ? "" : " locked"}`;
      const titleDiv = document.createElement("div");
      titleDiv.className = "codex-title";
      titleDiv.innerHTML = `<span>${item.unlocked ? item.title : `加密通讯 · ${item.title}`}</span><span class="codex-role">${item.badge}</span>`;
      card.appendChild(titleDiv);

      if (!item.unlocked) {
        const note = document.createElement("div");
        note.className = "codex-note";
        note.textContent = item.hint;
        card.appendChild(note);
      } else {
        const row = document.createElement("div");
        row.className = "codex-replay-row";
        if (item.key === "prologue" || item.key === "epilogue" || item.key === "finale" || item.key === "act3_finale") {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn btn-primary btn-replay";
          btn.textContent = "▶ 回放演出";
          btn.addEventListener("click", () => {
            sound.unlock();
            closeCodexModal();
            replayStoryByKey(item.key);
          });
          row.appendChild(btn);
        } else {
          if (item.canBriefing) {
            const btnB = document.createElement("button");
            btnB.type = "button";
            btnB.className = "btn btn-replay";
            btnB.textContent = "▶ 战前简报";
            btnB.addEventListener("click", () => {
              sound.unlock();
              closeCodexModal();
              replayStoryByKey(item.key, "briefing");
            });
            row.appendChild(btnB);
          }
          if (item.canDebriefing) {
            const btnD = document.createElement("button");
            btnD.type = "button";
            btnD.className = "btn btn-primary btn-replay";
            btnD.textContent = "▶ 战后通讯";
            btnD.addEventListener("click", () => {
              sound.unlock();
              closeCodexModal();
              replayStoryByKey(item.key, "debriefing");
            });
            row.appendChild(btnD);
          }
        }
        card.appendChild(row);
      }
      els.codexContent.appendChild(card);
    }

    const loreHead = document.createElement("div");
    loreHead.className = "codex-section-header";
    const loreUnlocked = archive.loreItems.filter((x) => x.unlocked).length;
    loreHead.innerHTML = `<span>世界观机密档案</span><span>已解密 ${loreUnlocked}/${archive.loreItems.length}</span>`;
    els.codexContent.appendChild(loreHead);

    for (const lore of archive.loreItems) {
      const card = document.createElement("div");
      card.className = `codex-card${lore.unlocked ? "" : " locked"}${lore.isNew ? " is-new" : ""}`;
      if (!lore.unlocked) {
        card.innerHTML = `<div class="codex-title"><span><span class="lore-code">${lore.code}</span>??? · 加密档案</span><span class="codex-role">${lore.category}</span></div>
          <div class="codex-note">解锁条件：${lore.conditionText}</div>`;
      } else {
        const paras = lore.paragraphs.map((p) => `<p class="lore-paragraph">${p}</p>`).join("");
        card.innerHTML = `<div class="codex-title"><span><span class="lore-code">${lore.code}</span>${lore.title}${lore.isNew ? ' <span class="codex-new-tag">新解密</span>' : ""}</span><span class="codex-role">${lore.category}</span></div>${paras}`;
      }
      els.codexContent.appendChild(card);
    }
  }
}

export function switchCodexTab(tabId) {
  state.codexTab = tabId;
  renderCodexModal();
  if (tabId === "story" && state.newlyUnlockedStory && state.newlyUnlockedStory.size > 0) {
    state.newlyUnlockedStory = new Set();
    updateUI();
  }
  if (tabId === "medals" && state.newlyUnlockedMedals && state.newlyUnlockedMedals.size > 0) {
    state.newlyUnlockedMedals = new Set();
    updateUI();
  }
}

export function openCodexModal() {
  if (isStoryModalActive()) return;
  enterModalPause();
  if (els.stageModal && !els.stageModal.classList.contains("hidden")) {
    els.stageModal.classList.add("hidden");
  }
  renderCodexModal();
  if (els.codexModal) els.codexModal.classList.remove("hidden");
  state.newlyUnlocked = new Set();
  if (state.codexTab === "story") {
    state.newlyUnlockedStory = new Set();
  }
  if (state.codexTab === "medals") {
    state.newlyUnlockedMedals = new Set();
  }
  updateUI();
}

export function openTechModal() {
  state.codexTab = "tech";
  openCodexModal();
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
      setSaveCodeStatus(`已生成并复制加密存档码（${code.length} 字符）`, "ok");
      showToast("存档码已复制到剪贴板");
    } else {
      setSaveCodeStatus(`已生成加密存档码（${code.length} 字符），请长按或 Ctrl+C 复制`, "ok");
      showToast("存档码已生成");
    }
  };
  if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(code).then(() => {
      setSaveCodeStatus(`已生成并复制加密存档码（${code.length} 字符）`, "ok");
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
  syncPreBattleLoadoutIfReady();
  renderCodexModal();
  if (els.stageModal && !els.stageModal.classList.contains("hidden")) buildStageModalCards();
  updateUI();
  const msg = `已合并导入：★ ${res.totalStars}/${STAGES.length * 3} · 图鉴 ${res.totalSeen}/${Object.keys(ENEMY_DEFS).length} · 勋章 ${res.totalMedals}/${getTotalMedalCount()} · 剧情 ${res.totalStory}/${getTotalStoryCount()}`;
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
  syncPreBattleLoadoutIfReady();
  state.newlyUnlocked = new Set();
  state.newlyUnlockedStory = new Set();
  state.newlyUnlockedMedals = new Set();
  if (els.btnResetSave) els.btnResetSave.textContent = "重置图鉴与星级存档";
  renderCodexModal();
  updateUI();
  showToast("图鉴、勋章、剧情与星级存档已清空");
}
