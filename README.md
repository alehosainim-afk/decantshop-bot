# Chroto Frags Discord-Bot

Erstellt Kanäle, zeigt Duft-Karten, berät mit Knöpfen und öffnet ein Ticket pro Bestellung.

## 1. Discord-Bot anlegen
1. discord.com/developers → New Application → Bot → Token kopieren (geheim!).
2. Unter **Bot** den Schalter **Message Content Intent** einschalten (sonst liest der Berater keine Nachrichten).
3. Einladen: OAuth2 → URL Generator → Scopes `bot` und `applications.commands`; Rechte: Kanäle verwalten, Rollen verwalten, Nachrichten senden, Links einbetten, Dateien anhängen, Nachrichtenverlauf lesen, Nachrichten verwalten.
4. Auf dem Server die Rolle des Bots in den Rollen **ganz nach oben** ziehen.

## 2. Railway
Neues Projekt aus diesem GitHub-Repository. Variablen:
- `DISCORD_BOT_TOKEN` (Pflicht)
- `MONGODB_URI` (empfohlen, sonst sind Bestand und Preise nach jedem Neustart weg)
- `ORDERS_OPEN=false`, auf `true` erst, wenn Bestellungen rechtlich erlaubt sind

## 3. Auf dem Server
- `/setup` erstellt Kategorien, Kanäle, Rolle Team, Willkommensnachrichten und die Duft-Karten. Du kannst es jederzeit wiederholen, es ändert nur die Nachrichten und löscht nie etwas.
- `/bestand duft anzahl` setzt den Bestand (0 = ausverkauft, Knopf wird grau).
- `/preis duft euro` setzt den Preis eines Dufts.
- `/lager` zeigt alles auf einen Blick.

## Düfte ändern
Die Regeln und Düfte kommen aus `engine.js` (aus der Website erzeugt). Wenn du auf der Website Düfte oder Preise änderst, muss die Datei neu erzeugt werden.

## Dateien
Alle Dateien liegen direkt im Hauptordner des Repositorys (ohne Unterordner). Die Datei `gitignore.txt` in `.gitignore` umbenennen (optional).
