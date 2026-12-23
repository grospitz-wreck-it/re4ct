## Build-Verifikation – 15.12.2026
- Commit `8c3109ba956a55129e726d011a13a2b30b6c154d` auf `feat/content-studio-i18n-audit` (Branch auf einen Commit gegenüber main zurückgeführt).
- Vercel Preview Deployment `dpl_8xh5CmmtzRzWXe5ko351qKY3k3v8` ist **READY**. Next.js 16.5.1: Optimized production build kompiliert erfolgreich, TypeScript-Prüfung abgeschlossen, Route-Output erzeugt; Build Completed in 18s. Keine Buildfehler.
- npm-Warnungen: `cache-dir` unbekannte Konfiguration und install-scripts-Freigabehinweise für `@parcel/watcher` / `@swc/core`; sie haben den Build nicht blockiert.
- Supabase `re4ct` verifiziert: Tabellen und Inhalte bereits vorhanden, private Storage-Bucket `content-media` vorhanden. Keine zusätzlichen Daten/Tabellen eingefügt, um Duplikate zu vermeiden.
- Supabase Advisor-Findings dokumentiert; `content_piece_publications`, `social_account_tokens`, `social_oauth_states` sind für `anon`/`authenticated` nicht lesbar/beschreibbar. `content_pieces`, `content_piece_targets`, `content_media_assets` besitzen Workspace-RLS-Policies; anon grants existieren noch und sollten in separatem Security-Hardening widerrufen werden.
## Content Studio – Reparatur & i18n (15.12.2026)
- Feature-Branch `feat/content-studio-i18n-audit`, auf einen einzigen Commit gegenüber `main` zurückgeführt.
- Drei Komponenten aus sauberem Ausgangsstand wiederhergestellt; Lokalisierung gezielt an vollständigen JSX-Textknoten/ARIA-Labels umgesetzt. Keine Ersetzung öffnender JSX-Tags oder Modulkonstanten.
- `next-intl` in Content Studio, Canvas Inspector und Image Composer. `studio`, `studio.canvas`, `studio.composer` in `de.json` und `en.json`.
- Supabase `re4ct` (`jdtiwgwnxoslrmzewwwn`) geprüft: Content-Studio-Tabellen, privater Media-Bucket und Datensätze/Assets vorhanden. Bestandszahlen: 1 Workspace, 1 Membership, 1 Brand, 2 Social Accounts, 15 Content Pieces (12 Entwürfe, 2 geplant, 1 veröffentlicht), 5 Targets, 24 Media Assets, 1 Publication. Keine doppelten Tabellen/Seed-Daten angelegt.
- Supabase Advisor zeigt vorhandene Findings zu RLS-Tabellen ohne Policies (`content_piece_publications`, `social_account_tokens`, `social_oauth_states`), mutable search_path und SECURITY DEFINER RPC-Berechtigungen; separat härten.
- Vorheriger Build schlug wegen kaputtem JSX in SaveButton fehl. Reparierter Build wird nach Commit erneut geprüft.
## Content Studio – i18n-Audit und Lokalisierung (15.12.2026)
- Feature-Branch `feat/content-studio-i18n-audit` basiert auf `662b688d0ab6d960e15c114b296eca229e18b51b`.
- `next-intl` in Content Studio, Canvas Inspector und Image Composer integriert. Namespaces `studio`, `studio.canvas`, `studio.composer` in beiden Message-Dateien ergänzt.
- UI-Texte für Studio-Formular, Medienaktionen, Destination-/Brand-Abschnitte, Scheduling, Entwurfsaktionen, Canvas-Werkzeuge, Layer-Eigenschaften, Typografie, CTA-Formen, Bildlook und Image Composer lokalisiert. Datums-/Zahlenformatierung folgt aktiver Browser-Locale.
- Build noch ausstehend. Branch darf nicht gemergt/deployed werden, bevor der Build erfolgreich ist. Bei Abbruch/Fehler gemäß Nutzeranweisung pausieren.
- Production Deployment `dpl_4TKrv7KwAkmDFHcUX8e3HzuzWnyf` für Code-Commit `9da6e9480a881245c758bd43ccf3d3dbc16ff122` ist **READY**. Next.js 16.5.1 Compile erfolgreich, TypeScript erfolgreich, 25/25 statische Seiten, Build Completed in 13s. Production-Aliases `https://re4ct.app` und `https://re4ct.vercel.app`.
- Visuelle Browser-/Geräteabnahme (Desktop/Mobile) ist noch nicht erfolgt.

