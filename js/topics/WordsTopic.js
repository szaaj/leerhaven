/*
 * Woordenschat per thema. Een nieuw thema van school toevoegen is makkelijk:
 *   registry.register(new LH.WordsTopic({ id: 'woorden-thema3', name: 'Woordjes: …', words: [ … ] }))
 * Elk woord: { word, def, pic, sentence }  (zet ___ op de plaats van het woord in de zin)
 */
LH.WordsTopic = class WordsTopic extends LH.Topic {
  constructor({ id, name, short, words, icon = '📚', tone = 'coral' }) {
    super({
      id, name, short, icon, tone, group: 'Nederlands',
      badge: { icon: '📚', name: 'Woordenheld: ' + name.replace(/^Woordjes:\s*/i, '') }
    });
    this.words = words;
  }

  makeQuestion(level) {
    const U = LH.U;
    const n = level === 1 ? 3 : 4;
    const w = U.pick(this.words);
    const others = () => U.pick(this.words);
    const types = ['def2word', 'sentence'];
    if (level >= 2) types.push('word2def');
    const type = U.pick(types);
    const opts = U.options(w, others, n, (x) => x.word);
    const pic = `<div class="word-pic" aria-hidden="true">${w.pic}</div>`;

    if (type === 'word2def') {
      return {
        prompt: `Wat betekent <b>${w.word}</b>?`,
        speak: `Wat betekent ${w.word}?`,
        visual: pic,
        kind: 'choice', layout: 'list',
        options: opts.map((o) => ({ html: LH.U.esc(o.def), value: o.word })),
        answer: w.word, answerHtml: LH.U.esc(w.def),
        explain: `${w.word}: ${w.def}`
      };
    }

    if (type === 'sentence') {
      const s = LH.U.esc(w.sentence).replace('___', '<span class="blank">…</span>');
      return {
        prompt: 'Welk woord past in de zin?',
        speak: 'Welk woord past in de zin? ' + w.sentence.replace('___', 'piep'),
        visual: `<p class="sentence">${s}</p>`,
        kind: 'choice', layout: 'grid',
        options: opts.map((o) => ({ html: LH.U.esc(o.fill || o.word), value: o.word })),
        answer: w.word, answerHtml: LH.U.esc(w.fill || w.word),
        explain: w.sentence.replace('___', (w.fill || w.word).toUpperCase())
      };
    }

    return {
      prompt: 'Welk woord past bij de uitleg?',
      speak: 'Welk woord past bij deze uitleg? ' + w.def,
      visual: `${pic}<p class="definition">${LH.U.esc(w.def)}</p>`,
      kind: 'choice', layout: 'grid',
      options: opts.map((o) => ({ html: LH.U.esc(o.word), value: o.word })),
      answer: w.word, answerHtml: LH.U.esc(w.word),
      explain: `${w.word}: ${w.def}`
    };
  }
};
