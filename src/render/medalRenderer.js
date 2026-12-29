import { palette } from "./palette.js";
import { prepareHiDPICanvas } from "./canvasUtils.js";

function drawPolygon(ctx, cx, cy, r, sides, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rot + (i * Math.PI * 2) / sides;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function getTierGradient(ctx, tier, cx, cy, r) {
  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  if (tier === "bronze") {
    g.addColorStop(0, "#b45309");
    g.addColorStop(1, "#fbbf24");
  } else if (tier === "silver") {
    g.addColorStop(0, "#475569");
    g.addColorStop(1, "#e2e8f0");
  } else if (tier === "gold") {
    g.addColorStop(0, "#a16207");
    g.addColorStop(1, "#fef08a");
  } else {
    g.addColorStop(0, "#06b6d4");
    g.addColorStop(0.5, "#34d399");
    g.addColorStop(1, "#fde047");
  }
  return g;
}

function drawMedalIcon(ctx, icon, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  switch (icon) {
    case "star": {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? 10 : 4.5;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "shield": {
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(9, -6);
      ctx.lineTo(8, 3);
      ctx.lineTo(0, 10);
      ctx.lineTo(-8, 3);
      ctx.lineTo(-9, -6);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 6);
      ctx.moveTo(-4, -1);
      ctx.lineTo(4, -1);
      ctx.stroke();
      break;
    }
    case "globe": {
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 4, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.stroke();
      break;
    }
    case "crown": {
      ctx.beginPath();
      ctx.moveTo(-9, 6);
      ctx.lineTo(-10, -4);
      ctx.lineTo(-4, 1);
      ctx.lineTo(0, -8);
      ctx.lineTo(4, 1);
      ctx.lineTo(10, -4);
      ctx.lineTo(9, 6);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "crystal": {
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(8, -2);
      ctx.lineTo(5, 9);
      ctx.lineTo(-5, 9);
      ctx.lineTo(-8, -2);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "bolt": {
      ctx.beginPath();
      ctx.moveTo(2, -10);
      ctx.lineTo(-7, 1);
      ctx.lineTo(-1, 1);
      ctx.lineTo(-3, 10);
      ctx.lineTo(7, -2);
      ctx.lineTo(1, -2);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "hex": {
      drawPolygon(ctx, 0, 0, 9, 6, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "ground": {
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.lineTo(10, 6);
      ctx.moveTo(-7, 2);
      ctx.lineTo(7, 2);
      ctx.moveTo(-5, 2);
      ctx.lineTo(-5, -5);
      ctx.lineTo(5, -5);
      ctx.lineTo(5, 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(0, -10);
      ctx.stroke();
      break;
    }
    case "radar": {
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(6.5, -6.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "crosshair": {
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(0, -4);
      ctx.moveTo(0, 4);
      ctx.lineTo(0, 11);
      ctx.moveTo(-11, 0);
      ctx.lineTo(-4, 0);
      ctx.moveTo(4, 0);
      ctx.lineTo(11, 0);
      ctx.stroke();
      break;
    }
    case "infinity": {
      ctx.beginPath();
      ctx.arc(-5, 0, 4.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(5, 0, 4.5, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "prism": {
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(8, 2);
      ctx.lineTo(0, 9);
      ctx.lineTo(-8, 2);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 5);
      ctx.moveTo(-11, -3);
      ctx.lineTo(-4, 0);
      ctx.moveTo(4, 0);
      ctx.lineTo(11, -3);
      ctx.moveTo(8, 6);
      ctx.lineTo(11, 8);
      ctx.stroke();
      break;
    }
    case "singularity": {
      ctx.beginPath();
      ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, 10.5, 4.2, -0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 10.5, 4.2, 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "omega":
    default: {
      ctx.beginPath();
      ctx.arc(0, -1, 7.5, Math.PI * 0.78, Math.PI * 0.22, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-9, 7);
      ctx.lineTo(-4, 7);
      ctx.lineTo(-4, 4.5);
      ctx.moveTo(9, 7);
      ctx.lineTo(4, 7);
      ctx.lineTo(4, 4.5);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

export function renderMedalEmblem(mCanvas, medalDef, unlocked) {
  const ctx = prepareHiDPICanvas(mCanvas, 56, 56);
  if (!ctx || !medalDef) return;
  const W = 56;
  const H = 56;
  const cx = W / 2;
  const cy = H / 2;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = palette.isLight ? "#e5e7eb" : "#151c24";
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(cx, cy);

  if (unlocked) {
    const grad = getTierGradient(ctx, medalDef.tier, 0, 0, 21);
    drawPolygon(ctx, 0, 0, 21, 6);
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    ctx.fill();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    drawPolygon(ctx, 0, 0, 16, 6);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();

    drawMedalIcon(ctx, medalDef.icon, grad);
  } else {
    drawPolygon(ctx, 0, 0, 21, 6);
    ctx.fillStyle = palette.isLight ? "#cbd5e1" : "#1e293b";
    ctx.fill();
    ctx.strokeStyle = palette.isLight ? "#94a3b8" : "#334155";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = palette.isLight ? "#475569" : "#64748b";
    ctx.font = "bold 18px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", 0, 1);
  }

  ctx.restore();
}
