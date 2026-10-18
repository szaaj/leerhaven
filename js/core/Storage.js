/* Bewaart de voortgang in de browser (localStorage). Faalt stil als dat niet mag. */
LH.Storage = class Storage {
  constructor(key) { this.key = key; }

  load() {
    try {
      const raw = localStorage.getItem(this.key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  save(data) {
    try { localStorage.setItem(this.key, JSON.stringify(data)); } catch (e) { /* geen opslag beschikbaar */ }
  }

  clear() {
    try { localStorage.removeItem(this.key); } catch (e) { /* niets */ }
  }
};
