import {
  SAVE_SCHEMA_MAGIC,
  SAVE_SCHEMA_V5_MAGIC,
  SAVE_SCHEMA_V4_MAGIC,
  SAVE_SCHEMA_V3_MAGIC,
  SAVE_CODE_KEY,
  SAVE_B32_ALPHA
} from "../config/constants.js";
import { STAGES } from "../data/stages.js";
import { ENEMY_DEFS } from "../data/enemies.js";
import { LORE_ARCHIVES } from "../data/story.js";
import { MEDAL_DEFS } from "../data/medals.js";
import { TECH_NODES } from "../data/techTree.js";
import {
  saveData,
  ensureStorySaveShape,
  ensureSaveCollections,
  persistSave,
  getTotalStars,
  getTotalKills,
  getMaxEndlessWave,
  getUnlockedCount,
  getUnlockedStoryCount,
  getUnlockedMedalCount
} from "./saveManager.js";

const LEGACY_STAGE_COUNT = 8;
const LEGACY_ENEMY_COUNT = 8;
const LEGACY_LORE_COUNT = 10;
const V4_MEDAL_COUNT = 12;

const V5_STAGE_COUNT = 12;
const V5_ENEMY_COUNT = 10;
const V5_LORE_COUNT = 14;
const V5_MEDAL_COUNT = 14;

export function fnv1aBytes(bytes) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i] & 0xFF;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function computeSaveSeed() {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < SAVE_CODE_KEY.length; i++) {
    h ^= SAVE_CODE_KEY.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function makeKeystream(salt) {
  let s = (computeSaveSeed() ^ Math.imul(salt & 0xFF, 2654435761)) >>> 0;
  if (s === 0) s = 0x6D2B79F5;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17; s >>>= 0;
    s ^= s << 5; s >>>= 0;
    return (s >>> 24) & 0xFF;
  };
}

function randomSaltByte() {
  try {
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      const buf = new Uint8Array(1);
      crypto.getRandomValues(buf);
      return buf[0];
    }
  } catch (_) { /* fallback below */ }
  return Math.floor(Math.random() * 256) & 0xFF;
}

export function writeVarint(out, val) {
  let n = Math.max(0, Math.floor(Number(val) || 0));
  while (n >= 0x80) {
    out.push((n & 0x7F) | 0x80);
    n = Math.floor(n / 128);
  }
  out.push(n & 0x7F);
}

export function readVarint(bytes, pos) {
  let result = 0;
  let mult = 1;
  let count = 0;
  while (pos < bytes.length) {
    const b = bytes[pos++];
    result += (b & 0x7F) * mult;
    if (!Number.isSafeInteger(result)) return null;
    if ((b & 0x80) === 0) return { value: result, pos };
    mult *= 128;
    count++;
    if (count > 8) return null;
  }
  return null;
}

export function encodeBase32Custom(bytes) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | (bytes[i] & 0xFF);
    bits += 8;
    while (bits >= 5) {
      out += SAVE_B32_ALPHA[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    out += SAVE_B32_ALPHA[(value << (5 - bits)) & 31];
  }
  return out;
}

export function decodeBase32Custom(str) {
  let bits = 0;
  let value = 0;
  const out = [];
  for (let i = 0; i < str.length; i++) {
    const idx = SAVE_B32_ALPHA.indexOf(str[i]);
    if (idx === -1) return null;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xFF);
      bits -= 8;
    }
  }
  return out;
}

function applyImpliedLoreUnlocks() {
  const st = ensureStorySaveShape();
  const totalStars = getTotalStars();
  for (const item of LORE_ARCHIVES) {
    if (st.unlockedLore[item.id]) continue;
    const rule = item.unlockRule;
    if (!rule) continue;
    if (rule.type === "prologue" && st.prologueSeen) {
      st.unlockedLore[item.id] = true;
    } else if (rule.type === "stageClear" && ((saveData.stars[rule.stageId] || 0) > 0 || st.seenDebriefings[rule.stageId])) {
      st.unlockedLore[item.id] = true;
    } else if (rule.type === "stars" && totalStars >= rule.count) {
      st.unlockedLore[item.id] = true;
    }
  }
}

