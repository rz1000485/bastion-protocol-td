import { SAVE_CODE_VERSION } from "../config/constants.js";
import { STAGES } from "../data/stages.js";
import { ENEMY_DEFS } from "../data/enemies.js";
import { saveData, persistSave, getTotalStars, getUnlockedCount } from "./saveManager.js";

export function computeSaveChecksum(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h % 46656).toString(36).toUpperCase().padStart(3, "0");
}

export function encodeIntList36(values) {
  const list = values.map((v) => Math.max(0, Math.floor(Number(v) || 0)));
  let end = list.length;
  while (end > 1 && list[end - 1] === 0) end--;
  return list.slice(0, end).map((v) => v.toString(36).toUpperCase()).join(".");
}

export function decodeIntList36(segment, expectedLen) {
  if (!segment || typeof segment !== "string") return null;
  const parts = segment.split(".");
  if (parts.length > expectedLen) return null;
  const out = new Array(expectedLen).fill(0);
  for (let i = 0; i < parts.length; i++) {
    const token = parts[i];
    if (!/^[0-9A-Z]+$/.test(token)) return null;
    const n = parseInt(token, 36);
    if (!Number.isSafeInteger(n) || n < 0) return null;
    out[i] = n;
  }
  return out;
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
  const scores36 = encodeIntList36(stageIds.map((id) => saveData.bestScore[id] || 0));
  const kills36 = encodeIntList36(enemyIds.map((id) => saveData.enemyKills[id] || 0));
  const body = `${SAVE_CODE_VERSION}-${starsPacked.toString(36).toUpperCase()}-${seenMask.toString(36).toUpperCase()}-${scores36}-${kills36}`;
  return `${body}-${computeSaveChecksum(body)}`;
}

export function importSaveCode(raw) {
  const cleaned = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
  if (!cleaned) return { ok: false, error: "请先粘贴存档码" };
  const parts = cleaned.split("-");
  if (parts.length !== 6) return { ok: false, error: "存档码格式无效（段数不匹配）" };
  const [ver, starsTok, seenTok, scoresTok, killsTok, checkTok] = parts;
  if (ver !== SAVE_CODE_VERSION) return { ok: false, error: `不支持的存档版本：${ver}` };
  const body = `${ver}-${starsTok}-${seenTok}-${scoresTok}-${killsTok}`;
  if (checkTok !== computeSaveChecksum(body)) return { ok: false, error: "校验码不匹配，可能复制漏字或被改动" };
  if (!/^[0-9A-Z]+$/.test(starsTok) || !/^[0-9A-Z]+$/.test(seenTok)) {
    return { ok: false, error: "存档码包含非法字符" };
  }
  const stageIds = STAGES.map((s) => s.id);
  const enemyIds = Object.keys(ENEMY_DEFS);
  const starsPacked = parseInt(starsTok, 36);
  const seenMask = parseInt(seenTok, 36);
  const maxStarsPacked = (1 << (stageIds.length * 2)) - 1;
  const maxSeenMask = (1 << enemyIds.length) - 1;
  if (!Number.isSafeInteger(starsPacked) || starsPacked < 0 || starsPacked > maxStarsPacked) {
    return { ok: false, error: "星级数据超出范围" };
  }
  if (!Number.isSafeInteger(seenMask) || seenMask < 0 || seenMask > maxSeenMask) {
    return { ok: false, error: "图鉴数据超出范围" };
  }
  const scores = decodeIntList36(scoresTok, stageIds.length);
  const kills = decodeIntList36(killsTok, enemyIds.length);
  if (!scores || !kills) return { ok: false, error: "最高分或击杀数数据格式错误" };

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
