import { LOGICAL_W, LOGICAL_H, TILE } from "../config/constants.js";
import { BIOME_PALETTES } from "../data/biomes.js";
import { palette } from "./palette.js";
import { prepareHiDPICanvas } from "./canvasUtils.js";

export function renderMiniMap(mCanvas, stageDef) {
  const mctx = prepareHiDPICanvas(mCanvas, 160, 100);
  if (!mctx) return;
  const W = 160;
  const H = 100;
  const sx = W / LOGICAL_W;
  const sy = H / LOGICAL_H;
  const bp = (BIOME_PALETTES[stageDef.biome] || BIOME_PALETTES.steel)[palette.isLight ? "light" : "dark"];
  mctx.fillStyle = bp.groundA;
  mctx.fillRect(0, 0, W, H);
  mctx.lineCap = "round"; mctx.lineJoin = "round";
  for (const path of stageDef.paths) {
    for (let i = 1; i < path.length; i++) {
      const p0 = path[i - 1];
      const p1 = path[i];
      const x0 = (p0[0] * TILE + TILE / 2) * sx;
      const y0 = (p0[1] * TILE + TILE / 2) * sy;
      const x1 = (p1[0] * TILE + TILE / 2) * sx;
      const y1 = (p1[1] * TILE + TILE / 2) * sy;
      if (p1[2] === "teleport") {
        mctx.strokeStyle = "#06b6d4"; mctx.lineWidth = 1.2; mctx.setLineDash([3, 3]);
        mctx.beginPath(); mctx.moveTo(x0, y0); mctx.lineTo(x1, y1); mctx.stroke(); mctx.setLineDash([]);
        mctx.fillStyle = "#06b6d4"; mctx.beginPath(); mctx.arc(x0, y0, 3, 0, Math.PI * 2); mctx.arc(x1, y1, 3, 0, Math.PI * 2); mctx.fill();
      } else {
        mctx.strokeStyle = bp.pathInner; mctx.lineWidth = 6.5;
        mctx.beginPath(); mctx.moveTo(x0, y0); mctx.lineTo(x1, y1); mctx.stroke();
      }
    }
  }
  for (const [bx, by] of (stageDef.boosts || [])) {
    mctx.fillStyle = "#f59e0b";
    mctx.fillRect(bx * 10 + 2, by * 10 + 2, 6, 6);
  }
  for (const [cx, cy, rev] of (stageDef.crystals || [])) {
    mctx.fillStyle = rev ? "#fbbf24" : "#10b981";
    mctx.beginPath(); mctx.arc(cx * 10 + 5, cy * 10 + 5, 2.8, 0, Math.PI * 2); mctx.fill();
  }
  for (const path of stageDef.paths) {
    mctx.fillStyle = "#ef4444";
    mctx.beginPath(); mctx.arc(path[0][0] * 10 + 5, path[0][1] * 10 + 5, 3.2, 0, Math.PI * 2); mctx.fill();
  }
  const core = stageDef.paths[0][stageDef.paths[0].length - 1];
  mctx.fillStyle = "#10b981";
  mctx.beginPath(); mctx.arc(core[0] * 10 + 5, core[1] * 10 + 5, 3.6, 0, Math.PI * 2); mctx.fill();
}
