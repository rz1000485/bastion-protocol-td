import { ENEMY_DEFS } from "../data/enemies.js";
import { palette } from "./palette.js";
import { prepareHiDPICanvas } from "./canvasUtils.js";

export function renderEnemyPortrait(pCanvas, typeId, unlocked) {
  const pctx = prepareHiDPICanvas(pCanvas, 64, 64);
  if (!pctx) return;
  const def = ENEMY_DEFS[typeId];
  if (!def) return;
  const W = 64;
  const H = 64;
  pctx.clearRect(0, 0, W, H);
  pctx.fillStyle = palette.isLight ? "#e5e7eb" : "#151c24";
  pctx.fillRect(0, 0, W, H);
  pctx.save();
  pctx.translate(W / 2, H / 2);
  const r = Math.min(20, def.radius * 1.15);
  if (unlocked && def.shield > 0) {
    pctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
    pctx.fillStyle = "rgba(56, 189, 248, 0.16)";
    pctx.lineWidth = 2.4;
    pctx.beginPath(); pctx.arc(0, 0, r + 6, 0, Math.PI * 2); pctx.fill(); pctx.stroke();
  }
  pctx.fillStyle = unlocked ? def.color : (palette.isLight ? "#9ca3af" : "#334155");
  pctx.strokeStyle = unlocked ? "#0f172a" : (palette.isLight ? "#6b7280" : "#475569");
  pctx.lineWidth = 2;
  if (typeId === "scout") {
    pctx.beginPath(); pctx.moveTo(r + 2, 0); pctx.lineTo(-r, -r * 0.85); pctx.lineTo(-r * 0.55, 0); pctx.lineTo(-r, r * 0.85); pctx.closePath(); pctx.fill(); pctx.stroke();
  } else if (typeId === "walker") {
    pctx.beginPath(); pctx.arc(0, 0, r, 0, Math.PI * 2); pctx.fill(); pctx.stroke();
    if (unlocked) { pctx.fillStyle = "#fef3c7"; pctx.beginPath(); pctx.arc(0, 0, 5.5, 0, Math.PI * 2); pctx.fill(); }
  } else if (typeId === "bastion") {
    pctx.fillRect(-r, -r * 0.82, r * 2, r * 1.64); pctx.strokeRect(-r, -r * 0.82, r * 2, r * 1.64);
    if (unlocked) { pctx.fillStyle = "#64748b"; pctx.fillRect(-6, -r * 0.65, 12, r * 1.3); }
  } else if (typeId === "sprinter") {
    pctx.beginPath(); pctx.moveTo(r + 4, 0); pctx.lineTo(0, -r * 0.82); pctx.lineTo(-r, 0); pctx.lineTo(0, r * 0.82); pctx.closePath(); pctx.fill(); pctx.stroke();
  } else if (typeId === "mender") {
    pctx.beginPath(); pctx.arc(0, 0, r, 0, Math.PI * 2); pctx.fill(); pctx.stroke();
    if (unlocked) { pctx.fillStyle = "#ecfdf5"; pctx.fillRect(-3, -8, 6, 16); pctx.fillRect(-8, -3, 16, 6); }
  } else if (typeId === "shielder") {
    pctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) pctx.moveTo(px, py); else pctx.lineTo(px, py);
    }
    pctx.closePath(); pctx.fill(); pctx.stroke();
    if (unlocked) { pctx.fillStyle = "#e0f2fe"; pctx.beginPath(); pctx.arc(2, 0, 5.5, 0, Math.PI * 2); pctx.fill(); }
  } else if (typeId === "splitter") {
    pctx.beginPath(); pctx.arc(0, 0, r, 0, Math.PI * 2); pctx.fill(); pctx.stroke();
    if (unlocked) { pctx.fillStyle = "#fef08a"; pctx.beginPath(); pctx.arc(-5, -3, 4.5, 0, Math.PI * 2); pctx.arc(5, 3, 4.5, 0, Math.PI * 2); pctx.fill(); }
  } else if (typeId === "phantom") {
    pctx.beginPath();
    pctx.moveTo(r + 4, 0);
    pctx.lineTo(-r * 0.4, -r * 0.95);
    pctx.lineTo(-r, -r * 0.25);
    pctx.lineTo(-r * 0.35, 0);
    pctx.lineTo(-r, r * 0.25);
    pctx.lineTo(-r * 0.4, r * 0.95);
    pctx.closePath();
    pctx.fill(); pctx.stroke();
    if (unlocked) { pctx.fillStyle = "#f3e8ff"; pctx.beginPath(); pctx.arc(2, 0, 4, 0, Math.PI * 2); pctx.fill(); }
  } else if (typeId === "harbinger") {
    pctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) pctx.moveTo(px, py); else pctx.lineTo(px, py);
    }
    pctx.closePath();
    pctx.fill();
    pctx.lineWidth = 2.4;
    pctx.strokeStyle = unlocked ? "#f472b6" : "#475569";
    pctx.stroke();
    if (unlocked) {
      pctx.strokeStyle = "#fbcfe8";
      pctx.lineWidth = 2;
      pctx.beginPath();
      pctx.moveTo(-4, -8); pctx.lineTo(4, 0); pctx.lineTo(-4, 8);
      pctx.moveTo(3, -6); pctx.lineTo(9, 0); pctx.lineTo(3, 6);
      pctx.stroke();
    }
  } else if (typeId === "titan") {
    pctx.fillRect(-r, -r * 0.84, r * 2, r * 1.68);
    pctx.lineWidth = 2.8; pctx.strokeStyle = unlocked ? "#facc15" : "#475569";
    pctx.strokeRect(-r, -r * 0.84, r * 2, r * 1.68);
    if (unlocked) { pctx.fillStyle = "#facc15"; pctx.beginPath(); pctx.arc(4, 0, 6.5, 0, Math.PI * 2); pctx.fill(); }
  }
  if (!unlocked) {
    pctx.fillStyle = palette.isLight ? "#1f2937" : "#f8fafc";
    pctx.font = "bold 22px ui-sans-serif, system-ui, sans-serif";
    pctx.textAlign = "center";
    pctx.textBaseline = "middle";
    pctx.fillText("?", 0, 1);
  }
  pctx.restore();
}
