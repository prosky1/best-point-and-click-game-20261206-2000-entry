// Emberlight — sound, synthesized live with WebAudio: storm wind and waves
// underneath, small honest noises for actions. No audio files, no network.
"use strict";

const AudioFX = {
  ctx: null, master: null, started: false,

  start() {
    if (this.started) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.started = true;
      this.ambience();
    } catch (e) { /* sound is a garnish, never a gate */ }
  },

  // Looping filtered noise shaped into wind gusts and slow waves.
  ambience() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass"; filt.frequency.value = 420;
    const g = ctx.createGain(); g.gain.value = 0.16;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.09;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(filt); filt.connect(g); g.connect(this.master);
    src.start(); lfo.start();
  },

  tone(freq, dur, type, vol, slideTo) {
    if (!this.started) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur);
  },

  noiseBurst(dur, freq, vol) {
    if (!this.started) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t);
  },

  play(name) {
    if (!this.started) return;
    switch (name) {
      case "click":   this.tone(660, 0.07, "triangle", 0.12); break;
      case "pickup":  this.tone(520, 0.12, "triangle", 0.18, 780); break;
      case "clunk":   this.tone(120, 0.18, "square", 0.22, 60); this.noiseBurst(0.08, 300, 0.2); break;
      case "creak":   this.tone(180, 0.4, "sawtooth", 0.08, 90); this.noiseBurst(0.25, 500, 0.15); break;
      case "ratchet": for (let i = 0; i < 6; i++) setTimeout(() => this.noiseBurst(0.05, 1400, 0.16), i * 110); break;
      case "pour":    this.noiseBurst(0.7, 900, 0.14); break;
      case "flare":   this.noiseBurst(0.5, 2000, 0.22); this.tone(392, 0.9, "sine", 0.16); this.tone(523, 1.1, "sine", 0.12); break;
      case "chime":   this.tone(659, 0.5, "sine", 0.16); setTimeout(() => this.tone(880, 0.7, "sine", 0.14), 160); break;
      case "step":    this.noiseBurst(0.05, 260, 0.07); break;
    }
  }
};
