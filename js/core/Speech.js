/* Leest vragen voor met een Vlaamse (of Nederlandse) stem, als de browser dat kan. */
LH.Speech = class Speech {
  constructor() {
    this.supported = 'speechSynthesis' in window;
    this.voice = null;
    if (this.supported) {
      this._pickVoice();
      try { window.speechSynthesis.onvoiceschanged = () => this._pickVoice(); } catch (e) { /* niets */ }
    }
  }

  _pickVoice() {
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      this.voice = voices.find((v) => /nl[-_]BE/i.test(v.lang))
        || voices.find((v) => /^nl/i.test(v.lang))
        || null;
    } catch (e) { this.voice = null; }
  }

  speak(text) {
    if (!this.supported || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = this.voice ? this.voice.lang : 'nl-BE';
      if (this.voice) u.voice = this.voice;
      u.rate = 0.92;
      u.pitch = 1.1;
      window.speechSynthesis.speak(u);
    } catch (e) { /* voorlezen lukt niet in deze browser */ }
  }
};
