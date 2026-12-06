// audio.js — every sound is synthesized with WebAudio. No audio files,
// no network. Rain ambience starts on the first user gesture.

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.rainNodes = null;
    this.thunderTimer = null;
    this.stepAlt = false;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      return true;
    } catch {
      return false;
    }
  }

  setMuted(m) {
    this.muted = m;
    if (this.ctx) {
      this.ctx.suspend().catch(() => {});
      if (!m) this.ctx.resume().catch(() => {});
    }
    if (m) this.stopRain();
    else if (this.ctx) this.startRain();
  }

  tone(freq, dur, type = 'sine', gain = 0.15, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, filterFreq, gain = 0.2, type = 'bandpass', when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  play(name) {
    if (!this.ensure()) return;
    switch (name) {
      case 'click':
        this.tone(800, 0.05, 'sine', 0.1);
        break;
      case 'pickup':
        this.tone(659, 0.12, 'sine', 0.14);
        this.tone(880, 0.16, 'sine', 0.14, 0.1);
        break;
      case 'unlock':
        this.noise(0.15, 1200, 0.2, 'highpass');
        this.tone(200, 0.18, 'triangle', 0.2, 0.02, 90);
        break;
      case 'paper':
        this.noise(0.4, 2500, 0.12);
        break;
      case 'chime':
        [523, 659, 784, 1047].forEach((f, i) => {
          this.tone(f, 0.5, 'sine', 0.12, i * 0.16);
          this.tone(f * 2, 0.3, 'sine', 0.04, i * 0.16);
        });
        break;
      case 'safe':
        this.tone(90, 0.25, 'sine', 0.25, 0, 55);
        this.noise(0.1, 400, 0.15, 'lowpass');
        break;
      case 'ratchet':
        this.noise(0.04, 3000, 0.12, 'bandpass');
        break;
      case 'thud':
        this.tone(120, 0.15, 'sine', 0.2, 0, 60);
        break;
      case 'success':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.12, i * 0.09));
        break;
      case 'footstep':
        this.stepAlt = !this.stepAlt;
        this.tone(this.stepAlt ? 95 : 80, 0.07, 'sine', 0.12, 0, 50);
        break;
      case 'tick':
        this.tone(1200, 0.03, 'square', 0.05);
        break;
      case 'deny':
        this.tone(220, 0.15, 'triangle', 0.1, 0, 180);
        break;
      default:
        break;
    }
  }

  startRain() {
    if (!this.ctx || this.muted || this.rainNodes) return;
    try {
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      const g = this.ctx.createGain();
      g.gain.value = 0.05;
      src.connect(filter).connect(g).connect(this.ctx.destination);
      src.start();
      this.rainNodes = { src, g };
      const thunder = () => {
        if (!this.ctx || this.muted) return;
        this.noise(2.5, 120, 0.08, 'lowpass');
        this.thunderTimer = window.setTimeout(thunder, 25000 + Math.random() * 25000);
      };
      this.thunderTimer = window.setTimeout(thunder, 20000 + Math.random() * 15000);
    } catch {
      this.rainNodes = null;
    }
  }

  stopRain() {
    if (this.rainNodes) {
      try { this.rainNodes.src.stop(); } catch { /* already stopped */ }
      this.rainNodes = null;
    }
    if (this.thunderTimer) {
      window.clearTimeout(this.thunderTimer);
      this.thunderTimer = null;
    }
  }
}
