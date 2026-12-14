# re4ct --- Development Manifest

## Canvas Effects / Effekte-Menü
- Effekte nicht-destruktiv halten: Originaldateien bleiben unverändert; Anpassungen und Layer im `canvas_document` persistieren.
- Per-Bild-Adjustments: Helligkeit, Kontrast, Sättigung, Wärme, Vignette und benannte Presets. Preview und Export müssen dieselben Einstellungen verwenden.
- Overlay-Layer: `text`, `sticker`, `cta`, `pixelate`; gemeinsame Felder für ID, Position, Größe, Rotation, zIndex, Sichtbarkeit; inhaltsspezifische Eigenschaften editierbar.
- Mobile-first: Effekte über das vorhandene Stift-Menü öffnen; zusammenhängendes Panel mit Presets, Reglern, Ebenenliste, Sichtbarkeit, Löschen sowie Undo/Redo. Keine „BALD“-Platzhalter.
- `canvas_document` Version 3; maximal 10 Bild-Elemente und 40 Overlay-Layer serverseitig begrenzen.


## Canvas Effects / Effekte-Menü
- Effekte nicht-destruktiv halten: Originaldateien bleiben unverändert; Anpassungen und Layer im `canvas_document` persistieren.
- Per-Bild-Adjustments: Helligkeit, Kontrast, Sättigung, Wärme, Vignette und benannte Presets. Preview und Export müssen dieselben Einstellungen verwenden.
- Overlay-Layer: `text`, `sticker`, `cta`, `pixelate`; gemeinsame Felder für ID, Position, Größe, Rotation, zIndex, Sichtbarkeit; inhaltsspezifische Eigenschaften editierbar.
- Das bestehende Stift-Menü darf keine „BALD“-Platzhalter enthalten, wenn die Funktion angeboten wird. Controls mobile-first als zusammenhängendes Panel.
- `canvas_document` Version 3; maximal 10 Bild-Elemente und 40 Overlay-Layer serverseitig begrenzen.


## Workspace-Hintergrund und Monatsziffer
- Brand-Wellen liegen auf einer viewport-festen Hintergrundebene des Workspace-Layouts, nicht in der Home- oder Aktionskarte. Sie müssen beim vertikalen Scrollen sichtbar bleiben.
- Monatsziffer sitzt im Kalender-Header zwischen Titel und Kalender-Icon und wird nach unten weich ausgeblendet, bevor sie Tageskacheln visuell dominiert.
- Hintergrundformen sind fließende Wellen, keine kreisförmigen Blobs. Bei Änderungen auf iOS-Scrollverhalten achten.


## Workspace-Branding und Kalendernavigation – Korrekturregeln
- Hintergrundgestaltung ist ein durchgehendes Workspace-Motiv über den gesamten Viewport/Workspace, nicht auf einzelne Karten begrenzt. Organische SVG-Pfade/Wellen statt einfacher Kreise oder abgeschnittener Blob-Kreise.
- Monatszahl im Redaktionsplan ist ein zentrales typografisches Element: sehr groß, dezent, klar lesbar auf dunklem Hintergrund. Monatskürzel kursiv daneben; Kalender-Icon rechts. Keine kleine oder abgeschnittene Ziffer.
- Kalenderkarte selbst bleibt dunkel. Gelbe/pinke Wellen dürfen die dunkle Fläche nicht so überdecken, dass die Monatsziffer an Kontrast verliert.
- Touch-Wochenwechsel soll sich wie Google Kalender anfühlen: benachbarte Wochen sind als angrenzende Slides vorhanden und bewegen sich während des Swipes sichtbar horizontal. Erst nach abgeschlossener Transition wird die zentrale Woche aktualisiert. Kein Sprung erst nach Pointer-up.
- Pfeile und Touch müssen dieselbe Slide-Transition nutzen; Pointer capture / Cancel behandeln.


## Home / Redaktionsplan – visuelle und Interaktionsregeln
- Der Home-Redaktionsplan nutzt eine dunkle, kontrastreiche Hero-Fläche, eine große zurückhaltende Monatsziffer und ein separates, kursives Monatskürzel. Die Ziffer ist ein typografisches Gestaltungselement, keine normale Datumszahl.
- Sieben Tageskacheln mit klarer Active-/Today-Hierarchie und farbcodierten Statuspunkten.
- Wochenwechsel muss auf Touch horizontal wischbar sein; Pfeile sind ergänzende Alternative. Monatsziffer und Monatslabel müssen bei jedem Wochenwechsel synchron folgen. ISO-Woche wird dem Monat des Donnerstags zugeordnet, um Wochen über Monatsgrenzen konsistent zu behandeln.
- Organische gelbe/pinke Hintergrundformen dürfen als responsive CSS-Verläufe umgesetzt werden; feste Rasterbilder sind nicht erforderlich, wenn CSS das Motiv scharf und skalierbar abbildet.
- Die Home-Aktionskarte führt den Pink-Gelb-Kontrast und die verbundenen Plattformkacheln fort.


## UI-Regel: Horizontale Medienleisten
- Horizontale Thumbnail-/Carousel-Listen müssen innerhalb der verfügbaren Containerbreite bleiben und dürfen niemals die Breite ihrer Seite, Grid- oder Flex-Eltern bestimmen.
- In verschachtelten Grid-/Flex-Layouts `min-w-0` für schrumpfbare Kinder setzen; Scroll-Viewport mit `w-full min-w-0 max-w-full overflow-x-auto` begrenzen.
- Nur der Medien-Viewport scrollt horizontal; zusätzliche Elemente bleiben außerhalb des sichtbaren Ausschnitts und werden per Wischgeste erreicht.
- Nach Layoutänderungen mit mehreren Medien prüfen, dass kein horizontaler Overflow der gesamten Seite entsteht.


**Version:** 2.2 · **Stand:** 14.12.2026\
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
-   Ein einheitliches Content-Piece mit Text und optionalen Medien (Bild/Video); mehrere Bilder bilden eine Carousel-Präsentation, keinen eigenen Post-Typ.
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

# 24. Social Accounts und Meta-Integration (Ergänzung 14.12.2026)

Die Social-Account-Verwaltung ist ein kompakter Dialog direkt im Workspace.
Es gibt keine eigenständige Social-Accounts-Seite im Nutzerfluss; die alte URL
leitet nur noch auf den Workspace mit geöffnetem Dialog um. Social
Accounts bleiben nachrangig zum Content-Piece als zentralem Produktobjekt:
Sie sind auswählbare Veröffentlichungsziele und keine eigenständige
Content-Verwaltung.

## Meta-P0: unterstützte Kontotypen

- Facebook Pages, die der angemeldete Meta-Nutzer verwalten darf.
- Instagram Professional Accounts (Business oder Creator), sofern sie
  mit einer abrufbaren Facebook Page verknüpft sind.
- Private Instagram-Konten werden über den hier verwendeten
  Instagram-API-mit-Facebook-Login-Weg nicht unterstützt.
- Ein OAuth-Erfolg ist kein Beleg für Publishing-Freigabe im Live-Betrieb.
  App-Modus, Rollen, App Review und Advanced Access sind getrennt zu
  prüfen.

## Verbindlicher Verbindungsablauf

1. Angemeldeten Nutzer und Workspace-Mitgliedschaft serverseitig prüfen.
2. OAuth-State mit kryptografisch zufälligem Wert erzeugen und in einem
   kurzlebigen HttpOnly-/SameSite-Cookie speichern.
3. Meta OAuth mit minimal erforderlichen, produktbezogenen Scopes starten.
4. Callback-State prüfen und Authorization Code serverseitig tauschen.
5. Kurzlebiges User-Token – soweit unterstützt – serverseitig gegen ein
   Long-Lived User-Token tauschen.
6. Verwaltbare Facebook Pages samt verknüpftem Instagram Professional
   Account abrufen.
7. Konten dem aktuellen Workspace zuordnen und verschlüsselte
   Zugriffstokens ausschließlich serverseitig speichern.
8. Nutzer kann Konten aktivieren, pausieren oder trennen.
9. Reconnect, Ablauf, Widerruf, Berechtigungsänderungen und
   Fehlerzustände müssen sichtbar und nachvollziehbar sein.

## Security- und Tenant-Regeln

- OAuth-Client-Secret und Supabase-Secret-Key ausschließlich serverseitig.
- OAuth-State muss gegen CSRF geprüft werden.
- Access Tokens niemals in Browser-Storage, Client Props, URLs,
  Logs oder Fehlermeldungen ausgeben.
- Token-Ciphertext mit AES-256-GCM und
  `SOCIAL_TOKEN_ENCRYPTION_KEY` verschlüsseln.
- Token-Tabelle ist für `anon` und `authenticated` nicht lesbar oder
  beschreibbar; privilegierte Serverzugriffe erfolgen nur nach
  serverseitiger Authentifizierung und Workspace-/Rollenprüfung.
