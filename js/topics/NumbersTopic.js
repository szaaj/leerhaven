/* Getallen tot 1000: honderdtallen (H), tientallen (T) en eenheden (E), het honderdveld. */
LH.NumbersTopic = class NumbersTopic extends LH.Topic {
  constructor() {
    super({
      id: 'getallen', name: 'Getallen tot 1000', short: 'H, T en E en het honderdveld',
      icon: '🔢', tone: 'sea', group: 'Getallenkennis',
      badge: { icon: '🔍', name: 'Getallenspeurder' }
    });
  }

  number(level) {
    const U = LH.U;
    const maxH = level === 1 ? 3 : level === 2 ? 6 : 9;
    return U.rand(1, maxH) * 100 + U.rand(0, 9) * 10 + U.rand(0, 9);
  }

  split(n) { return { H: Math.floor(n / 100), T: Math.floor(n / 10) % 10, E: n % 10 }; }

  makeQuestion(level) {
    const U = LH.U;
    const types = ['blocks', 'split', 'place'];
    if (level >= 2) types.push('next', 'grid');
    if (level >= 3) types.push('biggest', 'grid');
    const type = U.pick(types);
    const n = this.number(level);
    const { H, T, E } = this.split(n);
    const hte = `${H} honderdtallen, ${T} tientallen en ${E} eenheden`;

    if (type === 'blocks') {
      return {
        prompt: 'Kijk goed. Welk getal zie je?',
        visual: `<div class="mab-wrap">${LH.Draw.blocks(n)}<div class="mab-legend"><span class="lg h">H = 100</span><span class="lg t">T = 10</span><span class="lg e">E = 1</span></div></div>`,
        kind: 'number', answer: String(n), answerHtml: String(n),
        explain: `${hte} = ${n}.`
      };
    }

    if (type === 'split') {
      return {
        prompt: 'Welk getal is dit?',
        visual: `<div class="big-sum"><span class="hte h">${H}H</span> <span class="hte t">${T}T</span> <span class="hte e">${E}E</span></div>`,
        speak: `Welk getal is dit? ${H} honderdtallen, ${T} tientallen en ${E} eenheden.`,
        kind: 'number', answer: String(n), answerHtml: String(n),
        explain: `${H}H is ${H * 100}, ${T}T is ${T * 10} en ${E}E is ${E}. Samen ${n}.`
      };
    }

    if (type === 'place') {
      const which = U.pick([
        { k: 'H', word: 'honderdtallen', v: H },
        { k: 'T', word: 'tientallen', v: T },
        { k: 'E', word: 'eenheden', v: E }
      ]);
      return {
        prompt: `Hoeveel <b>${which.word} (${which.k})</b> heeft het getal ${n}?`,
        speak: `Hoeveel ${which.word} heeft het getal ${n}?`,
        visual: `<div class="big-sum">${n}</div>`,
        kind: 'number', answer: String(which.v), answerHtml: String(which.v),
        explain: `${n} heeft ${hte}.`
      };
    }

    if (type === 'next') {
      const m = U.rand(101, 998);
      const after = Math.random() < 0.6;
      const ans = after ? m + 1 : m - 1;
      return {
        prompt: `Welk getal komt net <b>${after ? 'na' : 'voor'}</b> ${m}?`,
        speak: `Welk getal komt net ${after ? 'na' : 'voor'} ${m}?`,
        visual: `<div class="big-sum">${after ? `${m} → ?` : `? → ${m}`}</div>`,
        kind: 'number', answer: String(ans), answerHtml: String(ans),
        explain: after ? `Na ${m} komt ${ans}: je telt er 1 bij.` : `Voor ${m} komt ${ans}: je doet er 1 af.`
      };
    }

    if (type === 'grid') {
      // Honderdveld zoals in Kadet: rij 301 … 310. Kies een getal dat niet aan de rand ligt.
      const base = U.rand(1, 8) * 100 + U.rand(1, 8) * 10 + U.rand(2, 9);
      const dir = U.pick([
        { dx: 1, dy: 0, d: 1, word: 'rechts naast' },
        { dx: -1, dy: 0, d: -1, word: 'links naast' },
        { dx: 0, dy: 1, d: 10, word: 'onder' },
        { dx: 0, dy: -1, d: -10, word: 'boven' }
      ]);
      const ans = base + dir.d;
      let cells = '';
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          let c = '', cls = 'hv';
          if (dx === 0 && dy === 0) { c = base; cls += ' hv-mid'; }
          else if (dx === dir.dx && dy === dir.dy) { c = '?'; cls += ' hv-q'; }
          cells += `<div class="${cls}">${c}</div>`;
        }
      }
      return {
        prompt: `Honderdveld: welk getal staat <b>${dir.word}</b> ${base}?`,
        speak: `Welk getal staat ${dir.word} ${base} in het honderdveld?`,
        visual: `<div class="hv-grid">${cells}</div>`,
        kind: 'number', answer: String(ans), answerHtml: String(ans),
        explain: dir.dy ? `In het honderdveld is één rij ${dir.d > 0 ? 'lager' : 'hoger'} ${dir.d > 0 ? '10 meer' : '10 minder'}: ${ans}.` : `Eén vakje ${dir.d > 0 ? 'verder is 1 meer' : 'terug is 1 minder'}: ${ans}.`
      };
    }

    // biggest: verschillende cijfers door elkaar
    let digits;
    do { digits = [U.rand(1, 9), U.rand(0, 9), U.rand(0, 9)]; } while (new Set(digits).size < 3);
    const perms = [];
    const p = (a, b, c) => { if (a !== 0) perms.push(a * 100 + b * 10 + c); };
    const [a, b, c] = digits;
    p(a, b, c); p(a, c, b); p(b, a, c); p(b, c, a); p(c, a, b); p(c, b, a);
    const chosen = U.shuffle(perms).slice(0, 4);
    const best = Math.max(...chosen);
    return {
      prompt: 'Welk getal is het <b>grootst</b>?',
      speak: 'Welk getal is het grootst?',
      kind: 'choice', layout: 'grid',
      options: chosen.map((v) => ({ html: String(v), value: String(v) })),
      answer: String(best), answerHtml: String(best),
      explain: `Vergelijk eerst de honderdtallen, dan de tientallen. ${best} is het grootst.`
    };
  }
};
