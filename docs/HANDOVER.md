# re4ct – Handover

**Stand:** 14.12.2026, Meta OAuth Callback Diagnose nach Nutzer-Rückmeldung  
**Repository:** https://github.com/grospitz-wreck-it/re4ct  
**Branch:** `main`  
**Letzter bestätigter Code-Commit:** `fd094ee7a7b341a0a36ef8661c3275fb3b15d063` – `fix(meta): harden OAuth state cookie and diagnostics`; aktueller Diagnose-Fix folgt.  
**Production-Deployment:** `dpl_98pUkWDEcYN2NaQShgBFCg73Wdxo` – READY (Commit `f4587e2`)  
**Production-URL:** https://re4ct.vercel.app  
**Deployment-URL:** https://re4ct-60tas8n1y-grospitz-wreck-its-projects.vercel.app  
**Manifest:** `docs/DEVELOPMENT-MANIFEST.md` (Version 1.2)  
**Vorheriger Grundlagenstand:** `docs/HANDOVER-FOUNDATION.md`  
**Brand-Kit-Spezifikation:** `docs/BRAND-KIT-SPEC.md`

## 1. Produkt- und Architekturstatus

re4ct ist eine AI-native Content Performance Platform. Das Content-Piece bleibt das zentrale Produktobjekt. Der Ablauf ist Idee → Kreation → Bearbeitung → Varianten → Freigabe → Planung → Veröffentlichung → Performance.

Bestehender Stack:
- Next.js 16.5.1 / React 19.3.1 / TypeScript 5
- Tailwind CSS v4, next-intl
- Phosphor Icons (`@phosphor-icons/react`) – bestehende Implementierung; keine zusätzliche Icon-Library einführen
- Supabase PostgreSQL/Auth/RLS, Projekt `jdtiwgwnxoslrmzewwwn`, Region eu-west-1
- Vercel Production, GitHub `main` Auto-Deploy
- Meta Graph API v27.0 als erster Social-Provider
- modularer Monolith; keine zusätzlichen Microservices oder Datenbanken

## 2. Was funktioniert und wurde praktisch bestätigt

- Nutzerregistrierung und E-Mail-Bestätigung funktionieren. Der Nutzer hat den Bestätigungslink geöffnet und den Workspace erreicht.
- Workspace `meineschranke` wurde im Screenshot als Owner angezeigt.
- Vercel erkennt das Projekt als Next.js; Production-Alias `re4ct.vercel.app` ist vorhanden.
- Die offiziellen Logo-Assets sind in Marketing, Auth und Workspace eingebunden; das Browser-Icon ist auf das Icon-WebP umgestellt.
- Brand Kit / Brand Voice sind implementiert; Speicherung erfolgt über `save_brand_kit`.
- Social Accounts öffnen als kompakter Dialog direkt aus der Workspace-Navigation; keine eigenständige Seite im Nutzerfluss.
- Meta-OAuth-Connect- und Callback-Routen sind implementiert.
- Die Production-Version für Commit `f4587e2` wurde von Vercel erfolgreich gebaut und ist READY. Die Build-Ausgabe zeigt die Routen:
  - `/api/social/meta/connect`
  - `/api/social/meta/callback`
  - `/[locale]/workspace/social-accounts` (Legacy-Redirect zum Workspace)
- TypeScript-Prüfung innerhalb von `next build` ist erfolgreich durchgelaufen.

## 3. Implementierte Social-Connector-Funktion

### UI
- Social-Accounts-Übersicht mit Empty-, Connected-, Error- und Statusmeldungen.
- Meta verbinden.
- Facebook Pages und verknüpfte Instagram Professional Accounts anzeigen.
- Konten aktivieren/pausieren.
- Konten trennen.
- Navigationseintrag `Social accounts` führt zur neuen Seite.

### OAuth / Meta
- Server Route Handler: `GET /api/social/meta/connect`.
- Callback: `GET /api/social/meta/callback`.
- OAuth-State ist kryptografisch zufällig, kurzlebig und in einem HttpOnly-/SameSite-Cookie abgelegt.
- Angemeldeter Nutzer und Workspace-Rolle werden vor dem OAuth-Start und Callback serverseitig geprüft.
- Authorization Code wird serverseitig getauscht; anschließend wird ein Long-Lived User Token angefordert.
- Abfrage der verwaltbaren Seiten samt verknüpftem Instagram-Konto.
- Graph API Version: `v27.0`.
- Angeforderte Scopes:
  - `pages_show_list`
  - `pages_read_engagement`
  - `pages_manage_posts`
  - `instagram_basic`
  - `instagram_content_publish`