function applyImpliedMedalUnlocks() {
  ensureSaveCollections();
  const maxEndless = getMaxEndlessWave();
  if (STAGES.some((s) => (saveData.stars[s.id] || 0) >= 1)) saveData.medals.medal_first_clear = true;
  if (STAGES.some((s) => (saveData.stars[s.id] || 0) >= 3)) saveData.medals.medal_flawless = true;
  if (STAGES.slice(0, LEGACY_STAGE_COUNT).every((s) => (saveData.stars[s.id] || 0) >= 1)) saveData.medals.medal_campaign_clear = true;
  if (getTotalStars() >= 24) saveData.medals.medal_all_stars = true;
  if (STAGES.slice(0, 12).every((s) => (saveData.stars[s.id] || 0) >= 1)) saveData.medals.medal_rift_conqueror = true;
  if (getTotalStars() >= 36) saveData.medals.medal_supreme_marshal = true;
  if (STAGES.every((s) => (saveData.stars[s.id] || 0) >= 1)) saveData.medals.medal_abyss_breaker = true;
  if (getTotalStars() >= STAGES.length * 3) saveData.medals.medal_eternal_marshal = true;
  if ((saveData.contractClears || 0) >= 1) saveData.medals.medal_contract_victor = true;
  if ((saveData.dailyClears || 0) >= 1) saveData.medals.medal_daily_vanguard = true;
  if (getUnlockedCount() >= Object.keys(ENEMY_DEFS).length) saveData.medals.medal_codex_hunter = true;
  if (getTotalKills() >= 500 && (saveData.enemyKills.titan || 0) >= 10) saveData.medals.medal_slayer_500 = true;
  if (maxEndless >= 20) saveData.medals.medal_endless_20 = true;
  if (maxEndless >= 30) saveData.medals.medal_endless_30 = true;
}

function getLocalSpentTechStars() {
  let spent = 0;
  for (const node of TECH_NODES) {
    const rank = Math.max(0, Math.min(node.maxRank, Math.floor(Number(saveData.tech[node.id]) || 0)));
    for (let i = 0; i < rank; i++) {
      spent += node.costs[i] || 0;
    }
  }
  return spent;
}

