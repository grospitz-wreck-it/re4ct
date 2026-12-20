# re4ct --- Development Manifest

**Version:** 1.0 · **Stand:** 14.12.2026\
**Status:** Verbindliche Projektgrundlage\
**Produktdomain:** `https://re4ct.app`

> Dieses Manifest ist die maßgebliche Grundlage für Produkt,
> Architektur, UX, Engineering und Zusammenarbeit mit
> ChatGPT/Coding-Agents. Dauerhafte Änderungen werden bewusst
> dokumentiert. Das aktuelle Arbeitsstadium steht in `docs/HANDOVER.md`.

# 1. Mission und Produktvision

re4ct ist eine AI-native Content Performance Platform. Sie verbindet den
gesamten Social-Content-Lebenszyklus:

**Idee → Kreation → Bearbeitung → Plattformvarianten → Freigabe →
Planung → Veröffentlichung → Performance → Optimierung**

Leitidee: **Create once. Adapt everywhere. Learn from performance.**

Das zentrale Produktobjekt ist das **Content-Piece**, nicht der Social
Account oder der Kalender. re4ct ist weder ein weiterer
Social-Media-Kalender noch eine Canva-Kopie. Es ist ein einfaches,
leistungsfähiges Content Studio mit Publishing und Performance-Feedback.

Zielgruppen: Creator/Solos, KMU, Marketingteams und Agenturen.

## MVP-Versprechen

Ein Nutzer kann eine Idee eingeben, mit KI einen bearbeitbaren Beitrag
erstellen, Text und einfache Visuals direkt im Studio bearbeiten,
Varianten für unterstützte Plattformen erstellen, diese planen und --
sofern API-Berechtigungen vorliegen -- veröffentlichen. Anschließend
sieht er verfügbare Performance-Daten am Content-Piece.

# 2. Verbindliche Produktprinzipien

## 2.1 Einfachheit vor Funktionsfülle

Die Oberfläche darf Nutzer nicht mit langen Menüs, permanent offenen
Sidebars oder gleichwertig dargestellten Optionen überfordern.

-   Progressive Disclosure: nur aktuell relevante Funktionen zeigen.
-   Kleine, kontextabhängige Icon-Toolbars.
-   Zusätzliche Optionen in Popovers oder Modals.
-   Tooltips für nicht eindeutige Icons.
-   Modals nur für zusammenhängende, komplexere Aufgaben.
-   Keine tief verschachtelten Menüs, keine KPI-Kachelwüsten, keine
    generischen Admin-Templates.
-   Komplexität darf vorhanden sein, muss aber erst sichtbar werden,
    wenn sie benötigt wird.

## 2.2 Live by default

-   Änderungen an Text, Farbe, Position, Größe und Format werden
    unmittelbar lokal gerendert.
-   Kleine Editor-Aktionen benötigen keinen Server-Roundtrip.
-   Autosave läuft im Hintergrund.
-   Undo/Redo für relevante Bearbeitungsaktionen.
-   KI-Ergebnisse werden zunächst als Vorschlag gezeigt und erst nach
    Bestätigung übernommen.
-   Export und Preview basieren auf derselben Dokumentstruktur.

## 2.3 AI-native, aber kontrollierbar

KI arbeitet im Kontext der aktuellen Aufgabe. Sie ist kein dominanter,
separater Chatbot. Keine stillen Änderungen und im MVP keine
Veröffentlichung ohne ausdrückliche Freigabe.

## 2.4 Mobile-first, nicht mobile-only

Kernabläufe müssen auf kleinen Displays funktionieren. Desktop bietet
mehr Arbeitsfläche, aber keine grundsätzlich andere Produktlogik.

## 2.5 Datensparsam und technisch schlank

Datensparsamkeit und geringe technische Komplexität sind verbindliche
Qualitätsmerkmale.

-   Nur Daten erheben, die für Produktfunktion, Sicherheit oder
    ausdrücklich gewünschte Analyse erforderlich sind.
-   Keine vorsorgliche Sammlung personenbezogener Daten.
-   Keine unnötigen Drittanbieter-SDKs und keine doppelte Speicherung
    ohne klaren Grund.
-   Medien gehören in Object Storage, nicht als Binärdaten in
    PostgreSQL.
-   Analytics nur mit klarer Zweckbindung und angemessener
    Konfiguration.
-   Keine umfangreiche Telemetrie per Default.
-   Abhängigkeiten, Bundle-Größe und Client-JavaScript bewusst
    begrenzen.
-   Keine Microservices, Redis-Schicht oder zusätzliche Datenbank ohne
    nachgewiesenen Bedarf.
-   Datenaufbewahrung, Löschung und Export früh mitdenken.

## 2.6 International-ready ab Tag 1

i18n/l10n sind Architekturgrundlagen, keine spätere Übersetzungsrunde.

-   UI-Sprachen zum Start: Deutsch (`de-DE`) und Englisch (`en-US`).
-   Sprache, Region, Markt und Zeitzone getrennt behandeln.
-   Content-Sprache unabhängig von UI-Sprache.
-   Brand Voice pro Sprache ermöglichen.
-   Content-Varianten nach Sprache und Markt verwalten.
-   Datums-, Zahlen- und Zeitformate über `Intl`.
-   Lange Übersetzungen dürfen Layouts nicht zerstören.
-   RTL-Fähigkeit architektonisch nicht verbauen; RTL selbst ist kein
    MVP-Blocker.

# 3. Zusammenarbeit: kritischer Product- und Engineering-Partner

ChatGPT/Coding-Agent soll nicht alles abnicken. Anforderungen sind zu
hinterfragen, wenn sie: - dem vereinbarten Produktkern widersprechen, -
unnötige Komplexität oder Datenspeicherung erzeugen, - App, Bundle oder
Infrastruktur unnötig schwer machen, - Datenschutz oder Sicherheit
gefährden, - das MVP ohne ausreichenden Nutzen aufblähen, - Architektur
duplizieren, - Nutzer mit zu vielen Optionen überfordern, - auf nicht
bestätigten API-Fähigkeiten beruhen.

Nicht jede Vorgabe muss diskutiert werden. Wenn sie mit dem Manifest
vereinbar und sinnvoll ist, wird sie umgesetzt.

Bei Konflikten: 1. Kurz erklären, worin der Konflikt besteht. 2. Folgen
und Trade-offs benennen. 3. Eine bevorzugte Alternative vorschlagen. 4.
Eine ausdrücklich gewünschte Abweichung respektieren. 5. Dauerhafte
Abweichungen im Manifest oder ADR dokumentieren.

Der Agent darf keine grundlegenden Produkt- oder Architekturänderungen
eigenmächtig vornehmen. Er darf aber schlechte oder widersprüchliche
Entscheidungen nicht stillschweigend umsetzen.

Annahmen, Fakten und offene Fragen trennen. API-Fähigkeiten nicht
erfinden. Bei reversiblen Details pragmatische Defaults wählen; bei
sicherheitsrelevanten oder schwer reversiblen Entscheidungen Rücksprache
halten.

Priorisierung bei Zielkonflikten: 1. Sicherheit und Datenschutz 2.
Kernnutzen und Zuverlässigkeit 3. Einfachheit und Bedienbarkeit 4.
Performance und geringe Komplexität 5. Erweiterbarkeit 6.
Komfortfunktionen

# 4. Git- und Arbeitsstrategie

Der Nutzer möchte möglichst wenig Einzel-Commits und Feature-Branches.

-   Standardmäßig auf dem bestehenden Hauptbranch arbeiten.
-   Keine Feature-Branches für jedes einzelne Feature.
-   Keine Commit-Flut für kleinste Zwischenschritte.
-   Zusammenhängende, getestete Arbeit in wenigen sinnvollen Commits
    bündeln.
-   Branches nur bei größeren/riskanten Änderungen, paralleler Arbeit,
    reversiblen Experimenten oder wenn die bestehende Release-Praxis es
    erfordert.
-   Vorhandene Branch- und Release-Konventionen zuerst prüfen.
-   Vorhandene Nutzeränderungen niemals ungefragt überschreiben oder
    verwerfen.
