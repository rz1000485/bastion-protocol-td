import { SAVE_SCHEMA_MAGIC, SAVE_CODE_KEY, SAVE_B32_ALPHA } from "../config/constants.js";
import { STAGES } from "../data/stages.js";
import { ENEMY_DEFS } from "../data/enemies.js";
import { LORE_ARCHIVES } from "../data/story.js";
import {
  saveData,
  ensureStorySaveShape,
  persistSave,
  getTotalStars,
  getUnlockedCount,
  getUnlockedStoryCount
} from "./saveManager.js";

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

function mergeDecodedSave(starsPacked, seenMask, storyFlags, briefingsMask, debriefingsMask, loreMask, scores, kills) {
  const st = ensureStorySaveShape();
  const stageIds = STAGES.map((s) => s.id);
  const enemyIds = Object.keys(ENEMY_DEFS);
  const prevStars = getTotalStars();
  const prevSeen = getUnlockedCount();
  const prevStory = getUnlockedStoryCount();

  for (let i = 0; i < stageIds.length; i++) {
    const id = stageIds[i];
    const earned = (starsPacked >> (i * 2)) & 3;
    if (earned > (saveData.stars[id] || 0)) saveData.stars[id] = earned;
    if (scores[i] > (saveData.bestScore[id] || 0)) saveData.bestScore[id] = scores[i];
    if (((briefingsMask >> i) & 1) === 1) st.seenBriefings[id] = true;
    if (((debriefingsMask >> i) & 1) === 1) st.seenDebriefings[id] = true;
  }
  for (let i = 0; i < enemyIds.length; i++) {
    const id = enemyIds[i];
    if (kills[i] > (saveData.enemyKills[id] || 0)) saveData.enemyKills[id] = kills[i];
    if (((seenMask >> i) & 1) === 1 || (saveData.enemyKills[id] || 0) > 0) {
      saveData.seenEnemies[id] = true;
    }
  }
  if ((storyFlags & 1) === 1) st.prologueSeen = true;
  if ((storyFlags & 2) === 2) st.epilogueSeen = true;
  for (let i = 0; i < LORE_ARCHIVES.length; i++) {
    if (((loreMask >> i) & 1) === 1) {
      st.unlockedLore[LORE_ARCHIVES[i].id] = true;
    }
  }
  applyImpliedLoreUnlocks();
  persistSave();

  const totalStars = getTotalStars();
  const totalSeen = getUnlockedCount();
  const totalStory = getUnlockedStoryCount();
  return {
    ok: true,
    totalStars,
    totalSeen,
    totalStory,
    addedStars: Math.max(0, totalStars - prevStars),
    addedSeen: Math.max(0, totalSeen - prevSeen),
    addedStory: Math.max(0, totalStory - prevStory)
  };
}

export function encodeSaveCode() {
  const st = ensureStorySaveShape();
  const stageIds = STAGES.map((s) => s.id);
  const enemyIds = Object.keys(ENEMY_DEFS);

  let starsPacked = 0;
  let briefingsMask = 0;
  let debriefingsMask = 0;
  for (let i = 0; i < stageIds.length; i++) {
    const id = stageIds[i];
    const earned = Math.max(0, Math.min(3, Math.floor(Number(saveData.stars[id]) || 0)));
    starsPacked |= (earned << (i * 2));
    if (st.seenBriefings[id]) briefingsMask |= (1 << i);
    if (st.seenDebriefings[id]) debriefingsMask |= (1 << i);
  }

  let seenMask = 0;
  for (let i = 0; i < enemyIds.length; i++) {
    const id = enemyIds[i];
    if (saveData.seenEnemies[id] || (saveData.enemyKills[id] || 0) > 0) {
      seenMask |= (1 << i);
    }
  }

  const storyFlags = (st.prologueSeen ? 1 : 0) | (st.epilogueSeen ? 2 : 0);
  let loreMask = 0;
  for (let i = 0; i < LORE_ARCHIVES.length; i++) {
    if (st.unlockedLore[LORE_ARCHIVES[i].id]) loreMask |= (1 << i);
  }

  const plain = [
    SAVE_SCHEMA_MAGIC,
    starsPacked & 0xFF,
    (starsPacked >> 8) & 0xFF,
    seenMask & 0xFF,
    storyFlags & 0xFF,
    briefingsMask & 0xFF,
    debriefingsMask & 0xFF,
    loreMask & 0xFF,
    (loreMask >> 8) & 0xFF
  ];
  for (let i = 0; i < stageIds.length; i++) writeVarint(plain, saveData.bestScore[stageIds[i]] || 0);
  for (let i = 0; i < enemyIds.length; i++) writeVarint(plain, saveData.enemyKills[enemyIds[i]] || 0);

  const tag = fnv1aBytes(plain) & 0xFFFF;
  const framed = plain.concat([tag & 0xFF, (tag >> 8) & 0xFF]);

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
  if (!rawBytes || rawBytes.length < 12 + STAGES.length + Object.keys(ENEMY_DEFS).length) {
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
  if ((fnv1aBytes(plain) & 0xFFFF) !== tag || plain[0] !== SAVE_SCHEMA_MAGIC) {
    return { ok: false, error: "存档码格式无效或校验失败" };
  }
  const stageIds = STAGES.map((s) => s.id);
  const enemyIds = Object.keys(ENEMY_DEFS);
  const starsPacked = plain[1] | (plain[2] << 8);
  const seenMask = plain[3];
  const storyFlags = plain[4];
  const briefingsMask = plain[5];
  const debriefingsMask = plain[6];
  const loreMask = plain[7] | (plain[8] << 8);

  const scores = [];
  const kills = [];
  let pos = 9;
  for (let i = 0; i < stageIds.length; i++) {
    const r = readVarint(plain, pos);
    if (!r) return { ok: false, error: "存档码最高分数据损坏" };
    scores.push(r.value);
    pos = r.pos;
  }
  for (let i = 0; i < enemyIds.length; i++) {
    const r = readVarint(plain, pos);
    if (!r) return { ok: false, error: "存档码击杀数数据损坏" };
    kills.push(r.value);
    pos = r.pos;
  }
  if (pos !== plain.length) return { ok: false, error: "存档码包含多余数据" };
  return mergeDecodedSave(starsPacked, seenMask, storyFlags, briefingsMask, debriefingsMask, loreMask, scores, kills);
}
