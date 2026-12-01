/* Staafdiagrammen, turflijsten, getallenlijnen en pluimen (sprongen). */
LH.ChartDraw = class ChartDraw {
  /**
   * Staafdiagram zoals in Kadet: rasterlijnen per eenheid, staven, namen eronder.
   * cats: [{ name, icon?, value }], unit: waarde per rasterlijn, yLabel: tekst bij de as.
   */
  static bars(cats, unit, yLabel = 'aantal') {
    const n = cats.length;
    const W = 340, H = 236;
    const L = 40, R = 8, T = 12, B = n > 5 ? 30 : 50;
    const plotW = W - L - R, plotH = H - T - B;
    const top = Math.max(...cats.map((c) => c.value));
    let lines = Math.ceil(top / unit) + 1;
    lines = Math.max(lines, 4);
    const maxV = lines * unit;
    const y = (v) => T + plotH - (v / maxV) * plotH;
    const labelEvery = lines > 10 ? 2 : 1;
    let s = '';
    for (let i = 0; i <= lines; i++) {
      const v = i * unit;
      const yy = y(v).toFixed(1);
      s += `<line x1="${L}" y1="${yy}" x2="${W - R}" y2="${yy}" class="${i === 0 ? 'ch-axis' : 'ch-grid'}"/>`;
      if (i % labelEvery === 0) s += `<text x="${L - 6}" y="${yy}" class="ch-ylab">${v}</text>`;
    }
    s += `<line x1="${L}" y1="${T - 4}" x2="${L}" y2="${y(0)}" class="ch-axis"/>`;
    s += `<text transform="translate(10 ${T + plotH / 2}) rotate(-90)" class="ch-ytitle">${LH.U.esc(yLabel)}</text>`;
    const slot = plotW / n;
    const bw = Math.min(44, slot * 0.62);
    cats.forEach((c, i) => {
      const cx = L + slot * i + slot / 2;
      const y0 = y(0), y1 = y(c.value);
      if (c.value > 0) s += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${(y0 - y1).toFixed(1)}" class="ch-bar ch-bar-${n > 5 ? 'd' : i}"/>`;
      if (c.icon) s += `<text x="${cx.toFixed(1)}" y="${H - 30}" class="ch-icon">${c.icon}</text>`;
      s += `<text x="${cx.toFixed(1)}" y="${H - 9}" class="ch-xlab">${LH.U.esc(c.name)}</text>`;
    });
    return LH.Draw.svg(`0 0 ${W} ${H}`, s, 'chart', 'staafdiagram');
  }

  /** Turfstreepjes: groepjes van 5 (4 rechtop en 1 schuin erdoor). */
  static tally(n) {
    const groups = Math.floor(n / 5), rest = n % 5;
    let x = 6, s = '';
    for (let g = 0; g < groups; g++) {
      for (let i = 0; i < 4; i++) s += `<line x1="${x + i * 8}" y1="6" x2="${x + i * 8}" y2="40" class="tally"/>`;
      s += `<line x1="${x - 5}" y1="36" x2="${x + 29}" y2="10" class="tally"/>`;
      x += 48;
    }
    for (let i = 0; i < rest; i++) s += `<line x1="${x + i * 8}" y1="6" x2="${x + i * 8}" y2="40" class="tally"/>`;
    x += rest * 8 + 6;
    return LH.Draw.svg(`0 0 ${Math.max(x, 40)} 46`, s, 'tally-pic', `${n} turfstreepjes`, `max-width:${Math.max(x, 40) * 2}px`);
  }

  /** Getallenlijn van lo tot hi met 'ticks' stukjes en een stip bij value. */
  static numberLine(lo, hi, ticks, value) {
    const W = 320, L = 22, R = 22, y = 44;
    const x = (v) => L + ((v - lo) / (hi - lo)) * (W - L - R);
    let s = `<line x1="${L - 10}" y1="${y}" x2="${W - R + 10}" y2="${y}" class="nl-line"/>`;
    for (let i = 0; i <= ticks; i++) {
      const v = lo + ((hi - lo) / ticks) * i;
      const big = i === 0 || i === ticks || i === ticks / 2;
      s += `<line x1="${x(v).toFixed(1)}" y1="${y - (big ? 10 : 6)}" x2="${x(v).toFixed(1)}" y2="${y + (big ? 10 : 6)}" class="nl-tick"/>`;
    }
    s += `<text x="${x(lo)}" y="${y + 26}" class="nl-lab">${lo}</text>`;
    s += `<text x="${x((lo + hi) / 2)}" y="${y + 26}" class="nl-lab nl-mid">${(lo + hi) / 2}</text>`;
    s += `<text x="${x(hi)}" y="${y + 26}" class="nl-lab">${hi}</text>`;
    s += `<circle cx="${x(value).toFixed(1)}" cy="${y}" r="7" class="nl-dot"/>`;
    s += `<text x="${x(value).toFixed(1)}" y="${y - 16}" class="nl-val">${value}</text>`;
    return LH.Draw.svg(`0 0 ${W} 80`, s, 'numline', `getallenlijn van ${lo} tot ${hi}`);
  }

  /** Een pluim in een kleur: groen +10, roze +100, oranje +5, blauw +50. */
  static feather(color) {
    const s = `<path d="M6 30 C 22 6, 62 2, 92 10 C 70 30, 34 40, 6 30 Z" class="fe-${color}"/>`
      + `<path d="M4 32 C 30 22, 60 14, 90 11" class="fe-stem"/>`;
    return LH.Draw.svg('0 0 96 40', s, 'feather', 'pluim');
  }
};
