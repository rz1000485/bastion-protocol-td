import { els } from "./dom.js";

let toastTimer = null;

export function showToast(msg) {
  if (!els.toast) return;
  els.toast.textContent = msg;
  els.toast.style.opacity = "1";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (els.toast) els.toast.style.opacity = "0";
  }, 2000);
}
