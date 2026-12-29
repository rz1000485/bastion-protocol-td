import { LOGICAL_W, LOGICAL_H, COLS, ROWS, TILE, ORBITAL_RADIUS } from "../config/constants.js";
import { TOWER_DEFS } from "../data/towers.js";
import { state } from "../core/state.js";
import { canPlaceTower, getTowerStats, getTowerNextLevelStats, getTowerSpecPreviewStats } from "../systems/towerSystem.js";
import { palette } from "./palette.js";
import { getCtx, drawRoundedRect } from "./canvasUtils.js";
import { drawTowerSprite, drawEnemy } from "./entityRenderer.js";

export function render() {
  const ctx = getCtx();
  if (!ctx) return;
  ctx.save();
  if (state.shakeTime > 0) {
    const damp = state.shakeMaxTime > 0 ? Math.min(1, state.shakeTime / state.shakeMaxTime) : 1;
    const curMag = state.shakeMag * (0.35 + 0.65 * damp);
    ctx.translate((Math.random() * 2 - 1) * curMag, (Math.random() * 2 - 1) * curMag);
  }

  // Terrain tiles
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? palette.groundA : palette.groundB;
      ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
    }
  }

  // Carved paths (break across teleport jumps!)
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const pts of state.pathsPx) {
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].teleport) continue;
      ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = palette.pathOuter; ctx.lineWidth = 46; ctx.stroke();
      ctx.strokeStyle = palette.pathInner; ctx.lineWidth = 38; ctx.stroke();
    }
  }

  const previewFlow = !!(state.previewLanes || (state.wave === 0 && !state.waveActive));

  // Portal link lines
  for (const p of state.portals) {
    ctx.save();
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = previewFlow ? 0.78 : 0.42;
    ctx.lineWidth = previewFlow ? 2.4 : 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(p.inX, p.inY); ctx.lineTo(p.outX, p.outY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Flow chevrons
  ctx.fillStyle = previewFlow
    ? (palette.isLight ? "rgba(14, 116, 144, 0.76)" : "rgba(56, 189, 248, 0.76)")
    : palette.pathDash;
  const flowSpeed = previewFlow ? 58 : 28;
  const flowStep = previewFlow ? 46 : 64;
  for (const pts of state.pathsPx) {
    const offset = (state.time * flowSpeed) % flowStep;
    for (let i = 0; i < pts.length - 1; i++) {
      if (pts[i + 1].teleport) continue;
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const ang = Math.atan2(dy, dx);
      for (let d = offset; d < len - 12; d += flowStep) {
        ctx.save();
        ctx.translate(a.x + (dx / len) * d, a.y + (dy / len) * d);
        ctx.rotate(ang);
        const s = previewFlow ? 1.25 : 1;
        ctx.beginPath(); ctx.moveTo(5 * s, 0); ctx.lineTo(-4 * s, -5 * s); ctx.lineTo(-2 * s, 0); ctx.lineTo(-4 * s, 5 * s); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }

  // Boost Pads
  for (const [bx, by] of state.boostTiles) {
    const cx = bx * TILE + TILE / 2;
    const cy = by * TILE + TILE / 2;
    ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
    ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, bx * TILE + 8, by * TILE + 8, TILE - 16, TILE - 16, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 5); ctx.lineTo(cx, cy - 3); ctx.lineTo(cx + 8, cy + 5);
    ctx.moveTo(cx - 8, cy - 2); ctx.lineTo(cx, cy - 10); ctx.lineTo(cx + 8, cy - 2);
    ctx.stroke();
  }

  // Obstacles
  for (const [ox, oy] of state.obstacles) {
    const cx = ox * TILE + TILE / 2;
    const cy = oy * TILE + TILE / 2;
    ctx.fillStyle = palette.shadow; drawRoundedRect(ctx, cx - 21, cy - 17, 42, 40, 9); ctx.fill();
    ctx.fillStyle = palette.obstacleFill; ctx.strokeStyle = palette.obstacleStroke; ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, cx - 21, cy - 21, 42, 40, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = palette.obstacleTop; drawRoundedRect(ctx, cx - 14, cy - 15, 28, 22, 6); ctx.fill();
  }

  // Energy Crystals
  for (const c of state.crystals) {
    const marked = state.markedCrystalId === c.id;
    ctx.save();
    ctx.translate(c.x, c.y);
    if (marked) {
      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 23 + Math.sin(state.time * 8) * 1.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = palette.shadow;
    ctx.beginPath(); ctx.ellipse(0, 12, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
    const bodyCol = c.hitFlash > 0 ? "#ffffff" : c.revealsBoost ? "#f59e0b" : "#10b981";
    const hiCol = c.revealsBoost ? "#fef08a" : "#a7f3d0";
    ctx.fillStyle = bodyCol; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(13, -4); ctx.lineTo(9, 13); ctx.lineTo(-9, 13); ctx.lineTo(-13, -4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = hiCol;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(7, -3); ctx.lineTo(0, 5); ctx.lineTo(-7, -3); ctx.closePath(); ctx.fill();
    ctx.restore();
    // Crystal HP bar
    const bw = 34;
    const bx = c.x - bw / 2;
    const by = c.y - 25;
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)"; ctx.fillRect(bx, by, bw, 4);
    ctx.fillStyle = c.revealsBoost ? "#fbbf24" : "#34d399";
    ctx.fillRect(bx, by, bw * Math.max(0, c.hp / c.maxHp), 4);
  }

  // Portals
  for (const p of state.portals) {
    for (const [px, py, tag] of [[p.inX, p.inY, `${p.label}入`], [p.outX, p.outY, `${p.label}出`]]) {
      ctx.save();
      ctx.translate(px, py);
      ctx.strokeStyle = p.color; ctx.lineWidth = previewFlow ? 3.2 : 2.6;
      ctx.rotate(state.time * (tag.endsWith("入") ? 2.4 : -2.4));
      ctx.setLineDash([8, 5]);
      ctx.beginPath(); ctx.arc(0, 0, previewFlow ? 21 : 19, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = p.color; ctx.globalAlpha = previewFlow ? 0.34 : 0.22;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(tag, px, py + 0.5);
    }
  }

  // Spawns
  for (const [sx, sy] of state.spawnTiles) {
    const cx = sx * TILE + TILE / 2;
    const cy = sy * TILE + TILE / 2;
    ctx.strokeStyle = palette.spawnColor; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, 18 * (1 + Math.sin(state.time * 4) * 0.1), 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = palette.spawnColor;
    ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("敌", cx, cy + 0.5);
  }

  // Core
  {
    const cx = state.coreTile[0] * TILE + TILE / 2;
    const cy = state.coreTile[1] * TILE + TILE / 2;
    if (state.overdriveTimer > 0) {
      ctx.fillStyle = "rgba(34, 211, 238, 0.25)";
      ctx.beginPath(); ctx.arc(cx, cy, 34 * (1 + Math.sin(state.time * 7) * 0.1), 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(16, 185, 129, 0.18)";
    ctx.beginPath(); ctx.arc(cx, cy, 24 * (1 + Math.sin(state.time * 3) * 0.08), 0, Math.PI * 2); ctx.fill();
    if (state.coreShield > 0) {
      ctx.save();
      ctx.globalAlpha = 0.65 + Math.sin(state.time * 5) * 0.2;
      ctx.fillStyle = "rgba(34, 211, 238, 0.14)";
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.translate(cx, cy);
      ctx.rotate(state.time * 1.4);
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    ctx.fillStyle = palette.coreColor; ctx.strokeStyle = "#d1fae5"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(`${state.coreHp}`, cx, cy + 0.5);
    if (state.coreShield > 0) {
      ctx.fillStyle = "rgba(8, 47, 73, 0.88)";
      ctx.fillRect(cx - 14, cy - 29, 28, 13);
      ctx.strokeStyle = "#22d3ee"; ctx.lineWidth = 1.2;
      ctx.strokeRect(cx - 14, cy - 29, 28, 13);
      ctx.fillStyle = "#67e8f9";
      ctx.font = "bold 10px ui-sans-serif, system-ui, sans-serif";
      ctx.fillText(`+${state.coreShield}`, cx, cy - 22);
    }
  }

  // Placement ticks
  if (state.selectedBuild && !state.orbitalMode) {
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!canPlaceTower(x, y)) continue;
        const px = x * TILE + 6;
        const py = y * TILE + 6;
        const pw = TILE - 12;
        const ph = TILE - 12;
        const tick = 7;
        ctx.strokeStyle = state.grid[y][x] === 3 ? "#fbbf24" : palette.tickValid;
        ctx.lineWidth = state.grid[y][x] === 3 ? 2 : 1.4;
        ctx.beginPath();
        ctx.moveTo(px, py + tick); ctx.lineTo(px, py); ctx.lineTo(px + tick, py);
        ctx.moveTo(px + pw - tick, py); ctx.lineTo(px + pw, py); ctx.lineTo(px + pw, py + tick);
        ctx.moveTo(px, py + ph - tick); ctx.lineTo(px, py + ph); ctx.lineTo(px + tick, py + ph);
        ctx.moveTo(px + pw - tick, py + ph); ctx.lineTo(px + pw, py + ph); ctx.lineTo(px + pw, py + ph - tick);
        ctx.stroke();
      }
    }
  }

  // Burn zones
  for (const bz of state.burnZones) {
    ctx.fillStyle = `rgba(234, 88, 12, ${Math.min(1, bz.life / 1.0) * 0.36})`;
    ctx.beginPath(); ctx.arc(bz.x, bz.y, bz.radius, 0, Math.PI * 2); ctx.fill();
  }
  // Pulses
  for (const pl of state.pulses) {
    const a = Math.max(0, pl.life / pl.maxLife);
    ctx.strokeStyle = pl.color; ctx.globalAlpha = a * 0.78; ctx.lineWidth = 3 * a + 1;
    ctx.beginPath(); ctx.arc(pl.x, pl.y, pl.radius, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Selected range, upgrade/spec preview ring & tile corner brackets
  if (state.selectedTowerId) {
    const st = state.towers.find((t) => t.id === state.selectedTowerId);
    if (st) {
      const curStats = getTowerStats(st);
      const nextStats = st.level < 3 ? getTowerNextLevelStats(st) : null;
      if (nextStats && nextStats.range > curStats.range) {
        ctx.save();
        const ringColor = palette.isLight ? "#10b981" : "#34d399";
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = state.upgradePreview ? 2 : 1.4;
        ctx.globalAlpha = state.upgradePreview ? 0.92 : 0.42;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(st.x, st.y, nextStats.range, 0, Math.PI * 2);
        if (state.upgradePreview) {
          ctx.fillStyle = "rgba(16, 185, 129, 0.08)";
          ctx.fill();
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else if (st.level === 3 && !st.spec && state.specPreview) {
        const specStats = getTowerSpecPreviewStats(st, state.specPreview);
        if (specStats && specStats.range !== curStats.range) {
          ctx.save();
          ctx.strokeStyle = state.specPreview === "a" ? "#fbbf24" : "#38bdf8";
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.9;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.arc(st.x, st.y, specStats.range, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
      }
      ctx.fillStyle = "rgba(148, 163, 184, 0.14)";
      ctx.strokeStyle = TOWER_DEFS[st.type].color; ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.arc(st.x, st.y, curStats.range, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);

      if (curStats.auraRange) {
        ctx.save();
        ctx.fillStyle = "rgba(20, 184, 166, 0.08)";
        ctx.strokeStyle = "#14b8a6";
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.85;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(st.x, st.y, curStats.auraRange, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      const bx = st.gx * TILE + 4;
      const by = st.gy * TILE + 4;
      const bw = TILE - 8;
      const bh = TILE - 8;
      const tick = 9;
      ctx.strokeStyle = TOWER_DEFS[st.type].color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(bx, by + tick); ctx.lineTo(bx, by); ctx.lineTo(bx + tick, by);
      ctx.moveTo(bx + bw - tick, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + tick);
      ctx.moveTo(bx, by + bh - tick); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + tick, by + bh);
      ctx.moveTo(bx + bw - tick, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - tick);
      ctx.stroke();
    }
  }

  for (const t of state.towers) drawTowerSprite(ctx, t, 1);
  for (const e of state.enemies) drawEnemy(ctx, e);

  if (state.selectedEnemyId) {
    const selE = state.enemies.find((e) => !e.dead && e.id === state.selectedEnemyId);
    if (selE) {
      const r = selE.radius + 9;
      const b = 6;
      ctx.save();
      ctx.translate(selE.x, selE.y);
      ctx.save();
      ctx.rotate(state.time * 2.2);
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r, -r + b); ctx.lineTo(-r, -r); ctx.lineTo(-r + b, -r);
      ctx.moveTo(r - b, -r); ctx.lineTo(r, -r); ctx.lineTo(r, -r + b);
      ctx.moveTo(-r, r - b); ctx.lineTo(-r, r); ctx.lineTo(-r + b, r);
      ctx.moveTo(r - b, r); ctx.lineTo(r, r); ctx.lineTo(r, r - b);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Projectiles
  for (const p of state.projectiles) {
    if (p.kind === "bullet") {
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === "shell") {
      const arcH = Math.sin(p.t * Math.PI) * 52;
      ctx.fillStyle = palette.shadow; ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.arc(p.x, p.y - arcH, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(p.x, p.y - arcH, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (const arc of state.arcs) {
    const a = arc.life / arc.maxLife;
    ctx.strokeStyle = `rgba(254, 240, 138, ${a})`; ctx.lineWidth = 3 * a + 1;
    ctx.beginPath(); ctx.moveTo(arc.pts[0].x, arc.pts[0].y);
    for (let i = 1; i < arc.pts.length; i++) {
      const prev = arc.pts[i - 1];
      const cur = arc.pts[i];
      ctx.lineTo((prev.x + cur.x) / 2 + (Math.random() - 0.5) * 16, (prev.y + cur.y) / 2 + (Math.random() - 0.5) * 16);
      ctx.lineTo(cur.x, cur.y);
    }
    ctx.stroke();
  }
  for (const b of state.beams) {
    const a = b.life / b.maxLife;
    ctx.lineCap = "round";
    let outer;
    let inner;
    if (b.kind === "prism") {
      outer = b.spec === "a" ? `rgba(217, 119, 6, ${a * 0.82})` : b.spec === "b" ? `rgba(56, 189, 248, ${a * 0.80})` : `rgba(168, 85, 247, ${a * 0.82})`;
      inner = b.spec === "a" ? `rgba(254, 243, 199, ${a})` : b.spec === "b" ? `rgba(240, 249, 255, ${a})` : `rgba(250, 245, 255, ${a})`;
    } else {
      outer = b.spec === "a" ? `rgba(245, 158, 11, ${a * 0.78})` : b.spec === "b" ? `rgba(6, 182, 212, ${a * 0.75})` : `rgba(16, 185, 129, ${a * 0.7})`;
      inner = b.spec === "a" ? `rgba(254, 243, 199, ${a})` : b.spec === "b" ? `rgba(236, 254, 255, ${a})` : `rgba(236, 253, 245, ${a})`;
    }
    ctx.strokeStyle = outer; ctx.lineWidth = b.width * a;
    ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
    ctx.strokeStyle = inner; ctx.lineWidth = b.width * 0.35 * a;
    ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
  }
  for (const s of state.orbitalStrikes) {
    const k = 1 - s.timer / s.maxTimer;
    ctx.fillStyle = `rgba(239, 68, 68, ${0.12 + k * 0.22})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.radius * (1 - k * 0.65), 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 2 + k * 8;
    ctx.beginPath(); ctx.moveTo(s.x, 0); ctx.lineTo(s.x, s.y); ctx.stroke();
  }
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Weather Overlay Effects
  if (state.weatherType === "blizzard") {
    if (state.weatherActive) {
      ctx.fillStyle = "rgba(186, 230, 253, 0.10)";
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }
    ctx.fillStyle = state.weatherActive ? "rgba(240, 249, 255, 0.78)" : "rgba(224, 242, 254, 0.34)";
    for (const f of state.weatherFlakes) {
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (state.weatherType === "ionstorm" && state.weatherActive) {
    ctx.fillStyle = "rgba(250, 204, 21, 0.08)";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.strokeStyle = "rgba(254, 240, 138, 0.72)";
    ctx.lineWidth = 1.6;
    for (const f of state.weatherFlakes) {
      if (f.life > 0.05) {
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(f.x + 12, f.y - 16);
        ctx.lineTo(f.x + 4, f.y - 16);
        ctx.lineTo(f.x + 16, f.y - 34);
        ctx.stroke();
      }
    }
  } else if (state.weatherType === "voidstorm") {
    if (state.weatherActive) {
      ctx.fillStyle = "rgba(168, 85, 247, 0.09)";
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }
    ctx.fillStyle = state.weatherActive ? "rgba(216, 180, 254, 0.82)" : "rgba(192, 132, 252, 0.38)";
    for (const f of state.weatherFlakes) {
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Float text
  ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  for (const ft of state.floatTexts) {
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

  // Hover preview
  if (state.orbitalMode && state.hoverPos) {
    const { x, y } = state.hoverPos;
    ctx.fillStyle = "rgba(239, 68, 68, 0.16)";
    ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(x, y, ORBITAL_RADIUS, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x + 16, y); ctx.moveTo(x, y - 16); ctx.lineTo(x, y + 16); ctx.stroke();
  } else if (state.selectedBuild && state.hoverTile) {
    const [gx, gy] = state.hoverTile;
    const valid = canPlaceTower(gx, gy) && state.gold >= TOWER_DEFS[state.selectedBuild].cost;
    const cx = gx * TILE + TILE / 2;
    const cy = gy * TILE + TILE / 2;
    const boosted = valid && state.grid[gy][gx] === 3;
    const baseStats = TOWER_DEFS[state.selectedBuild].levels[0];
    const baseRange = baseStats.range;
    const range = Math.round(baseRange * (boosted ? 1.15 : 1));
    ctx.fillStyle = valid ? (boosted ? "rgba(245, 158, 11, 0.16)" : "rgba(16, 185, 129, 0.12)") : "rgba(239, 68, 68, 0.14)";
    ctx.strokeStyle = valid ? (boosted ? "#fbbf24" : palette.tickValid) : palette.tickBad;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(cx, cy, range, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    if (baseStats.auraRange) {
      ctx.save();
      ctx.fillStyle = valid ? "rgba(20, 184, 166, 0.08)" : "rgba(239, 68, 68, 0.06)";
      ctx.strokeStyle = valid ? "#14b8a6" : palette.tickBad;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(cx, cy, baseStats.auraRange, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawTowerSprite(ctx, { type: state.selectedBuild, x: cx, y: cy, level: 1, boosted, angle: 0, recoil: 0 }, valid ? 0.85 : 0.45);
  } else if (!state.selectedBuild && !state.orbitalMode && state.hoverTile) {
    const [gx, gy] = state.hoverTile;
    const ht = state.towers.find((t) => t.gx === gx && t.gy === gy);
    if (ht && ht.id !== state.selectedTowerId) {
      const htStats = getTowerStats(ht);
      ctx.save();
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = TOWER_DEFS[ht.type].color;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(ht.x, ht.y, htStats.range, 0, Math.PI * 2);
      ctx.stroke();
      if (htStats.auraRange) {
        ctx.strokeStyle = "#14b8a6";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(ht.x, ht.y, htStats.auraRange, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  ctx.restore();
}