### Speicherung und Sicherheit
- `social_accounts`: mandantenbezogene Kontometadaten.
- `social_account_tokens`: separate Tabelle für verschlüsselte Zugangstokens.
- Tokens werden mit AES-256-GCM und `SOCIAL_TOKEN_ENCRYPTION_KEY` verschlüsselt.
- Token-Tabelle hat RLS aktiviert und ist für `anon` und `authenticated` vollständig gesperrt; Zugriff erfolgt nur serverseitig über einen server-only Supabase Admin Client.
- Admin Client verwendet `SUPABASE_SECRET_KEY` ausschließlich serverseitig. Nutzeridentität und Workspace-Rolle werden vorher mit dem normalen Session-Client geprüft.
- Metadaten-Tabelle hat RLS für Workspace-Mitglieder und schreibende Rollen Owner/Admin/Editor.
- Trennen löscht Account und Credentials kaskadierend.
- Es werden keine Tokenwerte an Client-Komponenten übergeben.

## 4. Betroffene Dateien

Neu:
- `src/lib/social/meta.ts` – AES-256-GCM Tokenverschlüsselung.
- `src/lib/supabase/admin.ts` – server-only Admin Client.
- `src/app/api/social/meta/connect/route.ts` – OAuth-Start.
- `src/app/api/social/meta/callback/route.ts` – Code-Austausch, Page-/IG-Ermittlung, Speicherung.
- `src/components/workspace/social-accounts-dialog.tsx` – kompakter Dialog.
- `src/app/[locale]/workspace/social-accounts/page.tsx` – Legacy-Redirect auf Workspace mit geöffnetem Dialog.
- `src/app/[locale]/workspace/social-accounts/actions.ts` – Aktivieren/Pausieren/Trennen.
- `supabase/migrations/20261214103000_add_social_accounts.sql` – versionierte Migration im Repository.

Geändert:
- `src/app/[locale]/workspace/page.tsx` – Social Accounts Navigation ist ein Link.
- `docs/DEVELOPMENT-MANIFEST.md` – Version 1.1, Social-Connector-Spezifikation und ADR-017.

## 5. Datenbank / Migration

Supabase Production Migration wurde erfolgreich angewendet:
- Migrationsname: `add_social_accounts`
- tatsächliche Supabase-History-Version: `20261214100234`
- Repository-Migrationsdatei: `supabase/migrations/20261214103000_add_social_accounts.sql`

Verifiziert:
- `social_accounts` existiert.
- `social_account_tokens` existiert.
- Migration erscheint in `list_migrations`.

Hinweis: Die Dateizeitmarke im Repository (`20261214103000`) stimmt nicht mit der vom Supabase-MCP-Apply erzeugten History-Version (`20261214100234`) überein. Vor künftigen Migrationen Schema-/History-Drift prüfen; die Migration nicht blind erneut anwenden.

## 6. Vercel-Konfiguration

Projekt: `re4ct`, ID `prj_93g8kK7swZ3r2T8Gx7J56amuj98p`.

Bereits bestehende Variablen (keine Werte dokumentieren):
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `OPENAI_API_KEY`
- `META_APP_ID`
- `META_APP_SECRET`
- `SOCIAL_TOKEN_ENCRYPTION_KEY`

Neu:
- `META_REDIRECT_URI` – Production-only, aktuell `https://re4ct.vercel.app/api/social/meta/callback`.

Die aktuelle READY-Production-Version für Docs-Commit `bb32c9b` wurde nach der Anpassung von `META_REDIRECT_URI` gebaut und enthält den aktuellen Wert. Für diesen Variablenwechsel ist kein weiterer Redeploy erforderlich. Für OAuth muss der Nutzer die kanonische Host-Adresse `https://re4ct.vercel.app` verwenden, damit die Supabase-Session-Cookies auf derselben Domain beim Meta-Callback ankommen.

Keine Secret-Werte in Git, Dokumentation oder Chat speichern.

## 7. Build, Tests und Sicherheitsprüfung

