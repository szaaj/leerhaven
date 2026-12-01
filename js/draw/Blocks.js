/*
 * Blokkenbouwsels. Een bouwsel wordt beschreven met een hoogteplan:
 *   plan[r][c] = aantal blokken op dat vakje. Rij 0 is achteraan, de laatste rij is vooraan.
 */
LH.BlockDraw = class BlockDraw {
  static building(plan, tone = 'green') {
    const R = plan.length, C = plan[0].length;
    const S = 30, D = S / 2;
    const Z = Math.max(1, ...plan.flat());
    const pad = 6;
    const W = pad * 2 + C * S + R * D;
    const H = pad * 2 + Z * S + R * D + 18;
    const base = H - pad - 18;
    let s = '';
    for (let k = R - 1; k >= 0; k--) {
      const r = R - 1 - k;
      for (let c = 0; c < C; c++) {
        for (let z = 0; z < plan[r][c]; z++) {
          const x0 = pad + c * S + k * D;
          const y0 = base - z * S - k * D;
          const p = (pts) => pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');
          s += `<polygon points="${p([[x0, y0 - S], [x0 + S, y0 - S], [x0 + S + D, y0 - S - D], [x0 + D, y0 - S - D]])}" class="bk-top bk-${tone}"/>`;
          s += `<polygon points="${p([[x0 + S, y0], [x0 + S, y0 - S], [x0 + S + D, y0 - S - D], [x0 + S + D, y0 - D]])}" class="bk-side bk-${tone}"/>`;
          s += `<rect x="${x0}" y="${y0 - S}" width="${S}" height="${S}" class="bk-front bk-${tone}"/>`;
        }
      }
    }
    s += `<text x="${pad + (C * S) / 2}" y="${H - 4}" class="bk-label">▲ voorkant</text>`;
    return LH.Draw.svg(`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`, s, 'blocks', 'blokkenbouwsel', `max-width:${Math.round(W * 1.9)}px`);
  }

  /** Hoogteplan als tabel. slotFrom: als dit een getal is, worden de vakjes invulvakjes. */
  static plan(plan, slotFrom = null) {
    let i = 0;
    const rows = plan.map((row) => `<tr>${row.map((v) => {
      if (slotFrom === null) return `<td>${v}</td>`;
      return `<td>${LH.U.slot(slotFrom + i++, 'slot-cell')}</td>`;
    }).join('')}</tr>`).join('');
    return `<div class="plan-wrap"><table class="plan">${rows}</table><span class="plan-front">voorkant</span></div>`;
  }

  static key(plan) { return plan.map((r) => r.join(',')).join('|'); }

  /** Zichten: wat je ziet van voren, van rechts en van boven. */
  static views(plan) {
    const R = plan.length, C = plan[0].length;
    const front = [];
    for (let c = 0; c < C; c++) front.push(Math.max(...plan.map((row) => row[c])));
    const side = [];
    for (let r = R - 1; r >= 0; r--) side.push(Math.max(...plan[r]));
    const top = plan.map((row) => row.map((v) => (v > 0 ? 1 : 0)));
    return { front, side, top };
  }

  /** Tekent een zicht: kolommen met hoogtes, of (bovenaanzicht) een raster van vakjes. */
  static silhouette(view, kind) {
    const S = 22;
    let s = '', W, H;
    if (kind === 'top') {
      const R = view.length, C = view[0].length;
      W = C * S + 4; H = R * S + 4;
      view.forEach((row, r) => row.forEach((v, c) => {
        if (v) s += `<rect x="${2 + c * S}" y="${2 + r * S}" width="${S}" height="${S}" class="sil"/>`;
      }));
    } else {
      const Z = Math.max(...view);
      W = view.length * S + 4; H = Z * S + 4;
      view.forEach((h, c) => {
        for (let z = 0; z < h; z++) s += `<rect x="${2 + c * S}" y="${H - 2 - (z + 1) * S}" width="${S}" height="${S}" class="sil"/>`;
      });
    }
    return LH.Draw.svg(`0 0 ${W} ${H}`, s, 'silhouette', 'zicht', `max-width:${W * 2.4}px`);
  }
};
