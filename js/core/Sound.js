/* Korte geluidjes met de Web Audio API: geen bestanden nodig. */
LH.Sound = class Sound {
  constructor(enabled = true) {
    this.enabled = enabled;
    this.ctx = null;
  }

  _ctx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { this.ctx = new AC(); } catch (e) { return null; }
    }
    if (this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch (e) { /* niets */ } }
    return this.ctx;
  }

  tone(freq, dur = 0.15, type = 'sine', delay = 0, vol = 0.18) {
    if (!this.enabled) return;
    const ctx = this._ctx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  click() { this.tone(660, 0.06, 'triangle', 0, 0.08); }
  correct() { this.tone(784, 0.12, 'triangle'); this.tone(1047, 0.2, 'triangle', 0.1); }
  lightning() { [988, 1319, 1568].forEach((f, i) => this.tone(f, 0.12, 'square', i * 0.06, 0.06)); }
  oops() { this.tone(330, 0.18, 'sine', 0, 0.14); this.tone(262, 0.25, 'sine', 0.12, 0.12); }
  chest() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.18, 'triangle', i * 0.08, 0.14)); }
  badge() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.22, 'sine', i * 0.1, 0.16)); }
};
