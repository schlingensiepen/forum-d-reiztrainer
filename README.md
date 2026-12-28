# Forum-D-Reiztrainer

Der Forum-D-Reiztrainer hilft Bridge-Spielenden, das Reizen nach Forum D zu üben: Punkte zählen, selbst bieten und die Gebote der anderen deuten, jeweils mit sofortiger Begründung. Er läuft im Browser, auch ohne Internet, und lässt sich auf Wunsch installieren. Ein Konto gibt es nicht; alle Daten bleiben auf dem Gerät.

**Ausprobieren:** <https://schlingensiepen.github.io/forum-d-reiztrainer/>

**Stand:** Eine Runde lässt sich vollständig spielen, von der Blattbewertung bis zur Erklärung aller Gebote. Von FORUM D 2012 sind die Regeln umgesetzt, zu denen die Unterlage Bedingung und Gebot nennt. „D plus“ ergänzt die Gegenreizung und die Reizung nach einem Eingriff der Gegner; einige seltene Vereinbarungen fehlen noch.

## Entwickeln

Nötig ist Node ab Version 22.13.

```sh
npm ci
npm run dev        # Entwicklungsserver
npm run check      # Stil, Typen, Unit-Tests
npx playwright install chromium firefox webkit   # einmalig
npm run test:e2e   # Build und Browser-Tests
```

`npm run test:e2e -- --project=chromium` beschränkt den Lauf auf einen Browser. WebKit braucht unter Linux Systempakete, die `npx playwright install-deps webkit` mit Administratorrechten einrichtet; auf GitHub laufen alle Browser.

## Ausliefern

`npm run build` erzeugt den Ordner `dist/`. Sein Inhalt lässt sich unverändert in jedes Verzeichnis einer Webseite kopieren; ein Programm auf dem Server ist nicht nötig. Offline-Betrieb und Installation funktionieren nur über HTTPS (oder `localhost`). Alles in `dist/` ist erzeugt und wird nie von Hand geändert.

Jeder Push auf `main` prüft den Stand auf GitHub und veröffentlicht ihn danach auf GitHub Pages (`.github/workflows/ci.yml`). Schlägt eine Prüfung fehl, bleibt die bisherige Fassung online.

## Aufbau

| Ort                         | Inhalt                                                      |
| --------------------------- | ----------------------------------------------------------- |
| `index.html`                | Einstieg und alle Widgets als `<template>`                  |
| `handbuch.html`             | Benutzerhandbuch, eigene Seite ohne Skript                  |
| `src/core/`                 | Bridge-Logik ohne Browser: Karten, Regeln, Ablauf           |
| `src/ui/`                   | Web-Components, die Templates klonen und füllen; Gestaltung |
| `src/i18n/`                 | Texte, die der Code einsetzt                                |
| `src/sw/`                   | Service Worker für den Offline-Betrieb                      |
| `tests/unit/`, `tests/e2e/` | Tests ohne und mit Browser                                  |

## Festlegungen

- **Markup steht nur in `index.html`.** Jedes Widget ist dort ein `<template>`. Der Code klont es mit `cloneTemplate` und füllt die Stellen mit `data-part`; er baut selbst keine Elemente. So ist das Aussehen an einer Stelle les- und änderbar. ESLint weist `innerHTML`, `createElement` und Ähnliches ab.
- **Beispiele im Handbuch werden geprüft.** Jedes Beispielgebot trägt Blatt, bisherige Reizung und Gebot als `data-`Attribute; `tests/unit/manual.test.ts` lässt die Reizregeln darüber laufen. Ändert sich eine Regel, fällt ein überholtes Beispiel auf.
- **`src/core/` kennt keinen Browser.** Die Reizregeln müssen sich ohne Oberfläche über viele tausend Blätter prüfen lassen. ESLint weist Importe aus `ui`, `i18n` und `sw` ab.
- **Jede Reizregel steht genau einmal**, als Zeile einer Tabelle in `src/core/rules/tables/`. Gebot, Quiz und Erklärung entstehen aus derselben Zeile und können sich nicht widersprechen. Die Begründung dazu steht in `src/i18n/reasons.de.ts`, die für „D plus“ in `reasons-plus.de.ts`.
- **Wo Forum D nichts sagt, entscheidet eine eigene Regel** (`src/core/rules/fallback.ts`). Der Trainer weist im Text darauf hin.
- **Das richtige Gebot zählt immer**, auch wenn anders geboten wurde. Eine Runde ist deshalb durch ihre Kennung (Regelwerk, Geber, Nummer) vollständig bestimmt und wiederholbar.
- **Kein UI-Framework.** Die Oberfläche besteht aus wenigen Bausteinen; native Web-Components reichen dafür und altern nicht mit einer fremden Bibliothek.
- **Neue Fassungen warten.** Der Service Worker übernimmt eine neue Fassung erst nach Zustimmung oder wenn alle Fenster geschlossen sind, damit keine laufende Runde abbricht.
- **TypeScript bleibt vorerst bei Version 6**, weil `typescript-eslint` die Version 7 noch nicht unterstützt.
- **Sprache:** Quelltext und Kommentare englisch, Oberfläche und Dokumentation deutsch.

## Lizenz

Copyright 2026 Jörn Schlingensiepen. Lizenziert unter der Apache License, Version 2.0; der Wortlaut steht in [`LICENSE`](LICENSE). Die Lizenz der mit ausgelieferten Bibliothek Workbox steht in `public/licenses.txt`.

Die Regeln folgen den Systembeschreibungen FORUM D 2012 und FORUM D PLUS 2015. Alle Texte sind eigene Formulierungen. Der Trainer ist keine Veröffentlichung der Herausgeber von Forum D.