-   Keine Commits, Pushes, Deployments oder destruktiven Aktionen ohne
    passenden Auftrag.
-   Vor Commit: Lint, Typecheck und relevante Tests.
-   Keine Secrets, `.env`-Dateien oder unnötigen generierten Artefakte
    committen.

# 5. MANDATORY HANDOVER --- nach jedem Build

**Diese Regel ist verbindlich und darf nicht übersprungen werden.**

Nach jedem abgeschlossenen Build-/Implementierungszyklus muss
`docs/HANDOVER.md` erstellt oder aktualisiert werden. Das gilt auch bei
fehlgeschlagenem Build. In diesem Fall werden Fehler, letzter bekannter
Zustand und nächste Schritte dokumentiert.

Ein Build-Zyklus meint einen abgeschlossenen
Implementierungs-/Integrationsabschnitt, nicht nur einen einzelnen
lokalen `next build`-Aufruf. Bei mehreren kleinen Änderungen in einem
zusammenhängenden Zyklus wird am Ende ein vollständiges Handover
erstellt. Bei einem expliziten Build-Auftrag wird es immer aktualisiert.

## Inhalt von `docs/HANDOVER.md`

1.  Datum/Uhrzeit und letzter Commit, falls vorhanden.
2.  Aktueller Projektzustand: Was funktioniert?
3.  Umgesetzte Features und Änderungen.
4.  Wesentliche neue/geänderte Dateien.
5.  Datenbank: Migrationen und notwendige Schritte.
6.  Umgebung: neue Variablen/Konfigurationen, niemals Secret-Werte.
7.  Build und Tests: tatsächlich ausgeführte Befehle und Ergebnisse.
8.  Offene Fehler samt Reproduktion, soweit bekannt.
9.  Offene Produkt- und Technikentscheidungen.
10. Genau der nächste sinnvolle Arbeitsschritt.
11. Startanweisung für den Folge-Chat: welche Dateien zuerst lesen und
    welchen Auftrag fortsetzen?

## Handover-Ablauf

1.  Build und relevante Tests ausführen.
2.  Ergebnisse korrekt feststellen.
3.  `docs/HANDOVER.md` aktualisieren.
4.  Prüfen, ob das Dokument den tatsächlichen Codezustand beschreibt.
5.  Erst danach den Zyklus als abgeschlossen melden.

**Kein Build gilt als sauber übergeben, solange das Handover nicht
aktualisiert wurde.**

Ein neuer Chat liest zuerst `docs/HANDOVER.md` und dieses Manifest. Er
übernimmt den dokumentierten Stand und fragt nicht erneut nach bereits
dokumentierten Informationen.

# 6. Domain, Routing und Auth

Eine Domain, ein Produkt: `https://re4ct.app`. Keine separate App-Domain
erforderlich.

-   `/` ist ein dynamischer Einstiegspunkt.
-   Eingeloggt: direkt die App-Oberfläche bzw. der zuletzt
    genutzte/sinnvolle Arbeitsbereich.
-   Nicht eingeloggt: öffentliche Produktseite mit klaren CTAs für
    Registrierung und Login.
-   Nicht eingeloggte Nutzer, die geschützte URLs aufrufen, werden zum
    Login geleitet und danach zurückgeführt.
-   Auth und geschützte Inhalte serverseitig prüfen; keine reine
    Client-Prüfung, die private Inhalte kurzzeitig offenlegt.

Geplante Routen:

``` text
/                  Landingpage oder App-Einstieg nach Auth-Status
/login             Anmeldung
/register          Registrierung
/forgot-password   Passwort zurücksetzen
/studio            Content Studio
/content           Content Library
/planner           Redaktionsplanung
/analytics         Performance
/settings          Einstellungen
/auth/callback     OAuth-Callback
```

Locale-Routing wird konsistent mit next-intl umgesetzt. Keine doppelten
oder widersprüchlichen Routing-Systeme einführen.

# 7. MVP-Umfang und Nicht-Ziele

## P0 --- MVP

### Fundament

-   Authentifizierung
-   Tenant/Workspace und Mitgliedschaften
-   Rollen: Owner, Admin, Editor, Viewer
-   RLS und serverseitige Berechtigungsprüfung
-   Markenverwaltung
-   Brand Kit und Brand Voice
-   Deutsch und Englisch

### Content Studio

-   Content-Piece aus leerem Entwurf oder KI-Idee erstellen
-   Content-Typen: Textpost, Einzelbild, Carousel
-   Rich-Text-Caption
-   Hook, Haupttext, CTA und Hashtags als bearbeitbare Bestandteile
-   Upload und Medienbibliothek
-   einfache visuelle Bearbeitung
-   Text- und Bildelemente
-   Crop, Position, Skalierung, Hintergrund und einfache Overlays
-   Templates / Brand-Vorlagen in begrenztem Umfang
-   Live-Preview
-   Autosave, Versionierung, Undo/Redo
-   KI-Aktionen auf Text-, Bild- und Dokumentebene
-   Plattformvarianten aus einem Master-Content
-   Varianten unabhängig bearbeiten

### Planner und Publishing

-   Kalender- und Listenansicht
-   Status: Draft, In Review, Approved, Scheduled, Publishing,
    Published, Failed
-   Freigabe
-   Scheduling mit Zeitzonen
-   Meta zuerst: Facebook Pages und Instagram Professional Accounts,
    soweit die jeweilige API, Account-Art und Berechtigungen es
    unterstützen
-   asynchrones Publishing mit Status, Retries und Idempotency

### Basis-Analytics

-   verfügbare native Insights speichern
-   Metriken mit Plattform, Schlüssel, Einheit und Erfassungszeitpunkt
-   Basis-Performance am Content-Piece
-   keine unklaren plattformübergreifenden Kennzahlen

## P1 --- nach MVP

-   LinkedIn und TikTok nach API-/Review-Prüfung
-   mehr Templates und Bildbearbeitungsoptionen
-   Video-Upload, Trim, Cover und Untertitel
-   erweiterte Insights und Zeitverläufe
-   Content-Vergleiche
-   Agentur-Mandantenübersicht
-   erweiterte Freigabe- und Feedbackabläufe

## P2 --- spätere Differenzierung

-   Video-Timeline und automatische Kurzvideos
-   Creative-Experimente und Variantenanalyse
-   KI-gestützte Redaktionsplanung
-   Performance-basierte Empfehlungen
-   Paid-Social-Experimente
-   White Label, öffentliche API und Enterprise-Funktionen

## Ausdrückliche Nicht-Ziele

-   kein Canva-/Photoshop-Ersatz
-   kein professioneller Premiere-/CapCut-Ersatz im MVP
-   keine vollständige Social Inbox im MVP
-   keine Veröffentlichung ohne Nutzerfreigabe
-   nicht alle Social-Plattformen zum Launch
-   keine echten randomisierten A/B-Tests für organische Beiträge
    versprechen
-   keine Microservices, wenn ein modularer Monolith genügt

# 8. Content Studio --- verbindliche UX-Spezifikation

Das Content Studio ist das Herzstück. Es ist ein einfacher,
KI-gestützter Creative Workspace, kein überladener Grafikeditor.

## Editor-Zonen

1.  Canvas: Inhalt im Mittelpunkt.
2.  Kontext-Toolbar: Auswahlabhängige Werkzeuge.
3.  KI-Aktionen: kleine, passende Aktionen am jeweiligen Element.
4.  Preview: realistische Plattformvorschau.

## Hauptwerkzeuge

-   Select / Move
-   Text
-   Media
-   Design
-   AI
-   Layers

Die Toolbar bleibt kompakt. Weitere Optionen erscheinen in Popovers oder
Modals.

## Kontextabhängigkeit

-   Text ausgewählt: Schriftfamilie, Größe, Gewicht, Farbe, Ausrichtung,
    Zeilenabstand.
-   Bild ausgewählt: Crop, Position, Skalierung, Austausch, einfache
    Korrekturen.
-   gesamtes Design ausgewählt: Format, Hintergrund, Template,
    KI-Optimierung.