- Social-Account-Metadaten sind mandantenbezogen und durch RLS auf
  Workspace-Mitglieder begrenzt.
- Ein Nutzer darf keine fremden Workspace-Konten lesen, ändern oder
  trennen.
- Trennen löscht die gespeicherten Credentials kaskadierend. Eine
  zusätzliche Meta-seitige Berechtigungswiderrufsfunktion ist separat
  zu implementieren und darf nicht vorgetäuscht werden.
- Token-Rotation und Verschlüsselungsschlüssel-Rotation benötigen
  einen dokumentierten, verlustfreien Ablauf.

## Aktueller Implementierungsstand (historische Momentaufnahme; aktueller Status siehe Roadmap-Update am Dokumentende)

Stand 14.12.2026, Social-Dialog-Update Commit `f4587e22f3481bd3e2cb522b1ccc652bdf30d98d`:

- Meta OAuth Connect-/Callback-Routen implementiert.
- Facebook Pages und verknüpfte Instagram Professional Accounts werden
  über Graph API Version v27.0 entdeckt.
- Scopes: `pages_show_list`, `pages_read_engagement`,
  `pages_manage_posts`, `instagram_basic`,
  `instagram_content_publish`.
- Account-Metadaten werden in `social_accounts` gespeichert.
- Credentials liegen getrennt in `social_account_tokens`, verschlüsselt
  mit AES-256-GCM.
- Account-Liste mit Aktivieren/Pausieren/Trennen implementiert.
- Navigation öffnet den kompakten Social-Accounts-Dialog im Workspace.
- Vercel Production Environment Variable `META_REDIRECT_URI` zeigt
  aktuell auf
  `https://re4ct.vercel.app/api/social/meta/callback`.
- Migration `add_social_accounts` wurde auf Supabase Production
  angewendet; tatsächliche DB-Migrationsversion:
  `20261214100234`.
- Vercel Production Build für Commit `f4587e2` ist READY.
- Ein echter Meta-OAuth-Durchlauf mit einem verwalteten Facebook-/Instagram-
  Konto ist noch nicht bestätigt.

## Offene Voraussetzungen und Grenzen

- In der Meta Developer Console muss die exakte Redirect-URI
  `https://re4ct-grospitz-wreck-its-projects.vercel.app/api/social/meta/callback`
  als gültige OAuth Redirect URI eingetragen sein.
- Meta Login/Facebook Login Produkt, erlaubte OAuth-Domains,
  App-Modus, Business Verification, App Review und Advanced Access
  müssen passend konfiguriert sein.
- `META_APP_ID`, `META_APP_SECRET` und
  `SOCIAL_TOKEN_ENCRYPTION_KEY` müssen in Vercel Production vorhanden
  sein. Keine Secret-Werte dokumentieren.
- Aktuell werden alle über die API zurückgegebenen Pages automatisch
  übernommen; die explizite Auswahl erfolgt anschließend über
  Aktivieren/Pausieren. Eine mehrstufige Auswahl vor dem Speichern ist
  noch nicht implementiert.
- Pagination für große Page-Listen, Token-Reconnect/Refresh,
  Meta-seitiger Widerruf und automatisierte OAuth-/RLS-Integrationstests
  sind Folgearbeiten.
- Publishing ist nicht Bestandteil dieser Integration. Ein verbundenes
  Konto bedeutet noch nicht, dass re4ct bereits Beiträge veröffentlichen
  kann.

## Dauerhafte UI- und Architekturregel

Die bestehende Repository-Implementierung verwendet
`@phosphor-icons/react`. Diese vorhandene Icon-Bibliothek hat Vorrang
vor dem ursprünglichen Lucide-Vorschlag, bis eine bewusste,
projektweite Migration beschlossen wird. Keine zweite Icon-Bibliothek
für einzelne Features einführen.

# 25. ADR-017 – Social Connector als serverseitiges Meta-Modul

**Status:** Implementiert als erster Meta-Vertical-Slice, Publishing
noch offen.

- OAuth- und Graph-API-Logik verbleiben in serverseitigen Route Handlers.
- UI enthält keine Graph-API-Aufrufe und erhält keine Tokens.
- Supabase bleibt Source of Truth für Account-Metadaten.
- Token-Ciphertext liegt getrennt von Account-Metadaten in einer
  nicht exponierten Tabelle.
- Meta ist der erste Provider; weitere Provider erhalten eigene Adapter
  statt Plattformlogik in generische UI-Komponenten zu kopieren.
- Die Implementierung verwendet vorerst den vorhandenen Supabase
  Secret Key ausschließlich in einem server-only Admin-Client, nachdem
  der aktuelle Nutzer und seine Workspace-Rolle über den normalen
  Supabase-Session-Client geprüft wurden.
- Vor Publishing ist die Meta-Permission-Matrix anhand der konkret
  beantragten App-Produkte und Review-Freigaben erneut zu verifizieren.


# 26. Brand asset usage (14.12.2026)

The approved supplied logo assets are now part of the repository:

- `apps/web/public/brand/react-logo.webp` – standard full logo / wordmark.
- `apps/web/public/brand/react-logo-icon.webp` – compact symbol for tabs, app icons and square brand moments.
- PNG and text-only variants remain available in the same source folder.

The active Vercel/Next.js project is currently rooted at the repository root, not `apps/web`. Therefore the two runtime WebP assets are also mirrored to `public/brand/` and referenced from there. If the Vercel root directory changes to `apps/web` in a future architecture change, re-evaluate this duplication and update all paths deliberately.

Usage rules:
- Wordmark for marketing/auth/workspace brand lockups and footer.
- Icon mark for favicon/browser tab/app icon and small brand motifs.
- Do not use text-only logo as the primary runtime mark unless a design explicitly calls for it.
- Keep image proportions; use `object-contain`, never crop or stretch.
- No hand-recreated logo text or replacement icon.

# 27. Social Accounts – kompakter Dialog statt eigener Seite

**UX-Entscheidung:** Social-Accounts-Verwaltung ist eine sekundäre
Workspace-Einstellung und wird ausschließlich in einem kompakten Modal
geöffnet. Keine eigenständige Seite, keine zweite Leerzustands-Aktion,
keine redundanten Connect-CTAs.

- Ein Navigationseintrag öffnet den Dialog.
- Im Dialog existiert genau ein zentraler Button zum Meta-Verbindungsablauf.
- Verbundene Facebook- und Instagram-Konten erscheinen in einer
  gemeinsamen kompakten Liste.
- Aktivieren/Pausieren und Trennen erfolgen direkt in der Liste.
- Leere Zustände erklären knapp den nächsten Schritt; sie wiederholen
  nicht den primären CTA.
- OAuth-Callback und Kontenaktionen führen zum Workspace zurück und
  öffnen den Dialog mit Erfolg-/Fehlermeldung.
- Die alte URL `/workspace/social-accounts` bleibt als Redirect auf den
  Workspace mit geöffnetem Dialog erhalten, nicht als eigene Seite.
- Dialog muss per Escape und Klick auf den Hintergrund schließbar sein,
  einen zugänglichen Dialogtitel haben und auf Mobile in den Viewport
  passen.
- Kein neues UI-Framework und keine zusätzliche Dialog-Abhängigkeit.

Diese Regel gilt analog für weitere kompakte Integrations- und
Einstellungsflächen: kontextuell öffnen, genau eine primäre Aktion,
keine doppelten Erklärungen oder redundanten Buttons.

# 28. Meta OAuth State Cookie – Host-Only Cookie & Diagnose

- OAuth state cookie heißt `__Host-re4ct_meta_oauth_state`.
- Attribute: `Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=600`.
- Das `__Host-` Präfix erzwingt Secure, Path=/ und keinen Domain-Parameter.
- Callback protokolliert bei fehlgeschlagener State-Prüfung nur Ursache,
  Host, Callback-Pfad sowie Vorhandensein/Längen der Werte; niemals
  State-Werte, Authorization Code oder Tokens.
- State bleibt kryptografisch zufällig und wird weiterhin strikt verglichen.
- Keine Abschwächung des CSRF-Schutzes, kein Entfernen des State-Abgleichs.


# 29. Meta OAuth Callback – State-Diagnose tatsächlich implementiert

- Callback löscht nach dem Lesen exakt `__Host-re4ct_meta_oauth_state`.
- Fehlende/abweichende State-Daten werden unterschieden:
  `missing_code`, `missing_returned_state`, `missing_state_cookie`,
  `state_mismatch`.
- Log enthält ausschließlich Grund, Host, Pfad, boolesche Präsenz und
  String-Längen. Niemals Cookie-/State-Wert, Authorization Code oder Token.
- CSRF-Prüfung bleibt fail-closed; keine Umgehung und kein Fallback.


# 30. TypeScript Narrowing in Meta OAuth Callback

