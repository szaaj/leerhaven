/* Optellen en aftrekken tot 1000 zonder brug (H, T en E). */
LH.SumsTopic = class SumsTopic extends LH.Topic {
  constructor() {
    super({
      id: 'rekenen', name: 'Rekenen zonder brug', short: 'Plus en min tot 1000: H, T en E',
      icon: '➕', tone: 'coral', group: 'Bewerkingen',
      badge: { icon: '🧮', name: 'Rekenkampioen' }
    });
  }

  /** Maakt twee getallen zonder brug. places: hoeveel plaatsen (1 = enkel H, 2 = H+T, 3 = H+T+E). */
  pair(places, op) {
    const U = LH.U;
    const a = [], b = [];
    for (let i = 0; i < 3; i++) {
      if (i >= places) { a.push(0); b.push(0); continue; }
      if (op === '+') {
        const x = U.rand(i === 0 ? 1 : 0, i === 0 ? 8 : 9);
        const y = U.rand(i === 0 ? 1 : 0, 9 - x);
        a.push(x); b.push(y);
      } else {
        const x = U.rand(i === 0 ? 2 : 0, 9);
        const y = U.rand(i === 0 ? 1 : 0, i === 0 ? x - 1 : x);
        a.push(x); b.push(y);
      }
    }
    const v = (d) => d[0] * 100 + d[1] * 10 + d[2];
    return { a: v(a), b: v(b), da: a, db: b };
  }

  makeQuestion(level) {
    const U = LH.U;
    const op = U.pick(['+', '-']);
    const places = level;
    const { a, b, da, db } = this.pair(places, op);
    const res = op === '+' ? a + b : a - b;
    const sign = op === '+' ? '+' : '−';
    const names = ['honderdtallen', 'tientallen', 'eenheden'];
    const unit = [100, 10, 1];
    const steps = [];
    for (let i = 0; i < places; i++) {
      const x = da[i] * unit[i], y = db[i] * unit[i];
      steps.push(`${names[i]}: ${x} ${sign} ${y} = ${op === '+' ? x + y : x - y}`);
    }
    const explain = `Reken per plaats. ${steps.join('; ')}. Samen ${res}.`;

    if (level >= 2 && Math.random() < 0.25) {
      return {
        prompt: 'Welk teken hoort op de plaats van het vraagteken?',
        visual: `<div class="big-sum">${a} <span class="q">?</span> ${b} = ${res}</div>`,
        kind: 'choice', layout: 'row',
        options: [{ html: '+', value: '+' }, { html: '−', value: '-' }],
        answer: op, answerHtml: sign,
        explain: op === '+' ? `${res} is meer dan ${a}, dus tel je erbij: +.` : `${res} is minder dan ${a}, dus doe je eraf: −.`
      };
    }

    return {
      prompt: op === '+' ? 'Zoek de som.' : 'Zoek het verschil.',
      speak: `${a} ${op === '+' ? 'plus' : 'min'} ${b} is?`,
      visual: `<div class="big-sum">${a} ${sign} ${b} = <span class="q">?</span></div>`,
      kind: 'number', answer: String(res), answerHtml: String(res),
      explain
    };
  }
};
