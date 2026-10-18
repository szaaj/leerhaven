/* De app: houdt alles samen en wisselt tussen schermen. */
LH.App = class App {
  constructor(root, registry) {
    this.root = root;
    this.registry = registry;
    this.profile = new LH.Profile(new LH.Storage('rajae-leerhaven-v1'));
    this.sound = new LH.Sound(this.profile.data.sound);
    this.speech = new LH.Speech();
    this.confetti = new LH.Confetti(document.getElementById('confetti'));
    this.stickers = new LH.StickerBook();
    this.badges = new LH.BadgeBook(registry, this.stickers);
    this.screens = {
      home: new LH.HomeScreen(this),
      round: new LH.RoundScreen(this),
      reward: new LH.RewardScreen(this),
      album: new LH.AlbumScreen(this)
    };
    this.current = null;
  }

  start() { this.go('home'); }

  go(name, params = {}) {
    if (this.current && this.current.leave) this.current.leave();
    this.root.innerHTML = '';
    this.current = this.screens[name];
    this.current.enter(this.root, params);
    try { window.scrollTo({ top: 0 }); } catch (e) { window.scrollTo(0, 0); }
  }

  toggleSound() {
    this.profile.data.sound = !this.profile.data.sound;
    this.sound.enabled = this.profile.data.sound;
    this.profile.save();
    if (this.sound.enabled) this.sound.click();
    return this.sound.enabled;
  }

  topicMeta(id) {
    if (id === 'mix') return { id: 'mix', name: 'Verrassingsronde', icon: '🎲', tone: 'sea', short: 'Van alles een beetje' };
    return this.registry.get(id);
  }
};
