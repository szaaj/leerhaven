/*
 * Cijferen tot 1000 (Kadet les 14-15): optellen zonder onthouden, aftrekken zonder lenen.
 * Altijd beginnen aan de rode kantlijn: eerst E, dan T, dan H.
 */
LH.ColumnTopic = class ColumnTopic extends LH.Topic {
  constructor() {
    super({
      id: 'cijferen', name: 'Cijferen', short: 'Onder elkaar: E, T en H',
      icon: '🧾', tone: 'sea', group: 'Bewerkingen',
      badge: { icon: '🧾', name: 'Cijferkoningin' }
    });
  }

  pair(op) {
    const U = LH.U;
    const a = [], b = [];
    for (let i = 0; i < 3; i++) {
      if (op === '+') {
        const x = U.rand(i === 0 ? 1 : 0, i === 0 ? 7 : 8);
        const y = U.rand(i === 0 ? 1 : 0, (i === 0 ? 8 : 9) - x);
        a.push(x); b.push(y);
      } else {
        const x = U.rand(i === 0 ? 2 : 1, 9);
        const y = U.rand(i === 0 ? 1 : 0, i === 0 ? x - 1 : x);
        a.push(x); b.push(y);
      }
    }
    const v = (d) => d[0] * 100 + d[1] * 10 + d[2];
    return { a: v(a), b: v(b), da: a, db: b };
  }

  makeQuestion(level) {
    const U = LH.U;
    const op = level === 1 ? '+' : U.pick(['+', '-']);
    const sign = op === '+' ? '+' : '−';
    const { a, b, da, db } = this.pair(op);
    const res = op === '+' ? a + b : a - b;
    const col = (i) => (op === '+' ? da[i] + db[i] : da[i] - db[i]);

    if (level === 3 && Math.random() < 0.3) {
      // eerst schatten: afronden op het dichtstbijzijnde honderdtal
      const r = (n) => Math.round(n / 100) * 100;
      const est = op === '+' ? r(a) + r(b) : r(a) - r(b);
      if (est > 0) return {
        prompt: `Maak een schatting. Rond af op het honderdtal: <b>${a} ${sign} ${b}</b>`,
        speak: `Maak een schatting van ${a} ${op === '+' ? 'plus' : 'min'} ${b}. Rond af op het honderdtal.`,
        visual: `<div class="step-lines">
            <div class="step-line"><span>${a} ≈</span>${U.slot(0)}</div>
            <div class="step-line"><span>${b} ≈</span>${U.slot(1)}</div>
            <div class="step-line"><span class="echo" data-echo="0">…</span><span>${sign}</span><span class="echo" data-echo="1">…</span><span>=</span>${U.slot(2)}</div>
          </div>`,
        kind: 'steps',
        steps: [
          { answer: String(r(a)), hint: `Welk honderdtal ligt het dichtst bij ${a}?` },
          { answer: String(r(b)), hint: `Welk honderdtal ligt het dichtst bij ${b}?` },
          { answer: String(est), hint: `Reken nu ${r(a)} ${sign} ${r(b)}` }
        ],
        answerHtml: `ongeveer ${est}`,
        explain: `${a} wordt ${r(a)} en ${b} wordt ${r(b)}. Je schatting: ${r(a)} ${sign} ${r(b)} = ${est}. Het echte antwoord is ${res}.`
      };
    }

    const word = op === '+' ? 'Tel' : 'Trek';
    return {
      prompt: `Los cijferend op. Begin bij de <b>eenheden</b>.`,
      speak: `Los cijferend op: ${a} ${op === '+' ? 'plus' : 'min'} ${b}. Begin bij de eenheden.`,
      visual: LH.TableDraw.dhte(a, b, op),
      kind: 'steps',
      steps: [
        { answer: String(col(2)), hint: `E: ${da[2]} ${sign} ${db[2]} = ?` },
        { answer: String(col(1)), hint: `T: ${da[1]} ${sign} ${db[1]} = ?` },
        { answer: String(col(0)), hint: `H: ${da[0]} ${sign} ${db[0]} = ?` }
      ],
      answerHtml: String(res),
      explain: `${word} per kolom ${op === '+' ? 'op' : 'af'}: E ${da[2]} ${sign} ${db[2]} = ${col(2)}, T ${da[1]} ${sign} ${db[1]} = ${col(1)}, H ${da[0]} ${sign} ${db[0]} = ${col(0)}. ${op === '+' ? 'De som' : 'Het verschil'} is ${res}.`
    };
  }
};
