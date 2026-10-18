/* Tekent de prentjes als SVG: klokken, MAB-blokjes, breuken, figuren en snoepjes. */
LH.Draw = class Draw {
  static svg(viewBox, inner, cls = '', label = '', style = '') {
    return `<svg class="${cls}" viewBox="${viewBox}" role="img" aria-label="${LH.U.esc(label)}" xmlns="http://www.w3.org/2000/svg"${style ? ` style="${style}"` : ''}>${inner}</svg>`;
  }

  static _pt(cx, cy, r, deg) {
    const a = (deg * Math.PI) / 180;
    return [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
  }

  /* ---------- Klok (zoals in Kadet: kleine wijzer rood, grote wijzer blauw) ---------- */
  static clock(h, m, opts = {}) {
    const cx = 100, cy = 100, R = 76;
    const f = (n) => n.toFixed(1);
    let s = `<circle cx="100" cy="100" r="97" class="clk-rim"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" class="clk-face"/>`;
    for (let i = 0; i < 60; i++) {
      const big = i % 5 === 0;
      const [x1, y1] = Draw._pt(cx, cy, big ? R - 10 : R - 5, i * 6);
      const [x2, y2] = Draw._pt(cx, cy, R, i * 6);
      s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="${big ? 'clk-tick-b' : 'clk-tick'}"/>`;
    }
    for (let n = 1; n <= 12; n++) {
      const [x, y] = Draw._pt(cx, cy, R - 22, n * 30);
      s += `<text x="${f(x)}" y="${f(y)}" class="clk-num">${n}</text>`;
    }
    if (opts.minutes !== false) {
      for (let k = 0; k < 12; k++) {
        const [x, y] = Draw._pt(cx, cy, R + 12, k * 30);
        s += `<text x="${f(x)}" y="${f(y)}" class="clk-min">${LH.U.pad2(k * 5)}</text>`;
      }
    }
    const hand = (deg, len, cls) => {
      const [x, y] = Draw._pt(cx, cy, len, deg);
      return `<line x1="${cx}" y1="${cy}" x2="${f(x)}" y2="${f(y)}" class="${cls}"/>`;
    };
    s += hand(((h % 12) + m / 60) * 30, 42, 'clk-hour');
    s += hand(m * 6, 64, 'clk-minute');
    s += `<circle cx="${cx}" cy="${cy}" r="5" class="clk-pin"/>`;
    return Draw.svg('0 0 200 200', s, 'clock' + (opts.small ? ' clock-sm' : ''), opts.label || 'klok');
  }

  /* ---------- MAB: honderdtallen (blauw), tientallen (groen), eenheden (geel) ---------- */
  static blocks(n) {
    const H = Math.floor(n / 100), T = Math.floor(n / 10) % 10, E = n % 10;
    const S = 48;
    let x = 4, s = '';
    for (let i = 0; i < H; i++) {
      s += `<rect x="${x}" y="4" width="${S}" height="${S}" class="mab-h"/>`;
      for (let g = 1; g < 10; g++) {
        const d = (S / 10) * g;
        s += `<line x1="${x + d}" y1="4" x2="${x + d}" y2="${4 + S}" class="mab-grid"/>`;
        s += `<line x1="${x}" y1="${4 + d}" x2="${x + S}" y2="${4 + d}" class="mab-grid"/>`;
      }
      x += S + 5;
    }
    if (H) x += 5;
    for (let i = 0; i < T; i++) {
      s += `<rect x="${x}" y="4" width="4.8" height="${S}" class="mab-t"/>`;
      for (let g = 1; g < 10; g++) s += `<line x1="${x}" y1="${4 + 4.8 * g}" x2="${x + 4.8}" y2="${4 + 4.8 * g}" class="mab-grid"/>`;
      x += 8;
    }
    if (T) x += 6;
    for (let i = 0; i < E; i++) {
      const col = Math.floor(i / 5), row = i % 5;
      s += `<rect x="${x + col * 8}" y="${4 + row * 8}" width="6" height="6" class="mab-e"/>`;
    }
    if (E) x += E > 5 ? 16 : 8;
    const w = x + 2;
    return Draw.svg(`0 0 ${w} 56`, s, 'mab', 'blokjes', `max-width:${Math.round(w * 1.9)}px`);
  }

  /* ---------- Breuken ---------- */
  static pie(n, k, size = 'md') {
    const cx = 60, cy = 60, r = 52;
    let s = '';
    if (n === 1) s = `<circle cx="${cx}" cy="${cy}" r="${r}" class="${k ? 'frac-on' : 'frac-off'}"/>`;
    for (let i = 0; i < n && n > 1; i++) {
      const a0 = (i / n) * 2 * Math.PI - Math.PI / 2;
      const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
      const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
      const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
      s += `<path d="M${cx} ${cy} L${p0[0].toFixed(2)} ${p0[1].toFixed(2)} A${r} ${r} 0 0 1 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)} Z" class="${i < k ? 'frac-on' : 'frac-off'}"/>`;
    }
    return Draw.svg('0 0 120 120', s, 'frac-pic frac-' + size, `${k} van de ${n} delen gekleurd`);
  }

  static bar(n, k, size = 'md') {
    const W = 200, Hh = 56, w = W / n;
    let s = '';
    for (let i = 0; i < n; i++) {
      s += `<rect x="${(2 + i * w).toFixed(2)}" y="2" width="${w.toFixed(2)}" height="${Hh}" class="${i < k ? 'frac-on' : 'frac-off'}"/>`;
    }
    return Draw.svg(`0 0 ${W + 4} ${Hh + 4}`, s, 'frac-bar frac-' + size, `${k} van de ${n} delen gekleurd`);
  }

  static frac(k, n) {
    return `<span class="frac" aria-label="${k} ${n === 2 ? 'half' : 'op ' + n}"><span class="num">${k}</span><span class="den">${n}</span></span>`;
  }

  /* ---------- Figuren ---------- */
  static _poly(n, r = 60, rot = 0, cx = 80, cy = 72) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const [x, y] = Draw._pt(cx, cy, r, rot + (360 / n) * i);
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    return pts.join(' ');
  }

  static shape(id) {
    const P = (pts) => `<polygon points="${pts}" class="shape-flat"/>`;
    const lib = {
      driehoek: () => P(Draw._poly(3, 64, 0, 80, 80)),
      'driehoek-recht': () => P('30,120 30,30 130,120'),
      vierkant: () => P('35,27 125,27 125,117 35,117'),
      rechthoek: () => P('15,42 145,42 145,102 15,102'),
      ruit: () => P('80,12 130,72 80,132 30,72'),
      trapezium: () => P('45,35 115,35 145,110 15,110'),
      vijfhoek: () => P(Draw._poly(5, 62, 0, 80, 76)),
      zeshoek: () => P(Draw._poly(6, 62, 30)),
      achthoek: () => P(Draw._poly(8, 62, 22.5)),
      cirkel: () => `<circle cx="80" cy="72" r="58" class="shape-flat"/>`,
      maan: () => `<path d="M108 14 A58 58 0 0 0 108 130 A30 58 0 0 1 108 14 Z" class="shape-flat"/>`,
      open: () => `<polyline points="30,120 30,30 130,30 130,120 70,120" class="shape-open"/>`,
      kubus: () => `<polygon points="30,55 90,55 90,115 30,115" class="face-a"/><polygon points="30,55 60,28 120,28 90,55" class="face-b"/><polygon points="90,55 120,28 120,88 90,115" class="face-c"/>`,
      balk: () => `<polygon points="14,62 104,62 104,112 14,112" class="face-a"/><polygon points="14,62 44,38 134,38 104,62" class="face-b"/><polygon points="104,62 134,38 134,88 104,112" class="face-c"/>`,
      cilinder: () => `<path d="M45 32 L45 108 A35 12 0 0 0 115 108 L115 32 Z" class="face-a"/><path d="M45 108 A35 12 0 0 1 115 108" class="hidden-edge"/><ellipse cx="80" cy="32" rx="35" ry="12" class="face-b"/>`,
      piramide: () => `<polygon points="80,16 28,116 100,116" class="face-a"/><polygon points="80,16 100,116 134,94" class="face-c"/><path d="M28 116 L62 94 L134 94 M62 94 L80 16" class="hidden-edge"/>`,
      kegel: () => `<path d="M40 108 L80 16 L120 108 A40 12 0 0 1 40 108 Z" class="face-a"/><path d="M40 108 A40 12 0 0 1 120 108" class="hidden-edge"/>`,
      bol: () => `<circle cx="80" cy="72" r="56" class="face-a"/><path d="M24 72 A56 15 0 0 0 136 72" class="solid-edge"/><path d="M24 72 A56 15 0 0 1 136 72" class="hidden-edge"/><ellipse cx="60" cy="48" rx="12" ry="8" class="shine"/>`
    };
    return Draw.svg('0 0 160 144', lib[id](), 'shape-pic', id);
  }

  /* ---------- Snoepjes en knikkers voor kansberekening ---------- */
  static candies(colors, kind = 'snoep') {
    const cols = Math.min(5, colors.length <= 6 ? 3 : 4);
    const cw = 52, rh = 40;
    const rows = Math.ceil(colors.length / cols);
    const W = cols * cw + 20, H = rows * rh + 24;
    let s = `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="22" class="jar"/>`;
    colors.forEach((c, i) => {
      const x = 10 + (i % cols) * cw + cw / 2;
      const y = 14 + Math.floor(i / cols) * rh + rh / 2;
      if (kind === 'knikker') {
        s += `<circle cx="${x}" cy="${y}" r="14" class="c-${c}"/><circle cx="${x - 5}" cy="${y - 5}" r="4" class="shine"/>`;
      } else {
        s += `<polygon points="${x - 14},${y} ${x - 24},${y - 9} ${x - 24},${y + 9}" class="c-${c}"/>`;
        s += `<polygon points="${x + 14},${y} ${x + 24},${y - 9} ${x + 24},${y + 9}" class="c-${c}"/>`;
        s += `<ellipse cx="${x}" cy="${y}" rx="15" ry="10" class="c-${c}"/><ellipse cx="${x - 5}" cy="${y - 3}" rx="5" ry="2.5" class="shine"/>`;
      }
    });
    return Draw.svg(`0 0 ${W} ${H}`, s, 'candies', kind, `max-width:${W * 1.6}px`);
  }

  /** Een rij voorwerpjes (sterren, vissen...) voor 'deel van een hoeveelheid'. */
  static items(count, icon = '★') {
    let s = '';
    for (let i = 0; i < count; i++) s += `<span class="item">${icon}</span>`;
    return `<div class="items" aria-label="${count} voorwerpen">${s}</div>`;
  }
};
