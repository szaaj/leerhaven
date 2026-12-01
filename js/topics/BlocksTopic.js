/* Ruimtelijke oriëntatie: blokkenbouwsels, grondplan/hoogteplan en aanzichten (Kadet les 19). */
LH.BlocksTopic = class BlocksTopic extends LH.Topic {
  constructor() {
    super({
      id: 'blokken', name: 'Blokkenbouwsels', short: 'Hoogteplan en aanzichten',
      icon: '🧊', tone: 'lilac', group: 'Meten en meetkunde',
      badge: { icon: '🏰', name: 'Bouwmeester' }
    });
  }

  plan(level) {
    const U = LH.U;
    const [R, C] = level === 1 ? U.pick([[1, 3], [2, 2]]) : level === 2 ? U.pick([[2, 2], [2, 3]]) : U.pick([[2, 3], [3, 3]]);
    const maxH = level === 1 ? 3 : 4;
    for (;;) {
      // per kolom: vooraan het laagst, naar achter even hoog of hoger, zodat je elke toren ziet
      const p = Array.from({ length: R }, () => Array(C).fill(0));
      for (let c = 0; c < C; c++) {
        let h = U.rand(1, level === 1 ? 2 : 3);
        for (let r = R - 1; r >= 0; r--) {
          p[r][c] = h;
          h = U.rand(h, maxH);
        }
      }
      if (new Set(p.flat()).size > 1) return p;
    }
  }

  /** Een plan dat bijna hetzelfde is (voor de foute keuzes). */
  variant(p) {
    const U = LH.U;
    const q = p.map((row) => row.slice());
    const R = q.length, C = q[0].length;
    const how = U.rand(0, 2);
    if (how === 0) {
      const r = U.rand(0, R - 1), c = U.rand(0, C - 1);
      q[r][c] = Math.max(1, q[r][c] + U.pick([-1, 1]));
    } else if (how === 1 && C > 1) {
      q.forEach((row) => row.reverse());
    } else {
      const r1 = U.rand(0, R - 1), c1 = U.rand(0, C - 1), r2 = U.rand(0, R - 1), c2 = U.rand(0, C - 1);
      [q[r1][c1], q[r2][c2]] = [q[r2][c2], q[r1][c1]];
    }
    return q;
  }

  makeQuestion(level) {
    const U = LH.U;
    const B = LH.BlockDraw;
    const tone = U.pick(['green', 'pink', 'yellow', 'blue']);
    const p = this.plan(level);
    const pic = `<div class="blocks-wrap">${B.building(p, tone)}</div>`;
    const total = p.flat().reduce((s, v) => s + v, 0);
    const types = level === 1 ? ['count', 'fill', 'fill'] : level === 2 ? ['fill', 'pick', 'count', 'view'] : ['pick', 'view', 'fill', 'count'];
    const type = U.pick(types);

    if (type === 'count') {
      return {
        prompt: 'Hoeveel blokken zijn er in totaal?',
        visual: pic,
        kind: 'number', answer: String(total), answerHtml: String(total),
        explain: `Tel per toren: ${p.flat().join(' + ')} = ${total}. Vergeet de blokken niet die je niet ziet: elke toren staat op de grond.`
      };
    }

    if (type === 'fill') {
      const steps = p.flat().map((v) => ({ answer: String(v), hint: 'Tel hoe hoog de toren op dit vakje is.' }));
      return {
        prompt: 'Noteer het aantal blokken op het <b>hoogteplan</b>.',
        speak: 'Noteer het aantal blokken op het hoogteplan. Begin linksboven, dat is achteraan.',
        visual: `<div class="blocks-pair">${pic}${B.plan(p, 0)}</div>`,
        kind: 'steps', steps,
        answerHtml: B.plan(p),
        explain: 'Op het hoogteplan kijk je van boven. De onderste rij is de voorkant. In elk vakje schrijf je hoeveel blokken op elkaar staan.'
      };
    }

    if (type === 'pick') {
      const key = B.key(p);
      const opts = U.options(p, () => this.variant(p), 3, B.key);
      return {
        prompt: 'Welk hoogteplan hoort bij dit bouwsel?',
        visual: pic,
        kind: 'choice', layout: level === 3 ? 'grid' : 'row',
        options: opts.map((o) => ({ html: B.plan(o), value: B.key(o) })),
        answer: key, answerHtml: B.plan(p),
        explain: 'Kijk vakje per vakje. De onderste rij van het plan is de voorkant van het bouwsel.'
      };
    }

    // welk aanzicht?
    const v = B.views(p);
    const shapes = {
      vooraanzicht: B.key([v.front]),
      zijaanzicht: B.key([v.side]),
      bovenaanzicht: B.key(v.top)
    };
    if (new Set(Object.values(shapes)).size < 3) return this.makeQuestion(level);
    const which = U.pick(['vooraanzicht', 'zijaanzicht', 'bovenaanzicht']);
    const sil = which === 'vooraanzicht' ? B.silhouette(v.front, 'front') : which === 'zijaanzicht' ? B.silhouette(v.side, 'side') : B.silhouette(v.top, 'top');
    return {
      prompt: 'Kijk naar het bouwsel. Welk zicht is dit?',
      visual: `<div class="blocks-pair">${pic}<div class="view-box">${sil}</div></div>`,
      kind: 'choice', layout: 'row',
      options: this.textOptions(['vooraanzicht', 'zijaanzicht', 'bovenaanzicht']),
      answer: which, answerHtml: which,
      explain: {
        vooraanzicht: 'Bij het vooraanzicht kijk je recht naar de voorkant: je ziet hoe hoog elke kolom is, van links naar rechts.',
        zijaanzicht: 'Bij het zijaanzicht kijk je van opzij (rechts). Je ziet de rijen van voor naar achter.',
        bovenaanzicht: 'Bij het bovenaanzicht kijk je van boven: je ziet alleen de vakjes van het grondplan.'
      }[which]
    };
  }
};
