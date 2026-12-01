/* Getalbegrip tot 1000: getallenreeksen, sprongen met pluimen, splitsen en vergelijken (< > =). */
LH.SeriesTopic = class SeriesTopic extends LH.Topic {
  constructor() {
    super({
      id: 'reeksen', name: 'Sprongen en reeksen', short: 'Reeksen, pluimen, splitsen, < en >',
      icon: '🪶', tone: 'lilac', group: 'Getallenkennis',
      badge: { icon: '🦜', name: 'Papegaai Rico' }
    });
    this.feathers = [
      { color: 'green', jump: 10 },
      { color: 'pink', jump: 100 },
      { color: 'orange', jump: 5 },
      { color: 'blue', jump: 50 }
    ];
  }

  makeQuestion(level) {
    const U = LH.U;
    const types = level === 1 ? ['series', 'split', 'compare'] : ['series', 'feathers', 'split', 'compare', 'feathers'];
    const type = U.pick(types);

    if (type === 'series') {
      const steps = level === 1 ? [10, 5] : level === 2 ? [10, 5, 20, 50] : [5, 10, 20, 25, 50, 100];
      const step = U.pick(steps) * (Math.random() < (level === 1 ? 0.25 : 0.4) ? -1 : 1);
      const len = 7;
      let start;
      if (step > 0) start = U.rand(1, Math.floor((1000 - step * (len - 1)) / Math.abs(step))) * Math.abs(step);
      else start = U.rand(len, Math.floor(1000 / -step)) * -step;
      const seq = Array.from({ length: len }, (_, i) => start + step * i);
      const nMiss = level === 1 ? 1 : 2;
      const pool = U.shuffle([1, 2, 3, 4, 5, 6]).slice(0, nMiss).sort((x, y) => x - y);
      let slotI = 0;
      const steps2 = [];
      const boxes = seq.map((v, i) => {
        if (pool.includes(i)) { steps2.push({ answer: String(v), hint: `Kijk naar de sprong: ${step > 0 ? '+' : '−'} ${Math.abs(step)}` }); return `<span class="seq-box">${U.slot(slotI++)}</span>`; }
        return `<span class="seq-box">${v}</span>`;
      }).join('<span class="seq-dash" aria-hidden="true"></span>');
      return {
        prompt: 'Vervolledig de getallenreeks.',
        visual: `<div class="seq">${boxes}</div>`,
        kind: 'steps', steps: steps2,
        answerHtml: seq.join(' – '),
        explain: `Elke keer gaat het ${step > 0 ? 'omhoog' : 'omlaag'} met ${Math.abs(step)}: ${seq.join(', ')}.`
      };
    }

    if (type === 'feathers') {
      const n = level === 2 ? 3 : 4;
      const pick = Array.from({ length: n }, () => U.pick(this.feathers));
      const total = pick.reduce((s, f) => s + f.jump, 0);
      const backwards = level === 3 && Math.random() < 0.4;
      const start = U.rand(1, Math.floor((990 - total) / 10)) * 10 + (pick.some((f) => f.jump === 5) ? 0 : U.pick([0, 0, 5]));
      const end = start + total;
      const legend = this.feathers.map((f) => `<span class="fe-legend">${LH.ChartDraw.feather(f.color)}<b>+ ${f.jump}</b></span>`).join('');
      const row = pick.map((f) => LH.ChartDraw.feather(f.color)).join('');
      const steps = pick.map((f) => `+ ${f.jump}`).join(', ');
      return {
        prompt: backwards ? 'Kijk naar de pluimen. Met welk getal ben je <b>begonnen</b>?' : 'Kijk naar de pluimen. Maak de sprongen. Waar kom je uit?',
        speak: backwards ? 'Kijk naar de pluimen. Met welk getal ben je begonnen?' : 'Kijk naar de pluimen. Maak de sprongen. Waar kom je uit?',
        visual: `<div class="fe-legend-row">${legend}</div>
          <div class="fe-row"><span class="fe-num">${backwards ? '?' : start}</span>${row}<span class="fe-num">${backwards ? end : '?'}</span></div>`,
        kind: 'number',
        answer: String(backwards ? start : end), answerHtml: String(backwards ? start : end),
        explain: backwards
          ? `Samen spring je ${total} verder. Terugrekenen: ${end} − ${total} = ${start}.`
          : `${start} ${steps} = ${end}. Samen ${total} verder.`
      };
    }

    if (type === 'split') {
      const n = level === 1 ? U.rand(2, 9) * 100 + U.rand(1, 9) * 10 : U.rand(2, 9) * 100 + U.rand(0, 9) * 10 + U.rand(level === 3 ? 1 : 0, 9);
      const h = Math.floor(n / 100) * 100;
      const partA = level === 3 ? U.rand(1, Math.floor(n / 100) - 1) * 100 : h;
      const rest = n - partA;
      const leftKnown = Math.random() < 0.5;
      return {
        prompt: 'Splits het getal.',
        speak: leftKnown ? `${n} is ${partA} plus hoeveel?` : `${n} is hoeveel plus ${rest}?`,
        visual: `<div class="split">
            <span class="split-top">${n}</span>
            <span class="split-legs" aria-hidden="true"><i></i><i></i></span>
            <span class="split-parts"><span>${leftKnown ? partA : '<span class="q">?</span>'}</span><span>${leftKnown ? '<span class="q">?</span>' : rest}</span></span>
          </div>`,
        kind: 'number', answer: String(leftKnown ? rest : partA), answerHtml: String(leftKnown ? rest : partA),
        explain: `${partA} + ${rest} = ${n}.`
      };
    }

    // vergelijken
    let a, b;
    const mode = U.pick(level === 1 ? ['swap', 'near'] : ['swap', 'near', 'equal', 'far']);
    a = U.rand(101, 989);
    if (mode === 'swap') {
      const s = String(a);
      b = Number(U.pick([s[1] + s[0] + s[2], s[0] + s[2] + s[1], s[2] + s[1] + s[0]]));
      if (b < 100 || b === a) b = a + U.pick([-9, 9, -90, 90]);
    } else if (mode === 'near') b = a + U.pick([-3, -2, -1, 1, 2, 3, -10, 10]);
    else if (mode === 'equal') b = a;
    else b = U.rand(101, 989);
    if (b > 999 || b < 100) b = a + 9;
    const right = a < b ? '<' : a > b ? '>' : '=';
    const word = { '<': 'is kleiner dan', '>': 'is groter dan', '=': 'is gelijk aan' }[right];
    return {
      prompt: 'Kies het juiste teken.',
      speak: `Welk teken hoort tussen ${a} en ${b}?`,
      visual: `<div class="big-sum">${a} <span class="q">?</span> ${b}</div>`,
      kind: 'choice', layout: 'row',
      options: [{ html: '&lt;', value: '<' }, { html: '&gt;', value: '>' }, { html: '=', value: '=' }],
      answer: right, answerHtml: `${a} ${LH.U.esc(right)} ${b}`,
      explain: `${a} ${word} ${b}. Vergelijk eerst de honderdtallen, dan de tientallen, dan de eenheden. De open kant van het teken wijst naar het grootste getal.`
    };
  }
};
