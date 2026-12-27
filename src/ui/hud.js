import { MAX_CORE_HP, SELL_RATIO, TARGET_LABELS } from "../config/constants.js";
import { STAGES, MAPS } from "../data/stages.js";
import { TOWER_DEFS } from "../data/towers.js";
import { ENEMY_DEFS } from "../data/enemies.js";
import { state } from "../core/state.js";
import { sound } from "../audio/SoundEngine.js";
import { saveData, getTotalStars, getUnlockedCount } from "../storage/saveManager.js";
import { describeWave } from "../systems/waveSystem.js";
import { getTowerStats, getTowerNextLevelStats, getTowerSpecPreviewStats, getRunTelemetrySummary } from "../systems/towerSystem.js";
import { formatCompactNum } from "../core/math.js";
import { palette } from "../render/palette.js";
import { els, towerButtons } from "./dom.js";

export function showEndOverlay(isVictory, earnedStars = 0) {
  if (!els.endOverlay) return;
  const stage = MAPS[state.mapId] || STAGES[0];
  const hasNext = isVictory && state.stageIndex < STAGES.length - 1;
  const best = saveData.bestScore[state.mapId] || 0;
  const bestWave = saveData.endlessBestWave ? (saveData.endlessBestWave[state.mapId] || 0) : 0;
  const isNewBest = state.score > 0 && state.score >= best;
  if (state.endless && !isVictory) {
    els.endTitle.textContent = "无尽防线陷落";
    els.endSubtitle.textContent = `已在「${stage.name}」无尽模式坚守至第 ${state.wave} 波（${bestWave > 0 ? `最高肃清 ${bestWave} 波 · ` : ""}${isNewBest ? "新最高分纪录！" : `最高纪录 ${best} 分`}）。`;
  } else {
    els.endTitle.textContent = isVictory ? `第 ${stage.code} 关胜利！` : "核心失守";
    els.endSubtitle.textContent = isVictory
      ? `已守住「${stage.name}」全部 ${state.totalWaves} 波进攻，星级已自动存档${isNewBest ? " · 最高分纪录！" : "。"}`
      : "敌人突破了最后一道防线，试试利用增幅台、晶簇或破盾电弧再战。";
  }
  if (els.endStars) {
    els.endStars.classList.toggle("hidden", !isVictory);
    els.endStars.textContent = `${"★".repeat(earnedStars)}${"☆".repeat(3 - earnedStars)}`;
  }
  els.endWave.textContent = `${state.wave}`;
  els.endKills.textContent = `${state.kills}`;
  els.endScore.textContent = `${state.score}`;
  const telemetry = getRunTelemetrySummary();
  if (els.endDmg) els.endDmg.textContent = formatCompactNum(telemetry.totalDmg);
  if (els.endMvp) {
    if (telemetry.mvp) {
      const m = telemetry.mvp;
      els.endMvp.classList.remove("hidden");
      els.endMvp.textContent = m.isOrbital
        ? `MVP 武装：${m.title} · 输出 ${formatCompactNum(m.totalDmg)} (${m.sharePct}%)`
        : `MVP 武装：${m.title} · 输出 ${formatCompactNum(m.totalDmg)} (${m.sharePct}%) · 击杀 ${m.kills}`;
    } else {
      els.endMvp.classList.add("hidden");
    }
  }
  if (els.btnNextStage) els.btnNextStage.classList.toggle("hidden", !hasNext);
  if (els.btnEndless) els.btnEndless.classList.toggle("hidden", !isVictory);
  els.endOverlay.classList.remove("hidden");
}

