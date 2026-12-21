# re4ct – offene Datenschutzpunkte

Stand: 21.12.2026

Diese Liste trennt im Code belegte Tatsachen von Nachweisen und Entscheidungen, die vor einem öffentlichen Produktivstart noch erbracht werden müssen.

## Priorität 1 – vor öffentlichem Produktivstart klären

1. **Cloudflare-DPA-Annahme nachweisen.** Das deutsche DPA v3 liegt vor. Es wird laut Dokument mit Klick auf „Accept“ oder anderweitiger Vereinbarung wirksam. Die verfügbare Cloudflare-API liefert keinen Annahmestatus und keinen Zeitstempel. In Cloudflare Legal/Account-Dokumenten prüfen und Nachweis ablegen.
2. **AVV/DPA je Anbieter und Vertragskonto dokumentieren.** Supabase, Vercel und Resend: gültige DPA-Fassung, Einbeziehung in die jeweils akzeptierten Onlinebedingungen, Datum/Beleg und Rollen/Unterauftragnehmer festhalten. Für OpenAI oder Google Gemini nur dann ergänzen, wenn der jeweilige Provider tatsächlich aktiviert wird.
3. **Vercel-Standort und Protokollaufbewahrung.** Production-/Preview-Region, Edge-/Function-Standorte, Log-Inhalte und Retention aus dem Vercel-Projekt bzw. Vertrag feststellen.
4. **Supabase-Aufbewahrung und Auth-Mailweg.** Auth-E-Mail-Konfiguration (SMTP/Standardversand), Auth-Logs, Datenbank-Backups und deren Löschfristen prüfen. Das Projekt ist in eu-west-1; der konkrete SMTP-Weg ist nicht belegt.
5. **Account-/Workspace-Löschung implementieren oder operativ verbindlich festlegen.** Derzeit ist kein durchgängiger Self-Service-Löschprozess über alle Datentypen belegt. Festlegen, wie Nutzer, Workspaces, Inhalte, Medien, Kommentare, Metriken, OAuth-Verbindungen und Einladungen vollständig gelöscht werden; Backups und gesetzliche Aufbewahrung gesondert behandeln.
6. **Social-Daten-Retention festlegen.** Für synchronisierte Facebook-/Instagram-Kommentare und Performance-Daten sind keine allgemeinen automatischen Fristen belegt. Definieren, wann diese Daten bei Disconnect, Accountlöschung oder Inaktivität gelöscht werden.
7. **Drittlandtransfers und Subprozessoren prüfen.** Für jeden Provider aktuelle Unterauftragnehmerliste, tatsächliche Verarbeitungsorte und anwendbare Transferinstrumente (z. B. Angemessenheitsbeschluss/DPF oder SCCs) dokumentieren. Keine pauschale Annahme aus einem älteren DPA-Text übernehmen.

## Priorität 2 – Produkt- und Betriebsentscheidungen

8. **Datenminimierung bei KI-Prompts.** Dokumentieren, welche Brand-/Draft-/Media-Daten je KI-Route tatsächlich in den Prompt gelangen. Optionales KI-Feature und Providerwechsel im Produkt transparent machen.
9. **Betroffenenanfragen-Prozess.** Interne Zuständigkeit, Identitätsprüfung, Fristen, Export, Berichtigung und Löschung festlegen; Kontakt info@pxxl.com überwachen.
10. **Cookie-/Browser-Speicher-Inventar.** Live im Browser prüfen, welche Cookies und Local-Storage-Einträge von App, Supabase, Vercel und eingebundenen Komponenten tatsächlich gesetzt werden. Der Code-Review fand kein separates Werbe-/Analytics-SDK.
11. **Incident-/Datenpannenprozess.** Interne Erkennung, Eskalation, Dokumentation und 72-Stunden-Bewertung nach Art. 33 DSGVO festlegen; Provider-Meldewege und Ansprechpartner hinterlegen.
12. **Auftragsverarbeiter-Verzeichnis und TOMs.** Anbieter, Zweck, Datenkategorien, Betroffenengruppen, Regionen, Löschregeln, Zugriffsschutz, Verschlüsselung, Backups und Supportzugriffe in einem internen Verzeichnis bündeln.

## Bereits im Code bzw. Konto nachvollzogen

- Supabase für Auth und Datenbank; Projektregion eu-west-1 (Irland).
- Vercel für Hosting; Team/Projekt im Pro-Kontext.
- Cloudflare R2 für Medien; Cloudflare AI als Standardprovider; OpenAI und Gemini sind alternative Codepfade.
- Resend wird im aktuellen Anwendungscode für Workspace-Einladungen verwendet; Konto-Region eu-west-1. Einladungen laufen nach sieben Tagen ab.
- Social-OAuth für Meta (Facebook/Instagram) und LinkedIn; Social-Tokens werden serverseitig AES-256-GCM-verschlüsselt.
- Entwürfe im Papierkorb werden nach zehn Tagen samt zugehöriger Medien gelöscht.
- Kein separates Website-Analytics-/Werbe-SDK in den geprüften Abhängigkeiten bzw. relevanten Anwendungspfaden gefunden.
- Cloudflare-DPA v3 liegt vor; die Annahme im Konto ist nicht nachweisbar.
