/* Na elke ronde: sterren, de schatkist met een sticker, nieuwe badges en soms een beweegpauze. */
LH.RewardScreen = class RewardScreen {
  constructor(app) {
    this.app = app;
    this.moves = [
      'Spring 5 keer zo hoog als je kunt!',
      'Draai 3 rondjes als een ballerina.',
      'Doe 5 sterrensprongen.',
      'Rek je uit tot aan de wolken. Tel tot 5.',
      'Sta 10 tellen op één been, zoals een flamingo.',
      'Zwem met je armen alsof je in de zee bent. Tel tot 10.'
    ];
  }

  enter(root, r) {
    const app = this.app;
    this.timers = [];
    const meta = app.topicMeta(r.topicId);
    const title = r.perfect ? 'Perfect! Geen enkele fout!' : r.firstOk >= 3 ? `Goed gedaan, ${app.profile.name}!` : 'Knap dat je doorzet!';
    const icons = { ok: '⭐', retry: '👍', miss: '💪' };
    const row = r.results.map((x) => `<span class="ph big ${x === 'miss' ? 'miss' : 'ok'}">${icons[x]}</span>`).join('');
    const today = app.profile.todayRounds();
    const pause = today > 0 && today % 3 === 0;

    root.innerHTML = `
      <div class="screen reward tone-${meta.tone}">
        <div class="reward-card">
          <p class="eyebrow">${meta.icon} ${LH.U.esc(meta.name)}</p>
          <h1 class="reward-title">${title}</h1>
          <div class="result-row">${row}</div>
          <p class="earned"><span class="earned-num" data-el="count">0</span> sterren verdiend${r.bonus ? ` <span class="bonus">+${r.bonus} bonus voor perfect</span>` : ''}</p>

          <button class="chest" data-el="chest" aria-label="Open de schatkist">
            <span class="chest-lid"></span>
            <span class="chest-box"><span class="chest-lock"></span></span>
            <span class="chest-glow"></span>
          </button>
          <p class="chest-hint" data-el="hint">Tik op de schatkist!</p>

          <div class="loot" data-el="loot" hidden>
            <span class="sticker">${r.loot.sticker.icon}</span>
            <span class="loot-text">${r.loot.isNew ? 'Nieuwe sticker:' : 'Nog een sticker:'} <b>${LH.U.esc(r.loot.sticker.name)}</b></span>
          </div>

          <div class="extras" data-el="extras" hidden>
            ${r.rankUp ? `<div class="extra rank-up"><span class="extra-icon">${r.rankUp.icon}</span><span>Nieuwe rang: <b>${r.rankUp.name}</b>!</span></div>` : ''}
            ${r.topicChange === 'up' ? `<div class="extra level-up"><span class="extra-icon">🚀</span><span>Dit eiland wordt moeilijker: niveau ${r.topicLevel}!</span></div>` : ''}
            ${r.topicChange === 'down' ? `<div class="extra level-soft"><span class="extra-icon">🌤️</span><span>We oefenen even wat makkelijker. Jij kan dit!</span></div>` : ''}
            ${r.badges.map((b) => `<div class="extra badge-new"><span class="medal small"><span>${b.icon}</span></span><span>Nieuwe badge: <b>${LH.U.esc(b.name)}</b></span></div>`).join('')}
          </div>

          ${pause ? `<div class="pause-card"><b>Beweegpauze!</b><span>${LH.U.pick(this.moves)}</span></div>` : ''}

          <div class="actions">
            <button class="btn btn-go btn-big" data-act="again">Nog een ronde ➜</button>
            <button class="btn btn-soft" data-act="home">Naar de kaart</button>
          </div>
        </div>
      </div>`;

    const $ = (n) => root.querySelector(`[data-el="${n}"]`);
    const total = r.stars + r.bonus;
    this.countUp($('count'), total);

    const chest = $('chest');
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      chest.classList.add('open');
      chest.setAttribute('aria-label', 'Schatkist is open');
      $('hint').hidden = true;
      app.sound.chest();
      app.confetti.fromElement(chest, 80);
      this.later(() => { $('loot').hidden = false; }, 350);
      if (r.badges.length || r.rankUp || r.topicChange) {
        this.later(() => {
          $('extras').hidden = false;
          if (r.badges.length || r.rankUp) { app.sound.badge(); app.confetti.burst(window.innerWidth / 2, window.innerHeight / 2, 70); }
        }, 900);
      }
    };
    chest.addEventListener('click', open);
    root.querySelector('[data-act="again"]').addEventListener('click', () => { open(); app.sound.click(); app.go('round', { topicId: r.topicId }); });
    root.querySelector('[data-act="home"]').addEventListener('click', () => { app.sound.click(); app.go('home'); });
  }

  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); }

  countUp(el, target) {
    if (LH.U.reducedMotion() || target <= 0) { el.textContent = target; return; }
    let n = 0;
    const step = () => {
      n += 1;
      el.textContent = n;
      if (n < target) this.later(step, 70);
    };
    this.later(step, 200);
  }

  leave() { (this.timers || []).forEach(clearTimeout); }
};
