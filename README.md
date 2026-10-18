# Rajae's Leerhaven

Speelse oefenwebsite voor het derde leerjaar (Kadet 3): klokkijken, getallen tot 1000, rekenen tot 1000, breuken, vormen, kans en woordjes per thema. Korte rondes van 5 vragen met sterren, stickers, badges en rangen.

Werkt op telefoon, tablet en computer. Via GitHub Pages kan ze de site ook als app op het beginscherm zetten en zonder internet spelen.

## Online zetten met GitHub Pages

1. Maak op github.com een nieuwe repository, bv. `leerhaven` (Public).
2. Kies **Add file → Upload files** en sleep de **inhoud** van deze map erin (index.html, css, js, icons, manifest.webmanifest, sw.js, .nojekyll, README.md). Klik **Commit changes**.
3. Ga naar **Settings → Pages**. Bij *Source* kies je **Deploy from a branch**, branch **main**, map **/ (root)**. Klik **Save**.
4. Na een minuutje staat de site op `https://<jouw-naam>.github.io/leerhaven/`.

## Op de telefoon als app

- **Android (Chrome):** open de link, menu ⋮ → **Toevoegen aan startscherm** / **App installeren**.
- **iPhone (Safari):** open de link, deelknop → **Zet op beginscherm**.

Na het eerste bezoek werkt de app ook zonder internet.

## Voortgang meenemen naar een ander toestel

De voortgang staat in de browser van het toestel. Ga naar **Mijn badges en stickers → Schatten bewaren**:

- **Bewaar voortgang** maakt een bestand `rajae-voortgang-JJJJ-MM-DD.json`. Op een telefoon opent het deelmenu, zodat je het in Bestanden, Drive of een berichtje kunt zetten.
- **Laad voortgang** leest zo'n bestand weer in (eerst zie je wat erin zit, pas daarna wordt het vervangen).
- Lukt een bestand niet, gebruik dan **Kopieer mijn code** en plak die code op het andere toestel.

## Mappen

| Map / bestand | Wat |
|---|---|
| `css/base.css` | kleuren, letters, knoppen, telefoon-instellingen |
| `css/components.css` | startscherm, schatkamer, voortgang bewaren |
| `css/game.css` | vragen, klok, blokjes, breuken, beloning |
| `js/core/` | opslag, geluid, voorlezen, confetti, `ProgressTransfer` (bewaren/laden) |
| `js/model/` | `Profile` (sterren, rang, dagen op rij), `StickerBook`, `BadgeBook` |
| `js/draw/Draw.js` | tekent klokken, MAB-blokjes, breuken, figuren, snoep |
| `js/topics/` | één klasse per onderwerp, allemaal afgeleid van `Topic` |
| `js/ui/` | schermen: `HomeScreen`, `RoundScreen`, `RewardScreen`, `AlbumScreen`, `App` |
| `js/main.js` | hier registreer je de onderwerpen |
| `sw.js`, `manifest.webmanifest`, `icons/` | app op de telefoon en offline spelen |

## Nieuw onderwerp toevoegen

1. Maak `js/topics/MijnTopic.js`: `class MijnTopic extends LH.Topic { … makeQuestion(level) { … } }` (uitleg bovenaan `js/topics/Topic.js`).
2. Voeg `<script src="js/topics/MijnTopic.js"></script>` toe in `index.html`, voor de scripts uit `js/ui/`.
3. Registreer in `js/main.js`: `registry.register(new LH.MijnTopic());`
4. Zet het nieuwe bestand ook in de lijst `FILES` in `sw.js` en verhoog `VERSION` (bv. `leerhaven-v3`), zodat telefoons de nieuwe versie ophalen.

Een eiland op de kaart en een badge komen er automatisch bij.

## Nieuwe woordjes van school

Kopieer in `js/main.js` het blok `woorden-stamboom`, geef het een nieuw `id` en een nieuwe `name`, en vul de woorden in. Verhoog daarna `VERSION` in `sw.js`.
