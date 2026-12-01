/*
 * Geldwaarden van 100 cent tot 100 euro (Kadet les 21).
 * Gepast teruggeven in twee stappen: 1) tel bij tot de volgende euro, 2) tel bij tot het gegeven bedrag.
 */
LH.MoneyTopic = class MoneyTopic extends LH.Topic {
  constructor() {
    super({
      id: 'geld', name: 'Geld', short: 'Euro en cent, teruggeven',
      icon: '💶', tone: 'leaf', group: 'Meten en meetkunde',
      badge: { icon: '🪙', name: 'Winkelkampioen' }
    });
    this.shop = [
      ['een fles frisdrank', '🥤'], ['popcorn', '🍿'], ['chips', '🥔'], ['bordjes', '🍽️'], ['bekertjes', '🥤'],
      ['een cupcake', '🧁'], ['confetti', '🎉'], ['een cadeau', '🎁'], ['een radio', '📻'], ['een zonnebril', '🕶️'],
      ['een piñata', '🪅'], ['een ballon', '🎈'], ['een boek', '📘'], ['een knuffel', '🧸']
    ];
  }

  /** Prijs in cent, met cent een veelvoud van 5 en nooit 0 cent. */
  price(maxEuro) {
    const U = LH.U;
    return U.rand(1, maxEuro) * 100 + U.rand(1, 19) * 5;
  }

  makeQuestion(level) {
    const U = LH.U;
    const types = level === 1 ? ['count', 'cents', 'change'] : level === 2 ? ['change', 'count', 'total', 'cents'] : ['change', 'total', 'cart', 'count'];
    const type = U.pick(types);
    const [thing, icon] = U.pick(this.shop);

    if (type === 'change') {
      const notes = level === 1 ? [5, 10] : level === 2 ? [10, 20, 50] : [20, 50, 100];
      const paid = U.pick(notes);
      const p = this.price(paid - 1);
      const e = Math.floor(p / 100), c = p % 100;
      const cents = 100 - c, euros = paid - (e + 1);
      return {
        prompt: `${icon} ${thing} kost <b>${U.euro(p)}</b>. Je betaalt met <b>€ ${paid}</b>. Hoeveel krijg je terug?`,
        speak: `${thing} kost ${e} euro ${c}. Je betaalt met ${paid} euro. Hoeveel krijg je terug?`,
        visual: `
          <div class="change">
            <div class="change-row">
              <span class="change-amt">${U.euro(p)}</span>
              <span class="change-jump">+ ${U.slot(0)} c.</span>
              <span class="change-amt">€ ${e + 1}</span>
              <span class="change-jump">+ € ${U.slot(1)}</span>
              <span class="change-amt">€ ${paid}</span>
            </div>
            <p class="change-result">Je krijgt <b>€ <span class="echo" data-echo="1">…</span> en <span class="echo" data-echo="0">…</span> c.</b> terug.</p>
          </div>`,
        kind: 'steps',
        steps: [
          { answer: String(cents), hint: `Hoeveel cent van ${c} c. tot 100 c.?` },
          { answer: String(euros), hint: `Hoeveel euro van € ${e + 1} tot € ${paid}?` }
        ],
        answerHtml: U.euro(cents + euros * 100),
        explain: `Stap 1: van ${U.euro(p)} tot € ${e + 1} is ${cents} c. Stap 2: van € ${e + 1} tot € ${paid} is € ${euros}. Je krijgt ${U.euro(cents + euros * 100)} terug.`
      };
    }

    if (type === 'count') {
      let pieces;
      if (level === 1) pieces = U.shuffle([2000, 1000, 500, 200, 100]).slice(0, U.rand(2, 4));
      else pieces = U.shuffle([2000, 1000, 500, 200, 100, 50, 20, 10, 5]).slice(0, U.rand(3, 5));
      if (level === 1 && Math.random() < 0.4) pieces = U.shuffle([50, 20, 10, 5, 50, 20, 10]).slice(0, U.rand(3, 4));
      pieces.sort((a, b) => b - a);
      const total = pieces.reduce((s, v) => s + v, 0);
      const e = Math.floor(total / 100), c = total % 100;
      const vis = LH.MoneyDraw.pieces(pieces);
      if (!c) {
        return {
          prompt: 'Hoeveel geld is dit?', visual: vis,
          kind: 'number', unit: 'euro', answer: String(e), answerHtml: `€ ${e}`,
          explain: `Tel van groot naar klein: ${pieces.map((v) => `€ ${v / 100}`).join(' + ')} = € ${e}.`
        };
      }
      if (!e) {
        return {
          prompt: 'Hoeveel cent is dit?', visual: vis,
          kind: 'number', unit: 'c.', answer: String(c), answerHtml: `${c} c.`,
          explain: `Tel van groot naar klein: ${pieces.join(' + ')} = ${c} cent.`
        };
      }
      return {
        prompt: 'Hoeveel geld is dit?',
        visual: `${vis}<div class="money-answer">€ ${U.slot(0)} en ${U.slot(1)} c.</div>`,
        kind: 'steps',
        steps: [{ answer: String(e), hint: 'Tel eerst de biljetten en euromunten.' }, { answer: String(c), hint: 'Tel nu de centen.' }],
        answerHtml: U.euro(total),
        explain: `Biljetten en euromunten: € ${e}. Centen: ${c} c. Samen ${U.euro(total)}.`
      };
    }

    if (type === 'cents') {
      const e = U.rand(1, level === 1 ? 3 : 9), c = U.rand(1, 19) * 5;
      if (Math.random() < 0.5) {
        return {
          prompt: `Hoeveel cent is <b>${U.euro(e * 100 + c)}</b>?`,
          speak: `${e} euro en ${c} cent. Hoeveel cent is dat?`,
          visual: '<p class="hint-line">100 cent = 1 euro</p>',
          kind: 'number', unit: 'c.', answer: String(e * 100 + c), answerHtml: `${e * 100 + c} c.`,
          explain: `€ ${e} = ${e * 100} c. Plus ${c} c. is ${e * 100 + c} c.`
        };
      }
      return {
        prompt: `Schrijf <b>${e * 100 + c} cent</b> met euro en cent.`,
        speak: `Schrijf ${e * 100 + c} cent met euro en cent.`,
        visual: `<div class="money-answer">${e * 100 + c} c. = € ${U.slot(0)} en ${U.slot(1)} c.</div><p class="hint-line">100 cent = 1 euro</p>`,
        kind: 'steps',
        steps: [{ answer: String(e), hint: 'Hoeveel keer 100 cent zit erin?' }, { answer: String(c), hint: 'Hoeveel cent blijft er over?' }],
        answerHtml: U.euro(e * 100 + c),
        explain: `${e * 100} cent is € ${e}. Er blijft ${c} c. over. Dus ${U.euro(e * 100 + c)}.`
      };
    }

    if (type === 'total') {
      const [t2, i2] = U.pick(this.shop.filter((s) => s[0] !== thing));
      const a = this.price(level === 2 ? 4 : 15), b = this.price(level === 2 ? 4 : 15);
      const sum = a + b;
      return {
        prompt: `${icon} ${thing} kost <b>${U.euro(a)}</b>. ${i2} ${t2} kost <b>${U.euro(b)}</b>. Hoeveel is dat samen?`,
        speak: `${thing} kost ${U.euro(a)}. ${t2} kost ${U.euro(b)}. Hoeveel samen?`,
        visual: `<div class="money-answer">€ ${U.slot(0)} en ${U.slot(1)} c.</div>`,
        kind: 'steps',
        steps: [
          { answer: String(Math.floor(sum / 100)), hint: 'Tel de euro’s op. Is er bij de centen meer dan 100? Dan komt er 1 euro bij.' },
          { answer: String(sum % 100), hint: 'Tel de centen op. Boven 100? Dan blijft wat erboven zit.' }
        ],
        answerHtml: U.euro(sum),
        explain: `Euro’s: ${Math.floor(a / 100)} + ${Math.floor(b / 100)} = ${Math.floor(a / 100) + Math.floor(b / 100)}. Centen: ${a % 100} + ${b % 100} = ${(a % 100) + (b % 100)}${(a % 100) + (b % 100) >= 100 ? ', dat is 1 euro en ' + (((a % 100) + (b % 100)) - 100) + ' c.' : ''}. Samen ${U.euro(sum)}.`
      };
    }

    // cart: hoeveel kostte het karretje?
    const names = ['Remi', 'Olivia', 'Mina', 'Sam', 'Fatma', 'Jesse'];
    const who = U.pick(names);
    const paid = U.pick([50, 100]);
    const back = U.rand(2, paid / 2) * 100 + U.rand(1, 19) * 5;
    const cost = paid * 100 - back;
    return {
      prompt: `Kadet ${who} betaalt met een biljet van <b>€ ${paid}</b> en krijgt <b>${U.euro(back)}</b> terug. Hoeveel kostte het winkelkarretje?`,
      speak: `Kadet ${who} betaalt met ${paid} euro en krijgt ${U.euro(back)} terug. Hoeveel kostte het karretje?`,
      visual: `<div class="word-pic" aria-hidden="true">🛒</div><div class="money-answer">€ ${U.slot(0)} en ${U.slot(1)} c.</div>`,
      kind: 'steps',
      steps: [
        { answer: String(Math.floor(cost / 100)), hint: `Reken € ${paid} − ${U.euro(back)}. Eerst de euro’s.` },
        { answer: String(cost % 100), hint: 'Hoeveel cent tot de volgende euro?' }
      ],
      answerHtml: U.euro(cost),
      explain: `Het karretje kost € ${paid} − ${U.euro(back)} = ${U.euro(cost)}. Controle: ${U.euro(cost)} + ${U.euro(back)} = € ${paid}.`
    };
  }
};
