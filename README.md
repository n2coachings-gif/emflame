# ENFLAME Nutrition – Personal Edition v1

Kostenlose, statische Progressive Web App mit dem freigegebenen ENFLAME-Cyan-/Türkis-Design.

## Enthalten
- Kalorienring und Live-Makroübersicht
- Trainingstag: 2.850 kcal / Ruhetag: 2.550 kcal (änderbar)
- Ernährungserfassung per freiem Text oder iPhone-Tastaturdiktat
- Kostenfreier regelbasierter Parser (kein OpenAI-Konto nötig)
- Überprüfen, Bearbeiten und Löschen von Lebensmitteln/Mahlzeiten
- Gewichtserfassung, Wochenmittel und Trenddiagramm
- Tanita-Messungen aus separatem privaten Import
- Offline-Fähigkeit nach erstmaligem Laden über HTTPS
- Backup/Import als JSON ohne Cloud-/Konto-Zwang

## Kostenlos auf GitHub Pages veröffentlichen
1. Auf github.com anmelden und ein neues **öffentliches Repository** erstellen (z. B. `enflame-nutrition`).
2. **Nur die Dateien AUS diesem Projektordner** in das Repository hochladen: `index.html`, `styles.css`, `app.js`, `foods.js`, `parser.js`, `sw.js`, `manifest.webmanifest` und den Ordner `icons`.
3. Repository → **Settings** → **Pages** → **Build and deployment** → **Deploy from a branch** → Branch `main`, Folder `/(root)` → Save.
4. Nach einigen Minuten ist die Web-App unter einer Adresse wie `https://DEINNAME.github.io/enflame-nutrition/` erreichbar.
5. Auf dem iPhone die URL **mit Safari** öffnen → Teilen-Symbol → **Zum Home-Bildschirm** → Hinzufügen.
6. ENFLAME auf dem iPhone öffnen und direkt tracken. Auf iPhone-Tastatur das Mikrofon antippen, um Sprache in Text umzuwandeln.

**Achtung:** GitHub Pages dient nur als Website-Hosting. Deine Mahlzeiten werden NICHT automatisch auf GitHub hochgeladen. Die Daten bleiben lokal im Browser bzw. der installierten App. Bei anderem Gerät muss ein Backup manuell importiert werden.

## Private historische Daten übernehmen
- Die Datei `ENFLAME_PRIVATE_Tracking_Import.json` wird **separat** geliefert. **NICHT auf GitHub hochladen**, denn öffentliche Repository-Dateien kann jeder lesen.
- ENFLAME auf dem iPhone öffnen → **Profil** → **JSON importieren** → die private Datei auswählen.
- Danach sind die Tagesgesamtwerte aus Google Sheets, Morgengewichte und Tanita-Messungen sichtbar.
- Historische Tagesgesamtwerte sind bewusst **nicht** als Einzelzutaten rekonstruiert. Neue Lebensmittel werden zu einem vorhandenen Tagesgesamtwert addiert; Doppelzählungen vermeiden.
- Am 22.11. ist ein unsicheres Gewicht als **unbestätigt** markiert und wird nicht in die Wochenmittel eingerechnet.
- Für den 26. und 27. November waren die Ernährungsprotokolle zum Exportzeitpunkt noch offen.

## Grenzen & Datenschutz
- Keine KI-API, keine eigene Audioaufnahme: kostenlose Diktierfunktion der iPhone-Tastatur.
- Textparser erkennt Gramm, Milliliter, Stück und bekannte Lebensmittel; komplexe Chat-Anweisungen wie „das gleiche wie gestern, aber weniger“ muss manuell erfasst werden.
- Lebensmittelwerte im eingebauten Katalog sind Näherungswerte. Eigene Produkte lassen sich mit Verpackungsnährwerten hinzufügen.
- PWA lädt einmal online und funktioniert danach im Rahmen des Browser-Caches offline.
- Lokal gespeicherte Daten sind **nicht verschlüsselt**, nicht geräteübergreifend synchronisiert und können bei Löschung der Website-Daten verloren gehen.
- Regelmäßig unter Profil → Daten exportieren sichern. Möglichst zusätzlich in privater iCloud/Dateien-App ablegen.
- GitHub Pages auf kostenlosem Account ist für **öffentliche Repositories** nutzbar. Nutze das Repo nur für den quelloffenen App-Code, **niemals für eigene Trackingdaten oder API-Schlüssel**.

## Technische Basis
- HTML5 / CSS3 / modernes JavaScript; keine externe Library
- `localStorage` für lokale Daten, JSON-Export/-Import
- Service Worker und Web-App-Manifest
- Kein Backend, kein Datenbank-Abo, keine API-Keys, kein Build-/Installationsschritt

## Lokal auf Windows ausprobieren
`index.html` kann im Browser geöffnet werden, manche Browser-Funktionen (insbesondere Offline-Service-Worker) funktionieren aber nur über HTTPS/localhost.
Mit installiertem Python:
```
cd ENFLAME_Nutrition_V1
python -m http.server 8000
```
Dann `http://localhost:8000` aufrufen.
