/* Kansberekening: zeker, kan, kan niet. Op hoger niveau: van welke kleur heb je de meeste kans? */
LH.ChanceTopic = class ChanceTopic extends LH.Topic {
  constructor() {
    super({
      id: 'kans', name: 'Kans', short: 'Zeker, kan of kan niet?',
      icon: '🍬', tone: 'orange', group: 'Getallenkennis',
      badge: { icon: '🍀', name: 'Geluksvogel' }
    });
    this.colors = {
      blauw: 'blauwe', groen: 'groene', roze: 'roze', geel: 'gele', oranje: 'oranje', paars: 'paarse'
    };
  }

  makeQuestion(level) {
    const U = LH.U;
    const kind = U.pick(['snoep', 'knikker']);
    const thing = kind === 'snoep' ? 'snoep' : 'knikker';
    const things = kind === 'snoep' ? 'snoepen' : 'knikkers';
    const all = Object.keys(this.colors);
    const types = ['zeker-kan'];
    if (level >= 2) types.push('meeste');
    if (level >= 3) types.push('minste');
    const type = U.pick(types);
    const intro = kind === 'snoep' ? 'De kadet neemt zonder kijken één snoep uit de pot.' : 'Je neemt zonder kijken één knikker uit de pot.';

    if (type === 'meeste' || type === 'minste') {
      const used = U.shuffle(all).slice(0, 3);
      const counts = U.shuffle([1, 3, 5]);
      if (level >= 3 && Math.random() < 0.5) counts.splice(0, 3, ...U.shuffle([2, 4, 6]));
      const bag = U.shuffle(used.flatMap((c, i) => Array(counts[i]).fill(c)));
      const target = type === 'meeste' ? Math.max(...counts) : Math.min(...counts);
      const right = used[counts.indexOf(target)];
      return {
        prompt: `${intro} Van welke kleur heb je de <b>${type === 'meeste' ? 'meeste' : 'minste'}</b> kans?`,
        speak: `${intro} Van welke kleur heb je de ${type} kans?`,
        visual: `<div class="candy-wrap">${LH.Draw.candies(bag, kind)}</div>`,
        kind: 'choice', layout: 'grid',
        options: used.map((c) => ({ html: `<span class="dot c-${c}"></span>${c}`, value: c })),
        answer: right, answerHtml: right,
        explain: `Tel per kleur. Er zijn ${target} ${this.colors[right]} ${things}, dat is het ${type === 'meeste' ? 'meest' : 'minst'}.`
      };
    }

    const scenario = U.pick(['zeker', 'kan', 'kan niet']);
    const count = U.rand(5, level === 1 ? 6 : 9);
    const ask = U.pick(all);
    let bag;
    if (scenario === 'zeker') {
      bag = Array(count).fill(ask);
    } else if (scenario === 'kan') {
      const others = U.shuffle(all.filter((c) => c !== ask)).slice(0, U.rand(1, 2));
      const nAsk = U.rand(1, count - 1);
      bag = U.shuffle([...Array(nAsk).fill(ask), ...Array.from({ length: count - nAsk }, () => U.pick(others))]);
    } else {
      const others = U.shuffle(all.filter((c) => c !== ask)).slice(0, U.rand(1, 3));
      bag = Array.from({ length: count }, () => U.pick(others));
    }
    const adj = this.colors[ask];
    const explain = {
      zeker: `Alle ${things} zijn ${ask}. Je neemt dus zeker een ${adj}.`,
      kan: `Er zijn ${adj} ${things} én andere kleuren. Het kan dus, maar het is niet zeker.`,
      'kan niet': `Er is geen enkele ${adj} ${thing}. Het kan dus niet.`
    }[scenario];
    return {
      prompt: `${intro} Wat is de kans dat het een <b>${adj}</b> ${thing} is?`,
      speak: `${intro} Wat is de kans dat het een ${adj} ${thing} is?`,
      visual: `<div class="candy-wrap">${LH.Draw.candies(bag, kind)}</div>`,
      kind: 'choice', layout: 'row',
      options: this.textOptions(['zeker', 'kan', 'kan niet']),
      answer: scenario, answerHtml: scenario, explain
    };
  }
};
