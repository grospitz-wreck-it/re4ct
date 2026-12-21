# re4ct – offene Datenschutzpunkte

Stand: 21.12.2026

Diese Liste trennt im Code belegte Tatsachen von Nachweisen und Entscheidungen, die vor einem öffentlichen Produktivstart noch erbracht werden müssen. Die Ergänzungen vom 21.12.2026 beruhen zusätzlich auf einer Live-Abfrage des produktiven Supabase-Projekts und einer erneuten Prüfung der aktuellen Repository-Dateien.

## Priorität 1 – vor öffentlichem Produktivstart klären

1. **Cloudflare-DPA-Annahme nachweisen.** Das deutsche DPA v3 liegt vor. Es wird laut Dokument mit Klick auf „Accept“ oder anderweitiger Vereinbarung wirksam. Die verfügbare Cloudflare-API liefert keinen Annahmestatus und keinen Zeitstempel. In Cloudflare Legal/Account-Dokumenten prüfen und Nachweis ablegen.
2. **AVV/DPA je Anbieter und Vertragskonto dokumentieren.** Supabase, Vercel und Resend: gültige DPA-Fassung, Einbeziehung in die jeweils akzeptierten Onlinebedingungen, Datum/Beleg und Rollen/Unterauftragnehmer festhalten. Für OpenAI oder Google Gemini nur dann ergänzen, wenn der jeweilige Provider tatsächlich aktiviert wird.
3. **Vercel-Standort und Protokollaufbewahrung.** Production-/Preview-Region, Edge-/Function-Standorte, Log-Inhalte und Retention aus dem Vercel-Projekt bzw. Vertrag feststellen. Eine einzelne Deployment-Region ist kein Nachweis für sämtliche Runtime-, Edge-, Support- oder Logging-Verarbeitungen. Der aktuelle Production-Build läuft in iad1 (Washington, D.C.).
4. **Supabase-Aufbewahrung und Auth-Mailweg.** Auth-E-Mail-Konfiguration (SMTP/Standardversand), Auth-Logs, Datenbank-Backups und deren Löschfristen prüfen. Das Projekt ist in eu-west-1; der konkrete SMTP-Weg ist nicht belegt.
5. **Account-/Workspace-Löschung implementieren oder operativ verbindlich festlegen.** Es gibt keinen durchgängigen Self-Service-Löschprozess über alle Datentypen. Die Live-Schemaverknüpfungen zeigen zwar DB-CASCADE-Beziehungen von Workspaces zu vielen Workspace-Daten, aber DB-CASCADE löscht keine externen R2-Objekte. Eine Workspace-Löschung ohne vorherige Storage-Bereinigung würde daher verwaiste Medien hinterlassen. Die Live-FK-Prüfung zeigt gemischte Löschregeln zu auth.users: Memberships und mehrere Publisher-Datensätze nutzen CASCADE; einige optionale Verweise werden auf NULL gesetzt; mehrere Pflichtreferenzen nutzen RESTRICT (u. a. brands.created_by, content_media_assets.created_by, content_pieces.created_by, social_accounts.connected_by und publisher_source_consent_events.user_id). Ein direktes auth.users-Delete kann daher blockiert werden, solange diese Datensätze bestehen. Publisher-Consent-Ereignisse sind dabei ein möglicher Nachweisdatensatz und dürfen nicht ungeprüft entfernt werden. Festlegen und implementieren: Nutzer, Workspaces, Inhalte, Medien, Kommentare, Metriken, OAuth-Verbindungen, Einladungen und Publisher-Daten; Backups und gesetzliche Aufbewahrung gesondert behandeln.
6. **Social-Daten-Retention festlegen.** Für synchronisierte Facebook-/Instagram-Kommentare und tägliche Performance-Snapshots ist keine allgemeine automatische Frist belegt. Die produktive Datenbank enthält Tabellen für Kommentartexte, Autorennamen/-IDs, Posttexte/-Links sowie tägliche Follower-/Metrik-Snapshots. Beim Löschen eines Social Accounts werden zugehörige Kommentare, Metriken, Sync-Status und Token-Datensätze laut FK-Regeln per CASCADE gelöscht. Der Disconnect-Pfad wurde im Code gefunden: `disconnectSocialAccount` und `disconnectMetaConnection` löschen die Social-Account-Zeilen; die FK-CASCADE-Regeln löschen zugehörige Tokens, Kommentare, Metriken und Sync-Status. Das bloße Deaktivieren (`is_enabled=false`) löscht diese Daten dagegen nicht. Definieren, wann diese Daten bei Disconnect, Accountlöschung oder Inaktivität gelöscht werden.
7. **Drittlandtransfers und Subprozessoren prüfen.** Für jeden Provider aktuelle Unterauftragnehmerliste, tatsächliche Verarbeitungsorte und anwendbare Transferinstrumente (z. B. Angemessenheitsbeschluss/DPF oder SCCs) dokumentieren. Keine pauschale Annahme aus einem älteren DPA-Text übernehmen.

