# ENFLAME Nutrition – Update V2.1

Kostenlose persönliche iPhone-Web-App (PWA), ohne kostenpflichtige KI-API. Übernahme vorhandener V1-/V2-Daten über den unveränderten Speicher- und Exportstandard.

## Verbesserungen

- Keine störenden Hinweise unter dem Kalorienring und keine langen KI-/Diktat-Erklärungen auf der Eingabeseite.
- Trainingstag ist bei einem neuen, noch nicht zugeordneten Tag standardmäßig ausgewählt. Ruhetag jederzeit über die Tagesanzeige umstellen. Historische Zuordnungen bleiben unverändert.
- Vier fest eingebettete, saubere SVG-Navigationssymbole für Heute, Erfassen, Verlauf, Profil; keine vom JavaScript abhängigen Ersatz-Info-Symbole.
- Erkennung von Selbstkorrekturen: „100 Gramm Skyr, äh 300 Gramm Skyr“ erfasst nur 300 Gramm. „100 Gramm Skyr und nochmal 300 Gramm Skyr“ bleibt als zwei Mengen bestehen.
- Einfache ausgeschriebene Zahlen wie „dreihundert Gramm“, „hundert Gramm“, „drei Milliliter“ werden unterstützt.
- Wenn ein generisches Lebensmittel mit einer nicht bestätigten Marke genannt wird, z. B. „ein Laugenbrötchen von DM“, zeigt die App einen klaren Warnhinweis zu den Produktdaten; sie behauptet nicht, exakte DM-Werte zu kennen.
- Keine stillschweigende Speicherung unbekannter Produkte: Vorschau, Korrektur, eigenes Produkt, kostenlose optionale Suche über Open Food Facts.
- Angepasste Cache-Version und Dateiversionen, damit neu hochgeladene App-Dateien zuverlässiger geladen werden.

## Sicherheit und Genauigkeit

Eine Offline-PWA ohne KI-Service ist **kein ChatGPT-Ersatz** und kann nicht alle beliebigen Formulierungen verstehen. Überprüfe jede erkannte Mahlzeit vor dem Speichern. Der Katalog enthält auch **geschätzte Standardwerte**, die bei Markenprodukten von der Verpackung abweichen können. Lege für wiederkehrende Produkte unter Profil eigene Nährwerte von der Verpackung an.

Die optionale Open-Food-Facts-Suche liefert Communitydaten; diese sind nicht garantiert richtig. Die Suche erfordert Internet und funktioniert nicht immer. Diktieren erfolgt über die **iPhone-Tastatur**, nicht über einen eigenen Sprachdienst.

## Auf dein bestehendes GitHub-Repository hochladen

1. **Vor jedem Update:** Öffne die installierte App auf dem iPhone und nutze **Profil → Daten exportieren**. Speichere das JSON privat in Dateien/iCloud; keinesfalls ins öffentliche GitHub-Repository hochladen.
2. ZIP auf Windows entpacken. **Alle Dateien und den Ordner `icons/`**, aber nicht die private JSON-Datei, in das Repository hochladen, das deine Seite `https://n2coachings-gif.github.io/emflame/` veröffentlicht. Die bereits vorhandenen Dateien überschreiben.
3. GitHub Pages weiter auf `main` und `/(root)` belassen. Die Adresse bleibt identisch.
4. Auf dem iPhone die veröffentlichte Website in Safari aktualisieren, anschließend die Home-Bildschirm-App schließen und neu öffnen. Bei altem Layout ggf. nochmal aktualisieren. **Nicht Browser-/Website-Daten löschen**, sonst können die lokal gespeicherten Trackingdaten verloren gehen.
5. Prüfe, dass alle bisherigen Mahlzeiten und Gewichte noch vorhanden sind. Nur bei fehlenden Daten ein vorheriges privates Backup importieren; Doppelzählungen beachten.

`index.html` muss im Stammverzeichnis des Repositories liegen, nicht in einem zusätzlichen `ENFLAME_Nutrition_V2_1`-Unterordner. Es ist kein Build-Schritt nötig.

## Prüfung

`node test-parser.cjs` führt 20 Testfälle mit tatsächlichen Diktierbeispielen und Grenzfällen aus. `node --check app.js && node --check parser.js` prüft die Syntax. Der Quellcode wurde geprüft; ein vollständiger Test auf deinem iPhone wird dadurch nicht ersetzt.

## Dateien

- `index.html` Oberfläche, feste Navigations-Icons und versionsspezifische Ressourcen-URLs
- `styles.css` unveränderte ENFLAME-CI
- `app.js` Live-Dashboard, Eingabevorschau, manuelle Korrektur, Speicherung und Verlauf
- `parser.js` Text-/Mengenparser einschließlich Mengenkorrekturen und Markenprüfung
- `foods.js`, `catalog-extra.js` interner Katalog
- `sw.js`, `manifest.webmanifest`, `icons/` PWA/Offline-Funktionen
- `test-parser.cjs` automatische Parser-Regressionstests

### Datenschutz

Die App speichert Daten unter dem vorhandenen localStorage-Schlüssel `enflame_personal_v1` im Browser des jeweiligen Geräts. Sie synchronisiert nicht automatisch mit ChatGPT, Google Sheets oder einem anderen Gerät. Erstelle regelmäßig private JSON-Backups.
