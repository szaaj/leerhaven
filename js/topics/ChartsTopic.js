/* Tabellen en grafieken: turflijst, staafdiagram aflezen, meeste/minste, verschil, samen, waar of niet waar. */
LH.ChartsTopic = class ChartsTopic extends LH.Topic {
  constructor() {
    super({
      id: 'diagrammen', name: 'Staafdiagrammen', short: 'Turven en grafieken lezen',
      icon: '📊', tone: 'leaf', group: 'Getallenkennis',
      badge: { icon: '📊', name: 'Grafiekenkenner' }
    });
    const kadet = (verb) => ({
      read: (c) => `Hoeveel kadetten ${verb} ${c}?`,
      most: (m) => `Wat ${verb} de ${m ? 'meeste' : 'minste'} kadetten?`,
      diff: (a, b) => `Hoeveel kadetten meer ${verb} ${a} dan ${b}?`,
      sum: (a, b) => `Hoeveel kadetten ${verb} ${a} of ${b}? Tel ze samen.`,
      claim: (c, m) => `De ${m ? 'meeste' : 'minste'} kadetten ${verb} ${c}.`
    });
    this.scenes = [
      { title: 'Wat eten de kadetten als ontbijt?', y: 'aantal kadetten', unit: 1, max: 10, say: kadet('eten'),
        cats: [['boterham', '🥪'], ['croissant', '🥐'], ['fruit', '🍎'], ['cornflakes', '🥣'], ['wafels', '🧇']] },
      { title: 'Wat drinken de kadetten bij het ontbijt?', y: 'aantal kadetten', unit: 1, max: 10, say: kadet('drinken'),
        cats: [['fruitsap', '🧃'], ['koffie', '☕'], ['melk', '🥛'], ['thee', '🍵'], ['chocomelk', '🍫']] },
      { title: 'Waar is papegaai Rico gezien?', y: 'aantal keer gezien', unit: 2, max: 20,
        say: {
          read: (c) => `Hoeveel keer is Rico gezien bij de ${c}?`,
          most: (m) => `Waar is Rico het ${m ? 'vaakst' : 'minst vaak'} gezien?`,
          diff: (a, b) => `Hoeveel keer meer is Rico gezien bij de ${a} dan bij de ${b}?`,
          sum: (a, b) => `Hoeveel keer is Rico gezien bij de ${a} en bij de ${b} samen?`,
          claim: (c, m) => `Rico is het ${m ? 'vaakst' : 'minst vaak'} gezien bij de ${c}.`
        },
        cats: [['parking', '🅿️'], ['speeltuin', '🛝'], ['haven', '⚓'], ['bushalte', '🚌'], ['vijver', '🦆']] },
      { title: 'Lievelingsgerechten van de kadetten', y: 'aantal stemmen', unit: 10, max: 50,
        say: {
          read: (c) => `Hoeveel stemmen kreeg ${c}?`,
          most: (m) => `Welk gerecht kreeg de ${m ? 'meeste' : 'minste'} stemmen?`,
          diff: (a, b) => `Hoeveel stemmen meer kreeg ${a} dan ${b}?`,
          sum: (a, b) => `Hoeveel stemmen kregen ${a} en ${b} samen?`,
          claim: (c, m) => `${c} kreeg de ${m ? 'meeste' : 'minste'} stemmen.`
        },
        cats: [['pannenkoek', '🥞'], ['spaghetti', '🍝'], ['pizza', '🍕'], ['frietjes', '🍟'], ['hamburger', '🍔']] },
      { title: 'Telefoontjes op het schip', y: 'aantal telefoontjes', unit: 100, max: 500, days: true,
        say: {
          read: (c) => `Hoeveel telefoontjes komen er op ${c} binnen?`,
          most: (m) => `Op welke dag komen de ${m ? 'meeste' : 'minste'} telefoontjes binnen?`,
          diff: (a, b) => `Hoeveel telefoontjes meer op ${a} dan op ${b}?`,
          sum: (a, b) => `Hoeveel telefoontjes op ${a} en ${b} samen?`,
          claim: (c, m) => `Op ${c} komen de ${m ? 'meeste' : 'minste'} telefoontjes binnen.`
        },
        cats: [['ma'], ['di'], ['wo'], ['do'], ['vr'], ['za'], ['zo']] }
    ];
    this.dayNames = { ma: 'maandag', di: 'dinsdag', wo: 'woensdag', do: 'donderdag', vr: 'vrijdag', za: 'zaterdag', zo: 'zondag' };
  }

  /** Waarden met één duidelijke grootste en kleinste. */
  data(scene, level) {
    const U = LH.U;
    const maxSteps = scene.max / scene.unit;
    for (;;) {
      const vals = scene.cats.map(() => U.rand(1, maxSteps) * scene.unit);
      const big = Math.max(...vals), small = Math.min(...vals);
      if (vals.filter((v) => v === big).length === 1 && vals.filter((v) => v === small).length === 1) {
        return scene.cats.map(([name, icon], i) => ({ name, icon, value: vals[i] }));
      }
    }
  }

  label(scene, c) { return scene.days ? this.dayNames[c.name] : c.name; }

  makeQuestion(level) {
    const U = LH.U;
    const scenes = level === 1 ? this.scenes.slice(0, 3) : level === 2 ? this.scenes.slice(0, 4) : this.scenes;
    const scene = U.pick(scenes);
    const types = level === 1 ? ['tally', 'read', 'most'] : level === 2 ? ['read', 'most', 'diff', 'sum', 'tally'] : ['read', 'diff', 'sum', 'truth', 'most'];
    let type = U.pick(types);
    if (type === 'tally' && scene.unit > 2) type = 'read';
    const cats = this.data(scene, level);
    const chart = `<p class="chart-title">${LH.U.esc(scene.title)}</p>${LH.ChartDraw.bars(cats, scene.unit, scene.y)}`;
    const name = (c) => this.label(scene, c);

    if (type === 'tally') {
      const c = U.pick(cats);
      return {
        prompt: `Tel de turfstreepjes bij <b>${name(c)}</b>. Hoe hoog wordt de staaf?`,
        speak: `Tel de turfstreepjes bij ${name(c)}. Hoe hoog wordt de staaf?`,
        visual: `<div class="tally-wrap"><span class="tally-name">${c.icon || ''} ${LH.U.esc(name(c))}</span>${LH.ChartDraw.tally(c.value)}</div>`,
        kind: 'number', answer: String(c.value), answerHtml: String(c.value),
        explain: `Elk bundeltje met een schuine streep is 5. Tel de bundeltjes per 5 en dan de losse streepjes: ${c.value}.`
      };
    }

    if (type === 'read') {
      const c = U.pick(cats);
      return {
        prompt: scene.say.read(name(c)),
        visual: chart,
        kind: 'number', answer: String(c.value), answerHtml: String(c.value),
        explain: `Volg de bovenkant van de staaf bij ${name(c)} naar links. Elke lijn is ${scene.unit}. Je leest ${c.value} af.`
      };
    }

    if (type === 'most') {
      const most = Math.random() < 0.6;
      const target = most ? Math.max(...cats.map((c) => c.value)) : Math.min(...cats.map((c) => c.value));
      const right = cats.find((c) => c.value === target);
      const opts = U.shuffle(cats).slice(0, 4);
      if (!opts.includes(right)) opts[0] = right;
      return {
        prompt: scene.say.most(most),
        visual: chart,
        kind: 'choice', layout: 'grid',
        options: U.shuffle(opts).map((c) => ({ html: `${c.icon ? c.icon + ' ' : ''}${LH.U.esc(name(c))}`, value: c.name })),
        answer: right.name, answerHtml: LH.U.esc(name(right)),
        explain: `De ${most ? 'hoogste' : 'laagste'} staaf hoort bij ${name(right)}: ${right.value}.`
      };
    }

    const [a, b] = U.shuffle(cats).slice(0, 2).sort((x, y) => y.value - x.value);

    if (type === 'diff' && a.value !== b.value) {
      return {
        prompt: scene.say.diff(name(a), name(b)),
        visual: chart,
        kind: 'number', answer: String(a.value - b.value), answerHtml: String(a.value - b.value),
        explain: `${name(a)}: ${a.value}. ${name(b)}: ${b.value}. Het verschil: ${a.value} − ${b.value} = ${a.value - b.value}.`
      };
    }

    if (type === 'truth') {
      const st = U.pick(['most', 'least', 'diff']);
      const top = cats.reduce((m, c) => (c.value > m.value ? c : m));
      const low = cats.reduce((m, c) => (c.value < m.value ? c : m));
      let text, truth, why;
      if (st === 'most') {
        const c = Math.random() < 0.5 ? top : U.pick(cats);
        truth = c === top;
        text = scene.say.claim(name(c), true);
        why = `De hoogste staaf is ${name(top)} (${top.value}).`;
      } else if (st === 'least') {
        const c = Math.random() < 0.5 ? low : U.pick(cats);
        truth = c === low;
        text = scene.say.claim(name(c), false);
        why = `De laagste staaf is ${name(low)} (${low.value}).`;
      } else {
        const real = a.value - b.value;
        const said = Math.random() < 0.5 ? real : real + U.pick([-1, 1]) * scene.unit;
        truth = said === real;
        text = `Het verschil tussen ${name(a)} en ${name(b)} is ${said}.`;
        why = `${a.value} − ${b.value} = ${real}.`;
      }
      text = text.charAt(0).toUpperCase() + text.slice(1);
      return {
        prompt: 'Waar of niet waar?',
        speak: `Waar of niet waar? ${text}`,
        visual: `${chart}<p class="statement">${LH.U.esc(text)}</p>`,
        kind: 'choice', layout: 'row',
        options: this.textOptions(['waar', 'niet waar']),
        answer: truth ? 'waar' : 'niet waar', answerHtml: truth ? 'waar' : 'niet waar',
        explain: why
      };
    }

    return {
      prompt: scene.say.sum(name(a), name(b)),
      visual: chart,
      kind: 'number', answer: String(a.value + b.value), answerHtml: String(a.value + b.value),
      explain: `${name(a)}: ${a.value}. ${name(b)}: ${b.value}. Samen: ${a.value} + ${b.value} = ${a.value + b.value}.`
    };
  }
};