## Priorität 2 – Produkt- und Betriebsentscheidungen

8. **Datenminimierung bei KI-Prompts.** Die Route-Inventur zeigt: (a) `/api/ai/generate` sendet Nutzereingabe, gekürzten Kontext (Sprache, Plattformen, Brand Voice, Zielgruppe, Ziel) und optional bis zu zehn ausgewählte Bilder aus R2 (zusammen max. 10 MB) an den konfigurierten Textprovider; (b) `/api/ai/adapt-layout` sendet Format-/Layout-Layer, ausgewählte Markendaten/Farben/Schriften sowie Caption/Hashtags an den Textprovider; (c) `/api/ai/image` sendet den Bildprompt sowohl an Cloudflare Llama Guard zur Moderation als auch an das Cloudflare-Bildmodell; (d) `/api/ai/transcribe` sendet die Audioaufnahme (max. 8 MB) an Cloudflare Whisper. `/api/ai/draft` speichert/aktualisiert Entwürfe, führt selbst keinen Provider-Aufruf aus. In Vercel sind Variablen für Cloudflare AI, OpenAI und Gemini vorhanden; der aktive Wert von `AI_PROVIDER` ließ sich über die verfügbare Env-Schnittstelle nicht lesbar feststellen. Providerwechsel und KI-Datenflüsse im Produkt transparent machen.
9. **Betroffenenanfragen-Prozess.** Interne Zuständigkeit, Identitätsprüfung, Fristen, Export, Berichtigung und Löschung festlegen; Kontakt info@pxxl.com überwachen.
10. **Cookie-/Browser-Speicher-Inventar.** Live im Browser prüfen, welche Cookies und Local-Storage-Einträge von App, Supabase, Vercel und eingebundenen Komponenten tatsächlich gesetzt werden. Der Code-Review fand kein separates Werbe-/Analytics-SDK; eine Live-Browser-Inventur ist noch nicht erfolgt.
11. **Incident-/Datenpannenprozess.** Interne Erkennung, Eskalation, Dokumentation und 72-Stunden-Bewertung nach Art. 33 DSGVO festlegen; Provider-Meldewege und Ansprechpartner hinterlegen.
12. **Auftragsverarbeiter-Verzeichnis und TOMs.** Anbieter, Zweck, Datenkategorien, Betroffenengruppen, Regionen, Löschregeln, Zugriffsschutz, Verschlüsselung, Backups und Supportzugriffe in einem internen Verzeichnis bündeln.

## Technische Sicherheitskorrektur vom 21.12.2026

- **Anonyme Tabellen-/Funktionsrechte auf bestehenden Public-Objekten entzogen.** Die Live-Prüfung hatte auf mehreren Tabellen unnötige Standardrechte für die Rolle `anon` gefunden, darunter auch TRUNCATE-Rechte, die nicht durch RLS geschützt werden. Die produktive Migration `20261221073415_revoke_anon_public_schema_privileges` hat sämtliche Tabellen-, Sequenz- und Funktionsrechte von `anon` im Schema public entzogen.
- **Künftige Standardrechte für postgres korrigiert.** Migration `20261221073430_revoke_anon_default_public_privileges` entfernt anonyme Standardrechte für neue Tabellen, Sequenzen und Funktionen, die durch die Rolle postgres angelegt werden.
- **Live-Verifikation nach Anwendung:** 0 von 26 Public-Tabellen gewähren anon SELECT oder TRUNCATE; anon hat keine EXECUTE-Rechte auf Public-Funktionen. Die bestehenden RLS-Policies für authenticated bleiben erhalten.
- **Restpunkt:** Die Default-ACL des separaten Eigentümers `supabase_admin` enthält weiterhin anon-Rechte. Die Änderung dieser Default-ACL wurde vom Supabase-Migrationskontext mit „permission denied to change default privileges“ abgelehnt. Neue Objekte, die tatsächlich unter diesem Eigentümer angelegt werden, müssen daher gesondert geprüft bzw. nach Erstellung explizit bereinigt werden. Nicht als vollständig geschlossen markieren.

## Bereits im Code bzw. Konto nachvollzogen

