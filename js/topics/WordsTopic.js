/*
 * Woordenschat per thema. Een nieuw thema van school toevoegen is makkelijk:
 *   registry.register(new LH.WordsTopic({ id: 'woorden-thema4', name: 'Woordjes: …', words: [ … ] }))
 * Elk woord: { word, def, pic, sentence, fill?, spell? }
 *   sentence: zet ___ op de plaats van het woord
 *   fill:     de vorm die in de zin past (standaard: het woord zonder lidwoord)
 *   spell:    wat ze moet typen bij "schrijf het woord" (standaard: het woord zonder lidwoord)
 */
LH.WordsTopic = class WordsTopic extends LH.Topic {
  constructor({ id, name, short, words, icon = '📚', tone = 'coral', badge }) {
    super({
      id, name, short, icon, tone, group: 'Nederlands',
      badge: badge || { icon: '📚', name: 'Woordenheld: ' + name.replace(/^Woordjes:\s*/i, '') }
    });
    this.words = words;
  }

  static bare(word) { return word.replace(/^(de|het|een)\s+/i, '').replace(/^\((de|het)\)\s*/i, ''); }
  article(word) { const m = word.match(/^\(?(de|het)\)?\s/i); return m ? m[1].toLowerCase() : ''; }
  fillOf(w) { return w.fill || WordsTopic.bare(w.word); }
  spellOf(w) { return w.spell || WordsTopic.bare(w.word); }

  makeQuestion(level) {
    const U = LH.U;
    const n = level === 1 ? 3 : 4;
    const w = U.pick(this.words);
    const others = () => U.pick(this.words);
    const types = level === 1 ? ['def2word', 'sentence', 'spell'] : level === 2 ? ['def2word', 'sentence', 'word2def', 'spell', 'spell'] : ['sentence', 'word2def', 'spell', 'spell', 'type-sentence'];
    const type = U.pick(types);
    const opts = U.options(w, others, n, (x) => x.word);
    const pic = `<div class="word-pic" aria-hidden="true">${w.pic}</div>`;

    if (type === 'spell' || type === 'type-sentence') {
      const target = type === 'spell' ? this.spellOf(w) : this.fillOf(w);
      const letters = target.split('').filter((ch) => ch !== ' ');
      if (level === 3) {
        const extra = 'aeiourstnlk'.split('').filter((ch) => !letters.includes(ch));
        letters.push(...U.shuffle(extra).slice(0, 2));
      }
      const art = this.article(w.word);
      const boxes = target.split('').map((ch) => `<i class="${ch === ' ' ? 'gap' : ''}"></i>`).join('');
      if (type === 'type-sentence') {
        const s = LH.U.esc(w.sentence).replace('___', '<span class="blank">…</span>');
        return {
          prompt: 'Typ het woord dat in de zin past.',
          speak: 'Typ het woord dat in de zin past. ' + w.sentence.replace('___', 'piep'),
          visual: `${pic}<p class="sentence">${s}</p><div class="letter-count" aria-label="${letters.length} letters">${boxes}</div>`,
          kind: 'text', tiles: U.shuffle(letters), answer: target, ignoreArticle: true,
          answerHtml: LH.U.esc(target),
          explain: w.sentence.replace('___', target.toUpperCase())
        };
      }
      return {
        prompt: 'Welk woord is dit? Schrijf het.',
        speak: `Welk woord is dit? ${w.def}`,
        visual: `${pic}<p class="definition">${LH.U.esc(w.def)}</p>
          <div class="letter-count" aria-label="${target.replace(/ /g, '').length} letters">${art ? `<span class="art">${art}</span>` : ''}${boxes}</div>`,
        kind: 'text', tiles: U.shuffle(letters), answer: target, ignoreArticle: true,
        answerHtml: LH.U.esc(w.word),
        explain: `${w.word}: ${w.def}`
      };
    }

    if (type === 'word2def') {
      return {
        prompt: `Wat betekent <b>${LH.U.esc(w.word)}</b>?`,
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
        options: opts.map((o) => ({ html: LH.U.esc(this.fillOf(o)), value: o.word })),
        answer: w.word, answerHtml: LH.U.esc(this.fillOf(w)),
        explain: w.sentence.replace('___', this.fillOf(w).toUpperCase())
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
