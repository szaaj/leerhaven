/*
 * Voortgang bewaren en terugzetten, zodat Rajae op een ander toestel verder kan:
 *  - als bestand (.json) downloaden of delen (op een telefoon: naar Bestanden, Drive, WhatsApp …)
 *  - als bestand weer inladen
 *  - als code kopiëren en plakken (reserve, werkt overal)
 */
LH.ProgressTransfer = class ProgressTransfer {
  constructor(profile) { this.profile = profile; }

  fileName() { return `rajae-voortgang-${LH.U.todayKey()}.json`; }

  json() { return JSON.stringify(this.profile.exportData(), null, 2); }

  static isTouchDevice() {
    try { return window.matchMedia('(pointer: coarse)').matches; } catch (e) { return false; }
  }

  /** Bewaart het bestand. Geeft 'shared', 'downloaded' of 'cancelled' terug. */
  async saveFile() {
    const text = this.json();
    const name = this.fileName();
    const blob = new Blob([text], { type: 'application/json' });

    // Op een telefoon: het deelmenu, zodat ze het bestand in Bestanden of Drive kan zetten.
    if (ProgressTransfer.isTouchDevice() && typeof File === 'function' && navigator.canShare) {
      try {
        const file = new File([blob], name, { type: 'application/json' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: "Rajae's Leerhaven: voortgang" });
          return 'shared';
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return 'cancelled';
        // anders: gewoon downloaden hieronder
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return 'downloaded';
  }

  /** Leest een gekozen bestand en controleert het. Verandert nog niets. */
  readFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) { reject(new Error('Er is geen bestand gekozen.')); return; }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Het bestand kon niet gelezen worden.'));
      reader.onload = () => {
        try { resolve(LH.Profile.validate(JSON.parse(String(reader.result)))); }
        catch (e) { reject(e instanceof SyntaxError ? new Error('Dit bestand is geen geldige voortgang.') : e); }
      };
      reader.readAsText(file);
    });
  }

  /** Korte tekstcode (base64) van de voortgang. */
  toCode() {
    const bytes = new TextEncoder().encode(JSON.stringify(this.profile.exportData()));
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return 'LH1:' + btoa(bin);
  }

  fromCode(code) {
    const clean = String(code || '').trim().replace(/\s+/g, '');
    if (!clean.startsWith('LH1:')) throw new Error('Deze code klopt niet. Een code begint met LH1:');
    let obj;
    try {
      const bin = atob(clean.slice(4));
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      obj = JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) {
      throw new Error('Deze code is niet volledig. Kopieer ze opnieuw.');
    }
    return LH.Profile.validate(obj);
  }

  /** Korte samenvatting om te tonen voor ze iets overschrijft. */
  static summary(obj) {
    const d = obj.data;
    const when = obj.savedAt ? new Date(obj.savedAt).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' }) : 'onbekende datum';
    return `${d.stars} sterren, ${d.rounds || 0} rondes, ${(d.badges || []).length} badges (bewaard op ${when})`;
  }
};
