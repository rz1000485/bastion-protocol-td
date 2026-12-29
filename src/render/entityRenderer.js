import { TOWER_DEFS } from "../data/towers.js";
import { state } from "../core/state.js";
import { palette } from "./palette.js";
import { drawRoundedRect, getCtx } from "./canvasUtils.js";

export function drawTowerSprite(ctxOrTower, towerOrAlpha = 1, maybeAlpha = 1) {
  const isCtxPassed = ctxOrTower && typeof ctxOrTower.save === "function";
  const ctx = isCtxPassed ? ctxOrTower : getCtx();
  const tower = isCtxPassed ? towerOrAlpha : ctxOrTower;
  const alpha = isCtxPassed ? maybeAlpha : towerOrAlpha;
  if (!ctx || !tower) return;

  const def = TOWER_DEFS[tower.type];
  ctx.save();
  ctx.translate(tower.x, tower.y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = palette.shadow;
  ctx.beginPath(); ctx.arc(0, 3, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = palette.towerBase;
  ctx.strokeStyle = tower.spec === "a" ? "#fbbf24" : tower.spec === "b" ? "#38bdf8" : (tower.boosted ? "#fbbf24" : def.color);
  ctx.lineWidth = (tower.boosted || tower.spec ? 2.4 : 1.6) + (tower.level - 1) * 0.65;
  drawRoundedRect(ctx, -20, -20, 40, 40, 9); ctx.fill(); ctx.stroke();

  if (tower.spec === "a" || tower.spec === "b") {
    ctx.save();
    ctx.globalAlpha = alpha * 0.65;
    ctx.strokeStyle = tower.spec === "a" ? "#fbbf24" : "#38bdf8";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, -22, -22, 44, 44, 10);
    ctx.stroke();
    ctx.restore();
  }

  if (state.overdriveTimer > 0 && alpha === 1) {
    ctx.save();
    ctx.rotate(state.time * 4.5);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.78)";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (tower.spec === "a" || tower.spec === "b") {
    const specColor = tower.spec === "a" ? "#fbbf24" : "#38bdf8";
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(-9, 14, 2.2, 0, Math.PI * 2);
    ctx.arc(9, 14, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = specColor;
    ctx.beginPath();
    ctx.moveTo(0, 10.5); ctx.lineTo(3.5, 14); ctx.lineTo(0, 17.5); ctx.lineTo(-3.5, 14);
    ctx.closePath();
    ctx.fill();
  } else {
    for (let i = 0; i < tower.level; i++) {
      const px = (i - (tower.level - 1) / 2) * 9;
      ctx.fillStyle = def.color;
      ctx.beginPath(); ctx.arc(px, 14, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  const recoilShift = -(tower.recoil || 0) * 4.5;
  if (tower.type === "vulcan") {
    ctx.rotate(tower.angle);
    ctx.fillStyle = "#475569";
    ctx.fillRect(4 + recoilShift, -7, 19, 5);
    ctx.fillRect(4 + recoilShift, 2, 19, 5);
    ctx.fillStyle = def.color; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fef3c7"; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (tower.type === "cryo") {
    ctx.rotate(state.time * (state.weatherActive && state.weatherType === "blizzard" ? 2.2 : 1.1));
    ctx.strokeStyle = "#67e8f9"; ctx.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.stroke();
    }
    ctx.fillStyle = def.color; ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ecfeff"; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
  } else if (tower.type === "mortar") {
    ctx.rotate(tower.angle);
    ctx.fillStyle = "#334155"; ctx.fillRect(-10 + recoilShift, -8, 28, 16);
    ctx.fillStyle = def.color; ctx.fillRect(10 + recoilShift, -6.5, 9, 13);
    ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(-2 + recoilShift * 0.5, 0, 7, 0, Math.PI * 2); ctx.fill();
  } else if (tower.type === "tesla") {
    ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 9 + Math.sin(state.time * 8) * 1.2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = def.color; ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fef9c3"; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (tower.type === "railgun") {
    ctx.rotate(tower.angle);
    ctx.fillStyle = "#1e293b"; ctx.fillRect(-12 + recoilShift, -8, 20, 16);
    ctx.fillStyle = def.color;
    ctx.fillRect(2 + recoilShift, -6.5, 25, 3.8);
    ctx.fillRect(2 + recoilShift, 2.7, 25, 3.8);
    ctx.fillStyle = "#a7f3d0"; ctx.fillRect(6 + recoilShift, -1.6, 17, 3.2);
    ctx.fillStyle = def.color; ctx.beginPath(); ctx.arc(-3 + recoilShift * 0.4, 0, 6.5, 0, Math.PI * 2); ctx.fill();
  } else if (tower.type === "prism") {
    ctx.rotate(tower.angle);
    const focusBoost = Math.min(1, (tower.focusStacks || 0) / 5);
    ctx.fillStyle = "#2e1065";
    ctx.beginPath();
    ctx.moveTo(14 + recoilShift, 0);
    ctx.lineTo(2 + recoilShift, -11);
    ctx.lineTo(-12 + recoilShift, -7);
    ctx.lineTo(-12 + recoilShift, 7);
    ctx.lineTo(2 + recoilShift, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = def.color;
    ctx.fillRect(4 + recoilShift, -9, 13, 3.2);
    ctx.fillRect(4 + recoilShift, 5.8, 13, 3.2);
    ctx.beginPath();
    ctx.moveTo(13 + recoilShift, 0);
    ctx.lineTo(2 + recoilShift, -6.5);
    ctx.lineTo(-7 + recoilShift, 0);
    ctx.lineTo(2 + recoilShift, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e9d5ff";
    ctx.beginPath();
    ctx.arc(3 + recoilShift * 0.4, 0, 3.4 + focusBoost * 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (tower.type === "beacon") {
    const coreCol = tower.spec === "a" ? "#fbbf24" : tower.spec === "b" ? "#38bdf8" : def.color;
    const darkCol = tower.spec === "a" ? "#78350f" : tower.spec === "b" ? "#0c4a6e" : (def.darkColor || "#0f766e");
    const hiCol = tower.spec === "a" ? "#fef3c7" : tower.spec === "b" ? "#e0f2fe" : "#99f6e4";
    ctx.strokeStyle = tower.spec === "a" ? "rgba(251, 191, 36, 0.58)" : tower.spec === "b" ? "rgba(56, 189, 248, 0.58)" : "rgba(20, 184, 166, 0.52)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 14.5 + Math.sin(state.time * 4) * 0.8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = darkCol;
    ctx.strokeStyle = coreCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const px = Math.cos(a) * 10.5;
      const py = Math.sin(a) * 10.5;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.save();
    ctx.rotate(state.time * 2.4);
    ctx.strokeStyle = hiCol;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-12, 0); ctx.lineTo(12, 0);
    ctx.stroke();
    ctx.fillStyle = coreCol;
    ctx.fillRect(7, -4.5, 4, 9);
    ctx.fillStyle = hiCol;
    ctx.beginPath(); ctx.arc(10, 0, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = hiCol;
    ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
  }

  if (tower.type !== "beacon" && alpha === 1 && state.towers && state.towers.length > 0) {
    const bDef = TOWER_DEFS.beacon;
    const hasBeaconBuff = bDef && state.towers.some((b) => {
      if (b.type !== "beacon") return false;
      const bStats = b.level >= 3 && b.spec && bDef.specs
        ? bDef.specs[b.spec]
        : bDef.levels[Math.max(0, Math.min(bDef.levels.length - 1, (b.level || 1) - 1))];
      const auraR = ((bStats && bStats.auraRange) || 135) * (b.boosted ? 1.15 : 1);
      const dx = b.x - tower.x;
      const dy = b.y - tower.y;
      return dx * dx + dy * dy <= auraR * auraR;
    });
    if (hasBeaconBuff) {
      ctx.fillStyle = "#2dd4bf";
      ctx.beginPath(); ctx.arc(13.5, -13.5, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawEnemy(ctxOrEnemy, maybeEnemy) {
  const isCtxPassed = ctxOrEnemy && typeof ctxOrEnemy.save === "function";
  const ctx = isCtxPassed ? ctxOrEnemy : getCtx();
  const e = isCtxPassed ? maybeEnemy : ctxOrEnemy;
  if (!ctx || !e) return;

  ctx.save();
  ctx.translate(e.x, e.y);
  if (e.slowTimer > 0) {
    ctx.strokeStyle = e.brittleTimer > 0 ? "#22d3ee" : "rgba(6, 182, 212, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, e.radius + 4, 0, Math.PI * 2); ctx.stroke();
  }
  if (e.shield > 0) {
    ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
    ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, e.radius + 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (e.phaseTimer > 0) {
    ctx.save();
    ctx.strokeStyle = "rgba(192, 132, 252, 0.9)";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.arc(0, 0, e.radius + 7, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  if (e.exposeTimer > 0) {
    ctx.strokeStyle = "#e879f9";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, 0, e.radius + 3, 0, Math.PI * 2); ctx.stroke();
  }
  if (e.markTimer > 0) {
    ctx.save();
    const mr = (e.radius + 5) * (1 + Math.sin(state.time * 7) * 0.08);
    ctx.rotate(state.time * 1.8);
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -mr); ctx.lineTo(mr, 0); ctx.lineTo(0, mr); ctx.lineTo(-mr, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = palette.shadow;
  ctx.beginPath(); ctx.ellipse(0, e.radius * 0.5, e.radius * 0.9, e.radius * 0.5, 0, 0, Math.PI * 2); ctx.fill();

  if (e.phaseTimer > 0) ctx.globalAlpha = 0.48;
  ctx.fillStyle = e.hitFlash > 0 ? "#ffffff" : e.color;
  ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1.6;
  if (e.type === "scout") {
    ctx.rotate(e.angle);
    ctx.beginPath(); ctx.moveTo(e.radius + 2, 0); ctx.lineTo(-e.radius, -e.radius * 0.85); ctx.lineTo(-e.radius * 0.55, 0); ctx.lineTo(-e.radius, e.radius * 0.85); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (e.type === "walker") {
    ctx.beginPath(); ctx.arc(0, 0, e.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fef3c7"; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (e.type === "bastion") {
    ctx.rotate(e.angle);
    drawRoundedRect(ctx, -e.radius, -e.radius * 0.85, e.radius * 2, e.radius * 1.7, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#64748b"; ctx.fillRect(-5, -e.radius * 0.65, 10, e.radius * 1.3);
  } else if (e.type === "sprinter") {
    ctx.rotate(e.angle);
    ctx.beginPath(); ctx.moveTo(e.radius + 4, 0); ctx.lineTo(0, -e.radius * 0.8); ctx.lineTo(-e.radius, 0); ctx.lineTo(0, e.radius * 0.8); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (e.type === "mender") {
    ctx.beginPath(); ctx.arc(0, 0, e.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ecfdf5"; ctx.fillRect(-2.5, -7, 5, 14); ctx.fillRect(-7, -2.5, 14, 5);
  } else if (e.type === "shielder") {
    ctx.rotate(e.angle);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = Math.cos(a) * e.radius;
      const py = Math.sin(a) * e.radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e0f2fe"; ctx.beginPath(); ctx.arc(2, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (e.type === "splitter") {
    ctx.beginPath(); ctx.arc(0, 0, e.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath(); ctx.arc(-4.5, -2.5, 3.8, 0, Math.PI * 2); ctx.arc(4.5, 2.5, 3.8, 0, Math.PI * 2); ctx.fill();
  } else if (e.type === "phantom") {
    ctx.rotate(e.angle);
    ctx.beginPath();
    ctx.moveTo(e.radius + 4, 0);
    ctx.lineTo(-e.radius * 0.4, -e.radius * 0.95);
    ctx.lineTo(-e.radius, -e.radius * 0.25);
    ctx.lineTo(-e.radius * 0.35, 0);
    ctx.lineTo(-e.radius, e.radius * 0.25);
    ctx.lineTo(-e.radius * 0.4, e.radius * 0.95);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f3e8ff";
    ctx.beginPath(); ctx.arc(2, 0, 3.2, 0, Math.PI * 2); ctx.fill();
  } else if (e.type === "harbinger") {
    ctx.rotate(e.angle);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = Math.cos(a) * e.radius;
      const py = Math.sin(a) * e.radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "#f472b6";
    ctx.stroke();
    ctx.strokeStyle = "#fbcfe8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -8); ctx.lineTo(4, 0); ctx.lineTo(-4, 8);
    ctx.moveTo(3, -6); ctx.lineTo(9, 0); ctx.lineTo(3, 6);
    ctx.stroke();
  } else if (e.type === "titan") {
    ctx.rotate(e.angle);
    drawRoundedRect(ctx, -e.radius, -e.radius * 0.88, e.radius * 2, e.radius * 1.76, 6); ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = "#facc15"; ctx.stroke();
    ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(4, 0, 6.5, 0, Math.PI * 2); ctx.fill();
  } else if (e.type === "overlord") {
    ctx.save();
    ctx.rotate(-state.time * 1.6);
    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.arc(0, 0, e.radius + 7, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.rotate(e.angle);
    ctx.fillStyle = e.hitFlash > 0 ? "#ffffff" : "#831843";
    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(e.radius + 6, 0);
    ctx.lineTo(e.radius * 0.25, -e.radius * 1.12);
    ctx.lineTo(-e.radius * 0.7, -e.radius * 0.95);
    ctx.lineTo(-e.radius * 0.42, -e.radius * 0.34);
    ctx.lineTo(-e.radius * 1.05, 0);
    ctx.lineTo(-e.radius * 0.42, e.radius * 0.34);
    ctx.lineTo(-e.radius * 0.7, e.radius * 0.95);
    ctx.lineTo(e.radius * 0.25, e.radius * 1.12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = e.hitFlash > 0 ? "#ffffff" : "#ec4899";
    ctx.strokeStyle = "#fbcfe8";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(e.radius + 2, -3);
    ctx.lineTo(e.radius * 0.55, -e.radius * 0.58);
    ctx.lineTo(-e.radius * 0.45, -e.radius * 0.48);
    ctx.lineTo(-e.radius * 0.2, 0);
    ctx.lineTo(-e.radius * 0.45, e.radius * 0.48);
    ctx.lineTo(e.radius * 0.55, e.radius * 0.58);
    ctx.lineTo(e.radius + 2, 3);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.moveTo(e.radius * 0.55, -e.radius * 0.7); ctx.lineTo(e.radius + 7, -e.radius * 0.45); ctx.lineTo(e.radius * 0.75, -e.radius * 0.28); ctx.closePath();
    ctx.moveTo(e.radius * 0.55, e.radius * 0.7); ctx.lineTo(e.radius + 7, e.radius * 0.45); ctx.lineTo(e.radius * 0.75, e.radius * 0.28); ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fde047";
    ctx.beginPath(); ctx.arc(2, 0, 6.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#831843";
    ctx.beginPath(); ctx.arc(3.5, 0, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  const barW = e.type === "overlord" ? 48 : e.type === "titan" ? 44 : e.type === "harbinger" ? 36 : Math.max(24, e.radius * 1.9);
  const barH = (e.type === "titan" || e.type === "overlord") ? 5 : 4;
  const bx = e.x - barW / 2;
  const by = e.y - e.radius - 10;
  const ratio = Math.max(0, Math.min(1, e.hp / e.maxHp));
  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fillRect(bx, by, barW, barH);
  ctx.fillStyle = ratio > 0.5 ? "#10b981" : ratio > 0.25 ? "#f59e0b" : "#ef4444";
  ctx.fillRect(bx, by, barW * ratio, barH);
  if (e.maxShield > 0 && e.shield > 0) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
    ctx.fillRect(bx, by - 4, barW, 3);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(bx, by - 4, barW * Math.min(1, e.shield / e.maxShield), 3);
  }
  if (e.shredTimer > 0) { ctx.fillStyle = "#fbbf24"; ctx.fillRect(bx + barW + 2, by, 3, barH); }
  if (e.stunTimer > 0) {
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(e.x, e.y - e.radius - 16, 3, 0, Math.PI * 2); ctx.stroke();
  }
}