## Canvas Inspector – Bildsteuerung und Ebenen-Zuordnung (14.12.2026)
- Bildgröße und Bilddrehung bleiben im Werkzeug-Inspector permanent sichtbar, unabhängig davon, welche Ebene ausgewählt bzw. aufgeklappt ist. Werte werden über dieselbe Media-Update-/Undo-Logik geändert.
- Ebenen-Eigenschaften erscheinen unmittelbar innerhalb des jeweiligen Ebenen-Eintrags, direkt unter dessen Kopfzeile. Kein separater Eigenschaftenblock mehr unterhalb der gesamten Ebenenliste.
- Ebenen-Kopfzeile klappt die zugehörigen Optionen auf/zu; ausgewählter Eintrag wird mit Rahmen/Hintergrund markiert und erhält eine klare Beschriftung „Einstellungen dieser Ebene“.
- Bestehende Layer-Aktionen (Sichtbarkeit, Sperren, Löschen), Text-/CTA-Typografie, Form, Farben, Sticker, Pixelbereich, Bildfilter und Undo/Redo bleiben erhalten.
- Build-/Deploymentstatus wird nach Ausführung ergänzt. Visuelle Geräteabnahme bleibt separat.

- Production Deployment `dpl_2cKpXSWKevbY2cEPDP7fwRAvBhZR` für Commit `e46350676986b11d115424c5156e97a13ba76348` ist **READY**. Next.js 16.5.1 Compile erfolgreich, TypeScript erfolgreich, 25/25 statische Seiten, Build Completed in 13s. Production-Alias `https://re4ct.app`.
- Keine visuelle Geräteabnahme behauptet; Browserprüfung 1440/1920 und Mobile steht weiterhin aus.

## Content Studio – Typografie und Abstände (14.12.2026)
- Inspector unterstützt für Text und CTA jetzt Schriftgröße (10–160 px), sechs Schriftschnitte (400–900) und sechs Schriftfamilien (Arial, Georgia, Impact, Trebuchet MS, Verdana, Courier New). Alte gespeicherte Layer bleiben kompatibel; Standardwerte Arial/900.
- Preview-DOM und Canvas-Publishing-Export verwenden dieselben Font-Family-/Weight-Werte. Text und CTA sind editierbar; Sticker bleiben Emoji-Grafiken.
- Hashtag-Feld direkt unter Caption und Zeichenzähler verschoben.
- Linke Studio-Spalte als vertikaler Flex-Stack mit 12px Abstand gruppiert; Content, Destinations und Brand Context stehen nicht mehr in drei getrennten Grid-Zeilen. Damit entfällt das durch die hohe rechte Preview-Spalte verursachte Stretching/Leerraum zwischen den linken Karten.
- Build-/Deploymentstatus wird nach dem Commit ergänzt.


## Content Studio – Bedienlogik nach Nutzerfeedback (14.12.2026)
- Kein doppeltes Bedienmodell: genau eine Toolbar für Add-Layer, Undo/Redo und Inspector-Zugang.
- Keine dauerhaft sichtbaren Zoom-/Drehregler für das Bild an anderer Stelle als im gemeinsamen Inspector; Gesten und Inspector müssen dasselbe Bildobjekt verändern.
- Auswahl eines Elements setzt seinen Target-Kontext. Inspector zeigt die Eigenschaften des ausgewählten Targets; Bildtransformation muss dort verfügbar sein.
- Drehgriff gehört optisch und geometrisch zur Auswahlbox: mittig oberhalb, mit sichtbarem Steg zum Element. Kein losgelöstes Icon innerhalb des Motivs.
- Bild und Layer brauchen konsistente direkte Manipulation, jeweils unter Beachtung des Lock-Status. Undo-Snapshot einmal pro Geste, nicht pro Pointermove.
- Responsive Canvas muss Desktop-Breite ausnutzen; das Formular darf keine schmale Preview-Spalte erzwingen.
- Vor dem Markieren als erledigt echte iPhone-Safari- und Desktop-Viewport-Prüfung durchführen.
- 14.12.2026: Commit `23c8e98` ergänzte breitere Canvas, Inspector für Bildtransformation und konsolidierte Toolbar; Folgefix `f4d390f` ergänzt fehlende Icon-Imports. Zweiter Production-Build (`f4d390f`) schlug wegen fehlendem Phosphor-Export `RotateCw` fehl. Commit `961af2a` ersetzt ihn durch `ArrowClockwise`; zugehöriges Production Deployment `dpl_Dpm9cKkZvdBGTj3GoUejjn2KDb9q` ist READY: Next.js Compile, TypeScript und 25/25 statische Seiten erfolgreich. Keine Geräteabnahme behaupten.

# re4ct Development Manifest — Ergänzung Content Studio UX
**Version:** 2.3 · **Stand:** 14.12.2026

