/* Startpunt: registreer de onderwerpen en start de app. Nieuwe onderwerpen voeg je hier toe. */
(function () {
  const registry = new LH.TopicRegistry();

  // Wiskunde (Kadet 3)
  registry
    .register(new LH.ClockTopic())
    .register(new LH.NumbersTopic())
    .register(new LH.SumsTopic())
    .register(new LH.FractionsTopic())
    .register(new LH.ShapesTopic())
    .register(new LH.ChanceTopic());

  // Nederlands: woordjes per thema
  registry.register(new LH.WordsTopic({
    id: 'woorden-stamboom',
    name: 'Woordjes: stamboom',
    short: 'Thema 2: familie, gezin, gewoonte …',
    icon: '🌳',
    tone: 'coral',
    words: [
      { word: 'de stamboom', fill: 'stamboom', pic: '🌳', def: 'Een tekening van een familie in de vorm van een boom.', sentence: 'Op de ___ zie je wie mijn grootouders zijn.' },
      { word: 'de gewoonte', fill: 'gewoonte', pic: '🪥', def: 'Een vaste manier waarop je iets doet.', sentence: 'Elke avond tanden poetsen is een goede ___.' },
      { word: 'de houding', fill: 'houding', pic: '🧍‍♀️', def: 'De stand van je lichaam.', sentence: 'Zit recht op je stoel. Let op je ___!' },
      { word: 'de adoptie', fill: 'adoptie', pic: '🏡', def: 'Iemand verwelkomen als officieel deel van je gezin.', sentence: 'Door ___ kreeg de baby een nieuw gezin.' },
      { word: 'dankbaar zijn', fill: 'dankbaar', pic: '🙏', def: 'Blij zijn met iets.', sentence: 'Ik ben heel ___ voor het mooie cadeau.' },
      { word: 'het gezin', fill: 'gezin', pic: '👨‍👩‍👧', def: 'Ouders en kinderen.', sentence: 'Mama, papa, mijn broer en ik: wij zijn een ___.' },
      { word: 'de familie', fill: 'familie', pic: '👵', def: 'Alle mensen die bloedverwanten zijn.', sentence: 'Oma, opa, tantes, nonkels en neven horen bij mijn ___.' },
      { word: 'het huisdier', fill: 'huisdier', pic: '🐱', def: 'Een dier dat bij mensen woont, voor gezelschap.', sentence: 'Onze poes woont bij ons thuis. Ze is ons ___.' },
      { word: 'bijzonder', fill: 'bijzonder', pic: '✨', def: 'Niet gewoon, heel speciaal.', sentence: 'Deze schelp is heel ___: er is er maar één zoals zij.' },
      { word: 'verbinden', fill: 'verbinden', pic: '🔗', def: 'Aan elkaar vastmaken.', sentence: 'Met een touw kun je twee boten aan elkaar ___.' }
    ]
  }));

  const app = new LH.App(document.getElementById('app'), registry);
  app.start();
  window.leerhaven = app;

  // Op de telefoon installeerbaar en offline bruikbaar (werkt op GitHub Pages, niet als los bestand).
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* geen offline modus hier */ });
    });
  }
})();