Tatsächlich ausgeführt:
- Vercel Production Build für Commit `089f89a`: erfolgreich, READY.
- Next.js Build: `Compiled successfully`.
- TypeScript innerhalb des Builds: erfolgreich.
- Supabase Migration: erfolgreich.
- DB-Abfrage auf Vorhandensein beider Tabellen: erfolgreich.
- Supabase Security Issues: keine neuen Social-Tabellen-Probleme zurückgemeldet; bestehende Warnungen betreffen bereits vorhandene SECURITY DEFINER-Funktionen und deaktivierten Leaked-Password-Schutz. Diese sind nicht Teil dieser Migration.
- Separater `npm run lint`: in diesem Zyklus nicht ausgeführt.
- Automatisierter OAuth-End-to-End-Test: nicht ausgeführt.
- Echter Meta-Verbindungsdurchlauf mit Facebook-/Instagram-Konten: noch nicht bestätigt.

## 8. Externe Meta-Konfiguration – notwendiger nächster Handgriff

In Meta Developer Console muss die exakte OAuth Redirect URI eingetragen werden:

`https://re4ct.vercel.app/api/social/meta/callback`

Zusätzlich prüfen:
- Facebook Login Produkt ist in der Meta App eingerichtet.
- OAuth-Client-/Web-OAuth-Einstellungen und gültige OAuth Redirect URI sind aktiv.
- App Domains enthalten `re4ct.vercel.app` (später zusätzlich `re4ct.app`).
- Die angeforderten Permissions sind im App-Modus für die testenden Nutzer verfügbar.
- Für externe Nutzer sind je nach Permission App Review und Advanced Access erforderlich.
- Business Verification und App Review sind gegebenenfalls erforderlich.

Meta unterstützt über den verwendeten Instagram-API-mit-Facebook-Login-Weg nur Professional Accounts (Business/Creator), die mit einer Facebook Page verbunden sind. Private Instagram-Konten werden nicht erkannt.

## 9. Bekannte Einschränkungen / Risiken

- Die Verbindung wurde noch nicht mit einem realen Meta-Konto end-to-end verifiziert.
- Die Meta Developer Console wurde nicht durch uns konfiguriert; Redirect URI muss dort ergänzt werden.
- Es wird aktuell jede zurückgegebene Facebook Page automatisch importiert. Die Auswahl erfolgt nach dem Import über Aktivieren/Pausieren. Eine Auswahlmaske vor dem Speichern ist noch offen.
- Große Page-Listen: Graph API Pagination fehlt.
- Reconnect, Ablauf-/Widerrufsstatus, Token-Erneuerung und Meta-seitiger Berechtigungswiderruf fehlen.
- Die gespeicherte Token-Expiry wird konservativ vom Long-Lived User Token abgeleitet; Page-Token-Lebensdauer ist separat zu verifizieren.
- Publishing ist nicht implementiert. Die Verbindung allein erlaubt noch keine Veröffentlichung.
- `re4ct.app` ist weiterhin nicht als Custom Domain bestätigt/zugeordnet; derzeit existiert `re4ct.vercel.app`.
- Die Social-Seite nutzt aktuell deutsche Texte direkt in der Komponente; vollständige next-intl-Lokalisierung ist nachzuziehen.

## 10. Nächste Schritte – in Reihenfolge

1. Exakte Redirect URI in der Meta Developer Console eintragen.
2. In re4ct unter `https://re4ct.vercel.app/workspace` im Social-Accounts-Dialog als Owner Meta verbinden.
3. Facebook Page und Instagram Professional Account testen; Datenbankeinträge, UI und Tokenverschlüsselung verifizieren, ohne Tokens auszulesen.
4. Fehlerfälle testen: Abbruch, verweigerte Scopes, keine Pages, fehlende IG-Verknüpfung, erneute Verbindung.
5. Graph API Pagination, Reconnect und Ablaufstatus ergänzen.
6. Danach Publishing-Adapter und Job-Flow planen; erst dann Beiträge veröffentlichen.

## 11. Startanweisung für den Folge-Chat

Zuerst `docs/HANDOVER.md` und `docs/DEVELOPMENT-MANIFEST.md` lesen. Dann aktuellen `main`-Commit, Vercel Deployment und Supabase-Migrationshistorie prüfen. Keine Migration erneut anwenden, ohne History/Schema abzugleichen. Als Erstes die Meta Redirect URI in Meta konfigurieren und einen echten OAuth-Durchlauf verifizieren. Vorhandene Nutzeränderungen nicht überschreiben.


## 12. Brand logo asset rollout – 14.12.2026

The owner added the official logo variants under `apps/web/public/brand/`:
- `react-logo.webp` – standard logo, used for the marketing header/footer, auth panel and workspace navigation.
- `react-logo-icon.webp` – compact icon mark, configured for browser tab/favicon and used as a small visual brand element in the workspace hero.
- PNG and text-only variants are retained in the source folder for future export/compatibility needs.