## Content Studio: Canvas-first Responsive Editing (verbindlich)
- Während der visuellen Bearbeitung ist die Canvas die primäre Arbeitsfläche auf Mobilgeräten und Desktop.
- Keine dauerhafte Regler-/Inspector-Fläche unter oder neben der Preview. Werkzeugleiste als kompakte, kontextabhängige Leiste an der Canvas.
- Zusätzliche Layer-Eigenschaften (Text, CTA, Sticker, Pixelbereich, Sichtbarkeit, Sperre, Ebenenreihenfolge, Bildlook) erscheinen erst nach Auswahl bzw. über einen klaren Inspector-Trigger in einem schließbaren Sheet/Popover.
- Sheet schließt über Close-Button, Tap/Klick auf den Backdrop und Escape, soweit der Dialog-Mechanismus es unterstützt.
- Mobile: sichere Touch-Ziele, Safe-Area berücksichtigen, Canvas ohne horizontales Overflow. Ein-Finger-Drag bewegt Bild/Element; Zwei-Finger-Geste zoomt und rotiert das Bild bzw. selektierte Element; Resize-/Rotate-Griffe bleiben als präzise Alternative.
- Desktop: breite zentrierte Arbeitsfläche, direktes Drag/Resize/Rotate mit Maus; kompakte Werkzeugleiste und kontextueller Inspector. Das bisherige Formularlayout mit schmaler Preview-Spalte wird nicht fortgeführt.
- Text, Zielkonten, Marke und Planung bleiben Teil desselben Content-Pieces, werden aber außerhalb der Design-Arbeitsfläche als aufklappbare Bereiche bzw. separate Studio-Tabs zugänglich gemacht.
- Preview und Export müssen auf derselben Dokumentstruktur und denselben Transformations-/Effektregeln beruhen.

## Pixelierung
- Pixel-Layer ist ein echter Bildausschnitt, kein Platzhalter, Blur oder dekoratives CSS-Raster.
- Preview muss die tatsächlichen Bildpixel des unterliegenden Bildes herunterrechnen und mit deaktiviertem Image Smoothing wieder hochskalieren.
- Export muss dieselbe Ausschnittgeometrie, Rotation und Downsampling-Logik verwenden.
- Verschieben, Skalieren und Rotieren des Pixelbereichs direkt auf der Canvas.
- Pixelierung nur als Datenschutz-/Unkenntlichmachungsfunktion bewerben, wenn Preview und Export deckungsgleich sind. Vorher klare technische Einschränkung.

## Erhaltene Funktionen
- Content-Piece, Carousel (max. 10 Medien), Formatwahl und Publishing-Workflow nicht durch UX-Umbau brechen.
- Vorhandene Layer-Eigenschaften, CTA-Formen, Eye/Lock Controls, Uploads und Servervalidierungen weiterverwenden.
- Keine neue Canvas-Bibliothek ohne separaten Prototyp/ADR; vorerst die vorhandenen Pointer-/Canvas-Renderer vereinheitlichen.

## Definition of Done
- Mobile, Tablet, Desktop 1440px und Desktop 1920px visuell prüfen.
- Rotation, Skalierung, Drag, Layer-Lock, Visibility, CTA-Formen, Pixel Preview/Export, Carousel-Reihenfolge und Speichern/Wiederöffnen testen.
- Lint, Typecheck, relevante Tests und Production-Build ausführen; nach jedem Build docs/HANDOVER.md vollständig aktualisieren.
- Keine Aussage READY oder pixelgenau ohne passende Build-/Render-/Geräteprüfung.

## Content Studio – Desktop-Layout (14.12.2026)
- Desktop muss zweispaltig bleiben: links Content-/Metadaten-Form, rechts Live-Preview und Planung. Ursache des Regression war ein fehlendes `display:grid` am Form-Element; Grid-Column-Placement auf Children allein reicht nicht.
- Commit `2107ce0` stellt das responsive Grid wieder her: ab xl linke flexible Content-Spalte und rechte 520–620px Preview; ab 2xl 580–720px Preview; rechte Spalte sticky. Mobile bleibt einspaltig.
- Vercel Deployment `dpl_E7kKDM1ctL7XKPRigynAp3GbQe5W` ist READY: Next.js compile, TypeScript und 25/25 statische Seiten erfolgreich. UX-Visuelltest nach Deploy weiterhin erforderlich.


## AI Skills und Provider-Abstraktion – Ergänzung 15.12.2026
- KI-Fähigkeiten werden als provider-neutrale Skills definiert. Ein Skill beschreibt Aufgabe, Regeln und Ausgabeformat; Provider-Adapter transportieren ausschließlich die Nachrichten zum gewählten Modell.
- Erste Skills: `content-creator`, `platform-adapter`, `creative-critic`. Skills liefern bearbeitbare Vorschläge; kein stilles Speichern, Planen oder Veröffentlichen.
- Provider-Auswahl erfolgt explizit über `AI_PROVIDER` (`cloudflare`, `gemini`, `openai`). Kein automatischer Fallback: Wechsel des Anbieters kann Kosten, Datenverarbeitung und Ergebnisqualität ändern und darf nicht still erfolgen.
- Provider-Aufrufe ausschließlich serverseitig. Secrets niemals an den Browser geben. KI-Endpunkte benötigen Authentifizierung, Workspace-Rollenprüfung und serverseitiges Rate-Limit.
- Keine zusätzliche Datenbank, Queue, Vektor-Datenbank, SDK-Abhängigkeit oder Microservice-Schicht ohne nachgewiesenen Bedarf. Skills/Prompts und Provider-Vertrag zunächst im bestehenden Next.js-Monolithen halten.
- KI-Scores sind redaktionelle Heuristiken, keine Prognosen für Reichweite, Engagement oder Conversion.


