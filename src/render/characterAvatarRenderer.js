import { LOGICAL_W, LOGICAL_H, TILE } from "../config/constants.js";
import { BIOME_PALETTES } from "../data/biomes.js";
import { prepareHiDPICanvas } from "./canvasUtils.js";

function drawScanlines(ctx, w, h, color = "rgba(255,255,255,0.04)", step = 4) {
  ctx.fillStyle = color;
  for (let y = 0; y < h; y += step) {
    ctx.fillRect(0, y, w, 1);
  }
}

export function renderCharacterAvatar(canvas, speakerId) {
  if (!canvas || !canvas.getContext) return;
  const logicalSize = Number(canvas.dataset && canvas.dataset.logicalSize) || canvas.width || 64;
  if (canvas.dataset && !canvas.dataset.logicalSize) {
    canvas.dataset.logicalSize = String(logicalSize);
  }
  const ctx = prepareHiDPICanvas(canvas, logicalSize, logicalSize);
  if (!ctx) return;
  const W = logicalSize;
  const H = logicalSize;
  const s = Math.min(W, H) / 64;

  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.scale(s, s);

  if (speakerId === "lin") {
    const bg = ctx.createLinearGradient(0, 0, 64, 64);
    bg.addColorStop(0, "#1c1917");
    bg.addColorStop(1, "#3b260c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 64, 64);

    // Subtle tactical ring
    ctx.strokeStyle = "rgba(245, 158, 11, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(32, 32, 26, 0, Math.PI * 2); ctx.stroke();

    // Commander shoulders & uniform
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(8, 64); ctx.lineTo(14, 46); ctx.lineTo(50, 46); ctx.lineTo(56, 64); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(14, 45, 10, 4);
    ctx.fillRect(40, 45, 10, 4);
    // Collar chevron
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(25, 48); ctx.lineTo(32, 57); ctx.lineTo(39, 48); ctx.stroke();

    // Head silhouette + cap
    ctx.fillStyle = "#d6b89c";
    ctx.beginPath(); ctx.arc(32, 31, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(16, 25); ctx.lineTo(20, 14); ctx.lineTo(44, 14); ctx.lineTo(48, 25); ctx.closePath();
    ctx.fill();
    // Gold cap crest
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.moveTo(32, 16); ctx.lineTo(36, 21); ctx.lineTo(32, 23); ctx.lineTo(28, 21); ctx.closePath(); ctx.fill();
    // Tactical visor
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(21, 27, 22, 5.5);
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(24, 28, 7, 2);
    drawScanlines(ctx, 64, 64, "rgba(251, 191, 36, 0.08)", 4);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);
  } else if (speakerId === "aura") {
    const bg = ctx.createLinearGradient(0, 0, 0, 64);
    bg.addColorStop(0, "#082f49");
    bg.addColorStop(1, "#0b1926");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 64, 64);

    // Data matrix grid
    ctx.strokeStyle = "rgba(6, 182, 212, 0.18)";
    ctx.lineWidth = 1;
    for (let i = 16; i < 64; i += 16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 64); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(64, i); ctx.stroke();
    }

    // Concentric holographic core rings
    ctx.strokeStyle = "rgba(103, 232, 249, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(32, 32, 22, -0.4, Math.PI * 1.15); ctx.stroke();
    ctx.beginPath(); ctx.arc(32, 32, 22, Math.PI * 1.35, Math.PI * 1.85); ctx.stroke();
    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(32, 32, 15, 0, Math.PI * 2); ctx.stroke();

    // Glowing AI diamond iris
    ctx.fillStyle = "rgba(6, 182, 212, 0.35)";
    ctx.beginPath(); ctx.moveTo(32, 19); ctx.lineTo(45, 32); ctx.lineTo(32, 45); ctx.lineTo(19, 32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a5f3fc";
    ctx.beginPath(); ctx.moveTo(32, 24); ctx.lineTo(40, 32); ctx.lineTo(32, 40); ctx.lineTo(24, 32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ecfeff";
    ctx.beginPath(); ctx.arc(32, 32, 3.2, 0, Math.PI * 2); ctx.fill();

    // Satellite orbital dots
    ctx.fillStyle = "#22d3ee";
    for (const [dx, dy] of [[12, 18], [52, 18], [16, 48], [48, 48]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 2, 0, Math.PI * 2); ctx.fill();
    }
    drawScanlines(ctx, 64, 64, "rgba(34, 211, 238, 0.08)", 3);
    ctx.strokeStyle = "#06b6d4";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);
  } else if (speakerId === "reyes") {
    const bg = ctx.createLinearGradient(0, 0, 64, 64);
    bg.addColorStop(0, "#0b241b");
    bg.addColorStop(1, "#14221c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 64, 64);

    // Hex grid accent
    ctx.strokeStyle = "rgba(16, 185, 129, 0.25)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const x = 32 + Math.cos(a) * 26;
      const y = 32 + Math.sin(a) * 26;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    // Heavy engineering rig shoulders
    ctx.fillStyle = "#1f2937";
    ctx.beginPath(); ctx.moveTo(10, 64); ctx.lineTo(15, 45); ctx.lineTo(49, 45); ctx.lineTo(54, 64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#10b981";
    ctx.fillRect(27, 48, 10, 11);
    ctx.fillStyle = "#6ee7b7";
    ctx.beginPath(); ctx.moveTo(32, 49); ctx.lineTo(36, 53.5); ctx.lineTo(32, 58); ctx.lineTo(28, 53.5); ctx.closePath(); ctx.fill();

    // Face & welding goggles
    ctx.fillStyle = "#c9a68a";
    ctx.beginPath(); ctx.arc(32, 31, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#334155";
    ctx.beginPath(); ctx.arc(32, 26, 12.5, Math.PI, Math.PI * 2); ctx.fill();
    // Dual emerald goggles
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(19, 25, 26, 9);
    ctx.fillStyle = "#10b981";
    ctx.beginPath(); ctx.arc(26, 29.5, 4, 0, Math.PI * 2); ctx.arc(38, 29.5, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a7f3d0";
    ctx.beginPath(); ctx.arc(24.8, 28.2, 1.3, 0, Math.PI * 2); ctx.arc(36.8, 28.2, 1.3, 0, Math.PI * 2); ctx.fill();
    // Headset mic
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(20, 32); ctx.lineTo(26, 39); ctx.lineTo(31, 39); ctx.stroke();

    drawScanlines(ctx, 64, 64, "rgba(16, 185, 129, 0.08)", 4);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);
  } else {
    // hive — anomalous rift frequency
    const bg = ctx.createRadialGradient(32, 32, 4, 32, 32, 44);
    bg.addColorStop(0, "#450a0a");
    bg.addColorStop(1, "#090406");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 64, 64);

    // Interference waveform lines
    ctx.strokeStyle = "rgba(239, 68, 68, 0.45)";
    ctx.lineWidth = 1.4;
    for (let y = 12; y <= 52; y += 10) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 64; x += 8) {
        ctx.lineTo(x, y + Math.sin(x * 0.45 + y) * 3.5);
      }
      ctx.stroke();
    }

    // Jagged rift crystal core
    ctx.fillStyle = "#991b1b";
    ctx.strokeStyle = "#f87171";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(32, 8); ctx.lineTo(42, 24); ctx.lineTo(52, 32); ctx.lineTo(40, 42);
    ctx.lineTo(32, 56); ctx.lineTo(24, 42); ctx.lineTo(12, 32); ctx.lineTo(22, 24);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#fca5a5";
    ctx.beginPath(); ctx.moveTo(32, 20); ctx.lineTo(38, 32); ctx.lineTo(32, 44); ctx.lineTo(26, 32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1f0606";
    ctx.beginPath(); ctx.arc(32, 32, 3.5, 0, Math.PI * 2); ctx.fill();

    // Hazard corner ticks
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);
    drawScanlines(ctx, 64, 64, "rgba(239, 68, 68, 0.14)", 3);
  }
  ctx.restore();
}