- State validation remains fail-closed and logs a specific safe diagnostic.
- After the diagnostic guard, explicit non-null guards narrow `code`,
  `state` and cookie state for TypeScript before token exchange.
- No OAuth behavior is weakened; invalid or missing values still abort.


# 31. Meta OAuth State Cookie – Cookie direkt auf Redirect-Response setzen

- Connect-Route erstellt zuerst die Meta-Redirect-Response und setzt
  danach `__Host-re4ct_meta_oauth_state` explizit mit
  `response.cookies.set(...)` auf genau dieser Response.
- Nicht mehr `cookies().set()` vor dem Erzeugen einer separaten
  `NextResponse.redirect()` verwenden.
- Zweck: Sicherstellen, dass der Browser tatsächlich einen
  `Set-Cookie`-Header zusammen mit der 302-Weiterleitung erhält.
- Attribute bleiben `Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=600`.
- Callback-State-Vergleich bleibt unverändert und fail-closed.


# 32. Meta OAuth State Store – serverseitig in Supabase

- Der Browser-State-Cookie wurde vollständig aus dem Meta OAuth-Flow entfernt.
- Connect erzeugt weiterhin einen kryptografisch zufälligen 256-Bit-State.
- Gespeichert wird ausschließlich SHA-256(state), nie der Klartext-State.
- State-Datensatz bindet den OAuth-Vorgang an `user_id` und `workspace_id`.
- Ablaufzeit: 10 Minuten.
- Callback verbraucht den Datensatz atomar per UPDATE mit Bedingungen
  `consumed_at IS NULL` und `expires_at > now()`.
- Nur ein Callback kann einen Datensatz erfolgreich verbrauchen; Replay,
  Ablauf und fehlende Datensätze werden abgewiesen.
- Tabelle `public.social_oauth_states`: RLS aktiviert, keine Rechte für
  PUBLIC/anon/authenticated; nur serverseitige `service_role`-Zugriffe.
- Die Supabase Secret API Key bleibt ausschließlich serverseitig in
  `SUPABASE_SECRET_KEY`; niemals in Browser-Code.
- Nach erfolgreichem State-Verbrauch wird die aktuelle Supabase-Session
  geprüft und muss derselben User-ID wie der gespeicherte Vorgang gehören.
- Membership wird für genau den gebundenen Workspace erneut geprüft.
- Keine Cookie-Abhängigkeit, kein CSRF-Bypass, kein OAuth-State-Logging.


# 33. OAuth server-side State Store – verified deployment

- Supabase Production migration `20261214111715_create_social_oauth_states`
  is applied.
- Verification query confirms RLS enabled, service_role has access,
  authenticated and anon have no table privileges.
- Production deployment for implementation commit `7a11953` is READY.
- Next.js production build: compilation successful, TypeScript successful,
  static generation 15/15 successful.
- OAuth end-to-end roundtrip still requires a real user-initiated test.


# 34. Meta OAuth – Diagnose der gewährten Permissions und Page Discovery

- Callback prüft nach Token-Austausch /me/permissions, /me?fields=id und danach /me/accounts.
- Protokolliert werden Permission-Namen/Status, fehlende notwendige Page-Permissions, Meta-Fehlercode/-Subcode/-Typ/-Nachricht, Seitenanzahl und Page-IDs.
- Niemals Authorization Code, State oder Access Tokens protokollieren.
- Page Discovery benötigt insbesondere pages_show_list und pages_read_engagement.
- Diagnose-Commit: 1748a30dcaa9c536ef95d74b4086807cde89ce6f.
- Reale OAuth-Prüfung erst nach erfolgreichem Production Build.


# 35. Meta OAuth – Business Management Permission

- Meta-Konsole zeigte business_management als „Bereit zum Testen“.
- OAuth-Anfrage fordert business_management zusätzlich zu den bisherigen Page-/Instagram-Permissions an.
- Callback-Diagnose zeigt explizit, ob business_management vom Token gewährt wurde.
- Commit b889acc47371ddc91aec35c6c8cab58ff019f133.
- Vor dem nächsten OAuth-Test Production READY abwarten.


# 36. Roadmap- und Status-Update (14.12.2026)

Dieses Update konkretisiert die Reihenfolge der nächsten Entwicklungszyklen.
Es ändert nicht die Produktvision oder den MVP-Umfang aus Abschnitt 7.

## Erreicht / praktisch verifiziert

- Authentifizierung, E-Mail-Bestätigung und Workspace-Onboarding wurden praktisch durchlaufen.
- Workspace und Rollenmodell sind vorhanden; Brand Kit / Brand Voice sind implementiert.
- Meta OAuth ist in Production erfolgreich getestet.
- Facebook Page `meineschranke` (ID `1445290815339554`) und Instagram Professional `@meineschranke` (ID `17841438687718841`) wurden gespeichert und erscheinen im Social-Accounts-Dialog.
- Token-Ciphertext-Datensätze existieren für beide Konten; Tokenwerte bleiben server-only.
- Der OAuth-Flow verwendet serverseitigen, einmaligen Supabase-State statt Browser-Cookie.
- Im getesteten Meta-Business-Setup war `business_management` zusätzlich zu den Page-/Instagram-Permissions erforderlich, damit `/me/accounts` die verwaltete Page zurückgab.

## Noch nicht erreicht

- Content Studio End-to-End
- Medien-Upload und Medienbibliothek
- Plattformvarianten an einem Content-Piece
- Account-Auswahl pro Beitrag
- Planner / Freigaben / Scheduling
- Asynchrones Publishing und echter Test-Post
- Basis-Analytics / Insights
- Reconnect, Token-Ablauf-/Widerrufsbehandlung und Pagination für Meta
- LinkedIn/TikTok
- Vercel Custom Domain `re4ct.app`

## Verbindliche nächste Reihenfolge

### R0 – Meta-Connector abrunden (klein, vor Content Studio)
- Scope-Metadaten beim Speichern mit tatsächlich gewährten Permissions synchronisieren; aktuell fehlt `business_management` in der gespeicherten `scopes`-Liste, obwohl der OAuth-Callback es als gewährt protokolliert.
- Reconnect und Status bei Ablauf/Widerruf planen; keine Tokenwerte in UI/Logs.
- Page-Pagination und verständliche Fehlerzustände ergänzen.
- Meta App Review/Advanced Access und tatsächliche Publishing-Freigaben vor öffentlichem Publishing verifizieren.

### R1 – Content Studio Vertical Slice (nächster großer Produktmeilenstein)
- Content-Piece als zentrales Objekt: anlegen, speichern, erneut öffnen.
- Zuerst Textpost, danach Einzelbild und Carousel.
- Caption-Editor mit Tiptap; Hook, Haupttext, CTA und Hashtags editierbar.
- KI-Erstellung und Bearbeitung als Vorschläge mit expliziter Übernahme.
- Medien-Upload/Bibliothek über Object Storage, keine Binärdaten in PostgreSQL.
- Live-Preview, Autosave, Versionierung, Undo/Redo.
- Facebook-/Instagram-Varianten und Auswahl der verbundenen Zielkonten.

### R2 – Planner und Meta Publishing
- Kalender- und Listenansicht, Zeitzonen und Statusmodell.
- Freigabeprozess vor Veröffentlichung.
- Meta-Publishing-Adapter mit Capability-/Formatprüfung.
- Async Jobs, Idempotency, Retries, Rate Limits und nachvollziehbare Job-Status.
- Erst kontrollierter Test-Post, danach Freigabe für reguläre Nutzung.

### R3 – Basis-Analytics
- Native Meta Insights abrufen, soweit API und Kontotyp es erlauben.
- Metrikdefinitionen mit Plattform, Key, Einheit und Erfassungszeitpunkt.
- Performance direkt am Content-Piece.
- Keine unklaren oder scheinbar vergleichbaren plattformübergreifenden KPIs.

### R4 – Ausbau nach MVP
- LinkedIn/TikTok nach API-/Review-Prüfung.
- Video-Upload, Trim, Cover und Untertitel.
- Erweiterte Insights, Content-Vergleiche, Agentur-Workspaces.
- Danach KI-Redaktionsplanung, Performance-Empfehlungen, Creative-Experimente, Paid Social, White Label/API.

## Roadmap-Regeln

- Der nächste Schritt ist immer ein kleiner, abgeschlossener Vertical Slice, kein paralleler Bau aller Module.
- Social Accounts sind nun ein verifizierter Connector-Baustein, nicht das zentrale Produktobjekt.
- Content-Piece und Content Studio haben ab jetzt Vorrang vor weiteren Connector-Integrationen.
- Publishing darf erst als fertig bezeichnet werden, wenn ein echter Post kontrolliert veröffentlicht und sein Ergebnis verifiziert wurde.
- App-Review-/Advanced-Access-Status ist separat von erfolgreichem OAuth zu dokumentieren.
- Fortschritt wird nur als „erreicht“ markiert, wenn er durch Code, Deployment, DB oder einen realen Nutzerablauf nachgewiesen ist.