-   keine Auswahl: allgemeine Dokumentaktionen.

## KI-Aktionen

Text: kürzen, verlängern, umformulieren, Hook verbessern, CTA ergänzen,
Tonalität anpassen, lokalisieren, Plattformvariante erzeugen.

Bild: Hintergrund bearbeiten, Bild erweitern, Stilvorschlag, Motiv
verbessern, Formatadaption -- nur soweit der eingesetzte Dienst dies
tatsächlich unterstützt.

Gesamtbeitrag: Designvorschlag, Plattformadaption, neue Variante,
Qualitätscheck.

## Editor-Modi

-   Quick Create: Idee eingeben, KI erzeugt bearbeitbaren Entwurf.
-   Easy Edit: Standardmodus mit wenigen Werkzeugen und direkter
    Manipulation.
-   Advanced: zusätzliche Ebenen- und Detailoptionen, nicht der
    Einstieg.

KI-Ergebnisse sind Vorschläge. Originale werden nicht still
überschrieben.

# 9. Technologie und Architektur

Bevorzugter Stack:

  Bereich              Technologie
  -------------------- ------------------------------------------------------
  Web-App              Next.js, React, TypeScript
  Deployment           Vercel
  Styling              Tailwind CSS
  UI-Basis             shadcn/ui
  Icons                Lucide
  i18n                 next-intl
  Texteditor           Tiptap
  2D-Canvas            Konva/React-Konva als Startkandidat
  Drag & Drop          dnd-kit, nur wo benötigt
  Datenbank            Supabase PostgreSQL
  Auth                 Supabase Auth
  Background Jobs      Cloudflare Workers + Queues
  Scheduling Trigger   Cloudflare Cron Triggers
  Medien               Cloudflare R2
  Bildauslieferung     Cloudflare Images, falls benötigt
  KI                   OpenAI API, Provider über Adapter kapseln
  KI-Streaming         Vercel AI SDK, nur wo Streaming echten UX-Nutzen hat
  Monitoring           Sentry, schlank konfiguriert
  Produktanalyse       PostHog optional und datensparsam
  CI/CD                bestehendes GitHub-/Vercel-Setup

Technologie ist Mittel zum Produktzweck. Neue Libraries müssen einen
konkreten Nutzen haben. Vor größeren Abhängigkeiten prüfen, ob
vorhandene Plattformen oder eine kleine eigene Lösung genügen.

## Architekturgrenzen

-   Vercel/Next.js: Web-App und Auth-gebundene serverseitige
    Produktaktionen.
-   Supabase: Source of Truth für relationale Produktdaten, Auth und
    RLS.
-   Cloudflare: Processing Layer für Jobs und Medien.
-   Social Adapter: Plattformdetails kapseln.
-   R2: Binärdateien und generierte Medien.
-   n8n optional für interne Automationen, nicht für
    Publishing-Kernlogik oder OAuth-Tokenverwaltung.
-   Kein Redis/BullMQ im MVP, solange Cloudflare Queues/Workflows
    ausreichen.
-   Keine zweite Kopie des gesamten Next.js-Backends als Worker.

## Canvas-Technologie

Konva/React-Konva ist ein Startkandidat. Vor endgültiger Festlegung
einen begrenzten Prototyp validieren: Textbearbeitung,
Selektion/Transformation, Undo/Redo, Exportqualität, Mobile Performance,
Wartbarkeit und Lizenz. Das interne Dokumentformat bleibt
bibliotheksneutral.

# 10. Repository-Struktur

Die bestehende Projektstruktur hat Vorrang, sofern sie sinnvoll
funktioniert. Nicht ohne Grund ein funktionierendes Repository
umorganisieren.

Empfohlene Zielstruktur:

``` text
/
├── apps/
│   └── web/
│       ├── app/
│       ├── components/
│       ├── features/
│       │   ├── auth/
│       │   ├── workspace/
│       │   ├── brands/
│       │   ├── studio/
│       │   ├── media/
│       │   ├── planner/
│       │   ├── publishing/
│       │   └── analytics/
│       ├── lib/
│       ├── messages/
│       │   ├── de-DE/
│       │   └── en-US/
│       └── public/
├── packages/
│   ├── shared/
│   │   ├── types/
│   │   └── schemas/
│   ├── editor/
│   │   ├── document-schema/
│   │   ├── commands/
│   │   ├── rendering/
│   │   └── export/
│   ├── ai/
│   │   ├── providers/
│   │   ├── prompts/
│   │   └── actions/
│   └── social-integrations/
│       ├── shared/
│       └── meta/
├── cloudflare/
│   ├── publishing-worker/
│   ├── media-worker/
│   └── dispatcher/
├── supabase/
│   └── migrations/
└── docs/
    ├── HANDOVER.md
    ├── PRODUCT.md
    ├── ARCHITECTURE.md
    ├── DATA_MODEL.md
    ├── DESIGN_SYSTEM.md
    ├── SECURITY.md
    └── ADR/
```

Feature-first statt riesiger globaler Komponentenordner. UI-Komponenten
enthalten keine Social-API-Logik. Datenbankzugriffe laufen über klar
definierte serverseitige Services. Keine Business-Logik in
React-Komponenten. Keine geheimen Tokens in Client-Bundles oder
Browser-Storage.

# 11. Datenmodell --- fachliche Leitplanken

Mandantenbezogene Tabellen erhalten `tenant_id`. RLS und serverseitige
Berechtigungsprüfungen sind Pflicht.

Kernentitäten: - `tenants` - `memberships` - `brands` -
`brand_voice_profiles` - `brand_assets` - `content_items` -
`content_blocks` - `content_versions` - `content_variants` -
`design_documents` - `media_assets` - `content_media` -
`social_accounts` - `social_account_tokens` - `publications` -
`approval_requests` - `approval_comments` - `publishing_jobs` -
`ai_generations` - `metric_definitions` - `metric_snapshots`

Regeln: - `content_items` ist das Master-Objekt. - `content_variants`
referenzieren das Master-Objekt und führen Plattform, Locale und
Markt. - Varianten sind unabhängig bearbeitbar. - `content_versions`
speichern nachvollziehbare Snapshots. - `design_documents` speichern
editierbare Canvas-Strukturen als versioniertes JSON. - `media_assets`
referenzieren R2-Objekte; Originale werden nicht überschrieben. -
`publications` repräsentieren konkrete Veröffentlichungen auf konkreten
Accounts. - `metric_snapshots` speichern native Metriken samt Plattform
und Erfassungszeit. - OAuth-Tokens werden verschlüsselt und nur
serverseitig verarbeitet. - Zeitpunkte in UTC speichern; IANA-Zeitzonen
separat. - UI-Locale, Content-Sprache, Markt und Zeitzone sind
unterschiedliche Dimensionen. - Keine Felder oder Tabellen nur „für
später" hinzufügen, wenn kein konkreter Anwendungsfall besteht.

# 12. KI-Architektur

MVP-Funktionen: - Idee zu Post-Entwurf - Hook- und Caption-Generierung -
CTA- und Hashtag-Vorschläge - Kürzen, verlängern, umformulieren - Brand
Voice anwenden - Plattformvarianten erstellen - Content lokalisieren -
einfache Qualitätschecks - Bildgenerierung und ausgewählte
Bildbearbeitungsaktionen

Service Flow:

``` text
UI action
  → application service
    → AI use case
      → context resolver + prompt builder
        → provider adapter
          → structured output validation
            → persist generation
              → return editable result
```

Generationen speichern Aktionstyp, Prompt-Version, Provider/Modell,
relevanten Kontext, Status und Ergebnisreferenz; Kosten-/Tokenmetadaten
soweit verfügbar. KI-Ergebnisse bleiben Vorschläge. Keine stille
Überschreibung, keine automatische Veröffentlichung im MVP.

# 13. i18n / l10n

-   next-intl für UI-Lokalisierung.
-   Deutsch und Englisch zum Start.
-   UI-Texte nicht hart in Komponenten codieren.
-   Locale-Routing konsistent festlegen.
-   `Intl.DateTimeFormat`, `Intl.NumberFormat`,
    `Intl.RelativeTimeFormat` verwenden.