export function renderStoryBannerArt(canvas, artType, stageDef = null) {
  if (!canvas || !canvas.getContext) return;
  const W = Number(canvas.dataset && canvas.dataset.logicalW) || canvas.width || 560;
  const H = Number(canvas.dataset && canvas.dataset.logicalH) || canvas.height || 116;
  if (canvas.dataset) {
    if (!canvas.dataset.logicalW) canvas.dataset.logicalW = String(W);
    if (!canvas.dataset.logicalH) canvas.dataset.logicalH = String(H);
  }
  const ctx = prepareHiDPICanvas(canvas, W, H);
  if (!ctx) return;

  ctx.clearRect(0, 0, W, H);
  ctx.save();

  if (artType === "orbital_alert") {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#090f18");
    bg.addColorStop(0.55, "#151c29");
    bg.addColorStop(1, "#2a1216");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Stars
    ctx.fillStyle = "rgba(241, 245, 249, 0.55)";
    for (let i = 0; i < 36; i++) {
      const px = (i * 97 + 19) % W;
      const py = (i * 53 + 11) % (H - 22);
      ctx.fillRect(px, py, i % 4 === 0 ? 2 : 1.2, i % 4 === 0 ? 2 : 1.2);
    }

    // Planet horizon curvature
    ctx.fillStyle = "#1c2530";
    ctx.beginPath(); ctx.arc(W * 0.5, H + 150, 225, Math.PI * 1.15, Math.PI * 1.85); ctx.fill();
    ctx.strokeStyle = "rgba(245, 158, 11, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(W * 0.5, H + 150, 225, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();

    // Rift anomaly on horizon
    const glow = ctx.createRadialGradient(W * 0.62, H * 0.66, 2, W * 0.62, H * 0.66, 56);
    glow.addColorStop(0, "rgba(239, 68, 68, 0.85)");
    glow.addColorStop(1, "rgba(239, 68, 68, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(W * 0.48, 10, 160, H - 10);

    // Orbital destroyer arc
    ctx.strokeStyle = "rgba(6, 182, 212, 0.65)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(W * 0.46, H * 0.35, 190, 28, -0.06, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath(); ctx.moveTo(W * 0.34, 24); ctx.lineTo(W * 0.34 + 18, 29); ctx.lineTo(W * 0.34, 34); ctx.closePath(); ctx.fill();

    // Radar sweep rings
    ctx.strokeStyle = "rgba(239, 68, 68, 0.45)";
    ctx.lineWidth = 1.5;
    for (const r of [14, 28, 44]) {
      ctx.beginPath(); ctx.arc(W * 0.62, H * 0.66, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
    ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("SECTOR OMEGA-7 // RIFT ALERT", 14, 20);
  } else if (artType === "stage_tactical" && stageDef) {
    const bp = (BIOME_PALETTES[stageDef.biome] || BIOME_PALETTES.steel).dark;
    ctx.fillStyle = "#0b131d";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Centered mini blueprint map
    const mapW = 160;
    const mapH = 100;
    const ox = Math.round((W - mapW) * 0.5);
    const oy = Math.round((H - mapH) * 0.5);
    const sx = mapW / LOGICAL_W;
    const sy = mapH / LOGICAL_H;

    ctx.fillStyle = bp.groundA;
    ctx.fillRect(ox, oy, mapW, mapH);
    ctx.strokeStyle = "rgba(245, 158, 11, 0.75)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox - 1, oy - 1, mapW + 2, mapH + 2);

    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const path of stageDef.paths) {
      for (let i = 1; i < path.length; i++) {
        const p0 = path[i - 1];
        const p1 = path[i];
        const x0 = ox + (p0[0] * TILE + TILE / 2) * sx;
        const y0 = oy + (p0[1] * TILE + TILE / 2) * sy;
        const x1 = ox + (p1[0] * TILE + TILE / 2) * sx;
        const y1 = oy + (p1[1] * TILE + TILE / 2) * sy;
        if (p1[2] === "teleport") {
          ctx.strokeStyle = "#06b6d4"; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = bp.pathInner; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        }
      }
    }
    for (const [bx, by] of (stageDef.boosts || [])) {
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(ox + bx * 10 + 2, oy + by * 10 + 2, 6, 6);
    }
    for (const [cx, cy, rev] of (stageDef.crystals || [])) {
      ctx.fillStyle = rev ? "#fbbf24" : "#10b981";
      ctx.beginPath(); ctx.arc(ox + cx * 10 + 5, oy + cy * 10 + 5, 2.8, 0, Math.PI * 2); ctx.fill();
    }
    for (const path of stageDef.paths) {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.arc(ox + path[0][0] * 10 + 5, oy + path[0][1] * 10 + 5, 3.3, 0, Math.PI * 2); ctx.fill();
    }
    const core = stageDef.paths[0][stageDef.paths[0].length - 1];
    ctx.fillStyle = "#10b981";
    ctx.beginPath(); ctx.arc(ox + core[0] * 10 + 5, oy + core[1] * 10 + 5, 3.8, 0, Math.PI * 2); ctx.fill();

    // Side telemetry labels
    ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
    ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`ZONE ${stageDef.code.padStart(2, "0")}`, 16, 26);
    ctx.fillText(`WAVES: ${stageDef.waves}`, 16, 46);
    ctx.fillText(`GOLD: ${stageDef.startGold}`, 16, 66);
    ctx.fillText(`BIOME: ${stageDef.biome.toUpperCase()}`, W - 165, 26);
    ctx.fillText(`WEATHER: ${(stageDef.weather || "clear").toUpperCase()}`, W - 165, 46);
    ctx.fillText(`BOOST: ${(stageDef.boosts || []).length} / CRY: ${(stageDef.crystals || []).length}`, W - 165, 66);
  } else if (artType === "victory_link") {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#05221a");
    bg.addColorStop(1, "#0b1a24");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Stabilized waveform
    ctx.strokeStyle = "rgba(16, 185, 129, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 6) {
      const y = H * 0.54 + Math.sin(x * 0.045) * 14 * Math.cos(x * 0.012);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Center shield check emblem
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.5, 32, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(16, 185, 129, 0.2)";
    ctx.fill();
    ctx.beginPath(); ctx.moveTo(W * 0.5 - 12, H * 0.5); ctx.lineTo(W * 0.5 - 3, H * 0.5 + 9); ctx.lineTo(W * 0.5 + 14, H * 0.5 - 10); ctx.stroke();

    ctx.fillStyle = "rgba(167, 243, 208, 0.85)";
    ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("SECTOR SECURED // UPLINK STABLE", 14, 20);
  } else if (artType === "void_seal") {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#09071a");
    bg.addColorStop(0.5, "#1e1236");
    bg.addColorStop(1, "#0d1a2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Void stars
    ctx.fillStyle = "rgba(233, 213, 255, 0.5)";
    for (let i = 0; i < 32; i++) {
      const px = (i * 83 + 23) % W;
      const py = (i * 47 + 9) % H;
      ctx.fillRect(px, py, i % 5 === 0 ? 2 : 1.2, i % 5 === 0 ? 2 : 1.2);
    }

    // Collapsing singularity core
    const coreGlow = ctx.createRadialGradient(W * 0.5, H * 0.54, 4, W * 0.5, H * 0.54, 110);
    coreGlow.addColorStop(0, "rgba(232, 121, 249, 0.92)");
    coreGlow.addColorStop(0.35, "rgba(168, 85, 247, 0.45)");
    coreGlow.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = coreGlow;
    ctx.fillRect(0, 0, W, H);

    // Bastion containment rings
    ctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.54, 134, 28, -0.14, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.82)";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.54, 134, 28, 0.14, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#09071a";
    ctx.strokeStyle = "#f0abfc";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.54, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = "rgba(243, 232, 255, 0.9)";
    ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("VOID THRONE // SINGULARITY SEALED", 14, 20);
  } else if (artType === "abyss_singularity") {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#050714");
    bg.addColorStop(0.5, "#1d0924");
    bg.addColorStop(1, "#071a24");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Abyssal starfield
    ctx.fillStyle = "rgba(244, 114, 182, 0.52)";
    for (let i = 0; i < 40; i++) {
      const px = (i * 89 + 17) % W;
      const py = (i * 43 + 13) % H;
      ctx.fillRect(px, py, i % 5 === 0 ? 2 : 1.2, i % 5 === 0 ? 2 : 1.2);
    }

    // Collapsing magenta-gold singularity horizon
    const horizon = ctx.createRadialGradient(W * 0.5, H * 0.56, 6, W * 0.5, H * 0.56, 175);
    horizon.addColorStop(0, "rgba(253, 224, 71, 0.92)");
    horizon.addColorStop(0.28, "rgba(236, 72, 153, 0.62)");
    horizon.addColorStop(0.65, "rgba(131, 24, 67, 0.28)");
    horizon.addColorStop(1, "rgba(5, 7, 20, 0)");
    ctx.fillStyle = horizon;
    ctx.fillRect(0, 0, W, H);

    // Shatter rays
    ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 + 0.18;
      const r0 = 22;
      const r1 = i % 2 === 0 ? 115 : 78;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + Math.cos(a) * r0, H * 0.56 + Math.sin(a) * (r0 * 0.55));
      ctx.lineTo(W * 0.5 + Math.cos(a) * r1, H * 0.56 + Math.sin(a) * (r1 * 0.55));
      ctx.stroke();
    }

    // Singularity accretion ellipses
    ctx.strokeStyle = "rgba(244, 114, 182, 0.85)";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.56, 146, 26, -0.09, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.56, 112, 20, 0.09, 0, Math.PI * 2); ctx.stroke();

    // Teal-gold Bastion Aegis seal locking over the rift
    ctx.strokeStyle = "#14b8a6";
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.arc(W * 0.5, H * 0.56, 31, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.56 - 20);
    ctx.lineTo(W * 0.5 + 17, H * 0.56 - 10);
    ctx.lineTo(W * 0.5 + 14, H * 0.56 + 9);
    ctx.lineTo(W * 0.5, H * 0.56 + 21);
    ctx.lineTo(W * 0.5 - 14, H * 0.56 + 9);
    ctx.lineTo(W * 0.5 - 17, H * 0.56 - 10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, H * 0.56 - 10);
    ctx.lineTo(W * 0.5 + 8, H * 0.56);
    ctx.lineTo(W * 0.5, H * 0.56 + 10);
    ctx.lineTo(W * 0.5 - 8, H * 0.56);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = "rgba(253, 242, 248, 0.9)";
    ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("ABYSS CORE // SINGULARITY EXTINGUISHED", 14, 20);
  } else {
    // omega_dawn
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0b1526");
    bg.addColorStop(0.5, "#193142");
    bg.addColorStop(1, "#3b2c13");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Horizon dawn glow
    const sun = ctx.createRadialGradient(W * 0.5, H * 0.72, 6, W * 0.5, H * 0.72, 160);
    sun.addColorStop(0, "rgba(254, 240, 138, 0.9)");
    sun.addColorStop(0.35, "rgba(245, 158, 11, 0.45)");
    sun.addColorStop(1, "rgba(6, 182, 212, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, H);

    // Stabilized Omega Ring halo
    ctx.strokeStyle = "rgba(103, 232, 249, 0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.56, 128, 30, -0.05, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.56, 98, 22, -0.05, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = "rgba(254, 243, 199, 0.85)";
    ctx.font = "600 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("OMEGA RING // DAWN RESTORED", 14, 20);
  }

  drawScanlines(ctx, W, H, "rgba(255,255,255,0.035)", 4);
  ctx.restore();
}
