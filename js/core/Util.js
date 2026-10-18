/* Kleine hulpfuncties die overal gebruikt worden. */
window.LH = window.LH || {};

LH.U = {
  rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  pad2(n) { return String(n).padStart(2, '0'); },

  /** Maakt een lijst unieke antwoordopties: het juiste + foute varianten. */
  options(correct, makeWrong, n = 4, key = (v) => String(v)) {
    const seen = new Set([key(correct)]);
    const out = [correct];
    let tries = 0;
    while (out.length < n && tries < 300) {
      tries++;
      const w = makeWrong();
      if (w === null || w === undefined) continue;
      const k = key(w);
      if (!seen.has(k)) { seen.add(k); out.push(w); }
    }
    return LH.U.shuffle(out);
  },

  todayKey(d = new Date()) {
    return d.getFullYear() + '-' + LH.U.pad2(d.getMonth() + 1) + '-' + LH.U.pad2(d.getDate());
  },
  daysBetween(a, b) {
    const pa = new Date(a + 'T12:00:00');
    const pb = new Date(b + 'T12:00:00');
    return Math.round((pb - pa) / 86400000);
  },
  esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },
  /** Tekst zonder HTML, handig om voor te lezen. */
  plain(html) { return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); },
  el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  },
  reducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
};
