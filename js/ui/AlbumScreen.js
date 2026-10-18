/* Schatkamer: badges, stickeralbum en een overzicht voor de ouders. */
LH.AlbumScreen = class AlbumScreen {
  constructor(app) { this.app = app; }

  enter(root) {
    const app = this.app;
    const p = app.profile;
    const lv = p.levelInfo();

    const badges = app.badges.list.map((b) => {
      const got = p.hasBadge(b.id);
      return `
        <div class="badge-tile ${got ? 'got' : 'locked'}">
          <span class="medal"><span>${got ? b.icon : '?'}</span></span>
          <b class="badge-name">${LH.U.esc(b.name)}</b>
          <small class="badge-goal">${got ? 'Verdiend!' : LH.U.esc(b.goal)}</small>
        </div>`;
    }).join('');

    const stickers = app.stickers.list.map((s) => {
      const n = p.data.stickers[s.id] || 0;
      return `<div class="sticker-slot ${n ? 'got' : ''}" title="${n ? LH.U.esc(s.name) : 'Nog te vinden'}">
        <span class="sticker">${n ? s.icon : ''}</span>${n > 1 ? `<span class="sticker-count">×${n}</span>` : ''}
      </div>`;
    }).join('');

    const rows = app.registry.all().map((t) => {
      const st = p.topic(t.id);
      const pct = st.answered ? Math.round((st.correct / st.answered) * 100) : null;
      return `<tr><td>${t.icon} ${LH.U.esc(t.name)}</td><td class="num">${st.level}</td><td class="num">${st.rounds}</td><td class="num">${st.answered}</td><td class="num">${pct === null ? '–' : pct + '%'}</td></tr>`;
    }).join('');

    const gotBadges = p.data.badges.length;
    root.innerHTML = `
      <div class="screen album">
        <header class="album-top">
          <button class="btn btn-soft" data-act="back">← Kaart</button>
          <h1>Mijn schatkamer</h1>
        </header>

        <div class="album-stats">
          <div class="stat"><span class="stat-num">⭐ ${p.stars}</span><span class="stat-label">sterren</span></div>
          <div class="stat"><span class="stat-num">${lv.icon} ${lv.name}</span><span class="stat-label">rang</span></div>
          <div class="stat"><span class="stat-num">🏅 ${gotBadges}/${app.badges.list.length}</span><span class="stat-label">badges</span></div>
          <div class="stat"><span class="stat-num">🐚 ${p.stickerCount()}/${app.stickers.list.length}</span><span class="stat-label">stickers</span></div>
        </div>

        <section class="album-section">
          <h2>Badges</h2>
          <div class="badge-grid">${badges}</div>
        </section>

        <section class="album-section">
          <h2>Stickeralbum</h2>
          <div class="sticker-grid">${stickers}</div>
        </section>

        <section class="album-section transfer">
          <h2>Schatten bewaren</h2>
          <p class="transfer-intro">Bewaar je voortgang in een bestand. Zo kun je op een andere telefoon of computer verder spelen.</p>
          <div class="transfer-actions">
            <button class="btn btn-go" data-act="save">⬇️ Bewaar voortgang</button>
            <label class="btn btn-soft file-btn">⬆️ Laad voortgang
              <input type="file" id="progress-file" accept=".json,application/json" data-el="file">
            </label>
          </div>
          <div class="transfer-status" data-el="status" role="status" aria-live="polite"></div>
          <div class="import-confirm" data-el="import-confirm" hidden>
            <p><b>Gevonden:</b> <span data-el="import-summary"></span></p>
            <p>Je huidige voortgang (${p.stars} sterren) wordt hierdoor vervangen.</p>
            <div class="transfer-actions">
              <button class="btn btn-go" data-act="import-yes">Ja, laad dit</button>
              <button class="btn btn-soft" data-act="import-no">Nee</button>
            </div>
          </div>
          <details class="code-box">
            <summary>Lukt het bestand niet? Gebruik een code</summary>
            <p>Kopieer de code en plak ze op het andere toestel, bijvoorbeeld via een berichtje aan jezelf.</p>
            <div class="transfer-actions">
              <button class="btn btn-soft" data-act="copy-code">📋 Kopieer mijn code</button>
            </div>
            <textarea id="progress-code-out" class="code-area" data-el="code-out" rows="3" readonly hidden></textarea>
            <label class="code-label" for="progress-code-in">Code van een ander toestel plakken:</label>
            <textarea id="progress-code-in" class="code-area" data-el="code-in" rows="3" placeholder="LH1:…"></textarea>
            <div class="transfer-actions">
              <button class="btn btn-soft" data-act="load-code">Laad code</button>
            </div>
          </details>
        </section>

        <details class="parents">
          <summary>Voor ouders</summary>
          <p>Elke ronde heeft 5 vragen. Na 4 of 5 juiste antwoorden bij de eerste poging gaat het niveau van dat eiland omhoog (max. 3). Bij 0 of 1 juist zakt het niveau één stap. Alles wordt alleen in deze browser bewaard.</p>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Eiland</th><th>Niveau</th><th>Rondes</th><th>Vragen</th><th>Meteen juist</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          <p class="parents-meta">Totaal ${p.data.rounds} rondes, ${p.data.perfectRounds} zonder fout. Langste reeks: ${p.data.streak.best} ${p.data.streak.best === 1 ? 'dag' : 'dagen'}.</p>
          <div class="reset-zone">
            <button class="btn btn-ghost" data-act="reset">Alles opnieuw beginnen</button>
            <div class="reset-confirm" data-el="confirm" hidden>
              <span>Alle sterren, stickers en badges worden gewist.</span>
              <button class="btn btn-danger" data-act="reset-yes">Ja, wis alles</button>
              <button class="btn btn-soft" data-act="reset-no">Nee</button>
            </div>
          </div>
        </details>
      </div>`;

    const confirm = root.querySelector('[data-el="confirm"]');
    root.querySelector('[data-act="back"]').addEventListener('click', () => { app.sound.click(); app.go('home'); });
    root.querySelector('[data-act="reset"]').addEventListener('click', () => { confirm.hidden = false; });
    root.querySelector('[data-act="reset-no"]').addEventListener('click', () => { confirm.hidden = true; });
    root.querySelector('[data-act="reset-yes"]').addEventListener('click', () => { p.reset(); app.go('home'); });

    this.bindTransfer(root);
  }

  /* ---------- voortgang bewaren en terugzetten ---------- */
  bindTransfer(root) {
    const app = this.app;
    const tx = new LH.ProgressTransfer(app.profile);
    const $ = (n) => root.querySelector(`[data-el="${n}"]`);
    const status = $('status');
    const confirmBox = $('import-confirm');
    let pending = null;

    const say = (text, kind = 'info') => {
      status.textContent = text;
      status.className = 'transfer-status ' + kind;
    };
    const ask = (obj) => {
      pending = obj;
      $('import-summary').textContent = LH.ProgressTransfer.summary(obj);
      confirmBox.hidden = false;
      say('');
      confirmBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };

    root.querySelector('[data-act="save"]').addEventListener('click', async () => {
      app.sound.click();
      try {
        const how = await tx.saveFile();
        if (how === 'shared') say('Bewaard! Kies op het andere toestel "Laad voortgang".', 'good');
        else if (how === 'downloaded') say(`Bestand ${tx.fileName()} staat bij je downloads.`, 'good');
        else say('Niet bewaard.');
      } catch (e) {
        say('Bewaren lukte niet hier. Gebruik de code hieronder.', 'bad');
      }
    });

    $('file').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try { ask(await tx.readFile(file)); }
      catch (err) { say(err.message, 'bad'); }
    });

    root.querySelector('[data-act="import-yes"]').addEventListener('click', () => {
      if (!pending) return;
      try {
        app.profile.importData(pending);
        app.sound.badge();
        app.confetti.burst();
        app.go('album');
      } catch (err) { say(err.message, 'bad'); }
    });
    root.querySelector('[data-act="import-no"]').addEventListener('click', () => {
      pending = null;
      confirmBox.hidden = true;
      say('Er is niets veranderd.');
    });

    root.querySelector('[data-act="copy-code"]').addEventListener('click', () => {
      const out = $('code-out');
      out.value = tx.toCode();
      out.hidden = false;
      const fallback = () => { out.focus(); out.select(); say('Selecteer de code en kopieer ze.', 'info'); };
      try {
        navigator.clipboard.writeText(out.value)
          .then(() => say('Code gekopieerd! Plak ze op het andere toestel.', 'good'))
          .catch(fallback);
      } catch (e) { fallback(); }
    });

    root.querySelector('[data-act="load-code"]').addEventListener('click', () => {
      try { ask(tx.fromCode($('code-in').value)); }
      catch (err) { say(err.message, 'bad'); }
    });
  }
};