## ADR-018 – Meta Business Management Scope im getesteten Page-Discovery-Flow

**Status:** In Production praktisch bestätigt (14.12.2026).

- Ausgangslage: User-Token hatte `pages_show_list` und `pages_read_engagement`, aber `/me/accounts` lieferte 0 Seiten.
- Nach Anforderung von `business_management` wurde diese Permission tatsächlich gewährt und `/me/accounts` lieferte Page-ID `1445290815339554`.
- Dies ist für das konkret getestete Business-Portfolio belegt; nicht pauschal für alle Meta-Konten verallgemeinern.
- Meta-OAuth-Connect-/Callback-Routen bleiben serverseitig.


# 37. Content Studio – Inline-first UX und Textpost-Vertical-Slice (14.12.2026)

## Verbindliche UX-Leitlinie: Smartphone-Kamera als Bedienmodell

Das Studio soll sich in seiner Bedienlogik an einer hochwertigen Smartphone-Kamera orientieren:
- Hauptmodus und wichtigste Aktionen sofort sichtbar.
- Direkt im Motiv bzw. Content arbeiten; Vorschau reagiert unmittelbar auf Eingaben.
- Häufige Entscheidungen inline treffen: Marke, Zielkonten, Vorschaukanal, Text.
- Erweiterte Einstellungen in klar benannten, aufklappbaren Bereichen.
- Keine dauerhaften Werkzeug-Sidebars mit vollständiger Optionsflut.
- Mobile zuerst: einspaltiger Ablauf, gut erreichbare Save-Aktion, Desktop nutzt zusätzliche Preview-Fläche.
- Icons aus der vorhandenen Phosphor-Bibliothek; keine neue Icon-Library.
- Nicht implementierte Modi sichtbar als „bald“ markieren, nicht als funktionierende Buttons ausgeben.
- KI-Aktionen nur dann als aktive Controls zeigen, wenn sie serverseitig wirklich implementiert sind.
- Native HTML-Disclosure-Elemente dürfen für progressive Details genutzt werden, müssen optisch zum Designsystem passen und per Tastatur bedienbar bleiben.

## Erreichter erster Slice

- Route `/[locale]/workspace/studio`.
- Content-Piece-CRUD für Textposts.
- Inline-Felder: interner Titel, Caption, Hook, CTA, Hashtags.
- Live Preview im 4:5-Feed-Look, umschaltbar Instagram/Facebook.
- Auswahl verbundener, aktivierter Social Accounts.
- Brand-Auswahl mit Brand-Farbkontext.
- Letzte Entwürfe wieder öffnen.
- RLS-gesicherte Tabellen `content_pieces` und `content_piece_targets`.
- Status beginnt als `draft`; kein Publishing- oder Scheduling-Claim.

## Nächste Schritte der Roadmap

### R1a – Textpost-Vertical-Slice (implementiert, noch User-Abnahmetest offen)
- Textpost anlegen und speichern.
- Zielkonten auswählen.
- Vorschau inline aktualisieren.
- gespeicherte Entwürfe erneut öffnen.
- Nach Deployment: User testet Speichern und Wiederöffnen.

### R1b – Visual Composer
- Einzelbild-Upload in Supabase Storage / Object Storage mit tenant-sicherem Pfad und Policies.
- Bild zuschneiden, skalieren, positionieren und ersetzen.
- Carousel-Slides hinzufügen, sortieren und löschen.
- Brand-Assets / Medienbibliothek.
- Preview für Bild- und Carousel-Formate.
- Export und Preview sollen dieselbe Dokumentstruktur verwenden.

### R1c – Rich Content + AI
- Caption-Editor mit Rich-Text-Unterstützung.
- KI-Textaktionen (Hook, umformulieren, kürzen, CTA, Tonalität, Lokalisierung).
- KI-Ergebnisse zunächst als Vorschlag; Übernahme nur nach expliziter Bestätigung.
- Kein Chatbot als separate Hauptoberfläche; KI arbeitet kontextbezogen inline.

### R2 – Planner und Meta Publishing
- Statusmodell, Freigabe und Scheduling mit Zeitzonen.
- Meta Publishing-Adapter und Capability-/Formatprüfung.
- Async Jobs, Idempotency, Retries, Rate Limits und Jobstatus.
- Kontrollierter echter Testpost vor Produktfreigabe.

### R3 – Basis-Analytics
- Native Meta Insights, Metrikdefinitionen und Content-Performance.
- Plattform, Key, Einheit und Erfassungszeitpunkt je Kennzahl.

### R4 – Ausbau
- LinkedIn/TikTok nach API-/Review-Prüfung.
- Video-Upload, Trim, Cover, Untertitel.
- Agentur-Workspaces, erweiterte Insights und Freigaben.
- KI-Redaktionsplanung, Performance-Empfehlungen und Creative-Experimente.

## ADR-019 – Content Piece als persistentes Zentrum

**Status:** Implementiert als erster Textpost-Slice.

- `content_pieces` ist die zentrale Entität mit Workspace, optionaler Brand, Titel, Hook, Caption, CTA, Hashtags und Lifecycle-Status.
- `content_piece_targets` verknüpft ein Content Piece mit Social Accounts.
- Workspace-Mandantentrennung wird durch RLS durchgesetzt.
- Schreibrechte nur Owner/Admin/Editor.
- Content-Piece und Zielkonten sind getrennt modelliert, damit später mehrere Accounts pro Plattform unterstützt werden können.

## Offene Verifikation

- Echten Textpost als angemeldeter Nutzer anlegen.
- Zielkonten Facebook und Instagram auswählen und persistieren.
- Seite neu laden, Entwurf erneut öffnen und Daten vergleichen.
- Viewer-Rolle kann nicht speichern.
- Kein Cross-Workspace-Brand oder Social Account lässt sich zuordnen.
- Lint/E2E-Test ergänzen, sobald der erste User-Flow abgenommen ist.


# 38. Studio UI – kompakte Caption und Modal-Architektur (14.12.2026)

## Nutzerfeedback umgesetzt
- Caption-Textfeld visuell deutlich verkleinern (4 Zeilen, ca. 104 px).
- Caption statt „Dein Beitragstext“.
- Zusatzfelder unter „Caption-Optionen“ (Hook, CTA, Hashtags).
- Vorschau bleibt permanent sichtbar und live aktualisiert.

## Editor-Navigation / Transformation
- Kein eigener Subpage für den visuellen Editor.
- Desktop: Modal über dem Studio.
- Mobile: nahezu Fullscreen Bottom-Sheet mit internem Scrollen.
- Transformationen (X/Y, Scale/Größe, Rotation) gelten nur für echte Visual-Canvas-Elemente, nicht für Caption-Text.
- Element-Tools erscheinen kontextbezogen nach Auswahl eines Canvas-Elements.
- Bildpost-Composer ist der erste Implementierungsschritt; Carousel nutzt später dieselbe Canvas-/Transformationslogik.
- Keine Attrappen-Controls: Transform-Popup erst dann aktivieren, wenn Bild-/Canvas-Elemente tatsächlich existieren.



# 39. Gemeinsames Workspace-Layout, Draft-Reopen und Button-Feedback (14.12.2026)

- Workspace-Rahmen zentral in `src/app/[locale]/workspace/layout.tsx`.
- Desktop: feste linke Navigation, gemeinsamer Header, verfügbare Inhaltsfläche statt seitenweise Fullscreen-Layouts.
- Desktop Content Studio: zweispaltig, Editor plus sticky Live Preview; reduzierte Seitenabstände und größere nutzbare Breite.
- Mobile: aufklappbare Hauptnavigation; Caption-Optionen und weitere Einstellungen als Disclosure-Bereiche. Nächster UX-Schritt ist, Zielkonten, Brand-Kontext und Preview ebenfalls als mobile Akkordeons auszubauen.
- Hauptlogo im Workspace-Rahmen deutlich vergrößert; Logo-Datei zentral `/brand/react-logo.webp`.
- Brand Kit und Content Studio nutzen den gemeinsamen Header und entfernen ihre eigenen konkurrierenden Header.
- Draft-Wechsel erzwingt Remount von `ContentStudio` über `key={params.id||"new"}`, damit Server-seitig geladene Werte in die controlled inputs übernommen werden.
- Globale Button-Rückmeldung über active scale, transition, focus-visible und disabled cursor in `src/app/globals.css`.
- Kein automatischer Erfolg behauptet: E2E- und Browser-Test noch offen.


# 40. Workspace UI – Nutzerabnahme und offene UX-Arbeiten (14.12.2026)

