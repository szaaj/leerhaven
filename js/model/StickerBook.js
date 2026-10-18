/* De stickers die uit de schatkist komen. Nieuwe stickers krijgen voorrang. */
LH.StickerBook = class StickerBook {
  constructor() {
    this.list = [
      { id: 'dolfijn', icon: '🐬', name: 'Dolfijn' },
      { id: 'eenhoorn', icon: '🦄', name: 'Eenhoorn' },
      { id: 'zeemeermin', icon: '🧜‍♀️', name: 'Zeemeermin' },
      { id: 'octopus', icon: '🐙', name: 'Octopus' },
      { id: 'krab', icon: '🦀', name: 'Krab' },
      { id: 'walvis', icon: '🐳', name: 'Walvis' },
      { id: 'schildpad', icon: '🐢', name: 'Schildpad' },
      { id: 'zeehond', icon: '🦭', name: 'Zeehond' },
      { id: 'vis', icon: '🐠', name: 'Tropische vis' },
      { id: 'schelp', icon: '🐚', name: 'Schelp' },
      { id: 'flamingo', icon: '🦩', name: 'Flamingo' },
      { id: 'papegaai', icon: '🦜', name: 'Papegaai' },
      { id: 'vlinder', icon: '🦋', name: 'Vlinder' },
      { id: 'konijn', icon: '🐰', name: 'Konijn' },
      { id: 'poes', icon: '🐱', name: 'Poesje' },
      { id: 'panda', icon: '🐼', name: 'Panda' },
      { id: 'regenboog', icon: '🌈', name: 'Regenboog' },
      { id: 'aardbei', icon: '🍓', name: 'Aardbei' },
      { id: 'ijsje', icon: '🍦', name: 'IJsje' },
      { id: 'cupcake', icon: '🧁', name: 'Cupcake' },
      { id: 'wafel', icon: '🧇', name: 'Brusselse wafel' },
      { id: 'strik', icon: '🎀', name: 'Strik' },
      { id: 'kroon', icon: '👑', name: 'Kroon' },
      { id: 'bloem', icon: '🌸', name: 'Bloesem' }
    ];
  }

  get(id) { return this.list.find((s) => s.id === id); }

  /** Kies een sticker: liefst eentje die ze nog niet heeft. */
  draw(profile) {
    const missing = this.list.filter((s) => !profile.data.stickers[s.id]);
    const pool = missing.length ? missing : this.list;
    const s = LH.U.pick(pool);
    profile.addSticker(s.id);
    return { sticker: s, isNew: missing.includes(s) };
  }
};