## AI-native Content-Erstellung – Transparenter Wizard-Fortschritt (15.12.2026)
- Der primäre Einstieg in die Content-Erstellung ist ein sprach-/texteingabeorientierter Wizard: zuerst Briefing, danach optional separate Bildbeschreibung. Spezial-Skills bleiben sekundär erreichbar (Progressive Disclosure).
- Bei mehrstufigen KI-/Medienoperationen benennt der Wizard den aktuell laufenden Arbeitsschritt verständlich. Wo sinnvoll, werden grobe, ausdrücklich unverbindliche Zeitspannen kommuniziert; keine scheinpräzise Prozent-/Countdown-Angabe.
- Die Anzeige bildet reale Workflow-Phasen ab: Entwurf vorbereiten, optionale Medien hochladen, Text/Design generieren, optional Bild generieren, Entwurf speichern und Studio öffnen. Prozentwerte sind diskrete Phasenindikatoren und keine Messung des tatsächlichen Rechenfortschritts.
- Statusmeldungen sind in Deutsch und Englisch verfügbar und über eine Live-Region zugänglich. Kein Polling und keine zusätzliche Telemetrie-Infrastruktur.
- Zeitrichtwerte können je nach Provider, Modell, Auslastung, Bildanzahl und Dateigröße abweichen. Bei Timeouts/Fehlern wird weiterhin der konkrete Fehlerzustand gezeigt.


## Teamverwaltung – Rollen- und Einladungsumfang (15.12.2026)
- Im Frontend sind ausschließlich Owner, Admin und Editor auswählbar. Viewer ist bis auf Weiteres nicht Teil des Produktumfangs der UI.
- Workspace-Mitgliedschaften werden nicht direkt durch authentifizierte Clients angelegt oder geändert. Mitgliedschaftsänderungen laufen über autorisierte Serveraktionen bzw. die abgesicherte Einladungsannahme-RPC.
- Einladungen enthalten nur gehashte, einmalig verwendbare Tokens, sind sieben Tage gültig und an die eingeladene E-Mail-Adresse gebunden.
- E-Mail-Versand darf nur als erfolgreich dargestellt werden, wenn ein real konfigurierter Versanddienst den Versand bestätigt. Bis dahin Link zum Kopieren.
- Owner bleibt unantastbar durch Admin/Editor-Aktionen; Admin darf keine Admin-Rolle vergeben oder andere Admins herabstufen/entfernen.

## Workspace-Einladungen: Resend-Versand
- Serverseitiger Versand ausschließlich aus der Workspace-Server-Action über die Resend REST API; API-Key ausschließlich als Vercel Environment Variable RESEND_API_KEY, nie im Client oder Repository.
- Einladung zuerst persistent in Supabase anlegen, danach E-Mail senden. Bei Resend-Ausfall bleibt der gültige Einladungslink verfügbar und wird als manueller Fallback angezeigt; Versandfehler niemals als Erfolg ausgeben.
- Versand-Idempotenz über die ID des gespeicherten Einladungsdatensatzes. Keine erneute Token-Erzeugung bei einem Versand-Retry ohne separaten, expliziten Retry-Flow.
- Einladungslinks in Preview müssen auf den Preview-Host zeigen; Production nutzt NEXT_PUBLIC_SITE_URL. Tokens dürfen weder in Logs noch in Analytics erscheinen.
- E-Mail-Inhalte und Statusmeldungen müssen Deutsch und Englisch unterstützen. Absender ist re4ct <team@re4ct.app> (Domain vom Nutzer verifiziert).
- E-Mail-Versand nur nach erfolgreicher Authentifizierung und Owner/Admin-Rollenprüfung; Empfängeradresse stammt aus dem validierten Formular. Niemals aus dem Browser direkt an Resend senden.


## Workspace-Einladungen – Migration und Rollen-/Routing-Sicherheit (15.12.2026)
- Supabase Production-Migration `20261215144119_workspace_invitations` angelegt und verifiziert. `workspace_invitations` ist RLS-geschützt; authenticated darf lesen (Owner/Admin Policy), nicht schreiben. Invitation-Schreibzugriffe laufen über service_role. Membership-INSERT/UPDATE/DELETE sind für anon/authenticated entzogen; Änderungen laufen über vertrauenswürdige Serveraktionen bzw. die abgesicherte Annahme-RPC.
- `accept_workspace_invitation(text)` ist nur für authenticated ausführbar, prüft JWT-E-Mail, Ablauf, Widerruf und Einmaligkeit. Die Membership-Unique-Constraint auf `(workspace_id,user_id)` wurde vor Migration bestätigt.
- Einladungs-URLs müssen auf `/[locale]/workspace/invite/[token]` zeigen. DE nutzt aufgrund `localePrefix: 'as-needed'` keinen Prefix, EN nutzt `/en`. Login-, Fehler- und Erfolgsredirects erhalten Locale.
- Rollenregel: Nur Owner darf Admins einladen oder Admin-Rollen vergeben. Admin darf Editoren einladen/verwalten, aber keine Adminrechte vergeben oder andere Admins herabstufen/entfernen.
- Alle Änderungen an Server Actions und UI müssen Deutsch/Englisch abdecken. Nach jedem Build HANDOVER aktualisieren; Buildfehler bedeuten sofortigen Stopp.


