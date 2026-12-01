/* Geld (biljetten en munten) en de D-H-T-E-tabel om te cijferen. */
LH.MoneyDraw = class MoneyDraw {
  /** values in cent, bv. [2000, 500, 200, 50] */
  static pieces(values) {
    return `<div class="money">${values.map((v) => MoneyDraw.piece(v)).join('')}</div>`;
  }

  static piece(v) {
    if (v >= 500) return `<span class="note note-${v / 100}" aria-label="biljet van ${v / 100} euro"><b>€ ${v / 100}</b></span>`;
    if (v >= 100) return `<span class="coin coin-euro" aria-label="munt van ${v / 100} euro"><b>€${v / 100}</b></span>`;
    const metal = v >= 10 ? 'coin-gold' : 'coin-copper';
    return `<span class="coin ${metal} coin-${v}" aria-label="munt van ${v} cent"><b>${v}</b><small>cent</small></span>`;
  }
};

LH.TableDraw = class TableDraw {
  /**
   * Cijfertabel zoals in Kadet: kolommen D H T E.
   * a, b: getallen; op: '+' of '-'; de uitkomst krijgt invulvakjes: E = slot 0, T = slot 1, H = slot 2.
   */
  static dhte(a, b, op) {
    const dig = (n) => [Math.floor(n / 1000) % 10, Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
    const row = (n) => dig(n).map((d, i) => `<td>${i === 0 && n < 1000 ? '' : d}</td>`).join('');
    return `
      <div class="dhte-wrap">
        <table class="dhte" aria-label="cijfertabel">
          <thead><tr><th class="d">D</th><th class="h">H</th><th class="t">T</th><th class="e">E</th></tr></thead>
          <tbody>
            <tr class="carry"><td></td><td></td><td></td><td></td></tr>
            <tr>${row(a)}</tr>
            <tr class="op-row"><td class="op">${op === '+' ? '+' : '−'}</td>${row(b).replace(/^<td>[^<]*<\/td>/, '')}</tr>
            <tr class="res"><td></td><td>${LH.U.slot(2, 'slot-cell')}</td><td>${LH.U.slot(1, 'slot-cell')}</td><td>${LH.U.slot(0, 'slot-cell')}</td></tr>
          </tbody>
        </table>
      </div>`;
  }
};
