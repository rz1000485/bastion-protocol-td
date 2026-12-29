const MUTE_KEY = "bastion_td_muted";

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try {
      if (typeof localStorage !== "undefined") {
        this.muted = localStorage.getItem(MUTE_KEY) === "1";
      }
    } catch (_) { /* ignore storage restrictions */ }
    this.lastPlayed = {};
  }
  setMuted(flag) {
    this.muted = !!flag;
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(MUTE_KEY, this.muted ? "1" : "0");
      }
    } catch (_) { /* ignore storage restrictions */ }
    if (!this.muted) this.unlock();
    return this.muted;
  }
  toggleMute() {
    return this.setMuted(!this.muted);
  }
  unlock() {
    if (typeof window === "undefined") return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
  }
  canPlay(key, gapMs) {
    if (this.muted || !this.ctx || this.ctx.state !== "running") return false;
    const now = performance.now();
    if (now - (this.lastPlayed[key] || 0) < gapMs) return false;
    this.lastPlayed[key] = now;
    return true;
  }
  tone(freq, endFreq, dur, type, vol) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  }
  noise(dur, freq, vol) {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
  }
  play(name) {
    switch (name) {
      case "vulcan":   if (this.canPlay("vulcan", 75))   this.tone(520, 220, 0.055, "square", 0.025); break;
      case "cryo":     if (this.canPlay("cryo", 180))    this.tone(680, 960, 0.16, "sine", 0.04); break;
      case "mortar":   if (this.canPlay("mortar", 160))  this.tone(180, 62, 0.18, "triangle", 0.07); break;
      case "boom":     if (this.canPlay("boom", 110))    this.noise(0.24, 420, 0.09); break;
      case "tesla":    if (this.canPlay("tesla", 110))   this.tone(1100, 380, 0.11, "sawtooth", 0.032); break;
      case "railgun":  if (this.canPlay("railgun", 180)) { this.tone(920, 140, 0.24, "sawtooth", 0.055); this.noise(0.18, 1200, 0.05); } break;
      case "prism":    if (this.canPlay("prism", 95))    this.tone(1240, 1680, 0.09, "sine", 0.032); break;
      case "build":    if (this.canPlay("build", 60))    this.tone(330, 520, 0.08, "triangle", 0.06); break;
      case "upgrade":  if (this.canPlay("upgrade", 80))  { this.tone(440, 660, 0.10, "triangle", 0.06); setTimeout(() => this.ctx && !this.muted && this.tone(660, 880, 0.12, "triangle", 0.05), 70); } break;
      case "sell":     if (this.canPlay("sell", 80))     this.tone(520, 290, 0.12, "sine", 0.05); break;
      case "crystal":  if (this.canPlay("crystal", 100)) { this.tone(880, 1320, 0.14, "sine", 0.07); setTimeout(() => this.ctx && !this.muted && this.tone(1174, 1568, 0.18, "triangle", 0.05), 75); } break;
      case "teleport": if (this.canPlay("teleport", 180)) this.tone(420, 980, 0.12, "sine", 0.035); break;
      case "kill":     if (this.canPlay("kill", 60))     this.tone(260, 140, 0.08, "triangle", 0.035); break;
      case "core":     if (this.canPlay("core", 140))    this.tone(160, 72, 0.26, "sawtooth", 0.09); break;
      case "wave":     if (this.canPlay("wave", 250))    { this.tone(262, 330, 0.18, "triangle", 0.06); setTimeout(() => this.ctx && !this.muted && this.tone(392, 523, 0.22, "triangle", 0.06), 140); } break;
      case "discover": if (this.canPlay("discover", 300)) { this.tone(587, 880, 0.12, "sine", 0.055); setTimeout(() => this.ctx && !this.muted && this.tone(880, 1174, 0.15, "triangle", 0.045), 85); } break;
      case "orbital":  if (this.canPlay("orbital", 250)) { this.tone(120, 36, 0.55, "sawtooth", 0.11); this.noise(0.48, 360, 0.12); } break;
      case "radio":    if (this.canPlay("radio", 220)) { this.tone(740, 980, 0.07, "sine", 0.045); setTimeout(() => this.ctx && !this.muted && this.tone(1040, 860, 0.08, "triangle", 0.035), 65); } break;
      case "type":     if (this.canPlay("type", 45)) this.tone(620, 540, 0.025, "sine", 0.018); break;
      case "fanfare":  if (this.canPlay("fanfare", 400)) { this.tone(523, 659, 0.16, "triangle", 0.06); setTimeout(() => this.ctx && !this.muted && this.tone(659, 784, 0.18, "triangle", 0.06), 130); setTimeout(() => this.ctx && !this.muted && this.tone(784, 1046, 0.28, "sine", 0.065), 270); } break;
      case "specialize": if (this.canPlay("specialize", 120)) { this.tone(523, 784, 0.12, "triangle", 0.065); setTimeout(() => this.ctx && !this.muted && this.tone(784, 1174, 0.18, "sine", 0.06), 80); } break;
      case "overdrive": if (this.canPlay("overdrive", 250)) { this.tone(330, 660, 0.16, "sawtooth", 0.05); setTimeout(() => this.ctx && !this.muted && this.tone(660, 990, 0.22, "triangle", 0.06), 95); } break;
      case "medal": if (this.canPlay("medal", 320)) { this.tone(587, 880, 0.13, "triangle", 0.06); setTimeout(() => this.ctx && !this.muted && this.tone(880, 1318, 0.22, "sine", 0.065), 95); } break;
      case "beacon": if (this.canPlay("beacon", 90)) { this.tone(740, 1180, 0.16, "sine", 0.055); this.tone(1480, 1760, 0.12, "triangle", 0.03); } break;
      case "tech": if (this.canPlay("tech", 60)) { this.tone(520, 780, 0.11, "triangle", 0.055); this.tone(780, 1040, 0.15, "sine", 0.05); } break;
      case "shieldHit": if (this.canPlay("shieldHit", 70)) { this.tone(620, 340, 0.12, "sine", 0.065); this.tone(940, 520, 0.09, "triangle", 0.04); } break;
    }
  }
}

export const sound = new SoundEngine();
