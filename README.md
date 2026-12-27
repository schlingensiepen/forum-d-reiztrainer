# Forum-D-Reiztrainer

Der Forum-D-Reiztrainer hilft Bridge-Spielenden, das Reizen nach Forum D zu üben: Punkte zählen, selbst bieten und die Gebote der anderen deuten, jeweils mit sofortiger Begründung. Er läuft im Browser, auch ohne Internet, und lässt sich auf Wunsch installieren. Ein Konto gibt es nicht; alle Daten bleiben auf dem Gerät.

**Stand:** Punktezählung, Austeilung und Ablauf der Reizung sind als geprüfte Logik vorhanden. Reizregeln und Oberfläche fehlen noch.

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

## Aufbau

| Ort                         | Inhalt                                                 |
| --------------------------- | ------------------------------------------------------ |
| `index.html`                | Einstieg, Gestaltung und alle Widgets als `<template>` |
| `src/core/`                 | Bridge-Logik ohne Browser: Karten, Regeln, Ablauf      |
| `src/ui/`                   | Web-Components, die Templates klonen und füllen        |
| `src/i18n/`                 | Texte, die der Code einsetzt                           |
| `src/sw/`                   | Service Worker für den Offline-Betrieb                 |
| `tests/unit/`, `tests/e2e/` | Tests ohne und mit Browser                             |

## Festlegungen

- **Markup steht nur in `index.html`.** Jedes Widget ist dort ein `<template>`. Der Code klont es mit `cloneTemplate` und füllt die Stellen mit `data-part`; er baut selbst keine Elemente. So ist das Aussehen an einer Stelle les- und änderbar. ESLint weist `innerHTML`, `createElement` und Ähnliches ab.
- **`src/core/` kennt keinen Browser.** Die Reizregeln müssen sich ohne Oberfläche über viele tausend Blätter prüfen lassen. ESLint weist Importe aus `ui`, `i18n` und `sw` ab.
- **Kein UI-Framework.** Die Oberfläche besteht aus wenigen Bausteinen; native Web-Components reichen dafür und altern nicht mit einer fremden Bibliothek.
- **Neue Fassungen warten.** Der Service Worker übernimmt eine neue Fassung erst nach Zustimmung oder wenn alle Fenster geschlossen sind, damit keine laufende Runde abbricht.
- **TypeScript bleibt vorerst bei Version 6**, weil `typescript-eslint` die Version 7 noch nicht unterstützt.
- **Sprache:** Quelltext und Kommentare englisch, Oberfläche und Dokumentation deutsch.
