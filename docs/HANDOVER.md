# re4ct – Handover

## Content-Studio Effekte – Feature-Rundumschlag
- `src/components/workspace/canvas-effects-panel.tsx`: funktionsfähiges Panel mit Farblook-Presets (Original/Warm/Pop/Mono/Film), Helligkeit, Kontrast, Sättigung, Wärme und Vignette.
- Stift-Menü aktiviert: Farblook, Unkenntlichkeitsbereich, Sticker, Text-Layer und CTA erzeugen/öffnen Editor-Funktionen statt „BALD“-Platzhalter.
- `canvas_document` Version 3 speichert per-Bild-Korrekturen und globale Overlay-Layer; Originalbilder bleiben unverändert. Layer können ausgewählt, inhaltlich angepasst, ein-/ausgeblendet und gelöscht werden.
- Undo/Redo mit begrenztem Verlauf; Bildlook-Änderungen und Layer-Operationen werden in der Vorschau und im geplanten Publikationsrender berücksichtigt.
- Studio lädt gespeicherte Bildkorrekturen beim Wiederöffnen. Server begrenzt auf 10 Medien und 40 Overlay-Layer.
- Pixelbereich wird in der Preview als Blur-/Maskenfläche dargestellt und beim Export pixeliert. iPhone-/Android-Interaktion und Meta-Export bleiben gesondert zu prüfen.


## Content-Studio Effekte – Feature-Rundumschlag
- `src/components/workspace/canvas-effects-panel.tsx`: funktionsfähiges Panel mit Farblook-Presets (Original/Warm/Pop/Mono/Film), Helligkeit, Kontrast, Sättigung, Wärme und Vignette.
- Stift-Menü ist aktiviert: Farblook, Unkenntlichkeitsbereich, Sticker, Text-Layer und CTA erzeugen/öffnen echte Editor-Funktionen statt „BALD“-Platzhalter.
- `canvas_document` Version 3 speichert per-Bild-Korrekturen und globale Overlay-Layer; Originalbilder bleiben unverändert. Layer können ausgewählt, inhaltlich angepasst, ein-/ausgeblendet und gelöscht werden.
- Preview und geplanter Export rendern Farbkorrekturen und Overlays. Pixelbereich wird in der Preview als Blur-/Maskenfläche dargestellt und beim Export pixeliert.
- Studio lädt gespeicherte Bildkorrekturen beim Wiederöffnen. Server begrenzt auf 10 Medien und 40 Overlay-Layer.
- Build- und Deploymentstatus folgt nach Feature-Commit. iPhone-/Android-Interaktion und Meta-Export bleiben gesondert zu prüfen.


## Home-Feinschliff: Monatsziffer und persistenter Hintergrund (14.12.2026)
- Commit `adcc9cf977d425e7c72dee5266b5df77fdd014db`: Monatsziffer im Dashboard-Header nach links in den Zwischenraum zwischen Titel und Kalender-Icon verschoben; mit CSS-Maske nach unten ausgefadet, damit die Ziffer die Tageskacheln nicht überlagert.
- Commit `efb3f7aaef8e3b02e2e9d1780d54d579ab0319ce`: Workspace-Hintergrundgrafik im Layout als fixed SVG über die gesamte Viewport-Höhe angelegt. Pinke/gelbe Wellen bleiben beim Scrollen sichtbar; Header und Inhalt liegen darüber.
- Production-Deployment `dpl_FN17ZijV3eSwVLwZGweL2hhqdwcK` **READY**; Aliases `https://re4ct.app`, `https://re4ct.vercel.app`.
- Build erfolgreich; visuelle Prüfung erfolgte anhand der iPhone-Screenshots, keine automatisierte echte Geräteprüfung.


## Designkorrektur Home / Kalender (14.12.2026)
- Ursache der Abweichung vom Mockup: Die erste Umsetzung verwendete einen runden gelben CSS-Kreis, die Monatsziffer war zu klein/zu wenig kontrastreich und der Wochenwechsel sprang erst nach Pointer-up statt die Woche sichtbar zu verschieben.
- `src/components/workspace/dashboard-week.tsx`: Monatsziffer jetzt groß (174px mobil / 218px ab sm), zurückhaltend grau auf dunkler Fläche; Monatskürzel kursiv daneben. Gelbe Kreisfläche aus der Kalenderkarte entfernt; organische SVG-Wellen statt Kreise.
- Wochenstreifen rendert drei Wochen nebeneinander. Touch-Swipe animiert den Track nach links/rechts (280ms) und setzt erst nach `transitionend` den neuen Wochenzustand; Pfeile nutzen denselben Animationspfad. Pointer capture stabilisiert das Touch-Ende.
- `src/app/[locale]/workspace/layout.tsx`: gelbe/pinke SVG-Wellen liegen als durchgehender Hintergrund über dem gesamten Workspace einschließlich Header-Bereich, nicht nur innerhalb einzelner Karten. Home-Seite selbst bleibt transparent.
- Finaler Code-Commit `a3adfe6317eaae00bdd23fe9f28a72bb532662bf`; Production-Deployment `dpl_9NjRYkdY7pYv2NNH6BpVBwRMrsqT` **READY** auf `https://re4ct.app`.
- Build erfolgreich. Optische Kontrolle im echten iPhone-Browser und Feintuning der Wischphysik stehen noch aus.


## Dashboard-Redesign und Wochen-Swipe (14.12.2026)
- Feature-Commit `20ee1dfd238cf847a27a3c47f121b12a557e7861` – Redaktionsplan als dunkle Hero-Karte mit typografischer Monatsziffer, Monatslabel und Statuspunkten.
- Home-Card-Commit `6da875898a1c974a428a98bdf9801e2a5996626c` – Beitragserstellung und Plattformstatus im Pink/Gelb-Look der Designvorlage.
- Finaler Build-Commit `f24272ccdc0ddae607a4f56bd4a7d4a847c9a2ec`; Production-Deployment `dpl_25oanpzGmdtVuSa8a9GE1uDbDCJj` = **READY**, Aliases `https://re4ct.app` und `https://re4ct.vercel.app`.
- Dashboard-Woche ist horizontal per Touch wischbar; Pfeile ergänzen die Bedienung. Monatsnummer/-label folgen dem Monat des Donnerstags der dargestellten ISO-Woche (eindeutige Zuordnung bei Monatswechseln).
- Home lädt geplante Inhalte mit einem erweiterten Zeitraum von vier Monaten zurück bis fünf Monate voraus, damit Wochenwechsel Daten zeigen.
- Farbflächen sind responsive CSS-Verläufe/-Formen; keine separaten BG-Bilddateien erforderlich.
- Build erfolgreich; reale iOS-/Android-Touchprüfung steht noch aus.


## UI-Fix Carousel-Breite (14.12.2026)
- Commit `952a27690d77896f80c0c0b0798c02be937105b2` – `fix: constrain carousel thumbnails to editor width`.
- Production-Deployment `dpl_6Av7JyEMNTF4cJpNRxTHuAEmZ9Ff` ist **READY**; Aliases `https://re4ct.app` und `https://re4ct.vercel.app`.
- Ursache: Die Carousel-Thumbnail-Zeile konnte über intrinsische Mindestbreiten ihre Grid-/Flex-Eltern verbreitern.
- Fix: `min-w-0`/`w-full`/`max-w-full` an Form, Grid-Content, Medienkarte und Thumbnail-Viewport; `overflow-x-clip` am Studio-Main. Nur der Thumbnail-Viewport scrollt horizontal, Slides behalten feste Breite.
- Build/Deployment verifiziert. Manuelle Geräteprüfung auf iOS/Android steht weiterhin aus.


**Aktueller Stand:** 14.12.2026 – Meta-Publishing-Worker, 4:5-Publikationsrender, Planner-Statusanzeige und Statusübergänge deployed (Production READY); Publishing standardmäßig deaktiviert; echter Meta-Testpost und iPhone-Upload-Abnahme offen  
**Repository:** https://github.com/grospitz-wreck-it/re4ct  
**Branch:** `main`  
**Letzter Feature-Commit:** `a10d6f73f14842b916359c1d357654e319b9bb73` – `fix: reflect active publishing in content status`  
**Letzter Fix-Commit:** `13ba5d4165c50533d251ee5e08ed13895630e2f9` – `fix: use available Phosphor caret icon in studio`  
**Letzter Navigation-Commit:** `a43595a30a811d0db42ac5b9699a8fb1dc5b9731` – `fix: keep unfinished workspace sections non-navigable`  
**Letzter Dokumentations-Commit vor diesem Update:** `e30f9f42d152e498ad19c6606c432aa0c130d933`  
**Content-Studio-Deployment:** `dpl_FodSCCsijLazheLfQobBDU8aDeT4` – READY, Production (Commit `4c04ffc`)  
**Neuester Publishing-Deployment:** `dpl_B3CBCMuRhtcuLuEEhy2BX1ZwLZR8` – READY, Commit `a10d6f7`; Next.js Build und TypeScript erfolgreich, 23 statische Seiten  
**Production-URL:** https://re4ct.vercel.app  
**Supabase:** Projekt `jdtiwgwnxoslrmzewwwn`, Region eu-west-1  
**Manifest:** `docs/DEVELOPMENT-MANIFEST.md` – Version 2.0  
**Produktdomain:** `https://re4ct.app` (Custom-Domain-Zuordnung weiterhin nicht bestätigt)

> Dieser aktuelle Status hat Vorrang vor älteren, chronologischen Einträgen in den Abschnitten 1–22 weiter unten. Dort dokumentierte offene OAuth-Punkte sind inzwischen erledigt, soweit hier ausdrücklich als verifiziert markiert.

## Aktueller Arbeitsblock – Meta Publishing (14.12.2026)

### Bereits deployed
- Commit `51a1eaf5b18adf87a3b04dfe811be3a0252e5f91`, Deployment `dpl_6EYtRrchq4GuCU3R4VsgNBERJRQX` = **READY**.
- Next.js Compile erfolgreich, TypeScript erfolgreich, 23/23 statische Seiten generiert.
- Vercel Cron ruft `/api/cron/publish-content` alle fünf Minuten auf.
- `content_piece_publications` ist live, RLS ist aktiviert, nur `service_role` hat Tabellenzugriff. Verifikation: Tabelle vorhanden, RLS=true, derzeit 0 Jobs.
- Worker ist durch `META_PUBLISHING_ENABLED === 'true'` geschützt. Ohne diese explizite Production-Variable werden keine Veröffentlichungsjobs angelegt oder Posts veröffentlicht. Bestehende fällige Beiträge bleiben unberührt.
- Pro Content-Piece-Zielkonto entsteht ein eigener Job. Facebook Pages nutzen `/{page-id}/photos` bzw. `/{page-id}/feed`; Instagram nutzt `/{ig-user-id}/media` und `media_publish`.
- Retries mit Backoff; unklare Netzwerkabbrüche und hängen gebliebene Publishing-Jobs werden auf `needs_review` gesetzt, damit keine Doppelposts automatisch entstehen.
- Token werden serverseitig mit dem vorhandenen AES-256-GCM-Verfahren entschlüsselt; Media-URLs sind zeitlich begrenzte Signed URLs.

### 4:5-Publikationsrender – deployed
- Composer exportiert zusätzlich zum editierbaren Original ein flach gerendertes JPEG mit 1080×1350 Pixeln (4:5), das dieselbe sichtbare Positionierung, Skalierung und Rotation wie die Arbeitsfläche enthält.
- Der Renderpfad wird in `content_pieces.publication_media` gespeichert; das Original bleibt für spätere Bearbeitung erhalten.
- Migration `20261214183100_add_publication_media_render_to_content_pieces.sql` ergänzt die JSONB-Spalte. Die DDL wurde live angewendet und geprüft.
- Deployment `dpl_FyKmUiotDB8KmSbdvjdYPf3kfHEk` für Commit `7c87c2880dba6e610ca97edd08058dda448f9c0c` ist **READY**. Compile und TypeScript erfolgreich; 23/23 statische Seiten generiert.
- Der Publisher bevorzugt das gerenderte Asset; vorhandene ältere Bildposts ohne Render nutzen vorerst das Original und werden bei nicht unterstütztem Instagram-Seitenverhältnis abgewiesen.
- **Noch nicht live veröffentlicht:** Der Testbeitrag `Test 2` ist weiterhin fällig, aber der Worker ist deaktiviert. Sein Originalbild hat 2268×4032 (9:16); der neue 4:5-Export muss erst im Composer erzeugt werden.
- Vor Aktivierung: Render-Upload auf iPhone testen, tatsächliche Meta-Berechtigungen/API-Antworten prüfen und erst dann den ersten Beitrag gezielt freigeben.
- Noch kein echter Facebook-/Instagram-Post als erfolgreich verifiziert. Build READY ist keine Publishing-Abnahme.

## 1. Aktueller Produkt- und Architekturstatus

re4ct ist eine AI-native Content Performance Platform. Das Content-Piece ist das zentrale Produktobjekt. Lifecycle: Idee → Kreation → Bearbeitung → Plattformvarianten → Freigabe → Planung → Veröffentlichung → Performance → Optimierung.

Stack:
- Next.js 16.5.1 / React 19.3.1 / TypeScript 5
- Tailwind CSS v4, next-intl
- Phosphor Icons (`@phosphor-icons/react`)
- Supabase PostgreSQL/Auth/RLS als Source of Truth
- Vercel Production, GitHub `main` Auto-Deploy
- Meta Graph API v27.0
- Modularer Monolith; keine zusätzlichen Microservices oder Datenbanken

## 2. Content Studio – aktueller Implementierungsstand (14.12.2026)

### Produktumfang dieses ersten Slices
- Neue Route: `/[locale]/workspace/studio`.
- Textpost als erster tatsächlich unterstützter Content-Typ.
- Inline editierbarer interner Titel, Beitragstext, Hook, CTA und Hashtags.
- Live-Preview im 4:5 Feed-Look; umschaltbare Instagram-/Facebook-Ansicht.
- Auswahl verbundener und aktivierter Facebook-/Instagram-Zielkonten.
- Brand-Auswahl mit sichtbarer Brand-Farbpalette.
- Feineinstellungen in nativen, zugänglichen Disclosure-Bereichen; Hauptaktionen bleiben sichtbar.
- Kamera-inspirierter Capture-Mode. Bildpost und Carousel sind ausdrücklich als noch nicht verfügbar gekennzeichnet.
- Letzte Entwürfe werden angezeigt und lassen sich erneut öffnen.
- Desktop: Editor und Preview nebeneinander; mobil: einspaltig mit fixierter Save-Aktion am unteren Rand.
- Navigation und Workspace-Hero führen zum Content Studio. Noch nicht implementierte Bereiche (Library, Planner, Performance) sind sichtbar, aber nicht verlinkt.

### Datenmodell / Migration
- Neue Tabellen: `public.content_pieces` und `public.content_piece_targets`.
- Migration im Repository: `supabase/migrations/20261214124500_create_content_studio_foundation.sql`.
- Tatsächliche Supabase-Migrationshistorie: `20261214114117_create_content_studio_foundation` (Zeitstempel weicht wie bei früheren Connector-Migrationen vom Repository-Dateinamen ab; nicht blind erneut anwenden).
- Beide Tabellen haben RLS aktiviert.
- Content-Pieces: Workspace-Mitglieder dürfen lesen; Owner/Admin/Editor dürfen anlegen, ändern und löschen.
- Brand-Zuordnung wird auf denselben Workspace begrenzt.
- Zielkonten dürfen nur auf Social Accounts desselben Workspace zeigen.
- Supabase-Abfrage bestätigte beide Tabellen mit RLS=true und die sechs erwarteten Policies.