- Der gemeinsame Workspace-Shell aus Abschnitt 39 ist in Production deployed; Nutzer hat die Oberfläche visuell geprüft und positiv bewertet („ok sieht gut aus“).
- Verifiziertes Production-Deployment: `dpl_B36djwmLGtrAJ1VtnR8SECBPwrza`, READY, Alias `re4ct.vercel.app`, Code-Commit `4ff2cf576fb194bf50ca21cbc9237151c4498f46`.
- Der Code-Build kompilierte erfolgreich, TypeScript war erfolgreich, 17 statische Seiten wurden generiert.
- Die globale CSS-Rückmeldung deckt Pressed-Scale, Übergänge, sichtbaren Tastaturfokus und Disabled-Cursor ab. Sie ist kein Ersatz für asynchrone Loading-/Success-/Error-Zustände; diese sind für alle datenverändernden Aktionen noch systematisch zu ergänzen.
- Draft-Reopen-Fix über `key={params.id||"new"}` ist implementiert. Noch offen: angemeldeter Nutzertest mit mehreren gespeicherten Drafts und automatisierter Regression.
- Das zentrale Workspace-Logo ist größer und konsistent in Desktop-Sidebar sowie mobiler Kopfzeile eingesetzt. Ein vollständiger Abgleich sämtlicher Logo-Verwendungen (Marketing, Auth, Dialoge, kleine Brand-Motive) steht aus; keine projektweite Logo-Aktualisierung behaupten.

## Nächste UX-Arbeiten

1. Einheitliche asynchrone Button-Zustände (Loading, Erfolg, Fehler) an Save-, Connect-, Create- und weiteren Datenaktionen.
2. Mobile Disclosure-Gruppen für Zielkonten, Brand-Kontext und Live-Preview.
3. Logo-Inventur über alle Produktbereiche und Aktualisierung verbleibender veralteter Assets.
4. Draft-Reopen real mit Nutzerkonto testen und E2E-Regression ergänzen.
5. Danach Bildpost-Composer/Upload und Canvas-Elemente vertikal implementieren.


# 41. Save Pending-State und Visual Composer – nächster Implementierungszyklus (14.12.2026)

## Erledigt
- Save-Button im Content Studio zeigt während der Server Action einen Spinner und „Wird gespeichert …“.
- Button wird während der Übertragung deaktiviert.
- Gemeinsame Save-Komponente wird auf Desktop und Mobile verwendet.
- Code-Commit `daa4a184350e67efcd91cf4816b003a4dd61c0a3`; Production Deployment `dpl_AoMgy2jGfLNoYtJuwjfieVvcDmBL` READY.

## Noch offen im UX-Polish
- Pending-/Success-/Error-Zustände für Social Connect, Pause/Activate, Disconnect und spätere Uploads.
- Mobile Akkordeons für Zielkonten, Brand-Kontext und Preview wurden noch nicht umgesetzt.
- Systematische Logo-Inventur und Austausch verbleibender veralteter Varianten.
- Draft-Reopen mit echtem Nutzerkonto testen.

## Visual Composer – technische Leitplanken
- Supabase Storage Private Bucket, nicht öffentliche URLs für Workspace-Medien.
- Storage-RLS muss den Zugriff auf den Workspace-Pfad und die tatsächliche Workspace-Mitgliedschaft begrenzen. Nicht pauschal nur `TO authenticated` zulassen.
- User-JWT Uploads werden durch Storage-RLS geprüft. Standard Upload für kleine Assets; bei größeren Uploads oder instabilen Netzwerken resumable TUS prüfen.
- Bilddateien in Object Storage, Metadaten/Canvas-JSON in PostgreSQL; keine Bild-Binärdaten in Postgres.
- Canvas-Dokument ist gemeinsame Quelle für Editor-Rendering, Preview und Export.
- Elementmodell enthält stabile ID, Typ, Asset-Referenz, x/y, width/height, rotation, z-index und ggf. Text-/Style-Daten.
- Modal auf Desktop, nahezu Fullscreen-Sheet auf Mobile.
- Erste Iteration fokussiert auf Single Image: Upload, Auswahl, Drag, Resize, Rotation, persistieren. Carousel nutzt danach dieselbe Engine.
- Noch keine Storage-Buckets, Policies oder Bild-Composer-Komponenten angelegt.


# 42. Mobile-first Bildcomposer – technischer erster Slice (14.12.2026)

## Verbindliche Mobile-first-Prinzipien
- Mobile ist das primäre Interaktionsmodell; Desktop erweitert dasselbe Modell.
- Keine Desktop-Muster als Ausgangspunkt: keine permanenten Inspector-Seitenleisten im mobilen Composer, keine Hover-Abhängigkeiten.
- Touch-Ziele groß und daumenfreundlich, Werkzeuge kontextbezogen, Safe Areas und dynamische Viewport-Höhen berücksichtigen.
- Kernflows zuerst auf Smartphone und mit Touch testen; reale Gerätetests bleiben Pflicht vor Abnahme.

## Implementierter Slice
- Fullscreen-Komponente `src/components/workspace/image-composer.tsx`, vom Studio über Bildpost-Modus geöffnet.
- Kameraaufnahme und Galerieauswahl getrennt; JPEG/PNG/WebP/AVIF, max. 10 MB, max. 12.000 px.
- 4:5 Canvas 1080×1350, Drag per Pointer, Pinch-Zoom per Touch, +/- Zoom, Rotations-Slider, Reset und Bildwechsel.
- Private Storage Upload und Speicherung von Asset-Metadaten plus Canvas JSON; keine neue Abhängigkeit.

## Datenbank und Sicherheit
- Repo-Migration `20261214170000_add_mobile_image_composer_storage.sql`; live Supabase migration version `20261214123625`.
- Privater Bucket `content-media`, MIME allowlist, 10 MB Limit.
- Storage-RLS prüft Workspace-Mitgliedschaft, Rolle und Zuordnung zum Content Piece anhand des Pfads.
- Tabelle `content_media_assets` mit RLS; Content Pieces um `image_post` und `canvas_document` erweitert.
- SQL-Verifikation erfolgreich; keine neuen Composer-bezogenen Security-Advisor-Findings.

## Buildstatus und offene Punkte
- Finales Deployment `dpl_7WfHMNsLNuFGBsCys3Lx5ns7JE5D` READY, Code-Commit `234855de07b3e539c1a1554e005fc86595e53df8`; Compile/TypeScript erfolgreich, 17 statische Seiten.
- Reale Geräte-/Touchtests, Upload-Test und Storage-RLS-Negativtest sind offen.
- Bildpost nach erneutem Laden wiederherstellen; Canvas-Koordinaten geräteunabhängig normalisieren; Preview/Export auf gleicher Dokumentstruktur; Crop, Undo/Redo, Text-/Shape-Elemente und Carousel ergänzen.


# 43. Composer-Mount – Production-Fix

- ImageComposer wird beim Auswählen des Bildpost-Modus nun tatsächlich gemountet.
- Dialog-Semantik und zugänglicher Name ergänzt.
- Commit `98f4ef5cfaf59fc5c457d60a260d560c5aca81d7`.
- Production Deployment `dpl_EHMzF5gftF1pjgtmuMqh1g1sqogL` READY; Build/TypeScript erfolgreich, 17 statische Seiten.
- Reale Touch-, Kamera-, Galerie-, Upload-, Reopen- und RLS-Negativtests bleiben offen.


## 10. Mobile Studio und PWA (14.12.2026)

- Das Smartphone ist die primäre Arbeitsoberfläche, kein verkleinertes Desktop-Layout.
- Die Live-Vorschau steht mobil vor den Eingabebereichen und ist direkt editierbar.
- Text-, Hook- und CTA-Elemente in der Vorschau führen direkt zum jeweiligen Eingabefeld.
- Bildbearbeitung erfolgt mobil primär über Touch-Gesten (Drag, Pinch-Zoom und Rotation); dauerhaft sichtbare Schieberegler sind kein Mobile-Standard.
- Keine doppelte Darstellung desselben Mediums als Thumbnail-Leiste und große Vorschau auf kleinen Viewports.
- PWA: installierbar, eigenständiges App-Fenster, App-Icon und Offline-Fallback. Authentifizierte Inhalte und API-Antworten werden nicht im Service-Worker-Cache gespeichert.


## Planner UX-Ergänzung (Version 2.2)

- Dashboard-Home: kompakte Wochenleiste mit sichtbarer Belegung. Tag-Auswahl per Hover auf Desktop und Tap auf Touch-Geräten öffnet eine kompakte Tagesliste mit Uhrzeit, Plattform-Icons und Titel.
- Planner: eigener Kalender mit Wochen- und Monatsansicht. Wochenansicht zeigt Tage als Spalten und belegbare Stunden-Slots; Monat dient der Orientierung und Navigation. Vorhandene Beiträge erscheinen als kompakte Karten.
- Jeder freie Slot bietet einen direkten Einstieg in die Content-Erstellung mit vorausgefülltem Termin.
- Studio: Planungsfeld direkt unter der Live-Preview. Termin kann dort gesetzt oder entfernt werden.
- Datenmodell: ein Content-Piece bleibt die zentrale Einheit. `content_pieces.scheduled_at` und `status='scheduled'` werden genutzt; Plattformziele bleiben in `content_piece_targets`. Im MVP gilt ein gemeinsamer Termin für alle ausgewählten Konten. Keine zweite Kalender- oder Content-Tabelle.
- Mobile: Planner ist horizontal touch-scrollbar; Slot-Plus bleibt auf Touch-Geräten sichtbar. Desktop zeigt Plus-Aktionen beim Hover.