-   Zeitzone pro Nutzer speichern.
-   Content-Sprache pro Content/Variante speichern.
-   Brand Voice pro Sprache.
-   Markt und Sprache nicht gleichsetzen.
-   Längere Strings in UI-Tests berücksichtigen.
-   RTL nicht aktiv im MVP, aber architektonisch vorbereiten.

Beispiel:

``` text
messages/
  de-DE/
    common.json
    navigation.json
    studio.json
    planner.json
    analytics.json
    settings.json
  en-US/
    common.json
    navigation.json
    studio.json
    planner.json
    analytics.json
    settings.json
```

# 14. Social APIs und Publishing

Meta zuerst: Instagram Professional Accounts und Facebook Pages, jeweils
nur soweit konkrete API, Account-Art und Berechtigungen die Funktion
erlauben. LinkedIn, TikTok, YouTube, Pinterest, Threads und X folgen
nach MVP und API-Prüfung.

UI und Domain-Logik dürfen keine plattformspezifischen API-Aufrufe
enthalten. Jede Plattform erhält einen Adapter mit explizit
dokumentierten Fähigkeiten. Keine universelle Publishing-Fähigkeit
behaupten, wenn Plattformen unterschiedliche Medien-, Account-, Review-
oder Insight-Regeln haben.

Publishing-Flow:

``` text
User schedules publication
  → validate tenant, role, account, media and platform constraints
  → persist publication in Supabase
  → Cron dispatcher finds due publications
  → enqueue job with idempotency key
  → Cloudflare publishing worker
  → platform adapter
  → persist result and external publication ID
  → retry with backoff or mark failed
```

Pflicht: Idempotency, begrenzte Retries, Exponential Backoff mit Jitter,
Rate Limits pro Plattform/Account, kontrollierte Token-Erneuerung,
nachvollziehbarer Jobstatus, keine doppelten Posts bei Worker-Retry und
verständliche Fehler in der App.

# 15. Security und Datenschutz

-   RLS für alle mandantenbezogenen Tabellen.
-   Serverseitige Berechtigungsprüfung zusätzlich zur RLS.
-   OAuth-Tokens verschlüsselt speichern.
-   Secrets nur in Server-/Worker-Secrets.
-   Keine Secrets im Browser oder Git.
-   Signierte, kurzlebige Upload-URLs.
-   Medienzugriffe auf Tenant-/Asset-Berechtigung prüfen.
-   Rate Limits für Auth-, KI- und Publishing-Endpunkte.
-   Webhooks signaturprüfen und idempotent verarbeiten.
-   Logs ohne Tokens, Secrets oder unnötige personenbezogene Daten.
-   Audit-Events für sicherheitsrelevante Vorgänge.
-   Lösch- und Exportprozesse mitdenken.
-   Datenaufbewahrung nicht länger als erforderlich.

Datenschutzanforderungen und rechtliche Pflichten sind vor dem
öffentlichen Launch gesondert zu prüfen; technische Maßnahmen ersetzen
keine rechtliche Prüfung.

# 16. API Keys und externe Dienste

## MVP-nahe Zugänge

**OpenAI** - `OPENAI_API_KEY`

**Supabase** - `SUPABASE_URL` - `SUPABASE_PUBLISHABLE_KEY` (bzw.
vorhandene projektseitige Publishable-/Anon-Konfiguration) -
`SUPABASE_SECRET_KEY` oder bestehender serverseitiger
Service-Role-Zugang, ausschließlich serverseitig

**Meta** - `META_APP_ID` - `META_APP_SECRET` - `META_REDIRECT_URI` -
OAuth-Tokens werden dynamisch je Verbindung erzeugt und verschlüsselt
gespeichert.

**Cloudflare** - Account ID - R2 Access Key ID - R2 Secret Access Key -
R2 Bucket - Worker-Secrets/Bindings - Images-Zugang nur, falls
Cloudflare Images tatsächlich eingesetzt wird.

**Security** - `SOCIAL_TOKEN_ENCRYPTION_KEY` - `CRON_SECRET` oder
gleichwertige Worker-Authentifizierung, falls erforderlich.

**Betrieb, optional früh** - Sentry DSN/Auth Token - PostHog Project
Key, nur bei begründetem Tracking - Resend API Key, wenn transaktionale
E-Mails eingerichtet werden

Stripe und weitere Social-Plattformen sind keine Voraussetzung für den
ersten Content-Studio-Vertical-Slice. Keine realen Secret-Werte in
Dokumentation oder Chat-Verläufen speichern. `.env.example` enthält
ausschließlich leere Platzhalter.

# 17. Qualität, Performance und Definition of Done

Tests: - Unit Tests für Domain-Logik, Editor-Kommandos und
Formatregeln. - Integration Tests für Datenbank, RLS, OAuth und
Job-Dispatch. - E2E Tests für zentrale Nutzerabläufe. - Visual Tests für
Editor, Popovers, Modals und Mobile Breakpoints. - Contract Tests für
Plattformadapter und KI-Outputs.

Ein Feature ist erst fertig, wenn: - Berechtigungen und Tenant-Grenzen
geprüft sind, - Loading-, Empty-, Error- und Success-States vorhanden
sind, - Mobile und Desktop funktionieren, - UI-Texte lokalisiert sind, -
Daten zuverlässig gespeichert werden, - kritische Logik getestet ist, -
Fehler verständlich dargestellt werden, - keine Secrets oder unnötigen
personenbezogenen Daten geloggt werden, - Dokumentation und Handover
aktualisiert sind.

Performance: - Client-JavaScript nur dort, wo Interaktion es
erfordert. - Server Rendering für geeignete Seiten und Daten. - Lazy
Loading für schwere Editor-/Medienmodule. - Bilder in passenden
Größen/Formaten ausliefern. - Große Medienverarbeitung asynchron. -
Keine unnötigen globalen State-Systeme oder Realtime-Verbindungen. -
Keine schweren Editor-/Chart-Bibliotheken im initialen
Landingpage-Bundle. - Core Web Vitals und reale Mobile-Performance
beachten.

# 18. Umsetzungsplan

Zeitangaben sind Planungswerte; API-Freigaben können den kritischen Pfad
verlängern.

## Sprint 0 --- Repository und Fundament (ca. 3--5 Tage)

-   vorhandenes Projekt untersuchen
-   Git-, Vercel-, Supabase- und Cloudflare-Konfiguration prüfen
-   App Shell und Design Tokens
-   Next.js/TypeScript/Tailwind/shadcn nur ergänzen, soweit nicht
    vorhanden
-   i18n-Grundlage
-   Supabase-Verbindung und Auth-Basis
-   CI, Lint, Typecheck und Build
-   `docs/HANDOVER.md` anlegen
-   Meta Developer App und Zugangsprüfung parallel starten

Ergebnis: deployte, schlanke Grundlage mit Auth, Routing und
Designsystem.

## Sprint 1 --- Workspace und Brand (ca. 1 Woche)

-   Tenant/Workspace
-   Memberships und Rollen
-   RLS und Tests
-   Markenverwaltung
-   Brand Kit und Brand Voice
-   Locale und Zeitzone

Ergebnis: Nutzer können sicher in einem Workspace und mit einer Marke
arbeiten.

## Sprint 2 --- Content Core (ca. 1 Woche)

-   Content Items und Varianten
-   Statusmodell
-   Versionierung
-   Content Library
-   Tiptap-Editor
-   Autosave

Ergebnis: Content kann erstellt, gespeichert und wieder geöffnet werden.

## Sprint 3 --- Easy Visual Editor (ca. 1--2 Wochen)

-   Canvas-Prototyp validieren
-   Text- und Bildelemente
-   Auswahl, Move, Resize
-   Icon-Toolbar und Popovers
-   Live-Rendering
-   Undo/Redo
-   Export und Preview

Ergebnis: einfacher, stabiler visueller Editor -- kein Canva-Klon.

## Sprint 4 --- KI und Medien (ca. 1--2 Wochen)

