# ENFLAME Nutrition – V3.2 (kostenlose Personal Edition)

ENFLAME bleibt eine kostenlose statische Progressive Web App mit lokaler Speicherung auf deinem iPhone. Es gibt keine kostenpflichtige KI-API und keine eigene Mikrofonerkennung: du sprichst über **das Mikrofon der iPhone-Tastatur** in das Textfeld.

## Neu in V3

- **Gesprochene Korrekturen innerhalb eines Diktats**, z. B. „300 Gramm Bier – nein, das waren 300 Gramm Skyr, nicht Bier“ → nur 300 g Skyr.
- **Nachträgliche Korrektur per neuer Eingabe**, auch nach dem Speichern: „Nein, ich meinte 300 Gramm Skyr statt Bier“. V3 erstellt dann eine Änderungsvorschau für die letzte Mahlzeit des geöffneten Datums. Erst nach Bestätigung wird die ursprüngliche Mahlzeit ersetzt, **nicht addiert**.
- Bei unklaren Korrekturen zwingt ENFLAME zur manuellen Auswahl der zu ersetzenden Zeile.
- **Lernendes Wörterbuch:** Korrigierte Begriffe können nach ausdrücklicher Bestätigung als persönliche Alias-Zuordnung gespeichert werden. Im Profil lassen sie sich jederzeit löschen; sie werden auch im lokalen JSON-Backup gesichert.
- **Qualitätssicherung:** Unbekannte Lebensmittel werden nicht automatisch gespeichert. Geschätzte und unbestätigte Markenwerte werden gekennzeichnet und vor dem Speichern gesondert bestätigt.
- **Google Sheets**: Export der Gewichte und Tages-Nährwerte als CSV über Profil. Die CSVs lassen sich manuell in Google Sheets importieren. **Keine automatische Cloud-Synchronisierung!** Die ChatGPT-Google-Drive-Verbindung steht nicht automatisch der öffentlichen Webseite zur Verfügung.
- Die vorhandenen Tage, Mahlzeiten, Gewichte, Profile, bisherigen JSON-Dateien und die Bedienoberfläche bleiben erhalten. Weiterhin wird der Daten-Schlüssel `enflame_personal_v1` verwendet.

## Aktualisieren

1. **Vor dem Update** auf dem iPhone in **Profil → Daten exportieren** ein privates ENFLAME-JSON-Backup herunterladen.
2. ZIP entpacken und den gesamten Inhalt in das bestehende GitHub-Repository **`emflame`** im `main`-Branch (oberste Ebene) hochladen. Gleichnamige Dateien überschreiben.
3. GitHub Pages nutzt weiterhin `https://n2coachings-gif.github.io/emflame/`. Die privaten JSON-Daten **nicht** ins öffentliche Repository hochladen.
4. Safari / Home-Bildschirm-App neu öffnen. Der Service Worker benutzt V3.2-Caches. Keine Website-Daten löschen.
5. In **Erfassen** ein Testdiktat sprechen, dann wie gewohnt „Auswerten“ drücken, prüfen und speichern.

## Qualitätsgrenzen

Dies ist eine deterministische, lokal ausgeführte Erkennung **ohne ChatGPT-Modell**. Die Erkennung ist durch Tests verbessert, aber freie Sprache lässt sich nicht fehlerfrei garantieren. Insbesondere unbekannte Produkte, homophone Transkriptionsfehler und subjektive Mengen wie „eine Handvoll“ brauchen Bestätigung. Produktdaten aus Open Food Facts sind Community-Daten, keine Garantie. Der Rohzustand von Reis und Nudeln ist standardmäßig entsprechend dem persönlichen Katalog angelegt; explizit „gekocht“ wechselt auf den passenden Datensatz.

**Datenschutz:** Die App speichert weiterhin ausschließlich auf dem jeweiligen Gerät. Google-Sheets-CSV ist ein nutzerinitiierter Export; nur die separate optionale Open-Food-Facts-Suche sendet den Suchbegriff an einen externen Dienst.

## Entwicklertests

```sh
node test-parser.cjs
node test-v3.cjs
node --check app.js && node --check parser.js
```

## Neu in V3.2: Lebensmittel manuell suchen

Beim manuellen Hinzufügen oder Bearbeiten von Lebensmitteln gibt es jetzt ein Suchfeld statt einer langen Dropdown-Liste. Schon ab dem ersten Zeichen erscheinen maximal acht passende Treffer, einschließlich Alternativnamen; häufig verwendete Produkte werden innerhalb vergleichbar guter Treffer höher eingeordnet. Du wählst das Produkt per Fingertipp aus. Danach berechnet ENFLAME die Makros für die eingetragene Menge. Kein passendes Produkt? Unter Profil kannst du eigene Produkte mit Verpackungsnährwerten anlegen.

Die Änderung betrifft nur die Benutzeroberfläche und verändert keine bestehenden Trackingdaten.


## Version 3.2 – Oberfläche und Navigation

- Profil: nur die gewünschten Funktionsbereiche und der Footer `ENFLAME Nutrition Personal Edition`; überflüssige Hinweise zu Google-Sheets-Import, lokaler Speicherung und KI-Gebühren aus der Oberfläche entfernt. Datenexport/Import und CSV-Funktionen bleiben erhalten.
- Im Header neben `NUTRITION` erscheint dezent `v3.2`.
- Die vier Haupttabs `Heute`, `Erfassen`, `Verlauf`, `Profil` sind auf dem iPhone dauerhaft am unteren Bildschirmrand sichtbar; die Inhaltsfläche scrollt unabhängig.
- Horizontaler Swipe wechselt zu benachbarten Haupttabs. Vertikales Scrollen sowie Tippen/Schreiben in Formularfeldern bleiben unverändert. Links/Rechts-Swipe auf dem ersten/letzten Tab hat keine Wirkung.
- Gleicher localStorage-Datenschlüssel `enflame_personal_v1`, damit vorhandene lokale Daten beim Dateiaustausch erhalten bleiben. **Vor dem Update trotzdem in Profil → Daten exportieren eine private Sicherung erstellen.**
- Service-Worker-Cache und Script-Version auf 3.2.0 erhöht. Auf iPhones kann nach GitHub Pages Deployment ein einmaliges Neuladen erforderlich sein.