## Workspace Invite – Legacy Route
- Die alte Route `/[locale]/invite/[token]` bleibt als Kompatibilitäts-Redirect erhalten und leitet zur kanonischen Route `/[locale]/workspace/invite/[token]` weiter. Locale muss bei Weiterleitung erhalten bleiben.
- Server Actions mit zusätzlichen gebundenen Argumenten müssen bei jedem Form-Aufrufer geprüft werden; `bind(null, token, locale)` muss als FormAction verbleiben, wenn die Action danach das FormData-Argument erhält.


## Workspace Invite – Preview-Build-Verifikation (15.12.2026)
- Commit `9e61040075cfd43b06bf72c4ebadd5332606d4b0` behebt den TypeScript-Fehler der alten Einladungsroute durch locale-erhaltenden Redirect auf `/[locale]/workspace/invite/[token]`.
- Preview Deployment `dpl_EtCbX7BPuoKARLvnUbNQTHKFEbH7` **READY**. Next.js 16.5.1 compile und TypeScript erfolgreich, 31/31 statische Seiten, Build Completed in 13s. npm-Warnungen `cache-dir` und install-scripts blieben nicht-blockierend.
- Funktionaler End-to-End-Test der Einladung und tatsächliche Resend-Zustellung sind noch offen.


## Workspace-Einladung – E-Mail-Validierung (15.12.2026)
- Server Action validiert E-Mail-Adressen mit /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/; Backslashes im Regex dürfen nicht doppelt maskiert werden.
- Formularfelder email und role müssen als benannte FormData-Felder übermittelt werden.
- Fix-Commit afc2175ccd97b7358a6f491b81de1ac5bee8eec5 auf feat/workspace-team; Preview dpl_2nUMUhCQduL91eZfctjomoEjabyR ist READY. Nach jedem Build HANDOVER aktualisieren.


## Workspace-Team – Einladungsnamen, Resend-Templates und Rollen
- Einladung kann optional einen Anzeigenamen erfassen; dieser wird in `workspace_invitations.invitee_name` gespeichert und in offenen Einladungen dargestellt.
- Einladungs-E-Mails verwenden veröffentlichte DE-/EN-Resend-Templates statt Inline-HTML. Template-Variablen: `ROLE` und `INVITE_URL`; keine Test-E-Mail ohne ausdrückliche Freigabe.
- Nur Owner darf Admins einladen oder Admin-Rollen vergeben. Admin darf ausschließlich Editor-Mitglieder verwalten. Diese Regeln sind serverseitig zu erzwingen.
- Locale-erhaltende Einladungslinks: DE `/workspace/invite/[token]`, EN `/en/workspace/invite/[token]`.
- Jede sichtbare Änderung bleibt zweisprachig (DE/EN).


## Workspace-Team – Build-Fix (15.12.2026)
- Server Action `acceptInvitation` erhält Token, Locale und das von Next.js angehängte `FormData` in korrekter Reihenfolge. Beide Einladungsseiten binden Token und Locale explizit.
- Preview-Build für `badc33c61dbbc37c86b5b5f9a1a0ce24d8439f29` ist READY (Next.js 16.5.1/Turbopack Compile und TypeScript erfolgreich).
- Vorheriger TypeScript-Fehler in den beiden Form-Action-Aufrufen ist damit behoben. Kein Testmailversand, kein Production-Deployment.

## Preview- und Production-Workflow (verbindlich, 15.12.2026)
- Wir arbeiten konsequent mit getrennten Vercel-Umgebungen: **Preview** für Entwicklung, Review und funktionale Abnahme; **Production** ausschließlich für den stabilen Stand auf `main`.
- Änderungen werden auf dem bestehenden Arbeitsbranch gebündelt. Vor dem Merge muss der zugehörige Preview-Deployment-Build **READY** sein. Zusätzlich sind die für das Feature relevanten Abläufe in Preview praktisch zu testen; ein erfolgreicher Build allein ist keine funktionale Abnahme.
- Erst nach Preview-Abnahme und ausdrücklicher Merge-Freigabe wird nach `main` integriert. Der Push/Merge auf `main` löst das Production-Deployment aus. Production wird anschließend separat auf **READY** und auf den erwarteten Commit geprüft.
- Preview-Erfolg ist kein Nachweis für Production-Konfiguration oder Production-Funktion. Fehler, fehlende Variablen und abweichende Provider-Konfigurationen werden pro Zielumgebung geprüft. Secret-Werte werden nie dokumentiert oder zwischen Umgebungen offengelegt.
- Supabase-Umgebungen nicht mit Vercel-Umgebungen gleichsetzen: Vor Migrationen immer das konkrete Supabase-Projekt identifizieren. Eine isolierte Preview-Datenbank darf nur angenommen werden, wenn sie tatsächlich konfiguriert und verifiziert ist. Migrationen zuerst gegen das vorgesehene Ziel prüfen; Production-Migrationen ausdrücklich dokumentieren.
- Keine manuelle Promotion eines alten Preview-Artefakts und kein Production-Deploy von einem Feature-Branch, sofern nicht ausdrücklich als Ausnahme freigegeben.
- Ein Feature gilt erst nach erfolgreicher Preview-Abnahme und erfolgreichem Production-Deployment als live. Auth, Publishing, KI-Provider und andere externe Abläufe benötigen zusätzlich echte Laufzeittests; ein grüner Build reicht nicht.

