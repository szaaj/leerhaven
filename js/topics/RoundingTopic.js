/* Buurtientallen, buurhonderdtallen en afronden op T en H (Kadet les 13). */
LH.RoundingTopic = class RoundingTopic extends LH.Topic {
  constructor() {
    super({
      id: 'afronden', name: 'Afronden', short: 'Buurtientallen en afronden op T en H',
      icon: '🎯', tone: 'sun', group: 'Getallenkennis',
      badge: { icon: '🎯', name: 'Raakschutter' }
    });
  }

  makeQuestion(level) {
    const U = LH.U;
    const types = level === 1 ? ['neighT', 'neighT', 'roundT'] : level === 2 ? ['neighT', 'neighH', 'roundT', 'roundH'] : ['neighH', 'roundT', 'roundH', 'roundH'];
    const type = U.pick(types);
    let n = U.rand(101, 989);
    const byH = type === 'neighH' || type === 'roundH';
    const unit = byH ? 100 : 10;
    if (n % unit === 0) n += U.rand(1, unit === 10 ? 9 : 99);
    if (level === 1 && n > 999) n = 455;
    const lo = Math.floor(n / unit) * unit;
    const hi = lo + unit;
    const word = byH ? 'honderdtal' : 'tiental';

    if (type === 'neighT' || type === 'neighH') {
      return {
        prompt: `Noteer de <b>buur${word}len</b> van ${n}.`,
        speak: `Welke buur${word}len heeft ${n}?`,
        visual: `<div class="neigh">
            <div class="neigh-col"><span class="neigh-head">${byH ? 'H' : 'HT'}</span>${U.slot(0)}</div>
            <div class="neigh-col neigh-mid"><span class="neigh-head">HTE</span><b>${n}</b></div>
            <div class="neigh-col"><span class="neigh-head">${byH ? 'H' : 'HT'}</span>${U.slot(1)}</div>
          </div>`,
        kind: 'steps',
        steps: [
          { answer: String(lo), hint: `Welk ${word} komt net vóór ${n}?` },
          { answer: String(hi), hint: `Welk ${word} komt net na ${n}?` }
        ],
        answerHtml: `${lo} – ${n} – ${hi}`,
        explain: `${n} ligt tussen ${lo} en ${hi}. Dat zijn de buur${word}len.`
      };
    }

    const r = n - lo >= unit / 2 ? hi : lo;
    const ticks = 10;
    return {
      prompt: `Rond ${n} af naar het dichtstbijzijnde <b>${word}</b>.`,
      speak: `Rond ${n} af naar het dichtstbijzijnde ${word}.`,
      visual: LH.ChartDraw.numberLine(lo, hi, ticks, n),
      kind: 'number', answer: String(r), answerHtml: String(r),
      explain: `${n} ligt tussen ${lo} en ${hi}. ${byH ? `Kijk naar de tientallen: ${Math.floor(n / 10) % 10}` : `Kijk naar de eenheden: ${n % 10}`}. ${n - lo >= unit / 2 ? `Vanaf ${byH ? '5 tientallen' : '5'} rond je naar boven af` : `Minder dan ${byH ? '5 tientallen' : '5'}: je rondt naar beneden af`}. Dus ${r}.`
    };
  }
};