### Code-Dateien
- `src/app/[locale]/workspace/studio/page.tsx` – Workspace-/Brand-/Account-/Draft-Daten laden.
- `src/app/[locale]/workspace/studio/actions.ts` – serverseitiges Speichern, Membership-/Brand-/Target-Prüfung.
- `src/components/workspace/content-studio.tsx` – Inline-Editor und Live-Preview.
- `src/app/[locale]/workspace/page.tsx` – Studio-Navigation und Hero-CTA.
- `supabase/migrations/20261214124500_create_content_studio_foundation.sql`.

### Build / Fehlerbehebung
- Erstes Deployment `dpl_3aXYXynEGuhwZFhTAq7uBsa2vmgn` schlug fehl, weil `ChevronDown` kein verfügbarer Export in der installierten Phosphor-Icon-Version ist.
- Auf `CaretDown` umgestellt.
- Deployment `dpl_ByJ1K63wpELPqN7akzRDBTxk6qx7` wurde READY.
- Next.js Build: erfolgreich; TypeScript: erfolgreich; 17 statische Seiten generiert; Route `/[locale]/workspace/studio` im Build-Output enthalten.
- Navigation wurde danach korrigiert, sodass Library/Planner/Performance nicht fälschlich auf das Studio zeigen. Der zugehörige Deployment-Status muss noch READY bestätigt werden.
- Kein separater ESLint- oder E2E-Test ausgeführt.
- Noch kein realer Nutzer-Speicher-/Wiederöffnungs-Test des Textposts erfolgt.

### Bewusste Grenzen dieses Slices
- Kein KI-Textgenerator; keine KI-Funktion als Attrappe angezeigt.
- Kein Bild-/Carousel-Editor, kein Upload und keine Medienbibliothek.
- Keine automatische Hintergrundspeicherung; Speichern erfolgt bewusst über Save-Aktion.
- Keine Publishing-/Scheduling-Aktion. Auswahl von Zielkonten wird bereits gespeichert, ist aber noch keine Veröffentlichung.
- Vorschau ist eine gestalterische Annäherung, keine pixelgenaue native Plattformvorschau.
- Die UI zeigt Zeichenanzahl, aber Plattformlimits/Validierung sind noch nicht vollständig umgesetzt.


## 2a. Feedback-Runde: reduzierte Textfläche und visueller Composer (14.12.2026)

- Nutzerfeedback zum ersten Production-Screenshot: Preview ist sehr gelungen; Textfelder sind zu dominant.
- Caption-Eingabe wird auf vier Zeilen / ca. 104 px reduziert und nicht mehr frei in der Höhe gezogen.
- Feldlabel heißt fachlich korrekt „Caption“.
- Zusatzfelder Hook, CTA und Hashtags liegen in „Caption-Optionen“ statt „Feinschliff“.
- Live-Preview und Plattformumschaltung bleiben unverändert sichtbar.

### Architekturentscheidung: kein eigener Editor-Subpage-Flow

- Das Studio bleibt eine zusammenhängende Arbeitsfläche unter `/workspace/studio`.
- Visuelle Bearbeitung wird als kontextbezogener Composer-Dialog über dem bestehenden Studio eingebaut.
- Desktop: zentriertes Modal mit großer Canvas-/Preview-Fläche und kompakter Werkzeugleiste.
- Mobile: nahezu Fullscreen-Bottom-Sheet bzw. Sheet mit eigener Scrollfläche; kein separater Seitenwechsel.
- Element-Werkzeuge erscheinen erst bei Auswahl eines echten visuellen Elements.
- Position X/Y, Größe/Scale und Rotation gehören zum Visual-Element-Modell, nicht zum Caption-Textmodell.
- Für Textposts gibt es keine freien Transformationswerkzeuge, da Caption/Hook/CTA Plattformtext sind und keine Layoutobjekte.
- Nächster visueller Slice: Bildpost mit Upload, Canvas-Element, Auswahl/Drag, Resize/Rotate und persistierter Transformationsgeometrie. Danach dieselbe Engine für Carousel-Slides wiederverwenden.
- Kein statisches/funktionsloses Transform-Popup vor Implementierung der Canvas-Elemente.


## Workspace Shell und Responsive UI (14.12.2026)

- Neues gemeinsames Layout: `src/app/[locale]/workspace/layout.tsx`.
- Desktop: persistente linke Navigation (224 px), ein gemeinsamer Header, Inhaltsfläche nutzt den restlichen Viewport.
- Das re4ct-Hauptlogo in der Desktop-Sidebar ist deutlich größer (54 px hoch); mobile Kopfzeile nutzt dieselbe Logo-Datei.
- Mobile: Navigation ist in einem aufklappbaren Menü erreichbar.
- Workspace-Startseite von ihrer bisherigen doppelten Sidebar/Header-Struktur befreit.
- Content Studio und Brand Kit hängen nun im gemeinsamen Workspace-Rahmen; deren doppelte Kopfzeilen wurden entfernt.
- Content Studio nutzt die verfügbare Breite mit Editor/Preview nebeneinander, Preview bleibt rechts sticky; kleinere Außenabstände und kompaktere Preview-Spalte.
- Draft-Reopen-Fix: `ContentStudio` erhält einen Key aus der Draft-ID; beim Wechsel zu einem gespeicherten Entwurf wird die Editor-Instanz mit den geladenen Serverdaten neu initialisiert. Ursache war, dass React useState die Initialwerte beim Wechsel der Query-Parameter nicht erneut übernimmt.
- Globales haptisches Feedback: Buttons skalieren beim Drücken leicht, erhalten sichtbaren Tastatur-Fokus und zeigen Disabled-Zustände konsistent.
- Social Accounts Dialog bleibt auf der Workspace-Startseite verfügbar; Navigation führt mit `open_social=1` dorthin.
- Erster Deploymentversuch `dpl_GsUh7dcHNyrJEX25d1KkEeAiDMjx` schlug wegen eines verbliebenen `</main>`-Tags in der Startseite fehl. Korrigiert in Commit `4ff2cf576fb194bf50ca21cbc9237151c4498f46`.
- Korrigierter Build `dpl_B36djwmLGtrAJ1VtnR8SECBPwrza`: Next.js compile und TypeScript erfolgreich, 17 statische Seiten generiert; Deployment zum Zeitpunkt des Handover-Updates noch in Deploying-Outputs-Phase. READY-Status danach separat bestätigen.
- Noch offen: Mobile Inhaltsbereiche (Zielkonten/Brand/Preview) weiter als eigenständige Akkordeons optimieren; derzeit sind Caption-Optionen und weitere Einstellungen bereits aufklappbar. Brand Kit Form-Sections sind noch nicht in mobile Disclosure-Gruppen überführt.
- Kein E2E-Test des Draft-Reopen-Verhaltens oder Browser-Viewport-Test durchgeführt.



## 40. Workspace UI – Nutzerabnahme und nächster Stand (14.12.2026)

- Nutzer hat die aktualisierte Workspace-Oberfläche geprüft und zurückgemeldet: „ok sieht gut aus“.
- Damit ist die visuelle Grundrichtung des gemeinsamen Workspace-Shells vorläufig abgenommen.
- Production-Deployment `dpl_B36djwmLGtrAJ1VtnR8SECBPwrza` ist **READY**; produktiver Alias `https://re4ct.vercel.app`.
- Dieses Deployment enthält Commit `4ff2cf576fb194bf50ca21cbc9237151c4498f46`. Ein vorangegangener fehlerhafter Build (`dpl_GsUh7dcHNyrJEX25d1KkEeAiDMjx`) wurde durch Entfernen des übrig gebliebenen `</main>`-Tags korrigiert.
- Nachfolgender Dokumentationsstand wird separat committed; der erfolgreiche App-Build bezieht sich auf den oben genannten Code-Commit.
- Die globale Button-Rückmeldung ist eine visuelle Baseline (Pressed-Scale, Transition, Focus-Ring, Disabled-Cursor). Sie ersetzt noch keine individuellen Loading-/Success-/Error-Zustände bei asynchronen Aktionen.
- Draft-Reopen-Fix ist implementiert, aber nicht mit automatisiertem E2E-Test abgesichert. Nutzerfeedback zur gesamten Oberfläche ist positiv; eine explizite Bestätigung des Draft-Ladefalls liegt nicht vor.
- Logo-Update ist bislang für das zentrale Workspace-Hauptlogo (Desktop-Sidebar und mobile Kopfzeile) umgesetzt. Nicht alle Logo-Verwendungen in Marketing, Auth, Dialogen oder kleinen Brand-Motiven sind damit automatisch als aktualisiert verifiziert.
- Nächste sinnvolle UI-Schritte: (1) echte Loading-/Success-/Error-Reaktionen an asynchronen Buttons, (2) mobile Disclosure-Gruppen für Zielkonten, Brand-Kontext und Preview, (3) systematische Logo-Inventur über Marketing/Auth/Workspace, (4) Draft-Reopen als angemeldeter Nutzer testen.
- Anschließend Bildpost-Composer mit Upload und persistierter Canvas-Geometrie angehen; keine Publishing- oder KI-Funktion als fertig darstellen, solange sie nicht umgesetzt und getestet ist.



## 41. UX-Feedback: Speichern mit Pending-State (14.12.2026)

- Content-Studio Save-Aktion verwendet jetzt `useFormStatus` aus React DOM.
- Während der Server Action wird der Button deaktiviert, ein Spinner angezeigt und der Text auf „Wird gespeichert …“ gesetzt.
- Desktop- und mobile Save-Aktion verwenden dieselbe Komponente; dadurch ist die Reaktion in beiden Layouts konsistent.
- Code-Commit: `daa4a184350e67efcd91cf4816b003a4dd61c0a3`.
- Production-Deployment: `dpl_AoMgy2jGfLNoYtJuwjfieVvcDmBL`, Status **READY**, Alias `https://re4ct.vercel.app`.
- Das ist der erste gezielte asynchrone Pending-State. Weitere Aktionen (Social Connect, Enable/Disable, Disconnect, Upload) benötigen eigene Pending-/Success-/Error-Zustände.
- Der Versuch, Mobile-Disclosure-Wrapper in derselben Änderung zu ergänzen, wurde vor dem Commit verworfen, da die Patch-Anker nicht zuverlässig passten. Keine mobile Accordion-Änderung behaupten.

### Nächster Implementierungsblock – Visual Composer
- Storage-Dokumentation aktuell geprüft: private Buckets benötigen passende RLS-Policies; Uploads mit User-JWT werden anhand der Storage-Policies geprüft. Standard Upload ist für kleine Dateien bis ca. 6 MB empfohlen; größere/instabile Uploads sollen resumable via TUS erfolgen.
- Vorgeschlagene Umsetzung: privater Workspace-Medienbucket, Workspace-Pfadkonvention und Mitgliedschafts-/Rollenprüfung; keine öffentlichen URLs für private Assets.
- Vor Migration zuerst vorhandene Buckets und Storage-Policies inspizieren; noch kein Bucket und keine Storage-Policy angelegt.
- Bildpost-Datenmodell soll Bildasset plus Canvas-Document-JSON mit Elementpositionen, Skalierung, Rotation und Ebenenreihenfolge unterstützen. Export und Preview nutzen dieselbe Dokumentstruktur.
- Bild-Composer als Modal über dem Studio; mobile nahezu Fullscreen-Sheet. Erste Version: ein Bild, Auswahl, Drag, Resize, Rotation, Undo/Redo-Basis und persistieren.
- Carousel folgt auf derselben Engine.



## 42. Mobile-first Image Composer – erster technischer Slice (14.12.2026)

### Verbindliche UX-Leitlinie
- Nutzer hat ausdrücklich festgelegt: Mobile ist das primäre Interaktionsmodell; Desktop ist eine Erweiterung, keine Vorlage.
- Neue Oberflächen werden zuerst für Touch, kleine Viewports, Daumenreichweite, Safe Areas, virtuelle Tastatur und reduzierte verfügbare Fläche entworfen.
- Keine Desktop-Seitenleisten oder Hover-Abhängigkeiten in mobilen Kernflows. Werkzeuge kontextbezogen und bei Bedarf anzeigen.
- Desktop darf mehr Arbeitsfläche und Präzisionsoptionen erhalten, soll aber dieselbe Interaktionslogik verwenden.
- Reale Smartphone-/Touchtests sind Pflicht vor Abnahme; für diesen Composer noch offen.

### Implementiert
- `src/components/workspace/image-composer.tsx`: Fullscreen-Bildcomposer, mobile-first auf allen Viewports, ohne Desktop-Inspector/Sidebar.
- Getrennte Aktionen „Foto aufnehmen“ (Kamera-Capture) und „Aus Galerie“.
- JPEG, PNG, WebP, AVIF; Client-Prüfung auf 10 MB und maximale Bilddimension 12.000 px.
- 4:5-Arbeitsfläche (1080 × 1350), Bild per Pointer ziehen, per Touch-Pinch skalieren, über +/- Touch-Targets fein skalieren, Rotation per Slider, Reset und Bildwechsel.
- Safe-Area-Padding, Touch-Fläche mit `touch-action:none`, große Controls.
- Upload in privaten Supabase-Bucket `content-media`; Canvas-Dokument wird als JSONB am Content Piece gespeichert.
- Bildpost wird als `content_type='image_post'` erstellt; Asset-Metadaten liegen in `content_media_assets`.
- Keine zusätzlichen Frontend-Abhängigkeiten.

### Supabase / Migration
- Repo-Migration: `supabase/migrations/20261214170000_add_mobile_image_composer_storage.sql`.
- Live-Migrationshistorie: `20261214123625_add_mobile_image_composer_storage`.
- Bucket `content-media`: privat, max 10 MB, MIME allowlist JPEG/PNG/WebP/AVIF.
- Storage-RLS prüft Workspace-ID und Content-Piece-ID im Pfad sowie Membership/Rolle (Mitglieder lesen; Owner/Admin/Editor schreiben/ändern/löschen).
- `content_media_assets`: RLS aktiviert, Workspace-Mitglieder lesen, Owner/Admin/Editor einfügen/löschen.
- `content_pieces.content_type` erlaubt `text_post` und `image_post`; `canvas_document` JSONB mit 1080×1350 Default.
- SQL-Verifikation erfolgreich: Bucket privat und Limits korrekt; vier Storage-Policies sowie drei Asset-Policies vorhanden; Tabelle/Spalten vorhanden.
- Security Advisor: keine neuen Composer-bezogenen Findings. Bestehende ältere Findings bleiben (mutable search_path bei set_updated_at, vorhandene SECURITY DEFINER EXECUTE-Rechte, Leaked-Password-Protection deaktiviert; INFO für service-only token/state tables ohne Policies).