# LinkedIn-Integration – verbindliche Leitplanken (Planung, 16.12.2026)

## Produktverhalten
- LinkedIn wird als zusätzliche Plattform in die bestehende Social-Account- und Publishing-Architektur integriert. Keine parallele, LinkedIn-spezifische Publishing-Welt aufbauen.
- Nutzer verbinden LinkedIn im Bereich Social Accounts per OAuth. Nach der Verbindung werden nur die Identitäten und Ziele angezeigt, die LinkedIn für die konkrete App-Verbindung und deren genehmigte Berechtigungen tatsächlich zurückliefert.
- Eine OAuth-Verbindung, eine persönliche LinkedIn-Identität und eine LinkedIn-Unternehmensseite sind fachlich unterschiedliche Dinge. Verbundene Identität/Verbindung und auswählbare Publishing-Ziele müssen getrennt behandelt werden.
- Beim jeweiligen Content-Piece muss die Auswahl der Plattform und des konkreten Zielkontos einfach und eindeutig möglich sein. Die Auswahl darf nicht global oder automatisch zwischen Content-Pieces wechseln.
- Persönliche Profile und Company Pages sind nur dann als Publishing-Ziele anzubieten, wenn die dafür erforderlichen LinkedIn-Produkte, Scopes und Berechtigungen für re4ct tatsächlich freigegeben und technisch nutzbar sind. Keine UI-Versprechen auf Basis vermuteter API-Fähigkeiten.
- Unterstützte Formate und Aktionen zunächst eng begrenzen. Nicht unterstützte Kombinationen müssen vor dem Planen/Veröffentlichen klar validiert und erklärt werden.

## OAuth, Sicherheit und Mandantentrennung
- OAuth Authorization Code Flow serverseitig implementieren; state kryptografisch sicher, einmalig verwendbar, kurzlebig und an Nutzer/Workspace/Initiierung gebunden. Callback-Ziele ausschließlich intern erlauben.
- Client Secret und Access-/Refresh-Tokens ausschließlich serverseitig verwalten. Keine Tokens in Client-Bundles, Browser-Storage, URLs, Logs, Analytics oder Fehlermeldungen.
- Token-Speicherung an die bestehende Social-Account-Token-Architektur anschließen; keine zweite Token-Tabelle oder parallele Credential-Verwaltung ohne nachgewiesenen Grund.
- Workspace-Zugehörigkeit und Rollen bei Start, Callback, Account-Auswahl und jeder Publishing-Aktion serverseitig prüfen. RLS und Datenbankrechte müssen unberechtigte Direktzugriffe verhindern.
- Ablauf, Widerruf, fehlende Scopes, fehlende Page-Admin-Rechte, API-Fehler und Reconnect als explizite Zustände behandeln. Ein abgelaufenes oder widerrufenes Token darf nicht als verbundener, veröffentlichungsfähiger Account erscheinen.
- OAuth-State, Token und sensible Provider-Antworten nicht in Logs oder Telemetrie schreiben. Nur erforderliche Metadaten speichern.

## LinkedIn-API-Verifikation als Gate
- Vor Implementierung anhand der aktuellen offiziellen LinkedIn-Dokumentation prüfen: verfügbare Developer-Produkte, App-Review/Freigaben, OAuth-Scopes, Berechtigungen für Profil-/Organisationsdaten und Berechtigungen für Posts/Publishing.
- Für jedes geplante Ziel (persönliches Profil, Unternehmensseite) dokumentieren, welche API-Berechtigung den Zugriff tatsächlich erlaubt und welche Rollen-/Adminbedingungen LinkedIn voraussetzt.
- API-Zugriff, der nur nach Antrag/Review verfügbar ist, als externen Blocker kennzeichnen. Keine Umgehung, Scraping- oder Browser-Automation als Ersatz.
- Vor erfolgreicher Freigabe nur den nachweislich verfügbaren Verbindungs-/Lesenumfang implementieren; Publishing-Funktionen erst nach Verifikation der erforderlichen Berechtigungen freischalten.