Because Vercel currently builds the Next.js app from the repository root, the two WebP runtime files are mirrored at `public/brand/`. The `src/app/icon.svg` convention file was removed from the tree so the explicit Next.js metadata icon configuration points to the supplied icon WebP instead. Runtime URLs:
- `/brand/react-logo.webp`
- `/brand/react-logo-icon.webp`

Changed UI files:
- `src/components/marketing/landing-page.tsx`
- `src/components/auth/auth-form.tsx`
- `src/app/[locale]/workspace/page.tsx`
- `src/app/layout.tsx`

Docs updated:
- `docs/DESIGN_SYSTEM.md`
- `docs/DEVELOPMENT-MANIFEST.md`
- `docs/HANDOVER.md`

The logo rollout does not change Supabase schema, authentication, Meta OAuth, or secrets. Vercel Production Build für Commit `1681598` ist READY. `next build` meldet `Compiled successfully`, TypeScript ist erfolgreich, und die bekannten App-Routen wurden generiert. Die visuelle Prüfung in einem echten Browser (insbesondere Favicon-Darstellung und Logo-Proportionen) steht noch aus.

## 13. UX-Korrektur Social Accounts – Modal statt eigener Seite

**Anforderung:** Die Social-Account-Verwaltung soll keine eigenständige
Seite sein. Sie muss kompakt als Popup/Modal im Workspace erscheinen.
Nur eine einzige Meta-Verbindungsaktion, keine doppelten CTAs und keine
wiederholten Leerzustands-Aufforderungen.

### Umsetzung im Code
- Neu: `src/components/workspace/social-accounts-dialog.tsx`
  - Client-Dialog mit Overlay, Escape-Schließen und Klick-außerhalb.
  - Ein zentraler Meta-Connect-Button im Dialog-Footer.
  - Verbundene Konten in einer kompakten Liste.
  - Aktivieren/Pausieren und Trennen inline.
  - Status-/Fehlermeldungen nach OAuth-Rückkehr.
- `src/app/[locale]/workspace/page.tsx`
  - Navigationseintrag öffnet Dialog statt auf eine Seite zu navigieren.
  - Konten werden serverseitig aus dem aktuellen Workspace geladen.
  - OAuth-/Action-Query-Status öffnet den Dialog automatisch.
- `src/app/api/social/meta/connect/route.ts`
  - Fehler führen zurück zum Workspace mit Dialogstatus.
- `src/app/api/social/meta/callback/route.ts`
  - Erfolg/Fehler führen zurück zum Workspace, Dialog wird geöffnet.
- `src/app/[locale]/workspace/social-accounts/actions.ts`
  - Aktivieren/Pausieren/Trennen kehrt zum Workspace zurück.
- `src/app/[locale]/workspace/social-accounts/page.tsx`
  - Legacy-Route wird auf Workspace mit geöffnetem Dialog umgeleitet;
    keine eigenständige Seite mehr.

### UX-Regeln ergänzt
`docs/DEVELOPMENT-MANIFEST.md` wurde auf Version 1.2 angehoben.
Neue Regel: Integrations- und Einstellungsflächen kompakt kontextuell
öffnen, ein primärer CTA, keine redundanten Buttons/Erklärungen.

### Daten / Sicherheit
Keine Datenbankmigration und keine neuen Secrets. OAuth-State,
serverseitige Tokenverschlüsselung, Workspace-/Rollenprüfung und RLS
bleiben unverändert.

### Verifikation
Noch ausstehend bis Vercel den neuen Commit gebaut hat:
- Production Build / TypeScript.
- Sichtprüfung Dialog in Desktop und Mobile.
- Meta OAuth Roundtrip zurück in den Dialog.
- Status-/Fehlerzustände und Aktionen im Dialog.

Vorheriger separater Build-Status: Logo-Commit `1681598` READY.
Dieser Abschnitt dokumentiert die Änderungen, die in diesem Commit
eingereicht werden; keine erfolgreiche Verifikation behaupten, bevor
Vercel READY meldet.
## 14. Social Accounts UI – kompakter Dialog (14.12.2026)

Der Nutzer hat ausdrücklich klargestellt: keine eigenständige Social-Accounts-Seite,
keine redundanten Connect-Aktionen und insgesamt kompakte Darstellung.