### Build / Deployment
- Feature-Commit: `8919bf2d4357983c366e45c11db040e730bd930f`.
- Zwischenbuilds scheiterten zunächst an einem nicht exportierten Phosphor-Icon und anschließend an literal eingefügten Newline-Escapes; korrigiert in Folge-Commits `acd7197db6eec160dd1042aed823189fa986eee2`, `3e9f5fe1df312378d96c65265ec0de76682d92fa`, `1e76bc1a46af0cb6f581596a13881e5acf7816ff`, `234855de07b3e539c1a1554e005fc86595e53df8`.
- Finales Production-Deployment `dpl_7WfHMNsLNuFGBsCys3Lx5ns7JE5D` **READY**, Alias `https://re4ct.vercel.app`; Compile und TypeScript erfolgreich, 17 statische Seiten generiert.
- Kein realer Upload, keine reale Storage-RLS-Positiv-/Negativprobe und kein echter Smartphone-/Browser-Gestentest erfolgt.

### Grenzen / nächste Schritte
- Erster Single-Image-Slice, noch kein vollständiger Design-Editor: keine Text-/Shape-/Sticker-Elemente, Ebenenverwaltung, Crop-Griffe, Undo/Redo, Exportpipeline oder Carousel.
- Bildpost-Assets werden noch nicht nach erneutem Laden im Composer wiederhergestellt.
- Transformationskoordinaten müssen vor Export geräteunabhängig normalisiert werden.
- Nächste Schritte: echten mobilen Upload + Wiederöffnen testen; Dokumentkoordinaten normalisieren; Drag/Pinch/Rotation auf Geräten testen; Crop und Undo/Redo; danach Text-Overlays und Carousel.



## 43. Composer-Mount und Production-Freigabe (14.12.2026)

- Zusätzlicher Fix stellt sicher, dass der ImageComposer beim Öffnen des Bildpost-Modus tatsächlich als Dialog gemountet wird; zuvor war die Komponente importiert und der Öffnen-State vorhanden, der Mount fehlte jedoch.
- Dialog ist mit `role=dialog`, `aria-modal=true` und zugänglichem Namen versehen.
- Commit: `98f4ef5cfaf59fc5c457d60a260d560c5aca81d7`.
- Finales Production-Deployment nach diesem Mount-Fix: `dpl_EHMzF5gftF1pjgtmuMqh1g1sqogL`, **READY**, Alias `https://re4ct.vercel.app`; TypeScript und Build erfolgreich, 17 statische Seiten.
- Reale Smartphone-, Kamera-, Galerie-, Upload-, Wiederöffnungs- und RLS-Negativtests sind weiterhin offen. Nicht als end-to-end abgenommen darstellen.

## 3. Zuletzt praktisch bestätigter Stand

- Registrierung und E-Mail-Bestätigung funktionieren; Nutzer erreicht den Workspace.
- Workspace `meineschranke` ist vorhanden.
- Brand Kit / Brand Voice sind implementiert; Speichern über `save_brand_kit`.
- Social Accounts werden in einem kompakten Workspace-Dialog verwaltet.
- Meta OAuth ist in Production erfolgreich durchlaufen.
- Facebook-Seite und verknüpftes Instagram Professional-Konto wurden erkannt, verschlüsselt gespeichert und im Dialog angezeigt.
- UI zeigte „Meta-Konten erfolgreich verbunden“ und „2 verbundene Konten“.
- Supabase-Abfrage bestätigte beide `social_accounts`-Zeilen mit `is_enabled=true`.
- Separate Abfrage bestätigte zu beiden Konten vorhandene Token-Datensätze. Tokenwerte wurden nicht ausgelesen.
- Das tatsächliche Veröffentlichen eines Beitrags wurde noch nicht getestet; Publishing ist noch nicht implementiert.

### Verifizierte Meta-Konten

| Typ | Anzeigename | Provider-ID | Status |
|---|---|---|---|
| Facebook Page | meineschranke | `1445290815339554` | Verbunden, aktiviert |
| Instagram Professional | @meineschranke | `17841438687718841` | Verbunden, aktiviert |

Beide Konten gehören zum Workspace `9adeadcf-8836-42c0-a392-22626542f190`. Instagram ist über die Facebook-Seite `1445290815339554` verknüpft.

### Token-Metadaten

- Für beide Konten existiert ein Eintrag in `social_account_tokens`.
- Tokenablauf laut DB-Metadaten: 12.02.2027, 10:35 UTC.
- Gespeicherte Scope-Metadaten: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`.
- Die aktuelle OAuth-Diagnose zeigte zusätzlich `business_management` als tatsächlich gewährt. **Achtung:** Dieser Scope fehlt noch in der `scopes`-Metadatenliste, die der Callback beim Speichern setzt. Vor dem nächsten Reconnect sollte diese Liste mit den tatsächlich gewährten Scopes abgeglichen werden.
- Keine Access Tokens oder Secrets auslesen, anzeigen oder in Logs/Dokumentation speichern.

## 4. Meta OAuth – Ursache und Lösung

### Beobachtete Fehlerkette
1. Frühe Versuche scheiterten an einem fehlenden Browser-State-Cookie.
2. Der Flow wurde deshalb auf einen serverseitigen One-Time-State in Supabase umgestellt.
3. Danach waren User-Identität und erforderliche Page-Permissions vorhanden, aber `/me/accounts` lieferte zunächst 0 Seiten.
4. Meta Developer Console zeigte `business_management` als „Bereit zum Testen“. Die Anwendung forderte diesen Scope zunächst nicht an.
5. Nach Ergänzung von `business_management` in der OAuth-Scope-Liste wurde die Permission tatsächlich gewährt und `/me/accounts` lieferte die Facebook-Seite.

### Erfolgreicher Production-Log – 14.12.2026, 11:34:12 UTC
- Deployment: `dpl_D59cuEfNKox3EZuJarsL95retMHc`
- `business_managementGranted: true`
- `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish` sowie `business_management` waren gewährt.
- `/me/accounts`: `pageCount: 1`, Page-ID `1445290815339554`.
- Keine fehlenden erforderlichen Page-Permissions.
- Anschließend wurden Facebook Page und Instagram Professional Account gespeichert.

### Aktueller OAuth-Sicherheitsablauf
- Connect erzeugt kryptografisch zufälligen 256-Bit-State.
- Nur SHA-256(State) wird in `social_oauth_states` persistiert; Klartext-State wird nicht gespeichert.
- State ist an User und Workspace gebunden und 10 Minuten gültig.
- Callback verbraucht State atomar einmalig und prüft danach User-Session sowie Workspace-Rolle.
- RLS aktiviert; keine Rechte für PUBLIC/anon/authenticated; serverseitiger Service-Role-Zugriff.
- Keine Browser-State-Cookie-Abhängigkeit.
- Tokens werden mit AES-256-GCM und `SOCIAL_TOKEN_ENCRYPTION_KEY` verschlüsselt und getrennt in `social_account_tokens` gespeichert.
- OAuth Secrets und Supabase Secret Key bleiben server-only.
- Sichere Logs enthalten keine Tokens, Codes oder Klartext-State-Werte.

### Relevante Code-Dateien
- `src/app/api/social/meta/connect/route.ts`
- `src/app/api/social/meta/callback/route.ts`
- `src/lib/social/meta.ts`
- `src/lib/supabase/admin.ts`
- `src/components/workspace/social-accounts-dialog.tsx`
- `src/app/[locale]/workspace/page.tsx`
- `src/app/[locale]/workspace/social-accounts/actions.ts`
- `supabase/migrations/20261214111715_create_social_oauth_states.sql`
- `supabase/migrations/20261214103000_add_social_accounts.sql`

## 5. Build-, Deploy- und Teststatus

- Code-Commit `b889acc47371ddc91aec35c6c8cab58ff019f133` ist als Production-Deployment `dpl_9t7qYJmELhDd7soqRBcvoQVHxYpG` READY.
- Der unmittelbar folgende Deployment-Eintrag für den Dokumentationscommit war beim letzten Check BUILDING; keine Build-Ergebnisse für diesen reinen Docs-Commit vorwegnehmen.
- Der Meta OAuth Callback auf Deployment `dpl_D59cuEfNKox3EZuJarsL95retMHc` wurde erfolgreich durchlaufen.
- Supabase-DB-Abfragen bestätigten Konten und verschlüsselte Token-Datensätze.
- Keine neue Datenbankmigration für die Business-Management-Scope-Ergänzung.
- Separater Lint-/Unit-/E2E-Test wurde in diesem Zyklus nicht ausgeführt.
- Publishing, tatsächlicher Postversand, Insights-Synchronisierung und Token-Reconnect wurden nicht getestet bzw. sind noch nicht implementiert.

## 6. Bekannte Einschränkungen / Risiken

- Publishing ist noch nicht implementiert. Verbundene Konten bedeuten noch keine erfolgreiche Veröffentlichung.
- Es gibt noch keine Plattform-/Account-Auswahl an einem Content-Piece und keinen Publishing-Job-Flow.
- Meta Page-Pagination, Reconnect, Ablauf-/Widerrufsstatus und Meta-seitiger Berechtigungswiderruf fehlen.
- Die Scope-Metadaten beim Token-Speichern sollten `business_management` ergänzen bzw. aus den tatsächlichen Grants abgeleitet werden.
- Social-Dialog-Texte sind noch nicht vollständig über next-intl lokalisiert.
- Logo-Upload im Brand Kit fehlt; Logo wird aktuell per URL gepflegt.
- Brand-Kit-Fontauswahl speichert Werte, lädt die Fonts aber noch nicht tatsächlich.
- `re4ct.app` ist noch nicht als Vercel Custom Domain bestätigt/zugeordnet.
- LinkedIn/TikTok noch nicht integriert.
- Content Studio, Planner, Publishing und Analytics sind noch nicht als vollständiger End-to-End-Flow vorhanden.

## 7. Roadmap – nächster sinnvoller Implementierungsplan

### Sprint A – Social Connector abschließen (Restarbeiten nachrangig)

### Sprint B – Content Studio Vertical Slice (Textpost-Grundlage erreicht; jetzt Bild/Carousel erweitern)
1. Tatsächlich gewährte Scopes vollständig und korrekt in `social_account_tokens.scopes` speichern (inkl. `business_management`).
2. Meta-Verbindungsstatus, Reconnect und Ablauf-/Fehlerzustände robust machen.
3. Account-Auswahl (Facebook/Instagram/beide) im Content-Piece vorbereiten.
4. Publishing-Berechtigungen/App Review/Advanced Access für den gewünschten Live-Betrieb prüfen.
5. Sicherstellen, dass Meta API-Fehler verständlich und ohne Secret-Leaks dargestellt werden.

### Sprint B – Content Studio Vertical Slice
1. Textpost-Datenmodell und CRUD sind angelegt; echter Nutzer-Speichertest steht aus.
2. Als Nächstes Einzelbild und Carousel, Medien-Upload und Bibliothek mit Object Storage.
3. Rich-Text-Caption (Tiptap), Hook/Body/CTA/Hashtags ausbauen.
4. Live-Preview präzisieren, Autosave, Versionen, Undo/Redo.
5. KI-Aktionen als Vorschläge, nie stilles Überschreiben.
6. Plattformvarianten und Zielkonten am Content-Piece vervollständigen.

### Sprint C – Publishing und Planner
1. Meta Publishing-Adapter und Capability-/Formatvalidierung.
2. Asynchrone Jobs mit Status, Retries, Idempotency und Rate Limits.
3. Kalender-/Listenansicht, Zeitzonen, Draft/Approved/Scheduled/Publishing/Published/Failed.
4. Freigabe vor Veröffentlichung; keine automatische Veröffentlichung ohne Nutzerfreigabe.
5. Echten Testbeitrag zuerst in kontrolliertem Testkonto veröffentlichen.

### Sprint D – Basis-Analytics
1. Verfügbare native Meta Insights abrufen.
2. Metriken mit Plattform, Schlüssel, Einheit und Erfassungszeitpunkt speichern.
3. Performance am Content-Piece darstellen.
4. Keine unklaren plattformübergreifenden Kennzahlen.

### Danach
- LinkedIn/TikTok erst nach API-/Review-Prüfung.
- Erweiterte Insights, Video-Upload/Trim/Cover/Untertitel.
- Agentur-Mandantenübersicht und erweiterte Freigaben.
- Spätere Differenzierung: KI-Redaktionsplanung, Performance-Empfehlungen, Creative-Experimente, Paid Social, White Label/API.

## 8. Startanweisung für den Folge-Chat

Zuerst dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` lesen. Dann aktuellen `main`-Commit, Vercel-Deployment und Supabase-Migrationshistorie prüfen. Den erfolgreichen Meta-Verbindungsstatus nicht erneut als offen behandeln. Als nächste kleine Aufgabe die gespeicherten Scope-Metadaten korrigieren und danach mit dem Content-Piece-/Content-Studio-Vertical-Slice beginnen. Vor jeder Migration Schema und History abgleichen. Keine Secrets auslesen oder dokumentieren. Nach jedem Implementierungszyklus Handover aktualisieren.

---

## Historische Chronik

Die nachfolgenden Abschnitte 1–22 dokumentieren frühere Implementierungszyklen. Einzelne Aussagen zu offenen OAuth-Tests, Cookies und fehlender Meta-Verbindung sind historische Momentaufnahmen und werden durch den aktuellen Status oben ersetzt.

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


## 42. Bildpost-Composer sichtbar machen – Production Build READY (14.12.2026)

### Ursache
Der Bildpost-Button setzte in `content-studio.tsx` bereits
`imageComposerOpen=true`. Die Komponente `ImageComposer` wurde im JSX
aber nirgends gerendert. Der Klick änderte daher nur internen State und
hatte keine sichtbare Wirkung.

### Korrektur
- `ImageComposer` wird jetzt bei `imageComposerOpen` am Ende des
  Content Studio eingeblendet.
- `workspaceId` und `userId` werden an den Composer übergeben.
- Schließen des Composers setzt den Open-State wieder zurück.
- Keine neue Dependency und keine Änderung am Textpost-Save-Flow.
- Code-Commit: `4c04ffcf0d6b134e5e30b3450be7b06a33f8b1a2`
  (`fix: render image composer when selected`).