## Implementierungsreihenfolge
1. Bestehende Meta-/Social-OAuth-Architektur, Tabellen, RLS, Token-Service und Publishing-Adapter auditieren.
2. LinkedIn Developer-App, Produkte und genehmigungsfähige Scopes anhand offizieller aktueller Quellen verifizieren.
3. Minimalen MVP-Scope festlegen (zunächst OAuth und verfügbare Ziele; Publishing nur soweit freigegeben).
4. Erforderliche Schema-/RLS-Änderungen als versionierte Migration planen; bestehende Tabellen bevorzugen.
5. OAuth-Verbindung und Account-/Page-Discovery serverseitig integrieren.
6. Zielauswahl am Content-Piece und Publishing-Validierung ergänzen.
7. Fehler-/Reconnect-Zustände, DE/EN-Texte und Mobile-UX ergänzen.
8. Preview-Build und echte OAuth-/Publishing-Laufzeittests durchführen; erst nach funktionaler Abnahme und ausdrücklicher Freigabe nach main/Production.

- Keine neue Dependency, Datenbank, Queue oder Microservice-Schicht ohne konkreten Bedarf.
- Diese Ergänzung ist eine dauerhafte Integrationsleitlinie; der aktuelle Implementierungsstand und externe Freigabestatus gehören ins docs/HANDOVER.md.

## Internationalisierung neuer UI-Module und Elemente – verbindlich
- Jedes neu angelegte oder wesentlich geänderte UI-Modul, jede Komponente und jedes sichtbare UI-Element muss vom ersten Commit an in das bestehende i18n-System integriert werden. Nachträgliche Lokalisierung ist kein akzeptabler Abschlusszustand.
- Für UI-Texte ausschließlich die vorhandene `next-intl`-Integration und die zentralen Message-Kataloge unter `src/messages/` verwenden. Keine fest codierten deutschen/englischen Textvarianten, keine lokalen Locale-Ternaries und keine parallelen Übersetzungsmechanismen.
- Neue Übersetzungsschlüssel in allen unterstützten statischen Locale-Katalogen konsistent ergänzen (derzeit mindestens `de.json` und `en.json`); Namespace passend zum Feature/Modul wählen und bestehende Benennungskonventionen fortführen.
- Komponenten verwenden die passenden `next-intl`-APIs (z. B. `useTranslations` in Client-/Server-Komponenten bzw. `getTranslations` in Server-Kontexten). Locale-abhängige Datums-, Zahlen- und Währungsformate über Intl/Locale formatieren, nicht durch Text-Ternaries nachbilden.
- Auch Accessibility-Texte (ARIA-Labels, Titel, Status-/Fehlermeldungen, leere Zustände, Tooltips und dynamische Hinweise) müssen lokalisiert sein. Keine sichtbaren oder assistiven UI-Texte hardcodieren, sofern sie nicht echte Eigennamen/Plattformbezeichnungen sind.
- Bei jedem Feature-Review prüfen, dass beide Kataloge vollständig und strukturell konsistent sind und keine neuen UI-Texte außerhalb des i18n-Systems eingeführt wurden.


## Business-Downgrade und Aufbewahrung (Produktentscheidung, 22.12.2026)

- Ein Business→Free-Downgrade gilt für den gesamten Workspace und alle Mitglieder. Der Workspace wird zum Free-Workspace; Mitglieder erhalten keine individuellen Kopien und keine Übertragung von Business-Assets in persönliche Free-Workspaces.
- Business-Assets müssen ab Downgrade für alle Workspace-Mitglieder in der normalen Anwendung unzugänglich sein. Die Daten bleiben zunächst intern erhalten und werden nach einer global konfigurierbaren Aufbewahrungsfrist gelöscht. Default: 365 Tage. Die Frist wird beim Downgrade als Snapshot am Ereignis gespeichert; spätere Änderungen des globalen Defaults dürfen laufende Fristen nicht rückwirkend verschieben.
- Plattformmeldungen sind ein internes Werkzeug ausschließlich für Plattform-Admins. Empfänger erhalten nur die an sie adressierten Hinweise (In-App; E-Mail für passende Mitteilungen). Es gibt kein Nutzerportal zum Erstellen oder Verwalten von Meldungen.
- Publisher-Consent-Nachweise und andere gesetzlich erforderliche Nachweise sind von der allgemeinen Business-Asset-Löschung getrennt zu behandeln.
- Brand-Assets liegen im privaten `brand-assets`-Bucket. Lesen erfolgt über den authentifizierten `/api/brand-assets`-Proxy; Storage-RLS erlaubt nur aktive Workspace-Mitglieder und blockiert Lese-/Schreibzugriffe während Downgrade-Quarantäne. Storage-Pfade sind explizit im Format `workspace_id/brand_id/dateiname` zu prüfen; Policy-Ausdrücke müssen `storage.objects.name` qualifizieren, um Kollisionen mit gleichnamigen Spalten in Unterabfragen zu vermeiden.
- Technische Umsetzung ist erst vollständig, wenn alle Asset-Lese-/Downloadpfade gesperrt sind, öffentliche Storage-URLs keinen Zugriff mehr ermöglichen, der Purge idempotent/retry-fähig ist und Benachrichtigungen zuverlässig zugestellt werden. Eine bloße Downgrade-Markierung erfüllt diese Anforderung nicht.