function mergeDecodedSave(
  starsPacked,
  seenMask,
  storyFlags,
  briefingsMask,
  debriefingsMask,
  loreMask,
  medalsMask,
  techPacked,
  hasTech,
  scores,
  kills,
  endlessWaves,
  dailyClears,
  dailyBestScore,
  contractClears
) {
  ensureSaveCollections();
  const st = ensureStorySaveShape();
  const stageIds = STAGES.map((s) => s.id);
  const enemyIds = Object.keys(ENEMY_DEFS);
  const prevStars = getTotalStars();
  const prevSeen = getUnlockedCount();
  const prevStory = getUnlockedStoryCount();
  const prevMedals = getUnlockedMedalCount();

  for (let i = 0; i < stageIds.length; i++) {
    const id = stageIds[i];
    const earned = (starsPacked >>> (i * 2)) & 3;
    if (earned > (saveData.stars[id] || 0)) saveData.stars[id] = earned;
    if ((scores[i] || 0) > (saveData.bestScore[id] || 0)) saveData.bestScore[id] = scores[i];
    if ((endlessWaves[i] || 0) > (saveData.endlessBestWave[id] || 0)) saveData.endlessBestWave[id] = endlessWaves[i];
    if (((briefingsMask >>> i) & 1) === 1) st.seenBriefings[id] = true;
    if (((debriefingsMask >>> i) & 1) === 1) st.seenDebriefings[id] = true;
  }
  for (let i = 0; i < enemyIds.length; i++) {
    const id = enemyIds[i];
    if ((kills[i] || 0) > (saveData.enemyKills[id] || 0)) saveData.enemyKills[id] = kills[i];
    if (((seenMask >>> i) & 1) === 1 || (saveData.enemyKills[id] || 0) > 0) {
      saveData.seenEnemies[id] = true;
    }
  }
  if ((storyFlags & 1) === 1) st.prologueSeen = true;
  if ((storyFlags & 2) === 2) st.epilogueSeen = true;
  if ((storyFlags & 4) === 4) st.finaleSeen = true;
  if ((storyFlags & 8) === 8) st.act3FinaleSeen = true;

  for (let i = 0; i < LORE_ARCHIVES.length; i++) {
    if (((loreMask >>> i) & 1) === 1) {
      st.unlockedLore[LORE_ARCHIVES[i].id] = true;
    }
  }
  for (let i = 0; i < MEDAL_DEFS.length; i++) {
    if (((medalsMask >>> i) & 1) === 1) {
      saveData.medals[MEDAL_DEFS[i].id] = true;
    }
  }

  saveData.dailyClears = Math.max(saveData.dailyClears || 0, Math.max(0, Math.floor(Number(dailyClears) || 0)));
  saveData.dailyBestScore = Math.max(saveData.dailyBestScore || 0, Math.max(0, Math.floor(Number(dailyBestScore) || 0)));
  saveData.contractClears = Math.max(saveData.contractClears || 0, Math.max(0, Math.floor(Number(contractClears) || 0)));

  if (hasTech) {
    const localSpent = getLocalSpentTechStars();
    if (localSpent === 0) {
      if (techPacked > 0) {
        const maxBudget = getTotalStars();
        let usedBudget = 0;
        for (let i = 0; i < TECH_NODES.length; i++) {
          const node = TECH_NODES[i];
          const importedRank = Math.max(0, Math.min(node.maxRank, (techPacked >>> (i * 3)) & 7));
          let appliedRank = 0;
          for (let r = 0; r < importedRank; r++) {
            const cost = node.costs[r] || 0;
            if (usedBudget + cost <= maxBudget) {
              usedBudget += cost;
              appliedRank += 1;
            } else {
              break;
            }
          }
          saveData.tech[node.id] = appliedRank;
        }
      }
      if ((storyFlags & 16) === 16) {
        saveData.techDisabled = true;
      }
    }
  }

  applyImpliedLoreUnlocks();
  applyImpliedMedalUnlocks();
  persistSave();

  const totalStars = getTotalStars();
  const totalSeen = getUnlockedCount();
  const totalStory = getUnlockedStoryCount();
  const totalMedals = getUnlockedMedalCount();
  return {
    ok: true,
    totalStars,
    totalSeen,
    totalStory,
    totalMedals,
    maxEndlessWave: getMaxEndlessWave(),
    addedStars: Math.max(0, totalStars - prevStars),
    addedSeen: Math.max(0, totalSeen - prevSeen),
    addedStory: Math.max(0, totalStory - prevStory),
    addedMedals: Math.max(0, totalMedals - prevMedals)
  };
}