## Planner UX – mobile Tagesagenda und Planungsvalidierung (14.12.2026)

- Mobile Wochenansicht zeigt sieben kompakte Tages-Tabs und darunter die Beiträge des ausgewählten Tages; kein abgeschnittenes Desktop-Stundenraster.
- Wochen- und Monatsansicht bleiben verfügbar. Beiträge zeigen Termin und Zielplattformen und lassen sich zum Bearbeiten öffnen.
- Ein geplanter Beitrag benötigt mindestens ein Zielkonto sowie Caption oder Medium. Ein Termin in der Vergangenheit kann nicht gespeichert werden.
- Bestehendes Datenmodell `content_pieces.scheduled_at`, `status='scheduled'` und `content_piece_targets` bleibt unverändert.


## Mobile Workspace-Navigation und Locale-Routing (14.12.2026)

- Interne Workspace-Links und Planner-Navigation verwenden `src/i18n/navigation.ts` auf Basis von `createNavigation(routing)`; Locale-Kontext bleibt bei interner Navigation erhalten.
- Mobile Workspace-Header berücksichtigt `env(safe-area-inset-top)`, hat einen erhöhten Sticky-Layer und einen klar erkennbaren Menübutton.
- iPhone-/PWA-E2E-Test noch offen. Ein zuvor gemeldeter schwarzer Fehler beim Öffnen eines terminierten Beitrags ist ohne clientseitigen Stacktrace noch nicht als behoben verifiziert.


## Planner-Navigation und mobile Bedienung – 14.12.2026

- Planner-Karten erzwingen für den Übergang in den Editor eine vollständige Browsernavigation über die locale-aufgelöste Ziel-URL. Dies umgeht einen möglichen Fehler im clientseitigen Router-Übergang; die Ursache des gemeldeten iPhone-Ladefehlers ist noch nicht endgültig bewiesen.
- Mobile Workspace-Navigation als eigenes Client-Element mit Logo, Workspace-Kontext, Icon-Menü, Outside-Tap-Dismiss und Escape-Unterstützung.
- Bild-Add-on-Popover schließt bei Tap außerhalb und Escape.
- Vercel Production Deployment `dpl_B1W4Q4v4X2uo17nztAArcmi4WA8u` für Commit `5631b33107d06246624ac8b4fc6fc1de80c33c37` ist READY. Next.js Build und TypeScript erfolgreich, 22/22 statische Seiten generiert.
- Reale iPhone-/PWA-Abnahme des Klickpfads und der Outside-Tap-Gesten bleibt offen.


## Planner-Navigation und mobile Header – 14.12.2026 (Iteration 2)

- Erzwungene Full-Page-Navigation aus Planner-Karten entfernt. Planner-Karten verwenden next-intl-`Link`; Dashboard-Wochenübersicht und Workspace-Startseite nutzen ebenfalls locale-aware Links.
- Studio-Route hat nun eigene Lade-, Fehler- und Not-found-Zustände, um Server-/Renderfehler mit Retry und Rückweg zum Planner sichtbar zu machen.
- Mobile Header kompakter und konsistenter: Logo links, Workspace-Name dezent rechts, reduzierter Menübutton; Safe Area bleibt berücksichtigt. Menü schließt bei Tap außerhalb und Escape.
- Deployment `dpl_2gM1r7mXXFP284rCgUfxV71zxTor` für Commit `2f7bf486c7bd58c96701bb6c7b15962d35c8807e` = READY. Build/TypeScript erfolgreich.
- iPhone-E2E-Test des Öffnens geplanter Beiträge bleibt offen; Ursache des nativen iOS-Fehlerbildschirms ist noch nicht bestätigt.


## Kompakter Startseiten-Planer: Render-Crash behoben – 14.12.2026

- Homepage-Query aliasiert Social-Ziele jetzt als `targets`, passend zum erwarteten Datentyp in `DashboardWeek`.
- Defensive Absicherung: Plattform-Icons rendern auch bei fehlender Relation ohne Exception.
- Vollständiger finaler Stand (Query-Alias plus defensive Absicherung): Vercel Deployment `dpl_CcmGZtVuBqaa1LzCc6m8rpNm4gmf` für Commit `f4d57a84781489f4f4aadb0f2fbfaa8d92fa7586` = READY; Next.js Compile, TypeScript und statische Generierung 22/22 erfolgreich.
- Reale iPhone-Prüfung bleibt offen.

# 44. Planner – Meta Publishing pro Zielkonto (14.12.2026)

## Architektur und Statusmodell
- Neue Tabelle `content_piece_publications`: ein Job pro `content_piece_target_id`; eindeutiger Constraint verhindert doppelte Jobanlage.
- Status je Ziel: `pending`, `publishing`, `retry_wait`, `published`, `failed`, `needs_review`.
- Versuche, nächster Versuch, externe Post-ID, Fehler und Veröffentlichungszeit werden pro Konto gespeichert.
- RLS aktiviert; Tabelle ist für `anon` und `authenticated` vollständig gesperrt und ausschließlich serverseitig über `service_role` zugänglich.
- Beim Claim des ersten Zieljobs wird der Parent sofort auf `publishing` gesetzt. Anschließend wird der Status aus den Zieljobs abgeleitet: alle veröffentlicht → `published`; aktive oder wartende Teiljobs → `publishing`; vollständig terminal mit mindestens einem Fehler → `failed`.
- Ein abgebrochener Worker kann nicht sicher wissen, ob Meta bereits veröffentlicht hat. Solche Jobs werden nicht automatisch wiederholt, sondern auf `needs_review` gesetzt. Gleiches gilt für unklare Netzwerkabbrüche.
- Wiederholbare Fehler (z. B. Rate Limit/Serverfehler) verwenden exponentielles Backoff mit maximal fünf Versuchen. Permanente 4xx-Fehler werden nicht blind wiederholt.

## Scheduler und Schutz
- Vercel Cron: `/api/cron/publish-content`, alle fünf Minuten.
- Authentifizierung über bestehenden `CRON_SECRET`.
- Harte Aktivierungssperre: Nur `META_PUBLISHING_ENABLED=true` startet die Verarbeitung. Variable ist nicht gesetzt; Worker bleibt deaktiviert. Das verhindert, dass bestehende überfällige Posts unbeabsichtigt veröffentlicht werden.
- Bestehende überfällige Inhalte werden nicht beim Deploy verändert.
- Pro Cronlauf maximal drei Publishing-Jobs; bei mehr Last verteilt sich die Verarbeitung auf weitere Läufe.

## Meta Adapter v27.0
- Facebook Page: Bild über `/{page-id}/photos`, Text über `/{page-id}/feed`.
- Instagram Professional: Bildcontainer über `/{ig-user-id}/media`, Statusprüfung, danach `/{ig-user-id}/media_publish`.
- Instagram-Textposts ohne Bild sind im aktuellen Slice nicht unterstützt.
- Social Tokens bleiben verschlüsselt in `social_account_tokens`; Entschlüsselung ausschließlich serverseitig.
- R2- bzw. Supabase-Storage-Medien werden über kurzlebige signierte URLs an Meta übergeben.
- OAuth-Permissions werden im Callback diagnostiziert; tatsächlicher Publish-Zugriff ist noch nicht mit einem echten Post verifiziert.

## 4:5-Render für Bildposts
- Originaldatei bleibt in `content_media_assets` und dient als editierbare Quelle.
- Der Composer exportiert die sichtbare Arbeitsfläche als JPEG 1080×1350 (4:5), inklusive Position, Zoom und Rotation.
- Der Pfad und Metadaten liegen in `content_pieces.publication_media`; der Publisher nutzt diesen Render vor dem Original.
- Migration: `20261214183100_add_publication_media_render_to_content_pieces.sql`.
- Bereits bestehende Bildposts ohne Render bleiben auf dem Originalpfad. Instagram-Seitenverhältnis außerhalb 4:5 bis 1,91:1 wird abgewiesen.