- Supabase für Auth und Datenbank; produktives Projekt `jdtiwgwnxoslrmzewwwn` in eu-west-1 (Irland), Status ACTIVE_HEALTHY.
- Live-SQL: Für alle 26 geprüften Tabellen im Schema public ist Row Level Security aktiviert. 17 Tabellen haben keine Policy und sind für normale Rollen dadurch deny-by-default; mehrere dieser Tabellen sind explizit nur für service_role freigegeben. Die unnötigen anon-Rechte auf bestehenden Objekten wurden inzwischen entzogen und verifiziert. „RLS aktiviert“ allein ist kein vollständiger Berechtigungsnachweis.
- Die produktiven Migrationen bis einschließlich `20261221073430` sind laut Supabase-Migrationsliste eingetragen.
- R2-Lifecycle live geprüft: Bucket `re4ct-media` hat nur eine Regel zum Abbruch unvollständiger Multipart-Uploads nach sieben Tagen; keine Ablaufregel für normale Objekte.
- Live-FK-Prüfung: Workspace- und Content-Beziehungen nutzen vielfach ON DELETE CASCADE; Media-Objekte liegen zusätzlich extern in R2. Social-Account-Tokens, Kommentare, Metrik-Snapshots und Sync-Status hängen per CASCADE am Social Account.
- Supabase-Logs liefern derzeit Auth-, Auth-Audit-, Edge- und Postgres-Logs. Die abgefragte Live-Stichprobe umfasste nur ungefähr 24 Stunden; daraus lässt sich keine Retention-Frist ableiten.
- Vercel für Hosting; Team/Projekt im Pro-Kontext. Deployment-/Buildregionen sind keine vollständige Aussage über alle Verarbeitungsorte.
- Cloudflare R2 für Medien; Cloudflare AI ist im Code der Standardprovider; OpenAI und Gemini sind alternative Codepfade. Die Env-Abfrage wurde ohne Entschlüsselung ausgeführt; Secret-Werte wurden nicht offengelegt und der aktive Provider wurde dadurch nicht festgestellt.
- Resend wird im aktuellen Anwendungscode für Workspace-Einladungen verwendet; Konto-Region eu-west-1. Open-/Click-Tracking ist deaktiviert. Einladungen laufen nach sieben Tagen ab.
- Social-OAuth für Meta (Facebook/Instagram) und LinkedIn; Social-Tokens werden serverseitig AES-256-GCM-verschlüsselt.
- Entwürfe im Papierkorb werden nach zehn Tagen samt zugehöriger Medien gelöscht. Das ist eine implementierte Retention für diesen speziellen Fall, keine allgemeine Datenlöschregel.
- Kein separates Website-Analytics-/Werbe-SDK in den geprüften Abhängigkeiten bzw. relevanten Anwendungspfaden gefunden.
- Cloudflare-DPA v3 liegt vor; die Annahme im Konto ist nicht nachweisbar.
- Keine Nutzerdaten oder Content-Datensätze wurden für den Audit verändert. Zwei gezielte Sicherheitsmigrationen wurden produktiv angewendet: Entzug bestehender anon-Rechte sowie Anpassung der Default-Rechte für neue Objekte der Rolle postgres.


### Verbindliche Produktentscheidung: Account- und Workspace-Löschung (21.12.2026)

Wenn ein Nutzer seinen Account löscht und Owner eines Workspaces ist, wird pro betroffenem Workspace vor der Account-Löschung eine explizite Entscheidung verlangt:

1. **Workspace übertragen:** Der bisherige Owner wählt ein bestehendes Mitglied als neuen Owner. Die Übertragung muss serverseitig autorisiert und atomar erfolgen. Workspace, Inhalte, Marken, Medien, Planungen und Mitgliedschaften bleiben bestehen. Die persönlichen Social-Media-Verbindungen des ausscheidenden Owners werden ausdrücklich **nicht** übertragen: Meta-/LinkedIn-OAuth-Verbindungen und die zugehörigen verschlüsselten Tokens sowie abhängige Verbindungsdaten werden getrennt und gelöscht. Der neue Owner verbindet seine eigenen Social-Konten anschließend selbst. Bis zur Neuautorisierung sind die betroffenen Kanäle nicht verfügbar.
2. **Workspace vollständig löschen:** Der Nutzer bestätigt die vollständige Löschung des jeweiligen Workspace. Vor dem Entfernen der Datenbankzeilen müssen alle zugehörigen externen R2-Objekte inventarisiert und zuverlässig gelöscht werden. Danach werden Workspace-Daten, Mitgliedschaften, Inhalte, Medienmetadaten, Social-Verbindungen/Tokens, Kommentare, Metriken und Einladungen entfernt. Publisher-Consent-/Nachweisereignisse sind gesondert zu behandeln und dürfen nicht pauschal gelöscht werden; erforderliche Nachweise sind auf das notwendige Maß zu beschränken bzw. zu pseudonymisieren, soweit rechtlich zulässig.

Die Entscheidung gilt **für jeden Workspace einzeln**. Ein Account darf nicht gelöscht werden, solange ein vom Nutzer besessener Workspace mit weiteren Mitgliedern weder übertragen noch vollständig gelöscht wurde. Bei Workspaces ohne weitere Mitglieder kann die vollständige Löschung angeboten werden; es gibt keinen stillschweigenden Transfer. Die Workspace-Löschung verlangt eine zusätzliche bewusste Bestätigung, z. B. durch Eingabe des Workspace-Namens.

