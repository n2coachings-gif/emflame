# ENFLAME Nutrition – Personal Edition v3.5

Kostenlose Progressive Web App (PWA) für persönliches Ernährungstracking und Gewichtsverlauf. Keine OpenAI-API und kein kostenpflichtiger Server erforderlich.

## Neu in v3.5

- **Gewichtszeiträume:** Per Tipp auf die Gewichtsdifferenz zwischen 1 Woche, 2 Wochen, 1 Monat, 3 Monaten, 6 Monaten und 12 Monaten wechseln. Die Differenz bezieht sich auf den gewählten Zeitraum.
- **Messpunkte prüfen:** Gewichtskurve berühren und gedrückt halten oder den Finger bewegen. Datum und Gewicht erscheinen direkt über der Kurve. Mit Tastaturfokus sind Pfeiltasten möglich.
- **Stabilere iPhone-Tastatur:** Die Ansicht reagiert erst nach einer kurzen Beruhigungsphase auf eine veränderte Tastaturhöhe. Während des Schreibens wird die untere Navigation ausgeblendet. Kein automatisches Scrollen bei Fokus.
- **Kalorien-Karte:** Zielanzeige vertikal überarbeitet.
- **ChatGPT-Brücke:** Unter **Erfassen → Mit ChatGPT prüfen / übernehmen** auf **In ChatGPT prüfen** tippen. ENFLAME kopiert eine vorbereitete Anfrage und öffnet ChatGPT. Die Antwort muss als `enflame-meal-v1`-JSON zurückkommen. Über **Antwort einfügen → Mahlzeit prüfen** kontrollieren und speichern. Unklare Lebensmittel können auch aus der Mahlzeitenvorschau an ChatGPT übergeben werden. Keine automatische Chat-Synchronisierung.
- Technische Erklärungen und der Hinweis unter der Gewichtskurve wurden entfernt.

## Installation / Update

1. Auf dem iPhone **Profil → Daten exportieren** ausführen und die private JSON-Datei sicher aufbewahren.
2. Inhalt dieses ZIP-Archivs in das bisherige GitHub-Pages-Repository `emflame` hochladen, **inklusive `icons/`-Ordner**. Gleichnamige Dateien überschreiben.
3. GitHub Pages weiter mit `main` und `/(root)` betreiben.
4. Safari / Home-Bildschirm-App neu öffnen. Oben erscheint **v3.5**.
5. **Nicht** die Safari-Website-Daten löschen: Mahlzeiten, Gewichte und Favoriten liegen im lokalen Speicher dieser Website.

## Technisches

- Gleicher `localStorage`-Schlüssel (`enflame_personal_v1`) und gleiches Schema wie ältere Versionen – kein automatisches Zurücksetzen.
- Neuer Service-Worker-Cache (`enflame-nutrition-v3.5.0`) zum Neuladen aktualisierter Assets.
- Umfangreiche Tests sind möglich im Headless-Chromium. Ein realer iOS-Safari-Test ist trotzdem erforderlich, da Apple's Tastaturverhalten nicht vollständig simuliert werden kann.
- Die Datenquelle Open Food Facts kann fehlerhafte Produktangaben enthalten; Hersteller- und Verpackungswerte haben Vorrang. Unklare Lebensmittel müssen vor dem Speichern geprüft werden.