## Verifikationsstand (14.12.2026)
- Migration `content_piece_publications` live angewendet; Tabelle vorhanden, RLS=true, 0 Jobs.
- `publication_media`-Spalte live hinzugefügt.
- Deployment `dpl_6EYtRrchq4GuCU3R4VsgNBERJRQX`, Commit `51a1eaf`: READY; Compile, TypeScript und 23/23 statische Seiten erfolgreich.
- 4:5-Export ist in Commit `7c87c2880dba6e610ca97edd08058dda448f9c0c` deployed; Deployment `dpl_FyKmUiotDB8KmSbdvjdYPf3kfHEk` = READY. Compile, TypeScript und 23/23 statische Seiten erfolgreich.
- Kein echter Meta-Post veröffentlicht oder verifiziert. Der Testbeitrag `Test 2` bleibt unverändert fällig; Worker-Sperre bleibt aktiv.
- Offene Abnahme: iPhone-Canvas-Export, Signed-URL-Abruf durch Meta, reale Berechtigungen, ein kontrollierter Instagram-Test, danach Facebook-Test und Fehler-/Retry-UI. Kein echter Meta-Post ist bisher veröffentlicht/verifiziert.

# 45. Planner – Veröffentlichungsstatus sichtbar (14.12.2026)

- Planner-Abfrage umfasst `scheduled`, `publishing`, `published` und `failed`; Statuswechsel entfernt Beiträge nicht aus dem Kalender.
- Wochenkarten zeigen Statuslabels „Geplant“, „Wird veröffentlicht“, „Veröffentlicht“ und „Fehler“. Monatsansicht nutzt dezente Statusfarben.
- Der Planner zeigt anhand von `META_PUBLISHING_ENABLED`, ob automatische Veröffentlichung tatsächlich freigeschaltet ist. Standard ist aus.
- Deployment `dpl_FKJFB8qJPBjhePdeNA1DxSTsWFrw`, Commit `b56c0e708c53dc58d7cbf364e0938606b0ac777c` = READY; Compile, TypeScript und 23/23 statische Seiten erfolgreich.
- Scheduler-Konfiguration ist committed; im geprüften Runtime-Log-Zeitfenster war noch kein Cron-Aufruf sichtbar. Scheduler-Laufzeit bleibt zu verifizieren.

## Ergänzung – Statusübergang und letzter Build
- Der Parent-Status wechselt unmittelbar nach dem atomaren Job-Claim auf `publishing`, nicht erst nach dem Meta-API-Aufruf. So bleibt der Beitrag im Kalender sichtbar, während die Verarbeitung läuft.
- Letztes Production-Deployment `dpl_B3CBCMuRhtcuLuEEhy2BX1ZwLZR8`, Commit `a10d6f73f14842b916359c1d357654e319b9bb73` = READY; Compile, TypeScript und 23/23 statische Seiten erfolgreich.
- Publishing-Feature-Flag bleibt aus. Kein Post wurde veröffentlicht. Der Cron-Aufruf selbst ist in den Runtime-Logs noch nicht nachgewiesen.


## Kontrollierter Publishing-Test – Allowlist-Schutz (14.12.2026)

- Worker verlangt zusätzlich zum Feature-Flag zwingend `META_PUBLISHING_TEST_POST_ID`.
- Die Abfrage fälliger Content-Pieces und die Abfrage wartender Jobs sind jeweils auf dieselbe explizite ID eingeschränkt. Dadurch können andere geplante Inhalte auch bei aktiviertem Feature-Flag nicht verarbeitet werden.
- Commit: `16fafe454bebeae21c4bd0c68a2912e4efff2e4e`; Production Deployment: `dpl_4o6Ct7QSo2hvtffrGnDirM1P6Eye` = READY. Compile/TypeScript erfolgreich, Publishing-Cron-Route im Build enthalten.
- Allowlisted Testpost: `a8063ff6-5add-4ac4-99db-c4dd9d37229a` („Neuer Beitrag“), ausschließlich Instagram `@meineschranke`.
- Der ältere Beitrag „Test 2“ ist nicht Teil der Allowlist und bleibt unverändert.
- Production-Env-Variablen `META_PUBLISHING_ENABLED=true` und `META_PUBLISHING_TEST_POST_ID` wurden angelegt; ein Folge-Deployment ist erforderlich, damit sie Runtime-seitig greifen.
- Veröffentlichung noch nicht bestätigt; Cron-Lauf und Meta-Antwort stehen aus. Nach erfolgreichem Einzeltest Flags wieder deaktivieren und erst nach separater Freigabe den allgemeinen Betrieb einrichten.


### Test pausiert – Bildformat/Export noch nicht bereit
- Der freigegebene Testbeitrag `Neuer Beitrag` hat aktuell `publication_media=NULL`; gespeichertes Original ist 1284×2778 (9:16). Instagram Feed erfordert mindestens 4:5.
- Publishing wurde vorsorglich wieder deaktiviert (`META_PUBLISHING_ENABLED=false`). Kein Job und kein Live-Post wurde ausgelöst; keine Runtime-Cron-Ausführung im geprüften Fenster.
- Fortsetzung erst nach Speichern des Composer-Publikationsrenders (1080×1350) und Prüfung von `publication_media`; dann kann ausschließlich die bereits allowlistete Test-ID wieder freigegeben werden.


## Planner – automatische 4:5-Erzeugung im regulären Speichervorgang (14.12.2026)

- Geplante Einzelbildposts exportieren beim regulären Studio-Submit automatisch die sichtbare 4:5-Komposition als JPEG 1080×1350.
- Authentifizierter Media-Source-Endpunkt prüft Nutzer und Workspace-Mitgliedschaft; unterstützt R2-Objekte und private Supabase-Storage-Assets.
- Render wird in `content-media` gespeichert und über `publication_media` persistiert; Server Action prüft Renderpfad und feste Export-Metadaten.
- Geplante Instagram-Textposts und geplante Mehrbildposts werden serverseitig abgewiesen, solange der Publisher dafür keine Unterstützung hat.
- Build-/Deployment-Verifikation steht aus. Publishing-Feature-Flag bleibt aus; keine Live-Veröffentlichung.

- Erster Build von Commit `63c32fcc39e9543781fcd257ffbb4687ea2a15d5`: Compile erfolgreich, TypeScript-Check wegen fehlender `preparingRender`-State-Deklaration fehlgeschlagen. Korrektur im Folgecommit; Production-Status noch offen.

- Nach Korrektur der fehlenden Pending-State-Deklaration: Commit `0ed791f622f9287dbcd18d05e5d2d33be4879c91`, Production Deployment `dpl_31Kr9WQSmC6Ae8n4YTCpvAHTNXaC` = READY. Compile/TypeScript erfolgreich, 23/23 statische Seiten generiert.
- Der vorherige Commit `63c32fcc39e9543781fcd257ffbb4687ea2a15d5` ist wegen TypeScript-Fehler fehlgeschlagen und wurde durch den Korrekturcommit ersetzt.
- Offene Abnahme: realer iPhone-Flow, Storage-RLS-Upload, DB-Prüfung von `publication_media` und erst danach der eng allowlistete Instagram-Test. Auto-Publishing bleibt aus.

- Folgekorrektur nach dem erfolgreichen Build: Render-Pending-Zustand am Save-Button, Brand-Hintergrundfarbe im Export und strengere Laufzeitvalidierung des `publication_media`-JSON. Build für den Folgecommit steht aus.


## Workspace-Dashboard – UX-Leitlinie (14.12.2026)

- Der Workspace-Einstieg priorisiert den Redaktionsplan. Begrüßungs-/Marketing-Hero und dekorative, nicht handlungsorientierte Flächen verdrängen keine operative Übersicht.
- Direkt am Kalender steht ein klarer Einstieg zur Erstellung neuen Contents.
- Kalenderstatus sind semantisch eindeutig: geplant, Veröffentlichung läuft, veröffentlicht und Fehler müssen visuell unterscheidbar sein. Grün darf ausschließlich eine bestätigte Veröffentlichung signalisieren.
- Performance wird als eigener, datenbasierter Bereich ergänzt, sobald belastbare Kennzahlen verfügbar sind. Keine dekorativen Platzhalter-KPIs.
- Mobile Header, Logo und Menü müssen ausreichend groß und touchfreundlich sein.


## Dashboard und Social Integrations (14.12.2026)