export function updateUI() {
  if (!els.hudGold) return;
  const stage = MAPS[state.mapId] || STAGES[0];
  if (els.stageBtnLabel) els.stageBtnLabel.textContent = `第 ${stage.code} 关 · ${stage.name}`;
  if (els.hudStars) els.hudStars.textContent = `★ ${getTotalStars()}/${STAGES.length * 3}`;
  if (els.codexCount) els.codexCount.textContent = `图鉴 ${getUnlockedCount()}/${Object.keys(ENEMY_DEFS).length}`;
  if (els.codexNewDot) {
    const hasNewEnemy = state.newlyUnlocked && state.newlyUnlocked.size > 0;
    const hasNewStory = state.newlyUnlockedStory && state.newlyUnlockedStory.size > 0;
    const hasNewMedal = state.newlyUnlockedMedals && state.newlyUnlockedMedals.size > 0;
    els.codexNewDot.classList.toggle("hidden", !(hasNewEnemy || hasNewStory || hasNewMedal));
  }
  if (els.weatherBadge) {
    if (state.weatherType === "none") {
      els.weatherBadge.classList.add("hidden");
    } else {
      els.weatherBadge.classList.remove("hidden", "active-blizzard", "active-ionstorm", "active-voidstorm");
      if (state.weatherType === "blizzard") {
        els.weatherBadge.textContent = state.weatherActive ? "暴风雪来袭（霜脉+30%）" : `暴风雪倒计时 ${Math.ceil(state.weatherTimer)}s`;
        if (state.weatherActive) els.weatherBadge.classList.add("active-blizzard");
      } else if (state.weatherType === "voidstorm") {
        els.weatherBadge.textContent = state.weatherActive ? "虚空乱流（光棱/磁轨+25%）" : `乱流倒计时 ${Math.ceil(state.weatherTimer)}s`;
        if (state.weatherActive) els.weatherBadge.classList.add("active-voidstorm");
      } else {
        els.weatherBadge.textContent = state.weatherActive ? "电磁风暴（雷/光加速）" : `风暴倒计时 ${Math.ceil(state.weatherTimer)}s`;
        if (state.weatherActive) els.weatherBadge.classList.add("active-ionstorm");
      }
    }
  }

  els.hudGold.textContent = `${state.gold}`;
  els.hudHp.textContent = `${state.coreHp}/${MAX_CORE_HP}`;
  els.hudWave.textContent = state.endless ? `${state.wave}/∞` : `${state.wave}/${state.totalWaves}`;
  els.hudScore.textContent = `${state.score}`;
  if (els.wavePreview) els.wavePreview.textContent = describeWave(state.wave + 1);

  if (state.waveActive) {
    if (state.spawnQueue.length === 0) {
      els.btnStartWave.disabled = false;
      els.btnStartWave.textContent = `提前第 ${state.wave + 1} 波 (+25g)`;
    } else {
      els.btnStartWave.disabled = true;
      els.btnStartWave.textContent = `第 ${state.wave} 波进行中`;
    }
  } else {
    els.btnStartWave.disabled = state.gameOver;
    els.btnStartWave.textContent = `开始第 ${state.wave + 1} 波`;
  }

  if (state.orbitalCd > 0) {
    els.btnOrbital.disabled = true;
    els.btnOrbital.textContent = `轰炸冷却 ${Math.ceil(state.orbitalCd)}s`;
  } else {
    els.btnOrbital.disabled = state.gameOver;
    els.btnOrbital.textContent = state.orbitalMode ? "点击战场释放 (Esc)" : "轨道轰炸 (Q)";
  }

  if (els.btnOverdrive) {
    if (state.overdriveTimer > 0) {
      els.btnOverdrive.disabled = true;
      els.btnOverdrive.classList.add("is-active");
      els.btnOverdrive.textContent = `超频生效 ${state.overdriveTimer.toFixed(1)}s`;
    } else if (state.overdriveCd > 0) {
      els.btnOverdrive.disabled = true;
      els.btnOverdrive.classList.remove("is-active");
      els.btnOverdrive.textContent = `超频冷却 ${Math.ceil(state.overdriveCd)}s`;
    } else {
      els.btnOverdrive.disabled = state.gameOver;
      els.btnOverdrive.classList.remove("is-active");
      els.btnOverdrive.textContent = "全军超频 (W)";
    }
  }

  els.btnSpeed.textContent = `${state.speed}x`;
  els.btnPause.textContent = state.paused ? "继续" : "暂停";
  if (els.btnTheme) els.btnTheme.textContent = palette.isLight ? "主题: 浅色" : "主题: 深色";
  els.btnSound.textContent = sound.muted ? "音效: 关" : "音效: 开";

  for (const [id, btn] of Object.entries(towerButtons)) {
    if (!btn) continue;
    const active = state.selectedBuild === id;
    btn.style.borderColor = active ? TOWER_DEFS[id].color : "";
    btn.style.opacity = state.gold >= TOWER_DEFS[id].cost || active ? "1" : "0.62";
  }
  if (els.buildHint) {
    if (state.orbitalMode) els.buildHint.textContent = "点击战场任意位置呼叫轨道轰炸";
    else if (state.selectedBuild) els.buildHint.textContent = `已选 ${TOWER_DEFS[state.selectedBuild].name} · 金框增幅台伤害+25%/射程+15%`;
    else els.buildHint.textContent = "点击空地/增幅台建造，点击晶簇标记集火";
  }
  const sel = state.towers.find((t) => t.id === state.selectedTowerId);
  if (sel) {
    const def = TOWER_DEFS[sel.type];
    const st = getTowerStats(sel);
    const activeSpec = sel.spec && def.specs ? def.specs[sel.spec] : null;
    const canSpec = sel.level === 3 && !sel.spec && !!def.specs;
    const previewSt = sel.level < 3
      ? getTowerNextLevelStats(sel)
      : (canSpec && state.specPreview ? getTowerSpecPreviewStats(sel, state.specPreview) : null);
    const rawLvl = def.levels[sel.level - 1];
    els.inspEmpty.classList.add("hidden");
    els.inspPanel.classList.remove("hidden");
    els.inspDot.style.backgroundColor = def.color;
    els.inspName.textContent = def.name;
    els.inspLevel.classList.remove("badge-spec-a", "badge-spec-b");
    if (activeSpec) {
      els.inspLevel.textContent = `Lv.3·${activeSpec.short}`;
      els.inspLevel.classList.add(sel.spec === "a" ? "badge-spec-a" : "badge-spec-b");
    } else {
      els.inspLevel.textContent = `Lv.${sel.level}`;
    }
    if (els.inspBoost) els.inspBoost.classList.toggle("hidden", !sel.boosted);
    els.inspKills.textContent = `总伤 ${formatCompactNum(sel.totalDmg || 0)} · 击杀 ${sel.kills}`;
    if (previewSt) {
      els.inspDmg.innerHTML = previewSt.dmg !== st.dmg ? `${st.dmg}<span class="stat-up">→${previewSt.dmg}</span>` : `${st.dmg}`;
      els.inspRange.innerHTML = previewSt.range !== st.range ? `${st.range}<span class="stat-up">→${previewSt.range}</span>` : `${st.range}`;
      els.inspRate.innerHTML = previewSt.rate !== st.rate ? `${st.rate.toFixed(2)}<span class="stat-up">→${previewSt.rate.toFixed(2)}s</span>` : `${st.rate.toFixed(2)}s`;
    } else {
      els.inspDmg.textContent = `${st.dmg}`;
      els.inspRange.textContent = `${st.range}`;
      els.inspRate.textContent = `${st.rate.toFixed(2)}s`;
    }
    els.inspPerk.textContent = activeSpec ? `【${activeSpec.name}】${activeSpec.desc}` : def.perk;
    if (els.inspSpecRow) {
      els.inspSpecRow.classList.toggle("hidden", !canSpec);
      if (canSpec) {
        const spA = def.specs.a;
        const spB = def.specs.b;
        if (els.specAName) els.specAName.textContent = `Z ${spA.name}`;
        if (els.specACost) els.specACost.textContent = `${spA.cost}g`;
        if (els.specADesc) els.specADesc.textContent = spA.summary;
        if (els.btnSpecA) els.btnSpecA.disabled = state.gold < spA.cost;
        if (els.specBName) els.specBName.textContent = `X ${spB.name}`;
        if (els.specBCost) els.specBCost.textContent = `${spB.cost}g`;
        if (els.specBDesc) els.specBDesc.textContent = spB.summary;
        if (els.btnSpecB) els.btnSpecB.disabled = state.gold < spB.cost;
      }
    }
    els.btnTarget.textContent = `目标: ${TARGET_LABELS[sel.targetMode]}`;
    els.btnSell.textContent = `出售 ${Math.round(sel.invested * SELL_RATIO)}g`;
    if (activeSpec) {
      els.btnUpgrade.disabled = true;
      els.btnUpgrade.textContent = "专精已觉醒";
    } else if (sel.level >= 3) {
      els.btnUpgrade.disabled = true;
      els.btnUpgrade.textContent = "选择上方专精";
    } else {
      els.btnUpgrade.disabled = state.gold < rawLvl.upgCost;
      els.btnUpgrade.textContent = `升级 ${rawLvl.upgCost}g`;
    }
  } else {
    els.inspEmpty.classList.remove("hidden");
    els.inspPanel.classList.add("hidden");
    if (els.inspSpecRow) els.inspSpecRow.classList.add("hidden");
  }
}