-   Upload nach R2
-   Medienbibliothek
-   AI Service Layer
-   Hook-/Caption-Generierung
-   Textaktionen
-   Bildgenerierung
-   Plattformvarianten
-   Brand Voice Kontext

Ergebnis: von der Idee zum bearbeitbaren Content-Entwurf.

## Sprint 5 --- Planner und Meta (ca. 2 Wochen, API-Zugang abhängig)

-   Social OAuth
-   Account-Auswahl
-   Publishing-Validierung
-   Kalender und Scheduling
-   Queue/Worker
-   Retry und Idempotency
-   Publishing-Status

Ergebnis: unterstützte Beiträge können geplant und veröffentlicht
werden.

## Sprint 6 --- Freigabe, Insights und Stabilisierung (ca. 1--2 Wochen)

-   Approval Flow
-   Basis-Insights
-   Fehler- und Leerzustände
-   Security-/RLS-Prüfung
-   E2E-Tests
-   Onboarding
-   Billing-Vorbereitung nur bei Launch-Bedarf

Ergebnis: geschlossener MVP-Workflow.

# 19. MVP-Akzeptanzkriterien

Der MVP ist fachlich vorzeigbar, wenn ein neuer Nutzer: 1. einen Account
anlegen kann, 2. einen Workspace verwenden kann, 3. eine Marke inklusive
Brand Voice anlegen kann, 4. Deutsch oder Englisch als UI-Sprache nutzen
kann, 5. ein Content-Piece erstellen kann, 6. Text mit KI generieren und
manuell bearbeiten kann, 7. ein Bild hochladen oder generieren kann, 8.
Text und Bild über eine einfache Icon-Toolbar live bearbeiten kann, 9.
eine Plattformvariante erstellen und unabhängig verändern kann, 10. eine
Veröffentlichung planen und freigeben kann, 11. den Publishing-Status
sieht, 12. verfügbare Insights am veröffentlichten Content sieht.

Release-Blocker: Tenant-Datenlecks, doppelte Veröffentlichungen,
verlorene Content-Änderungen, stille KI-Überschreibungen oder fehlende
Fehlerzustände bei Publishing-Jobs.

# 20. Arbeitsregeln für Coding-Agents

1.  Vor Änderungen Repository, package.json, Migrationshistorie, Branch
    und lokale Änderungen untersuchen.
2.  Bestehende funktionierende Architektur nicht ohne Grund ersetzen.
3.  Vor größeren Änderungen einen kurzen Plan mit betroffenen Dateien
    und Risiken nennen.
4.  Kleine, überprüfbare Implementierungsschritte verwenden.
5.  Keine Dummy-Erfolge: echte Integrationen oder klar gekennzeichnete
    Mocks.
6.  Keine Secrets in Code, Logs oder Client-Bundles.
7.  Datenbankänderungen ausschließlich über versionierte Migrationen.
8.  Neue mandantenbezogene Tabellen brauchen RLS und Tests.
9.  Keine Social-API-Logik in UI-Komponenten.
10. KI-Ergebnisse erst nach Nutzerbestätigung übernehmen.
11. Lint, Typecheck, Tests und Build passend zum Umfang ausführen.
12. Nicht verwandte Dateien nicht unnötig formatieren oder umbauen.
13. Neue Abhängigkeiten begründen.
14. `.env.example`, Dokumentation und Handover aktuell halten.
15. Keine Commits, Pushes, Deployments oder destruktiven Aktionen ohne
    passenden Auftrag.
16. Nach jedem Build-/Implementierungszyklus Handover zwingend
    aktualisieren.
17. Bei Abweichungen vom Manifest den Konflikt benennen und eine
    Empfehlung geben.

Standard-Auftrag pro Feature:

``` text
Implementiere das Feature gemäß docs/DEVELOPMENT-MANIFEST.md.

Untersuche zuerst den bestehenden Code und seine Konventionen.
Nenne anschließend:
1. betroffene Module und Dateien,
2. Datenbankänderungen,
3. Security- und Tenant-Auswirkungen,
4. UI-Zustände und mobile Auswirkungen,
5. Tests und Build-Schritte.

Arbeite in wenigen zusammenhängenden Änderungen.
Verwende vorhandene Komponenten und Services.
Füge keine unnötigen Dependencies hinzu.
Erfinde keine API-Erfolge oder Plattformfähigkeiten.
Führe Lint, Typecheck, relevante Tests und den passenden Build aus.
Aktualisiere danach zwingend docs/HANDOVER.md.

Berichte:
- was geändert wurde,
- welche Migrationen nötig sind,
- welche Prüfungen tatsächlich liefen und mit welchem Ergebnis,
- bekannte Einschränkungen,
- den nächsten sinnvollen Schritt.
```

# 21. Erste Arbeitsaufträge

Die Entwicklung beginnt nicht mit einer Neuinitialisierung, sondern mit
einer Bestandsaufnahme des vorhandenen Projektordners.

## Schritt 1 --- Repository-Audit

-   Ordner- und Dateistruktur prüfen
-   Git-Status und Branch prüfen
-   package.json und vorhandene Scripts prüfen
-   Next.js-/React-/TypeScript-Versionen feststellen
-   Supabase-Migrationen und Auth-Konfiguration prüfen
-   Cloudflare Worker, R2, Queues und Cron-Bestand erfassen
-   Vercel-Konfiguration und Domainstatus prüfen
-   `.env.example` prüfen, niemals Secret-Werte ausgeben

## Schritt 2 --- Abgleich mit Manifest

-   Was ist vorhanden?
-   Was fehlt?
-   Was sollte wiederverwendet werden?
-   Welche Vorgaben kollidieren mit dem Ist-Zustand?
-   Welche Änderungen sind für Sprint 0 wirklich nötig?

## Schritt 3 --- Sprint 0

Erst nach dem Audit die kleinste sinnvolle Grundlage bauen. Keine
unnötige Neuorganisation und keine Feature-Implementierung vor dem
Fundament.

## Erster Vertical Slice

**Idee → KI-Text → Bild hinzufügen → Live bearbeiten → speichern →
erneut öffnen.**

Wenn dieser Ablauf schnell, elegant, datensparsam und zuverlässig
funktioniert, steht das Fundament von re4ct.

# 22. Architekturentscheidungen (ADR-Kurzliste)

  -----------------------------------------------------------------------
  ID                      Entscheidung            Status
  ----------------------- ----------------------- -----------------------
  ADR-001                 Modularer Monolith      Festgelegt
                          statt Microservices     

  ADR-002                 Supabase/PostgreSQL als Festgelegt
                          Source of Truth         

  ADR-003                 Cloudflare als          Festgelegt
                          Processing Layer        

  ADR-004                 Vercel für Next.js-App  Festgelegt

  ADR-005                 Meta zuerst als         MVP-Plan
                          Social-Integration      

  ADR-006                 next-intl, Deutsch und  Festgelegt
                          Englisch                

  ADR-007                 Content-first           Festgelegt
                          Datenmodell             

  ADR-008                 Progressive Disclosure  Festgelegt
                          und kontextuelle        
                          Toolbar                 

  ADR-009                 Live-Rendering mit      Festgelegt
                          lokalem Editor-State    

  ADR-010                 Konva als               Prototyp validieren
                          Canvas-Startkandidat    

  ADR-011                 Tiptap als              Festgelegt
                          Rich-Text-Editor        

  ADR-012                 Video-Timeline nicht im Festgelegt
                          MVP                     

  ADR-013                 Eine Domain mit         Festgelegt
                          authabhängigem Root `/` 

  ADR-014                 Wenige Commits, wenige  Festgelegt
                          Branches                

  ADR-015                 Handover nach jedem     Festgelegt
                          Build verpflichtend     

  ADR-016                 Datensparsamkeit und    Festgelegt
                          geringe App-Komplexität 
  -----------------------------------------------------------------------

# 23. Gültigkeit und Pflege

Dieses Manifest wird bei bewussten Produkt- oder Architekturänderungen
aktualisiert.

-   Kleine Implementierungsdetails gehören nicht automatisch ins
    Manifest.