- Dashboard-Startseite enthält operative Kernaktionen, nicht die gesamte Brand-Verwaltung oder Social-Account-Administration.
- Brandverwaltung wird unter „Brandbook“ als eigener Bereich geführt.
- Social Connections liegen zentral im Burger-Menü. Der Dialog ist großzügig dimensioniert und zeigt Plattformzustände: verbunden/aktiv farbig, nicht verbunden oder noch nicht verfügbar grau.
- Instagram-Publishing: Statusabfrage eines Media Containers darf nur von Meta unterstützte Felder anfordern. Vor jedem Test sind Containerstatus, Publish-Aufruf, externe Post-ID und finaler DB-Status separat zu prüfen.
- Verifizierter Fehler im ersten Testlauf: Meta Graph API (#100) wegen nicht vorhandenem Feld `error_message`; dadurch wurde `media_publish` nicht aufgerufen und es entstand kein Post. Fix: nur `status_code,status` abfragen.


### Testkorrektur / UI-Finalisierung (14.12.2026)

- Der erste Instagram-Test scheiterte beim Abruf des Mediencontainer-Status, weil Meta das Feld `error_message` dort nicht kennt. Kein `media_publish`-Aufruf, kein Post.
- Fehlerbehebung deployed: Statusfelder nur `status_code,status`; Status ERROR bekommt lokale Fehlermeldung.
- Nur den exakt allowlisteten Testjob mit fehlender `external_post_id` zurück auf pending setzen; vor einem Retry immer DB-Status prüfen.
- Brandbook ist eigenständige Route und wird aus Navigation geöffnet; Social Accounts werden ausschließlich über Navigation geöffnet. Dashboard bleibt ohne Marken- und Social-Accounts-Listen.


### Navigation-Finalisierung (14.12.2026)

- Social-Accounts-Dialog entfernt beim Schließen den Query-Parameter `open_social`, damit wiederholtes Öffnen über die Navigation funktioniert.
- Brandbook-Link führt auf `/workspace/brandbook` (Desktop und Mobile).
- Production-Build `7c5558f` READY.


### Erster erfolgreicher Live-Publish (14.12.2026)

- End-to-end Instagram-Veröffentlichung aus re4ct durch Datenbankstatus bestätigt.
- Content-Piece `6d712ece-4455-4af4-8fd8-bd8cac5d97d6`: Status `published`, Zeit `2026-12-14 18:40:17.685+00 UTC`.
- Job `a7ed25b1-c04b-43f5-bc53-f69db6099541`: Status `published`, ein Versuch, keine Fehlermeldung, externe Meta-ID `18081636218446537`.
- Instagram-Ziel `@meineschranke`; Facebook wurde bei diesem Test nicht adressiert.
- Grün im Kalender ausschließlich nach bestätigtem `published`-Status.
- Die Test-Allowlist begrenzt den Worker aktuell weiterhin auf diesen einen Beitrag. Vor allgemeiner Freigabe einen kontrollierten Rollout-Mechanismus festlegen.


### Home CTA Gewichtung (14.12.2026)

- „Beitrag erstellen“ ist ein kompakter Dashboard-Aktionsblock, nicht ein zweiter Hero-Bereich. Auf Mobile: Logo + CTA in einer Zeile, darunter eine Reihe kleiner Plattform-Icons.
- Connected/active Zustände bleiben dynamisch aus Social Accounts; unverbundene/nicht integrierte Plattformen bleiben grau.


## Content-Formate und Carousel Publishing (14.12.2026)

- Formatdefinitionen im Content Studio: 4:5 (1080×1350, Standard Feed), 1:1 (1080×1080), 16:9 (1920×1080) und 9:16 (1080×1920, Instagram Story).
- Modus: Einzelbild oder Carousel mit 2 bis 10 Slides. Reihenfolge entspricht der Upload-/Sortierreihenfolge. Jede Slide wird einzeln im gewählten Seitenverhältnis gerendert.
- Speicherung ohne Schemaänderung: Format/Modus im bestehenden `canvas_document JSONB`, gerenderte Slide-Metadaten im bestehenden `publication_media JSONB`. Keine Migration erforderlich.
- Publishing-Worker unterstützt IG Feed, IG Carousel, IG Story, Facebook Foto/Text und Facebook Carousel. 9:16 Stories sind im aktuellen Rollout ausschließlich Instagram-Ziele.
- Publishing ist nicht mehr auf eine einzelne Test-ID begrenzt. Nur Content-Pieces, die nach dem expliziten Go-live-Zeitpunkt `2026-12-14T19:14:54.359Z` erstellt wurden und deren Termin fällig ist, werden vom Worker aufgenommen. Alte Testtermine werden nicht nachträglich ausgelöst.
- Production Build READY: `dpl_8o3kCc7wj2ycXcE371pjHNfxBpC4`. Echter Plattformtest pro Format/Carousel bleibt ausstehend.


### Produktionsabnahme Formate & Carousel (14.12.2026)

- Finaler Production-Commit `eef91310d801f9908be170cc9692ad77ce741456`; Deployment `dpl_9kwGbMGhnU2yRzqemibQ7FN2oZjF1` steht auf READY.
- Build-Log bestätigt Next.js Compile, TypeScript-Prüfung, Generierung aller 25 statischen Seiten und Deployment-Abschluss.
- Vorherige fehlgeschlagene Zwischenbuilds wurden durch den finalen READY-Stand ersetzt. Der zuletzt ausgelieferte Stand enthält die Format-/Carousel-Korrekturen und die aktualisierte Worker-Logik.
- Noch keine echten Plattformtests für 1:1, 16:9, 9:16 Story oder Carousel durchgeführt. Build-Status ist keine Meta-Abnahme. Vor dem ersten Live-Post jedes Format kontrolliert testen.


### Carousel UX – Drag & Drop (14.12.2026)

- Reihenfolge der Slides wird per Drag & Drop geändert, nicht über Pfeile.
- Thumbnail-Leiste ist die Sortierfläche. Reihenfolge wird durch die Medien-Array-Reihenfolge gespeichert und beim Render/Publish in genau dieser Reihenfolge verwendet.
- Desktop HTML Drag & Drop, Touch Pointer-Drag.
- Deployment `dpl_9mHazdUncMnkf8rAbAZzRzdZSZj2` war beim Dokumentations-Update noch im Build; vor Test READY prüfen.


### Content Studio – Touch- und Lesbarkeitsregeln

- Carousel-Thumbnails bleiben auf Touch-Geräten gleich groß und horizontal scrollbar.
- Touch-Sortierung folgt dem vertrauten Long-Press-Muster: Scrollen und Auswählen bleiben getrennt vom Drag-Modus.
- Vorschau-Gesten dürfen nicht die gesamte PWA bewegen oder zoomen; Manipulation bleibt auf den aktiven Bildbearbeitungsbereich begrenzt.
- Studio-Hilfstexte und Metadaten sollen nicht unter 12 px liegen.


### Content Studio – Canvas als primäre Arbeitsfläche (14.12.2026)

- Bild und Overlay-Elemente sollen direkt auf der Preview bearbeitet werden; keine Pflicht, erst einen separaten Bearbeitungsmodus einzuschalten.
- Pointer-Interaktionen müssen Touch und Maus unterstützen. Ausgewählte Elemente bekommen klare Griffe für Größenänderung; Bildgesten dürfen nicht versehentlich Elemente verschieben.
- Sticker sind als lizenzgeklärte, lokal verfügbare SVG-Assets umzusetzen. Unicode-/System-Emojis sind kein Ersatz für eine echte Sticker-Bibliothek.
- Pixelierung muss visuell in Preview und Export übereinstimmen. Keine Platzhalterbeschriftung auf dem Bild; Auswahlfläche und Stärke direkt auf dem Motiv steuerbar.
- Mobile: kontextabhängige, kompakte Werkzeugleiste statt einer langen Reglerliste. Desktop: dieselben Funktionen mit Maus und sichtbaren Handles.
- Build READY ist keine Touch-E2E-Abnahme. Auf iOS Safari/PWA und Android Chrome/PWA mit echten Fingergesten testen.


### Content Studio – direkte Elementsteuerung

- Ausgewählte Layer müssen in der Preview über drei direkte Griffe manipulierbar sein: Verschieben am Element, Skalieren am Eckgriff, Drehen am oberen Griff.
- Jede Ebene ist in der Ebenenliste einzeln sperrbar/entsperrbar. Schlossstatus verhindert alle Manipulationsgesten, Sichtbarkeit bleibt separat.
- Keine dauerhaft sichtbare Reglerwand unter der Preview. Bildlook und fortgeschrittene Einstellungen sind einklappbar; Elementoptionen erscheinen nur für den ausgewählten Layer.
- CTA-Formen sind auswählbar und müssen in Preview und Export übereinstimmen.
- Pixelierung muss als erkennbares Mosaik auf der Bildfläche sichtbar sein. Langfristig muss dieselbe Pixelierungslogik in Preview und Export laufen.


### Responsive Content Studio Layout

- Der Canvas ist auf Mobilgeräten der erste und primäre Bereich des Editors; lange Beitragseinstellungen folgen darunter.
- Desktop nutzt eine großzügige Vorschau-Spalte statt eines schmalen 360-px-Previews. Zielbreite bis ca. 600 px; Formularinhalte bleiben in der zweiten Spalte.
- Keine große Add-on-Karte über dem Motiv. Es gibt nur eine kompakte Werkzeugleiste für Text, Sticker, CTA und Pixel direkt unter der Preview.
- Ebenen und Eigenschaften erscheinen kontextabhängig nach Auswahl/Hinzufügen; nicht dauerhaft parallel zu einer zweiten Add-on-Navigation.