export function encodeSaveCode({ schemaMagic = SAVE_SCHEMA_MAGIC } = {}) {
  ensureSaveCollections();
  const st = ensureStorySaveShape();
  const isLegacyV3 = schemaMagic === SAVE_SCHEMA_V3_MAGIC;
  const isLegacyV4 = schemaMagic === SAVE_SCHEMA_V4_MAGIC;
  const isLegacyV34 = isLegacyV3 || isLegacyV4;
  const isV5 = schemaMagic === SAVE_SCHEMA_V5_MAGIC;

  const stageLimit = isLegacyV34 ? LEGACY_STAGE_COUNT : isV5 ? V5_STAGE_COUNT : STAGES.length;
  const enemyLimit = isLegacyV34 ? LEGACY_ENEMY_COUNT : isV5 ? V5_ENEMY_COUNT : Object.keys(ENEMY_DEFS).length;
  const loreCap = isLegacyV34
    ? Math.min(LEGACY_LORE_COUNT, LORE_ARCHIVES.length)
    : isV5
      ? Math.min(V5_LORE_COUNT, LORE_ARCHIVES.length)
      : LORE_ARCHIVES.length;
  const medalCap = isLegacyV4
    ? Math.min(V4_MEDAL_COUNT, MEDAL_DEFS.length)
    : isV5
      ? Math.min(V5_MEDAL_COUNT, MEDAL_DEFS.length)
      : MEDAL_DEFS.length;

  const stageIds = STAGES.map((s) => s.id).slice(0, stageLimit);
  const enemyIds = Object.keys(ENEMY_DEFS).slice(0, enemyLimit);

  let starsPacked = 0;
  let briefingsMask = 0;
  let debriefingsMask = 0;
  for (let i = 0; i < stageIds.length; i++) {
    const id = stageIds[i];
    const earned = Math.max(0, Math.min(3, Math.floor(Number(saveData.stars[id]) || 0)));
    starsPacked = (starsPacked | ((earned & 3) << (i * 2))) >>> 0;
    if (st.seenBriefings[id]) briefingsMask = (briefingsMask | (1 << i)) >>> 0;
    if (st.seenDebriefings[id]) debriefingsMask = (debriefingsMask | (1 << i)) >>> 0;
  }

  let seenMask = 0;
  for (let i = 0; i < enemyIds.length; i++) {
    const id = enemyIds[i];
    if (saveData.seenEnemies[id] || (saveData.enemyKills[id] || 0) > 0) {
      seenMask = (seenMask | (1 << i)) >>> 0;
    }
  }

  const storyFlags =
    (st.prologueSeen ? 1 : 0) |
    (st.epilogueSeen ? 2 : 0) |
    (!isLegacyV34 && st.finaleSeen ? 4 : 0) |
    (!isLegacyV34 && !isV5 && st.act3FinaleSeen ? 8 : 0) |
    (!isLegacyV34 && !isV5 && saveData.techDisabled ? 16 : 0);

  let loreMask = 0;
  for (let i = 0; i < loreCap; i++) {
    if (st.unlockedLore[LORE_ARCHIVES[i].id]) loreMask = (loreMask | (1 << i)) >>> 0;
  }

  let medalsMask = 0;
  if (!isLegacyV3) {
    for (let i = 0; i < medalCap; i++) {
      if (saveData.medals[MEDAL_DEFS[i].id]) medalsMask = (medalsMask | (1 << i)) >>> 0;
    }
  }

  let plain;
  if (isLegacyV34) {
    plain = [
      isLegacyV3 ? SAVE_SCHEMA_V3_MAGIC : SAVE_SCHEMA_V4_MAGIC,
      starsPacked & 0xFF,
      (starsPacked >>> 8) & 0xFF,
      seenMask & 0xFF,
      storyFlags & 0xFF,
      briefingsMask & 0xFF,
      debriefingsMask & 0xFF,
      loreMask & 0xFF,
      (loreMask >>> 8) & 0xFF
    ];
    if (isLegacyV4) {
      plain.push(medalsMask & 0xFF, (medalsMask >>> 8) & 0xFF);
    }
  } else if (isV5) {
    plain = [
      SAVE_SCHEMA_V5_MAGIC,
      starsPacked & 0xFF,
      (starsPacked >>> 8) & 0xFF,
      (starsPacked >>> 16) & 0xFF,
      (starsPacked >>> 24) & 0xFF,
      seenMask & 0xFF,
      (seenMask >>> 8) & 0xFF,
      storyFlags & 0xFF,
      briefingsMask & 0xFF,
      (briefingsMask >>> 8) & 0xFF,
      debriefingsMask & 0xFF,
      (debriefingsMask >>> 8) & 0xFF,
      loreMask & 0xFF,
      (loreMask >>> 8) & 0xFF,
      medalsMask & 0xFF,
      (medalsMask >>> 8) & 0xFF
    ];
  } else {
    let techPacked = 0;
    for (let i = 0; i < TECH_NODES.length; i++) {
      const node = TECH_NODES[i];
      const rank = Math.max(0, Math.min(node.maxRank, Math.floor(Number(saveData.tech[node.id]) || 0)));
      techPacked = (techPacked | ((rank & 7) << (i * 3))) >>> 0;
    }
    plain = [
      SAVE_SCHEMA_MAGIC,
      starsPacked & 0xFF,
      (starsPacked >>> 8) & 0xFF,
      (starsPacked >>> 16) & 0xFF,
      (starsPacked >>> 24) & 0xFF,
      seenMask & 0xFF,
      (seenMask >>> 8) & 0xFF,
      storyFlags & 0xFF,
      briefingsMask & 0xFF,
      (briefingsMask >>> 8) & 0xFF,
      debriefingsMask & 0xFF,
      (debriefingsMask >>> 8) & 0xFF,
      loreMask & 0xFF,
      (loreMask >>> 8) & 0xFF,
      (loreMask >>> 16) & 0xFF,
      medalsMask & 0xFF,
      (medalsMask >>> 8) & 0xFF,
      (medalsMask >>> 16) & 0xFF,
      techPacked & 0xFF,
      (techPacked >>> 8) & 0xFF,
      (techPacked >>> 16) & 0xFF
    ];
  }

  for (let i = 0; i < stageIds.length; i++) writeVarint(plain, saveData.bestScore[stageIds[i]] || 0);
  for (let i = 0; i < enemyIds.length; i++) writeVarint(plain, saveData.enemyKills[enemyIds[i]] || 0);
  if (!isLegacyV3) {
    for (let i = 0; i < stageIds.length; i++) writeVarint(plain, saveData.endlessBestWave[stageIds[i]] || 0);
  }
  if (!isLegacyV34 && !isV5) {
    writeVarint(plain, saveData.dailyClears || 0);
    writeVarint(plain, saveData.dailyBestScore || 0);
    writeVarint(plain, saveData.contractClears || 0);
  }

  const tag = fnv1aBytes(plain) & 0xFFFF;
  const framed = plain.concat([tag & 0xFF, (tag >>> 8) & 0xFF]);

  const salt = randomSaltByte();
  const nextK = makeKeystream(salt);
  const out = [salt];
  let prev = (salt ^ 0xA5) & 0xFF;
  for (let i = 0; i < framed.length; i++) {
    const c = (framed[i] ^ nextK() ^ prev) & 0xFF;
    out.push(c);
    prev = c;
  }
  return encodeBase32Custom(out);
}

