// Procedural WebAudio: splash, bite plip, reel clicks, catch jingle, soft harbour pad. No audio files.
export class HarbourAudio {
  constructor() { this.ctx = null; this.muted = false; }
  ensure() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur = 0.15, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
    const ctx = this.ensure(); if (!ctx || this.muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination); osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  noise(dur = 0.25, gain = 0.06, freq = 900) {
    const ctx = this.ensure(); if (!ctx || this.muted) return;
    const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(ctx.destination); src.start();
  }
  cast() { this.noise(0.35, 0.05, 1400); this.tone(520, 0.3, 'sine', 0.03, 180); }
  splash() { this.noise(0.3, 0.09, 700); }
  bite() { this.tone(880, 0.12, 'sine', 0.09, 1320); this.tone(1320, 0.16, 'sine', 0.07, null, 0.1); }
  hook() { this.tone(300, 0.18, 'triangle', 0.1, 720); }
  reelTick() { this.tone(1800, 0.03, 'square', 0.015); }
  snap() { this.noise(0.18, 0.12, 2600); this.tone(900, 0.25, 'sawtooth', 0.05, 120); }
  coin() { this.tone(1175, 0.1, 'sine', 0.07); this.tone(1568, 0.22, 'sine', 0.07, null, 0.08); }
  catchJingle(rare) { [523, 659, 784, rare ? 1047 : 880].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.08, null, i * 0.11)); }
  buy() { this.coin(); this.tone(784, 0.2, 'triangle', 0.06, null, 0.16); }
}
