/* Badges: vaste badges + één badge per onderwerp (komt automatisch mee met nieuwe onderwerpen). */
LH.BadgeBook = class BadgeBook {
  constructor(registry, stickerBook) {
    const p = (fn) => fn;
    this.list = [
      { id: 'eerste-schat', icon: '🎁', name: 'Eerste schat', goal: 'Speel je eerste ronde', check: p((pr) => pr.data.rounds >= 1) },
      { id: 'vuurvlam', icon: '🔥', name: 'Vuurvlammetje', goal: '5 keer juist op rij', check: p((pr) => pr.data.bestCombo >= 5) },
      { id: 'raket', icon: '🚀', name: 'Raket', goal: '10 keer juist op rij', check: p((pr) => pr.data.bestCombo >= 10) },
      { id: 'diamant', icon: '💎', name: 'Diamant', goal: 'Een ronde zonder fout', check: p((pr) => pr.data.perfectRounds >= 1) },
      { id: 'parelketting', icon: '📿', name: 'Parelketting', goal: '10 rondes zonder fout', check: p((pr) => pr.data.perfectRounds >= 10) },
      { id: 'bliksem', icon: '⚡', name: 'Bliksemsnel', goal: '10 bliksem-antwoorden', check: p((pr) => pr.data.lightning >= 10) },
      { id: 'ontdekker', icon: '🧭', name: 'Ontdekkingsreiziger', goal: 'Speel op elk eiland een ronde', check: p((pr) => registry.all().every((t) => pr.topic(t.id).rounds >= 1)) },
      { id: 'verrassing', icon: '🎲', name: 'Avonturier', goal: '3 verrassingsrondes', check: p((pr) => pr.data.mixRounds >= 3) },
      { id: 'doorzetter', icon: '🌱', name: 'Doorzetter', goal: '3 dagen op rij oefenen', check: p((pr) => pr.data.streak.best >= 3) },
      { id: 'weekheld', icon: '🏆', name: 'Weekheld', goal: '7 dagen op rij oefenen', check: p((pr) => pr.data.streak.best >= 7) },
      { id: 'verzamelaar', icon: '🦄', name: 'Verzamelaar', goal: '12 verschillende stickers', check: p((pr) => pr.stickerCount() >= 12) },
      { id: 'album-vol', icon: '🌈', name: 'Album vol', goal: 'Alle stickers verzameld', check: p((pr) => pr.stickerCount() >= stickerBook.list.length) },
      { id: 'potlood', icon: '✏️', name: 'Invulster', goal: '25 antwoorden zelf ingevuld', check: p((pr) => (pr.data.filled || 0) >= 25) },
      { id: 'invulkoningin', icon: '🖍️', name: 'Invulkoningin', goal: '100 antwoorden zelf ingevuld', check: p((pr) => (pr.data.filled || 0) >= 100) },
      { id: 'schrijver', icon: '📝', name: 'Schrijfster', goal: '10 woorden zelf geschreven', check: p((pr) => (pr.data.typedWords || 0) >= 10) },
      { id: 'honderd', icon: '⭐', name: '100 sterren', goal: 'Verdien 100 sterren', check: p((pr) => pr.data.stars >= 100) },
      { id: 'kapitein', icon: '🧢', name: 'Kapitein', goal: 'Word Kapitein', check: p((pr) => pr.levelInfo().index >= 3) }
    ];

    for (const t of registry.all()) {
      this.list.push({
        id: 'onderwerp-' + t.id,
        icon: t.badge.icon,
        name: t.badge.name,
        goal: `5 rondes ${t.name.toLowerCase()}`,
        topic: t.id,
        check: (pr) => pr.topic(t.id).rounds >= 5
      });
    }
  }

  get(id) { return this.list.find((b) => b.id === id); }

  /** Kijkt welke badges nu verdiend zijn en geeft de nieuwe terug. */
  award(profile) {
    const fresh = [];
    for (const b of this.list) {
      if (!profile.hasBadge(b.id) && b.check(profile)) {
        profile.giveBadge(b.id);
        fresh.push(b);
      }
    }
    return fresh;
  }
};
