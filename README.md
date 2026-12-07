# ENFLAME Nutrition – Personal Edition v3.6

Dieses Update baut auf ENFLAME v3.5 auf und erhält die lokale Datenbank (`localStorage`-Schlüssel `enflame_personal_v1`, Schema v1).

## Korrekturen

- **iPhone-Tastatur:** Keine wiederholten Änderungen mehr an `--enflame-viewport-height` oder Scrollpositionen. Die Layout-Höhe ist fixiert (`100svh`). Die Texteingabe befindet sich direkt am Anfang des Tabs „Erfassen“, sodass iOS sie beim Diktieren nicht erst nach oben holen muss. Die Navigation wird beim Bearbeiten eines Felds ausgeblendet und danach eingeblendet. Das muss am echten iPhone getestet werden; WebKit lässt sich im Desktop-Browser nicht vollständig simulieren.
- **ChatGPT-App statt Browser:** ENFLAME bereitet auch bei leerem Mahlzeitenfeld eine vollständige Anweisung vor und versucht sie in die Zwischenablage zu kopieren. Ein zweiter expliziter Tipp öffnet mit `chatgpt://` die installierte ChatGPT-App, sofern iOS diesen App-Link zulässt. Wenn iOS ihn blockiert, ChatGPT manuell per App-Icon starten und den vorbereiteten Prompt einfügen. Es gibt keine automatische Synchronisierung oder offiziell unterstützte Garantie für die App-Öffnung aus einer PWA.
- **Korrektes Antwortformat:** Der Auftrag enthält das Schema `enflame-meal-v1` mit Datum, Lebensmitteln, Menge in g/ml und Nährwerten je Portion. Du kannst direkt in ChatGPT nach dem Einfügen diktieren. Die App importiert erst nach Prüfung; sie speichert die Antwort nicht automatisch.
- **Einfachere Rückübertragung:** „Antwort einfügen“ zeigt erst dann das JSON-Eingabefeld und versucht die Zwischenablage auszulesen (ggf. iOS-Einfügegenehmigung). Ansonsten manuell einfügen. Die bestehende Prüfansicht und Gewichtsgraphen bleiben erhalten.

## Installation

1. Auf dem iPhone **Profil → Daten exportieren** und ein sicheres Backup erstellen.
2. Alle Dateien des ZIP-Inhalts samt `icons/` in dein bestehendes GitHub-Pages-Repository `emflame` hochladen und Dateien mit gleichem Namen ersetzen.
3. Website/Home-Bildschirm-App neu öffnen. Oben muss **v3.6** stehen.
4. Keine Website-Daten löschen: Mahlzeiten, Gewichte und Favoriten sind nur auf diesem Gerät im Browserspeicher abgelegt.

**Hinweise:** `chatgpt://` ist ein nicht offiziell garantierter Deep-Link. Die Zwischenablage benötigt je nach iOS-Version eine Berechtigung. Die PWA kann die ChatGPT-App nicht zwingen, einen Prompt automatisch einzusetzen oder abzuschicken. Die manuelle Einfügeaktion bleibt notwendig.
