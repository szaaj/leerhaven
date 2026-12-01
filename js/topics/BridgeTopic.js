/*
 * Hoofdrekenen tot 1000 MET brug over de H (Kadet les 7 en 8).
 * "Het eerste getal houden we heel. Het tweede getal doen we er in stapjes bij/af:
 *  eerst de honderdtallen, daarna de tientallen."
 */
LH.BridgeTopic = class BridgeTopic extends LH.Topic {
  constructor() {
    super({
      id: 'brug', name: 'Rekenen met brug', short: 'Over het honderdtal: in stapjes',
      icon: '🌉', tone: 'orange', group: 'Bewerkingen',
      badge: { icon: '🌉', name: 'Bruggenbouwer' }
    });
  }

  /** Twee tientalgetallen waarbij je over het honderdtal moet. */
  pair(op) {
    const U = LH.U;
    for (;;) {
      if (op === '+') {
        const t1 = U.rand(1, 9), t2 = U.rand(10 - t1, 9);
        const h1 = U.rand(1, 7), h2 = U.rand(1, 8 - h1);
        const a = h1 * 100 + t1 * 10, b = h2 * 100 + t2 * 10;
        if (a + b <= 990) return { a, b };
      } else {
        const t1 = U.rand(0, 8), t2 = U.rand(t1 + 1, 9);
        const h1 = U.rand(2, 9), h2 = U.rand(1, h1 - 1);
        const a = h1 * 100 + t1 * 10, b = h2 * 100 + t2 * 10;
        if (a - b >= 10) return { a, b };
      }
    }
  }

  makeQuestion(level) {
    const U = LH.U;
    const types = level === 1 ? ['steps', 'steps', 'fill'] : level === 2 ? ['steps', 'fill', 'direct', 'words'] : ['direct', 'words', 'steps', 'fill'];
    const type = U.pick(types);
    const op = level === 1 ? '+' : U.pick(['+', '-']);
    const sign = op === '+' ? '+' : '−';

    if (type === 'fill') {
      // aanvullen tot het volgende honderdtal / wegdoen tot het vorige honderdtal
      const plus = level === 1 ? true : Math.random() < 0.5;
      const h = U.rand(1, 9), t = U.rand(1, 9);
      const n = h * 100 + t * 10;
      if (plus) {
        const target = (h + 1) * 100;
        return {
          prompt: 'Vul aan tot het volgende <b>honderdtal</b>.',
          speak: `${n} plus hoeveel is ${target}?`,
          visual: `<div class="big-sum">${n} + <span class="q">?</span> = ${target}</div>`,
          kind: 'number', answer: String(target - n), answerHtml: String(target - n),
          explain: `Van ${n} naar ${target}: je hebt nog ${10 - t} tientallen nodig. Dat is ${target - n}.`
        };
      }
      const target = h * 100;
      return {
        prompt: 'Doe weg tot het vorige <b>honderdtal</b>.',
        speak: `${n} min hoeveel is ${target}?`,
        visual: `<div class="big-sum">${n} − <span class="q">?</span> = ${target}</div>`,
        kind: 'number', answer: String(n - target), answerHtml: String(n - target),
        explain: `Van ${n} terug naar ${target}: je doet de ${t} tientallen weg. Dat is ${n - target}.`
      };
    }

    const { a, b } = this.pair(op);
    const bh = Math.floor(b / 100) * 100, bt = b % 100;
    const mid = op === '+' ? a + bh : a - bh;
    const res = op === '+' ? a + b : a - b;
    const explain = `Houd ${a} heel. Eerst de honderdtallen: ${a} ${sign} ${bh} = ${mid}. Dan de tientallen: ${mid} ${sign} ${bt} = ${res}.`;

    if (type === 'steps') {
      return {
        prompt: `Reken in stapjes: <b>${a} ${sign} ${b}</b>`,
        speak: `Reken in stapjes. ${a} ${op === '+' ? 'plus' : 'min'} ${b}.`,
        visual: `
          <div class="step-lines">
            <div class="step-line"><span class="step-tag h">H</span><span>${a} ${sign} ${bh} =</span>${U.slot(0)}</div>
            <div class="step-line"><span class="step-tag t">T</span><span class="echo" data-echo="0">…</span><span>${sign} ${bt} =</span>${U.slot(1)}</div>
          </div>`,
        kind: 'steps',
        steps: [
          { answer: String(mid), hint: `Eerst de honderdtallen: ${a} ${sign} ${bh}` },
          { answer: String(res), hint: `Nu de tientallen: ${mid} ${sign} ${bt}` }
        ],
        answerHtml: String(res), explain
      };
    }

    if (type === 'words') {
      const plusPhrases = [
        [`de som van ${a} en ${b}`, `de som van ${a} en ${b}`],
        [`Vermeerder ${a} met ${b}.`, `vermeerder ${a} met ${b}`],
        [`Doe ${b} bij ${a}.`, `doe ${b} bij ${a}`],
        [`${b} meer dan ${a}`, `${b} meer dan ${a}`],
        [`Tel ${a} en ${b} op.`, `tel ${a} en ${b} op`]
      ];
      const minPhrases = [
        [`het verschil tussen ${a} en ${b}`, `het verschil tussen ${a} en ${b}`],
        [`Verminder ${a} met ${b}.`, `verminder ${a} met ${b}`],
        [`Doe ${b} af van ${a}.`, `doe ${b} af van ${a}`],
        [`${b} minder dan ${a}`, `${b} minder dan ${a}`],
        [`Trek ${b} af van ${a}.`, `trek ${b} af van ${a}`]
      ];
      const [txt, spoken] = U.pick(op === '+' ? plusPhrases : minPhrases);
      return {
        prompt: 'Maak er een bewerking van en los op.',
        speak: `Los op: ${spoken}.`,
        visual: `<div class="word-sum">${LH.U.esc(txt)} → <span class="q">?</span></div>`,
        kind: 'number', answer: String(res), answerHtml: `${a} ${sign} ${b} = ${res}`,
        explain: `Dit is ${op === '+' ? 'een plus-som' : 'een min-som'}: ${a} ${sign} ${b}. ${explain}`
      };
    }

    return {
      prompt: op === '+' ? 'Zoek de som.' : 'Zoek het verschil.',
      speak: `${a} ${op === '+' ? 'plus' : 'min'} ${b} is?`,
      visual: `<div class="big-sum">${a} ${sign} ${b} = <span class="q">?</span></div>`,
      kind: 'number', answer: String(res), answerHtml: String(res), explain
    };
  }
};