Umgesetzt und deployed:
- `src/components/workspace/social-accounts-dialog.tsx`: Modal direkt in der Workspace-Navigation.
- Genau ein `Meta verbinden`-Button im Dialog-Footer, unabhängig davon, ob Konten vorhanden sind.
- Leerer Zustand enthält nur Erklärung, keinen zweiten Connect-Button.
- Facebook Pages und Instagram Professional Accounts in einer kompakten Liste.
- Aktivieren/Pausieren/Trennen inline.
- Dialog schließt über Escape, X und Klick außerhalb.
- Callback und Server Actions leiten zum Workspace zurück; Status/Fehler öffnen den Dialog automatisch.
- Legacy-Route `/workspace/social-accounts` leitet zu `/workspace?open_social=1` um.

Dateien:
- `src/components/workspace/social-accounts-dialog.tsx` (neu)
- `src/app/[locale]/workspace/page.tsx` (geändert)
- `src/app/[locale]/workspace/social-accounts/actions.ts` (geändert)
- `src/app/[locale]/workspace/social-accounts/page.tsx` (Legacy-Redirect)
- `src/app/api/social/meta/connect/route.ts` (Rücksprungziele)
- `src/app/api/social/meta/callback/route.ts` (Rücksprungziele)
- `docs/DEVELOPMENT-MANIFEST.md` (Version 1.2)

Keine Datenbankmigration und keine neuen Secrets.

Build-Verifikation:
- Vercel Production Deployment `dpl_98pUkWDEcYN2NaQShgBFCg73Wdxo` – READY.
- `next build`: Compiled successfully.
- TypeScript: Finished successfully.
- Statische Seiten: 15/15 generiert.
- Social route bleibt als Legacy-Redirect enthalten; die UI ist ein Dialog im Workspace.
- E2E-Test des Meta OAuth Roundtrip und visuelle Prüfung im Browser sind noch offen.

Nächster Schritt: Production `/workspace` öffnen, Social accounts anklicken und Dialog auf Desktop/Mobile prüfen. Danach den Meta OAuth-Test durchführen.

## 15. Meta OAuth – State-Cookie-Diagnose (14.12.2026)

Nach dem Secret-Update erreicht der Nutzer weiterhin die UI-Meldung
„Sicherheitsprüfung fehlgeschlagen“. Der Callback-Fehlercode `oauth_state`
entsteht vor Token-Austausch und Account-Speicherung.

Codeprüfung:
- Connect setzt einen HttpOnly SameSite=Lax State-Cookie auf
  `Path=/api/social/meta`.
- Callback liest denselben Cookie-Namen am Callback-Pfad.
- Kein aktueller Runtime-Log-Eintrag für den neuesten Versuch vorhanden;
  ältere Runtime-Logs zeigten noch den früheren Client-Secret-Fehler.
- META_REDIRECT_URI ist für Production auf
  `https://re4ct.vercel.app/api/social/meta/callback` gesetzt.

Korrektur:
- Cookie wird auf host-only `__Host-re4ct_meta_oauth_state` mit
  `Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=600` umgestellt.
- Callback protokolliert sichere Diagnosefelder (Grund, Host, Pfad,
  boolesche Präsenz und Längen), aber niemals State, Code oder Token.
- Strikter State-Vergleich bleibt bestehen; CSRF-Schutz wird nicht
  abgeschwächt.

Nach Deploy erforderlich:
1. OAuth genau einmal über die kanonische Domain `https://re4ct.vercel.app`
   starten.
2. Runtime-Log prüfen: `missing_state_cookie`,
   `state_mismatch`, `missing_returned_state` oder `missing_code`.
3. Erst danach weitere Meta-Token-/Berechtigungsdiagnose.


## 16. Meta OAuth – Nutzer bestätigt Facebook-Verknüpfung, re4ct meldet Sicherheitsprüfung (14.12.2026)

### Beobachtung
Der Nutzer durchläuft den Facebook-Dialog. Facebook zeigt eine erfolgreiche
Verknüpfung an. Anschließend kehrt der Browser zu re4ct zurück; dort wird
im Social-Accounts-Modal weiterhin angezeigt:
„Die Sicherheitsprüfung ist fehlgeschlagen. Bitte erneut verbinden.“

Damit ist der Facebook-Consent-Dialog erfolgreich abgeschlossen, aber der
gesamte OAuth-Roundtrip und das Speichern der Konten sind nicht bestätigt.

