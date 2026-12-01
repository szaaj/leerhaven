/* Alles wat Rajae verdient en leert: sterren, niveaus, stickers, badges en dagen op rij. */
LH.Profile = class Profile {
  static LEVELS = [
    { min: 0, name: 'Matroos', icon: '⚓' },
    { min: 25, name: 'Kadet', icon: '🧭' },
    { min: 70, name: 'Stuurvrouw', icon: '🛞' },
    { min: 150, name: 'Kapitein', icon: '🧢' },
    { min: 280, name: 'Admiraal', icon: '🎖️' },
    { min: 450, name: 'Zeekoningin', icon: '👑' }
  ];

  static DAILY_GOAL = 3;

  constructor(storage) {
    this.storage = storage;
    this.data = Object.assign(Profile.defaults(), storage.load() || {});
  }

  static defaults() {
    return {
      name: 'Rajae',
      stars: 0,
      rounds: 0,
      perfectRounds: 0,
      bestCombo: 0,
      lightning: 0,
      mixRounds: 0,
      filled: 0,
      typedWords: 0,
      topics: {},
      stickers: {},
      badges: [],
      streak: { last: null, days: 0, best: 0 },
      today: { date: null, rounds: 0 },
      sound: true
    };
  }

  save() { this.storage.save(this.data); }

  reset() {
    const sound = this.data.sound;
    this.data = Profile.defaults();
    this.data.sound = sound;
    this.save();
  }

  /** Alle voortgang als gewoon object, om te bewaren in een bestand. */
  exportData() {
    return { app: 'rajae-leerhaven', version: 1, savedAt: new Date().toISOString(), data: this.data };
  }

  /** Controleert een bewaard bestand zonder iets te veranderen. Geeft de gegevens terug of gooit een fout. */
  static validate(obj) {
    if (!obj || obj.app !== 'rajae-leerhaven' || !obj.data || typeof obj.data !== 'object') {
      throw new Error('Dit is geen voortgangsbestand van de Leerhaven.');
    }
    const d = obj.data;
    if (typeof d.stars !== 'number' || typeof d.topics !== 'object' || !Array.isArray(d.badges)) {
      throw new Error('Het bestand is beschadigd of onvolledig.');
    }
    return obj;
  }

  importData(obj) {
    Profile.validate(obj);
    const sound = this.data.sound;
    const merged = Object.assign(Profile.defaults(), obj.data);
    merged.streak = Object.assign(Profile.defaults().streak, obj.data.streak || {});
    merged.today = Object.assign(Profile.defaults().today, obj.data.today || {});
    merged.sound = sound;
    this.data = merged;
    this.save();
  }

  get name() { return this.data.name; }
  get stars() { return this.data.stars; }

  topic(id) {
    if (!this.data.topics[id]) {
      this.data.topics[id] = { level: 1, rounds: 0, answered: 0, correct: 0, perfect: 0 };
    }
    return this.data.topics[id];
  }

  levelInfo(stars = this.data.stars) {
    const L = Profile.LEVELS;
    let i = 0;
    while (i + 1 < L.length && stars >= L[i + 1].min) i++;
    const cur = L[i];
    const next = L[i + 1] || null;
    const progress = next ? (stars - cur.min) / (next.min - cur.min) : 1;
    return { index: i, name: cur.name, icon: cur.icon, next, toGo: next ? next.min - stars : 0, progress };
  }

  todayRounds() {
    const t = LH.U.todayKey();
    return this.data.today.date === t ? this.data.today.rounds : 0;
  }

  /** Houdt de dagen-op-rij bij. Geeft true terug als dit de eerste ronde van vandaag is. */
  markPlayedToday() {
    const t = LH.U.todayKey();
    const s = this.data.streak;
    let first = false;
    if (s.last !== t) {
      first = true;
      const gap = s.last ? LH.U.daysBetween(s.last, t) : null;
      s.days = gap === 1 ? s.days + 1 : 1;
      s.last = t;
      s.best = Math.max(s.best, s.days);
    }
    if (this.data.today.date !== t) this.data.today = { date: t, rounds: 0 };
    this.data.today.rounds += 1;
    return first;
  }

  /** Telt de dagen-op-rij alleen als ze nog lopen (vandaag of gisteren gespeeld). */
  currentStreak() {
    const s = this.data.streak;
    if (!s.last) return 0;
    const gap = LH.U.daysBetween(s.last, LH.U.todayKey());
    return gap <= 1 ? s.days : 0;
  }

  addSticker(id) { this.data.stickers[id] = (this.data.stickers[id] || 0) + 1; }
  stickerCount() { return Object.keys(this.data.stickers).length; }
  hasBadge(id) { return this.data.badges.includes(id); }
  giveBadge(id) { if (!this.hasBadge(id)) this.data.badges.push(id); }
};
