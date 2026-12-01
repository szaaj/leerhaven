/* Meten en metend rekenen: lengte (m, dm, cm), inhoud (l, dl, cl), gewicht (kg, g), vraagstukken. */
LH.MeasureTopic = class MeasureTopic extends LH.Topic {
  constructor() {
    super({
      id: 'meten', name: 'Meten', short: 'm, dm, cm · l, dl, cl · kg, g',
      icon: '📏', tone: 'sea', group: 'Meten en meetkunde',
      badge: { icon: '📏', name: 'Meetmeester' }
    });
    // waarde van elke eenheid in de kleinste eenheid van die soort
    this.kinds = {
      lengte: { m: 100, dm: 10, cm: 1 },
      inhoud: { l: 100, dl: 10, cl: 1 },
      gewicht: { kg: 1000, g: 1 }
    };
    // dingen uit de klas en thuis: [soort, vraag, getal, eenheid, prentje]
    this.things = [
      ['lengte', 'Hoe lang is de tafel?', 2, 'm', '🪑'], ['lengte', 'Hoe lang is een vlieg?', 1, 'cm', '🪰'],
      ['lengte', 'Hoe lang is een vliegtuig?', 60, 'm', '✈️'], ['lengte', 'Hoe lang is een pen?', 15, 'cm', '🖊️'],
      ['lengte', 'Hoe lang is een medicijndoosje?', 1, 'dm', '💊'], ['lengte', 'Hoe hoog is de deur?', 2, 'm', '🚪'],
      ['lengte', 'Hoe lang is je duim?', 5, 'cm', '👍'], ['lengte', 'Hoe lang is de klas?', 9, 'm', '🏫'],
      ['lengte', 'Hoe lang is een lat?', 3, 'dm', '📏'], ['lengte', 'Hoe breed is een schrift?', 2, 'dm', '📓'],
      ['inhoud', 'Hoeveel water gaat in een emmer?', 10, 'l', '🪣'], ['inhoud', 'Hoeveel thee gaat in een theeglas?', 2, 'dl', '🍵'],
      ['inhoud', 'Hoeveel siroop gaat in een lepel?', 1, 'cl', '🥄'], ['inhoud', 'Hoeveel water gaat in een badkuip?', 150, 'l', '🛁'],
      ['inhoud', 'Hoeveel chocomelk zit in een brikje?', 20, 'cl', '🧃'], ['inhoud', 'Hoeveel melk gaat in een kopje?', 2, 'dl', '☕'],
      ['gewicht', 'Hoeveel weegt een pak bloem?', 1, 'kg', '🌾'], ['gewicht', 'Hoeveel weegt een appel?', 150, 'g', '🍎'],
      ['gewicht', 'Hoeveel weegt een zak aardappelen?', 5, 'kg', '🥔'], ['gewicht', 'Hoeveel weegt een brief?', 20, 'g', '✉️'],
      ['gewicht', 'Hoeveel weegt een kind van 8 jaar?', 25, 'kg', '👧'], ['gewicht', 'Hoeveel weegt een potlood?', 5, 'g', '✏️']
    ];
    // maatjes om mee te vergelijken (zoals in de klas: je pink, je hand, een grote stap)
    this.refs = {
      cm: ['🤏', 'zo breed als je pink'], dm: ['✋', 'zo breed als je hand'], m: ['👣', 'één grote stap'],
      cl: ['🥄', 'een lepel'], dl: ['🥛', 'een klein glaasje'], l: ['🧴', 'een grote fles water'],
      g: ['📎', 'een paperclip'], kg: ['🌾', 'een pak bloem']
    };
    const w = (one, many) => (n) => `${n} ${n === 1 ? one : many}`;
    this.refWords = {
      cm: w('pink', 'pinken'), dm: w('hand', 'handen'), m: w('grote stap', 'grote stappen'),
      cl: w('lepel', 'lepels'), dl: w('glaasje', 'glaasjes'), l: w('grote fles', 'grote flessen'),
      g: w('paperclip', 'paperclips'), kg: w('pak bloem', 'pakken bloem')
    };
  }

  /** Een omzetting zoals "5 m = ? dm". Kiest altijd uitkomsten die mooi uitkomen. */
  conversion(level) {
    const U = LH.U;
    const pairs = level === 1
      ? [['lengte', 'm', 'dm'], ['lengte', 'dm', 'cm'], ['inhoud', 'l', 'dl'], ['inhoud', 'dl', 'cl'], ['lengte', 'dm', 'm'], ['inhoud', 'dl', 'l']]
      : [['lengte', 'm', 'dm'], ['lengte', 'dm', 'cm'], ['lengte', 'm', 'cm'], ['lengte', 'cm', 'dm'], ['lengte', 'cm', 'm'], ['lengte', 'dm', 'm'],
        ['inhoud', 'l', 'dl'], ['inhoud', 'dl', 'cl'], ['inhoud', 'l', 'cl'], ['inhoud', 'cl', 'dl'], ['inhoud', 'cl', 'l'], ['inhoud', 'dl', 'l'],
        ['gewicht', 'kg', 'g'], ['gewicht', 'g', 'kg']];
    const [kind, from, to] = U.pick(pairs);
    const f = this.kinds[kind][from], t = this.kinds[kind][to];
    const top = kind === 'gewicht' ? 3 : 9;
    let n;
    if (f >= t) n = U.rand(1, top);
    else n = U.rand(1, top) * (t / f);
    const ans = (n * f) / t;
    return { kind, from, to, n, ans };
  }

  makeQuestion(level) {
    const U = LH.U;
    const types = level === 1 ? ['convert', 'convert', 'unit'] : level === 2 ? ['convert', 'unit', 'special', 'story'] : ['convert', 'mixed', 'special', 'story', 'unit'];
    const type = U.pick(types);

    if (type === 'unit') {
      const pool = level === 1 ? this.things.filter((t) => t[0] === 'lengte') : this.things;
      const [kind, question, n, unit, pic] = U.pick(pool);
      const units = Object.keys(this.kinds[kind]).reverse();
      const refs = units.map((u) => `<div class="ref"><span class="ref-pic" aria-hidden="true">${this.refs[u][0]}</span><b>1 ${u}</b><small>${this.refs[u][1]}</small></div>`).join('');
      const think = units.map((u) => this.refWords[u](n)).join(', ').replace(/, ([^,]*)$/, ' of $1');
      return {
        prompt: `${question} Kies de juiste maat.`,
        speak: `${question} ${n} wat? Is het ${think}?`,
        visual: `<div class="unit-q"><span class="unit-pic" aria-hidden="true">${pic}</span><span class="unit-num">${n} <span class="blank">…</span></span></div>
          <div class="refs">${refs}</div>
          <p class="hint-line">Denk na: is het ${LH.U.esc(think)}?</p>`,
        kind: 'text', tiles: units, tileMode: 'tokens', placeholder: units.join(' / '),
        answer: unit, answerHtml: `${n} ${unit}`,
        explain: `${question.replace('?', '')}: ${n} ${unit}. Dat is ongeveer ${this.refWords[unit](n)}.`
      };
    }

    if (type === 'special') {
      const items = [
        ['1 halve l', 'cl', 50, '1 l = 100 cl. De helft is 50 cl.'],
        ['1 halve l', 'dl', 5, '1 l = 10 dl. De helft is 5 dl.'],
        ['anderhalve m', 'dm', 15, '1 m = 10 dm, een halve m = 5 dm. Samen 15 dm.'],
        ['anderhalve m', 'cm', 150, '1 m = 100 cm, een halve m = 50 cm. Samen 150 cm.'],
        ['1 halve kg', 'g', 500, '1 kg = 1000 g. De helft is 500 g.'],
        ['1 kwart kg', 'g', 250, '1 kg = 1000 g. Een kwart is 1000 : 4 = 250 g.'],
        ['1 halve m', 'cm', 50, '1 m = 100 cm. De helft is 50 cm.'],
        ['anderhalve l', 'dl', 15, '1 l = 10 dl, een halve l = 5 dl. Samen 15 dl.']
      ];
      const [txt, unit, ans, why] = U.pick(items);
      return {
        prompt: 'Zet om.',
        speak: `${txt} is hoeveel ${unit}?`,
        visual: `<div class="big-sum">${txt} = <span class="q">?</span> ${unit}</div>`,
        kind: 'number', unit, answer: String(ans), answerHtml: `${ans} ${unit}`, explain: why
      };
    }

    if (type === 'mixed') {
      const kind = U.pick(['lengte', 'inhoud']);
      const [big, mid, small] = Object.keys(this.kinds[kind]);
      const a = U.rand(1, 9), b = U.rand(1, 9);
      const toSmall = Math.random() < 0.5;
      const ans = toSmall ? a * 100 + b * 10 : a * 10 + b;
      const unit = toSmall ? small : mid;
      return {
        prompt: 'Zet om. Gebruik de tabel in je hoofd.',
        speak: `${a} ${big} en ${b} ${mid} is hoeveel ${unit}?`,
        visual: `<div class="big-sum">${a} ${big} en ${b} ${mid} = <span class="q">?</span> ${unit}</div>
          ${this.table(kind, toSmall ? [a, b, 0] : [a, b])}`,
        kind: 'number', unit, answer: String(ans), answerHtml: `${ans} ${unit}`,
        explain: toSmall
          ? `${a} ${big} = ${a * 100} ${small} en ${b} ${mid} = ${b * 10} ${small}. Samen ${ans} ${small}.`
          : `${a} ${big} = ${a * 10} ${mid}. Plus ${b} ${mid} is ${ans} ${mid}.`
      };
    }

    if (type === 'story') {
      const story = U.pick(['groenten', 'kuip', 'lint', 'kilo']);
      if (story === 'groenten') {
        const a = U.rand(4, 18) * 25, b = U.rand(4, 18) * 25;
        if (a + b >= 1000) return this.makeQuestion(level);
        return {
          prompt: `Papegaai Rico eet graag groenten. De kapitein snijdt <b>${a} g</b> komkommer en <b>${b} g</b> wortelen. Hoeveel gram groenten is dat samen?`,
          speak: `De kapitein snijdt ${a} gram komkommer en ${b} gram wortelen. Hoeveel gram is dat samen?`,
          visual: '<div class="word-pic" aria-hidden="true">🥒 🥕 🦜</div>',
          kind: 'number', unit: 'g', answer: String(a + b), answerHtml: `${a + b} g`,
          explain: `${a} g + ${b} g = ${a + b} g.`
        };
      }
      if (story === 'kilo') {
        const a = U.rand(6, 38) * 25;
        return {
          prompt: `Rico eet <b>${a} g</b> fruit. Hoeveel gram is dat minder dan 1 kilogram?`,
          speak: `Rico eet ${a} gram fruit. Hoeveel gram is dat minder dan 1 kilogram?`,
          visual: '<div class="word-pic" aria-hidden="true">🍌 ⚖️</div>',
          kind: 'number', unit: 'g', answer: String(1000 - a), answerHtml: `${1000 - a} g`,
          explain: `1 kg = 1000 g. 1000 g − ${a} g = ${1000 - a} g.`
        };
      }
      if (story === 'kuip') {
        const cl = U.rand(4, 9) * 10, dl = U.rand(1, cl / 10 - 1);
        return {
          prompt: `Rico gaat in bad. De kapitein vult een kuip met <b>${cl} cl</b> water. Tijdens het wassen belandt <b>${dl} dl</b> water op de grond. Hoeveel cl water zit er nog in de kuip?`,
          speak: `De kuip heeft ${cl} centiliter water. ${dl} deciliter valt op de grond. Hoeveel centiliter blijft er over?`,
          visual: '<div class="word-pic" aria-hidden="true">🛁 🦜</div>',
          kind: 'number', unit: 'cl', answer: String(cl - dl * 10), answerHtml: `${cl - dl * 10} cl`,
          explain: `Zet eerst om: ${dl} dl = ${dl * 10} cl. Dan ${cl} cl − ${dl * 10} cl = ${cl - dl * 10} cl.`
        };
      }
      const m = U.rand(1, 3), cut = U.rand(1, 9) * 10;
      return {
        prompt: `Een lint is <b>${m} m</b> lang. De kadet knipt er <b>${cut} cm</b> af. Hoeveel cm lint blijft er over?`,
        speak: `Een lint is ${m} meter. Je knipt ${cut} centimeter af. Hoeveel centimeter blijft er over?`,
        visual: '<div class="word-pic" aria-hidden="true">🎀 ✂️</div>',
        kind: 'number', unit: 'cm', answer: String(m * 100 - cut), answerHtml: `${m * 100 - cut} cm`,
        explain: `Zet eerst om: ${m} m = ${m * 100} cm. Dan ${m * 100} − ${cut} = ${m * 100 - cut} cm.`
      };
    }

    const c = this.conversion(level);
    const f = this.kinds[c.kind][c.from], t = this.kinds[c.kind][c.to];
    const factor = f > t ? f / t : t / f;
    return {
      prompt: `Zet de ${c.kind === 'lengte' ? 'lengtemaat' : c.kind === 'inhoud' ? 'inhoudsmaat' : 'gewichtsmaat'} om.`,
      speak: `${c.n} ${c.from} is hoeveel ${c.to}?`,
      visual: `<div class="big-sum">${c.n} ${c.from} = <span class="q">?</span> ${c.to}</div>${this.tableFor(c)}`,
      kind: 'number', unit: c.to, answer: String(c.ans), answerHtml: `${c.ans} ${c.to}`,
      explain: f > t
        ? `1 ${c.from} = ${factor} ${c.to}. Dus ${c.n} ${c.from} = ${c.n} × ${factor} = ${c.ans} ${c.to}.`
        : `${factor} ${c.from} = 1 ${c.to}. Dus ${c.n} ${c.from} = ${c.n} : ${factor} = ${c.ans} ${c.to}.`
    };
  }

  /** De omzettingstabel uit het werkboek, leeg, als steuntje. */
  tableFor(c) {
    return this.table(c.kind, null);
  }

  table(kind, digits) {
    const units = Object.keys(this.kinds[kind]);
    const shown = kind === 'gewicht' ? ['kg', '100 g', '10 g', 'g'] : units;
    const cells = shown.map((u, i) => `<td>${digits && digits[i] !== undefined ? digits[i] : ''}</td>`).join('');
    return `<table class="mtable"><tr>${shown.map((u) => `<th>${u}</th>`).join('')}</tr><tr>${cells}</tr></table>`;
  }
};