### Runtime-Log-Stand
Die letzte verfügbare Vercel-Abfrage (30 Minuten, alle Levels) zeigte nur
einen älteren Eintrag vom 10:35 UTC:
`Meta OAuth callback failed: Error validating client secret.`
Für den vom Nutzer zuletzt gemeldeten Versuch wurde kein neuer Runtime-Log-
Eintrag zurückgegeben. Daher ist der konkrete Fehlergrund des letzten
Versuchs noch nicht belegt.

### Code-Review
- Connect-Route setzt `__Host-re4ct_meta_oauth_state` mit
  `Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=600`.
- Callback liest dieses Cookie korrekt.
- Callback löschte bisher versehentlich den alten Namen
  `re4ct_meta_oauth_state`, nicht den neuen Host-Cookie.
- Die vorherige Änderung hatte in der Dokumentation State-Diagnose
  angekündigt, die tatsächliche Callback-Datei enthielt diese Diagnose
  aber noch nicht. Diese Abweichung wird mit dem Folge-Commit behoben.
- Aktuell kein Nachweis, ob Meta zum Callback denselben Host nutzt oder ob
  das Cookie im Browser mitgesendet wurde.

### Folgekorrektur
- Exakt den neuen `__Host-` Cookie löschen.
- Fehlende Parameter und Cookie-Abweichung in getrennte Diagnosegründe
  aufteilen.
- Sichere Logs: reason, host, callback path, booleans und Längen.
- Keine sensiblen OAuth-Werte loggen.
- State-Vergleich bleibt zwingend und fail-closed.

### Nächste Verifikation
1. Production-Build READY abwarten.
2. OAuth über exakt `https://re4ct.vercel.app` starten.
3. Einmal Facebook-Verbindung abschließen.
4. Runtime-Log prüfen. `missing_state_cookie` bedeutet Cookie nicht
   angekommen; `state_mismatch` bedeutet Werte stimmen nicht überein;
   `missing_returned_state` oder `missing_code` zeigen unvollständige
   Meta-Rückgabe.
5. Wenn State korrekt ist, danach Token-Austausch, Graph API und Supabase
   Speicherung getrennt diagnostizieren.

### Status
Noch keine erfolgreiche Meta-Kontoverbindung bestätigt. Keine
Datenbankmigration und keine neuen Secrets. Kein erneuter Test vor READY.


## 17. Build-Fix nach OAuth-State-Diagnose – 14.12.2026

Der erste Build des Diagnose-Commits `ef88825` schlug nach erfolgreicher
Kompilierung in der TypeScript-Prüfung fehl:
`callback/route.ts(67,38): string | null is not assignable to string`.
Ursache: TypeScript leitete die Non-null-Garantie nicht aus der separat
berechneten `stateFailure`-Variable ab.

Korrektur:
- Explizite Non-null-Guard nach dem fail-closed Diagnoseblock.
- Keine Änderung am State-Vergleich, keine Abschwächung des CSRF-Schutzes.
- Manifest auf Version 1.5 angehoben.

Build des Folgecommits muss noch READY erreichen; erst dann erneut OAuth testen.


## 18. Meta OAuth – Production-Log beweist fehlendes Cookie; Redirect-Fix (14.12.2026)

### Beleg aus Production Runtime Logs
Neuester Callback um 11:11:50 UTC:
`reason=missing_state_cookie`
`hasCode=true`, `hasReturnedState=true`, `hasStateCookie=false`
Host: `re4ct.vercel.app`, Pfad: `/api/social/meta/callback`.

Das belegt: Meta liefert Code und State zurück; Callback erreicht
korrekte kanonische Hostdomain; Browser sendet unser State-Cookie nicht.
Es ist kein aktueller Hinweis auf ungültige Scopes oder App Secret.

### Code-Ursache / Korrektur
Code Review zeigte, dass Connect zuerst `cookies().set(...)` aufrief und
anschließend eine separate `NextResponse.redirect(url)` zurückgab.
Das Cookie wird nun direkt auf der tatsächlich zurückgegebenen
Redirect-Response gesetzt:
`const response = NextResponse.redirect(url)`;
`response.cookies.set('__Host-re4ct_meta_oauth_state', ...)`;
`return response`.

Attribute bleiben Secure, HttpOnly, SameSite=Lax, Path=/, Max-Age 600.
State-Prüfung bleibt strikt; kein Bypass und keine Abschwächung.