Die erneute Autorisierung externer Meta-/LinkedIn-Berechtigungen durch den neuen Owner ist dessen Aufgabe. re4ct muss lediglich die sichere Neuverbindung ermöglichen und darf keine persönlichen Zugangsdaten/Berechtigungen des bisherigen Owners weitergeben.

**Implementierungsanforderungen:** Transaktionale Owner-Übertragung; serverseitige Owner-/Mitgliedschaftsprüfung; getrennte Löschung persönlicher Social-Verbindungen; idempotenter, wiederholbarer Workspace-Löschprozess mit Storage-First-Bereinigung und Fehler-/Retry-Status; sichere Behandlung der bekannten FK-RESTRICT-Beziehungen; Session-/Token-Widerruf vor Auth-User-Löschung; keine Löschung von Publisher-Consent-Nachweisen ohne gesonderte Rechts-/Retention-Regel. Bis diese Schritte implementiert und getestet sind, ist der Self-Service-Accountlöschprozess weiterhin offen und darf nicht als fertig oder DSGVO-konform bezeichnet werden.


### Umsetzungsschritt Account-/Workspace-Verwaltung (21.12.2026)

- Im Account-Menü ist ein Link zu `/workspace/account` ergänzt. Die Seite listet eigene Workspaces und bietet pro Workspace Transfer an ein bestehendes Mitglied oder vollständige Löschung mit Workspace-Namensbestätigung.
- Der Transfer ist durch die produktiv angewendete RPC `transfer_workspace_ownership` transaktional abgesichert. Vor der Rollenübertragung werden die persönlichen Meta-/LinkedIn-Social-Verbindungen des bisherigen Owners gelöscht; der neue Owner autorisiert seine eigenen Verbindungen.
- Die Workspace-Löschung entfernt zuerst Workspace-bezogene Objekte aus Cloudflare R2 und den Supabase-Storage-Buckets `content-media` und `brand-assets`; erst danach wird der Workspace-Datensatz gelöscht. Fehler bei der externen Bereinigung brechen vor dem DB-Delete ab.
- Die **Account-Löschung selbst bleibt deaktiviert**: Publisher-Consent-Nachweise und weitere FK-RESTRICT-Referenzen sind noch nicht vollständig rechtssicher aufbewahrungs-/pseudonymisierbar. Der Account-Bereich kommuniziert diese Einschränkung.
- Build für Commit `b43e28dff2ad85040d1e728960f93f93e3d46ad3` in Vercel Production READY (19s). Manuelle Browser-QA und abschließende i18n-Message-Migration sind offen.


### Account-Löschung – technische Umsetzung (21.12.2026)

- Die Account-Löschung ist im Account-Bereich implementiert. Voraussetzung: alle selbst besessenen Workspaces müssen zuvor je Workspace übertragen oder gelöscht werden.
- Die Account-Preparation-Funktion ist ausschließlich über den Server mit Supabase `service_role` ausführbar. Sie blockiert bei signierten Publisher-Einwilligungs-PDFs, widerruft Publisher-Quellen, pseudonymisiert Consent-Events durch Entfernen der Auth-User-ID, entfernt persönliche Social-Verbindungen und bereinigt Creator-Referenzen, ohne geteilte Inhalte zu löschen.
- `created_by`-Referenzen werden bei Auth-Delete auf NULL gesetzt; sie werden nicht auf einen anderen Nutzer umgeschrieben. Workspaces werden dadurch nicht mehr durch die Löschung des ursprünglichen Erstellers kaskadierend gelöscht.
- Publisher Consent Events bleiben erhalten; signierte Dokumente erfordern manuelle Retention-Prüfung. Aufbewahrungsfrist und Rechtsgrundlage der pseudonymisierten Audit-Daten bleiben ein offener juristischer Punkt.
- Live-Schemaänderungen verifiziert; keine produktiven Nutzer-/Workspace-Datensätze gelöscht. Account-Delete wurde nicht an einem echten Nutzer ausgeführt.


### Nachtrag – atomare Übertragung (21.12.2026)

- Persönliche Social-Verbindungen des bisherigen Owners werden jetzt innerhalb derselben Datenbanktransaktion wie der Owner-Wechsel gelöscht. Damit gibt es keinen Zwischenzustand, in dem der Workspace übertragen wurde, die persönlichen OAuth-Verbindungen aber noch aktiv sind.
- Die Transfer-RPC ist nur über den vertrauenswürdigen Server mit `service_role` ausführbar; direkte Ausführung durch anon/authenticated ist entzogen.
