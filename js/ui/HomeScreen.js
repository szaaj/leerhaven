/* Startscherm: de kaart met eilanden (onderwerpen), sterren, rang en dagdoel. */
LH.HomeScreen = class HomeScreen {
  constructor(app) { this.app = app; }

  levelStars(level) {
    let s = '';
    for (let i = 1; i <= 3; i++) s += `<span class="lvl-star ${i <= level ? 'on' : ''}">★</span>`;
    return `<span class="lvl" aria-label="niveau ${level} van 3">${s}</span>`;
  }

  island(t) {
    const p = this.app.profile;
    const st = p.topic(t.id);
    const hasBadge = p.hasBadge('onderwerp-' + t.id);
    return `
      <button class="island tone-${t.tone}" data-topic="${t.id}">
        <span class="isle-icon" aria-hidden="true">${t.icon}</span>
        <span class="isle-text">
          <span class="isle-name">${LH.U.esc(t.name)}</span>
          <span class="isle-short">${LH.U.esc(t.short)}</span>
        </span>
        <span class="isle-foot">${this.levelStars(st.level)}<span class="isle-rounds">${st.rounds ? st.rounds + (st.rounds === 1 ? ' ronde' : ' rondes') : 'Nieuw!'}</span>${hasBadge ? `<span class="isle-badge" title="${LH.U.esc(t.badge.name)}">${t.badge.icon}</span>` : ''}</span>
      </button>`;
  }

  groupIcon(name) {
    return { Getallenkennis: '🔢', Bewerkingen: '➕', 'Meten en meetkunde': '📐', Nederlands: '📖' }[name] || '⭐';
  }

  enter(root) {
    const app = this.app;
    const p = app.profile;
    const lv = p.levelInfo();
    const streak = p.currentStreak();
    const today = p.todayRounds();
    const goal = LH.Profile.DAILY_GOAL;
    let shells = '';
    for (let i = 0; i < goal; i++) shells += `<span class="shell ${i < today ? 'on' : ''}" aria-hidden="true">🐚</span>`;

    let groups = '';
    for (const [name, topics] of app.registry.groups()) {
      const soon = name === 'Nederlands'
        ? `<div class="island soon" aria-hidden="true"><span class="isle-icon">🌱</span><span class="isle-text"><span class="isle-name">Binnenkort</span><span class="isle-short">Het volgende thema van school</span></span></div>`
        : '';
      groups += `
        <section class="group">
          <h2 class="group-title"><span class="group-icon" aria-hidden="true">${this.groupIcon(name)}</span>${LH.U.esc(name)}</h2>
          <div class="islands">${topics.map((t) => this.island(t)).join('')}${soon}</div>
        </section>`;
    }

    root.innerHTML = `
      <div class="screen home">
        <header class="hero">
          <div class="hero-in">
            <div class="hello">
              <p class="eyebrow">Rajae's Leerhaven</p>
              <h1>Hoi ${LH.U.esc(p.name)}!</h1>
              <p class="sub">Kies een eiland. Elke ronde duurt maar 5 vragen. Bij ✏️ vul je zelf in: dat geeft een extra ster!</p>
            </div>
            <div class="rank-card">
              <div class="rank-top">
                <span class="rank-icon" aria-hidden="true">${lv.icon}</span>
                <div class="rank-text">
                  <span class="rank-label">Jouw rang</span>
                  <b class="rank-name">${lv.name}</b>
                </div>
                <span class="star-chip" aria-label="${p.stars} sterren">⭐ ${p.stars}</span>
              </div>
              <div class="xp" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(lv.progress * 100)}"><i style="width:${Math.round(lv.progress * 100)}%"></i></div>
              <small class="rank-next">${lv.next ? `Nog ${lv.toGo} sterren tot ${lv.next.name} ${lv.next.icon}` : 'Je bent de baas van de zee!'}</small>
            </div>
          </div>
        </header>

        <div class="home-body">
          <div class="today-row">
            <div class="daygoal">
              <span class="daygoal-label">Dagdoel</span>
              <span class="shells">${shells}</span>
              <span class="daygoal-text">${today >= goal ? 'Gehaald! Super!' : `${today} van ${goal} rondes`}</span>
            </div>
            <div class="streak ${streak ? 'on' : ''}">
              <span aria-hidden="true">🔥</span>
              <span>${streak ? `${streak} ${streak === 1 ? 'dag' : 'dagen'} op rij` : 'Start je reeks'}</span>
            </div>
          </div>

          <button class="mix-card" data-topic="mix">
            <span class="mix-dice" aria-hidden="true">🎲</span>
            <span class="mix-text"><b>Verrassingsronde</b><span>Van elk eiland een vraag</span></span>
            <span class="mix-go" aria-hidden="true">Start ➜</span>
          </button>

          ${groups}

          <nav class="toolbar">
            <button class="btn btn-soft" data-act="album">🏅 Mijn badges en stickers</button>
            <button class="btn btn-ghost" data-act="sound" aria-pressed="${p.data.sound}">${p.data.sound ? '🔊 Geluid aan' : '🔈 Geluid uit'}</button>
          </nav>
        </div>
      </div>`;

    root.querySelectorAll('[data-topic]').forEach((b) => {
      b.addEventListener('click', () => {
        app.sound.click();
        app.go('round', { topicId: b.dataset.topic });
      });
    });
    root.querySelector('[data-act="album"]').addEventListener('click', () => { app.sound.click(); app.go('album'); });
    const sb = root.querySelector('[data-act="sound"]');
    sb.addEventListener('click', () => {
      const on = app.toggleSound();
      sb.textContent = on ? '🔊 Geluid aan' : '🔈 Geluid uit';
      sb.setAttribute('aria-pressed', String(on));
    });
  }
};
