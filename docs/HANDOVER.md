# re4ct — Handover

**Stand:** 14.12.2026, 08:xx CET  
**Repository:** https://github.com/grospitz-wreck-it/re4ct  
**Branch:** main  
**Letzter bekannter Commit vor diesem Handover:** Initial commit (60102878b09f53d3028f9e79d54159cf919c80f4)

## 1. Projektzustand

- GitHub-Repository ist erreichbar, öffentlich und das verbundene GitHub-Konto besitzt Admin-/Push-Rechte.
- Default-Branch: `main`.
- Repository war beim Audit praktisch leer: nur `README.md` mit `# re4ct`.
- Noch keine Anwendung, kein Package-Manager-Setup, keine CI-Workflows oder Supabase-Migrationen im Repository vorhanden.
- Der Nutzer zeigte einen Vercel-Deployment-Eintrag, der als „Manually deployed“ und „No active routes“ angezeigt wurde. Eine automatische Git-Integration ist nicht verifiziert.

## 2. Supabase

- Projektname: `re4ct`
- Projekt-Ref: `jdtiwgwnxoslrmzewwwn`
- Region: `eu-west-1`
- Status: `ACTIVE_HEALTHY`
- PostgreSQL: 17
- Tabellen im Schema `public`: keine
- Migrationen: keine
- Edge Functions: keine
- Supabase Security-/Performance-/Health-Prüfung: abgeschlossen, keine Findings gemeldet.
- `pgvector` ist verfügbar, aber nicht installiert. Für den ersten Vertical Slice nicht erforderlich.
- Projekt-URL: `https://jdtiwgwnxoslrmzewwwn.supabase.co`
- Ein Publishable Key ist vorhanden; Key-Werte werden nicht im Handover dokumentiert.

## 3. In diesem Zyklus umgesetzt

- Verbindliches Manifest in `docs/DEVELOPMENT-MANIFEST.md` aufgenommen.
- Dieses Handover als zentrale Chat-Wechsel-Datei angelegt.
- Keine Datenbankänderungen, keine Secrets, keine Worker und keine Deployments ausgeführt.

## 4. Build und Tests

- Kein App-Build möglich oder ausgeführt: Im Repository ist noch keine App vorhanden.
- Keine Tests/Lint/Typecheck-Skripte vorhanden.
- GitHub-Repository-Struktur und Supabase-Projektstatus geprüft.
- Supabase Security/Performance/Health-Prüfungen abgerufen.

## 5. Offene Punkte

- Vercel-Projekt mit GitHub-Repository verbinden bzw. prüfen, ob der angezeigte manuelle Deployment-Eintrag dazu gehört.
- Domain `re4ct.app` in Vercel einrichten und DNS/SSL prüfen, wenn der erste App-Deploy bereitsteht.
- Lokalen Projektordner/Cloudflare-Bestand des Nutzers noch nicht einsehen können; dieser Audit basiert auf den verbundenen GitHub- und Supabase-Zugängen.
- OpenAI- und Meta-Zugänge wurden noch nicht eingerichtet.
- Meta Developer App und benötigte Berechtigungen müssen parallel zum Produktaufbau geprüft werden.

## 6. Nächster sinnvoller Schritt

**Sprint 0, Schritt 1: Repository-Grundlage anlegen.** Vorherige lokale Projektdateien des Nutzers prüfen, falls sie bereits existieren, damit nichts überschrieben oder doppelt initialisiert wird. Falls das GitHub-Repository die vollständige Ausgangsbasis ist, Next.js/TypeScript/Tailwind/shadcn und next-intl schlank einrichten, App Shell und Design Tokens anlegen, Supabase SSR vorbereiten sowie Lint/Typecheck/Build und CI hinzufügen.

## 7. Startanweisung für den Folge-Chat

Zuerst `docs/DEVELOPMENT-MANIFEST.md` und dieses Dokument lesen. Dann den aktuellen GitHub-Stand erneut prüfen und mit dem lokalen Projektordner abgleichen. Nicht neu initialisieren, bevor geklärt ist, ob der Nutzer bereits lokale Dateien hat. Danach Sprint 0 gezielt fortsetzen. Nach jedem Build-/Implementierungszyklus dieses Handover aktualisieren.