## Content Studio – Bildbearbeitung mit kontextuellen Werkzeug-Tabs (23.12.2026)
- Die Bildbearbeitung orientiert sich am vereinbarten mobilen Referenzdesign mit vier gleichrangigen Werkzeug-Tabs: Anpassen, Filter, Zuschnitt und Effekte.
- Anpassen bündelt Licht/Farbe (Helligkeit, Kontrast, Sättigung); Filter bietet nachvollziehbare Presets; Zuschnitt steuert Zoom, Bildposition und Rotation; Effekte steuert Wärme und Vignette.
- Live-Preview, Canvas-Manipulation und Publishing-Export müssen dieselben Bildparameter verwenden. Regler und direkte Gesten dürfen nicht voneinander abweichende Zustände erzeugen.
- Das Beitragsformat bleibt eine eigenständige Publishing-Einstellung. Zuschnitt-Werkzeuge ändern es nicht stillschweigend.
- Mobile zuerst: klare aktive Tab-Fläche, ausreichend große Touch-Ziele, kompakte Regler, keine horizontalen Überläufe. Desktop nutzt dieselbe Werkzeugstruktur.
- Bestehende Bildparameter, Layer, Undo/Redo, Medienreihenfolge und Speichern/Wiederöffnen erhalten.
- Vor Merge: Desktop und iPhone Safari visuell prüfen; Zoom, Position, Rotation, Filter, Wärme/Vignette, Undo/Redo und Export gegen Live-Preview testen.


## Workspace-Header, Template-Preview und Upload-Fortschritt (23.12.2026)
- Der mobile Workspace-Header ist deckend und ohne `backdrop-filter`/Blur zu rendern. Logo und Navigationsbutton müssen auch in iOS Safari/PWA vollständig scharf bleiben. Safe-Area-Padding für Statusleiste bleibt bestehen.
- Template-Klick muss unmittelbar die gemeinsame Layer-Dokumentstruktur aktualisieren. Haupt-Canvas-Preview und Editor-Mini-Preview rendern denselben Layer-State; keine separate Vorschau mit abweichenden Daten.
- Upload-Fortschritt muss real gemessen werden, nicht zeitbasiert simuliert. Für PUT-Uploads wird XMLHttpRequest Upload-Progress verwendet. Bei mehreren Dateien Fortschritt anhand Gesamtbytes aggregieren; Bilder und Video unterstützen.
- Fortschrittsbalken erscheint unmittelbar unter der bestehenden Upload-Statusmeldung: dünner Track in transparentem Rosa, gefüllter Bereich in Rosa von links nach rechts, Prozentwert via ARIA progressbar. Bei Upload-Ende/Fehler Status sauber zurücksetzen.
- Vor Merge iPhone Safari/PWA, Einzel-/Mehrfachupload, Video-Upload, Template-Wechsel und beide Preview-Flächen prüfen.


## Build-Verifikation – Workspace-Header und Upload-Fortschritt (23.12.2026)
- Erster TypeScript-Lauf fand fehlende lokale Aggregatvariablen im Bild-Upload-Loop; vor erfolgreicher Abnahme korrigiert.
- Korrigierter Stand `6b8234e0542a9cec5a4512e3a3e8f2b7446f3fe1`: Vercel Preview **READY**, Next.js Compile erfolgreich, TypeScript erfolgreich, 70/70 statische Seiten generiert.
- Preview-URL: https://re4ct-oj94dr3p8-grospitz-wreck-its-projects.vercel.app. Keine visuelle Geräteabnahme behauptet.


## iOS PWA Statusleistenbereich (23.12.2026)
- Apple PWA `statusBarStyle` bleibt auf `default`; `black-translucent` nicht verwenden, wenn Inhalte nicht hinter der iOS-Statusleiste liegen sollen.
- Viewport `themeColor` muss zum deckenden Workspace-Header passen (`#fffefa`).
- Bestehendes `viewport-fit: cover` und `env(safe-area-inset-top)` im Header beibehalten; keinen zweiten manuellen Offset addieren.
- Abnahme auf installierter iOS-PWA erforderlich, da Safari-Tab und Home-Screen-PWA unterschiedlich darstellen können.


## ADR-010 – Konva-Interaktionsprototyp (23.12.2026)

- Konva wird ausschließlich als mögliche technische Interaktionsschicht evaluiert, nicht als re4ct-Editor oder Produkt-UI übernommen.
- Re4ct-Dokumentmodell, CanvasLayer, Template-Runtime, Brand-System, re4ct-Designsystem, Inspector und Publishing-Renderer bleiben führend.
- Der Prototyp liegt isoliert unter /workspace/studio/canvas-lab und ist nur für angemeldete Workspace-Mitglieder erreichbar. Er verändert keine gespeicherten Content-Pieces.
- Bewertet werden Transformer-Griffe, Drag, Auswahl, Layer-Hit-Testing und Aktions-History. Kein Produktions-Editor wird ersetzt.
- Vor Integration: iPhone/Safari Touch-Abnahme, Preview-/Export-Parität, Performance und Bundle-Auswirkung prüfen. Nur die nachweislich besseren Interaktionsmuster übernehmen.