### Build / Test
Commit `e280ad7` ist READY, aber der aktuelle Redirect-Cookie-Fix ist
ein Folgecommit und muss separat gebaut werden. Erst nach READY erneut
OAuth starten. Im nächsten Runtime-Log muss `hasStateCookie=true`
stehen. Bei korrektem State kann die nächste Fehlerstufe Token-Austausch,
Graph API oder Supabase Persistenz sein.

### Offene Verifikation
- Production Set-Cookie-Header im Browser-Netzwerk-Tab prüfen, falls
  weiterhin `missing_state_cookie` erscheint.
- Nach erfolgreicher Verbindung Kontenliste und DB-Persistenz prüfen.
- OAuth-Callback muss State-Cookie bei erfolgreichem/fehlgeschlagenem
  Ablauf löschen; kurze Cookie-Laufzeit begrenzt verbleibenden Zustand.


## 19. Meta OAuth – serverseitiger One-Time-State statt Browser-Cookie (14.12.2026)

### Ursache
Mehrere Production-Callbacks auf `re4ct.vercel.app` meldeten
`missing_state_cookie`, obwohl Meta sowohl Authorization Code als auch
State zurücklieferte. Der Cookie-Ansatz wurde nach zwei unterschiedlichen
Setzmethoden verworfen; weitere Wiederholung wäre nicht sinnvoll.

### Supabase-Migration
Migration `20261214111715_create_social_oauth_states` wurde auf dem
Production-Projekt `jdtiwgwnxoslrmzewwwn` angewendet.
Tabelle `public.social_oauth_states`:
- SHA-256-Hash des State als Primärschlüssel (Klartext-State wird nicht gespeichert)
- `user_id`, `workspace_id`, `created_at`, `expires_at`, `consumed_at`
- RLS aktiviert
- Rechte für PUBLIC, anon und authenticated entzogen
- ausschließlich service_role darf serverseitig zugreifen
- FK-Cascades bei Löschung von User/Workspace
- Index auf expires_at

### Codeänderungen
- `src/lib/social/meta.ts`: `hashOAuthState` (SHA-256).
- `src/app/api/social/meta/connect/route.ts`:
  - authentifizierten User und Owner/Admin/Editor-Mitgliedschaft prüfen
  - State erzeugen und nur dessen SHA-256-Hash in Supabase speichern
  - an User und Workspace binden, 10 Minuten gültig
  - abgelaufene Einträge opportunistisch löschen
  - keine State-Cookies mehr setzen
- `src/app/api/social/meta/callback/route.ts`:
  - Code und State verlangen
  - State atomar nur einmal und nur vor Ablauf verbrauchen
  - User-Session muss dem gebundenen User entsprechen
  - Workspace-Mitgliedschaft und Rolle erneut prüfen
  - erst danach Meta Code/Token austauschen und Konten speichern
- Keine neuen Environment Variables; bestehende serverseitige
  `SUPABASE_SECRET_KEY` wird über den vorhandenen Admin Client verwendet.

### Sicherheitsmodell
Der State bleibt kryptografisch zufällig (32 Bytes), wird nur gehasht
persistiert und nach einmaligem Verbrauch als verbraucht markiert.
Ein zweiter Callback, ein abgelaufener State oder ein anderer User wird
fail-closed abgewiesen. Keine Abhängigkeit von Drittanbieter-Cookies
oder dem eigenen State-Cookie im Browser.

### Verifikation / offene Punkte
- Migration erfolgreich angewendet und in Supabase-Migrationsliste sichtbar.
- Tabellenexistenz und RLS/Grants nach Anwendung prüfen.
- Production Build für den Code-Commit steht noch aus.
- OAuth-E2E-Test steht noch aus: erfolgreicher State-Verbrauch, Meta Token
  Exchange, Page/Instagram Discovery, verschlüsselte Token-Speicherung und
  Anzeige im Dialog.
- Nach READY genau einen OAuth-Versuch durchführen und Runtime-Logs prüfen.


## 20. Meta OAuth State Store – Build and DB verification (14.12.2026)

### Implemented
- Migration `20261214111715_create_social_oauth_states` applied to
  Supabase project `jdtiwgwnxoslrmzewwwn`.
- Code commit: `7a119538eacc0c4dfa81c2bcfa1c35e009d9f6c1`.
- Deployment: `dpl_ABcWAkvBzvT3XUc3gEj1rGupk2YE`, Production READY.
- Files changed:
  - `src/app/api/social/meta/connect/route.ts`
  - `src/app/api/social/meta/callback/route.ts`
  - `src/lib/social/meta.ts`
  - `supabase/migrations/20261214111715_create_social_oauth_states.sql`
  - `docs/DEVELOPMENT-MANIFEST.md`
  - `docs/HANDOVER.md`