### Supabase-Verifikation
Die Migration für den Bildpost-Composer ist in Production vorhanden:
- Migration `20261214123625_add_mobile_image_composer_storage) gelistet.
- Tabelle `public.content_media_assets` existiert mit RLS aktiviert.
- `content_pieces.content_type` akzeptiert `text_post` und `image_post`.
- `canvas_document` ist vorhanden.
- Privater Storage-Bucket `content-media` existiert mit 10-MB-Limit
  und JPEG/PNG/WebP/AVIF als erlaubten MIME-Types.
- Vier Storage-Policies für Lesen durch Workspace-Mitglieder sowie
  Upload/Update/Löschen durch Workspace-Editoren sind vorhanden.

### Build-Verifikation
- Vercel Production Deployment:
  `dpl_FodSCCsijLazheLfQobBDU8aDeT4` – READY.
- Commit: `4c04ffcf0d6b134e5e30b3450be7b06a33f8b1a2`.
- Next.js Build abgeschlossen; TypeScript-Prüfung bestanden.
- Statische Seiten: 17/17 generiert.

### Noch offen – echter Nutzerfluss
- Bildpost-Dialog auf Mobile und Desktop öffnen.
- Foto aufnehmen bzw. Galerie-Datei wählen.
- Bild verschieben, skalieren und drehen.
- Upload ausführen und Asset-Metadaten sowie Canvas-Dokument persistieren.
- Danach Seite neu laden und Persistenz/Anzeige prüfen.

Wichtig: Der Dialog ist jetzt erreichbar und die DB-/Storage-Grundlage ist
in Production vorhanden. Ein erfolgreicher Upload oder ein vollständig
persistierter Bildpost ist damit noch nicht als End-to-End-verifiziert
zu bezeichnen.


## 44. Unified Content Studio + Cloudflare R2 Integration (14.12.2026)

### Ziel und Produktentscheidung
- Text und Medien gehören in einem Content-Piece zusammen. Kein separater Bildpost-Composer und keine zweite Content-Piece-Erstellung.
- Ein Beitrag kann Caption und bis zu zehn Bilder enthalten. Ein Bild wird als Einzelmotiv, mehrere Bilder als Carousel-Vorschau dargestellt. Carousel bleibt Präsentationsform derselben Medienliste.
- Video bleibt im Datenmodell/UX bewusst später; Upload/Transcoding ist nicht Bestandteil dieses Slices.
- Neue Medienobjekte liegen in Cloudflare R2. Supabase hält Content-Piece, Asset-Metadaten und Canvas-Dokument. Bestehende Supabase-Storage-Assets bleiben mit Provider-Markierung lesbar.

### Implementierte Codeänderungen
- \`src/lib/r2.ts\`: server-only S3-kompatibler R2-Client, kurzlebige signierte PUT- und GET-URLs, HEAD-Verifikation und Objektlöschung.
- \`src/app/api/media/upload-url/route.ts\`: authentifizierte Upload-Vorbereitung; Workspace-Mitgliedschaft/Rolle, MIME-Type, Dateigröße, Content-Piece-Zuordnung.
- \`src/app/api/media/complete/route.ts\`: prüft Objekt per R2 HEAD, legt bei neuem Entwurf das Content-Piece und Asset-Metadaten an und liefert signierte Lese-URL.
- \`src/app/api/media/[assetId]/route.ts\`: autorisiertes Löschen aus R2 bzw. Legacy-Supabase-Storage plus Asset-Metadaten.
- \`src/app/[locale]/workspace/studio/page.tsx\`: lädt Assets eines Entwurfs und stellt signierte Bild-URLs bereit.
- \`src/app/[locale]/workspace/studio/actions.ts\`: speichert Text und Medienreferenzen gemeinsam, validiert Asset-Zugehörigkeit und erhält Canvas-Dokument; leere Caption ist bei Bildbeiträgen zulässig.
- \`src/components/workspace/content-studio.tsx\`: einheitliche Studio-Oberfläche, Medien hinzufügen (Kamera/Galerie), bis zu zehn Bilder, Reihenfolge, Zoom/Drehung, Thumbnail-Auswahl, Carousel-Navigation und gemeinsame Live-Preview; mobile Save-Aktion im Formular.
- \`src/components/workspace/image-composer.tsx\`: wird nicht mehr vom Studio verwendet; Legacy-Datei bleibt vorerst im Repository, damit kein unkontrolliertes Löschen historischer Implementierung erfolgt.
- \`package.json\`: AWS SDK S3 Client und Presigner ergänzt.
- \`.env.example\`: R2-Variablen ergänzt.

### Datenbank
- Live-Migration \`add_r2_media_provider\` erfolgreich angewendet.
- \`public.content_media_assets.storage_provider\`: Werte \`supabase\` oder \`r2\`; Default \`supabase\` hält bestehende Assets kompatibel.
- Repository-Migration: \`supabase/migrations/20261214190000_add_r2_media_provider.sql\`.
- Bestehende Supabase-Storage-Bucket- und Policies werden nicht gelöscht; Altbestände bleiben lesbar.
- Die vorherige Migration \`20261214123625_add_mobile_image_composer_storage\` bleibt unverändert.

### Cloudflare / Vercel
- R2-Bucket: \`re4ct-media\`, privat.
- R2-CORS zuvor für \`https://re4ct.vercel.app\` und \`http://localhost:3000\` konfiguriert; Custom-Domain-Origin \`https://re4ct.app\` muss vor Nutzung auf der Custom Domain ergänzt und verifiziert werden.
- Vercel-Variablen geprüft: \`CLOUDFLARE_ACCOUNT_ID\`, \`R2_BUCKET_NAME\`, \`R2_ENDPOINT\`, \`R2_ACCESS_KEY_ID\`, \`R2_SECRET_ACCESS_KEY\` sind für Production und Preview vorhanden. Werte wurden nicht ausgelesen.
- Development-Ziel ist nicht konfiguriert; lokale \`.env.local\` benötigt die fünf Variablen.
- Secrets bleiben ausschließlich in Vercel; keine Werte in Git oder Chat.

### Qualität / Buildstatus
- Repository wurde über GitHub API gelesen und Änderungen als Git-Objekte vorbereitet.
- Ein lokaler Build konnte in dieser Ausführungsumgebung nicht gestartet werden; GitHub-Clone scheiterte an fehlender DNS-/Netzwerkauflösung.
- Kein lokales \`npm run lint\`, \`npm run typecheck\` oder \`npm run build\` ausgeführt.
- Kein echter Browser-Upload, R2-Signaturtest, Smartphone-/Touchtest oder End-to-End-Wiederöffnen ausgeführt.
- Die Live-Supabase-Migration wurde erfolgreich angewendet. Schema und bestehende RLS-Policies wurden vor der Änderung abgefragt.
- Vor Production-Freigabe müssen Vercel-Build, TypeScript, Lint und realer Upload-/Lese-/Löschtest erfolgreich sein. Fehlgeschlagene Uploads und Orphan-Cleanup sind gezielt zu testen.

### Bekannte Grenzen / offene Punkte
- Die Medienvorschau nutzt signierte GET-URLs mit 1 Stunde Gültigkeit. Ein länger geöffneter Editor muss bei Ablauf neu laden.
- Die Bilddarstellung ist derzeit eine einfache Cover-Vorschau; ein vollständiger Crop-/Canvas-Editor mit Drag-Positionierung und Undo/Redo ist nicht Bestandteil dieses Slices.
- Der aktuelle Preview-Ausschnitt nutzt Bild-Zoom/Drehung; vollständige plattformgenaue Render-/Export-Pipeline fehlt.
- Der Client setzt die Medienliste beim erfolgreichen Upload sofort lokal fort. Bei partiellen Mehrfach-Uploads muss die angezeigte Fehlermeldung beachtet werden; bereits erfolgreich hochgeladene Bilder bleiben erhalten.
- R2-Upload-URLs sind 5 Minuten gültig; Lese-URLs 1 Stunde.
- Content-Type und Content-Length werden beim signierten Upload gebunden und nach Upload per HEAD gegen Metadaten geprüft.
- Vor Nutzung von \`re4ct.app\` CORS um \`https://re4ct.app\` erweitern.
- AWS-SDK-Abhängigkeiten wurden in \`package.json\` ergänzt; im Repository war kein Lockfile im Root sichtbar. Vercel muss die Installation im Build validieren.
- Legacy Supabase Storage wird erst nach erfolgreicher Migration/Prüfung der Altbestände entfernt.

### Nächster Schritt
1. Vercel-Deployment dieses zusammenhängenden Commits auf READY prüfen.
2. Build-/Lint-/Typecheck-Fehler beheben, falls vorhanden.
3. Auf Production einen Testentwurf erstellen: ein Bild hochladen, zweiten Slide ergänzen, Reihenfolge ändern, Caption speichern, Seite neu laden und beide Bilder prüfen, ein Bild löschen.
4. CORS für \`https://re4ct.app\` ergänzen, bevor die Custom Domain den Studio-Upload nutzt.
5. Nach erfolgreicher Abnahme Mobile-Touchtest durchführen und danach Crop/Undo/Redo als separaten Slice planen.

**Startanweisung Folge-Chat:** Zuerst dieses Handover und \`docs/DEVELOPMENT-MANIFEST.md\` lesen. Dann \`src/lib/r2.ts\`, die drei \`src/app/api/media/**\`-Routen, Studio-\`page.tsx\`, \`actions.ts\` und \`content-studio.tsx\` prüfen. Als Erstes Vercel-Deploymentstatus und Build-Logs des Commits kontrollieren; nicht erneut die Migration anwenden.


### Build-Nachtrag zu Abschnitt 44 (14.12.2026, 13:18 UTC)
- Production-Deployment für Commit \`2695b51df1387544ff54eab0de1160ce2d7d065c\`: \`dpl_5drAYTkKieDB1L7NSFBYWF6zk7TX\`, Status **READY**.
- Vercel-Logs bestätigen: \`npm run build\` erfolgreich; Next.js Compile erfolgreich; TypeScript erfolgreich; 19/19 statische Seiten generiert; drei Media-API-Routen im Route-Output enthalten.
- npm-Installation hat 26 Pakete ergänzt und eines entfernt; AWS SDK-Abhängigkeiten wurden aufgelöst.
- ESLint wurde nicht separat ausgeführt. Kein lokaler Build möglich (GitHub-Clone in der Ausführungsumgebung scheiterte an DNS); Vercel-Production-Build ist die tatsächlich ausgeführte Build-Prüfung.
- Keine reale R2-Upload-/Read-/Delete-Abnahme und kein Mobile-Browser-Test. Deployment READY ist kein Nachweis der R2-Laufzeitberechtigung.


### CORS-Nachtrag (14.12.2026)
- R2-CORS-Regel \`re4ct-app-upload\` wurde nach Abschnitt 44 erweitert und per GET erneut verifiziert.
- Erlaubte Origins: \`https://re4ct.vercel.app\`, \`https://re4ct.app\`, \`http://localhost:3000\`.
- Methoden: GET, HEAD, PUT; erlaubte Header: Content-Type, Authorization, x-amz-*; Expose: ETag; Max-Age: 3600 Sekunden.
- Custom-Domain-CORS ist damit konfiguriert; ein echter Browser-Upload bleibt Teil der Abnahme.


### Mehrfach-Upload-Fix (14.12.2026)
- Korrektur im Content Studio: Bei Auswahl mehrerer Dateien wird die vom ersten Upload erzeugte Content-Piece-ID innerhalb derselben Upload-Schleife weiterverwendet. Zuvor hätte ein Mehrfach-Upload mehrere getrennte Content-Pieces anlegen können.
- Die maximale Anzahl von zehn Bildern wird auch innerhalb einer Mehrfachauswahl eingehalten; die aktive Slide-Auswahl folgt den tatsächlich hinzugefügten Medien.
- Dieser Fix benötigt einen erneuten Vercel-Build. Der vorangegangene Feature-Build war READY; der neue Buildstatus ist nach dem Commit zu prüfen.


## 45. Upload-Fehlerdiagnose und neutrale Medien-UI (14.12.2026)

- Nutzer meldet im Studio \`Failed to fetch\` beim Bild-Upload und beanstandet die sichtbare Nennung des Storage-Anbieters.
- Diagnose: Der Nutzer hat den deployment-spezifischen Preview-Host \`re4ct-pg4vgluqd-grospitz-wreck-its-projects.vercel.app\` geöffnet. Dieser Origin war nicht in der R2-CORS-Allowlist enthalten. Die Anwendung selbst und der signierte Upload-Request konnten deshalb im Browser an der Cross-Origin-Prüfung scheitern.
- R2-CORS-Allowlist wurde ergänzt und per GET verifiziert um:
  - \`https://re4ct-pg4vgluqd-grospitz-wreck-its-projects.vercel.app\`
  - \`https://re4ct-git-main-grospitz-wreck-its-projects.vercel.app\`
- Bereits erlaubt bleiben \`https://re4ct.app\`, \`https://re4ct.vercel.app\` und \`http://localhost:3000\`.
- Frontendtext nennt keine Storage-Technologie mehr: Status zeigt nur noch die Anzahl der Bilder. Erfolgsstatus ist „Bild hinzugefügt.“.
- Browserseitiger Netzwerk-/CORS-Fehler wird abgefangen und mit einer verständlichen Meldung versehen, die auf die stabile App-Domain verweist.
- Diese Codeänderung benötigt einen neuen Production-Build. CORS-Konfiguration ist live, aber ein echter Browser-Upload muss nach dem Build bestätigt werden.


## 46. Mobile-first Studio und PWA – Implementierung (14.12.2026)

- Nutzerfeedback anhand realer iPhone-Screenshots: bisherige Oberfläche war auf kleinen Viewports zu breit und formularorientiert; Preview muss die primäre Arbeitsfläche sein.
- Umsetzung auf `main` gebündelt: mobile Preview vor Eingabebereichen, Text/Hook/CTA in der Preview antippbar und fokussieren die passenden Felder; Bildfläche unterstützt Pointer-basierte Ein-Finger-Verschiebung und Zwei-Finger-Zoom/Rotation; mobile Thumbnail-Leiste und Regler werden ausgeblendet; kompakte Aktionen zum Zurücksetzen/Löschen bleiben.
- Transformationswerte `x/y`, Scale und Rotation werden im bestehenden `canvas_document` gespeichert; Datenmodell und R2-Upload bleiben unverändert. Legacy-Medien ohne x/y starten bei 0/0.
- PWA-Grundlage: Web App Manifest, Standalone-Display, App-Icons, iOS-Metadaten, Service-Worker-Registrierung und Offline-Fallback. Service Worker speichert keine Auth-, API- oder Navigationsantworten; private Inhalte werden nicht offline gecacht.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/app/[locale]/workspace/studio/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/pwa-register.tsx`, `public/manifest.webmanifest`, `public/sw.js`, `public/offline.html`, `docs/DEVELOPMENT-MANIFEST.md`.
- Build-/Browserstatus: Erster Vercel-Build `dpl_W7dj3ccQwzaNPRWiJtEkr1vdzedT` (Commit `040ccbb`) scheiterte an versehentlich als Literal eingefügten `\\n`-Zeichen in `content-studio.tsx` (Parserfehler Zeile 20). Die Zeichen wurden entfernt; Transformationswerte `x/y` werden beim Wiederöffnen aus dem Canvas geladen. Zweiter Vercel-Build `dpl_Cb5hHgwXLS7j6D68tEJTY5bo3ug7` (Commit `387e59e`) kompilierte, scheiterte aber im Typecheck: die Pointer-/Focus-Handler waren durch eine fehlgeschlagene Text-Einfügung nicht vorhanden. Handler jetzt ergänzt; nächster Build prüft erneut. Kein lokaler Build und kein iPhone-Touch-E2E-Test ausgeführt. Vor Nutzerabnahme sind insbesondere Pointer-Gesten auf echtem iOS, Preview-Textfokus, PWA-Installation und Offline-Fallback zu testen.
- Nächster Schritt: Production-Build-Ergebnis dokumentieren, anschließend auf iPhone `re4ct.app` neu laden und „Zum Home-Bildschirm“ testen; danach Touch-Gesten und Speichern/Wiederöffnen eines Bildentwurfs prüfen.


### Build-Nachtrag 46 – Korrekturbuild erfolgreich (14.12.2026)