export function importSaveCode(raw) {
  const cleaned = String(raw || "").trim().toUpperCase().replace(/[\s-]+/g, "");
  if (!cleaned) return { ok: false, error: "请先粘贴存档码" };
  const rawBytes = decodeBase32Custom(cleaned);
  // Minimum valid legacy 0xB3 payload is 1 (salt) + 9 (hdr) + 8 (scores) + 8 (kills) + 2 (tag) = 28 bytes
  if (!rawBytes || rawBytes.length < 28) {
    return { ok: false, error: "存档码格式无效或已损坏" };
  }
  const salt = rawBytes[0];
  const nextK = makeKeystream(salt);
  const framed = [];
  let prev = (salt ^ 0xA5) & 0xFF;
  for (let i = 1; i < rawBytes.length; i++) {
    const c = rawBytes[i] & 0xFF;
    framed.push((c ^ nextK() ^ prev) & 0xFF);
    prev = c;
  }
  if (framed.length < 11) return { ok: false, error: "存档码格式无效或已损坏" };
  const plain = framed.slice(0, framed.length - 2);
  const tag = framed[framed.length - 2] | (framed[framed.length - 1] << 8);
  const magic = plain[0];
  const validMagic =
    magic === SAVE_SCHEMA_MAGIC ||
    magic === SAVE_SCHEMA_V5_MAGIC ||
    magic === SAVE_SCHEMA_V4_MAGIC ||
    magic === SAVE_SCHEMA_V3_MAGIC;
  if ((fnv1aBytes(plain) & 0xFFFF) !== tag || !validMagic) {
    return { ok: false, error: "存档码格式无效或校验失败" };
  }

  const stageIds = STAGES.map((s) => s.id);
  const enemyIds = Object.keys(ENEMY_DEFS);

  let starsPacked = 0;
  let seenMask = 0;
  let storyFlags = 0;
  let briefingsMask = 0;
  let debriefingsMask = 0;
  let loreMask = 0;
  let medalsMask = 0;
  let techPacked = 0;
  let hasTech = false;
  let hasSummary = false;
  let pos = 0;
  let readStages = LEGACY_STAGE_COUNT;
  let readEnemies = LEGACY_ENEMY_COUNT;
  let hasEndless = false;

  if (magic === SAVE_SCHEMA_MAGIC) {
    if (plain.length < 21) return { ok: false, error: "存档码格式无效或已损坏" };
    starsPacked = (plain[1] | (plain[2] << 8) | (plain[3] << 16) | (plain[4] << 24)) >>> 0;
    seenMask = plain[5] | (plain[6] << 8);
    storyFlags = plain[7];
    briefingsMask = plain[8] | (plain[9] << 8);
    debriefingsMask = plain[10] | (plain[11] << 8);
    loreMask = (plain[12] | (plain[13] << 8) | (plain[14] << 16)) >>> 0;
    medalsMask = (plain[15] | (plain[16] << 8) | (plain[17] << 16)) >>> 0;
    techPacked = (plain[18] | (plain[19] << 8) | (plain[20] << 16)) >>> 0;
    pos = 21;
    readStages = stageIds.length;
    readEnemies = enemyIds.length;
    hasEndless = true;
    hasTech = true;
    hasSummary = true;
  } else if (magic === SAVE_SCHEMA_V5_MAGIC) {
    if (plain.length < 16) return { ok: false, error: "存档码格式无效或已损坏" };
    starsPacked = (plain[1] | (plain[2] << 8) | (plain[3] << 16) | (plain[4] << 24)) >>> 0;
    seenMask = plain[5] | (plain[6] << 8);
    storyFlags = plain[7];
    briefingsMask = plain[8] | (plain[9] << 8);
    debriefingsMask = plain[10] | (plain[11] << 8);
    loreMask = plain[12] | (plain[13] << 8);
    medalsMask = plain[14] | (plain[15] << 8);
    pos = 16;
    readStages = Math.min(V5_STAGE_COUNT, stageIds.length);
    readEnemies = Math.min(V5_ENEMY_COUNT, enemyIds.length);
    hasEndless = true;
  } else {
    const isV4 = magic === SAVE_SCHEMA_V4_MAGIC;
    if (isV4 && plain.length < 11) return { ok: false, error: "存档码格式无效或已损坏" };
    starsPacked = (plain[1] | (plain[2] << 8)) >>> 0;
    seenMask = plain[3];
    storyFlags = plain[4];
    briefingsMask = plain[5];
    debriefingsMask = plain[6];
    loreMask = plain[7] | (plain[8] << 8);
    medalsMask = isV4 ? (plain[9] | (plain[10] << 8)) : 0;
    pos = isV4 ? 11 : 9;
    hasEndless = isV4;
  }

  const scores = [];
  const kills = [];
  const endlessWaves = [];
  for (let i = 0; i < readStages; i++) {
    const r = readVarint(plain, pos);
    if (!r) return { ok: false, error: "存档码最高分数据损坏" };
    scores.push(r.value);
    pos = r.pos;
  }
  while (scores.length < stageIds.length) scores.push(0);

  for (let i = 0; i < readEnemies; i++) {
    const r = readVarint(plain, pos);
    if (!r) return { ok: false, error: "存档码击杀数数据损坏" };
    kills.push(r.value);
    pos = r.pos;
  }
  while (kills.length < enemyIds.length) kills.push(0);

  if (hasEndless) {
    for (let i = 0; i < readStages; i++) {
      const r = readVarint(plain, pos);
      if (!r) return { ok: false, error: "存档码无尽波次数据损坏" };
      endlessWaves.push(r.value);
      pos = r.pos;
    }
  }
  while (endlessWaves.length < stageIds.length) endlessWaves.push(0);

  let dailyClears = 0;
  let dailyBestScore = 0;
  let contractClears = 0;
  if (hasSummary) {
    const rDaily = readVarint(plain, pos);
    if (!rDaily) return { ok: false, error: "存档码每日挑战数据损坏" };
    dailyClears = rDaily.value;
    pos = rDaily.pos;

    const rDailyBest = readVarint(plain, pos);
    if (!rDailyBest) return { ok: false, error: "存档码每日最高分数据损坏" };
    dailyBestScore = rDailyBest.value;
    pos = rDailyBest.pos;

    const rContract = readVarint(plain, pos);
    if (!rContract) return { ok: false, error: "存档码合约数据损坏" };
    contractClears = rContract.value;
    pos = rContract.pos;
  }

  if (pos !== plain.length) return { ok: false, error: "存档码包含多余数据" };
  return mergeDecodedSave(
    starsPacked,
    seenMask,
    storyFlags,
    briefingsMask,
    debriefingsMask,
    loreMask,
    medalsMask,
    techPacked,
    hasTech,
    scores,
    kills,
    endlessWaves,
    dailyClears,
    dailyBestScore,
    contractClears
  );
}
