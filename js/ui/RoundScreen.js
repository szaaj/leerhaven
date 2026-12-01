/*
 * Een ronde van 5 korte vragen. Snel antwoorden geeft een bliksem-ster.
 *
 * Vraagsoorten (q.kind):
 *   'choice'  knoppen kiezen
 *   'number'  één getal intypen met de cijfertoetsen
 *   'text'    zelf een woord of eenheid typen (met het toetsenbord of met lettertegels)
 *   'steps'   meerdere invulvakjes na elkaar (tussenstappen, cijferen, breuk, digitale tijd)
 */
LH.RoundScreen = class RoundScreen {
  constructor(app) {
    this.app = app;
    this.total = 5;
    this.praise = ['Goed zo!', 'Super!', 'Amai, knap!', 'Top!', 'Proficiat!', 'Wauw!', 'Juist!', 'Prima!', 'Geweldig!'];
    this.retry = ['Bijna! Kijk nog eens goed.', 'Oei, probeer nog eens.', 'Nog één kans. Je kunt het!'];
    this._onKey = this._onKey.bind(this);
  }

  enter(root, { topicId }) {
    this.root = root;
    this.topicId = topicId;
    this.meta = this.app.topicMeta(topicId);
    this.i = 0;
    this.results = [];
    this.stars = 0;
    this.combo = 0;
    this.lightning = 0;
    this.filled = 0;
    this.typedWords = 0;
    this.timers = [];
    this.lastTopic = null;

    let ph = '';
    for (let k = 0; k < this.total; k++) ph += `<span class="ph" data-ph="${k}"></span>`;

    root.innerHTML = `
      <div class="screen round tone-${this.meta.tone}">
        <header class="round-top">
          <button class="icon-btn" data-act="quit" aria-label="Stoppen en terug naar de kaart">✕</button>
          <div class="portholes" aria-label="vraag ${this.i + 1} van ${this.total}">${ph}</div>
          <div class="round-stars" aria-live="polite">⭐ <b data-el="stars">0</b></div>
        </header>
        <main class="qcard" data-el="card">
          <div class="qhead">
            <span class="topic-chip" data-el="chip"></span>
            <span class="zap" data-el="zap" aria-hidden="true"><span class="zap-icon">⚡</span><span class="zap-bar"><i></i></span></span>
            <button class="icon-btn speak" data-act="speak" aria-label="Lees de vraag voor">🔊</button>
          </div>
          <span class="fill-badge" data-el="fillbadge" hidden>✏️ Zelf invullen</span>
          <h2 class="prompt" data-el="prompt"></h2>
          <div class="visual" data-el="visual"></div>
          <div class="answers" data-el="answers"></div>
          <div class="feedback" data-el="feedback" aria-live="polite"></div>
        </main>
        <div class="combo" data-el="combo" hidden></div>
      </div>`;

    this.$ = (name) => root.querySelector(`[data-el="${name}"]`);
    root.querySelector('[data-act="quit"]').addEventListener('click', () => this.app.go('home'));
    root.querySelector('[data-act="speak"]').addEventListener('click', () => this.speak());
    document.addEventListener('keydown', this._onKey);
    this.next();
  }

  leave() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    document.removeEventListener('keydown', this._onKey);
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* niets */ }
  }

  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); }

  pickTopic() {
    if (this.topicId !== 'mix') return this.app.registry.get(this.topicId);
    const all = this.app.registry.all().filter((t) => t !== this.lastTopic);
    return LH.U.pick(all);
  }

  speak() {
    const q = this.q;
    if (q) this.app.speech.speak(q.speak || LH.U.plain(q.prompt));
  }

  lightningMs() {
    const q = this.q;
    if (q.kind === 'number') return 12000;
    if (q.kind === 'text') return 16000;
    if (q.kind === 'steps') return 5000 + q.steps.length * 7000;
    return 8000;
  }

  next() {
    if (this.i >= this.total) { this.finish(); return; }
    const topic = this.pickTopic();
    this.topic = topic;
    this.lastTopic = topic;
    const level = this.app.profile.topic(topic.id).level;
    this.q = topic.makeQuestion(level);
    this.tries = 0;
    this.locked = false;
    this.typed = '';
    this.step = 0;
    this.stepTries = 0;
    this.revealed = 0;
    this.tileStack = [];
    this.render();
    this.t0 = performance.now();
  }

  /* ---------- tekenen ---------- */
  render() {
    const q = this.q;
    const card = this.$('card');
    card.classList.remove('enter', 'shake', 'win');
    void card.offsetWidth;
    card.classList.add('enter');

    this.$('chip').innerHTML = `<span aria-hidden="true">${this.topic.icon}</span> ${LH.U.esc(this.topic.name)}`;
    this.$('fillbadge').hidden = q.kind === 'choice';
    this.$('prompt').innerHTML = LH.U.tidy(q.prompt);
    this.$('visual').innerHTML = q.visual || '';
    this.$('visual').hidden = !q.visual;
    this.$('feedback').innerHTML = '';
    this.$('feedback').className = 'feedback';

    const zap = this.$('zap');
    zap.classList.remove('run', 'gone');
    zap.style.setProperty('--zap-ms', this.lightningMs() + 'ms');
    void zap.offsetWidth;
    zap.classList.add('run');

    this.root.querySelectorAll('.ph').forEach((el, k) => el.classList.toggle('now', k === this.i));

    const ans = this.$('answers');
    if (q.kind === 'number') this.renderKeypad(ans, true);
    else if (q.kind === 'steps') { this.renderKeypad(ans, false); this.focusSlot(); }
    else if (q.kind === 'text') this.renderText(ans);
    else {
      ans.className = `answers opts opts-${q.layout || 'grid'} n${q.options.length}`;
      ans.innerHTML = q.options.map((o) => `<button class="opt" data-value="${LH.U.esc(o.value)}">${o.html}</button>`).join('');
      ans.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => this.submit(b.dataset.value, b)));
    }
  }

  renderKeypad(ans, withDisplay) {
    ans.className = 'answers keypad-wrap';
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
    ans.innerHTML = `
      ${withDisplay ? `<div class="typed" data-el="typed" aria-live="polite">${this.q.unit ? '<span class="typed-val"><span class="typed-ph">?</span></span>' : '<span class="typed-ph">?</span>'}${this.q.unit ? `<span class="typed-unit">${LH.U.esc(this.q.unit)}</span>` : ''}</div>` : ''}
      <div class="keypad">${keys.map((k) => {
        if (k === 'del') return '<button class="key key-del" data-key="del" aria-label="Wissen">⌫</button>';
        if (k === 'ok') return '<button class="key key-ok" data-key="ok" aria-label="Klaar">✓</button>';
        return `<button class="key" data-key="${k}">${k}</button>`;
      }).join('')}</div>`;
    ans.querySelectorAll('[data-key]').forEach((b) => b.addEventListener('click', () => this.key(b.dataset.key)));
  }

  renderText(ans) {
    const q = this.q;
    ans.className = 'answers text-entry';
    const tiles = q.tiles || [];
    ans.innerHTML = `
      <div class="text-row">
        <input id="answer-text" class="text-input" data-el="text" type="text" autocomplete="off" autocapitalize="off"
          autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${LH.U.esc(q.placeholder || 'typ hier')}" aria-label="Jouw antwoord">
        <button class="key key-ok text-ok" data-act="text-ok" aria-label="Klaar">✓</button>
      </div>
      ${tiles.length ? `<div class="tiles ${q.tileMode === 'tokens' ? 'tiles-tokens' : ''}">
        ${tiles.map((t, i) => `<button class="tile" data-tile="${i}">${LH.U.esc(t)}</button>`).join('')}
        ${q.tileMode === 'tokens' ? '' : '<button class="tile tile-del" data-act="tile-del" aria-label="Laatste letter wissen">⌫</button>'}
      </div>` : ''}`;

    const input = this.$('text');
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); this.submitText(); } });
    ans.querySelector('[data-act="text-ok"]').addEventListener('click', () => this.submitText());
    ans.querySelectorAll('[data-tile]').forEach((b) => b.addEventListener('click', () => this.tapTile(b)));
    const del = ans.querySelector('[data-act="tile-del"]');
    if (del) del.addEventListener('click', () => this.tileDelete());
    // Zonder lettertegels mag het toetsenbord meteen open (behalve op een telefoon: dan bedekt het de vraag).
    if (!tiles.length && !LH.ProgressTransfer.isTouchDevice()) setTimeout(() => { try { input.focus(); } catch (e) { /* niets */ } }, 80);
  }

  /* ---------- lettertegels ---------- */
  tapTile(b) {
    if (this.locked) return;
    this.app.sound.click();
    const input = this.$('text');
    if (this.q.tileMode === 'tokens') {
      input.value = b.textContent;
      this.root.querySelectorAll('.tile').forEach((t) => t.classList.toggle('picked', t === b));
      return;
    }
    input.value += b.textContent;
    b.disabled = true;
    this.tileStack.push(b);
  }

  tileDelete() {
    if (this.locked) return;
    const input = this.$('text');
    if (!input.value) return;
    const last = input.value.slice(-1);
    input.value = input.value.slice(0, -1);
    const top = this.tileStack[this.tileStack.length - 1];
    if (top && top.textContent === last) { top.disabled = false; this.tileStack.pop(); }
  }

  resetTiles() {
    this.tileStack = [];
    this.root.querySelectorAll('[data-tile]').forEach((t) => { t.disabled = false; t.classList.remove('picked'); });
  }

  /* ---------- cijfertoetsen ---------- */
  key(k) {
    if (this.locked || !this.q) return;
    if (this.q.kind === 'steps') { this.stepKey(k); return; }
    if (this.q.kind !== 'number') return;
    this.app.sound.click();
    if (k === 'del') this.typed = this.typed.slice(0, -1);
    else if (k === 'ok') { if (this.typed) this.submit(this.typed, this.$('typed')); return; }
    else if (this.typed.length < 5) this.typed = (this.typed === '0' ? '' : this.typed) + k;
    this.showTyped();
  }

  showTyped() {
    const el = this.$('typed');
    if (!el) return;
    const v = this.typed ? LH.U.esc(this.typed) : '<span class="typed-ph">?</span>';
    const holder = el.querySelector('.typed-val');
    if (holder) holder.innerHTML = v; else el.innerHTML = v;
  }

  _onKey(e) {
    const inField = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
    if (!this.q || this.locked) {
      if (e.key === 'Enter' && !inField) { const n = this.root.querySelector('[data-act="next"]'); if (n) n.click(); }
      return;
    }
    if (inField) return;
    if (this.q.kind === 'number' || this.q.kind === 'steps') {
      if (/^[0-9]$/.test(e.key)) this.key(e.key);
      else if (e.key === 'Backspace') this.key('del');
      else if (e.key === 'Enter') this.key('ok');
    } else if (this.q.kind === 'choice' && /^[1-4]$/.test(e.key)) {
      const b = this.root.querySelectorAll('.opt')[Number(e.key) - 1];
      if (b && !b.disabled) b.click();
    }
  }

  /* ---------- invulvakjes (tussenstappen) ---------- */
  slots() { return Array.from(this.$('card').querySelectorAll('[data-slot]')); }
  slotEl(i) { return this.$('card').querySelector(`[data-slot="${i}"]`); }

  focusSlot() {
    this.slots().forEach((s) => s.classList.toggle('active', Number(s.dataset.slot) === this.step));
    const s = this.slotEl(this.step);
    if (s && !s.textContent) s.innerHTML = '';
  }

  stepKey(k) {
    const s = this.slotEl(this.step);
    if (!s) return;
    this.app.sound.click();
    const max = Math.max(2, String(this.q.steps[this.step].answer).length + 1);
    let v = this.typed;
    if (k === 'del') v = v.slice(0, -1);
    else if (k === 'ok') { if (v) this.checkStep(); return; }
    else if (v.length < max) v = (v === '0' ? '' : v) + k;
    this.typed = v;
    s.textContent = v;
  }

  checkStep() {
    const st = this.q.steps[this.step];
    const s = this.slotEl(this.step);
    const fb = this.$('feedback');
    if (String(Number(this.typed)) === String(Number(st.answer))) {
      s.classList.remove('active', 'wrong');
      s.classList.add('right');
      this.app.sound.tone(880, 0.1, 'triangle');
      fb.className = 'feedback';
      fb.innerHTML = '';
      this.advanceStep();
      return;
    }
    this.tries += 1;
    this.stepTries += 1;
    this.combo = 0;
    this.hideCombo();
    this.app.sound.oops();
    this.shake();
    if (this.stepTries < 2) {
      s.classList.add('wrong');
      fb.className = 'feedback try';
      fb.innerHTML = `<span class="fb-word">${LH.U.esc(st.hint || LH.U.pick(this.retry))}</span>`;
      this.typed = '';
      this.later(() => { if (!this.locked && this.slotEl(this.step) === s) { s.textContent = ''; s.classList.remove('wrong'); } }, 500);
      return;
    }
    // twee keer fout bij dit vakje: we tonen het en gaan verder
    s.textContent = st.answer;
    s.classList.remove('active', 'wrong');
    s.classList.add('shown');
    this.revealed += 1;
    fb.className = 'feedback try';
    fb.innerHTML = `<span class="fb-word">Hier moest ${LH.U.esc(st.answer)} staan. Verder!</span>`;
    this.advanceStep();
  }

  /** Vult elementen met data-echo="i" met het antwoord van vakje i (handig bij tussenstappen). */
  echo(i) {
    const v = this.q.steps[i].answer;
    this.$('card').querySelectorAll(`[data-echo="${i}"]`).forEach((el) => { el.textContent = v; el.classList.add('echoed'); });
  }

  advanceStep() {
    this.echo(this.step);
    this.step += 1;
    this.stepTries = 0;
    this.typed = '';
    if (this.step < this.q.steps.length) { this.focusSlot(); return; }
    if (this.revealed) this.fail();
    else this.succeed(null);
  }

  /* ---------- zelf getypt antwoord ---------- */
  submitText() {
    if (this.locked) return;
    const q = this.q;
    const input = this.$('text');
    const raw = input.value;
    if (!LH.U.norm(raw)) { input.focus(); return; }
    const drop = !!q.ignoreArticle;
    const given = LH.U.norm(raw, drop);
    const wanted = [q.answer, ...(q.accept || [])].map((a) => LH.U.norm(a, drop));
    const flat = (x) => x.replace(/ /g, '');
    if (wanted.includes(given) || wanted.map(flat).includes(flat(given))) { input.blur(); this.succeed(input); return; }

    const near = given.length >= 4 && wanted.some((w) => LH.U.distance(given, w) === 1);
    this.tries += 1;
    this.combo = 0;
    this.hideCombo();
    this.app.sound.oops();
    this.shake();
    if (this.tries === 1) {
      const fb = this.$('feedback');
      fb.className = 'feedback try';
      fb.innerHTML = `<span class="fb-word">${near ? 'Bijna! Eén letter klopt niet.' : LH.U.pick(this.retry)}</span>`;
      if (!near) { input.value = ''; this.resetTiles(); }
      return;
    }
    input.blur();
    input.disabled = true;
    this.fail();
  }

  /* ---------- nakijken ---------- */
  submit(value, el) {
    if (this.locked) return;
    const q = this.q;
    if (String(value) === String(q.answer)) { this.succeed(el); return; }

    this.tries += 1;
    this.combo = 0;
    this.hideCombo();
    this.app.sound.oops();
    this.shake();
    if (this.tries === 1) {
      const fb = this.$('feedback');
      fb.className = 'feedback try';
      fb.innerHTML = `<span class="fb-word">${LH.U.pick(this.retry)}</span>`;
      if (q.kind === 'number') { this.typed = ''; this.showTyped(); }
      else if (el) { el.classList.add('is-wrong'); el.disabled = true; }
      return;
    }
    if (q.kind === 'choice') {
      this.root.querySelectorAll('.opt').forEach((b) => {
        if (b.dataset.value === String(q.answer)) b.classList.add('is-right');
        else b.disabled = true;
      });
      if (el) el.classList.add('is-wrong');
    }
    this.fail();
  }

  shake() {
    const card = this.$('card');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }

  succeed(el) {
    this.locked = true;
    const q = this.q;
    const card = this.$('card');
    const fb = this.$('feedback');
    const stats = this.app.profile.topic(this.topic.id);
    const first = this.tries === 0;
    const fast = first && performance.now() - this.t0 < this.lightningMs();
    const fillBonus = q.kind !== 'choice' && first ? 1 : 0;
    const gain = (fast ? 2 : 1) + fillBonus;
    this.stars += gain;
    if (fast) this.lightning += 1;
    if (first) this.combo += 1;
    if (q.kind !== 'choice') this.filled += 1;
    if (q.kind === 'text') this.typedWords += 1;
    stats.answered += 1;
    if (first) stats.correct += 1;
    this.app.profile.data.bestCombo = Math.max(this.app.profile.data.bestCombo, this.combo);
    this.results.push(first ? 'ok' : 'retry');

    if (el) el.classList.add('is-right');
    card.classList.add('win');
    this.$('zap').classList.add('gone');
    fb.className = 'feedback good';
    const tags = [];
    if (fast) tags.push('<span class="fb-zap">⚡ Bliksemsnel!</span>');
    if (fillBonus) tags.push('<span class="fb-fill">✏️ Zelf ingevuld!</span>');
    fb.innerHTML = `<span class="fb-word">${LH.U.pick(this.praise)}</span><span class="fb-plus">+${gain} ⭐</span>${tags.join('')}`;
    if (fast) this.app.sound.lightning(); else this.app.sound.correct();
    this.app.confetti.fromElement(el || card, fast ? 36 : 22);
    this.bumpStars();
    this.showCombo();
    this.markPorthole('ok');
    this.i += 1;
    this.later(() => this.next(), q.kind === 'steps' ? 1500 : 1250);
  }

  /** Niet gelukt: rustig het juiste antwoord en de uitleg tonen. */
  fail() {
    this.locked = true;
    const q = this.q;
    const stats = this.app.profile.topic(this.topic.id);
    stats.answered += 1;
    this.results.push('miss');
    this.$('zap').classList.add('gone');
    const fb = this.$('feedback');
    fb.className = 'feedback learn';
    fb.innerHTML = `
      <div class="learn-head">Zo zit het: <span class="learn-answer">${q.answerHtml || LH.U.esc(q.answer)}</span></div>
      <p class="learn-text">${LH.U.esc(LH.U.tidy(q.explain))}</p>
      <button class="btn btn-go" data-act="next">Verder ➜</button>`;
    this.markPorthole('miss');
    this.i += 1;
    const btn = fb.querySelector('[data-act="next"]');
    btn.addEventListener('click', () => { this.app.sound.click(); this.next(); });
    try { btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* niets */ }
  }

  markPorthole(state) {
    const el = this.root.querySelector(`[data-ph="${this.i}"]`);
    if (el) { el.classList.remove('now'); el.classList.add(state); }
  }

  bumpStars() {
    const s = this.$('stars');
    s.textContent = this.stars;
    s.parentElement.classList.remove('bump');
    void s.parentElement.offsetWidth;
    s.parentElement.classList.add('bump');
  }

  showCombo() {
    if (this.combo < 3) return;
    const c = this.$('combo');
    c.textContent = `🔥 ${this.combo} op rij!`;
    c.hidden = false;
    c.classList.remove('pop');
    void c.offsetWidth;
    c.classList.add('pop');
  }

  hideCombo() { this.$('combo').hidden = true; }

  /* ---------- einde van de ronde ---------- */
  finish() {
    const app = this.app;
    const p = app.profile;
    const before = p.levelInfo();
    const firstOk = this.results.filter((r) => r === 'ok').length;
    const perfect = firstOk === this.total;
    const bonus = perfect ? 3 : 0;

    p.data.stars += this.stars + bonus;
    p.data.rounds += 1;
    p.data.lightning += this.lightning;
    p.data.filled = (p.data.filled || 0) + this.filled;
    p.data.typedWords = (p.data.typedWords || 0) + this.typedWords;
    if (perfect) p.data.perfectRounds += 1;

    let topicChange = null;
    if (this.topicId === 'mix') {
      p.data.mixRounds += 1;
    } else {
      const st = p.topic(this.topicId);
      st.rounds += 1;
      if (perfect) st.perfect += 1;
      if (firstOk >= 4 && st.level < 3) { st.level += 1; topicChange = 'up'; }
      else if (firstOk <= 1 && st.level > 1) { st.level -= 1; topicChange = 'down'; }
    }

    p.markPlayedToday();
    const loot = app.stickers.draw(p);
    const badges = app.badges.award(p);
    const after = p.levelInfo();
    p.save();

    app.go('reward', {
      topicId: this.topicId,
      results: this.results.slice(),
      stars: this.stars,
      bonus,
      perfect,
      firstOk,
      loot,
      badges,
      rankUp: after.index > before.index ? after : null,
      topicChange,
      topicLevel: this.topicId === 'mix' ? null : p.topic(this.topicId).level
    });
  }
};
