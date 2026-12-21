import { SAVE_CODE_VERSION, SAVE_CODE_KEY, SAVE_B32_ALPHA } from "../config/constants.js";
import { STAGES } from "../data/stages.js";
import { ENEMY_DEFS } from "../data/enemies.js";
import { saveData, persistSave, getTotalStars, getUnlockedCount } from "./saveManager.js";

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

function mergeDecodedSave(starsPacked, seenMask, scores, kills) {
  const stageIds = STAGES.map((s) => s.id);
  const enemyIds = Object.keys(ENEMY_DEFS);
  const prevStars = getTotalStars();
  const prevSeen = getUnlockedCount();
  for (let i = 0; i < stageIds.length; i++) {
    const id = stageIds[i];
    const st = (starsPacked >> (i * 2)) & 3;
    if (st > (saveData.stars[id] || 0)) saveData.stars[id] = st;
    if (scores[i] > (saveData.bestScore[id] || 0)) saveData.bestScore[id] = scores[i];
  }
  for (let i = 0; i < enemyIds.length; i++) {
    const id = enemyIds[i];
    if (kills[i] > (saveData.enemyKills[id] || 0)) saveData.enemyKills[id] = kills[i];
    if (((seenMask >> i) & 1) === 1 || (saveData.enemyKills[id] || 0) > 0) {
      saveData.seenEnemies[id] = true;
    }
  }
  persistSave();
  const totalStars = getTotalStars();
  const totalSeen = getUnlockedCount();
  return {
    ok: true,
    totalStars,
    totalSeen,
    addedStars: Math.max(0, totalStars - prevStars),
    addedSeen: Math.max(0, totalSeen - prevSeen)
  };
}

export function encodeSaveCode() {
  const stageIds = STAGES.map((s) => s.id);
  const enemyIds = Object.keys(ENEMY_DEFS);
  let starsPacked = 0;
  for (let i = 0; i < stageIds.length; i++) {
    const st = Math.max(0, Math.min(3, Math.floor(Number(saveData.stars[stageIds[i]]) || 0)));
    starsPacked |= (st << (i * 2));
  }
  let seenMask = 0;
  for (let i = 0; i < enemyIds.length; i++) {
    const id = enemyIds[i];
    if (saveData.seenEnemies[id] || (saveData.enemyKills[id] || 0) > 0) {
      seenMask |= (1 << i);
    }
  }
  const plain = [starsPacked & 0xFF, (starsPacked >> 8) & 0xFF, seenMask & 0xFF];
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
  return `${SAVE_CODE_VERSION}-${encodeBase32Custom(out)}`;
}

export function importSaveCode(raw) {
  const cleaned = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
  if (!cleaned) return { ok: false, error: "请先粘贴存档码" };
  if (!cleaned.startsWith(`${SAVE_CODE_VERSION}-`)) {
    return { ok: false, error: "不支持的存档码格式或版本" };
  }
  const payload = cleaned.slice(SAVE_CODE_VERSION.length + 1).replace(/-/g, "");
  if (!payload) return { ok: false, error: "存档码内容为空" };
  const rawBytes = decodeBase32Custom(payload);
  if (!rawBytes || rawBytes.length < 6 + STAGES.length + Object.keys(ENEMY_DEFS).length) {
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
  if (framed.length < 5) return { ok: false, error: "存档码长度异常" };
  const plain = framed.slice(0, framed.length - 2);
  const tag = framed[framed.length - 2] | (framed[framed.length - 1] << 8);
  if ((fnv1aBytes(plain) & 0xFFFF) !== tag) {
    return { ok: false, error: "校验失败，可能复制漏字或存档码无效" };
  }
  const stageIds = STAGES.map((s) => s.id);
  const enemyIds = Object.keys(ENEMY_DEFS);
  const starsPacked = plain[0] | (plain[1] << 8);
  const seenMask = plain[2];
  const scores = [];
  const kills = [];
  let pos = 3;
  for (let i = 0; i < stageIds.length; i++) {
    const r = readVarint(plain, pos);
    if (!r) return { ok: false, error: "最高分数据损坏" };
    scores.push(r.value);
    pos = r.pos;
  }
  for (let i = 0; i < enemyIds.length; i++) {
    const r = readVarint(plain, pos);
    if (!r) return { ok: false, error: "击杀数数据损坏" };
    kills.push(r.value);
    pos = r.pos;
  }
  if (pos !== plain.length) return { ok: false, error: "存档码包含多余数据" };
  return mergeDecodedSave(starsPacked, seenMask, scores, kills);
}