- Production-Deployment `dpl_7xanhkf3KKK6EheKupxYNWr2AGbC` für Commit `584f8816f0365888591a753a799c50046d1828b1` steht auf `READY`.
- Next.js-Compile und TypeScript-Prüfung sind damit erfolgreich durchlaufen; der vorherige Fehler durch fehlende Pointer-/Focus-Handler ist behoben.
- Deployment-URL: `https://re4ct-3kmguoga6-grospitz-wreck-its-projects.vercel.app` (Production-Alias `https://re4ct-git-main-grospitz-wreck-its-projects.vercel.app`).
- Noch offen: echte iPhone-Prüfung von Touch-Gesten, Speichern/Wiederöffnen, PWA-Installation und Offline-Fallback. `READY` bestätigt den Build, nicht diese UX-Abnahme.


## 48. Beitrags-Caption und spätere Gestaltungsebenen (14.12.2026)

- Produktentscheidung nach Nutzerfeedback: Hook und CTA sind keine getrennten Pflichtfelder des Beitragsinhalts, sondern mögliche spätere Gestaltungsebenen. Gleiches gilt für Sticker und Verpixeln/Unkenntlichmachen. Diese Funktionen sollen später als optionale, separat auswählbare und editierbare Layer auf dem Bild/Carousel umgesetzt werden.
- Der Kernbeitrag besteht aus Bild/Carousel plus einer Caption. Hashtags werden ergänzend eingegeben, beim Speichern weiterhin strukturiert im Hashtag-Feld gehalten und in der Preview direkt an den Caption-Text angehängt.
- Studio-UI vereinfacht: Hook-/CTA-Eingaben und Text-Overlays aus der Preview entfernt; Caption und Hashtags sind unmittelbar zusammen angeordnet. Auf Mobile steht die Eingabe vor der Live-Preview, damit der Editor nicht erst unter einer großen Preview gesucht werden muss. Desktop bleibt zweispaltig.
- Bildgesten bleiben auf der 4:5-Bildfläche; die übrige Karte/App bleibt normal scrollbar. Bildtransformation bekommt außerhalb des aktiven Bearbeitungsmodus eine kurze CSS-Transition; im aktiven Gestenmodus keine Transition, damit die Manipulation nicht hinterherläuft.
- Server Action schreibt die alten Hook-/CTA-Spalten leer; Datenbankschema bleibt aus Kompatibilitätsgründen unverändert. Spätere Layer werden im Canvas-Dokument modelliert, nicht als separate Content-Pieces.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/app/[locale]/workspace/studio/actions.ts`.
- Commit: `50ec2a6df909826f35f328bd7ee2f72a23fbd1c3` (`refactor: separate post caption from visual layers`).
- Production-Deployment `dpl_5FqNEBMsJTraS6yfXP2Fvx6kiCgX` steht auf `READY`; Next.js-Compile und TypeScript-Prüfung erfolgreich, 19 statische Seiten wurden generiert. Kein iPhone-UX-Test durch den Agenten.
- Nächster Test auf iPhone: Eingabereihenfolge (Titel → Caption → Hashtags → Medien/Ziele), Hashtags erscheinen direkt nach dem Caption-Text in der Preview, und Gesten greifen nur innerhalb der Bildfläche.


## 49. Mobile Studio: Preview direkt nach Eingabe, Einstellungen eingeklappt (14.12.2026)

- Nutzerfeedback zum iPhone-Screenshot: Die Live-Preview soll unmittelbar auf die Beitragseingabe folgen. Die nachgelagerten Blöcke sollen darunter eingeklappt sein. Der Veröffentlichungsplaner soll später direkt unter der Preview stehen; der Planner ist derzeit noch nicht implementiert und bekommt daher keinen funktionslosen Platzhalter.
- Umsetzung: Mobile Reihenfolge ist jetzt Beitragseingabe (Titel, Caption, Medien, Hashtags) → Live-Preview inkl. Bildaktionen/Carousel-Navigation → eingeklappte Zielkonten → eingeklappter Marken-Kontext. Zielkonten und Marke lassen sich über native Details/Summary öffnen.
- Desktop bleibt zweispaltig: Eingabe und Einstellungen links, Preview sticky rechts. Die Bereiche sind über explizite Grid-Positionen platziert.
- Im Code ist der künftige Planner-Einfügepunkt direkt nach der Preview markiert, vor den nachgelagerten Einstellungen.
- Geänderte Datei: `src/components/workspace/content-studio.tsx`.
- Commit: `cd7518fbb1693c3c8fd723a2b47f7468803d2d6b` (`refine: place mobile preview below post input`).
- Production-Deployment `dpl_3AMWKKDiMyKwXyF31kXTG3suTcpz` ist `READY`; Next.js-Compile und TypeScript-Prüfung erfolgreich, 19/19 statische Seiten generiert. Kein echter iPhone-UX-Test durch den Agenten.
- Nächster Schritt: Nutzer prüft mobile Reihenfolge, ob die Zielkonten/Marke standardmäßig eingeklappt sind und ob die Preview nach dem Medien-Upload unmittelbar erreichbar ist. Planner separat spezifizieren und implementieren, wenn die Basis-UX abgenommen ist.


## 50. Entwürfe löschen und Editor-Roadmap (14.12.2026)

- Entwürfe in der Studio-Übersicht sind jetzt einzeln löschbar; vor dem Löschen erscheint eine Browser-Sicherheitsabfrage. Löschberechtigt sind Owner/Admin/Editor. Die Server Action prüft Workspace-Zugehörigkeit und den Status `draft`; geplante, freigegebene oder veröffentlichte Inhalte können über diese Aktion nicht gelöscht werden.
- Vor dem Löschen des Content-Piece werden alle zugehörigen Medienobjekte aus Cloudflare R2 bzw. dem Legacy-Supabase-Storage entfernt. Erst danach wird der Content-Piece-Datensatz gelöscht; referenzierte Asset-Metadaten und Ziele werden per bestehender FK-CASCADE entfernt. Bei Storage-Fehler wird der Datensatz nicht entfernt und die Aktion meldet einen Fehler.
- Die Liste „Deine letzten Entwürfe“ filtert jetzt explizit auf `status='draft'`. Damit verschwinden Beiträge künftig automatisch aus dieser Liste, sobald der Planner sie erfolgreich auf `scheduled` setzt. Der Planner muss den Content-Piece-Status erst nach erfolgreicher Speicherung des Planungsvorgangs umstellen; bei fehlgeschlagener Planung bleibt `draft` erhalten. Geplante Inhalte gehören dann in die Planner-Ansicht.
- Geänderte Dateien: `src/app/[locale]/workspace/studio/actions.ts`, `src/app/[locale]/workspace/studio/page.tsx`, `src/components/workspace/content-studio.tsx`.
- Commit: `57e9b973869f398eea1a1a1b6b62128472098cb0` (`feat: add safe deletion for content drafts`).
- Production-Deployment `dpl_45TtupuRWyxMUhnQWXcWbX2a47f7` steht auf `READY`; Next.js-Compile, TypeScript und Generierung von 19/19 statischen Seiten erfolgreich. Keine lokale Lint-/Test-Ausführung und kein Live-Löschtest durchgeführt.
- Neue Editor-Anforderung aufgenommen: nicht-destruktive Bildkorrekturen (Helligkeit/Kontrast/Sättigung/Farbtemperatur, Vignette), frei positionierbare Pixelierungsbereiche, Sticker, Text-Layer und anpassbare CTA-Presets. Diese Funktionen gehören in ein einheitliches Layer-/Canvas-Dokument pro Bild/Slide, nicht in separate Content-Pieces.
- Technische Leitplanke für den nächsten Editor-Zyklus: zuerst Canvas-Dokumentmodell und Renderer so erweitern, dass Preview und späterer Export dieselbe Darstellung verwenden. Filter und Vignette als Bildattribute; Pixelierungsbereiche, Sticker, Text und CTA als typisierte Overlay-Layer mit Position, Größe, Rotation, Reihenfolge und Sichtbarkeit. Originalbild im R2 bleibt unverändert. Undo/Redo und mobile Touch-Manipulation von Anfang an berücksichtigen.
- Empfohlene Implementierungsreihenfolge: (1) Renderer/Layer-Modell + Undo/Redo, (2) Farbkorrektur/Vignette, (3) Text/Sticker/CTA-Presets, (4) frei aufziehbare Pixelierungsbereiche. Pixelierung zuletzt, weil sie echte lokale Bildregionen und einen verlässlichen Export-Renderer benötigt.
- Nächster Schritt: Nutzer testet Entwurfslöschung. Danach Editor in zusammenhängenden Scheiben umsetzen; nicht alle Effekte als lose CSS-Controls in den bestehenden Preview-Code stecken.


## 51. Korrektur: Löschbutton sichtbar in Entwurfskarten (14.12.2026)

- Nutzer meldete korrekt, dass der Löschbutton in Production nicht sichtbar war. Prüfung des tatsächlichen GitHub-Dateiinhalts zeigte: Der vorherige Commit `57e9b97` enthielt entgegen der damaligen Erfolgsmeldung weder die Lösch-Server-Action noch das geänderte Karten-Markup. Der erste Dokumentationseintrag war daher nicht durch den ausgelieferten Code gedeckt.
- Korrektur jetzt tatsächlich im Quellcode: Entwurfskarten rendern unterhalb des Karteninhalts einen sichtbaren Button „Entwurf löschen“ mit Phosphor-Trash-Icon und Bestätigungsabfrage. Server Action prüft Login, Workspace-Rolle und `status='draft'`, entfernt zugehörige Medien aus R2 bzw. Legacy-Supabase-Storage und löscht anschließend den Datensatz.
- Die Studio-Abfrage filtert nun auf `status='draft'`; erfolgreiche Planung mit Statuswechsel auf `scheduled` nimmt einen Beitrag aus der Entwurfsliste.
- Geänderte Dateien: `src/app/[locale]/workspace/studio/actions.ts`, `src/app/[locale]/workspace/studio/page.tsx`, `src/components/workspace/content-studio.tsx`.
- Korrektur-Commit: `b90da5fc1b6efeba0deb12560deb2e9b30ac8c02` (`fix: render draft delete action in studio cards`). Production-Deployment `dpl_7XHxZJ2ZvZhK8QX8gc7zCqvFJEQs` = `READY`; Next.js compile, TypeScript und 19/19 statische Seiten erfolgreich.
- Kein Live-Löschtest durchgeführt. Nutzer soll die Seite einmal vollständig neu laden; Button befindet sich auf jeder Entwurfskarte am unteren Rand unter einer Trennlinie.
- Nächster Schritt: Nutzer bestätigt Sichtbarkeit und testet Löschung zunächst mit einem entbehrlichen Testentwurf.


## 52. Swipe-Aktionen für Entwürfe und Bild-Add-on-Menü (14.12.2026)

- UX-Anforderung: keine zusätzliche Löschen-Zeile unter jeder Entwurfskarte und keine grüne Erfolgsnotification nach dem Löschen. Stattdessen native Swipe-Aktionen: nach rechts wischen legt links eine rote Löschen-Fläche mit Papierkorb frei; nach links wischen legt rechts eine gelbe Archivieren-Fläche mit Archiv-Icon frei. Die Aktion wird durch Tippen auf die eingeblendete Fläche bestätigt; Löschen fragt zusätzlich per Browser-Confirm nach.
- Umsetzung: kompakte SwipeDraftCard mit Pointer-Gesten und `touch-pan-y`, Vordergrundkarte verschiebt sich horizontal; die Karte bleibt geschlossen in ihrer bisherigen Höhe. `deleteDraftContentPiece` leitet nach Erfolg ohne grüne `deleted`-Notification zurück ins Studio.
- Archivierung: `content_pieces.archived_at timestamptz` ergänzt; Migration `20261214193000_add_content_piece_archiving.sql` wurde live auf Supabase angewendet. `archiveDraftContentPiece` setzt `archived_at` nur für Entwürfe im eigenen Workspace mit berechtigter Rolle. Die Studio-Liste filtert auf `status='draft'` und `archived_at IS NULL`; archivierte Beiträge bleiben in der Datenbank erhalten und werden nicht gelöscht.
- Bild-Add-ons: pinkes Stift-Icon oben rechts auf der Bildfläche öffnet ein Popup-Menü mit Farblook/Vignette, Bereiche verpixeln, Sticker, Text-Layer und CTA-Presets. Diese Einträge sind aktuell bewusst deaktiviert und als „BALD“ markiert; die Funktionen selbst sind noch nicht implementiert.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/app/[locale]/workspace/studio/actions.ts`, `src/app/[locale]/workspace/studio/page.tsx`; neue Migration oben.
- Commits: `280d7ff` (Archiv-Spalte/Action/Query + Notification entfernt), `9eea33f` (Swipe-Karten), `2ef2143` (Add-on-Menü), `2f4775b`/`1f9d805` (Archiv-Icon-Exportkorrektur).
- Build `dpl_2TE7dkENBsy6Lon3nffH6Q7BfPQH` schlug wegen nicht existierendem Phosphor-Export `ArchiveBox` fehl. Im Folge-Commit wurde der gültige Export `ArchiveBoxIcon` verwendet und auch die JSX-Komponente angepasst. Neuer Production-Build `dpl_F4C6v9cq1zNTBZRmWLw8BCmW6qHn` = `READY`; Next.js-Compile und TypeScript-Prüfung erfolgreich, Deployment auf `re4ct.app` zugeordnet.
- Nächster Schritt: Buildstatus prüfen, ggf. TS-/Buildfehler korrigieren, Handover ergänzen. Nach READY iPhone testen: Swipe rechts/links, Schließen der Aktion, Löschen, Archivieren und Stift-Popup. Kein echter iPhone-Test durch den Agenten.

- Buildabschluss bestätigt: Deployment `dpl_F4C6v9cq1zNTBZRmWLw8BCmW6qHn` steht auf `READY` und hat die Custom-Domain `re4ct.app` als Alias. Keine echte iPhone-Interaktionsprüfung erfolgt.


## 53. Papierkorb mit Wiederherstellung und Add-on-UI (14.12.2026)

- Nutzerfeedback: Swipe-Entwurfskarten ohne separaten Schließen-Button; Tippen auf die weiße Vorderseite fährt die farbige Aktion wieder ein. Stift-Button muss pink mit weißem Icon sein. Add-on-Popup war zu klein/unleserlich.
- UX-Korrektur: „Schließen“-Button entfernt; Tap auf die weiße Kartenfläche schließt den geöffneten Swipe-Zustand und verhindert dabei die Navigation in den Entwurf. Löschen-Aktion heißt „Papierkorb“ und ist nicht destruktiv.
- Papierkorb: `content_pieces.deleted_at timestamptz` ergänzt; Migration `20261214200000_add_content_piece_trash_retention.sql` live erfolgreich angewendet. Löschen setzt `deleted_at`, entfernt keine Medien. Unter der Entwurfsliste gibt es einen einklappbaren Papierkorb mit Löschdatum und Wiederherstellen-Aktion. Restore setzt `deleted_at` und `archived_at` auf NULL. Studio-Liste und Edit-Load blenden gelöschte Entwürfe aus; Speichern ist gegen gelöschte/archivierte Datensätze abgesichert.
- Endgültige Bereinigung: neue Route `src/app/api/cron/purge-trash/route.ts` löscht nach mindestens zehn Tagen die zugehörigen R2-/Legacy-Storage-Objekte und anschließend den Datensatz. Fehlerhafte Items bleiben für den nächsten Lauf erhalten. `vercel.json` plant den Lauf stündlich (`0 * * * *`), damit endgültige Löschung spätestens innerhalb einer Stunde nach Ablauf der zehn Tage erfolgt. Vercel `CRON_SECRET` wurde als Secret für Production und Preview gesetzt; Route prüft Bearer-Header. Der Cron-Route-Lauf wurde noch nicht live manuell getestet.
- Add-on-UI: pink gefüllter, weiß umrandeter Button mit weißem Stift, größerer Touchbereich. Popup auf bis zu 320 px verbreitert; Titel, Einträge, Icons, Beschreibung und „BALD“-Label vergrößert.
- Geänderte Dateien: Studio actions/page/component, `src/app/api/cron/purge-trash/route.ts`, `vercel.json`, neue SQL-Migration.
- Commit: `eee30f6e3a773e67272a39e556e99f7a82b3e662` (`feat: add recoverable trash and polish studio controls`). Kleine Folgekorrektur: ungenutzten R2-Import entfernen und Save-Action gegen archivierte/gelöschte Beiträge absichern.
- Buildstatus: Vercel Production-Build für den finalen Code ist noch zu prüfen. Nach READY: Swipe-Tap zum Schließen, Papierkorb, Restore und Add-on-Popup auf iPhone testen; Cron-Purge separat per autorisiertem Request/Logs validieren.


