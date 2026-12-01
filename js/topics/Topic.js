/*
 * Basisklasse voor elk onderwerp ("eiland").
 *
 * Een nieuw onderwerp toevoegen:
 *   1. Maak een nieuw bestand in js/topics/, bv. MeetTopic.js
 *   2. class MeetTopic extends LH.Topic { constructor(){ super({...}) }  makeQuestion(level){ return {...} } }
 *   3. Voeg het <script>-bestand toe in index.html en registreer het in js/main.js.
 *   De badge, het eiland op de kaart en de voortgang komen er dan vanzelf bij.
 *
 * makeQuestion(level) geeft een vraag terug:
 *   {
 *     prompt:  'Hoe laat is het?',        // tekst (mag een beetje HTML bevatten)
 *     speak:   'Hoe laat is het?',        // optioneel: wat er voorgelezen wordt
 *     visual:  '<svg>…</svg>',            // optioneel: prentje
 *     kind:    'choice' | 'number' | 'text' | 'steps',
 *              choice: knoppen · number: cijfertoetsen (optioneel unit: 'cm')
 *              text: zelf typen (optioneel tiles: [...] lettertegels, tileMode: 'tokens', accept: [...], ignoreArticle)
 *              steps: invulvakjes LH.U.slot(i) in prompt of visual, met steps: [{ answer, hint }]
 *     options: [{ html, value }],         // bij 'choice'
 *     layout:  'grid' | 'pics' | 'row',   // hoe de knoppen staan
 *     answer:  '7',                       // juiste waarde (als tekst vergeleken)
 *     answerHtml: '7',                    // hoe het juiste antwoord getoond wordt
 *     explain: 'Uitleg na een fout'
 *   }
 * level is 1, 2 of 3. Het niveau stijgt vanzelf als ze goed scoort.
 */
LH.Topic = class Topic {
  constructor({ id, name, short, icon, tone, badge, group }) {
    this.id = id;
    this.name = name;
    this.short = short;
    this.icon = icon;
    this.tone = tone || 'sea';
    this.badge = badge || { icon: icon, name: name + '-held' };
    this.group = group || 'Getallenkennis';
  }

  // eslint-disable-next-line no-unused-vars
  makeQuestion(level) { throw new Error('makeQuestion() ontbreekt voor ' + this.id); }

  /** Hulpje om keuzeknoppen te maken met de tekst als waarde. */
  textOptions(values) { return values.map((v) => ({ html: LH.U.esc(v), value: String(v) })); }
};

LH.TopicRegistry = class TopicRegistry {
  constructor() { this.topics = []; }
  register(topic) { this.topics.push(topic); return this; }
  all() { return this.topics.slice(); }
  get(id) { return this.topics.find((t) => t.id === id); }
  groups() {
    const map = new Map();
    for (const t of this.topics) {
      if (!map.has(t.group)) map.set(t.group, []);
      map.get(t.group).push(t);
    }
    return map;
  }
};
