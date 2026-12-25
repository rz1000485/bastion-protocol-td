import { LOGICAL_W, LOGICAL_H } from "../config/constants.js";

let canvas = null;
let ctx = null;

export function initCanvas(canvasEl) {
  canvas = canvasEl || null;
  ctx = canvas && typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;
  return { canvas, ctx };
}

export function getCanvas() {
  return canvas;
}

export function getCtx() {
  return ctx;
}

export function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min((typeof window !== "undefined" ? window.devicePixelRatio : 1) || 1, 2);
  canvas.width = Math.round(LOGICAL_W * dpr);
  canvas.height = Math.round(LOGICAL_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

export function prepareHiDPICanvas(targetCanvas, logicalW, logicalH) {
  if (!targetCanvas || typeof targetCanvas.getContext !== "function") return null;
  const dpr = Math.min((typeof window !== "undefined" ? window.devicePixelRatio : 1) || 1, 2);
  const targetW = Math.round(logicalW * dpr);
  const targetH = Math.round(logicalH * dpr);
  if (targetCanvas.width !== targetW) targetCanvas.width = targetW;
  if (targetCanvas.height !== targetH) targetCanvas.height = targetH;
  const c = targetCanvas.getContext("2d");
  if (!c) return null;
  if (typeof c.setTransform === "function") {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  return c;
}

export function drawRoundedRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}