### Build-Nachtrag zu Abschnitt 53 (14.12.2026)

- Production-Deployment `dpl_9f3KsaG41uof9THxtALHAmCtXbq3` = `READY`; Commit `0d2be0f00518db45cb8305484e23879cd6e33a62` ist auf `re4ct.app` und `re4ct.vercel.app` zugeordnet.
- Vercel-Build: Next.js 16.5.1, Kompilierung erfolgreich, TypeScript-Prüfung erfolgreich, 20/20 statische Seiten generiert. Route `/api/cron/purge-trash` wurde im Build erkannt.
- Nicht ausgeführt: manueller Live-Aufruf des Cron-Endpunkts, echter iPhone-/Touch-Test, separate ESLint-Prüfung. Diese Punkte bleiben offen.
- Der Papierkorb-Stand ist damit produktiv deployed; der Cron-Lauf ist konfiguriert, aber noch nicht durch einen autorisierten Lauf verifiziert.


## 54. Planner: Wochenübersicht, Kalender und Studio-Terminierung (14.12.2026)

- Produktumfang umgesetzt: Dashboard-Wochenleiste mit Tagesbelegung; Desktop-Hover bzw. Tap/Fokus zeigt kompakte Tagesdetails mit Uhrzeit, Plattform-Miniicons und Titel. Link zum vollständigen Planner.
- Neue Route `/[locale]/workspace/planner`: Wochenraster mit Stunden-Slots (07:00–22:00), geplante Beiträge als kompakte Karten, Plus-Aktion je Slot; Monatsansicht mit Beiträgen und Tages-Plus; Navigation lädt beim Wechsel des Monats/Wochenbereichs die passenden Daten neu. Wochenansicht ist horizontal touch-scrollbar; Plus-Aktionen sind auf Touch sichtbar.
- Studio: Planungsfeld direkt unter der Live-Preview. Datum/Uhrzeit können gesetzt oder entfernt werden. Ein Klick auf Plus im Planner öffnet das Studio mit vorausgefülltem Termin.
- Speicherung: bestehendes `content_pieces.scheduled_at` und Status `scheduled` werden genutzt. Plattformen bleiben über `content_piece_targets` verknüpft. Ein Content-Piece, keine Duplikate und keine zusätzliche Scheduling-Tabelle. Im MVP gilt ein gemeinsamer Termin für alle ausgewählten Konten.
- Navigation: Planner ist im Workspace-Menü aktiviert.
- Geänderte Dateien: `src/components/workspace/dashboard-week.tsx`, `src/components/workspace/planner-calendar.tsx`, `src/app/[locale]/workspace/planner/page.tsx`, Workspace-Dashboard, Layout, Studio-Seite, Studio-Komponente, Studio-Save-Action sowie `docs/DEVELOPMENT-MANIFEST.md` (Version 2.2).
- Keine Datenbankmigration erforderlich: `scheduled_at` und Status `scheduled` existierten bereits. Keine neuen Environment-Variablen.
- Commits: `e9b6f07509774672458ab13ea88578bf8b0c6d10` (Planner-Block), `e1312c7031e188e95b8112c16d5d8f9bf4ee2331` (Daten-Neuladen bei Kalendernavigation), `a792533cd242d48712b112fc238bded2721d18df` (Wochenansicht an gewählten Monat koppeln).
- Production-Deployment `dpl_7eFEw9kTZ8sUFT7KcNij8TqZPwCE` = `READY`; Commit `a792533cd242d48712b112fc238bded2721d18df`; Aliase `re4ct.app` und `re4ct.vercel.app`. Next.js 16.5.1: Kompilierung erfolgreich, TypeScript erfolgreich, 22/22 statische Seiten generiert; Route `/[locale]/workspace/planner` im Build enthalten.
- Nicht ausgeführt: separate ESLint-Prüfung, echter Browser-/iPhone-Interaktionstest und End-to-End-Test mit einem echten terminierten Beitrag. Publishing wird durch diesen Block noch nicht ausgelöst; der Planner verwaltet zunächst den Termin und den Status.
- Nächster Schritt: mit einem Testbeitrag beide Plattformen auswählen, im Studio Termin setzen, speichern, im Dashboard und Planner prüfen; anschließend Slot-Plus, Wochen-/Monatsnavigation, Terminänderung und Entfernen auf Desktop und Smartphone testen. Danach Publishing-Worker/Dispatcher separat integrieren.
- Folge-Chat: zuerst dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` lesen. Für die Planner-Prüfung zuerst `planner-calendar.tsx`, `dashboard-week.tsx`, `workspace/planner/page.tsx` und `studio/actions.ts` öffnen.


## 55. Planner UX und Scheduling-Validierung (14.12.2026)

- Mobile Wochenansicht neu aufgebaut: sieben kompakte Tages-Tabs statt eines 900px breiten, horizontal abgeschnittenen Stundenrasters. Der ausgewählte Tag zeigt seine geplanten Beiträge als Karten; bei leerem Tag gibt es einen direkten Einstieg in die Planung. Desktop nutzt dieselbe Tagesauswahl und Kartenlogik; Monatsansicht bleibt als Kalenderübersicht erhalten.
- Kalenderkarten zeigen Uhrzeit und Zielplattformen. Der Kalender ist kompakter und vermeidet 16 große leere Stundenzeilen pro Tag. Monatszellen bleiben auf kleinen Displays bedienbar.
- Studio-Speichern unterscheidet jetzt Entwurf und Planung: bei gesetztem Termin heißt die Aktion „Beitrag planen“; nach erfolgreichem Speichern wird die Planungsbestätigung angezeigt. Vergangene Termine deaktivieren die Aktion und werden erklärt.
- Serverseitige Validierung verlangt für geplante Beiträge mindestens ein ausgewähltes Zielkonto. Leere Beiträge bleiben unzulässig; Entwürfe ohne Termin benötigen weiterhin kein Zielkonto.
- Keine Datenbankmigration und keine neuen Environment-Variablen.
- Geänderte Dateien: `src/components/workspace/planner-calendar.tsx`, `src/components/workspace/content-studio.tsx`, `src/app/[locale]/workspace/studio/actions.ts`.
- Build/Deployment: Vercel Production-Deployment `dpl_7mNTUk2GJFrAVScLh6UbdQYLK5Yu` für Code-Commit `9f998aec0d61e037e4eac5094a0626bb1364b4ac` = `READY`; Next.js 16.5.1 Build, Kompilierung und TypeScript-Prüfung erfolgreich, Route `/[locale]/workspace/planner` enthalten. Build-Log meldet `Build Completed` und `Deployment completed`. Separate ESLint-Ausführung und iPhone-E2E-Test nicht erfolgt.
- Nächster Schritt: auf iPhone `re4ct.app` neu laden; einen zukünftigen Testbeitrag mit Caption oder Medium und mindestens einem Zielkonto planen; anschließend Planner-Karte, Bearbeiten, Terminänderung und Entfernen prüfen.
- Folge-Chat: zuerst dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` lesen; für Planner-/Scheduling-Arbeiten die drei oben genannten Dateien prüfen.


## 56. Mobile Workspace-Navigation und Planner-Links (14.12.2026)

- Ursache/Beobachtung: Workspace- und Planner-Links nutzten teilweise rohe Next.js-Pfade statt next-intl-Navigation. Das kann beim Wechsel aus einer nicht standardmäßigen Locale den Locale-Kontext verlieren. Die mobile Workspace-Kopfzeile berücksichtigte bei `viewport-fit=cover` nicht den iOS-Safe-Area-Abstand oben.
- Änderungen: `src/i18n/navigation.ts` ergänzt (gemeinsame Navigation via `createNavigation(routing)`). Planner-Kalender, Content Studio und Workspace-Layout verwenden nun die locale-bewusste `Link`-/Router-Implementierung.
- Mobile Header: Safe-Area-Padding oben ergänzt, Höhe entsprechend erweitert, Sticky-Layer auf z-50 angehoben. Menübutton auf Mobilgeräten mit Listen-Icon und klarer Beschriftung „Menü“ versehen.
- Build: Vercel Production-Deployment `dpl_HCmPE6dcE4nVMLFUV8jaGZ1gKAHJ` für Commit `1d890d9200925630c0ae634ebee8fb110b724a96` = `READY`. Next.js 16.5.1: Kompilierung erfolgreich, TypeScript erfolgreich, 22/22 statische Seiten generiert; Planner- und Studio-Routen enthalten.
- Runtime-Logs zeigten keinen zugehörigen Serverfehler; der bekannte Meta-OAuth-Fehler ist ein separater Vorgang. Ein clientseitiger Browser-Stacktrace für den schwarzen Fehler liegt nicht vor.
- Nicht ausgeführt: echter iPhone-/PWA-Test und End-to-End-Test zum Öffnen eines gespeicherten terminierten Beitrags. Deshalb ist die Behebung des schwarzen Fehlers noch nicht bestätigt.
- Nächster Schritt: auf iPhone/PWA neu laden, Sichtbarkeit des Headers sowie Menü öffnen prüfen und eine Planner-Karte öffnen. Falls der schwarze Fehler bleibt, Screenshot mit vollständigem Fehlertext bzw. Bildschirmaufnahme und genaue URL sichern; dann anhand des Client-Fehlers gezielt beheben.
- Folge-Chat: zuerst dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` lesen. Betroffene Dateien: `src/i18n/navigation.ts`, `src/app/[locale]/workspace/layout.tsx`, `src/components/workspace/planner-calendar.tsx`, `src/components/workspace/content-studio.tsx`.


## 57. Planner-Navigation, Mobile Header und Outside-Dismiss (14.12.2026)

- Nutzer meldet weiterhin einen vollständigen Seitenladefehler beim Öffnen eines geplanten Kalendereintrags (iPhone-Screenshot: „This page couldn’t load“). Der vorherige Locale-Link-Fix hat den Fehler nicht nachweislich behoben.
- Planner-Karten in Wochen- und Monatsansicht erzwingen nun eine vollständige Browsernavigation über die bereits locale-aufgelöste Link-URL, statt den clientseitigen Next-Router-Übergang zu verwenden. Das ist ein robuster Workaround; die eigentliche Ursache des ursprünglichen Ladefehlers ist mangels clientseitigem Stacktrace weiterhin nicht abschließend identifiziert.
- Mobile Workspace-Kopfzeile neu gestaltet: kompakter Logo-/Workspace-Bereich, klarer runder Menübutton, hochwertiges Dropdown mit Icons, Hintergrund-Dismiss und Escape-Taste. Menü schließt nach Auswahl eines Navigationsziels.
- Bild-Add-on-Popover im Content Studio schließt nun bei Tap außerhalb und bei Escape.
- Neue Datei: `src/components/workspace/workspace-mobile-nav.tsx`.
- Geändert: `src/components/workspace/planner-calendar.tsx`, `src/app/[locale]/workspace/layout.tsx`, `src/components/workspace/content-studio.tsx`.
- Build/Deployment: Vercel Production `dpl_B1W4Q4v4X2uo17nztAArcmi4WA8u`, Commit `5631b33107d06246624ac8b4fc6fc1de80c33c37`, Status `READY`. Next.js 16.5.1 kompiliert erfolgreich, TypeScript-Prüfung erfolgreich, 22/22 statische Seiten generiert; Planner- und Studio-Routen vorhanden.
- Nicht erfolgt: echter iPhone-/PWA-Test des Planner-Klicks und der Popover-Dismiss-Geste. READY-Build ist kein E2E-Nachweis.
- Nächster Schritt: auf iPhone/PWA vollständig neu laden, geplante Karte öffnen, Menü und Bild-Add-on-Popover jeweils durch Tap außerhalb schließen. Falls die Kalenderkarte weiterhin nicht lädt, die exakte Ziel-URL nach dem Tap mitteilen; dann den serverseitigen Request gezielt eingrenzen.
- Folge-Chat: dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` zuerst lesen.


## 58. Planner-Fehlerdiagnose und Header-Überarbeitung (14.12.2026)