### Verification results
- Supabase migration list includes `20261214111715`.
- SQL privilege check:
  - RLS enabled: true
  - service_role access: true
  - authenticated access: false
  - anon access: false
- Supabase security advisor reports `rls_enabled_no_policy` as INFO
  for this table. This is intentional: it is server-only and has no
  client policies. Existing `social_account_tokens` uses the same
  server-only access pattern.
- Vercel build:
  - Next.js 16.5.1 compilation successful.
  - TypeScript successful.
  - Static pages generated: 15/15.
  - Deployment state: READY.

### Remaining test
No OAuth attempt has yet been performed against this new build. Ask the
user to perform one connection attempt after READY. Then inspect Production
runtime logs for state consume result, Meta token exchange, Page discovery,
and account/token persistence. Do not claim Meta is connected until the
account rows are present and visible in the Social Accounts dialog.


## 21. Meta OAuth – Diagnose der tatsächlich gewährten Seitenrechte (14.12.2026)

### Anlass
Der Nutzer bestätigte im Meta-Consent-Dialog ausdrücklich die Facebook-Seite „meineschranke“ (Page-ID 1445290815339554). Der Callback zeigte dennoch no_pages. Die Meta-Consent-Auswahl ist damit sichtbar, aber die API-Verfügbarkeit der Seite ist noch nicht bestätigt.

### Implementierte Diagnose
Commit: 1748a30dcaa9c536ef95d74b4086807cde89ce6f
Datei: src/app/api/social/meta/callback/route.ts

Nach erfolgreichem serverseitigem OAuth-State-Verbrauch und Token-Austausch fragt der Callback zusätzlich ab:
- /me/permissions: tatsächlich gewährte Berechtigungen.
- /me?fields=id: ob der User-Token eine gültige Meta-Identität liefert.
- /me/accounts: Anzahl und IDs der verwaltbaren Seiten.

Sichere Runtime-Logs enthalten nur Graph-Endpunkt, HTTP-Status, Meta-Fehlercode/-Subcode/-Typ/-Nachricht, gewährte Permission-Namen, fehlende notwendige Page-Permissions, Vorhandensein der Meta-ID, Seitenanzahl und Page-IDs. Authorization Codes und Access Tokens werden nicht protokolliert.

Erforderliche Page-Permissions für die Seitenauflistung: pages_show_list und pages_read_engagement.

### Verifikation
- GitHub Commit wurde auf main geschrieben.
- Vercel Production Build und TypeScript-Prüfung für diesen Commit: noch nicht bestätigt.
- Neuer OAuth-Test ist erst nach Vercel READY sinnvoll.
- Supabase-Abfrage nach dem vorigen Versuch: social_accounts war leer; drei aktuelle OAuth-State-Datensätze wurden verbraucht. Keine Konten wurden als verbunden bestätigt.
- Keine Datenbankmigration und keine neuen Secrets.

### Nächste Schritte
1. Deployment für Commit 1748a30 prüfen und READY abwarten.
2. Meta-Verbindung erneut über den Workspace-Dialog starten.
3. Runtime-Logs nach Meta OAuth permission diagnostic, Meta managed pages diagnostic und ggf. Meta Graph API request failed auswerten.
4. Anhand der konkreten Antwort entscheiden, ob Meta-Permissions, Page-Task-Zuweisung, Token-Exchange oder Graph-API-Abfrage angepasst werden müssen.
5. Nach erfolgreicher Verbindung DB und UI prüfen; Tokens nicht auslesen.


## 22. Meta OAuth – Business Management Permission ergänzt (14.12.2026)

- Meta Developer Console Screenshot zeigt business_management als „Bereit zum Testen“.
- Vorherige OAuth-Anfrage forderte business_management nicht an, obwohl pages_show_list und pages_read_engagement gewährt waren und /me/accounts leer blieb.
- OAuth scope um business_management erweitert.
- Callback-Diagnose protokolliert jetzt zusätzlich, ob business_management tatsächlich gewährt wurde.
- Commit: b889acc47371ddc91aec35c6c8cab58ff019f133.
- Production Build/TypeScript und erneuter OAuth-Test stehen noch aus. Erst nach Deployment READY testen.
- Keine Datenbankmigration. Keine Tokens/Secrets protokolliert.