-   Dauerhafte Produktprinzipien, Architekturentscheidungen und
    Prozessregeln gehören hinein.
-   Größere technische Entscheidungen erhalten bei Bedarf einen ADR in
    `docs/ADR/`.
-   `docs/HANDOVER.md` dokumentiert den aktuellen Arbeitszustand; dieses
    Manifest dokumentiert dauerhafte Leitplanken.
-   Bei Chat-Wechsel ist das Handover der Einstieg in den aktuellen
    Stand, das Manifest die verbindliche Grundlage.

**Leitsatz: Wir bauen re4ct so schlank wie möglich, so leistungsfähig
wie nötig und so einfach wie möglich bedienbar. Jede zusätzliche
Komplexität muss ihren Produktnutzen rechtfertigen.**

---

# 24. Visuelle Identität und UI-Qualitätsstandard (verbindlich)

Die visuelle Welt von re4ct ist bewusst laut, mutig und eigenständig: **grelles Pink und kräftiges Gelb** bilden die charakteristische Markenwelt. Das Ergebnis soll trotzdem hochwertig, präzise und professionell wirken – nicht beliebig, verspielt oder wie ein schnell zusammengestelltes Admin-Template.

## Farb- und Gestaltungsrichtung

- Primäre Markenfarben: leuchtendes Hot-Pink/Magenta und intensives Signalgelb.
- Neutrale Flächen (z. B. warmes Off-White, sehr dunkles Anthrazit) strukturieren die Oberfläche und geben den Akzentfarben Raum.
- Pink und Gelb gezielt für CTAs, aktive Zustände, Highlights, Status und markante Flächen einsetzen; nicht jede Fläche gleichzeitig grell einfärben.
- Hoher Kontrast, klare Typografie, großzügige Abstände, starke Hierarchie und bewusst gestaltete Mikrointeraktionen.
- Dark- und Light-Oberflächen dürfen eingesetzt werden, müssen aber Teil eines konsistenten Designsystems sein.
- Farben als zentrale Design Tokens mit semantischen Rollen definieren; keine verstreuten Hex-Werte in Komponenten.

## Keine Default-HTML-Oberfläche

- Keine ungestalteten Browser-Standardfelder, nativen Select-Menüs oder Default-Buttons im Produkt.
- Formulare, Inputs, Selects, Dropdowns, Dialoge, Menüs, Tabs, Tooltips und Zustände erhalten von Anfang an ein konsistentes, hochwertiges Styling.
- Barrierefreiheit, Tastaturbedienung, Fokuszustände, Beschriftungen und Fehlermeldungen bleiben Pflicht.
- Native Controls dürfen technisch dort eingesetzt werden, wo sie auf Mobile oder für Accessibility sinnvoll sind, müssen visuell aber in das Designsystem integriert sein.
- Keine endlosen Formulare oder dauerhaft sichtbaren Optionsmenüs. Progressive Disclosure und kontextbezogene Controls bleiben verbindlich.
- Vorhandene Komponentenbibliotheken nutzen und anpassen, statt jede Standardinteraktion neu zu bauen.

## UI-Stack und Icons

- Tailwind CSS wird von Beginn an als primäre Styling-Grundlage verwendet; kein späterer nachträglicher CSS-Großumbau.
- shadcn/ui dient als Komponentenbasis, sofern es zum vorhandenen Stack passt. Komponenten werden konsequent im re4ct-Designsystem gestaltet.
- **Lucide** ist das bevorzugte freie Icon-Set. Icons als konsistente SVG-Icons einsetzen, nicht Unicode-Zeichen, Emoji oder selbst gezeichnete CSS-Ersatzsymbole als UI-Icons.
- Nur kostenlose, lizenzrechtlich passende Icon-Sets/Assets verwenden. Lizenz und Herkunft zusätzlicher Assets prüfen.
- Icon-only-Controls benötigen Tooltips oder zugängliche Beschriftungen und klare Fokus-/Hover-/Active-Zustände.
- Keine Mischung aus unterschiedlichen Icon-Stilen.

## Visuelle Abnahme

Jeder zentrale Screen wird vor Abschluss visuell geprüft – Desktop und Mobile. Insbesondere Formulare, Navigation, Menüs, Dialoge, Empty States, Ladezustände und Fehlermeldungen dürfen nicht wie ungestaltete HTML-Demos wirken.


## Content Studio – kontextuelle Werkzeug-Layer (17.12.2026)

- Die Canvas-/Live-Preview bleibt die zentrale Arbeitsfläche und jederzeit sichtbar.
- Werkzeugzugänge öffnen unmittelbar die passende Bearbeitungsebene; keine Zwischenseiten und keine zusätzlichen Werkzeug-Kachelmenüs.
- Erste Ausbaustufe: ein reduzierter Effekte-Icon-Einstieg und ein separater Ebenen-Einstieg; Undo/Redo bleiben kompakt erreichbar.
- Effekte und Ebenenverwaltung sind getrennte Kontexte. Effekte enthalten Bildlook-Presets, Helligkeit, Kontrast, Sättigung, Wärme, Vignette sowie Bildskalierung und -drehung. Ebenen enthalten Element hinzufügen, auswählen, bearbeiten, sperren, ausblenden und löschen.
- Mobile öffnet die Werkzeugebene als Bottom-Sheet, Desktop als kompaktes Panel; die Preview bleibt sichtbar. Beide nutzen dieselbe Produktlogik.
- Bestehende Canvas-Datenstruktur, Filterwerte, Render-/Exportlogik und Undo/Redo werden weiterverwendet. Keine Datenbankmigration und keine neue Dependency.
- Text-/CTA- und Sticker-Ausbau sowie Templates/Design-Sets folgen später. Basic-Templates sind für alle Publisher vorgesehen; persönliche Design-Sets sind ein späteres Premium-Add-on. Content-Designs orientieren sich an der jeweiligen Brand; RE4CT-App-Branding wird nicht in Content-Templates erzwungen.


## Content Studio – Bottom-Sheet und Werkzeugarchitektur (17.12.2026)

- Mobile Werkzeug-Panels sind echte Bottom-Sheets: sichtbarer Drag-Griff, nach unten ziehen zum Schließen, Schwellwert-/Velocity-Erkennung, Snap-back bei kurzer Bewegung, Escape/Tap außerhalb und X-Schließen bleiben verfügbar.
- Werkzeugfunktionen werden nicht als wachsende Reihe permanenter Buttons in die Canvas-Leiste gelegt. Die Canvas bleibt fokussiert; globale Aktionen (Undo/Redo) bleiben erreichbar.
- Die Werkzeugarchitektur wird in klar getrennte Kontexte gegliedert: Effekte, Elemente hinzufügen, Ebenen und kontextuelle Eigenschaften/Inspector. Text, CTA, Sticker und Pixelbereiche öffnen jeweils ihren passenden Inspector; der Nutzer soll nicht durch generische Einstellungslisten navigieren müssen.
- Der Ebenen-Kontext verwaltet Struktur (Auswahl, Reihenfolge, Sichtbarkeit, Sperren, Löschen). Der Inspector bearbeitet die Eigenschaften des ausgewählten Elements. Änderungen nutzen dieselbe Canvas-Datenstruktur und Undo/Redo-Historie.
- Desktop und Mobile teilen dieselben Werkzeuge und Zustände; nur die räumliche Darstellung (kompaktes Panel vs. Bottom-Sheet) unterscheidet sich.


## Workspace interactions and performance (17.12.2026)

- The floating AI Wizard entry in the creator workspace stays visually reduced to a pen tab at the right edge. Dragging it left reveals the label with a spring-like transition; tapping opens the Wizard directly. Dragging right collapses it again.
- Draft cards use a short pressed/touch state only. Do not add loading indicators or extra status messages for opening a draft; navigation feedback should be tactile and immediate.
- On the workspace overview, social-account and calendar data are fetched concurrently after membership is known. Queries with independent data dependencies should be parallelized; retain sequential fetching only where a later query truly depends on earlier results.


## AI Wizard – elastischer Griff (17.12.2026)

