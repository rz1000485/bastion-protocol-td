import { RADIO_HOLD_MS } from "../config/constants.js";
import { sound } from "../audio/SoundEngine.js";
import { renderCharacterAvatar } from "../render/characterAvatarRenderer.js";
import { els } from "./dom.js";

const radioQueue = [];
let activeRadio = null;
let radioTimer = null;

function showNextRadio() {
  if (!els.radioBanner) {
    activeRadio = null;
    radioQueue.length = 0;
    return;
  }
  const next = radioQueue.shift();
  if (!next) {
    activeRadio = null;
    els.radioBanner.classList.add("hidden");
    return;
  }
  activeRadio = next;
  els.radioBanner.style.setProperty("--radio-accent", next.color || "#06b6d4");
  if (els.radioSpeaker) els.radioSpeaker.textContent = next.name || "";
  if (els.radioBadge) els.radioBadge.textContent = next.title || next.badge || "";
  if (els.radioText) els.radioText.textContent = next.text || "";
  if (els.radioAvatar) renderCharacterAvatar(els.radioAvatar, next.speaker);
  els.radioBanner.classList.remove("hidden");
  sound.play("radio");

  clearTimeout(radioTimer);
  radioTimer = setTimeout(() => {
    showNextRadio();
  }, RADIO_HOLD_MS);
}

export function enqueueRadio(comm) {
  if (!comm || !comm.text || !els.radioBanner) return;
  if (radioQueue.length >= 4) radioQueue.shift();
  radioQueue.push(comm);
  if (!activeRadio) {
    showNextRadio();
  }
}

export function dismissRadio() {
  clearTimeout(radioTimer);
  radioTimer = null;
  showNextRadio();
}

export function clearRadioQueue() {
  clearTimeout(radioTimer);
  radioTimer = null;
  activeRadio = null;
  radioQueue.length = 0;
  if (els.radioBanner) els.radioBanner.classList.add("hidden");
}
