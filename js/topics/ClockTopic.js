/* Klokkijken: analoog (uur, half, kwart, 5 minuten) en digitaal, voor en na de middag. */
LH.ClockTopic = class ClockTopic extends LH.Topic {
  constructor() {
    super({
      id: 'klok', name: 'Klokkijken', short: 'Uur, half, kwart en 5 minuten',
      icon: '⏰', tone: 'sun', group: 'Meten en meetkunde',
      badge: { icon: '⏰', name: 'Klokkenkoningin' }
    });
  }

  /** Zoals in de klas: "kwart over 7", "half 12", "5 voor half 4". */
  static words(h, m) {
    const nxt = (h % 12) + 1;
    switch (m) {
      case 0: return `${h} uur`;
      case 5: return `5 over ${h}`;
      case 10: return `10 over ${h}`;
      case 15: return `kwart over ${h}`;
      case 20: return `20 over ${h}`;
      case 25: return `5 voor half ${nxt}`;
      case 30: return `half ${nxt}`;
      case 35: return `5 over half ${nxt}`;
      case 40: return `20 voor ${nxt}`;
      case 45: return `kwart voor ${nxt}`;
      case 50: return `10 voor ${nxt}`;
      case 55: return `5 voor ${nxt}`;
      default: return `${h} uur ${m}`;
    }
  }

  minutesFor(level) {
    if (level === 1) return [0, 30];
    if (level === 2) return [0, 15, 30, 45];
    return [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  }

  time(level, maxHour = 12) {
    return { h: LH.U.rand(1, maxHour), m: LH.U.pick(this.minutesFor(level)) };
  }

  /** Foute tijden die op typische vergissingen lijken. */
  nearTime(t, level) {
    const mins = this.minutesFor(level);
    const U = LH.U;
    return U.pick([
      () => ({ h: (t.h % 12) + 1, m: t.m }),
      () => ({ h: t.h === 1 ? 12 : t.h - 1, m: t.m }),
      () => ({ h: t.h, m: U.pick(mins) }),
      () => ({ h: U.rand(1, 12), m: U.pick(mins) })
    ])();
  }

  explain(t) {
    return `De grote blauwe wijzer toont de minuten, de kleine rode wijzer het uur. Het is ${ClockTopic.words(t.h, t.m)}.`;
  }

  makeQuestion(level) {
    const types = level === 1 ? ['read', 'read', 'pick', 'write'] : ['read', 'pick', 'digital', 'write', 'write'];
    const type = LH.U.pick(types);
    const key = (t) => `${t.h}:${t.m}`;

    if (type === 'pick') {
      const t = this.time(level);
      const opts = LH.U.options(t, () => this.nearTime(t, level), 4, key);
      return {
        prompt: `Welke klok toont <b>${ClockTopic.words(t.h, t.m)}</b>?`,
        speak: `Welke klok toont ${ClockTopic.words(t.h, t.m)}?`,
        kind: 'choice', layout: 'pics',
        options: opts.map((o) => ({ html: LH.Draw.clock(o.h, o.m, { small: true, minutes: false }), value: key(o) })),
        answer: key(t),
        answerHtml: LH.Draw.clock(t.h, t.m, { small: true, minutes: false }),
        explain: this.explain(t)
      };
    }

    if (type === 'write') {
      // zelf de digitale tijd invullen: uren en minuten
      const t = this.time(level, 11);
      const pm = level > 1 && Math.random() < 0.5;
      const hh = pm ? t.h + 12 : t.h;
      const when = pm ? 'na de middag' : 'voor de middag';
      return {
        prompt: `Het is <b>${when}</b>. Schrijf de tijd zoals op een digitale klok.`,
        speak: `Het is ${when}. Schrijf de tijd zoals op een digitale klok.`,
        visual: `<div class="clock-wrap">${LH.Draw.clock(t.h, t.m)}
          <span class="daypart ${pm ? 'pm' : 'am'}">${pm ? '☀️ na de middag' : '🌅 voor de middag'}</span>
          <span class="digital digital-fill">${LH.U.slot(0, 'slot-dig')}<b>:</b>${LH.U.slot(1, 'slot-dig')}</span></div>`,
        kind: 'steps',
        steps: [
          { answer: String(hh), hint: pm ? `De kleine wijzer staat bij ${t.h}. Na de middag tel je er 12 bij.` : 'Kijk naar de kleine rode wijzer: welk uur?' },
          { answer: String(t.m), hint: 'Kijk naar de grote blauwe wijzer: hoeveel minuten?' }
        ],
        answerHtml: `<span class="digital">${LH.U.pad2(hh)}:${LH.U.pad2(t.m)}</span>`,
        explain: `Het is ${ClockTopic.words(t.h, t.m)}${pm ? ' na de middag' : ''}. Digitaal: ${LH.U.pad2(hh)}:${LH.U.pad2(t.m)}.`
      };
    }

    if (type === 'digital') {
      const t = this.time(level, 11);
      const pm = Math.random() < 0.5;
      const dig = (h, m, isPm) => `${LH.U.pad2(isPm ? h + 12 : h)}:${LH.U.pad2(m)}`;
      const right = dig(t.h, t.m, pm);
      const wrongs = [
        dig(t.h, t.m, !pm),
        dig((t.h % 11) + 1, t.m, pm),
        `${LH.U.pad2(pm ? t.h + 12 : t.h)}:${LH.U.pad2(t.m === 0 ? 12 : t.m / 5)}`,
        dig(t.h, (t.m + 30) % 60, pm)
      ];
      const opts = LH.U.options(right, () => LH.U.pick(wrongs), 4);
      const when = pm ? 'na de middag' : 'voor de middag';
      return {
        prompt: `Het is <b>${when}</b>. Hoe schrijf je dit op een digitale klok?`,
        speak: `Het is ${when}. Hoe schrijf je dit op een digitale klok?`,
        visual: `<div class="clock-wrap">${LH.Draw.clock(t.h, t.m)}<span class="daypart ${pm ? 'pm' : 'am'}">${pm ? '☀️ na de middag' : '🌅 voor de middag'}</span></div>`,
        kind: 'choice', layout: 'grid',
        options: opts.map((o) => ({ html: `<span class="digital">${o}</span>`, value: o })),
        answer: right,
        answerHtml: `<span class="digital">${right}</span>`,
        explain: `Het is ${ClockTopic.words(t.h, t.m)}. We schrijven altijd twee cijfers.${pm ? ' Na de middag tellen we 12 bij het uur.' : ''}`
      };
    }

    const t = this.time(level);
    const opts = LH.U.options(t, () => this.nearTime(t, level), 4, key);
    const right = ClockTopic.words(t.h, t.m);
    return {
      prompt: 'Hoe laat is het?',
      visual: `<div class="clock-wrap">${LH.Draw.clock(t.h, t.m)}</div>`,
      kind: 'choice', layout: 'grid',
      options: opts.map((o) => ({ html: ClockTopic.words(o.h, o.m), value: key(o) })),
      answer: key(t),
      answerHtml: right,
      explain: this.explain(t)
    };
  }
};
