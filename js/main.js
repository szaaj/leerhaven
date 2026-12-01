/* Startpunt: registreer de onderwerpen en start de app. Nieuwe onderwerpen voeg je hier toe. */
(function () {
  const registry = new LH.TopicRegistry();

  // Wiskunde (Kadet 3). De groep (Getallenkennis, Bewerkingen, …) staat in elk onderwerp zelf.
  registry
    // Getallenkennis
    .register(new LH.NumbersTopic())
    .register(new LH.SeriesTopic())
    .register(new LH.RoundingTopic())
    .register(new LH.FractionsTopic())
    .register(new LH.ChartsTopic())
    .register(new LH.ChanceTopic())
    // Bewerkingen
    .register(new LH.SumsTopic())
    .register(new LH.BridgeTopic())
    .register(new LH.ColumnTopic())
    // Meten en meetkunde
    .register(new LH.ClockTopic())
    .register(new LH.MeasureTopic())
    .register(new LH.MoneyTopic())
    .register(new LH.ShapesTopic())
    .register(new LH.BlocksTopic());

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
      { word: 'dankbaar zijn', fill: 'dankbaar', spell: 'dankbaar', pic: '🙏', def: 'Blij zijn met iets.', sentence: 'Ik ben heel ___ voor het mooie cadeau.' },
      { word: 'het gezin', fill: 'gezin', pic: '👨‍👩‍👧', def: 'Ouders en kinderen.', sentence: 'Mama, papa, mijn broer en ik: wij zijn een ___.' },
      { word: 'de familie', fill: 'familie', pic: '👵', def: 'Alle mensen die bloedverwanten zijn.', sentence: 'Oma, opa, tantes, nonkels en neven horen bij mijn ___.' },
      { word: 'het huisdier', fill: 'huisdier', pic: '🐱', def: 'Een dier dat bij mensen woont, voor gezelschap.', sentence: 'Onze poes woont bij ons thuis. Ze is ons ___.' },
      { word: 'bijzonder', fill: 'bijzonder', pic: '✨', def: 'Niet gewoon, heel speciaal.', sentence: 'Deze schelp is heel ___: er is er maar één zoals zij.' },
      { word: 'verbinden', fill: 'verbinden', pic: '🔗', def: 'Aan elkaar vastmaken.', sentence: 'Met een touw kun je twee boten aan elkaar ___.' }
    ]
  }));

  registry.register(new LH.WordsTopic({
    id: 'woorden-zweven-beven',
    name: 'Woordjes: zweven of beven',
    short: 'Thema 3: angst, fobie, dagboek …',
    icon: '🎈',
    tone: 'lilac',
    words: [
      { word: 'de enquête', pic: '📋', def: 'Een lijst met vragen.', sentence: 'In de klas vulden we een ___ in over ons lievelingseten.' },
      { word: 'dagdromen over', fill: 'dagdromen', spell: 'dagdromen', pic: '💭', def: 'Rustig nadenken over dingen die zouden kunnen gebeuren.', sentence: 'In de zetel zit ik graag te ___ over een reis naar de zee.' },
      { word: 'het dagboek', pic: '📔', def: 'Een schrift waarin je elke dag schrijft wat je hebt gedaan of hoe je je voelt.', sentence: 'Elke avond schrijf ik in mijn ___ wat ik beleefd heb.' },
      { word: 'beven', pic: '🥶', def: 'Een heel klein beetje heen en weer bewegen. Je kunt het niet tegenhouden. Je doet het bij kou of angst.', sentence: 'Het was zo koud dat mijn handen begonnen te ___.' },
      { word: 'de fobie', pic: '🕷️', def: 'Iets waar je verschrikkelijk bang voor bent.', sentence: 'Mijn tante heeft een ___ voor spinnen.' },
      { word: 'overtuigen', pic: '🗣️', def: 'Uitleggen waarom jij gelijk hebt.', sentence: 'Ik probeer mama te ___ dat we een hond nemen.' },
      { word: 'zweven', pic: '🎈', def: 'In de lucht hangen, zonder ergens aan vast te zitten.', sentence: 'De ballon bleef hoog in de lucht ___.' },
      { word: 'de nachtmerrie', pic: '😱', def: 'Een heel enge droom.', sentence: 'Na de enge film had ik een ___.' },
      { word: 'de angst', pic: '😨', def: 'Het gevoel dat je hebt als je bang bent.', sentence: 'Toen het donderde, voelde ik ___ in mijn buik.' },
      { word: 'ongerust', pic: '😟', def: 'Bang zijn dat er iets ergs gaat gebeuren of is gebeurd.', sentence: 'Mama was ___ omdat ik te laat thuis was.' }
    ]
  }));

  try { document.documentElement.lang = 'nl-BE'; } catch (e) { /* niets */ }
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