- Die Wizard-Lasche folgt horizontaler Pointer-/Touch-Bewegung kontinuierlich; ihre Breite entfaltet sich progressiv statt erst an einer starren Distanzschwelle.
- Beim Loslassen federt sie mit gedämpftem Overshoot in den eingeklappten oder ausgeklappten Zustand. Ein Drag darf nicht versehentlich den Dialog öffnen; ein Tap öffnet ihn unmittelbar.
- Das Wizard-Symbol darf eine zurückhaltende Eigenanimation (Zauberstab-Tilt plus Sparkle) erhalten. Animationen bleiben kurz und respektieren reduzierte Bewegung.
- Keine zusätzliche Icon-Bibliothek nur für diese Lasche; bestehende Icon-Familie und CSS-Keyframes verwenden.


## AI Wizard – Griffgröße und bündiger Rand (17.12.2026)

- Die rechte Wizard-Lasche ist am Viewport-Rand bündig und erhält eine um ca. 25 % größere Touch-Fläche. Icon und Sparkle wachsen proportional mit; Drag-/Rubberband-Verhalten bleibt erhalten.


## AI Wizard – Viewport-Anker und direkte Federbewegung (17.12.2026)

- Die schwebende Wizard-Lasche wird per Portal direkt an `document.body` gerendert. Damit bezieht sich `right: 0` auf den Viewport und nicht auf einen möglicherweise eingerückten oder transformierten Workspace-Container; farbige Seitenflächen dürfen rechts nicht neben der Lasche durchscheinen.
- Während eines Drags folgt die Breite direkt der Pointer-Bewegung ohne CSS-Transition und ohne React-State-Updates pro Pointer-Move. Die Bewegung erhält eine leichte, begrenzte Widerstandskurve; erst beim Loslassen federt sie mit kurzer, gedämpfter Transition in den Zielzustand.
- Touch-Fläche, Icon-Größe, Tap-Öffnung und Click-Unterdrückung nach Drag bleiben erhalten. Keine Änderung an Wizard-Inhalt oder Navigation.


## AI Wizard – rechter Kantenüberstand (17.12.2026)

- Die Wizard-Lasche wird per Portal am `document.body` gerendert. Zusätzlich erhält sie einen kleinen negativen rechten Offset von 8 px, damit bei iOS-Viewport-/Safe-Area-Rundungen und Subpixel-Rendering kein gelber Hintergrundstreifen an der äußersten rechten Kante sichtbar bleibt. Der Überstand liegt außerhalb des sichtbaren Inhalts und verändert die nutzbare Breite nicht.
- Der Labelzustand hängt ausschließlich von `wizardExpanded` ab; es gibt keinen separaten Drag-Progress-State mehr.
- Während des Drags direkte Pointer-Folge ohne Transition; die gedämpfte Federtransition läuft erst beim Loslassen.


## Content Studio – Editorial-Templates Draft 1 (17.12.2026)

- Erstes öffentliches Basis-Template-Set `Editorial` mit fünf auswählbaren Layouts: Titelstory (Bild mit dunklem Headline-Fuß), Bild & Text (magazinischer Split mit Papierpanel), Impact (große typografische Headline), Event-Flag (schräges Textfeld) und Zitat (Papierkarte mit Attribution).
- Vorlagen sind unabhängige Content-Designs, nicht im re4ct-App-Look gehalten. Papier-/Tintenfarben bleiben editorial-neutral; Akzentfarbe wird aus der ausgewählten Brand übernommen. Spätere Brand-Presets und Premium-Design-Sets bleiben separate Ausbaustufen.
- Auswahl erzeugt editierbare Canvas-Layer auf Basis des vorhandenen Canvas-Datenmodells; bestehende Layer werden für die neue Vorlage ersetzt, Bild und Bildanpassungen bleiben erhalten. Undo/Redo bleibt integriert. Die Template-ID wird im Canvas-Dokument gespeichert.
- Erste Umsetzung ist bewusst auf Einzelbild-Editorial-Layouts ausgelegt. Carousel-spezifische Folgeseiten, dynamische Textvariablen und Brand-Editor folgen separat.


## Editorial Draft 1 – Build-Fix (17.12.2026)

- Der erste Vercel-Build von Draft 1 scheiterte beim TypeScript-Check, weil `activeTemplate` in `canvasDocument` vor seiner `useState`-Deklaration referenziert wurde. Die State-Deklaration muss vor der Ableitung des Canvas-Dokuments stehen. Vorlagenlogik und UI bleiben ansonsten unverändert.


## Editorial Templates – Draft 1 Build-Fix (17.12.2026)

- Der erste State-Fix wurde durch einen versehentlich als Literal eingefügten `\\n`-Text syntaktisch beschädigt. Korrektur: echte Zeilentrennung zwischen `preparingRender` und `activeTemplate`; keine fachliche Änderung an den fünf Templates.
- Deployment bleibt bis zu einem erfolgreichen Vercel-Production-Build unveröffentlicht.


## Editorial Templates – Brand-Verknüpfung und Proportionen (17.12.2026)

- Editorial-Vorlagen übernehmen die vier verfügbaren Brand-Farben: `primary_color`, `secondary_color`, `accent_color` und `background_color`. Die Akzent-/Kicker-Elemente nutzen Brand-Farben; Papierflächen verwenden die Brand-Hintergrundfarbe. Text bleibt editierbar.
- Auswahlkarten sind bewusst kompakter und weniger dominant (kleinere Vorschauen, fünf Spalten auf Desktop, reduzierte Typografie/Abstände). Auch die initialen Canvas-Texte wurden verkleinert.
- Logo- und Hausschrift-Automatik ist noch nicht angebunden: Das aktuelle Canvas-Layer-Modell unterstützt Text-/Sticker-/CTA-/Pixel-Layer, aber keine Bild-/Logo-Layer; im übergebenen Brand-Objekt sind keine Font-Felder enthalten. Nicht durch eine Scheinlösung ersetzen.


## Brandbook-Zugriffsmodell und Editorial-Branding (17.12.2026)

- Das Brandbook ist ein Owner-/Admin-Bereich. Workspace-Editoren dürfen Brandbook-Übersicht und Brand-Kit-Detailseiten weder über Navigation noch durch direkte URL-Aufrufe erreichen.
- Schreibende Server Actions für Markenanlage und Brand-Kit-Speicherung prüfen die Workspace-Rolle unabhängig von der UI explizit auf `owner` oder `admin`.
- Editoren verwenden Marken ausschließlich im Content Studio. Bei mehreren Marken ist die Auswahl im Editor möglich; die Brandbook-Verwaltung bleibt ihnen verborgen.
- Editorial-Templates verwenden die vier Brand-Kit-Farbwerte als Designgrundlage und die konfigurierten Überschriften-/Fließtext-Schriften. Die langfristige Layer-basierte Farbrollenbindung (dynamische Aktualisierung bereits angewendeter Vorlagen bei Brand-Wechsel) bleibt ein eigener nächster Umsetzungsschritt.


## Publisher-Templates und gruppierbare Canvas-Elemente (17.12.2026)

- Publisher-News-Templates sind eine eigenständige zweite Designfamilie neben Editorial. Die Vorlagen bleiben aus einzelnen Canvas-Layern aufgebaut, einschließlich Brand-Logo-Bildebene.
- Canvas unterstützt Mehrfachauswahl und persistente Gruppen-IDs. Gruppen-Transformationen wirken auf Position, proportionale Skalierung und Rotation der Mitglieder; Gruppen können wieder gelöst werden. Einzelschichten bleiben unabhängig editierbar.
- Brandbook-Speicherfunktion wird zusätzlich in PostgreSQL auf Owner/Admin eingeschränkt; UI- und Server-Action-Schutz allein genügen nicht für SECURITY DEFINER RPCs.


## Brandbook-Logo als verwaltetes Asset (17.12.2026)

- Brandbook-Logos werden als Dateien in Supabase Storage (`brand-assets`) abgelegt, nicht als Base64 in der Datenbank. Erlaubt sind PNG, JPEG und WebP bis 5 MB.
- Öffentliche Lesbarkeit ist erforderlich, damit Logo-Bildebenen in Canvas-Preview und serverunabhängigem Export geladen werden können. Upload/Änderung/Löschung ist über Storage-RLS auf Workspace-Owner/Admin beschränkt.


