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


---

## Aktualisierung 14.12.2026 – Infrastruktur- und Designentscheidungen

### Verbindliche Betriebsumgebung

- Der Nutzer betreibt re4ct als One-Person-Show und möchte keine separate Development-Infrastruktur.
- Es gibt genau ein Supabase-Projekt: `re4ct` (`jdtiwgwnxoslrmzewwwn`); kein separates Dev-Projekt anlegen.
- Vercel-Projekt `re4ct` ist mit GitHub `grospitz-wreck-it/re4ct` verbunden; Production-Deployments laufen über Pushes auf `main`.
- Vercel Environment Variables sollen für **Production und Preview**, nicht für **Development**, gelten. Preview bleibt bewusst aktiv. Die letzte geprüfte Konfiguration entsprach diesem Wunsch.
- Keine zweite Staging-/Dev-Infrastruktur aufbauen. Preview-Deployments sind zur visuellen Prüfung erlaubt, aber nicht als separate Datenbank-/Backend-Umgebung zu behandeln.
- Änderungen an der einzigen Supabase-Instanz besonders vorsichtig durchführen: versionierte Migrationen, vorherige Prüfung, Backups/Recovery-Möglichkeit und keine destruktiven Änderungen ohne Zustimmung.
- Releases bündeln: zusammenhängende Änderungen in wenigen Commits; nicht jeden Zwischenschritt auf `main` pushen, da dies Vercel-Deployments auslöst.

### Zugangsdaten – Statushinweis

- Vercel-Variablen sind angelegt: `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `OPENAI_API_KEY`, `META_APP_ID`, `META_APP_SECRET`, `SOCIAL_TOKEN_ENCRYPTION_KEY`.
- Keine Secret-Werte in dieses Dokument schreiben.
- Ob die Sensitive-Werte vollständig und korrekt befüllt sind, muss bei Bedarf in Vercel geprüft werden; ihre Werte werden hier nicht ausgelesen.
- Die Meta Developer App `Re4ct` wurde vom Nutzer angelegt. App-ID und App Secret sind in Vercel vorgesehen; Meta OAuth, Redirect-URI, Berechtigungen und App Review sind noch nicht technisch implementiert/validiert.

### Designvorgabe des Nutzers

- Die Markenwelt soll **grell Pink und Gelb** verwenden, mutig und hochwertig statt generischer SaaS-Optik.
- Tailwind CSS von Anfang an; shadcn/ui als anpassbare Komponentenbasis.
- Lucide als bevorzugtes kostenloses, konsistentes Icon-Set.
- Keine ungestalteten nativen HTML-Felder, Standardbuttons oder Browser-Menüs. Formulare, Dropdowns, Dialoge und Navigation müssen von Anfang an Teil eines hochwertigen Designsystems sein.
- Keine überladenen Menüs; progressive Offenlegung, kompakte Icon-Toolbars, Tooltips und Live-Feedback bleiben maßgeblich.
- Zentrale Screens auf Desktop und Mobile visuell prüfen.

### Nächster Schritt

- Das Repository ist weiterhin die Dokumentationsgrundlage; es gibt noch keinen bestätigten App-Code/Build. GitHub-Metadaten meldeten zuletzt Repository-Größe 0 KB, obwohl Dokumentationsdateien im Verlauf angelegt wurden – vor Implementierung den tatsächlichen Branch-/Tree-Stand erneut prüfen.
- Zuerst **Sprint 0** (technisches Fundament und App Shell) abschließen: Repository-Audit, Next.js/TypeScript/Tailwind/shadcn, i18n-Basis, Supabase SSR/Auth-Vorbereitung, CI sowie Lint/Typecheck/Build.
- Danach **Sprint 1**: Workspace, Memberships/Rollen, RLS, Brand Management, Brand Kit/Brand Voice und Locale/Zeitzone.
- Den vom Nutzer gewünschten Einstieg in Sprint 1 nicht mit einer ungeprüften Neuinitialisierung verwechseln: Sprint 0 ist im bisherigen Manifest weiterhin die notwendige technische Voraussetzung.
- Dieser Dokumentationszyklus enthält keinen App-Code und keinen ausgeführten Build; kein Build-Erfolg behaupten.


## Ergänzung 14.12.2026 – Icon- und Motion-System

- Phosphor Icons ist als einzige primäre Icon-Familie festgelegt: Bold für die reguläre UI, Duotone als gezielter Akzent.
- Animierte Icons sind ausdrücklich erwünscht, aber sparsam und zweckgebunden. Erste Einsatzfelder: AI-Aktionen, Upload/Publishing, Erfolgsmeldungen und ausgewählte Interaktionen.
- Standardweg: vorhandene Phosphor-SVGs mit CSS-Animationen bzw. den bereits eingesetzten Motion-Mitteln animieren. Dadurch bleibt die Icon-Familie konsistent und eine zusätzliche Icon-Abhängigkeit entfällt.
- Lottie/Rive oder externe Animation-Assets bleiben optionale spätere Werkzeuge; Lizenz, Performance und Reduced-Motion-Verhalten vorher prüfen.
- Keine Umsetzung von Animationen als bloße Dekoration oder dauerhafte Bewegung.

## Nächster Schritt

- Sprint 0 bleibt der notwendige technische Einstieg, da im Repository weiterhin noch kein App-Code vorhanden ist.
- Beim Aufbau der UI-Grundlage Phosphor React einbinden und zentrale Motion-Tokens/Utilities für kurze, reduzierte Interaktionen vorsehen. Keine separate Animationsbibliothek hinzufügen, solange CSS ausreicht.
- Keine App-Code-Änderung und kein Build in diesem Dokumentationsschritt.
