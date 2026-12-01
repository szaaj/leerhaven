/* Breuken: stambreuken (1/2 … 1/10), welk deel is gekleurd, deel van een hoeveelheid. */
LH.FractionsTopic = class FractionsTopic extends LH.Topic {
  constructor() {
    super({
      id: 'breuken', name: 'Breuken', short: '1/2, 1/3, 1/4 … en hun veelvouden',
      icon: '🍕', tone: 'lilac', group: 'Getallenkennis',
      badge: { icon: '🍕', name: 'Pizzabakker' }
    });
  }

  dens(level) { return level === 1 ? [2, 3, 4, 5, 6, 8, 10] : [2, 3, 4, 5, 6, 7, 8, 9, 10]; }

  frac(level) {
    const U = LH.U;
    const n = U.pick(this.dens(level));
    const k = level === 1 ? 1 : U.rand(1, n - 1);
    return { k, n };
  }

  pic(k, n) { return Math.random() < 0.5 || n > 8 ? LH.Draw.bar(n, k) : LH.Draw.pie(n, k); }

  wrongFrac(f, level) {
    const U = LH.U;
    const ds = this.dens(level);
    return U.pick([
      () => (f.n - f.k >= 1 ? { k: f.n - f.k, n: f.n } : null),
      () => ({ k: f.k, n: U.pick(ds) }),
      () => { const n = U.pick(ds); return { k: level === 1 ? 1 : U.rand(1, n - 1), n }; },
      () => (f.k < f.n ? { k: f.n, n: f.k + 1 } : null)
    ])();
  }

  makeQuestion(level) {
    const U = LH.U;
    const D = LH.Draw;
    const types = ['colored', 'which', 'write'];
    if (level >= 2) types.push('of', 'write');
    const type = U.pick(types);
    const key = (f) => `${f.k}/${f.n}`;
    const valid = (f) => f && f.k >= 1 && f.k < f.n && f.n >= 2 && f.n <= 10;

    if (type === 'of') {
      const n = U.pick([2, 3, 4, 5, 6]);
      const total = n * U.rand(2, level === 2 ? 3 : 4);
      const k = level === 2 ? 1 : U.rand(1, n - 1);
      const part = total / n;
      const ans = part * k;
      const icon = U.pick(['★', '🐟', '⚓', '🍓']);
      return {
        prompt: `Hoeveel is ${D.frac(k, n)} van ${total}?`,
        speak: `Hoeveel is ${k === 1 && n === 2 ? 'de helft' : k + ' op ' + n} van ${total}?`,
        visual: D.items(total, icon),
        kind: 'number', answer: String(ans), answerHtml: String(ans),
        explain: `Verdeel ${total} in ${n} gelijke delen: elk deel is ${part}.${k > 1 ? ` ${k} delen is ${k} × ${part} = ${ans}.` : ''}`
      };
    }

    const f = this.frac(level);

    if (type === 'write') {
      return {
        prompt: 'Welk deel is gekleurd? Vul de breuk in.',
        visual: `<div class="frac-wrap">${this.pic(f.k, f.n)}</div>
          <div class="frac-fill"><span class="frac-fill-num">${LH.U.slot(1)}</span><span class="frac-fill-line"></span><span class="frac-fill-den">${LH.U.slot(0)}</span></div>`,
        kind: 'steps',
        steps: [
          { answer: String(f.n), hint: 'Tel eerst alle delen. Dat komt onder de streep.' },
          { answer: String(f.k), hint: 'Tel nu de gekleurde delen. Dat komt boven de streep.' }
        ],
        answerHtml: D.frac(f.k, f.n),
        explain: `Alle delen: ${f.n} (onder de streep). Gekleurd: ${f.k} (boven de streep). Dus ${f.k}/${f.n}.`
      };
    }
    const opts = U.options(f, () => { const w = this.wrongFrac(f, level); return valid(w) ? w : null; }, 4, key);

    if (type === 'which') {
      return {
        prompt: `Welke tekening toont ${D.frac(f.k, f.n)}?`,
        speak: `Welke tekening toont ${f.k} op ${f.n}?`,
        kind: 'choice', layout: 'pics',
        options: opts.map((o) => ({ html: this.pic(o.k, o.n), value: key(o) })),
        answer: key(f), answerHtml: D.frac(f.k, f.n),
        explain: `Bij ${f.k}/${f.n} is het geheel in ${f.n} gelijke delen verdeeld en zijn er ${f.k} gekleurd.`
      };
    }

    return {
      prompt: 'Welk deel is gekleurd?',
      visual: `<div class="frac-wrap">${this.pic(f.k, f.n)}</div>`,
      kind: 'choice', layout: 'grid',
      options: opts.map((o) => ({ html: D.frac(o.k, o.n), value: key(o) })),
      answer: key(f), answerHtml: D.frac(f.k, f.n),
      explain: `Tel alle delen: ${f.n}. Dat komt onder de breukstreep. Tel de gekleurde delen: ${f.k}. Dat komt boven. Dus ${f.k}/${f.n}.`
    };
  }
};
