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


---

## Implementierungszyklus 14.12.2026 – Foundation + Workspace/Brand Start

### Repository / Branch

- Ausgangsstand: Commit `12dee8faccf998a0bebeac7dbeec064d074e9304` auf `main`; Repository enthielt nur Dokumentation.
- Implementierung wurde in einer Vercel-Code-Sandbox (`re4ct-foundation`, Region `fra1`, Node 22) erstellt und geprüft.
- Code wurde in mehreren Korrektur-Commits auf GitHub `main` gespeichert; aktueller Stand: `e5b332ceb5678dd49990094a3b2f12121f96c799`.

### Umgesetzt

- Next.js 16.5.1 App Router, React 19, TypeScript, Tailwind CSS v4 und PostCSS-Integration.
- Radix-basierte, shadcn-kompatible UI-Grundlage mit eigener Button- und Tooltip-Komponente. Die shadcn-CLI-Auswahl wurde nicht abgeschlossen, weil der interaktive Preset-Dialog im nichtinteraktiven Lauf stehen blieb; Komponentenbasis daher bewusst manuell angelegt.
- Phosphor Icons React, Geist Fonts, re4ct-Farb-Tokens und Reduced-Motion-Regeln.
- next-intl mit Deutsch als Standard (`/`) und Englisch unter `/en`, lokalisierte Landingpage, Login, Registrierung und Workspace-Route.
- Editorial gestaltete öffentliche Landingpage mit Pink/Gelb/Anthrazit, responsive Studio-Motiv und dezenten Animationen.
- Supabase SSR Browser-/Server-Clients, Session-Refresh im `src/proxy.ts`, E-Mail/Passwort-Login/Registrierung und Auth-Callback.
- Workspace-Onboarding mit atomarer RPC `create_workspace_with_owner`; Workspace-Ansicht und Brand-Liste.
- Brand-Erstellung (Name, Website, Branche) plus initiales Brand-Voice-Profil.
- Datenbanktabellen `workspaces`, `workspace_memberships`, `brands`, `brand_voice_profiles`; RLS aktiviert.
- SECURITY DEFINER-Hilfsfunktionen `is_workspace_member` und `has_workspace_role` beheben rekursive Membership-RLS-Abfragen. Brand-Insert-Policy prüft zusätzlich `created_by = auth.uid()`. Hilfsfunktionen sind auf die aktuelle `auth.uid()` begrenzt; fremde User-IDs liefern keine Membership-Auskunft.
- GitHub Actions Workflow `.github/workflows/ci.yml` für Typecheck, Lint und Build.
- `.env.example` angelegt; enthält nur Variablennamen/Platzhalter, keine Secrets.

### Wichtige Dateien

- `src/app/[locale]/page.tsx`, `src/components/marketing/landing-page.tsx`
- `src/app/[locale]/login/page.tsx`, `src/app/[locale]/register/page.tsx`, `src/components/auth/auth-form.tsx`
- `src/app/[locale]/workspace/page.tsx`, `src/app/[locale]/workspace/actions.ts`
- `src/components/workspace/brand-create-form.tsx`, `src/components/workspace/workspace-onboarding.tsx`
- `src/lib/supabase/{client,server}.ts`, `src/proxy.ts`
- `src/i18n/*`, `src/messages/{de,en}.json`
- `src/app/globals.css`, `src/components/ui/*`, `docs/DESIGN_SYSTEM.md`
- Vier SQL-Migrationen unter `supabase/migrations/`.

### Datenbank – bereits in Supabase-Projekt `jdtiwgwnxoslrmzewwwn` angewendet

1. `20261214085702 create_workspace_and_brand_foundation`
2. `20261214085713 harden_workspace_rls_policies`
3. `20261214090252 enforce_brand_creator_identity`
4. `20261214090331 scope_rls_helpers_to_current_user`

Nachkontrolle ergab vier Tabellen im Schema `public`, alle mit RLS aktiviert. Noch keine Workspace-/Brand-Datensätze vorhanden.

### Environment

- Erwartete Variablen siehe `.env.example` und vorhandene Vercel-Environment-Variablen.
- Keine Secrets in Dateien oder Handover kopiert.
- Kein neues Supabase-Projekt und keine Development-Umgebung angelegt.

### Tatsächliche Prüfungen

- `npm run typecheck` – erfolgreich.
- `npm run lint` – erfolgreich.
- `npm run build` – erfolgreich mit Next.js 16.5.1 / Turbopack; Routen für Landingpage, Login, Registrierung, Workspace und Auth-Callback wurden erzeugt.
- Lokaler HTTP-Smoke-Test lieferte HTTP 200 für `/`, `/login`, `/register` und `/en`.
- Keine automatisierten E2E-Tests und keine Tests mit einem echten registrierten Benutzer durchgeführt.

### Bekannte Lücken / offene Entscheidungen

- Brand Kit und Brand Voice können bislang angelegt, aber noch nicht vollständig bearbeitet werden.
- Teamverwaltung und UI für Rollen-/Mitgliederänderungen fehlen.
- Passwort-Reset-Flow fehlt.
- Die Workspace-Abfrage wählt aktuell die erste Mitgliedschaft; Workspace-Switcher ist noch nicht implementiert.
- Vercel-Production-Deployment für Commit `e5b332c` ist `READY`; URL: `https://re4ct-50omrkcm2-grospitz-wreck-its-projects.vercel.app`. Vercel-Alias `re4ct.vercel.app` ist gesetzt; die Custom Domain `re4ct.app` war in der Deployment-Aliasliste nicht enthalten und muss separat geprüft werden.
- GitHub Actions CI ist aktiv. Der Lauf für Commit `33ccbc0` (gleicher App-Code, nach Lockfile-Entfernung) war erfolgreich; der Lauf für `e5b332c` ist zum Zeitpunkt dieses Handover noch in Arbeit.

### Nächster sinnvoller Schritt

1. CI-Lauf für `e5b332c` abschließen lassen.
2. Custom Domain `re4ct.app` und DNS/SSL-Zuordnung prüfen.
3. Registrierung mit echtem Benutzer testen, Workspace anlegen, Marke anlegen und RLS-Zugriffe verifizieren.
4. Brand-Kit-/Brand-Voice-Bearbeitung und Workspace-Mitgliederverwaltung vervollständigen.

### Startanweisung Folge-Chat

Zuerst dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` lesen. Dann Deployment-/CI-Status prüfen. Nicht erneut initialisieren. Als Nächstes Lockfile/Build bereinigen und echte Auth-/RLS-Smoke-Tests durchführen.


### Nachtrag – Lockfile und Migration-Alignment

- Das initiale `package-lock.json` war beim Transfer unvollständig; es wurde aus dem Repository entfernt. Vercel und CI installieren derzeit über `npm install`. Ein Lockfile kann später in einem verifizierten vollständigen Commit ergänzt werden.
- GitHub Actions verwendet daher kein `cache: npm`, da ohne Lockfile kein npm-Cache-Key berechnet werden kann.
- Die Dateinamen der Migrationen 3 und 4 wurden auf die bereits in Supabase registrierten Versionen `20261214090252` und `20261214090331` angepasst. Damit stimmen Repository und Supabase-Migrationshistorie überein.
- Vier Datenbankmigrationen sind angewendet; vier öffentliche Tabellen mit aktivierter RLS sind vorhanden.