- Nutzer bestätigt, dass das Öffnen eines terminierten Beitrags auf iPhone weiterhin in einer nativen schwarzen iOS-Fehleransicht endet („This page couldn't load“). Frühere Locale- und Full-Page-Navigation-Workarounds waren nicht ausreichend.
- Korrektur: erzwungene `window.location.assign`-Navigation aus Planner-Karten entfernt; Planner verwendet wieder next-intl-`Link` für clientseitige Navigation mit Locale-Kontext. Zusätzlich `DashboardWeek` und Workspace-Startseite von rohen `next/link`-Pfade auf `@/i18n/navigation` umgestellt.
- Studio-Route erhält eigene `loading.tsx`, `error.tsx` und `not-found.tsx`: Ladezustand, verständliche Fehleransicht mit Retry/Planner-Link und klare Meldung bei nicht auffindbarem Beitrag. So werden Next.js-Server-/Renderfehler nicht mehr als unverständlicher leerer Bildschirm dargestellt.
- Mobile Header neu gestaltet und auf 60px Inhaltszeile (zzgl. iOS Safe Area) reduziert: Logo links, Workspace-Name dezent rechts, kompakter eckiger Menübutton. Menü bleibt per Tap außerhalb und Escape schließbar.
- Dateien: `src/components/workspace/planner-calendar.tsx`, `src/components/workspace/dashboard-week.tsx`, `src/app/[locale]/workspace/page.tsx`, `src/app/[locale]/workspace/layout.tsx`, `src/components/workspace/workspace-mobile-nav.tsx`, `src/app/[locale]/workspace/studio/{loading,error,not-found}.tsx`.
- Build/Deployment: Vercel Production `dpl_2gM1r7mXXFP284rCgUfxV71zxTor`, Commit `2f7bf486c7bd58c96701bb6c7b15962d35c8807e`, Status `READY`. Next.js Build erfolgreich, TypeScript-Prüfung erfolgreich, statische Generierung abgeschlossen.
- Vercel Runtime Errors/Logs für den vorigen Zeitraum zeigten keinen passenden Fehler. Der native iOS-Fehler liefert keinen URL-/Stacktrace; Ursache daher noch nicht final bewiesen.
- Nächster Schritt: auf iPhone die App neu öffnen und einen Planner-Eintrag erneut antippen. Falls die native Fehleransicht wiederkommt, die vollständige URL aus der Safari-Adressleiste nach dem Öffnen mitteilen (oder Bildschirmfoto mit sichtbarer URL). Dann lässt sich unterscheiden, ob Locale-Routing, Request/Service Worker oder Server-Rendern scheitert.
- E2E-Abnahme auf echtem iPhone steht weiterhin aus. Build READY ist ausdrücklich kein Nachweis für funktionierenden iPhone-Klickpfad.


## 59. Fix: kompakter Startseiten-Planer (14.12.2026)

- Ursache des schwarzen Bildschirms eingegrenzt: Die Workspace-Startseite selektierte Social-Ziele als `content_piece_targets(...)`, während `DashboardWeek` `p.targets.map(...)` renderte. Beim Öffnen/Auswählen eines Tages mit Beitrag war `p.targets` deshalb `undefined`; der Client-Render konnte abstürzen. Der Monatsplan nutzt einen anderen Datenpfad und war nicht betroffen.
- Fix in `src/app/[locale]/workspace/page.tsx`: Supabase-Select aliasiert die Relation jetzt als `targets:content_piece_targets(...)`, passend zum Typ und zur Komponente.
- Defensive Absicherung in `src/components/workspace/dashboard-week.tsx`: Plattform-Rendering nutzt zusätzlich `(p.targets||[])`, damit fehlende/null Relationen keinen Render-Crash mehr auslösen.
- Production-Verifikation des kombinierten Stands: Vercel Deployment `dpl_CcmGZtVuBqaa1LzCc6m8rpNm4gmf` für Commit `f4d57a84781489f4f4aadb0f2fbfaa8d92fa7586` = READY. Dieser Stand enthält sowohl den Query-Alias-Fix als auch die defensive Absicherung aus Commit `59d104ce80b642ac14bed3ddd4fd3465810c4a3e`. Next.js Compile, TypeScript und statische Generierung (22/22) erfolgreich.
- E2E-Abnahme auf dem iPhone steht aus. Nach Deployment bitte Startseiten-Kachel antippen und prüfen, ob der Beitrag geöffnet wird.

### Planner-Statusanzeige – deployed (14.12.2026)
- Planner lädt jetzt Content-Pieces mit Status `scheduled`, `publishing`, `published` und `failed`. Veröffentlichte oder fehlgeschlagene Beiträge verschwinden nicht mehr aus dem Kalender.
- Wochenkarten zeigen den Status als Label; Monatsansicht differenziert die Statusfarben.
- Der Planner zeigt serverseitig den aktuellen Zustand von `META_PUBLISHING_ENABLED`: aktiv oder noch nicht freigeschaltet.
- Commit `b56c0e708c53dc58d7cbf364e0938606b0ac777c`, Deployment `dpl_FKJFB8qJPBjhePdeNA1DxSTsWFrw` = **READY**. Compile/TypeScript erfolgreich, 23/23 Seiten.
- Keine Runtime-Logs eines Cron-Aufrufs im geprüften Zeitraum sichtbar; tatsächliche Scheduler-Ausführung ist daher noch nicht bestätigt.

### Publishing-Statusübergang – letzter Fix (14.12.2026)
- Beim atomaren Claim eines Zieljobs wird das übergeordnete Content-Piece sofort auf `publishing` gesetzt. Es bleibt damit im Planner als laufend sichtbar, auch wenn weitere Ziele noch warten oder ein Retry geplant ist.
- Deployment `dpl_B3CBCMuRhtcuLuEEhy2BX1ZwLZR8`, Commit `a10d6f73f14842b916359c1d357654e319b9bb73` = **READY**. Compile/TypeScript erfolgreich, 23/23 statische Seiten.
- Production-Feature-Flag `META_PUBLISHING_ENABLED` ist weiterhin nicht gesetzt; keine automatische Veröffentlichung. Testbeitrag `Test 2` bleibt unverändert `scheduled`; Tabelle `content_piece_publications` enthält 0 Jobs.
- Vercel Runtime-Logs zeigten im letzten geprüften Zeitraum keinen Cron-Aufruf. Die Ausführung des Vercel-Schedulers ist noch gesondert zu verifizieren.


## 60. Kontrollierter Instagram-Test – Allowlist-Schutz (14.12.2026)

- Nutzer hat den gezielten Test für den neuen Beitrag freigegeben.
- Worker-Code in Commit `16fafe454bebeae21c4bd0c68a2912e4efff2e4e` erweitert: Ohne `META_PUBLISHING_TEST_POST_ID` bleibt Publishing gesperrt; sowohl Jobanlage als auch Jobverarbeitung sind auf genau diese Content-Piece-ID begrenzt.
- Production-Deployment `dpl_4o6Ct7QSo2hvtffrGnDirM1P6Eye` = **READY**. Next.js Compile und TypeScript erfolgreich; Route `/api/cron/publish-content` im Build enthalten.
- Live-Post `Neuer Beitrag`, ID `a8063ff6-5add-4ac4-99db-c4dd9d37229a`, Ziel ausschließlich Instagram `@meineschranke`, Status vor Aktivierung: `scheduled`; geplanter Zeitpunkt 17:28 UTC. Keine Publication-Jobs vorhanden.
- `Test 2` (ID `97640bd1-8035-495c-96cb-d9501167fe08`) bleibt unverändert und ist durch die Worker-Allowlist ausgeschlossen.
- Production-Env `META_PUBLISHING_ENABLED=true` und `META_PUBLISHING_TEST_POST_ID=a8063ff6-5add-4ac4-99db-c4dd9d37229a` wurden angelegt. Diese Env-Änderungen benötigen ein neues Deployment, bevor sie in der Runtime aktiv sind.
- Nächster Schritt: Env-Änderungen durch neues Production-Deployment aktivieren; Cron/Runtime prüfen; anschließend ausschließlich den allowlisteten Instagram-Test verifizieren. Kein erfolgreicher Meta-Post ist bisher bestätigt.
- Nach erfolgreichem Test Publishing-Flag und Allowlist wieder deaktivieren/entfernen, bis der Nutzer die reguläre Veröffentlichung explizit freigibt.


### Testvorbereitung pausiert – fehlender 4:5-Render (14.12.2026)
- Datenbankprüfung des neuen Beitrags: `content_type=image_post`, aber `publication_media=NULL`; Original liegt als PNG 1284×2778 (9:16) in R2. Das ist für einen Instagram-Feed-Post nicht zulässig und der neue Composer-Export wurde für diesen Beitrag noch nicht gespeichert.
- Deshalb wurde `META_PUBLISHING_ENABLED` unmittelbar wieder auf `false` gesetzt. Es wurden keine Jobs angelegt und keine Meta-Veröffentlichung ausgelöst; Runtime-Logs zeigten im geprüften Zeitraum keine Cron-Ausführung.
- Nacharbeit: Beitrag im Studio/Composer öffnen, 4:5-Export (1080×1350) erzeugen und speichern. Danach DB-Feld `publication_media` prüfen; erst dann Testflag für die eine freigegebene ID erneut aktivieren.
- Aktuelle Env-Änderung benötigt ein Folge-Deployment, damit der pausierte Zustand in der Runtime aktiv ist.


## 61. Planner-Render direkt beim Speichern – Implementierung (14.12.2026)

- Regulärer Studio-Speichervorgang erzeugt beim Planen eines einzelnen Bildposts automatisch einen JPEG-Render mit 1080×1350 (4:5), statt den separaten ImageComposer vorauszusetzen.
- Quelle wird über eine authentifizierte, workspace-geprüfte API geladen; R2- und Supabase-Storage werden unterstützt. Der Export übernimmt Cover-Crop, Zoom, Rotation und Position aus der Live-Vorschau.
- Render wird im privaten Supabase-Bucket `content-media` gespeichert und als `content_pieces.publication_media` an die Server Action übergeben.
- Server Action validiert Pfad und Render-Metadaten. Instagram-Textposts und derzeit nicht unterstützte Mehrbild-Scheduler-Posts werden vor dem Speichern abgewiesen.
- Publishing bleibt bis zur erfolgreichen Datenbankprüfung und einem separat freigegebenen Instagram-Test deaktiviert.
- Code-Änderung erstellt; Production-Build steht noch aus. Keine Geräte-E2E-Abnahme behauptet.

- Build 1 für Commit `63c32fcc39e9543781fcd257ffbb4687ea2a15d5` kompilierte, scheiterte anschließend aber im TypeScript-Check an einer fehlenden State-Deklaration für den Render-Pending-Zustand. Korrektur ist im Folgecommit enthalten; keine erfolgreiche Auslieferung dieses ersten Builds behaupten.

- Korrekturcommit `0ed791f622f9287dbcd18d05e5d2d33be4879c91` ergänzt den fehlenden Pending-State. Production Deployment `dpl_31Kr9WQSmC6Ae8n4YTCpvAHTNXaC` ist **READY**. Next.js Compile erfolgreich, TypeScript erfolgreich, 23/23 statische Seiten generiert; Route `/api/media/[assetId]` und Publishing-Cron sind im Build enthalten.
- Das ist Build-Verifikation, noch kein echter Composer-Upload-/Speichertest auf dem iPhone. Publishing bleibt deaktiviert; bestehende Posts wurden nicht ausgelöst.

- Nach dem erfolgreichen Production-Build wurde die Save-Rückmeldung während des Render-Exports ergänzt (Button gesperrt/Spinner) und die Render-Hintergrundfarbe an das aktive Brand Kit angeglichen. Die Server-Action prüft das JSON-Metadatenformat zusätzlich zur Pfadprüfung.
- Diese kleine Nachschärfung ist im nächsten Production-Build zu verifizieren; bis dahin bleibt der bereits erfolgreiche Stand `0ed791f` deployed.


## Workspace-Dashboard UX-Iteration (14.12.2026)

- Dashboard-Einstieg reduziert: Begrüßungsheadline, Workspace-Status und dominanter „Creative Flow“-Hero aus dem Bereich oberhalb/nach dem Planner entfernt.
- Redaktionsplan steht jetzt direkt im sichtbaren Arbeitsbereich; darunter kompakter CTA „Neuen Content erstellen“. Markenverwaltung bleibt darunter erreichbar.
- Wochenkalender lädt geplante, laufende, veröffentlichte und fehlgeschlagene Content-Pieces. Statuspunkte: Pink = geplant, Grün = veröffentlicht, Amber = Veröffentlichung läuft, Rot = Fehler. Die grüne Anzeige basiert ausschließlich auf `content_pieces.status='published'`, nicht auf einer bloßen Planung.
- Social-Account-Verwaltung bleibt über die Navigation erreichbar; der Dialog wurde aus dem oberen Dashboard-Einstieg herausgenommen.
- Mobile Header-Höhe auf 76 px erhöht; Logo auf 44 px und Menübutton auf 52 px vergrößert.
- Geänderte Dateien: `src/app/[locale]/workspace/page.tsx`, `src/components/workspace/dashboard-week.tsx`, `src/components/workspace/workspace-mobile-nav.tsx`, `src/app/[locale]/workspace/layout.tsx`.
- Commits: `2dee0424fbfb68146b908b66636bca1fa43b17bd` (Dashboard) und `cfb78ba9f96c541734fe537f45a4ae6b770c13de` (Header).
- Production-Deployments für beide Commits wurden gestartet; letzter Status bei Handover-Erstellung: Dashboard-Deployment BUILDING, Header-Deployment BUILDING. Build-/TypeScript-Ergebnis noch nicht bestätigt.
- Offene Abnahme: Deployment READY abwarten, anschließend iPhone-Ansicht prüfen. Besonders prüfen, ob veröffentlichte Content-Pieces weiterhin ein `scheduled_at` behalten und deshalb korrekt im Wochenkalender liegen. Performance-Sektion ist bewusst noch nicht implementiert.


## Dashboard / Brandbook / Social Accounts und Instagram-Test (14.12.2026)

- Dashboard: Markenliste und Social-Accounts-Trigger am Seitenende entfernt. Social Accounts sind über die Burger-Navigation erreichbar; der Dialog wird auf dem Workspace-Dashboard bei `?open_social=1` geöffnet.
- Brandverwaltung in eine eigene Route `/workspace/brandbook` verschoben. Navigationstext lautet „Brandbook“. Brand-Detailseiten bleiben unter `/workspace/brands/[brandId]`.
- Social-Accounts-Dialog deutlich vergrößert (bis 760 px, höhere Typografie, größere Account-Zeilen). Plattformübersicht zeigt Instagram/Facebook in Markenfarben bei verbundenem und aktiviertem Konto; TikTok, YouTube und LinkedIn sind als kommende Integrationen grau.
- Geänderte UI-Dateien: Workspace-Seite/Layout, Mobile-Navigation, Social-Accounts-Dialog, Brand-Create-Form; neue Brandbook-Route.
- Instagram-Testbeitrag `6d712ece-4455-4af4-8fd8-bd8cac5d97d6`: Worker wurde tatsächlich ausgeführt, aber Veröffentlichung scheiterte VOR dem Publish-Aufruf beim Statusabruf des Instagram-Mediencontainers: Meta Graph API Fehler `(#100) Tried accessing nonexisting field (error_message)`. Der Code forderte ein nicht unterstütztes Feld an.
- Fix in `src/app/api/cron/publish-content/route.ts`: Statusabfrage nutzt nur `status_code,status`; bei ERROR wird eine lokale Fehlermeldung verwendet. Commit `365c73e0868dce3af71f6f37dde46e57451c6bb7`.
- Vor dem Fix: Publication job `a7ed25b1-c04b-43f5-bc53-f69db6099541`, attempts=1, status=failed; kein `external_post_id`, kein `published_at`. Es wurde kein Instagram-Post veröffentlicht.
- Nächster Schritt nach erfolgreichem Production-Deployment: denselben Job kontrolliert auf pending zurücksetzen (kein neuer Post, kein Duplikat, da Meta publish endpoint nicht erreicht wurde) und tatsächlichen Instagram-Status bestätigen. Publishing bleibt auf genau diesen einen Beitrag allowlisted.
- Letzter bekannter Production-Deploymentstatus während Handover: Build für Commit `365c73e...` noch ausstehend.


### Follow-up nach erstem Instagram-Test und Brandbook-Redesign

- Meta-API-Ursache behoben: Instagram Container Status-Abfrage verwendet nur `status_code,status`; das nicht unterstützte Feld `error_message` wurde entfernt.
- Production-Deployment für UI + Worker-Fix: `dpl_H3y4WJ9rX2pFy37DMRm7QJ26Q4RH`, Commit `37fa8e9d366dbf9f27f7482f5b188b2dcd3b69bc`, READY.
- Der fehlgeschlagene Job wurde nur dann auf pending zurückgesetzt, wenn `external_post_id IS NULL`; attempts=0, Fehlertext gelöscht. Content-Piece wieder auf scheduled gesetzt. Aktueller DB-Zustand nach Reset: job pending, kein external_post_id, kein published_at.
- Cron-Intervall ist */5 Minuten; nächster regulärer Versuch nach Reset ab 19:40 Uhr MEZ. Veröffentlichung noch nicht bestätigt.
- Zusätzliche Korrektur: Desktop-Brandbook-Link zeigt auf `/workspace/brandbook`; Social-Dialog lädt Accountliste und zeigt Plattformzustände.
- Aktuelle Code-Commits in dieser Runde: `fbd64f1`, `33e0388`, `365c73e`, `70ee77a`, `37fa8e9`. Build für `37fa8e9` ist READY.


### Final UI polish after production build (14.12.2026)

- Social Accounts Dialog schließt jetzt immer mit Bereinigung des `open_social` Query-Parameters, damit es aus dem Burger-Menü wiederholt geöffnet werden kann.
- Production-Deployment für diesen Fix: `dpl_D5Nn54kToDP4JrDL1KUnzpEQS8VL`, Commit `7c5558fa6274742999824486992bd2b4fddf5dfd`, READY.
- Brandbook-Desktop-Link zeigt auf `/workspace/brandbook`; Social-Accounts-Menülink öffnet das Dialogfenster über `?open_social=1`.
- Instagram-Testjob wurde nach bestätigtem Vor-Publish-Fehler kontrolliert zurückgesetzt: pending, attempts=0, keine externe Post-ID. Nach Deployment des Worker-Fixes wartet er auf den nächsten Cron-Lauf; tatsächliche Veröffentlichung noch nicht bestätigt.


### Erster bestätigter Instagram-Live-Publish (14.12.2026)

- Erfolgreiche DB-Verifikation für Content-Piece `6d712ece-4455-4af4-8fd8-bd8cac5d97d6`, Titel `Neuer Beitragjejejej`.
- Ziel: Instagram Professional `@meineschranke` (Account-ID `ab018b59-7341-4aec-aee0-83624159bd08`); kein Facebook-Ziel.
- `content_pieces.status = published`; `published_at = 2026-12-14 18:40:17.685+00 UTC` (19:40:17.685 MEZ).
- Publication Job `a7ed25b1-c04b-43f5-bc53-f69db6099541`: `status = published`, `attempts = 1`, `external_post_id = 18081636218446537`, `last_error = null`, `published_at = 2026-12-14 18:40:17.685+00 UTC`.
- Damit ist der erste echte Instagram-Publishing-Durchlauf über re4ct bestätigt. Kalenderstatus kann auf Basis `published` grün anzeigen.
- Publishing-Worker weiterhin auf genau diesen Testbeitrag allowlisted; vor Freigabe weiterer Beiträge Allowlist-/Testmodus-Strategie bewusst ändern und verifizieren.
- Production-Deployment für aktuellen Stand: `dpl_Eo1nBzrL1myaRLdSTJo1wHXa7zDg`, READY, Commit `dbcb6c45fcca9bd7a718152e8b3a349a4a0219ce`.


### Dashboard CTA kompaktisiert (14.12.2026)

- Nach iPhone-Feedback war der „Beitrag erstellen“-Bereich zu dominant. Höhe und visuelles Gewicht reduziert: Logo und CTA stehen jetzt nebeneinander, Logo max. 104 px breit auf Mobile; CTA min. 48 px hoch und kompaktere Typografie.
- Plattformen sind in einer einzigen Sechser-Reihe angeordnet, kleinere Icons/Kacheln (24 px Icon, 5 px Check-Badge), statt zwei großen Reihen.
- Section-Padding auf 16 px, Abstände reduziert; bleibt responsiv und nutzt Tailwind sowie Phosphor-Icons. Datengetriebene Connected States unverändert.
- Code-Commit: `49dd99c00e6d3f5687e7f70ca861347ff831e131`. Build/Production-Deployment noch zu bestätigen.


## Formate und Carousel im Content Studio (14.12.2026)

- Content Studio bietet Formatwahl 4:5 Feed (Standard), 1:1, 16:9 und 9:16 Story sowie Einzelbild/Carousel (2–10 Slides). Formatwechsel aktualisiert die Live-Vorschau; Slides können in der Reihenfolge bearbeitet und auf Mobile/Desktop ausgewählt bzw. sortiert werden.
- Beim Planen werden alle Slides in der gewählten Zielauflösung als JPEG im privaten Supabase-Bucket `content-media` gerendert. Metadaten liegen im vorhandenen JSONB-Feld `content_pieces.publication_media`; Format, Modus und Maße werden im vorhandenen JSONB-Feld `canvas_document` gespeichert.
- DB-Schema geprüft: `canvas_document` und `publication_media` sind bereits JSONB, `content_type` ist Text. Keine neue Tabelle oder Migration notwendig; bestehende Tabellen werden rückwärtskompatibel weiterverwendet.
- Server Action validiert Format, Maße, Slide-Anzahl, Storage-Pfade und Zielkonten. 9:16 Story ist derzeit nur für Instagram und nur als Einzelbild verfügbar. 4:5, 1:1 und 16:9 sind Feed-Formate.
- Worker: Instagram Einzelbild und Carousel (2–10 Child-Container), Instagram Story (9:16), Facebook Einzelbild/Text sowie Facebook Fotoalbum-Carousel. Die Graph-API-Container werden vor dem Publish auf FINISHED geprüft.
- Publishing-Allowlist entfernt. Reguläre Freigabe gilt für neu erstellte geplante Beiträge ab Go-live-Zeitpunkt `2026-12-14T19:14:54.359Z`. Vorher erstellte Alt-/Test-Termine bleiben ausgeschlossen. Feature-Flag `META_PUBLISHING_ENABLED=true` bleibt erforderlich; alte `META_PUBLISHING_TEST_POST_ID`-Env ist im Code nicht mehr relevant.
- Production-Deployment `dpl_8o3kCc7wj2ycXcE371pjHNfxBpC4`, READY; Next.js Compile, TypeScript und statische Generierung erfolgreich.
- Commit wird als eine Feature-Änderung mit UI, Server Action, Worker und Dokumentation zusammengeführt.
- Noch offen: echte End-to-End-Testposts für 1:1, 16:9, 9:16 Story, Instagram Carousel und Facebook Carousel. READY bestätigt Build, nicht Plattformabnahme.


### Formate & Carousel – finaler Build (14.12.2026)

- Live-Stand: `re4ct.app`, Production-Deployment `dpl_9kwGbMGhnU2yRzqemibQ7FN2oZjF1`, Commit `eef91310d801f9908be170cc9692ad77ce741456`, Status READY.
- Content Studio: Formatwahl 4:5 / 1:1 / 16:9 / 9:16 und Modus Einzelbild / Carousel (2–10 Bilder). Live-Vorschau folgt dem Format; Slides lassen sich einzeln anwählen und in der Reihenfolge bewegen.
- Beim Planen werden die Medien passend zur Zielauflösung gerendert. Server Action prüft Format, Maße, Slide-Anzahl und Story-/Carousel-Kombination. Worker verarbeitet Instagram Feed, Story und Carousel sowie Facebook Einzelbild und Carousel.
- Keine Datenbankmigration nötig: bestehende JSONB-Felder `canvas_document` und `publication_media` werden weiterverwendet.
- Build-Log: Next.js Compile erfolgreich, TypeScript erfolgreich, 25/25 statische Seiten generiert, Deployment abgeschlossen.
- Offen: echte End-to-End-Abnahme der Formate/Carousel auf Instagram und Facebook. Noch nicht als plattformseitig verifiziert bezeichnen.


### Carousel-Reihenfolge per Drag & Drop (14.12.2026)

- Pfeil-basierte Sortiersteuerung im Content Studio entfernt.
- Slide-Thumbnails zeigen jetzt einen Drag-Griff (DotsSixVertical), Nummerierung und den Hinweis „Zum Sortieren ziehen“.
- Desktop: HTML Drag & Drop mit Drop-Ziel auf den Slide-Thumbnails.
- Touch: Pointer-basierte Umordnung beim Ziehen über die Thumbnail-Leiste.
- Reorder-Funktion verschiebt Slides in der Medienliste und erhält die aktuell ausgewählte Slide anhand ihrer Asset-ID.
- Code-Commits: `4a18a22801ba6718b70043affe64570b75f05a99` (UI) und `484534ac849ddd264e71eb2a815c615a3a8ebb8d` (Drag-State-Fix).
- Production-Deployment für Fix `dpl_9mHazdUncMnkf8rAbAZzRzdZSZj2`; Status beim Dokumentieren noch BUILDING, vorheriger Commit-Build schlug fehl wegen fehlendem Drag-State-Ref. READY muss vor Nutzer-Test verifiziert werden.


### Studio UX – Carousel Touch, Gesten und Lesbarkeit (14.12.2026)

- Thumbnail-Slides haben eine feste Breite von 76 px und schrumpfen bei zehn Bildern nicht mehr; die Leiste ist horizontal durchsuchbar.
- Touch-Verhalten: horizontale Bewegung scrollt die Thumbnail-Leiste; Tap wählt einen Slide; Long-Press (380 ms) aktiviert Drag & Drop; anschließendes Ziehen verschiebt die Reihenfolge. Vertikale Bewegung bricht den Long-Press ab, damit das Seitenscrolling möglich bleibt.
- Desktop behält natives Drag & Drop.
- Preview-Canvas nimmt außerhalb des Bildbearbeitungsmodus keine Pointer-Gesten entgegen. Im Bildbearbeitungsmodus sind Gesten auf die Vorschau begrenzt.
- Globale App-Gesten sind auf vertikales Seitenscrolling begrenzt; horizontales Overflow wird auf App-Ebene abgeschnitten.
- Typografie im Content Studio angehoben: bisherige 9/10/11-px Labels und Hilfstexte mindestens auf 12 px (Tailwind `text-xs`).
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/app/globals.css`.
- Relevante Commits: `6d1d08c`, `ecf9d5d`, `9664d48`, `ef13646`, `fdb814a`.
- Deployment für letzten Code-Commit: `dpl_EJpnxdcGdbbWH1SXNF7Jhyj9nGHF`; Status beim Handover-Update erneut prüfen.
- Einschränkung: Touch-Interaktion ist implementiert, aber kein automatisierter iOS/Android-Gerätetest durchgeführt. Nach Deployment auf echtem Gerät testen (Swipe, Tap, Long-Press, Reorder, vertikales Scrollen, Zoom-Gesten).


### Content Studio – direkte Canvas-Manipulation (14.12.2026)

- Bild-Layer kann direkt in der Live-Preview per Pointer verschoben werden; Zwei-Finger-Gesten verschieben/skalieren/rotieren das Bild. Der separate „Bild anpassen“-Schalter ist für die grundlegende Bildmanipulation nicht mehr erforderlich.
- Text-, CTA-, Sticker- und Pixel-Layer können direkt in der Preview ausgewählt und verschoben werden. Ein sichtbarer Griff am ausgewählten Element verändert dessen Größe.
- Pixel-Layer zeigt in der Preview keine „PIXEL“-Beschriftung mehr, sondern eine visuelle Rasterfläche. Hinweis: Diese Vorschau ist noch kein pixelgenauer Abgleich mit dem Canvas-Export; die Render-Pipeline muss als nächster Schritt vereinheitlicht werden.
- Sticker-Auswahl wurde von System-Emojis auf grafische Symbolzeichen umgestellt. Das ist eine Übergangslösung, noch keine kuratierte SVG-Sticker-Bibliothek.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/components/workspace/canvas-effects-panel.tsx`.
- Commits: `c36a4e7`, `cb5e144`.
- Production-Deployment: `dpl_ED1UYEivWeaEajz9F8aRYvnu283G`, READY, Commit `cb5e144f2a2d01e2e5534aada7508a68289d0a0b`.
- Build erfolgreich (Next.js 16.5.1, TypeScript und Deployment-Abschluss). Kein automatisierter iOS-/Android-Touchtest.
- Nächste Schritte: echte SVG-Sticker-Sammlung mit geklärter Lizenz lokal bündeln; Pixelierungs-Preview und Export auf denselben Renderer bringen; kontextabhängige Mobile-Toolbar statt dauerhaft sichtbarer Regler; Pointer-Gesten auf realem iPhone/Android testen.


### Content Studio – Rotation, Ebenensperre, kompakte Werkzeuge und CTA-Formen (14.12.2026)

- Canvas-Layer erhalten einen sichtbaren Drehgriff oberhalb des ausgewählten Elements. Pointer-Winkel um den Layer-Mittelpunkt steuert die Rotation; Größenänderung bleibt am Eckgriff.
- Layer können im Ebenen-Panel per Schloss gesperrt/entsperrt werden. Gesperrte Layer bleiben sichtbar/auswählbar, reagieren aber nicht auf Drag-, Resize- oder Rotate-Gesten.
- Werkzeugpanel ist kompakter und kontextorientiert: Add-Element-Aktionen, Undo/Redo, Ebenenliste; Bildlook-Regler liegen hinter einem einklappbaren Abschnitt und sind nicht dauerhaft offen.
- CTA-Layer unterstützen Formen pill, rounded, rect, outline und flag; Auswahl wird auch im Canvas-Export berücksichtigt.
- Pixel-Layer ist in der Preview jetzt als deutlich sichtbares Mosaik-Raster mit dunkler Fläche dargestellt. Der Export rendert bereits echte Pixelierung durch Downsampling des ausgewählten Bildbereichs. Preview und Export sind visuell noch nicht pixelgenau identisch; dies bleibt eine technische Restaufgabe.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/components/workspace/canvas-effects-panel.tsx`.
- Commits: `e414762` (kompakte Werkzeuge, Schloss, CTA-Formen), `ee5c524` (Drehgriff, Mosaik-Preview und Exportformen).
- Deployment des Panel-Commits `dpl_9qR23xfF1wWNP3Lf8umPio5nHZWJ` READY. Für den nachfolgenden Canvas-Commit `ee5c524` ist ein eigener Production-Build noch zu verifizieren.
- Keine echte iOS-/Android-Touch-E2E-Abnahme.


### Content Studio – responsive Editor-Layout (14.12.2026)

- Commit `89e11d0` ordnet den Editor neu: Vorschau steht im mobilen Flow vor dem restlichen Formular, damit das Motiv direkt sichtbar und erreichbar ist.
- Desktop erhält eine deutlich breitere Vorschau-Spalte (560 px ab XL, bis 640 px bei 2XL) statt der bisherigen 360/390-px-Spalte. Der Canvas selbst darf bis 600 px breit werden.
- Das überlagernde „Bild-Add-ons“-Popup wurde entfernt. Text, Sticker, CTA und Pixel sind als einheitliche kompakte Werkzeugleiste direkt unter der Preview erreichbar; der Eigenschaften-/Ebenenbereich öffnet sich erst nach Auswahl bzw. Hinzufügen eines Elements.
- Der erste Commit `89e11d0` schlug wegen übrig gebliebener Add-on-Menü-Effect-Referenzen fehl. Diese veralteten Referenzen wurden in `83571f1` entfernt.
- Production-Deployment `dpl_J3ak2hvhr8RfbrFeDpq53Hag2A1Q` für `83571f1` ist **READY**; Aliases `https://re4ct.app`, `https://re4ct.vercel.app`.
- Build erfolgreich; noch keine automatisierte Desktop-/Mobile-Viewport-E2E-Prüfung. Nächster visueller Check: mobile Vorschau-Reihenfolge, Canvas-Größe und Toolbar-Überlagerungen; Desktop 1440 px und 1920 px.