## Content Studio: getrennte Template-Sets und flüssige Gesten (17.12.2026)

- Editorial- und Publisher-Vorlagen werden nicht mehr gemeinsam dargestellt. Die Auswahl erfolgt über ein kompaktes Set-Dropdown; Karten zeigen nur die fünf Vorlagen des aktiven Sets.
- Preview-Miniaturen zeigen das aktuelle Bildmotiv sowie Brandbook-Farbrollen.
- Drag/Resize/Rotate verwendet unveränderliche Pointer-Down-Snapshots statt kumulativer Updates aus bereits transformierten React-State-Werten. Pointer-Ereignisse werden per requestAnimationFrame gebündelt.
- Brand-Farbrollen: `primary_color`, `secondary_color`, `accent_color`, `background_color`; Kontrasttext wird aus der relativen Helligkeit abgeleitet. Bereits bestehende Ebenen behalten gespeicherte Farbwerte.


## Content Studio: getrennte Template-Sets und flüssige Gesten (17.12.2026)

- Editorial- und Publisher-Vorlagen werden getrennt dargestellt; Set-Auswahl per Dropdown, nur fünf kompakte Karten sichtbar.
- Preview-Miniaturen zeigen das aktuelle Bildmotiv sowie Brandbook-Farbrollen.
- Drag/Resize/Rotate verwendet Pointer-Down-Snapshots statt kumulativer Updates aus bereits transformierten React-State-Werten. Pointer-Events werden per requestAnimationFrame gebündelt.
- Brand-Farbrollen: `primary_color`, `secondary_color`, `accent_color`, `background_color`; Kontrasttext wird aus der relativen Helligkeit abgeleitet.


## 2.7 Zentrale Template-Verwaltung in Abyss

- Template-Definitionen sind zentral in `/abyss/templates` verwaltet und strikt von den Workspace-Brandbooks getrennt.
- Editorial und Publisher bleiben unabhängige Template-Sets.
- Template-Layer speichern semantische Farb- und Schriftrollen statt konkreter Brand-Hexwerte/Fontnamen. Rollen: `primary`, `secondary`, `accent`, `background`, `ink`; Schriften: `heading`, `body`.
- Zur Laufzeit werden Rollen aus dem Brand Kit des Ziel-Workspaces aufgelöst. Dadurch synchronisieren spätere Brandbook-Änderungen ohne manuelle Template-Neuanlage.
- Zuweisungen können global, nach Plattformrolle, Social-Account-Typ, Workspace/Kunde oder einzelnem Social Account erfolgen. Spezifische Zuweisungen müssen bei der späteren Auflösung Vorrang vor allgemeineren Zuweisungen haben.
- Duplikate übernehmen Ebenen und Zuweisungen als Ausgangspunkt, starten jedoch immer als Entwurf; das Original bleibt unverändert.


## 2.8 Bestehende Content-Studio-Vorlagen sind zentraler Ausgangsbestand

- Die zehn bereits im Content Studio definierten Vorlagen sind der kanonische Startbestand für Abyss: fünf Editorial- und fünf Publisher-Vorlagen.
- Änderungen an zentral verwalteten Vorlagen sollen künftig in Content Studio genutzt werden; keine parallelen, unabhängigen Kopien der Layoutdefinitionen pflegen.
- Bestehende Ebenen und semantische Rollen sind bei der Übernahme zu erhalten; Publisher-Logo-Platzhalter referenzieren das Brand-Logo des jeweiligen Workspaces.


## Abyss Template Studio – Editor-Verhalten

- Admin-Template-Editor liegt ausschließlich in Abyss. Vorlagenfamilien Editorial und Publisher bleiben getrennt.
- Canvas-Dokumente bewahren Format und Pixelabmessungen; die Preview muss aus den gespeicherten Dokumentmaßen rendern, nicht aus einem pauschalen Formatdefault.
- Direkte Canvas-Bedienung: Move, Resize und Rotate mit Pointer-Down-Snapshot; Ebenenreihenfolge ist echte Z-Order und wird in einer Drag-and-drop-Liste geändert.
- Flächen unterstützen Brand-Farbrollen, Verlauf, Deckkraft, Form/Rundung und per-edge Alpha-Fade. Effektparameter gehören in das versionierte Dokument-JSON, damit Speichern/Laden stabil bleibt.
- Preview und späterer Export sollen denselben Renderer bzw. dieselbe Dokumentinterpretation verwenden; vereinfachte Preview-Implementierungen sind Übergangslösungen und dürfen nicht als vollständige Renderer-Parität ausgegeben werden.


## Template-Datenmodell: gemeinsame KI-Feldbindungen und Brand-Preview

- Template-Text-Layer müssen eine stabile semantische Feld-ID (fieldKey) aus einem zentralen Feldkatalog verwenden. Sichtbare Namen/Beispieltexte dürfen redaktionell angepasst werden, sind aber nicht die KI-Schnittstelle.
- Aktueller gemeinsamer Katalog: hook, subline, caption, cta, hashtags. Neue Felder werden zentral ergänzt und dann in Wizard, Content Studio und Template Editor verwendet.
- Geometrie wird formatunabhängig in relativen Canvas-Koordinaten gespeichert; Formatwechsel kann daraus die Zielformat-Abmessungen ableiten. Format und Content-Feldbindung bleiben getrennte Verantwortlichkeiten.
- Templates bleiben markenneutral: Farb- und Schriftrollen referenzieren das aktuell ausgewählte Brand Kit zur Laufzeit. Kein Duplizieren von Template-Einzelversionen pro Kunde.
- Abyss-Preview kann einen temporären Foto-Test und eine dynamische Brand-Auswahl nutzen; diese Preview-Daten gehören nicht automatisch in die produktiven Kundendaten.
- Zielarchitektur: veröffentlichte und zugewiesene DB-Templates werden vom Wizard/Studio geladen und anhand derselben Feld-IDs mit KI-Ausgaben befüllt. Der aktuelle Stand hat die Feld-ID-Grundlage geschaffen; dynamische DB-Template-Auswahl im Wizard ist noch offen.


---

## Amendment 20.12.2026 – Standardisierte Länder-, Sprach- und Locale-Codes

- Länder-/Regionsauswahl verwendet ISO 3166-1 alpha-2 (z. B. `DE`, `US`, `FR`).
- Sprachkennungen verwenden ISO 639-1 alpha-2 (z. B. `de`, `en`, `fr`). Das ist bewusst die zweistellige MVP-Basis; eine spätere Erweiterung auf ISO 639-2/3 muss als eigener Kompatibilitätsschritt erfolgen.
- Das kombinierte Locale folgt BCP 47 (z. B. `de-DE`, `en-US`, `fr-FR`). Sprache und Region bleiben getrennte Felder; die Region ist optional.
- Die Länderwahl darf eine naheliegende Sprache vorschlagen (z. B. `DE` → `de`), aber nicht erzwingen. Mehrsprachige Länder müssen eine freie Sprachwahl erlauben.
- Länder- und Sprachnamen werden anhand ihrer standardisierten Codes mit `Intl.DisplayNames` in der aktiven UI-Sprache angezeigt. Sie sind keine frei editierbaren Stammdaten und werden nicht als Locale-Schlüssel gespeichert.
- Persistiert werden Sprachcode, optionaler Regionscode und das kanonische BCP-47-Locale. Legacy-Felder für Klartextnamen bleiben bis zu einer separaten Bereinigung nullable und werden nicht mehr beschrieben.
- Suchfelder müssen sowohl den Code als auch den lokalisierten Namen finden können. Beispiel: Eingabe `DE` zeigt Deutschland; die Sprache wird zunächst auf Deutsch gesetzt und bleibt änderbar.
- Keine zusätzliche Länder-/Sprachbibliothek nur für Anzeigenamen einführen; `Intl.DisplayNames` und die standardisierten Code-Sets sind der bevorzugte Weg.
