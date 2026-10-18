/* Een ronde van 5 korte vragen. Snel antwoorden geeft een bliksem-ster. */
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

  lightningMs() { return this.q.kind === 'number' ? 12000 : 8000; }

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
    this.render();
    this.t0 = performance.now();
  }

  render() {
    const q = this.q;
    const card = this.$('card');
    card.classList.remove('enter', 'shake', 'win');
    void card.offsetWidth;
    card.classList.add('enter');

    this.$('chip').innerHTML = `<span aria-hidden="true">${this.topic.icon}</span> ${LH.U.esc(this.topic.name)}`;
    this.$('prompt').innerHTML = q.prompt;
    this.$('visual').innerHTML = q.visual || '';
    this.$('visual').hidden = !q.visual;
    this.$('feedback').innerHTML = '';
    this.$('feedback').className = 'feedback';

    const zap = this.$('zap');
    zap.classList.remove('run', 'gone');
    zap.style.setProperty('--zap-ms', this.lightningMs() + 'ms');
    void zap.offsetWidth;
    zap.classList.add('run');

    this.root.querySelectorAll('.ph').forEach((el, k) => {
      el.classList.toggle('now', k === this.i);
    });

    const ans = this.$('answers');
    if (q.kind === 'number') {
      ans.className = 'answers keypad-wrap';
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
      ans.innerHTML = `
        <div class="typed" data-el="typed" aria-live="polite"><span class="typed-ph">?</span></div>
        <div class="keypad">${keys.map((k) => {
          if (k === 'del') return '<button class="key key-del" data-key="del" aria-label="Wissen">⌫</button>';
          if (k === 'ok') return '<button class="key key-ok" data-key="ok" aria-label="Klaar">✓</button>';
          return `<button class="key" data-key="${k}">${k}</button>`;
        }).join('')}</div>`;
      ans.querySelectorAll('[data-key]').forEach((b) => b.addEventListener('click', () => this.key(b.dataset.key)));
    } else {
      ans.className = `answers opts opts-${q.layout || 'grid'} n${q.options.length}`;
      ans.innerHTML = q.options.map((o) => `<button class="opt" data-value="${LH.U.esc(o.value)}">${o.html}</button>`).join('');
      ans.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => this.submit(b.dataset.value, b)));
    }
  }

  /* ---------- cijfertoetsen ---------- */
  key(k) {
    if (this.locked || !this.q || this.q.kind !== 'number') return;
    this.app.sound.click();
    if (k === 'del') this.typed = this.typed.slice(0, -1);
    else if (k === 'ok') { if (this.typed) this.submit(this.typed, this.$('typed')); return; }
    else if (this.typed.length < 4) this.typed = (this.typed === '0' ? '' : this.typed) + k;
    this.showTyped();
  }

  showTyped() {
    const el = this.$('typed');
    if (el) el.innerHTML = this.typed ? LH.U.esc(this.typed) : '<span class="typed-ph">?</span>';
  }

  _onKey(e) {
    if (!this.q || this.locked) {
      if (e.key === 'Enter') { const n = this.root.querySelector('[data-act="next"]'); if (n) n.click(); }
      return;
    }
    if (this.q.kind === 'number') {
      if (/^[0-9]$/.test(e.key)) this.key(e.key);
      else if (e.key === 'Backspace') this.key('del');
      else if (e.key === 'Enter') this.key('ok');
    } else if (/^[1-4]$/.test(e.key)) {
      const b = this.root.querySelectorAll('.opt')[Number(e.key) - 1];
      if (b && !b.disabled) b.click();
    }
  }

  /* ---------- antwoord nakijken ---------- */
  submit(value, el) {
    if (this.locked) return;
    const q = this.q;
    const ok = String(value) === String(q.answer);
    const stats = this.app.profile.topic(this.topic.id);
    const card = this.$('card');
    const fb = this.$('feedback');

    if (ok) {
      this.locked = true;
      const first = this.tries === 0;
      const fast = first && performance.now() - this.t0 < this.lightningMs();
      const gain = fast ? 2 : 1;
      this.stars += gain;
      if (fast) this.lightning += 1;
      if (first) this.combo += 1;
      stats.answered += 1;
      if (first) stats.correct += 1;
      this.app.profile.data.bestCombo = Math.max(this.app.profile.data.bestCombo, this.combo);
      this.results.push(first ? 'ok' : 'retry');

      if (el) el.classList.add('is-right');
      card.classList.add('win');
      this.$('zap').classList.add('gone');
      fb.className = 'feedback good';
      fb.innerHTML = `<span class="fb-word">${LH.U.pick(this.praise)}</span>${fast ? '<span class="fb-zap">⚡ Bliksemsnel! +2</span>' : '<span class="fb-plus">+1 ⭐</span>'}`;
      if (fast) this.app.sound.lightning(); else this.app.sound.correct();
      this.app.confetti.fromElement(el || card, fast ? 36 : 22);
      this.bumpStars();
      this.showCombo();
      this.markPorthole('ok');
      this.i += 1;
      this.later(() => this.next(), 1250);
      return;
    }

    this.tries += 1;
    this.combo = 0;
    this.hideCombo();
    this.app.sound.oops();
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');

    if (this.tries === 1) {
      fb.className = 'feedback try';
      fb.innerHTML = `<span class="fb-word">${LH.U.pick(this.retry)}</span>`;
      if (q.kind === 'number') { this.typed = ''; this.showTyped(); }
      else if (el) { el.classList.add('is-wrong'); el.disabled = true; }
      return;
    }

    // tweede fout: toon het juiste antwoord rustig, met uitleg
    this.locked = true;
    stats.answered += 1;
    this.results.push('miss');
    this.$('zap').classList.add('gone');
    if (q.kind !== 'number') {
      this.root.querySelectorAll('.opt').forEach((b) => {
        if (b.dataset.value === String(q.answer)) b.classList.add('is-right');
        else b.disabled = true;
      });
      if (el) el.classList.add('is-wrong');
    }
    fb.className = 'feedback learn';
    fb.innerHTML = `
      <div class="learn-head">Zo zit het: <span class="learn-answer">${q.answerHtml || LH.U.esc(q.answer)}</span></div>
      <p class="learn-text">${LH.U.esc(q.explain || '')}</p>
      <button class="btn btn-go" data-act="next">Verder ➜</button>`;
    this.markPorthole('miss');
    this.i += 1;
    fb.querySelector('[data-act="next"]').addEventListener('click', () => { this.app.sound.click(); this.next(); });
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
