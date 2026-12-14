# Brand Kit – MVP-Spezifikation

## Markenprofil
Name, Website, Branche, Kurzbeschreibung, Logo-URL.

## Visuelle Identität
Primärfarbe, Sekundärfarbe, Akzentfarbe, Hintergrundfarbe; Überschriften- und Fließtext-Schrift. Farbwerte sind Hex-Farben (#RRGGBB). Die Oberfläche zeigt eine Live-Preview.

## Brand Voice je Sprache
Profilsprache (de-DE oder en-US), Tonalität, Zielgruppe, Markenpersönlichkeit, bevorzugte Begriffe, zu vermeidende Begriffe und Beispieltext. Begriffe werden als Listen gespeichert.

## Speicherung und Berechtigungen
Eine atomare RPC speichert Markenprofil und Brand Voice gemeinsam. Nur authentifizierte Workspace-Owner, Admins und Editors dürfen speichern. Viewer erhalten Lesezugriff. Die RPC prüft die Workspace-Rolle serverseitig.

## Medien
Der MVP speichert vorerst eine Logo-URL. Upload, Medienverwaltung und R2 folgen später. Keine Binärdaten in PostgreSQL.

## Folgeintegration
Brand-Kit-Daten werden später als Kontext für KI-Generierung, Templates und Content-Varianten verwendet.
