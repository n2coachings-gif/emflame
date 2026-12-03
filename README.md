# ENFLAME Nutrition – Smart Tracking V2

Kostenlose iPhone-Web-App mit dem freigegebenen hellen ENFLAME-Cyan/Türkis-Design. **Keine Cloud-KI, keine kostenpflichtige API und kein eigenes Backend.** Funktioniert auch auf Windows im Browser.

## Was ist neu?

- **Verbesserte Diktier-/Texterkennung** über einen lokalen, regelbasierten Parser: Satzzeichen, Wortzahlen („drei Eier“, „fünf Milliliter“), Rohgewicht, Stückzahlen, Füllwörter und Mengen ohne Kommas werden besser verarbeitet.
- **127 Katalogeinträge** eingebaut: Standardlebensmittel plus frühere ENFLAME-Lebensmittel-JSON und weitere häufige Produkte (z. B. Farfalle, Pesto Rosso, Möller's Omega-3, Linsenwaffeln, Bürger-Maultaschen, Laugen-Brioche, Plätzchen).
- **Verpackungserkennung verbessert:** „1 Laugen-Brioche aus 402-g-Packung, 6 Stück drin“ erfasst nur das einzelne Brötchen; 402 g sind kein Verzehr.
- **Korrektur vor dem Speichern:** Produktbegriff suchen und ändern, Gramm/ml/Stück anpassen, unbekannte Lebensmittel selbst zuordnen oder entfernen. Keine automatische Speicherung unbekannter Produkte.
- **Persönliche Standards:** Wenn du eine falsche Produktzuordnung änderst, merkt sich ENFLAME den Begriff. Du kannst diese unter Profil wieder löschen.
- **Optionale Online-Suche** via [Open Food Facts](https://world.openfoodfacts.org/) für fehlende Markenprodukte. Suche wird **nur** auf ausdrücklichen Klick online gesendet. Die Daten sind von der Community und müssen anhand der Verpackung geprüft werden. Die Suchfunktion benötigt Internet und kann durch Verfügbarkeit, Nutzungslimits oder Browserbeschränkungen ausfallen.
- **Offline nach dem Laden:** Dashboard und lokale Lebensmittel bleiben auch ohne Internet nutzbar; die optionale Open-Food-Facts-Suche nicht.
- **Darstellungsfehler behoben:** Navigation zeigt wieder die richtigen Symbole.

## Grenze – keine ChatGPT-Intelligenz

Der Parser ist **keine generative KI**. Er versteht viele typische, konkret getrackte Mahlzeitensätze und korrigiert einige Diktierfehler, führt aber **keine offene Unterhaltung auf ChatGPT-Niveau**. Sätze wie „das Gleiche wie gestern, aber 50 g Reis mehr“ oder sehr unklare Speisen brauchen weiterhin eine manuelle Korrektur. Ein vergleichbar freier Sprachassistent wäre mit einem leistungsfähigen lokal laufenden Modell oder einer gehosteten KI möglich, für iPhone/PWA jedoch nicht zuverlässig gratis ohne technische Kompromisse. Wir stellen diese Einschränkung nicht als gelöst dar.

## Sicheres Update von deiner V1 auf V2

**Bitte unbedingt vor dem Update auf deinem iPhone:**

1. Deine vorhandene ENFLAME-App öffnen.
2. **Profil → Daten exportieren** → die JSON-Datei **privat in Dateien/iCloud** speichern.
3. Auf Windows die neue ZIP-Datei entpacken.
4. Auf GitHub dein bestehendes Repository **`enflame`** öffnen. **Alle Dateien und den `icons`-Ordner aus der ZIP** in das Hauptverzeichnis hochladen und **bestehende Dateien ersetzen**. `catalog-extra.js` ist neu und muss mit hochgeladen werden.
5. GitHub Pages bleibt auf **main / (root)**. Die Adresse bleibt `https://n2coachings-gif.github.io/enflame/`.
6. Die installierte App auf dem iPhone schließen und neu öffnen; bei einer alten Ansicht Website in Safari aktualisieren, anschließend PWA neu öffnen. Der Service-Worker-Cache wurde auf V2 angehoben.
7. **Profil prüfen:** Bestehende Mahlzeiten und Gewichte sollten noch vorhanden sein. **Nur falls sie fehlen**, das zuvor gesicherte JSON über **Profil → JSON importieren** einspielen. Import kann vorhandene Tage zusammenführen; vorher Datenbestand prüfen, um Doppelzählung zu vermeiden.

### Datenschutz

- **Nur die Projektdateien** sind für das öffentliche GitHub-Repository bestimmt.
- **NIEMALS dein JSON mit Gewichten/Mahlzeiten, Passwörter oder API-Schlüssel** auf GitHub hochladen.
- Der lokale Speicher liegt im Browser-/PWA-Speicher des Geräts; keine automatische Synchronisierung mit Google Sheets, iPhone/Windows oder ChatGPT.
- Regelmäßig unter Profil → Daten exportieren ein privates Backup erstellen. Wer den Browser-/Website-Speicher löscht, kann lokale Daten verlieren.
- Bei der optionalen Online-Produktsuche wird nur der Suchbegriff zu Open Food Facts gesendet. Open Food Facts wird in der App als Datenquelle genannt; es gelten die Bedingungen/ODbL-Lizenz dieses Projekts.

## Installation ohne App Store

1. GitHub Pages gemäß obiger Anleitung aktivieren bzw. beibehalten.
2. `https://n2coachings-gif.github.io/enflame/` in **Safari** auf dem iPhone öffnen.
3. Teilen → **Zum Home-Bildschirm** → Hinzufügen.
4. Auf dem iPhone beim Eingabefeld die **Tastaturdiktierfunktion** verwenden (Mikrofon der iOS-Tastatur), nicht ein zusätzliches App-Mikrofon.

## Technische Hinweise

- Reines HTML, CSS und JavaScript, keine Build-Tools, kein Login, keine OpenAI-API.
- V2 verwendet **denselben localStorage-Schlüssel** `enflame_personal_v1` und das kompatible Importformat `enflame-nutrition` Version 1, damit vorhandene Daten erhalten bleiben.
- Persönliche Standardbegriffe liegen zusätzlich unter `learnedAliases` im JSON; alte Backups ohne dieses Feld bleiben importierbar.
- Katalog: `foods.js` (Basis), `catalog-extra.js` (Erweiterung), `parser.js` (Sprach-/Mengen-Erkennung), `app.js` (UI/Daten).
- Numerische Angaben sind bei vielen Produkten **Schätzwerte**. Entscheidend sind die Angaben von Verpackung/Hersteller und das tatsächliche Gewicht. Offline-Datenbank ist keine amtliche Vollständigkeitsgarantie.
- `test-parser.cjs`: `node test-parser.cjs` startet 14 Regressionstests anhand realer gesprochener Mahlzeiten. Getestet außerdem in Chromium: Auswertung → Prüfansicht → Speichern → Live-Dashboard und Suchfilter.
