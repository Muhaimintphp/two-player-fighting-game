// Ember Clash — every sound is synthesized with the Web Audio API, so
// the game ships no audio files at all. Each effect is a short burst:
// an oscillator that slides in pitch, shaped by a gain envelope, plus
// filtered noise for impacts. The context is created lazily on the
// first user gesture, because browsers block audio before one.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  // Call from a key or click handler; safe to call any number of times.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.ctx.destination);
  }

  _tone(freqFrom, freqTo, seconds, type, volume) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  _noise(seconds, volume, cutoff) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  swing() { this._noise(0.09, 0.12, 3200); }
  punch() { this._tone(190, 70, 0.10, 'square', 0.30); this._noise(0.08, 0.30, 1400); }
  kick() { this._tone(140, 45, 0.16, 'sawtooth', 0.36); this._noise(0.12, 0.34, 900); }
  block() { this._tone(980, 720, 0.07, 'triangle', 0.22); this._noise(0.05, 0.16, 5200); }
  jump() { this._tone(280, 560, 0.12, 'sine', 0.12); }
  ko() {
    this._tone(220, 28, 0.7, 'sawtooth', 0.5);
    this._noise(0.55, 0.5, 700);
  }
  bell() { this._tone(1240, 1180, 0.5, 'sine', 0.28); this._tone(1860, 1800, 0.4, 'sine', 0.12); }
  click() { this._tone(660, 880, 0.06, 'sine', 0.16); }
}
