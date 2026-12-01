/* Vlakke figuren en ruimtefiguren, veelhoeken, hoeken tellen. */
LH.ShapesTopic = class ShapesTopic extends LH.Topic {
  constructor() {
    super({
      id: 'vormen', name: 'Vormen', short: 'Vlakke figuren en ruimtefiguren',
      icon: '🔷', tone: 'leaf', group: 'Meten en meetkunde',
      badge: { icon: '🔷', name: 'Vormenvinder' }
    });
    // flat: vlakke figuur; poly: veelhoek; corners: aantal hoeken; name: naam die we vragen
    this.shapes = [
      { id: 'driehoek', flat: true, poly: true, corners: 3, name: 'driehoek' },
      { id: 'driehoek-recht', flat: true, poly: true, corners: 3, name: 'driehoek' },
      { id: 'vierkant', flat: true, poly: true, corners: 4, name: 'vierhoek' },
      { id: 'rechthoek', flat: true, poly: true, corners: 4, name: 'vierhoek' },
      { id: 'ruit', flat: true, poly: true, corners: 4, name: 'vierhoek' },
      { id: 'trapezium', flat: true, poly: true, corners: 4, name: 'vierhoek' },
      { id: 'vijfhoek', flat: true, poly: true, corners: 5, name: 'vijfhoek' },
      { id: 'zeshoek', flat: true, poly: true, corners: 6, name: 'zeshoek' },
      { id: 'achthoek', flat: true, poly: true, corners: 8, name: 'achthoek' },
      { id: 'cirkel', flat: true, poly: false, corners: 0, name: 'cirkel' },
      { id: 'maan', flat: true, poly: false, corners: 2, name: null },
      { id: 'open', flat: true, poly: false, corners: null, name: null, open: true },
      { id: 'kubus', flat: false, name: 'kubus' },
      { id: 'balk', flat: false, name: 'balk' },
      { id: 'cilinder', flat: false, name: 'cilinder' },
      { id: 'piramide', flat: false, name: 'piramide' },
      { id: 'kegel', flat: false, name: 'kegel' },
      { id: 'bol', flat: false, name: 'bol' }
    ];
  }

  makeQuestion(level) {
    const U = LH.U;
    const types = ['flat', 'name'];
    if (level >= 2) types.push('poly', 'poly', 'typename');
    if (level >= 3) types.push('corners', 'corners');
    const type = U.pick(types);
    const pic = (s) => `<div class="shape-wrap">${LH.Draw.shape(s.id)}</div>`;

    if (type === 'flat') {
      const s = U.pick(this.shapes.filter((x) => !x.open));
      const right = s.flat ? 'vlakke figuur' : 'ruimtefiguur';
      return {
        prompt: 'Is dit een vlakke figuur of een ruimtefiguur?',
        visual: pic(s),
        kind: 'choice', layout: 'row',
        options: this.textOptions(['vlakke figuur', 'ruimtefiguur']),
        answer: right, answerHtml: right,
        explain: s.flat ? 'Een vlakke figuur is plat, zoals een tekening op papier.' : 'Een ruimtefiguur kun je vastnemen: hij is niet plat, zoals een doos of een bal.'
      };
    }

    if (type === 'poly') {
      const s = U.pick(this.shapes.filter((x) => x.flat));
      const right = s.poly ? 'ja' : 'nee';
      let why = 'Een veelhoek is gesloten en heeft alleen rechte zijden.';
      if (s.open) why += ' Deze figuur is niet gesloten.';
      else if (!s.poly) why += ' Deze figuur heeft een gebogen lijn.';
      else why += ` Deze figuur heeft ${s.corners} rechte zijden.`;
      return {
        prompt: 'Is dit een <b>veelhoek</b>?',
        speak: 'Is dit een veelhoek?',
        visual: pic(s),
        kind: 'choice', layout: 'row',
        options: [{ html: 'ja', value: 'ja' }, { html: 'nee', value: 'nee' }],
        answer: right, answerHtml: right, explain: why
      };
    }

    if (type === 'corners') {
      const s = U.pick(this.shapes.filter((x) => x.poly));
      const opts = U.options(s.corners, () => U.rand(3, 8), 4);
      return {
        prompt: 'Hoeveel hoeken heeft deze veelhoek?',
        visual: pic(s),
        kind: 'choice', layout: 'grid',
        options: opts.map((v) => ({ html: String(v), value: String(v) })),
        answer: String(s.corners), answerHtml: String(s.corners),
        explain: `Tel de hoekpunten één voor één: ${s.corners}. Een veelhoek heeft evenveel hoeken als zijden.`
      };
    }

    if (type === 'typename') {
      const s = U.pick(this.shapes.filter((x) => x.name));
      const letters = U.shuffle(s.name.split(''));
      return {
        prompt: 'Hoe heet deze figuur? Schrijf het woord.',
        visual: `${pic(s)}<div class="letter-count" aria-label="${s.name.length} letters">${s.name.split('').map(() => '<i></i>').join('')}</div>`,
        kind: 'text', tiles: letters, answer: s.name, answerHtml: s.name,
        explain: s.flat ? `Dit is een ${s.name}.` : `Dit is een ${s.name}: een ruimtefiguur.`
      };
    }

    // name
    const s = U.pick(this.shapes.filter((x) => x.name));
    const family = [...new Set(this.shapes.filter((x) => x.name && x.flat === s.flat).map((x) => x.name))];
    const opts = U.options(s.name, () => U.pick(family), level === 1 ? 3 : 4);
    return {
      prompt: 'Hoe heet deze figuur?',
      visual: pic(s),
      kind: 'choice', layout: 'grid',
      options: this.textOptions(opts),
      answer: s.name, answerHtml: s.name,
      explain: s.flat
        ? (s.poly ? `Deze figuur heeft ${s.corners} hoeken, dus het is een ${s.name}.` : 'Een cirkel is helemaal rond en heeft geen hoeken.')
        : `Dit is een ${s.name}. Je kunt hem vastnemen: het is een ruimtefiguur.`
    };
  }
};
