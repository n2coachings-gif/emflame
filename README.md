# ENFLAME Nutrition – V3.3 (Personal Edition)

Kostenlose statische iPhone-Web-App / PWA, ohne kostenpflichtige KI-API. iPhone-Diktat über die **Apple-Tastatur**. Lebensmitteldaten und Mahlzeiten werden weiterhin lokal gespeichert, unter demselben `localStorage`-Schlüssel `enflame_personal_v1` wie bisher.

## Neu in V3.3

1. **Stabilere iPhone-Bedienung:** Eingabefelder und Suchfelder auf mindestens 16 px gesetzt, um iOS-Fokus-Zoom zu vermeiden. Größere Touch-Flächen und `touch-action: manipulation` vermindern unbeabsichtigtes Doppeltipp-Zoomen. Ein expliziter Viewport verhindert skalierbare Browseransicht, soweit von Safari respektiert. Dies schränkt den gewohnten Vergrößerungsmechanismus für manche Nutzer ein; bei Bedarf diese Option im `index.html` wieder aktivieren.
2. **Verlässlichere Buttons:** Handytaugliche Tippflächen, bessere Scrollbereiche und Anpassung an `visualViewport`, damit die feste untere Navigation auch bei geöffneter Tastatur erreichbarer bleibt.
3. **Zahlen aus iPhone-Diktat:** Neben Ziffern werden nun zusammengesetzte deutsche Zahlwörter erkannt, z. B. „hundertfünfzig Gramm“, „zweihundertfünfzig Gramm“ und „fünfundzwanzig Gramm“. Tausendertrennpunkte wie „1.000 Gramm“ werden als Tausend interpretiert. Selbstkorrekturen wie „100 Gramm Skyr, äh 300 Gramm Skyr“ bleiben erhalten.
4. **„Aus ChatGPT übernehmen“ im Tab Erfassen:** Klappbereich unter dem gewöhnlichen Eingabefeld. Hier kann eine von ChatGPT ausgewertete Mahlzeit als JSON eingefügt und in einer **Prüfansicht** übernommen werden. Optionale Schaltfläche „Aus Zwischenablage einfügen“ (wenn Browser den Clipboard-Zugriff erlaubt). Danach müssen die Lebensmittel bestätigt werden. Erst dann werden die Nährwerte addiert.
5. **Sichere Prüfung:** Ungültige Formate und unplausible Makros werden abgefangen. Importierte Nährwerte sind gekennzeichnet und erfordern vor dem Speichern eine Bestätigung. Gleiche bestätigte ChatGPT-Produktwerte werden beim wiederholten Import nicht als neue Dublette angelegt.
6. **Version:** Im Header `v3.3`, Cache und Skriptdateien auf `3.3.0` angehoben.

## So überträgst du eine Mahlzeit aus diesem Chat

1. Diktiere die Mahlzeit hier in ChatGPT.
2. Bitte ausdrücklich: **„Erstelle mir eine ENFLAME-JSON für diese Mahlzeit. Verwende das Schema `enflame-meal-v1` mit Datum, Titel und pro Lebensmittel Menge in g oder ml, kcal, protein, carbs, fat. Nur tatsächlich gegessenes erfassen, nicht schätzen ohne Kennzeichnung.“**
3. Kopiere die vollständige JSON-Antwort.
4. Öffne ENFLAME auf dem iPhone → **Erfassen → Aus ChatGPT übernehmen**.
5. Tippe auf **Aus Zwischenablage einfügen** (oder füge manuell ein), dann **Mahlzeit prüfen**.
6. Prüfe jedes Produkt und bestätige **Speichern**. Danach erscheinen die Kalorien und Makros im Dashboard.

Beispiel für das Format (nur Beispiel, nicht automatisch eintragen):

```json
{
  "schema": "enflame-meal-v1",
  "date": "2026-12-04",
  "title": "Frühstück",
  "items": [
    {"name":"Skyr natur", "quantity":300, "unit":"g", "kcal":190, "protein":33, "carbs":12, "fat":0.6},
    {"name":"Haferflocken", "quantity":100, "unit":"g", "kcal":373, "protein":13.5, "carbs":58.7, "fat":7}
  ]
}
```

**Hinweis:** Diese Übertragung ist keine automatische ChatGPT-Kontosynchronisierung. Die ENFLAME-App kann nicht direkt auf deinen privaten Chatverlauf zugreifen. Wir verwenden bewusst die Zwischenablage statt einer kostenpflichtigen API. Die App sendet den Import nicht an ChatGPT.

## Update über GitHub

1. **Unbedingt zuerst** in der bisherigen App unter **Profil → Daten exportieren** ein privates JSON-Backup sichern.
2. Alle Dateien aus dieser ZIP in dein bestehendes Repository **`emflame`** in den Root des `main`-Branches hochladen und gleichnamige Dateien überschreiben.
3. GitHub Pages bleibt unter `https://n2coachings-gif.github.io/emflame/` erreichbar.
4. iPhone-App schließen und neu öffnen. Oben auf die kleine Versionsanzeige **v3.3** achten. Falls noch v3.2 sichtbar ist: in Safari die Seite neu laden, aber **Website-Daten nicht löschen**.
5. Die private Daten-Backup-JSON nicht auf GitHub hochladen.

## Qualitätsgrenzen

- Kein kostenloser regelbasierter Parser kann garantiert jede frei formulierte Eingabe perfekt verstehen. Mengen, Produktnamen, Roh-/Kochgewicht und Nährwertquelle müssen bei Unsicherheit geprüft werden.
- Herstellerangaben sind nur dann exakt, wenn das zugehörige Produkt und seine Packungswerte eindeutig bekannt sind. ChatGPT-Importe werden grundsätzlich als prüfpflichtig gekennzeichnet.
- **Nicht** automatisch synchronisiert: ChatGPT, Google Sheets, iPhone- und Windows-Browser. Bestehende CSV-Exportfunktionen bleiben unverändert.
- Die Anpassungen wurden auf Syntax und in einem mobilen Chromium-Browsertest geprüft. Ein vollständiger iPhone-Safari-Test ist technisch noch offen; `user-scalable=no` kann je nach iOS-Version für Barrierefreiheit abweichend behandelt werden.

## Tests

- Kern-JavaScript-Syntax: `node --check app.js && node --check parser.js && node --check sw.js`.
- Browser-Ablauf: Tab-Navigation, Tagtyp, manuelle Suche, Korrektur, Speichern, ChatGPT-Import, ungültige Daten abweisen, Fonts mit 16 px und keine Laufzeitfehler im getesteten Ablauf.
- Parserfälle unter anderem: „100 g Skyr, äh 300 g Skyr“, „hundertfünfzig Gramm Reis“, „fünfundzwanzig Gramm Granola“, „1.000 Gramm Skyr“, „300 g Bier, nein, das waren 300 g Skyr“.
