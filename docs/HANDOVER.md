## 2026-12-23 – Abyss Template Studio: Eigenschaften-Inspector vereinfacht

- Arbeitsbranch: `fix/template-preview-surface-parity`; `main` und Production unverändert.
- Der Eigenschaftenbereich benennt den aktiven Elementtyp jetzt kontextabhängig (Text/Fläche/Element); das dreispaltige Arbeitslayout wurde mit mehr Platz für Vorlagenliste und Inspector angepasst.
- Text-Layer haben jetzt direkt sichtbare Schreibwerkzeuge: Fett (Schriftschnitt), Kursiv, Unterstreichen, links/zentriert/rechts, Schriftfamilie (inkl. Brand-Font) und Schriftgröße. Der Textinhalt bleibt im mehrzeiligen Eingabefeld editierbar. Es handelt sich derzeit um Formatierung des gesamten Text-Layers, noch nicht um Inline-Formatierung einzelner Textpassagen.
- Flächen: Formauswahl (Rechteck, abgerundet, Pille, Kreis, Flagge, Kontur), schnelle Brand-Farbrollen und ein direkter Rotationsregler. Drag/Resize/Rotate-Griffe auf der Arbeitsfläche bleiben erhalten. Erweiterte Effekte und manuelle Positionswerte bleiben eingeklappt.
- Brandkit-Auswahl und Live-Vorschau aus dem vorigen Commit bleiben erhalten. Keine neue Datenbankstruktur, Migration oder Dependency.
- Geändert: `src/components/admin/abyss-template-editor.tsx`, `docs/HANDOVER.md`.
- Code-Commits: `0b9702ad87c423afbd2d68daccb554f74fce26bc`, `6d0ca2633ef3eebf18ac94e42fc12fcad721103b`.
- Preview Deployment `dpl_Gfdd4p1dubFqHYQqyM5d94UBuUge` ist **READY**: https://re4ct-h81owof9h-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Compile erfolgreich, TypeScript erfolgreich, 70/70 statische Seiten generiert. Bekannte npm-Warnungen zu `cache-dir` und Install-Scripts (`@parcel/watcher`, `@swc/core`) nicht blockierend.
- Keine manuelle Browser-/iPhone-Abnahme behauptet.
- Noch offen und ausdrücklich nicht als erledigt markieren: Ein benanntes Template mit mehreren eigenständigen, persistierten Formatvarianten ist noch nicht umgesetzt. Die aktuelle Datenbank hält ein Template-Dokument pro `platform_templates`-Zeile; das Dokument kennt `formatOverrides`, die bislang aber nur partielle Layer-Overrides abbilden. Vor einer Umsetzung muss geklärt werden, wie eigenständige Layer-Sets je Variante gespeichert und von Content Studio/Publishing wieder geladen werden. Keine bloße UI-Auswahl ohne durchgängige Speicherung und Ausspielung bauen.
- Nächster Schritt: Variantendatenmodell entlang `platform_templates`, Template-Auswahl im Content Studio und Publishing-Pipeline vollständig verfolgen; dann kompatible Variantenstruktur implementieren und Bestandsvorlagen rückwärtskompatibel halten. Danach Preview-Build und Abnahme.

## 2026-12-23 – Abyss Template Studio: Brandkit-Auswahl für Live-Vorschau vereinfacht

- Arbeitsbranch: `fix/template-preview-surface-parity`; `main` und Production unverändert.
- Der bisherige Browser-`datalist`-Picker für Brandkits wurde durch eine durchsuchbare Auswahl ersetzt. Treffer zeigen direkt vier Brand-Farben; nach Auswahl bleiben die Brand-Farben und die verwendeten Heading-/Body-Fonts als kompakte Live-Referenz sichtbar.
- Die Auswahl verwendet weiterhin die vorhandenen `brands`-Daten aus der Abyss-Server-Page (Workspace, Farben, Fonts, Logo). Keine neue Datenbankabfrage, Migration oder Dependency.
- Die bestehende Vorschau-Auflösung bleibt unverändert: Brand-Farben und Brand-Fonts werden nur für die Vorschau verwendet; die Brandkits selbst werden nicht verändert.
- Geändert: `src/components/admin/abyss-template-editor.tsx`, `docs/HANDOVER.md`.
- Code-Commit: `c0db2e3e555c6ae1973ea1e56fe26bb2235f16e6`.
- Vercel Preview Deployment `dpl_6vU3tuBJTY1gfJgk6B5U8AWJFKmk` ist **READY**: https://re4ct-5dbkk5i8j-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Compile erfolgreich, TypeScript erfolgreich, 70/70 statische Seiten generiert. Bestehende npm-Warnungen zu `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core` bleiben nicht-blockierend.
- Keine manuelle Browser-/iPhone-Abnahme behauptet. In der Preview die Brandkit-Suche, Auswahl, Reset, Farbfelder sowie den Wechsel zwischen Brandkits prüfen; zusätzlich kontrollieren, dass Canvas-Farben, Fonts und Logo passend wechseln.
- Noch offen: Die grundsätzliche Informationsarchitektur des Template-Editors ist weiterhin zu komplex. Template-Container mit mehreren Formatvarianten, eine deutlich vereinfachte kontextuelle Eigenschaftenleiste und ein echter Rich-Text-Workflow sind noch nicht umgesetzt. Vor einer Modelländerung müssen die vorhandene `platform_templates`-Struktur und die Abwärtskompatibilität der bestehenden Templates berücksichtigt werden.
- Nächster Schritt: Template-/Varianten-Datenmodell und bestehende Dokument-/Renderer-Fähigkeiten gezielt auditieren; anschließend Editor in die drei Bereiche Vorlagen, Arbeitsfläche und Eigenschaften umbauen. Keine Merge-/Production-Aktion ohne Preview-Abnahme und Freigabe.

## 2026-12-23 – Abyss / Content Studio: gemeinsamer Template-Layer-Renderer

- Arbeitsbranch: `fix/template-preview-surface-parity`; `main` und Production unverändert.
- Gemeinsames Modul `src/lib/templates/layer-rendering.ts` ergänzt. Es zentralisiert die DOM-Visualregeln und den Canvas-Export für Template-Layer; Editor-spezifische Auswahl-, Pointer- und Transformationslogik bleibt lokal.
- Abyss Template Studio und Content Studio verwenden jetzt dieselbe Style-Auflösung für Flächen, Transparenz, Farben, Formen, Typografie, Brand-Font-Rollen, Verläufe und Fade-Kanten.
- Hintergrund-Deckkraft wirkt auf die Fläche und nicht mehr pauschal auf den gesamten Layer/Text. Outline, Formradien, Gradient-Winkel/Spread und Fade-Masken werden zentral aufgelöst.
- Content-Studio-Publishing-Export verwendet für Text-/CTA-Layer jetzt ebenfalls den gemeinsamen Canvas-Renderer; unterstützt Flächen, Outline, Formen, Gradients, Textfarbe/-ausrichtung und Fade-Kanten. Bild-, Logo-, Sticker- und Pixel-Layer behalten ihre spezialisierten Exportpfade.
- `adaptTemplateForFormat` bleibt die Format-/Geometrie-Transformation. Template-Dokumentformat und Datenbank bleiben unverändert; keine neue Dependency.
- Build auf Code-Commit `171a8fcbba5f8c92d308b73f216271ea0ae63203`: Vercel Preview `dpl_J33SnwYAqswMeAdYvzpxfBDDWuy3` **READY**. Next.js 16.5.1/Turbopack compile erfolgreich, TypeScript erfolgreich, 70/70 statische Seiten generiert. Bestehende npm-Warnungen zu `cache-dir` und install-scripts (`@parcel/watcher`, `@swc/core`) nicht blockierend.
- Preview: https://re4ct-733tpo7tu-grospitz-wreck-its-projects.vercel.app
- Visuelle Prüfung in Abyss, Content Studio und tatsächlicher iPhone-Safari steht noch aus. Besonders testen: gleicher Layer mit Transparenz/Gradient/Fade/Outline/Brand-Font, Wechsel der Formatgröße, Exportbild im Vergleich zur Live-Preview, Textausrichtung und Flag-/Rounded-/Circle-Formen.
- Hinweis: Der gemeinsame Renderer deckt die aktuell definierten Template-Layer-Eigenschaften ab; pixelgenaue WYSIWYG-Abnahme ist erst nach visueller Prüfung bestätigt. `main`/Production nicht verändert.

## 2026-12-23 – Content Studio: Template-Flächen in Preview und Export vereinheitlicht

- Arbeitsbranch: `fix/template-preview-surface-parity`, aus aktuellem `main`; `main` und Production unverändert.
- Ursache: Editorial-Templates legen Flächen als normale Text-Layer mit leerem Text, `shape: 'none'` und positiver `backgroundOpacity` an. Die Haupt-Preview und die Editor-Mini-Preview blendeten bisher jedoch jede Ebene mit `shape: 'none'` aus – unabhängig von ihrer Deckkraft. Dadurch waren Flächen in den Vorlagenkarten sichtbar, fehlten aber im Entwurf.
- Fix: gemeinsame `layerBackground`-Regel für beide Live-Preview-Flächen. Text-/CTA-Layer bleiben nur bei Outline oder Deckkraft 0 transparent; leere Flächen mit positiver Deckkraft werden korrekt gerendert.
- Export-Parität verbessert: `shape: 'none'` wird beim Export nicht mehr fälschlich als abgerundete Pill-Fläche gezeichnet. Kreis- und Pill-Radien werden explizit behandelt.
- Geändert: `src/components/workspace/content-studio.tsx`, `docs/HANDOVER.md`. Keine Datenbankmigration, keine neue Dependency.
- Code-Commit: `867e184814c36d5484ae67265dc80eb634802280`.
- Preview Deployment `dpl_DQdLTiszm2ppWEJi3scxTDX4r5A5` ist **READY**: https://re4ct-6ywmma44s-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Compile erfolgreich, TypeScript erfolgreich, 70/70 statische Seiten generiert. Nicht-blockierende npm-Warnungen: `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core`.
- Keine manuelle Browser-/iPhone-Abnahme behauptet. In Preview prüfen: Publisher-Flächen (Cover-Schatten, Top-Copy, Quote, Dark), Editorial Split/Event/Quote sowie Transparenz/Outline/Rect/Rounded/Circle/Pill. Haupt-Canvas und Editor-Mini-Preview müssen übereinstimmen; nach Speichern/Öffnen und beim tatsächlichen Export die Flächen ebenfalls vergleichen.
- Nächster Schritt: Nutzer testet die Preview; bei Abweichungen die betroffene Layer-Form gezielt nachziehen. Erst nach Freigabe PR/Merge nach `main`.

## 2026-12-23 – Content Studio: freie Ebenen-Transformation

- Arbeitsbranch: `feat/free-layer-transform`, aus aktuellem `main`; kein zweiter Editor und keine neue Transformationsbibliothek.
- Ebenen und Gruppen lassen sich am Vorschau-Griff unabhängig horizontal und vertikal skalieren. Die proportionale Einheits-Skalierung wurde durch getrennte X-/Y-Faktoren ersetzt; Verschieben und Drehen bleiben erhalten.
- Die Vorschau übernimmt beim Drag nun echte Höhe statt nur `min-height`, damit insbesondere Flächen ihre Höhe sichtbar ändern.
- Gruppenauswahl ist ein kompaktes quadratisches Icon-Feld: `plugs` im inaktiven und `plugs_connected` im ausgewählten Zustand. Die Rundung ist entfernt.
- Geändert: `src/components/workspace/content-studio.tsx`, `canvas-effects-panel.tsx`, `content-studio.css`, `src/lib/templates/layout-groups.ts`, `docs/HANDOVER.md`.
- Build/Preview und iPhone-Abnahme werden nach dem automatischen Branch-Deployment ergänzt. Besonders prüfen: Flächen frei in Breite und Höhe ziehen, Gruppen transformieren, Plug-Icons und Touch-Ziel auf iPhone.

## 2026-12-23 – Content Studio: Add-Fächer und erster Tap

- Add-Fächer-Segmente auf deckendes Re4ct-Gelb `#ffe500` umgestellt. Aktives/berührtes Segment wird dunkler (`#e9cf00`) und erhält eine dezente dunkle Kante mit leichtem Schatten.
- Plus-Button schaltet den Menüstatus unmittelbar auf `pointerup`; der Click-Fallback ist auf Tastaturaktivierung (`detail === 0`) begrenzt, damit Touch nicht auf einen verzögerten/zweiten Click angewiesen ist und keine doppelte Umschaltung erfolgt.
- Geändert: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Arbeitsbranch: `fix/ios-pwa-status-bar-header`, jetzt sauber auf aktuellem `main` basiert. `main` und Production noch unverändert.
- Vercel Preview Deployment `dpl_4WRB8A2w5k2vG4EpzsrSqb6oWxQK` ist **READY**: https://re4ct-gj31q4gb4-grospitz-wreck-its-projects.vercel.app. Next.js Build erfolgreich; keine manuelle iPhone-/Safari-Abnahme behauptet.
- PR #28 wurde nach erfolgreichem Preview-Build per Squash-Merge in `main` übernommen (Merge-Commit `b0145fcbb77c37aa654ae3a479db2ce8b4fc9e62`). `main` enthält damit die Add-Menü-Anpassungen; Production-Deployment separat beobachten.
- iPhone-Tap-Abnahme steht noch aus: erster Tap öffnet, zweiter Tap schließt; Segment wird beim Touch dunkler; Fächer bleibt deckend gelb.


## 2026-12-23 – iOS PWA Statusleistenbereich

- Neuer Branch `fix/ios-pwa-status-bar-header`, Basis aktuelles `main`.
- In `src/app/layout.tsx` den Apple-PWA-Statusleistenmodus von `black-translucent` auf `default` geändert. Damit soll iOS den Webinhalt nicht mehr hinter die Statusleiste legen.
- Viewport-Theme-Farbe von `#f7f5f0` auf `#fffefa` vereinheitlicht, passend zum deckenden Workspace-Header.
- Header-Höhe und bestehendes `env(safe-area-inset-top)` bleiben unverändert, damit kein doppelter Abstand entsteht.
- Keine Änderung an `main`/Production. Vor Merge iPhone-PWA testen: Statusleistenbereich deckend, Logo/Burger scharf, Header beginnt direkt unter Statusleiste.


- Build-Verifikation: Der erste Build nach Commit `aec1a64` schlug in TypeScript fehl, weil die Byte-Aggregatvariablen im Bild-Upload-Loop nicht initialisiert waren. Korrektur in Commit `6b8234e0542a9cec5a4512e3a3e8f2b7446f3fe1`; erneuter Build Deployment `dpl_5JhXXnpb1vchUYr94vo8hn6Yj7bi` **READY**. Next.js 16.5.1 kompiliert erfolgreich, TypeScript erfolgreich, 70/70 statische Seiten generiert. Preview: https://re4ct-oj94dr3p8-grospitz-wreck-its-projects.vercel.app. Bestehende npm-Warnungen zu `cache-dir` und Install-Scripts bleiben nicht-blockierend.

## 2026-12-23 – Workspace-Header, Template-Preview und Upload-Fortschritt

- Neuer Arbeitsbranch `feature/workspace-header-upload-progress-templates`, basiert auf aktuellem `main` nach Merge von PR #24. `main`/Production wurden für diese Änderungen nicht verändert.
- Workspace-Header in `src/app/[locale]/workspace/layout.tsx` auf deckenden Hintergrund `#fffefa` umgestellt; `backdrop-blur-2xl` und Alpha-Transparenz entfernt. Safe-Area-Padding bleibt erhalten. Damit werden Logo und Burger nicht mehr durch den Header-Backdrop weichgezeichnet.
- Template-Auswahl geprüft: Klick auf Editorial-/Publisher-Templates setzt die aktive Layer-Struktur, selektiert das Template und öffnet die Ebenenansicht; Abyss-Templates adaptieren das Template-Dokument und aktualisieren ebenfalls die Layer-Struktur. Haupt-Preview und Editor-Mini-Preview rendern dieselben `layers`-Daten. Keine zweite, abweichende Preview-Implementierung eingeführt.
- Echter Upload-Fortschritt für Bild-Mehrfachauswahl und Video ergänzt. Für messbare PUT-Upload-Events wird XMLHttpRequest verwendet (Fetch bietet keinen standardisierten Upload-Progress-Callback). Fortschritt wird anhand übertragener Bytes aggregiert; bei mehreren Bildern läuft der Balken über die gesamte Auswahl.
- Fortschrittsanzeige sitzt direkt unter der bestehenden Upload-Meldung an beiden bestehenden Upload-Einstiegspunkten. Track rosa-transparent, Füllung rosa und von links nach rechts; ARIA progressbar mit Prozentwert.
- Geänderte Dateien: `src/app/[locale]/workspace/layout.tsx`, `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commit: `aec1a64db629e87587dd3d9685f875eacd1b3b47`.
- Preview-Build nach Dokumentations-Commit folgt. Keine manuelle Browser-/iPhone-Abnahme behauptet.
- Vor Merge prüfen: Header auf iPhone (Logo/Burger scharf, Statusleisten-Safe-Area), Template-Klick (Main-Preview und Editor-Preview ändern sich sofort), Bild-Upload einzeln/mehrfach und Video-Upload (Balken wächst sichtbar, Fehler beendet Anzeige).
- Template-Logik war bereits korrekt mit dem gemeinsamen Layer-State verbunden; die bestehende Kopplung bleibt erhalten und ist ausdrücklich Teil der Abnahme.
- Nächster Schritt: Preview testen; danach PR/Merge nach `main` nur nach erfolgreichem Build und Freigabe.

## 2026-12-23 – Content Studio: Bildbearbeitung in vier Werkzeuge gegliedert

- Neuer Arbeitsbranch `feature/content-studio-image-editing-tools`, Ausgangspunkt aktuelles `main`; Production und `main` unverändert.
- Bildbearbeitung in vier getrennte Tabs gegliedert: **Anpassen**, **Filter**, **Zuschnitt**, **Effekte**. Das bisherige Funktionsset wurde nicht entfernt, sondern kontextuell verteilt.
- Anpassen: Helligkeit, Kontrast, Sättigung. Filter: Original, Warm, Pop, Mono, Film. Effekte: Wärme und Vignette. Zuschnitt: Zoom, horizontale/vertikale Position, Links-/Rechtsdrehung und Reset.
- Bildposition kann weiter direkt auf der Live-Preview verändert werden; die Regler bearbeiten dieselben `scale`-, `x`-, `y`- und `rotation`-Werte. Beitragsformat wird im Zuschnitt-Tab ausdrücklich nicht stillschweigend geändert.
- Kleine Touch-orientierte Werkzeugnavigation im re4ct-Stil ergänzt. Bestehende Layer-Verwaltung und Publishing-Exportlogik bleiben erhalten; Wärme/Vignette werden bereits in Preview und Export gerendert.
- Geänderte Dateien: `src/components/workspace/canvas-effects-panel.tsx`, `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commits: `4db0953019a7ea29c22e0223505351b500ae8c77`, `3f22ea5296c2e57841e6d81d8d73ed41f8efd2a7`.
- Preview Deployment `dpl_5YGUwgxXqJGsYBrMNYKyuL6fLUuz` ist **READY**. URL: https://re4ct-3xl3qk9jr-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1 kompiliert erfolgreich, TypeScript erfolgreich, 70/70 statische Seiten generiert; Build Completed in 14s.
- Bestehende nicht-blockierende npm-Warnungen: `cache-dir` und nicht freigegebene Install-Skripte für `@parcel/watcher`/`@swc/core`.
- Keine manuelle Browser-/iPhone-Abnahme behauptet. Bitte auf iPhone besonders die vier Tabs, Reglerreaktion, Zoom/Position und Drehen testen. Der Bildausschnitt muss beim Speichern/Export mit der Vorschau übereinstimmen.
- Nächster Schritt nach Feedback: Zuschnitt-UX visuell feinjustieren; danach Ebenen/Elemente im gleichen Muster überarbeiten. Erst nach Freigabe PR/Merge nach `main`.

## 2026-12-23 – Merge Content Studio nach main

- PR #23 per Squash-Merge übernommen; Merge-Commit `9a06e84a70458a662b5178f4dedf731109474ebb`.
- Enthalten sind die Content-Studio-Live-Preview, Layer-Editor-Verbesserungen und das Add-Menü mit den sechs abgestimmten Phosphor-Icons, Segment-Touch-Feedback, verdecktem inneren Segmentabschluss und verkleinerten Icons.
- Geänderte Dateien im Feature-Branch: `content-studio.tsx`, `content-studio.css`, `canvas-effects-panel.tsx`, `ai-wizard-loader.tsx`, `docs/HANDOVER.md`.
- Der Merge löste automatisch einen Vercel-Production-Deploy aus: Deployment `dpl_2YbSVfc6rhiGhopCqkSjaLWzMfht` ist **READY** für `main` / Commit `9a06e84`. Next.js 16.5.1 kompiliert erfolgreich, TypeScript erfolgreich, 70/70 statische Seiten generiert; Build Completed in 19s.
- Production-Deployment-URL: https://re4ct-6qogzs3wr-grospitz-wreck-its-projects.vercel.app (Production-Aliases werden von Vercel verwaltet).
- Nicht-blockierende npm-Warnungen: unbekannte `cache-dir`-Konfiguration und Install-Script-Freigaben für `@parcel/watcher` / `@swc/core`.
- PR: https://github.com/grospitz-wreck-it/re4ct/pull/23
- Nächster Arbeitsschritt: Bearbeitungstools im Content Studio weiterentwickeln. Änderungen direkt auf dem dann aktuellen Arbeitsbranch aufbauen; keine weiteren Anpassungen am Add-Menü ohne konkretes Feedback.

## 2026-12-23 – Add-Menü: Segment-Ende, Touch-Reaktion und Icon-Größe

- Segmentgeometrie angepasst: innerer Radius von 42 auf 58 SVG-Einheiten erweitert. Die Segmentflächen laufen damit sichtbar unter den zentralen Minus-Button; der Button liegt darüber und verdeckt den Übergang.
- Touch-Hit-Test an die neue Geometrie angepasst (innerer Radius 57).
- Aktive Segment-Füllung/Kontur reagiert nun mit 20-ms-Übergang statt 80 ms; die Touch-Position aktualisiert den aktiven Sektor weiterhin beim Gleiten.
- Icons moderat verkleinert: Desktop 48 px (vorher 56 px), schmale Displays 40 px (vorher 44 px).
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commit: `a3a11b76988b58284292c1f01920c193cb42d928`.
- Preview-Build: `dpl_2VbJi1dsnqYdgUPE9cH8DkanMjmg` **READY**. Next.js 16.5.1/Turbopack compile erfolgreich; TypeScript erfolgreich; 70/70 statische Seiten generiert. Nur bestehende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Skripten.
- Preview: https://re4ct-pcxebr34y-grospitz-wreck-its-projects.vercel.app
- Nutzerprüfung auf iPhone steht aus. Insbesondere prüfen: ob der Segmentabschluss vollständig unter dem Button verschwindet und ob die Hervorhebung beim Wischen direkt folgt.
- `main` und Production unverändert; weiterhin ausschließlich auf `feature/content-studio-live-preview-layer-editor` arbeiten.

## 2026-12-23 – Content Studio: Add-Menü mit Piano-Touch-Feedback

- Die sechs Add-Menü-Icons verwenden jetzt die festgelegten Phosphor-Icons in Regular: Templates `CardsThree`, Medien `Images`, Text `ArticleNyTimes`, Layer `Gear`, Ebenen `RowsPlusTop`, Speichern `FloppyDisk`. Die bisherigen selbst gezeichneten SVG-Icons wurden entfernt.
- Die SVG-Segmente sind nicht mehr von Pointer-Events ausgeschlossen. Die aktive Segmentfläche wird anhand der Finger-/Pointerposition relativ zum gemeinsamen Fächer-Drehpunkt berechnet und folgt beim Darübergleiten von Segment zu Segment.
- Aktives Segment erhält unmittelbar eine deutlich gelbere, deckendere Fläche und stärkere Kontur. Icons und Segmentgeometrie bleiben beim Wechsel unverändert positioniert.
- Ein erkannter Wisch über mehrere Segmente unterdrückt den anschließenden synthetischen Click, damit beim Piano-artigen Überstreichen keine Aktion versehentlich ausgelöst wird. Einzelnes Antippen der Aktionsbuttons bleibt erhalten.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commit: `e77fd91ac4b3392578ffabbb34a5c37eafc00985`.
- Preview-Build: Deployment `dpl_ARCRRVpqnbnHB4rARkj1XULQ1wr9` **READY** für Commit `e77fd91`; Next.js 16.5.1/Turbopack Compile und TypeScript erfolgreich. Nicht-blockierende npm-Warnungen zu `cache-dir` und install-scripts (`@parcel/watcher`, `@swc/core`) bleiben bestehen.
- Preview: https://re4ct-kiaa8jxls-grospitz-wreck-its-projects.vercel.app
- Keine manuelle Browser-/iPhone-Abnahme behauptet. Nutzer soll insbesondere das gleitende Touch-Highlight über alle sechs Segmente, das Ausbleiben versehentlicher Aktionen beim Wischen sowie die Sichtbarkeit/Position der sechs Icons prüfen.
- `main` und Production unverändert. Weiterhin ausschließlich auf `feature/content-studio-live-preview-layer-editor` arbeiten.

## 2026-12-22 – Content Studio: Add-Menü als echter radialer Fächer (Build-Korrektur)

- Die sechs Aktionen sind jetzt keine separat schwebenden Kacheln mehr. Ein SVG-Fächer besteht aus sechs geometrisch berechneten, zusammenhängenden Kreissektoren mit gemeinsamem Drehpunkt.
- Sektoren teilen denselben Außenradius (180 px), Innenradius (42 px) und gleichmäßige Winkel von je 20° über einen 120°-Bogen. Das ergibt eine echte Handfächer-Silhouette statt einer Reihe auf einem Halbkreis.
- Pink-/Gelb-Verlauf liegt in den Fächerblättern; schwarze Konturen trennen die Segmente. Der gelbe Plus-Button sitzt auf dem gemeinsamen Drehpunkt und überdeckt den Ansatz.
- Die sechs Funktionsicons liegen jeweils im Zentrum ihres Segments. Kein Text und keine zusätzlichen Button-Karten; Speichern bleibt als gleichwertiges Disketten-Icon im letzten Segment.
- Öffnen skaliert den Fächer aus dem gemeinsamen Drehpunkt auf; die Icons erscheinen leicht gestaffelt. Hover bewegt keine Kachel, nur das Icon wackelt minimal. Mobile Touch-Flächen bleiben stabil.
- Geändert: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`, `docs/HANDOVER.md`.
- Der erste Preview-Build nach dem Umbau schlug wegen einer überzähligen schließenden CSS-Klammer in der alten Reduced-Motion-Regel fehl. Die CSS-Datei wurde am Ende des Add-Fächer-Blocks bereinigt; erneuter Preview-Build folgt.


## 2026-12-22 – Content Studio: Add-Fächer geometrisch korrigiert

- Ursache des falschen Layouts: alte Inline-Koordinaten im JSX haben die CSS-Positionen überschrieben. Diese Inline-Styles sind entfernt.
- Sechs Aktionskacheln liegen jetzt auf einem mathematisch gleichmäßig geteilten Kreisbogen (Winkel 150° bis 30°, Radius 145 px); auf schmalen Geräten wird der Radius horizontal reduziert.
- SVG-Verbindung mit schwarzem Bogen und pinken radialen Stegen verbindet die Aktionskacheln sichtbar mit dem zentralen Plus.
- Hover löst kein Versetzen/Skalieren der Kacheln mehr aus. Nur das Icon erhält auf Geräten mit Maus einen sehr kleinen einmaligen Wiggle; Touch/Active bleibt nahezu unverändert.
- Geändert: src/components/workspace/content-studio.tsx, src/components/workspace/content-studio.css.
- Build/Deployment wird nach dem Commit ergänzt.

## 2026-12-22 – Content Studio: Add-Fächer präzisiert

- Mobile Dock-Fläche/weiße Leiste und Blur entfernt; nur der zentrale Plus-Button bleibt am unteren Rand.
- Fächer ohne Beschriftungen: sechs gleich große Icon-Kacheln, gleiche Kontur, Schatten und Farbgebung inklusive Speichern (Disketten-Icon ohne Text).
- Positionen als symmetrischer Halbkreis mit abgestuften X/Y-Koordinaten und engerem Radius; Kacheln kompakter und optisch näher am Plus. Öffnungsanimation reduziert auf kurze, gleichmäßige Staffelung ohne starke Rotation.
- Geändert: src/components/workspace/content-studio.tsx, src/components/workspace/content-studio.css.
- Noch kein Build/Deployment in diesem Eintrag; danach Buildstatus ergänzen.

## 2026-12-22 – Content Studio: spielerischer Add-Fächer

- Die bisherige mobile Fünf-Punkte-Werkzeugleiste und der dauerhaft breite „Entwurf speichern“-Button wurden durch einen einzelnen zentralen Plus-Button ersetzt.
- Tippen auf Plus öffnet einen asymmetrischen Fächer nach oben. Aktionen: Templates, Medien, Text, Layer und Ebenen sowie Entwurf speichern (Disketten-Icon) als rechte Fächeraktion. Speichern bleibt ein normaler Formular-Submit und verwendet weiterhin die vorhandene Draft-/Schedule-Logik.
- „Text“ erzeugt direkt eine neue Textebene und öffnet deren Bearbeitung. „Layer“ erzeugt eine editierbare Sticker-Ebene; „Ebenen“ öffnet die Verwaltung. Templates und Medien öffnen die bestehenden Panels.
- Re4ct-Styling: kräftiges Pink für Plus, gelbe Speicher-Kachel, schwarze Konturen und Offset-Schatten. Die Aktionen fächern mit gestaffelter elastischer CSS-Kurve auf; Plus dreht beim Öffnen in ein X. Kein zusätzliches Paket/keine Animationsbibliothek.
- Das Menü berücksichtigt reduzierte Bewegung (prefers-reduced-motion) und wird für Tastaturfokus im geschlossenen Zustand inert gehalten. Die Fächerpositionen werden für schmale Geräte angepasst.
- Geändert: src/components/workspace/content-studio.tsx, src/components/workspace/content-studio.css.
- Code-Commits: 110e046908d5b2659813be9cddfd7b861ad88757, 4c73063bafeb8a427935a223449028054452c148.
- Vercel Preview Deployment dpl_Ccy7RL5paHNQGPjX17gVYnh38f6i: READY, URL https://re4ct-7b6re4jbc-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Compile erfolgreich in 909 ms, TypeScript-Prüfung erfolgreich in 5.2 s, Build erreichte READY. Nicht-blockierende npm-Warnungen zu cache-dir und Install-Scripts für @parcel/watcher/@swc/core bleiben bestehen.
- Keine manuelle Browser-/iPhone-QA. Vor Abnahme insbesondere Fächer-Abstände bei 320/375/390px, Overlay-Kollision mit Vorschau, Save-/Schedule-Submit, disabled/read-only Zustand, Öffnen/Schließen per Tastatur und Screenreader-Verhalten testen. Desktop-Speicherbutton bleibt unverändert.
- Nächster Schritt: Nutzer testet den Fächer auf iPhone und Desktop; danach ggf. Winkel/Abstände/Animation feinjustieren. Kein Merge nach main ohne Abnahme.

## 2026-12-22 – Content Studio: Live-Preview, Templates, Layer und Textoptimierung

- Arbeit auf Feature-Branch `feature/content-studio-live-preview-layer-editor`; `main` bleibt unverändert.
- Panel-Preview von 76px-Miniatur auf große, formatgetreue Live-Fläche umgestellt. Zeigt aktuelles Medium, Video, sichtbare Ebenen und die wesentlichen Bildkorrekturen; ohne Medium ausschließlich zentriertes Bild-Icon. Bildtransformationen und Layer-Text-/Formatänderungen werden aus dem aktuellen React-State neu gerendert.
- Social-Media-Caption-Vorschau unterhalb des Bildes entfernt; der Editor zeigt in der Preview nur die kreative Fläche.
- Template-Karten zeigen jetzt eine konkrete visuelle Komposition (Bildmotiv, Farbflächen, Headline/Absender, typabhängige Layouts) statt generischer grauer Platzhalter.
- Globaler schwebender Wizard wird nur auf `/workspace/studio` ausgeblendet, bleibt in den übrigen Workspace-Bereichen erhalten.
- Kontextuelle Content-Optimierung im Caption-Feld ergänzt: Creative-Critic-Review mit Klarheit/Hook/Brand-/Platform-Fit/CTA, konkreten Hinweisen und optional übernehmbarer Revision. Kein zweiter schwebender Assistent; der Einstieg sitzt direkt am Beitragstext.
- Ebenenbereich in **Layer** umbenannt; Add-Actions für Text, Sticker, Emoji, Fläche und Pixel. Kopfzeile klappt den gesamten Layer-Bereich auf/zu.
- Texteditor: mehrzeiliges, größeres Eingabefeld; Bold, Italic, Underline, links/zentriert/rechts, Schriftgröße und Schriftfamilie. Textbox ist nicht mehr auf einzeilige Eingabe begrenzt. Schriftformatierung wird in der Canvas-Vorschau mitgeführt.
- Technische Dateien: `src/components/workspace/content-studio.tsx`, `canvas-effects-panel.tsx`, `content-studio.css`, `ai-wizard-loader.tsx`.
- Code-Commits: `2d308c4a15aa5de25ce974c56d2d3d213b70e04b`, `52c519a43924178754cb5dbecff3ccde471f7b18`, `381666885777f8c7f00e54438b09d77228dedf4a`, `4f688fc4b9304192e54fd2af606f57cb924d0f2b`, `888d0a0d5e046e46b0b449cfc3e34c35f5e6ec62`, `bb006278c907ba969e30ae1ee0dd400f9232f53f`.
- Build: erster Versuch für `4f688fc` scheiterte an fehlendem JSX-Fragmentabschluss im Layer-Panel; korrigiert in `888d0a0`. Finaler Preview-Build für `bb00627`, Deployment `dpl_GnHkmYX5HFdoFJmVDG6Kt7PYvyA2`: **READY**. Next.js 16.5.1/Turbopack compile erfolgreich in 1.088s, TypeScript in 6.2s, 70/70 statische Seiten generiert. Bekannte nicht-blockierende npm-Warnungen: `cache-dir`, install-scripts für `@parcel/watcher`/`@swc/core`.
- Preview: https://re4ct-9um77b8eu-grospitz-wreck-its-projects.vercel.app
- Keine manuelle Browser-/iPhone-QA. AI-Optimierung wurde gebaut, tatsächlicher Provider-Call im Browser nicht manuell verifiziert. Template-Vorschaubilder sind CSS-Kompositionen auf Basis des aktuellen Mediums/Brand Kits, keine exportierten Original-Template-Renders.
- Vor Merge testen: große Live-Preview mit Bildwechsel/Rotation/Scale/Filtern/Layer-Text; alle Template-Karten und Anwendung; Layer collapse/add/edit/delete; Textformatierung und kein Overlap; Wizard nur außerhalb des Studios; Optimierung mit echter AI-Antwort und Revision übernehmen. Feature-Branch nicht ohne Nutzerabnahme mergen.

## 2026-12-22 – Production-Release Content Studio

- PR #22 gemerged (Squash) nach `main`; Merge-Commit `26b6a9e2af69aa89172c8b059511e1b99df756ef`.
- Production-Deployment `dpl_3N75AbrQfTUxcmQmypnb4BFYB9D4`: **READY**, Next.js 16.5.1/Turbopack Compile und TypeScript-Prüfung erfolgreich. Deployment-URL: https://re4ct-2iw3dyyo1-grospitz-wreck-its-projects.vercel.app. Production Alias `re4ct.app`.
- R2-CORS am Bucket `re4ct-media`: stabilen Feature-Branch-Alias zusätzlich freigegeben, bestehende Regel erhalten. Upload aus dem Feature-Preview muss noch manuell mit einer Bilddatei verifiziert werden.
- Änderungen sind auf `main` live. Keine visuelle Browser-/iPhone-QA durch Agent.
- Nächste Prüfung: Upload über re4ct.app und Preview-Alias, Bildwerkzeuge, Layerliste/Mehrfachauswahl, Drag-Swipe auf Touch und Desktop.

## 2026-12-22 – Content Studio: Bildwerkzeuge, Ebenenliste und Swipe-Feedback

- Panel **Bild** ist jetzt befüllt: Bildposition/-größe, 90°-Drehung, Zurücksetzen, Presets (Original/Warm/Pop/Mono/Film), Regler für Helligkeit, Kontrast, Sättigung, Wärme und Vignette sowie Undo/Redo.
- Panel **Ebenen** am Mockup orientiert: drei große Add-Actions (Text, Sticker, Pixel), danach kompakte Elementliste mit typbezogenen Icons, Name/Typ, Ebenenreihenfolge hoch/runter, Mehrfachauswahl, Sichtbarkeit, Sperren und Löschen. Auswahl klappt die Bearbeitungsfelder direkt unter dem Element auf; Gruppieren/Lösen sind in einer sekundären Fußzeile.
- Swipe-Verhalten: horizontale Drag-Vorschau folgt dem Finger/Pointer während der Bewegung, Schwelle wurde gesenkt und schnelle kurze Swipes werden über Velocity erkannt. Panelwechsel animiert in Swipe-Richtung. Interaktive Felder und Links starten keinen Panel-Swipe; Buttons bleiben anklickbar.
- Upload-Preview: Ursache war fehlender CORS-Origin für den stabilen Vercel-Branch-Alias. CORS-Regel am R2-Bucket `re4ct-media` um `https://re4ct-git-feature-content-st-d3a45c-grospitz-wreck-its-projects.vercel.app` ergänzt; vorhandene Origins/Methoden/Headers unverändert beibehalten. Die Upload-Route nutzt signierte R2-PUT-URLs. Upload im Browser noch nicht manuell end-to-end getestet.
- Geänderte Dateien: `src/components/workspace/canvas-effects-panel.tsx`, `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commits: `0442f98639bfa7687cd0a111415ae1372363eaba`, `fff4ae36c7c46cc73aa6f4f2a0d678b23c3ac2d3`, `035a25b94d0933f5987027e513235be5f5ec7966`, `6f05ef4c65f60d02fe56064404be5ef2bfa0f08f`, `ef24922605bb1b0ef9df090783721c991c4101db`.
- Build: Preview `dpl_Cz9tHkUK1Ch6xYtzPjPX1PFMPxMR` **READY** für `ef24922`; Next.js 16.5.1/Turbopack compile erfolgreich in 1.05s, TypeScript-Prüfung bestanden (Deployment READY). Bekannte nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core`.
- Preview: https://re4ct-645hndhe3-grospitz-wreck-its-projects.vercel.app
- Keine visuelle Browser-/Mobile-QA. Upload-CORS-Origin ergänzt, tatsächlicher Foto-Upload noch durch Nutzer zu testen.
- Nächster Schritt: Feature-Branch nach `main` mergen wie angefordert; danach Production-Buildstatus prüfen. Teste insbesondere Bild-Regler, Ebenen hinzufügen/auswählen/mehrfach auswählen/hoch-runter/sichtbar/sperren/löschen sowie Swipe mit Finger und Desktop-Maus.

## 2026-12-22 – Content Studio: Planung kompakt und Icon-Navigation

- Planungskarte mobil und Desktop kompakter: Datum, Uhrzeit und Planner-Link stehen in einer gemeinsamen Zeile. Der Planner-Button ist gleich hoch wie die Eingabefelder; die Termin-Löschaktion sitzt bei gesetztem Termin in der Kartenkopfzeile. Der Entwurfshinweis bleibt darunter.
- Editor-Navigation ersetzt die generischen Positionspunkte/Pfeile durch vier direkt anwählbare, beschriftete Funktions-Icons: **Inhalt** (Medien + Plus), **Vorlagen** (Zauberstab), **Bild** (Regler), **Ebenen** (Stack). Inhalt ist der Standard-Einstieg und liegt ganz links.
- Swipe-Gesten bleiben zusätzlich aktiv; Klick auf jedes Icon wechselt direkt in den jeweiligen Bereich. Die Panel-Reihenfolge ist Inhalt → Vorlagen → Bildbearbeitung → Ebenen.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commits: `165696ca401f12bea9fa443e74945324cc7835ed`, Korrektur der Planer-Zeile `479f0b94364cf2ae193a104d956d2fea51307514`.
- Vercel Preview Deployment `dpl_t2aoLKrNDKQMN9d5DftWWogptEQQ`: **READY**, URL https://re4ct-nxiwstmm4-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack: Compile erfolgreich in 909 ms, TypeScript erfolgreich in 4.2 s, 70/70 statische Seiten generiert. Bekannte nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core`.
- Keine visuelle Browser-/Mobile-QA. Production und `main` unverändert.
- Testpunkte: auf schmalem iPhone Datum/Uhrzeit/Planner in einer Zeile; Termin setzen und über Papierkorb im Kartenkopf löschen; Icons anklicken; mit Touch und Desktop-Maus horizontal wischen; Standardansicht muss **Inhalt** sein.

## 2026-12-22 – Content Studio: Mobile-Planung und funktionierende Panel-Navigation

- Nutzerfeedback: Die beiden Karten **Destinations / Wohin soll der Beitrag?** und **Brand Context / Mit welcher Marke?** sollen mobil direkt unter dem Bereich **Planung** stehen. Desktop-Anordnung bleibt an der bisherigen Stelle.
- Umsetzung: Desktop-Karten bleiben in der linken Spalte ab `sm` sichtbar; mobile Gegenstücke stehen in der rechten Spalte direkt nach der Planungskarte. Mobile Duplikate verwenden keine zusätzlichen Form-Field-Namen, damit beim Submit keine doppelten Zielkonten-/Markenwerte übertragen werden. Beide Varianten sind über denselben React-State gekoppelt.
- Swipe-Navigation repariert: Vorher gab es ausschließlich `onTouchStart/onTouchEnd`; dadurch funktionierte der Wechsel mit Maus/Trackpad auf Desktop nicht. Jetzt Pointer Events für Touch und Maus.
- Zusätzliche Navigation: klickbare Positionspunkte, Vorheriger-/Nächster-Pfeil und ArrowLeft/ArrowRight-Tastatursteuerung, sobald der Fokus im Editor-Dialog liegt. X bleibt einziger Ausgang.
- Erster Build-Versuch auf Commit `38e1a32789b42b830d55fcab04b07273fd11ad75` scheiterte wegen einer fehlenden JSX-Schließung des linken Spaltencontainers. Mit `236b940d4d335ba27e230bc7fde75f51663d60c1` korrigiert.
- Finaler Code-Commit: `236b940d4d335ba27e230bc7fde75f51663d60c1`.
- Preview-Build: **READY**, Deployment `dpl_G8PRXENK8i3JU9GpuAyxETUEtfBX`, URL https://re4ct-6xv84xh39-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack compile erfolgreich in 1.48s; TypeScript erfolgreich in 8.5s; 70/70 statische Seiten generiert. Nur bekannte, nicht-blockierende npm-Warnungen (`cache-dir`, install-scripts für `@parcel/watcher`/`@swc/core`).
- Keine Browser-/E2E-Abnahme. Production und `main` unverändert.
- Testpunkte: Desktop mit Maus ziehen, Pfeile und Punkte anklicken, ArrowLeft/ArrowRight bei Fokus im Panel; mobil wischen; Destinations und Brand Context direkt unter Planung; Zielkonto-/Markenauswahl speichern und prüfen.

## 2026-12-22 – Content Studio: Swipe-Navigation und vereinheitlichte Formatleiste

- Nutzerwunsch anhand zweier Screenshots: redundante Panel-Ausstiege entfernen (Zurück-Pfeil, X, Preview-Pfeil) und ausschließlich X oben rechts als Exit behalten. Bearbeitungsbereiche sollen im selben Editor unterhalb einer fixierten Mini-Preview per horizontalem Swipe wechseln (Tinder-artig), während der jeweilige Bereich vertikal scrollbar bleibt.
- Panel umgesetzt: Header zeigt nur Titel und gelbes X; die Mini-Preview bleibt darunter fixiert. Linke Icon-Sidebar und der Preview-Exit-Pfeil sind entfernt. Swipe-Reihenfolge: Medien → Templates → Bildbearbeitung → Elemente. Ein kleiner Fortschrittsindikator mit Bereichslabel zeigt die aktuelle Position; Wischen nach links/rechts wechselt die Ansicht. Noch kein Video-/Effekte-Panel ergänzt; Architektur ist auf spätere Erweiterung ausgelegt.
- Bild/Carousel-Auswahl und Formatwahl sind jetzt eine gemeinsame horizontale Leiste: sechs gleich hohe, zusammenhängende Segmente (Bild, Carousel, 4:5, 1:1, 16:9, 9:16) statt unterschiedlich hoher Kacheln plus separatem Format-Wheel. Bei schmalen Viewports horizontal scrollbar.
- Der bisherige FormatWheel wurde entfernt; Formatwechsel nutzt weiterhin changeFormat inklusive bestehender Template-Anpassung.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commits: `9e0b8cf3874262e58ea3e1b27276723d725d8ec9` (Swipe-Panel/Formatbar), `c100dbc49562d6269fdd8f15e0cbd3dbe056092f` (altes Format-Wheel entfernt), `44ffae3fdc810cb6e8e368a6eb64ede21fc04594` (JSX-Schließstruktur korrigiert).
- Build-Historie: Build für `c100dbc` schlug zunächst wegen eines überzähligen JSX-`</div>` fehl. Nach Korrektur erfolgreicher Preview-Build für `44ffae3`: **READY**, Deployment `dpl_2rPr4ezis1bMwaHT9J41wK5iK7hJ`, URL https://re4ct-r1pvstkdy-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Compile erfolgreich in 869 ms, TypeScript erfolgreich in 4,7 s, 70/70 statische Seiten generiert. Nur nicht-blockierende npm-Warnungen (`cache-dir`, install-scripts für `@parcel/watcher` und `@swc/core`).
- Keine Browser-/iPhone-E2E-Abnahme. Production und `main` unverändert.
- Bitte prüfen: X ist einziger Ausstieg; horizontales Wischen in beiden Richtungen funktioniert ohne vertikales Scrollen zu blockieren; Mini-Preview bleibt stehen; die Formatleiste hat auf iPhone eine gute Touchgröße und lässt sich horizontal scrollen. Weiter auf diesem Feature-Branch arbeiten, kein Merge ohne Nutzerabnahme.

## 2026-12-22 – Content Studio: Mockup-konforme Mobile-Dock-Navigation

- Korrektur nach Nutzerfeedback: Die zuvor fälschlich eingefügte „POST +“-Einstiegskachel ist vollständig entfernt. Der Nutzer meinte die Hauptnavigation des Content Studios selbst, nicht einen CTA vor dem Editor.
- Mobile Hauptansicht folgt jetzt dem gelieferten Studio-Mockup: feste untere Dock-Leiste mit fünf Werkzeugen **Templates**, **Medien**, zentralem pinkem **Plus**, **Elemente** und **Anpassen**. Direkt darunter bleibt der breite Button **Entwurf speichern**.
- Die Dock-Buttons öffnen die vorhandenen Panels: Templates -> `templates`, Medien -> `media`, Plus -> `layers` (Element hinzufügen), Elemente -> `layers`, Anpassen -> `effects`. Die vorhandenen Bearbeitungsfunktionen und Datenflüsse bleiben bestehen.
- Dock-Stil: cremeweiße, leicht transparente Fläche mit schwarzer Oberkante und Schatten, kompakte Icon+Label-Buttons, zentraler runder pinker Plus-Button mit schwarzer Kontur/Offset-Schatten. Save-Button behält die bestehende Pink-Optik.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commits: `10724844022d6aafd725fde413143968170553dc` (Dock + Styles), `7b82ce9e2a582ebbaeafadd988de99209741a30d` (Stack-Icon; erster Build schlug wegen zu früh entfernter Plattform-Icon-Imports fehl), `cf981457782321ca57ca22894f5e1c6a5d143c95` (Imports wiederhergestellt).
- Finaler Preview-Build für `cf98145`: **READY**, Deployment `dpl_HbVU98MsVusYKs2Civw1Y75zdAt9`, URL https://re4ct-2yhva345r-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Compile erfolgreich in 1.354s; TypeScript erfolgreich in 6.6s; 70/70 statische Seiten generiert; Build Completed in 18s. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core`.
- Keine Browser-/iPhone-E2E-Abnahme. Production und `main` unverändert.
- Bitte auf iPhone prüfen: Dock-Labels/Touchflächen, zentrale Plus-Aktion, Panel-Wechsel, Speichern und ob die Dock-Höhe die Vorschau/den Inhalt ausreichend freilässt. Nächster Schritt nach Feedback: Feintuning der Abstände und Panel-Designsprache. Auf diesem Branch weiterarbeiten, kein Merge ohne Nutzerabnahme.

## 2026-12-22 – Content Studio: CTA als grafische Einstiegsfläche

- Nutzerfeedback: Der vorherige CTA „Beitrag gestalten“ wirkte wie ein Standard-Button und traf die zuvor freigegebenen Mockups nicht.
- Ersetzt durch eine eigenständige, breite Post-Kachel: pinke Typografie-Fläche links mit „POST +“ und „Jetzt gestalten“, gelber Akzent/Plus, rechts ein 3×2 Raster aus sechs Plattform-Icons (Instagram, Facebook, LinkedIn, YouTube, TikTok, Pinterest). Schwarze Kontur und versetzter Schatten greifen die bestehende re4ct-Formsprache auf.
- Die gesamte Kachel ist der Einstieg und öffnet weiterhin den Editor (bei vorhandenen Medien Bildbearbeitung, sonst Medienauswahl). Funktionsnavigation bleibt ausschließlich im Editor.
- Geänderte Datei: `src/components/workspace/content-studio.tsx`; keine neuen Dependencies oder Backend-Änderungen.
- Code-Commit: `4c4b123dfa59f46235506166bc92636945d802ab`.
- Preview-Build **READY**: Deployment `dpl_5sNhZdwLeGJT7GqYYpPkQacodSR4`, URL https://re4ct-o1vt8vz62-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1 build erfolgreich. Keine Browser-/iPhone-E2E-Abnahme.
- Production und `main` unverändert.
- Bitte visuell mit dem ursprünglichen Mockup vergleichen und CTA-Kachel auf iPhone-Breite prüfen. Auf diesem Branch weiterarbeiten; kein Merge ohne Nutzerabnahme.

## 2026-12-22 – Content Studio: Klarer Editor-Einstieg

- Nutzerfeedback: Die vier Werkzeug-Buttons im Einstiegsbereich wirkten wie eine weitere Toolbar statt wie ein klarer Startpunkt; Undo/Redo waren dort ebenfalls zu präsent.
- Änderung auf `feature/content-studio-workflow-panels`: Toolbar unter der Preview durch einen großen primären CTA **„Beitrag gestalten“** ersetzt (Pink, gelber Wizard-Icon-Akzent, erklärende Kurzzeile). CTA öffnet bei leerem Asset-Set direkt Medien, bei vorhandenem Asset die Bildbearbeitung.
- Die vier Funktionsbereiche sind jetzt ausschließlich im geöffneten Vollbild-Editor erreichbar: vertikale Seitenleiste für Medien, Vorlagen, Bildbearbeitung und Ebenen. Undo/Redo sind ans untere Ende dieser Leiste gewandert. Mini-Preview bleibt im Panel-Header fixiert; Wechsel der Bereiche schließt das Panel nicht.
- Geänderte Datei: `src/components/workspace/content-studio.tsx`.
- Code-Commit: `8465e59902b4997b3b2a3da9280f5847e90a051b`.
- Preview-Build: **READY**, Deployment `dpl_3CucfNEd6xFmKTZyzotybGhppjwF`, URL https://re4ct-7lk4g47mk-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Compile erfolgreich in 824 ms; TypeScript erfolgreich. Nicht-blockierende npm-Warnungen wie zuvor.
- Keine Browser-/iPhone-E2E-Abnahme. Production und `main` unverändert.
- Bitte prüfen: CTA-Wirkung im Einstieg, vertikale Navigation auf schmalem iPhone-Viewport, Mini-Preview beim Wechsel und Erreichbarkeit von Undo/Redo.
- Weiter auf diesem Feature-Branch arbeiten; kein Merge ohne Nutzerabnahme.

## 2026-12-22 – Content Studio: Mobile Workflow-Panels (Feature-Branch)

- Feature-Branch: `feature/content-studio-workflow-panels`; Ausgangspunkt `main` bei `113c7d4132e76038ff994168ae260159b983512e`.
- Mobile Studio-Werkzeugleiste führt per Icons zu Vorlagen, Medien, Bildbearbeitung und Elementen; Undo/Redo bleiben separat erreichbar.
- Mobile Template-Auswahl und Medien-Upload sind aus dem Inline-Formular ausgeblendet und über Vollbild-Panels erreichbar. Desktop behält die bisherigen Inline-Bereiche.
- Panels haben eine oben fixierte Mini-Preview des aktiven Assets mit aktuellen Bildanpassungen, Slide-Zähler und Ebenenanzahl. Zurück/X und Escape schließen das Panel.
- Medien-Panel: Mehrfach-Upload über den vorhandenen Asset-Picker, Grid der ausgewählten Bilder, Slide-Auswahl, Video-Status und Entwurf-Hinweis. Vorhandene Carousel-/Upload-Logik bleibt unverändert.
- Templates-Panel: Editorial-, Publisher- und freigegebene Abyss-Templates bleiben über die vorhandenen Apply-Funktionen auswählbar.
- Bildbearbeitung und Elemente nutzen weiterhin `CanvasEffectsPanel`; keine neue Datenbankstruktur, keine Migration und keine Dependency.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commits: `ac6a325a45de1d5e5ad755f7464b3a4983040fb0` (erste Umsetzung), `1ff691fb7c8439f2a4747f3b3e268721f4c5a25e` (Zwischenkorrektur), `47b3181a795ac77dba699492e92fd17bae71b5a1` (fehlende JSX-Klammer final korrigiert).
- Build-Verlauf: erster Build und nachfolgender Doku-Commit-Build schlugen wegen derselben fehlenden JSX-Klammer im Layers-Panel fehl. Finaler Preview-Build für `47b3181`: **READY**, Deployment `dpl_9TbGfM6k1fis799NMgDUCHrFqU3Y`, URL https://re4ct-28dx47w3z-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Compile erfolgreich in 346 ms, TypeScript erfolgreich, 70/70 statische Seiten generiert.
- Keine separaten ESLint-/Unit-Tests und keine Browser-/Mobile-E2E-Abnahme. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core` bleiben bestehen. Production wurde nicht verändert.
- Bekannte Einschränkung: Mini-Preview zeigt das aktive Asset mit Bildanpassungen, Slide-Zähler und Ebenenanzahl; Text-/Sticker-Layer werden noch nicht vollständig maßstabsgetreu zusammengesetzt.
- Nächster Schritt: Preview auf iPhone-Breite testen: Mehrfachauswahl, Slide-Reihenfolge/aktiver Slide, Template anwenden, Bildregler ändern, Layer öffnen und Panel schließen. Danach Mini-Preview mit gerenderten Canvas-Layern vervollständigen und Touch-Abstände justieren. Kein Merge/Production-Deployment ohne Nutzerabnahme.
- Folge-Chat: zuerst diesen Handover-Eintrag, danach `src/components/workspace/content-studio.tsx` und `content-studio.css` lesen. Auf dem Feature-Branch fortsetzen; nicht auf `main` arbeiten.

## 2026-12-22 – Workspace-Menü Performance-Runde 1

- Gemeinsames Workspace-Layout fragt `workspace_memberships` nur einmal ab. Vorher wurde die Membership-Liste für den Workspace-Switcher geladen und `getActiveWorkspaceMembership()` führte dieselbe Abfrage ein zweites Mal aus.
- Active Workspace wird aus derselben Ergebnisliste anhand des `re4ct_active_workspace`-Cookies gewählt; Fallback bleibt die erste Membership wie zuvor. Workspace-Optionen und Rollenverhalten bleiben erhalten.
- Membership-, Publisher-Rollen- und Cookie-Abfragen werden parallel gestartet statt seriell ausgeführt. Keine Änderung an Berechtigungsregeln oder DB-Schema.
- AI Wizard bleibt in dieser Runde unverändert: echtes On-Demand-Laden erfordert einen separaten Launcher/Loader-Schnitt und soll nicht als riskanter Schnellpatch in den gemeinsamen Layout-Render eingebaut werden.
- Geändert: `src/app/[locale]/workspace/layout.tsx`. Vercel Preview Deployment `dpl_34wsMR39TaHumEaFLH5MjvGKWp8f` für Commit `a2f07bfb07f8332ed9e610b1d0d45147cc641f79` ist **READY**. Next.js 16.5.1/Turbopack meldete `Compiled successfully in 2.0s`; TypeScript-Prüfung wurde gestartet, Deployment endete READY. Keine separaten Lint-/Unit-Tests und keine Browser-Ladezeitmessung. Preview: https://re4ct-ab327yd9b-grospitz-wreck-its-projects.vercel.app. Production-Alias wurde nicht zugewiesen.

## 2026-12-22 – Preview-Buildfehler Social Connector behoben

- Vercel meldete einen JSX-Parserfehler in `social-accounts-dialog.tsx`: Account-Zeile und inline Bestätigungsbox waren nicht durch ein Fragment gruppiert. Die Map-Ausgabe ist jetzt korrekt mit `<>...</>` umschlossen.
- `LinkSimple` wurde beim Icon-Aufräumen aus dem Import entfernt, war im „Demnächst“-Fallback aber noch referenziert. Import wieder ergänzt.
- Korrektur-Build für Commit `f9023dc89ec434a9fb608107a75f5802a9406e0a` erfolgreich (`READY`). PR #21 anschließend als Squash-Merge nach `main` übernommen; Main-Merge-Commit: `c821ec3f881f69421acdc97dc5c14f13b3d0f8e7`.

## 2026-12-22 – Social Connector: Icon-Zustände und In-App-Bestätigung

- Plattform-Connectoren nutzen durchgehend dieselbe Symbolfamilie: geschlossen = `PlugsConnected`, offen/getrennt = `LinkBreak`. Verfügbare, noch nicht verbundene Plattformen zeigen ebenfalls das offene Symbol.
- Sanduhr ist als echter Button mit sichtbarer Kontur/Fläche gestaltet; sie dreht sich beim Hover um 180 Grad. Die Aktion startet die jeweilige OAuth-Berechtigungserneuerung.
- Einzelne verbundene Accounts zeigen geschlossenes Connector-Icon und wechseln beim Hover auf offen. Klick öffnet eine kleine Bestätigungsbox im re4ct-Stil innerhalb der Liste; kein nativer Browser-Dialog. Abbrechen schließt die Box, Bestätigen nutzt die bestehende Server Action.
- Keine DB-/OAuth-Scope-Änderung. Kein Production-Deployment. Preview-Build für Commit `f9023dc89ec434a9fb608107a75f5802a9406e0a` erfolgreich (`READY`). Anschließend per PR #21 als Squash-Merge nach `main` übernommen; Main-Merge-Commit: `c821ec3f881f69421acdc97dc5c14f13b3d0f8e7`.
- Geänderte Datei: `src/components/workspace/social-accounts-dialog.tsx`.
- Code-Commit: nach Build ergänzen.

## 2026-12-22 – Social Connector als reguläre Workspace-Seite

- Modal/Portal entfernt. Social Connector ist jetzt eine eigenständige Seite unter `/workspace/social-accounts` im normalen Workspace-Layout. Sidebar-Navigation und OAuth-Callbacks führen auf diese Seite; der alte Pfad wird dorthin umgeleitet.
- Plattformzeilen sind vereinheitlicht. Der zusätzliche LinkedIn-Analytics-Aktionsbutton verwendet ein neutrales Analytics-Icon statt des LinkedIn-Logos; das LinkedIn-Logo bleibt nur als Plattformmarke links.
- Connector-Aktion: kommende Plattformen zeigen ein sehr helles offenes Connector-Symbol; verfügbare, nicht verbundene Plattformen ein graues offenes Symbol. Verbundene Plattformen zeigen gelb den geschlossenen Connector; Hover wechselt auf Pink/Rot und ein offenes Trennsymbol. Beim Klick wird die bestehende serverseitige Disconnect-Aktion genutzt.
- Links neben dem Connector-Aktionsbereich erscheint bei verbundenen Plattformen eine pinke Sanduhr. Sie dreht sich alle 20 Sekunden einmal um 180 Grad (CSS-Animation, ohne Timer oder Client-Polling).
- Der bestehende Status „Verknüpft“ bleibt einmalig direkt neben dem Plattformnamen sichtbar; zusätzliche Status-Badges in der Aktionsleiste entfallen.
- Keine DB-Migration, keine Änderung an LinkedIn OAuth-Scopes oder Tokens, keine Production-Änderung. Preview-Build/visuelle Abnahme steht aus.
- Geänderte Dateien: Social-Connector-Komponente und -Route, Workspace-Startseite (Dialog entfernt), Workspace-Navigation, Meta-/LinkedIn-OAuth-Callbacks.
- Code-Commits: `e77746b9f7ce002ce080af19425e02deb8382eb2` (Seitenumstellung), `be81cf83953fa87fa81a9f1e1ac3ed78d9df62dd` (Connector-Zustände/Callback-Routen) und `d0a89dc7b0918c3fd9f2bc680a50ad55d0d77fe0` (Status neben Plattformname).
- Vercel Preview Deployment `dpl_U15nceHSeF6KztzYtkAU8ofqBnVZ`: **READY**, URL https://re4ct-kiq0t1bxh-grospitz-wreck-its-projects.vercel.app. Next.js Compile und TypeScript erfolgreich; die vorherige vollständige Build-Runde generierte 70/70 statische Seiten, Build Completed in 12s. Route `/[locale]/workspace/social-accounts` ist im Build enthalten.
- Keine visuelle Browser-/Mobile-E2E-Abnahme. Production bleibt unverändert.

## 2026-12-22 – Social Connector: Ladepfad und Zeilenraster

- Beim direkten Öffnen des Social Connectors über `open_social` bzw. OAuth-Statusparameter wird das Workspace-Dashboard nicht mehr mitgeladen: Kalender-/Content-Abfrage, Metrik-Snapshots und die drei Dashboard-Zähler werden für diesen Request übersprungen. Die Kontenliste und der LinkedIn-Analytics-Verbindungsstatus werden weiterhin geladen, da der Dialog sie benötigt.
- Plattformzeilen im Social Connector verwenden jetzt ein festes CSS-Grid: Plattform-Icon, Plattformname/Status und ein gleich breiter Aktionsbereich. Aktionen sind quadratische Icon-Buttons mit Tooltip und `aria-label`; LinkedIn zeigt Analytics, Publishing-Erneuerung und Trennen in einer gemeinsamen Reihe. Meta-Aktionen sind ebenfalls iconbasiert.
- Geänderte Dateien: `src/app/[locale]/workspace/page.tsx`, `src/components/workspace/social-accounts-dialog.tsx`. Keine Datenbankmigration, keine Änderung an OAuth-Scopes oder Token-Daten, keine Production-Änderung.
- Code-Commits: `3e91dd43aa1c05d3a090d35bbc79175666bcf6af` (UI/Query-Optimierung; erster Buildversuch wegen eines fehlerhaften ternären Ausdrucks fehlgeschlagen) und `cb8d41275fe9a890ac0a64b11a0e4b79c0e105ce` (Syntaxkorrektur).
- Preview Deployment `dpl_Dx1uy3Vxs43RzaYcu2iXwwAirH62`: **READY**, Branch `fix/linkedin-community-oauth-diagnostics`, Commit `cb8d41275fe9a890ac0a64b11a0e4b79c0e105ce`, URL https://re4ct-pu3mxmqaz-grospitz-wreck-its-projects.vercel.app. Next.js Compile erfolgreich, TypeScript erfolgreich, 70/70 statische Seiten generiert; Build Completed in 13s.
- Kein Production-Deployment und keine Browser-/Mobile-E2E-Abnahme. Die gefühlte Ladezeit muss der Nutzer im Preview prüfen; es wurden gezielt unnötige Dashboard-Abfragen im Connector-Deep-Link übersprungen, keine generelle Performance-Messung durchgeführt.
- Nächster Schritt: Preview auf Desktop und Mobile prüfen: direkter Connector-Aufruf, Zeilenraster, Tooltip/Keyboard-Fokus sowie LinkedIn-Analytics-/Publishing-Aktionen. Bei Bedarf anschließend die Abfragen weiter profilieren.

## 2026-12-22 – LinkedIn OAuth Scope und Social-Dialog nachgebessert

- Der Nutzer testete und erhielt weiterhin `unauthorized_scope_error` für `openid`. Prüfung des Branch-Inhalts zeigte: der vorherige Scope-Patch war nicht im tatsächlichen Branch-Dateistand angekommen; Connect-Route forderte weiterhin `openid profile` an. Dies wird jetzt direkt im Connect-Endpunkt entfernt.
- Callback verwendet nun das bereits verbundene persönliche LinkedIn-Mitgliedskonto statt `/v2/userinfo`, da dies OpenID voraussetzt. Fehlender Member-Link wird verständlich gemeldet. Publishing bleibt getrennt.
- Social-Dialog: `initialOpen` wurde nur beim ersten Rendern ausgewertet. Wenn Navigation/Query-Parameter im bestehenden Workspace-Layout wechseln, konnte der Dialog geschlossen bleiben bis zu einem weiteren Navigationsereignis. Ein Effekt öffnet ihn jetzt bei gesetztem `initialOpen` zuverlässig.
- Keine DB-Änderungen, keine Organization-Scopes, kein Production-Deployment.
- Build/Tests: Noch ausstehend; nach Patch Preview-Build prüfen. Anschließend Preview testen, die tatsächliche OAuth-URL muss ausschließlich `r_member_profileAnalytics r_member_postAnalytics` enthalten.
- Folge-Chat: zuerst tatsächliche Branch-Dateien und OAuth-URL prüfen, nicht auf alten Deployment-Cache vertrauen.

## 2026-12-22 – LinkedIn Analytics OAuth auf freigegebene Scopes reduziert

- Echter LinkedIn-Fehler aus dem Preview-Test: `unauthorized_scope_error: Scope "openid" is not authorized for your application`.
- Ursache: Community-OAuth forderte zusätzlich `openid profile` an. Diese OIDC-Scopes sind für die separate Analytics-Freigabe nicht erforderlich und `openid` ist in der App nicht freigegeben.
- Korrektur: Community-Connect fordert jetzt ausschließlich `r_member_profileAnalytics r_member_postAnalytics` an. Der Callback ruft nicht mehr `/v2/userinfo` auf, sondern ordnet den Analytics-Token dem bereits verbundenen persönlichen LinkedIn-Mitgliedskonto im Workspace zu. Falls noch kein normales LinkedIn-Mitgliedskonto existiert, wird eine klare Aufforderung zur zuerst nötigen Verbindung angezeigt.
- Publishing OAuth, Publishing-Token, Organisation-Scopes, Datenbank und Migrationen bleiben unangetastet.
- Build: Vercel Preview für Code-Commit `0839758e96e27e714e729b25723ef3cb165aa2de` ist **READY** (`dpl_5aQt7MtgQh5oA6e94Fw1j9jpbqCE`, Branch-URL https://re4ct-git-fix-linkedin-commu-1c08cf-grospitz-wreck-its-projects.vercel.app). Next.js meldete `Compiled successfully`; TypeScript-Prüfung wurde ausgeführt; Deployment endete READY. Keine separaten Unit-/Lint-Tests. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts. Kein Production-Deployment.
- Nächster Schritt: Preview testen; OAuth-Consent sollte nur die beiden Member-Analytics-Berechtigungen anfordern. Danach prüfen, ob Token-Austausch und `memberFollowersCount?q=me` erfolgreich sind.
- Folge-Chat: OAuth-Scope und Callback-Account-Zuordnung prüfen; keine OpenID- oder Organization-Scopes hinzufügen.

## 2026-12-22 – LinkedIn Community OAuth-Diagnose verbessert

- Ursache der bisherigen undifferenzierten Meldung: Der Community-Callback hat jeden OAuth-Fehler von LinkedIn als `linkedin_community_denied` behandelt und `error_description` verworfen. Auch beim Token-Austausch wurde die Fehlerbeschreibung nicht erfasst.
- Korrektur: OAuth-Fehlercode und bereinigte, begrenzte Fehlerbeschreibung werden serverseitig protokolliert und als begrenztes Diagnosefeld an den Social-Connector weitergereicht. Die Oberfläche zeigt diese LinkedIn-Details zusätzlich zur verständlichen Fehlermeldung an. React rendert den Text escaped; Tokens, Autorisierungscodes und Secrets werden nicht ausgegeben.
- Betroffene Dateien: `src/app/api/social/linkedin/community/callback/route.ts`, `src/app/[locale]/workspace/page.tsx`, `src/components/workspace/social-accounts-dialog.tsx`.
- Keine Änderung an Publishing-OAuth, Scopes, Datenbank oder Migrationen. Kein Production-Deployment.
- Build/Tests: Vercel Preview für den Code-Stand `34e8d46735a84e0d3a951b6d9af1630f60b5915b` ist **READY** (`dpl_6mEXGUcA39gxZai48QLCjnPeCaQ2`, https://re4ct-kckt5z7zd-grospitz-wreck-its-projects.vercel.app). `npm run build`: Next.js 16.5.1/Turbopack kompiliert erfolgreich; TypeScript-Prüfung wurde gestartet und der Deployment-Build endete READY. Keine Lint-/separaten Unit-Tests ausgeführt. Nicht-blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts bleiben bestehen. Die Handover-Aktualisierung ist dokumentarisch; Anwendungscode bleibt identisch.
- LinkedIn Developer Portal: Die zusätzliche Preview-Callback-URL wurde vom Nutzer eingetragen. Branch-spezifische Vercel-Variable `LINKEDIN_COMMUNITY_REDIRECT_URI` wurde ausschließlich für Preview-Branch `fix/linkedin-community-oauth-diagnostics` angelegt (`https://re4ct-git-fix-linkedin-commu-1c08cf-grospitz-wreck-its-projects.vercel.app/api/social/linkedin/community/callback`). Die globale Variable bleibt `https://re4ct.app/api/social/linkedin/community/callback`; Production unverändert.
- Nächster Schritt: Deployment mit der neuen Branch-Variable abwarten, Preview öffnen und dort im angemeldeten Workspace **Analytics verbinden** auslösen. Nach Rückkehr die sichtbaren LinkedIn-Details (z. B. `unauthorized_scope_error`) erfassen und anhand des konkreten Codes weiterarbeiten. Kein Production-Rollout ohne Freigabe.
- Folge-Chat: zuerst diesen Eintrag und die drei genannten Dateien prüfen. Danach den echten OAuth-Rücklauf auswerten; Publishing-OAuth und Organisation-Scopes nicht verändern.

## 2026-12-22 – Brandbook-Redirect bei Workspace-Relation

- Fehlerbild laut Nutzer: Brandbook zeigt kurz einen leeren Inhaltsbereich und lädt anschließend wieder die Workspace-Übersicht. Workspace-Shell/Header bleiben sichtbar.
- Eingrenzung: Die Brandbook-Route verlangte bisher neben einer gültigen Owner-/Admin-Membership zwingend `membership.workspace` und leitete bei fehlender Relation nach `/workspace` um. Für die Abfrage der Brands ist die Relation nicht nötig; die Membership enthält bereits die maßgebliche `workspace_id`.
- Korrektur: Brandbook-Berechtigung bleibt an die aktive Membership und Owner/Admin-Rolle gebunden; Brands werden direkt über `membership.workspace_id` abgefragt. Der zentrale Resolver normalisiert die Supabase-Relation zusätzlich robust, unabhängig davon, ob sie als Objekt, Array oder null geliefert wird.
- Keine Änderung an Datenbank, Rollen, Memberships oder bestehenden Inhalten. Kein Commit auf main, kein Merge und kein Production-Deployment.
- Feature-Branch: `fix/brandbook-workspace-resolution`. Code-Commits auf diesem Branch: `0fd30dc` (Relation normalisieren), `09cae5c` (Brandbook auf workspace_id umstellen).
- Vercel Preview für Commit `7de20a7` ist **READY**: Deployment `dpl_7a4CaCpRg1NpBM5iffkWNTnbSDRP`, URL https://re4ct-9wj3jvarf-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript-Prüfung gestartet und abgeschlossen, Build Completed in 11s. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts bleiben bestehen. Lint wurde nicht separat ausgeführt. Authentifizierter Browser-E2E-Test mit dem betroffenen Konto ist weiterhin erforderlich.
- Nächster Schritt: Vercel Preview für den Feature-Branch prüfen; TypeScript-/Lint-/Build-Ergebnis dokumentieren. Danach Brandbook über Preview mit aktiver Session testen. Production unangetastet lassen.

## 2026-12-22 – Production-Rollout und Brand-Storage-Abschluss

- PR #19 wurde squash-gemerged: https://github.com/grospitz-wreck-it/re4ct/pull/19. Main-Commit: `af7005f31397c145736b4a6f1c8b22c92f5b05c8`.
- Vercel Production-Deployment `dpl_hNC91RwJb4efbMqjaYrahs4D4S52` für `af7005f`: **READY**. Next.js Build, TypeScript und statische Seitengenerierung erfolgreich. Aliase `re4ct.app` und `re4ct.vercel.app` sind diesem Deployment zugewiesen. Smoke-Test `https://re4ct.app`: HTTP 200.
- Nach Production-READY wurde `20261222110000_private_brand_assets_and_quarantine_guard.sql` angewendet. Der Bucket `brand-assets` ist jetzt `public=false`; die alte öffentliche Read-Policy wurde entfernt. Bestehende Brand-Logos werden über den authentifizierten `/api/brand-assets`-Proxy ausgeliefert. Nicht authentifizierte Proxy-Anfrage: HTTP 401.
- Policy-Audit fand und korrigierte einen potenziellen SQL-Namenskonflikt: Die Storage-Policies qualifizieren den Pfad jetzt explizit als `storage.objects.name` (Migration `20261222130000_qualify_brand_asset_storage_path.sql`). Live-RLS-Tests in Transaktionen: aktiver Workspace kann Brand-Objekt lesen (1 sichtbar) und als Owner hochladen (1 angelegt); während Downgrade-Quarantäne ist das Objekt nicht sichtbar (0). Alle Testtransaktionen wurden zurückgerollt.
- Cron-Endpunkt ist im Production-Build enthalten und in `vercel.json` stündlich registriert. Unautorisierter HTTP-Aufruf liefert erwartungsgemäß 401. Ein autorisierter manueller Cron-Lauf mit fälligem Purge-Event wurde noch nicht durchgeführt; es gab keine fälligen Testdaten. Kein Test-Purge und keine Löschung echter Storage-Objekte.
- Resend-Konfiguration ist als Production-/Preview-Environment-Key vorhanden. Es wurde keine Test-E-Mail verschickt. Automatische Downgrade-Meldungen sind weiterhin In-App; optionale E-Mail gilt für manuell versendete Admin-Meldungen.
- Live-DB-Bestand nach Tests unverändert: 1 Nutzer, 1 Workspace, 54 Content Pieces, 2 Brands, 7 Social Accounts; keine verbliebenen Test-Downgrade-Events oder -Benachrichtigungen. Temporäre Test-Workspaces/Testmeldungen entfernt, Storage-Policy-Tests vollständig transaktional zurückgerollt.
- **Rollout-Status:** Code in main und Production live; Downgrade-/Quarantäne-/Restore-/Retention-Schema und private Brand-Storage-Policies in Supabase live. Noch offen sind ein authentifizierter End-to-End-Test der Brand-Logo-Ansicht im Browser, ein autorisierter Cron-Aufruf und ein bewusst ausgelöster Resend-Mailtest. Keine bekannte Migration steht für den beschriebenen Funktionsumfang mehr aus.

## 2026-12-22 – Aktueller Stand nach Schema-Audit und Upload-Härtung

- Feature-Branch-HEAD: `d02efb4432ab28e02be93bee6ddb634140fb1eba`, ein einzelner Feature-Commit gegenüber `main`. Vercel Preview: **READY**; `npm run build` erfolgreich. Preview: https://re4ct-82kkjtczr-grospitz-wreck-its-projects.vercel.app
- Neu: `/api/media/upload-url` und `/api/media/complete` prüfen den Downgrade-Quarantänestatus vor Upload bzw. Persistierung über `workspace_has_active_downgrade`. Bei nicht prüfbarem Status wird fail-closed mit 503 abgebrochen. Die Brand-Kit-Vorschau verwendet nun ebenfalls den kontrollierten `/api/brand-assets`-Proxy.
- Read-only-Abgleich mit der verbundenen Supabase-Datenbank `re4ct` (PostgreSQL 17.6): Die benötigten Tabellen und Spalten existieren. `social_accounts.is_enabled` ist vorhanden; `content_piece_publications.status` erlaubt `needs_review`; `content_pieces.status` erlaubt `draft`. Die vorhandenen Brand-Storage-Pfade entsprechen `workspace_id/brand_id/dateiname`. Die bisherige Public-Read-Policy heißt exakt `Brand logos are publicly readable` und der Bucket `brand-assets` ist aktuell öffentlich.
- **Keine Migration angewendet und keine Daten verändert.** Die Datenbank ist dieselbe, die von der aktuellen Production-App verwendet wird. Die Migration, die `brand-assets` auf privat umstellt, darf nicht vor dem dazugehörigen Production-Code-Rollout angewendet werden: Der bisherige Production-Code lädt Logos noch über direkte Public-URLs. Ein vorgezogener Bucket-Wechsel würde die bestehende Oberfläche brechen. Deshalb wurde trotz Testbereitschaft kein Schema-/Storage-Change vorgenommen.
- Offene fachliche Punkte vor DB-Test/Rollout:
  1. Bei Business-Reaktivierung vor Purge werden Downgrade-Events aktuell storniert, aber der Automation-Trigger hat Social-Konten bereits deaktiviert und geplante Beiträge auf Entwurf zurückgesetzt. Eine automatische Wiederherstellung ist noch nicht implementiert; festlegen, ob Reaktivierung diese Zustände wiederherstellen soll oder ein manueller Reconnect/Reschedule erwartet wird.
  2. Automatische Downgrade-Meldungen gehen derzeit In-App an alle Workspace-Mitglieder. Der Admin-Meldungsversand kann optional E-Mail über Resend senden; automatischer E-Mail-Versand für Downgrades ist noch nicht angebunden.
  3. Bereits vor dem Rollout ausgestellte R2-Presigned-URLs können bis zum ursprünglichen Ablauf (maximal eine Stunde) gültig bleiben. Neue Medien laufen durch den authentifizierten Proxy.
- Publisher-Quellen und Consent-Nachweise sind ausdrücklich nicht Teil des Business-Purges. Production wurde nicht deployed; die Migrationen sind in Supabase noch nicht eingespielt.

## 2026-12-22 – Aktueller Build- und Implementierungsstand

- Feature-Branch-HEAD: `2b88fd9f7f2018b4e224f78f9b4f0428143b432e` (ein einzelner Commit gegenüber `main`). Vercel Preview für diesen Commit: **READY**; `npm run build` einschließlich TypeScript-Prüfung erfolgreich. Preview: https://re4ct-oh1mi3q41-grospitz-wreck-its-projects.vercel.app
- Neue Medien werden ausschließlich über `/api/media/[assetId]` ausgeliefert; die Route erzwingt Authentifizierung, Mitgliedschaft und RLS. Brand-Assets werden durch die neue Migration auf private Storage-Auslieferung umgestellt und über `/api/brand-assets` kontrolliert ausgeliefert. R2-Read-URLs für ältere Pfade sind auf 60 Sekunden begrenzt; vor der Umstellung ausgestellte URLs können noch bis zu ihrer ursprünglichen Ablaufzeit (maximal eine Stunde) funktionieren.
- Downgrade pausiert künftig Social-Konten und geplante Veröffentlichungen sofort. Der Retention-Cron löscht nach Fristablauf R2- und Supabase-Storage-Präfixe, Content, Brands und Social-Verbindungen. Abgebrochene Purge-Läufe mit veraltetem `purging`-Status werden nach 15 Minuten erneut beansprucht; die Löschschritte sind auf Wiederholung ausgelegt.
- **Nicht ausgeführt:** Keine Migration auf Supabase angewendet, kein Test-Downgrade, keine echten Storage-Löschungen, kein Resend-Testversand. Es gibt keine isolierte Datenbank; Production-Daten wurden nicht angefasst und Production wurde nicht deployed.
- **Freigabesperre:** Vor dem produktiven Rollout müssen die Migrationen anhand des tatsächlichen Production-Schemas geprüft und in einem abgestimmten Wartungs-/Rolloutfenster angewendet werden. Zusätzlich muss der komplette Medien-/Brand-Asset-Fluss nach Migration manuell geprüft werden. Der Preview-Build bestätigt nur den Anwendungscode, nicht das Datenbankverhalten.

## 2026-12-22 – Downgrade-Automation sofort angehalten

- Neue Migration ergänzt einen Trigger auf Downgrade-Events: Social-Konten werden deaktiviert, geplante/laufende Content Pieces auf Entwurf zurückgesetzt und noch offene bzw. laufende Publication-Jobs auf `needs_review` gesetzt. So kann der service-role-Publish-Cron nicht einfach weiter veröffentlichen, obwohl die Workspace-Oberfläche gesperrt ist. Bereits extern gestartete Meta-/LinkedIn-Requests lassen sich naturgemäß nicht rückwirkend abbrechen.
- Der Retention-Purge löscht jetzt zusätzlich R2-Objekte unter dem Workspace-Präfix (inklusive nicht in `content_media_assets` registrierter Upload-Reste) und den Supabase-Storage-Präfix `content-media`. OAuth-Tokens, Social Comments und Metrik-Snapshots werden beim Löschen der Social Accounts über FK-Cascades entfernt.
- Neu hochgeladene Medien werden über `/api/media/[assetId]` ausgeliefert; der Zugriff läuft damit durch Authentifizierung, Workspace-Mitgliedschaft und RLS-Quarantäne statt über einen direkten R2-Presigned-Link. Bereits vorher ausgegebene Links können bis zu ihrer ursprünglichen Ablaufzeit (maximal eine Stunde) noch funktionieren.
- Letzter bestätigter Preview-Build: Commit `9e67b14` READY. Die gerade ergänzte Automation-/Prefix-Purge-Änderung ist noch nicht gebaut. Datenbankmigrationen wurden nicht ausgeführt; keine produktiven Daten verändert.

## 2026-12-22 – Buildkorrektur nach Storage-Absicherung

- Vercel Preview für Commit `2d015965` hat erfolgreich kompiliert, ist aber im TypeScript-Check an der nullable Rückgabe von `extractPath()` in `src/app/api/brand-assets/route.ts` gescheitert. Vor dem Split wird jetzt explizit auf `null` geprüft.
- Preview-Build für den korrigierten Stand steht noch aus. Es wurde keine Migration ausgeführt und Production blieb unverändert.

## 2026-12-22 – Nachbesserung: Storage-Quarantäne und Social-Purge

- `brand-assets` wird in der neuen Migration auf private Storage-Auslieferung umgestellt. Die bisherige öffentliche SELECT-Policy wird entfernt; authentifizierte Workspace-Mitglieder dürfen aktive Brand-Assets nur lesen, solange kein Downgrade-Event den Workspace quarantänisiert. Plattform-Admins können über den kontrollierten API-Proxy weiterhin ein Asset prüfen.
- Neuer `/api/brand-assets`-Proxy löst gespeicherte alte Public-URLs oder neue Storage-Pfade serverseitig auf und liefert das Objekt ohne Cache aus. Der Brand-Kit-Upload speichert künftig den Storage-Pfad statt einer öffentlichen URL. Bestehende URLs werden im Editor in den Proxy umgeleitet.
- Privilegierte `save_brand_kit`-Updates werden zusätzlich durch einen DB-Trigger während der Quarantäne blockiert; RLS allein wäre wegen `SECURITY DEFINER` nicht ausreichend.
- Der Retention-Purge löscht nach Ablauf nun auch `social_accounts`; abhängige OAuth-Tokens, Social Comments, Sync-State und Account-Metriken werden über FK-Cascades entfernt. Publisher-Quellen und Consent-Nachweise bleiben unberührt.
- Kein Datenbankzugriff und keine Migration ausgeführt. Kein isoliertes DB-System vorhanden. Die Migration muss vor Produktivfreigabe anhand des realen Schemas und mit kontrolliertem Rollout geprüft werden. Der Preview-Build ist für den vorherigen Commit `e75159b` als READY bestätigt; dieser Nachbesserungsstand ist noch nicht gebaut.

## 2026-12-22 – Business-Downgrade: Quarantäne und Purge-Cron ergänzt

- Ergänzende Migration legt eine SECURITY DEFINER-Prüffunktion an und ergänzt restriktive RLS-Policies für Content Pieces, Medien, Brands, Social Accounts, Social Comments und Content Targets. Solange ein Downgrade-Ereignis pending/purging/failed/completed ist, sind diese Datensätze für authenticated Workspace-Mitglieder nicht sichtbar oder veränderbar. Service-Role bleibt für den Purge zuständig.
- Neuer Cron-Endpunkt `/api/cron/purge-business-downgrades` verarbeitet fällige Events, beansprucht sie statusbasiert, löscht Content-Medien aus R2/Supabase, Brand-Assets aus dem Storage sowie Content Pieces und Brands. Fehler bleiben als failed mit Fehlertext retry-fähig. Der Endpunkt ist in `vercel.json` stündlich eingeplant.
- Einschränkungen: Der Storage-Bucket `brand-assets` ist weiterhin öffentlich; öffentliche bereits bekannte URLs können die RLS-Sperre umgehen. Außerdem können bereits ausgestellte R2-Presigned-URLs bis zu ihrem Ablauf (aktuell bis zu einer Stunde) weiter funktionieren. Daher ist die sofortige vollständige Asset-Sperre noch NICHT nachgewiesen. Vor Freigabe müssen öffentliche Brand-Assets privat/über kontrollierte Route ausgeliefert und Presigned-URL-Laufzeiten bzw. Revocation-Strategie behandelt werden.
- Purge löscht Brands und Content samt Medien. Publisher-Consent-Tabellen werden nicht angefasst. Weitere Asset-Kategorien (z. B. externe Social-Posts, OAuth-Verbindungen, Analytics-Snapshots, sonstige Storage-Pfade) sind nicht Teil dieses Purges und müssen fachlich separat entschieden werden.
- Kein Build, Typecheck, Lint, Migrationstest oder Deployment ausgeführt.

## 2026-12-22 – Business-Downgrade: Gesamtstand dieses Implementierungsschritts

- Feature-Branch: `feature/business-downgrade-retention-admin-notifier`, Ausgangspunkt `de15d4f1060064bd17aaa9c1a23af61ebfe24104`. Alle Änderungen dieses Arbeitsschritts werden als ein einzelner Commit auf dem Feature-Branch gehalten.
- Global konfigurierbare Aufbewahrungsfrist in `platform_settings`, Default 365 Tage, Bereich 1–3650. Beim Downgrade wird die Frist in `workspace_downgrade_events` festgeschrieben; spätere Änderungen des Defaults ändern laufende Fristen nicht.
- Effektiver Business→Free-Wechsel wird sowohl bei `plan_id=free` als auch bei Statuswechsel aus active/trialing (z. B. past_due, cancelled, suspended) protokolliert. Reaktivierung/Upgrade bricht nur Events ab, deren Purge noch nicht begonnen hat.
- Alle Workspace-Mitglieder erhalten eine In-App-Meldung. Der Nutzer sieht ausschließlich eigene Meldungen unter `/workspace/notifications` und kann sie als gelesen markieren. Plattform-Admins verwalten gezielte Nachrichten unter `/abyss/messages`; optionaler E-Mail-Versand erfolgt über Resend, wenn `RESEND_API_KEY` gesetzt ist. Die Downgrade-Automatik sendet aktuell nur In-App.
- `/abyss/system` erlaubt Plattform-Admins, die globale Retention zu ändern.
- Restriktive RLS-Policies sperren für authenticated Workspace-Mitglieder Content Pieces, Medien, Brands, Brand Voice, Social Accounts, Social Comments und Content Targets, solange ein Downgrade-Event nicht cancelled ist. Auch completed Events bleiben quarantined, damit zurückgebliebene Daten nicht nach dem Purge wieder sichtbar werden.
- Stündlicher Cron `/api/cron/purge-business-downgrades` beansprucht fällige Events statusbasiert und löscht Content-Medien aus R2/Supabase, Brand-Assets aus dem Storage sowie Content Pieces und Brands. Fehler bleiben als failed mit Fehlertext retry-fähig. Publisher-Consent-Tabellen werden nicht angefasst.
- **Noch offene Sicherheits-/Produktgrenzen:** Der Storage-Bucket `brand-assets` ist weiterhin öffentlich; bereits bekannte öffentliche URLs umgehen RLS. Bereits ausgestellte R2-Presigned-URLs können bis zum Ablauf (bis zu einer Stunde) weiter funktionieren. Deshalb ist die sofortige vollständige Asset-Sperre noch nicht gewährleistet. Vor Freigabe müssen öffentliche Brand-Assets privat/über kontrollierte Route ausgeliefert und Presigned-URL-Revocation/Laufzeiten behandelt werden.
- Der Purge umfasst derzeit nicht externe Social-Posts, OAuth-Verbindungen, Analytics-Snapshots und weitere mögliche Asset-/Datenkategorien. Diese müssen separat inventarisiert und mit Blick auf externe Veröffentlichung, Wiederverwendbarkeit und gesetzliche Aufbewahrung entschieden werden. Rechtlich relevante Publisher-Consent-Nachweise bleiben ausdrücklich außerhalb des Purges.
- Prüfung: statische Code-/Migrationssichtung. Kein lokaler Build, Typecheck, Lint, Migrationstest gegen Supabase oder echter Resend-Testversand. Keine produktiven Daten verändert. Vercel Preview war zum letzten Check noch nicht angelegt/auffindbar; Production wurde nicht deployed.
- Nächster Schritt: Storage-Zugriff für Brand-Assets und bereits ausgestellte Medien-URLs schließen, übrige Business-Datenkategorien inventarisieren, danach Migration auf isolierter DB testen und Build/Typecheck/Lint ausführen. Erst danach Preview testen und offene Akzeptanzkriterien schließen.

## 2026-12-21 – Free-Tarif als persönlicher Workspace und Rollenmodell geprüft

- Produktentscheidung ergänzt: Free ist ein persönlicher Workspace für eine Person; keine gemeinsamen Workspaces/Teammitglieder/Einladungen. Upgrade auf Business erfolgt im selben Workspace; bestehende Inhalte und Einstellungen sollen erhalten bleiben.
- Nutzungsbedingungen DE/EN entsprechend präzisiert.
- Rollenmodell im Ist-Code geprüft: `workspace_memberships.role` erlaubt in der DB `owner`, `admin`, `editor`, `viewer`. Die aktuelle Teamoberfläche stellt jedoch nur Owner, Admin und Editor dar; Viewer ist derzeit kein vollständig angebotener/konfigurierbarer UI-Rollentyp. Einladungen können Editor vergeben; Owner kann zusätzlich Admin vergeben. Admins dürfen keine Admin-Rolle vergeben oder andere Admins herabstufen/entfernen.
- Separat existiert `platform_user_roles` mit globalen Plattformrollen `platform_admin`, `partner`, `publisher`, `creator`; das sind keine Workspace-Rollen und dürfen nicht mit Tarif-/Workspace-Berechtigungen vermischt werden.
- Konsequenz: Grundgerüst für Workspace-Rollen ist vorhanden, aber noch kein vollständiges Rollen-/Berechtigungskonzept für Business. Vor allem Viewer-Rolle, konkrete Rechte-Matrix, aktiver Workspace-Kontext und serverseitige Tarif-Entitlements müssen sauber definiert werden.
- Wichtiger technischer Befund: mehrere bestehende Team-/Workspace-Serveraktionen wählen per `.limit(1).maybeSingle()` einen Workspace des Nutzers statt einen explizit aktiven Workspace. Das passt nicht zuverlässig zum beschlossenen Modell mit mehreren Workspaces und unterschiedlichen Tarifen; muss bei der Entitlement-Implementierung mitbehoben werden.
- Prüfungen: DE/EN JSON erneut nicht per Build, sondern inhaltlich bearbeitet; kein Build/Typecheck/E2E ausgeführt. Keine Migration und keine Deployment-Änderung.
- Nächster Schritt: Workspace-Kontext zentralisieren und Rollen-/Rechte-Matrix definieren; anschließend Free-Einladungsblock und Business-Entitlements serverseitig durchsetzen.

## 2026-12-21 – Workspace-basierte Free-/Business-Tarife in Terms festgehalten

- Produktentscheidung bestätigt: Tarif und Abonnement gelten pro Workspace, nicht accountweit. Der Workspace-Owner ist Vertragspartner und Zahlungspflichtiger; Business-Funktionen gelten für alle Workspace-Mitglieder entsprechend ihrer Rollen. Mehrere Workspaces eines Nutzers können unterschiedliche Tarife haben.
- Nutzungsbedingungen DE/EN angepasst: Workspace-Vertragsmodell, Business-Nutzung durch Mitglieder, N18T/Publisher als Business-Funktion mit gesonderter Freischaltung und Quellen-/Rechteautorisierung, Checkout als maßgebliche Stelle für Preise, Kontingente und Kündigung.
- Klarstellung aufgenommen: Die Bezeichnung „Business“ macht einen Owner nicht automatisch zum Unternehmer; die rechtliche Einordnung richtet sich nach dem tatsächlichen Vertragszweck.
- Bewusste Grenze: Keine Preise, Limits, Downgrade-Fristen oder konkrete Feature-Matrix erfunden. Diese müssen vor Checkout/Veröffentlichung produktseitig festgelegt werden.
- Technischer Ist-Stand: Im Code ist Publisher-Zugriff derzeit über platform_user_roles (publisher/platform_admin) geregelt, nicht über Workspace-Plan-Entitlements. Billing-/Entitlement-Implementierung ist daher noch offen; die neuen Terms sind weiterhin ein Arbeitsentwurf und dürfen nicht als bereits technisch durchgesetzte Tariflogik verstanden werden.
- Prüfungen: Repository-Dateien und package.json gelesen. In dieser Änderung kein lokaler Build, Lint, Typecheck oder E2E-Test ausgeführt; keine Migration, keine produktive Datenänderung, kein Deployment verifiziert.
- Nächster Schritt: Datenmodell und serverseitige Entitlement-Prüfung für Workspace-Pläne entwerfen; vor Implementierung die Free-/Business-Leistungsgrenzen und Publisher-Zugriff pro Workspace festlegen.

## 2026-12-21 – Handover nach Audit-Dokumentationsbuild aktualisiert

- Letzter abgeschlossener Production-Build: Commit `4a554d5912879a1d89f594770b3c002c3823dfcd`, Deployment `dpl_HDZEU8RpQYKS1MUNDozZWJCK7wjy`, Status READY; Production-Aliase einschließlich re4ct.app, Region iad1.
- Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich, 61/61 statische Seiten generiert, Build Completed in 12s.
- Build-Warnungen unverändert: npm unbekannte Konfiguration `cache-dir`; Install-Scripts `@parcel/watcher` und `@swc/core` nicht freigegeben. Kein separater ESLint- oder Browser-/Mobile-QA-Lauf.
- Audit-Dokumentation korrigiert: echte FK-Referenzen und ON DELETE-Regeln zu `auth.users` dokumentiert. RESTRICT-Beziehungen erfordern ein geplantes Lösch-/Pseudonymisierungskonzept; Publisher-Consent-Ereignisse nicht blind löschen.
- Aktueller main-Commit vor diesem Handover-Update: `4a554d5912879a1d89f594770b3c002c3823dfcd`.
- Nächster sinnvoller Implementierungsschritt: Löschmodell für Account und Workspace definieren. Erforderliche fachliche Entscheidung: Was soll bei Löschung eines Users mit Workspaces geschehen, in denen weitere Mitglieder arbeiten? Ohne diese Regel keine destruktive Implementierung.

## 2026-12-21 – Auth-User-FK-Löschregeln geprüft

- Zusätzliche Live-Abfrage der Foreign Keys zu `auth.users` korrigiert die frühere Annahme: mehrere Tabellen besitzen explizite User-FKs. Die Löschregeln sind gemischt: CASCADE bei Memberships, Workspaces und Publisher-Daten; SET NULL bei optionalen Admin-/Erstellerverweisen; RESTRICT u. a. bei brands.created_by, content_media_assets.created_by, content_pieces.created_by, social_accounts.connected_by und publisher_source_consent_events.user_id.
- Konsequenz: Ein direkter Auth-User-Delete ist nicht ohne Vorbereitung zuverlässig. Shared Workspace-Daten müssen ggf. einem verbleibenden Owner zugeordnet werden; Publisher-Consent-Ereignisse dürfen nicht unbedacht gelöscht werden, da sie Nachweise enthalten können.
- Dokumentation korrigiert: Die frühere Formulierung, es gebe keine nachgewiesenen FK-Kaskaden, wurde durch die tatsächlichen FK-Löschregeln ersetzt. Ebenfalls korrigiert: Zwei Sicherheitsmigrationen wurden produktiv angewendet; es wurden keine Nutzerdaten/Content-Datensätze verändert.
- Letzter abgeschlossener Vercel-Production-Build: Commit `be2f1e70b53836890e6c895a057445181113aa0f`, Deployment `dpl_71n9dBfG6Y94hGHNYQkuQ7F1zqFf`, Status READY; Production-Aliase einschließlich re4ct.app, Region iad1. Next.js 16.5.1/Turbopack compile erfolgreich, TypeScript erfolgreich, 61/61 statische Seiten generiert. Buildzeit ca. 12s. Warnungen: npm-Konfiguration `cache-dir` unbekannt; Install-Scripts `@parcel/watcher` und `@swc/core` nicht freigegeben. Kein separater ESLint- oder Browser-QA-Lauf.
- Nächster Schritt: Löschmodell mit Shared-Workspace-Regeln, Owner-Transfer, R2-Storage-Bereinigung und dokumentierter Behandlung der Publisher-Consent-Nachweise spezifizieren. Keine produktive Löschung durchführen, bevor diese Regeln feststehen.

## 2026-12-21 – KI-Datenflüsse routeweise inventarisiert

- `/api/ai/generate`: Nutzereingabe, strukturierter Kontext (Sprache, Plattformen, Brand Voice, Zielgruppe, Ziel) und optional bis zu zehn ausgewählte R2-Bilder (gemeinsam max. 10 MB) werden an den konfigurierten Textprovider gesendet.
- `/api/ai/adapt-layout`: Format-/Layout-Layer, ausgewählte Markendaten (Name, Farben, Fonts), Caption und Hashtags werden an den konfigurierten Textprovider gesendet.
- `/api/ai/image`: Bildprompt wird sowohl an Cloudflare Llama Guard zur Sicherheitsklassifizierung als auch an das Cloudflare-Bildmodell gesendet.
- `/api/ai/transcribe`: Audioaufnahme bis 8 MB wird an Cloudflare Whisper gesendet.
- `/api/ai/draft` persistiert Entwürfe und ruft selbst keinen KI-Provider auf.
- Vercel-Env-Abfrage konnte den Wert von `AI_PROVIDER` trotz Decrypt-Option nicht lesbar liefern; der aktive Textprovider bleibt unbekannt. Keine Secret-Werte dokumentiert.
- Offener Punkt: R2-Upload-URL wird vor dem DB-Metadatensatz erzeugt. Wenn ein Upload nicht abgeschlossen wird, kann ein R2-Objekt ohne DB-Referenz verbleiben. Da die Lifecycle-Konfiguration keine Ablaufregel für normale Objekte enthält, ist ein periodischer Orphan-Abgleich erforderlich.
- Letzter abgeschlossener Vercel-Production-Build: Commit `7e35cc0b99c56dc8248746ed0aaa14bfaab1c623`, Deployment `dpl_9J4Ua4tmXKxaBHycJ3rpmVHJaRbi`, Status READY; Production-Aliase einschließlich re4ct.app, Region iad1. Next.js 16.5.1/Turbopack compile erfolgreich, TypeScript erfolgreich, 61/61 statische Seiten generiert. Buildzeit ca. 12s. Warnungen: unbekannte npm-Konfiguration `cache-dir`; Install-Scripts für `@parcel/watcher` und `@swc/core` nicht freigegeben. Kein separater ESLint- oder Browser-QA-Lauf.
- Geänderte Dateien in diesem Commit: `docs/PRIVACY-OPEN-POINTS.md`, `docs/HANDOVER.md`.
- Nächster Schritt: sicherer Workspace-/Account-Löschprozess und R2-Orphan-Cleanup; zuerst Eigentümer-/Mehrworkspace-Semantik und Aufbewahrung von Publisher-Consent-Auditdaten festlegen.

## 2026-12-21 – Privacy-Audit: R2-Retention und Social-Disconnect ergänzt

- R2-Lifecycle live über Cloudflare API geprüft: Bucket `re4ct-media` hat ausschließlich eine Regel zum Abbruch unvollständiger Multipart-Uploads nach sieben Tagen. Für reguläre Objekte existiert keine automatische Ablaufregel.
- Konsequenz: Workspace-/Account-Löschung muss R2-Objekte explizit löschen; zusätzlich können nicht fertig abgeschlossene Uploads als verwaiste Objekte bestehen bleiben. Ein DB-CASCADE allein genügt nicht.
- Social-Disconnect-Code geprüft: `disconnectSocialAccount` und `disconnectMetaConnection` löschen die Social-Account-Zeilen; laut Live-FK-Regeln werden Tokens, Community-Tokens, Kommentare, Metrik-Snapshots und Sync-Status per CASCADE gelöscht. `is_enabled=false` ist dagegen nur Deaktivierung und keine Löschung.
- RLS-Tabellen ohne Policies korrekt gezählt: 17 Tabellen. Diese besitzen keine authenticated DML-Grants; die geprüften backend-only Tabellen sind damit nicht direkt für normale Clientrollen freigegeben.
- Vercel-Deployment für Commit `e98ffe8d98869cd6a2432ea072e61e9ee8708a28` ist READY: `dpl_BZe2NmFsPSXz9NSa5fRkwGGqLHU5`, Production-Aliase einschließlich re4ct.app, Build in iad1. Next.js 16.5.1/Turbopack compile erfolgreich, TypeScript erfolgreich, 61/61 statische Seiten generiert. Buildzeit 12s. Warnungen: unbekannte npm-Konfiguration `cache-dir`; Install-Scripts für `@parcel/watcher` und `@swc/core` nicht freigegeben. Kein separater ESLint- oder Browser-QA-Lauf.
- Die beiden Sicherheitsmigrationen `20261221073415` und `20261221073430` sind produktiv angewendet und als SQL-Dateien im Repository versioniert. Live-Verifikation: 0/26 Public-Tabellen mit anon SELECT oder TRUNCATE; 0 anon EXECUTE-Rechte auf Public-Funktionen.
- Verbleibender Rechte-Restpunkt: Default-ACL von `supabase_admin` enthält weiterhin anon-Rechte; Änderung aus aktuellem Migrationskontext nicht möglich. Die Default-ACL von postgres ist korrigiert.
- Keine Nutzerdaten für den Audit verändert. Keine Account-/Workspace-Löschung durchgeführt.
- Geänderte Dateien in diesem Commit: `docs/PRIVACY-OPEN-POINTS.md`, `docs/HANDOVER.md`.
- Nächster Schritt: sicheren, wiederholbaren Workspace-/Account-Löschprozess inklusive R2-Orphan-Cleanup entwerfen; davor Owner-/Mehrworkspace-Semantik und Aufbewahrung gesetzlicher/Publisher-Consent-Nachweise klären.

## 2026-12-21 – Supabase-Anonymous-Rechte gehärtet

- Nach Live-Prüfung der produktiven Grants wurden unnötige Rechte der Rolle `anon` auf dem Schema public festgestellt. Darunter waren Tabellenrechte einschließlich TRUNCATE; RLS schützt TRUNCATE nicht.
- Produktiv angewendet: `20261221073415_revoke_anon_public_schema_privileges` (alle bestehenden Tabellen-, Sequenz- und Funktionsrechte für anon entzogen) sowie `20261221073430_revoke_anon_default_public_privileges` (Default-Rechte für neue Objekte der Rolle postgres entzogen).
- Verifikation nach Anwendung: 0/26 Public-Tabellen mit anon SELECT, 0/26 mit anon TRUNCATE; 0 anon EXECUTE-Rechte auf Public-Funktionen. Bestehende authenticated-Policies blieben unverändert.
- Einschränkung: Default-ACL des Eigentümers supabase_admin enthält weiterhin anon-Rechte. Der Versuch, diese ACL im aktuellen Migrationskontext zu ändern, wurde mit „permission denied to change default privileges“ abgelehnt. Für Objekte, die unter diesem Eigentümer neu angelegt werden, bleibt explizite Rechteprüfung erforderlich.
- Migrationen sind produktiv angewendet und müssen im Repository mit exakt denselben SQL-Inhalten versioniert bleiben.
- Keine Nutzerdaten oder Content-Datensätze verändert. Keine App-Codeänderung.
- Letzter abgeschlossener Vercel-Production-Build: Commit `443928f4f7b2a0add8668b312e8c46d9b553b15c`, Deployment `dpl_CA17rnARt3masbM9YFwfsTZvsRMX`, Status READY; Region iad1. Dieser Build enthielt die vorangegangene Dokumentationsaktualisierung, noch nicht die jetzt ergänzten SQL-Migrationsdateien.
- Nächster Schritt: SQL-Migrationsdateien und aktualisierte Audit-/Handover-Dokumentation gemeinsam in main versionieren; danach Vercel-Build prüfen und Handover erneut aktualisieren.

## 2026-12-21 – Vertiefte technische Datenschutzprüfung

- Erneute Bestandsaufnahme auf dem aktuellen main-Stand `d7550274f42ae6ac41ec1445a80e84db9e219f22`; Manifest `re4ct-development-manifest.md` als verbindliche Arbeitsgrundlage gelesen.
- Produktives Supabase-Projekt live abgefragt: Region eu-west-1, Status ACTIVE_HEALTHY; Migrationen bis `20261220091444` registriert.
- Live-SQL zu RLS: bei allen 26 geprüften Public-Tabellen RLS aktiviert. 11 Tabellen haben keine Policy. Das ist für normale Rollen zunächst deny-by-default, muss aber gegen Grants und Service-Role-Zugriffe weiter geprüft werden.
- Live-SQL zu Foreign Keys: Workspace-/Content-Beziehungen nutzen vielfach CASCADE; Social Account Tokens, Community Tokens, Kommentare, Metrik-Snapshots und Sync-Status werden beim Löschen des Social Accounts per CASCADE entfernt. R2-Objekte werden durch DB-CASCADE nicht gelöscht.
- Kritischer offener Befund: Ein vollständiger Workspace-/Account-Löschpfad ist nicht nachgewiesen. Eine reine DB-Kaskade würde externe R2-Medien als verwaiste Objekte zurücklassen. Mehrere user_id-Referenzen besitzen keine nachgewiesene FK-Kaskade zu auth.users.
- Social-Kommentare enthalten in der Live-Schemadefinition u. a. Autorennamen/-IDs, Kommentar- und Posttexte sowie Permalinks. Metrik-Snapshots sind datumsbezogen; keine allgemeine Retention implementiert/nachgewiesen.
- Supabase-Logs: Quellen auth_logs, auth_audit_logs, edge_logs, postgres_logs und weitere. Die abgefragte Stichprobe deckt nur ca. 24 Stunden ab; Retention bleibt unbekannt.
- Vercel-Env-Metadaten ohne Entschlüsselung geprüft. Cloudflare/OpenAI/Gemini-Variablen sind konfiguriert; der aktive AI_PROVIDER wurde nicht festgestellt. Keine Secret-Werte in die Dokumentation übernommen.
- Resend: re4ct.app verifiziert, Region eu-west-1, Versand aktiv; Open-/Click-Tracking deaktiviert. Im Code wird Resend für Workspace-Einladungen genutzt.
- Cloudflare-Account-API liefert keine nachweisbare DPA-Akzeptanzhistorie. Keine produktiven Daten verändert, keine Migration ausgeführt.
- Geänderte Dateien: `docs/PRIVACY-OPEN-POINTS.md`, `docs/HANDOVER.md`.
- Tests/Build: Kein Code geändert; kein Build ausgeführt. Dokumentationsänderung ist noch nicht committed.
- Nächster Schritt: tatsächliche Grants und Admin-/Service-Role-Pfade prüfen; Social-Disconnect-Implementierung und R2-Lifecycle untersuchen; danach einen sicheren, zweistufigen Löschpfad für Workspace/Account entwerfen (Storage-Bereinigung vor DB-CASCADE, Fehler-/Retry-Handling).

## 2026-12-21 – Production-Build Datenschutzseite erfolgreich

- Vercel-Production-Deployment für Commit 065d18ccca762a4753a3df9ad4c908437a7b1cfd ist READY.
- Next.js 16.5.1/Turbopack: optimierter Produktionsbuild abgeschlossen; TypeScript-Prüfung abgeschlossen; Build-Ausgabe erfolgreich bereitgestellt (11 Sekunden Buildzeit).
- Vercel-Buildwarnungen: npm meldet unbekannte Konfiguration cache-dir sowie nicht freigegebene Install-Scripts für @swc/core und @parcel/watcher. Sie haben diesen Build nicht verhindert.
- Kein separater ESLint-Lauf und keine lokale Browser-/Mobile-QA ausgeführt. Die Route wurde im Produktionsbuild erfasst; visuelle Live-Abnahme bleibt sinnvoll.
- Production Deployment: https://re4ct-grospitz-wreck-its-projects.vercel.app (Deployment-ID dpl_EuA1iWDrX74ZrPV7hrCZgiiE9hcT).
- Nächster Schritt: offene Punkte aus docs/PRIVACY-OPEN-POINTS.md nach Priorität schließen; insbesondere Cloudflare-DPA-Nachweis, Provider-Verträge/Regionen/Retention und vollständige Account-/Workspace-Löschung.


## 2026-12-21 – Datenschutzseite konkretisiert (DE/EN)

- Die bisherige kurze Datenschutz-Draftseite wurde durch eine zweisprachige, funktionsbezogene Datenschutzerklärung mit 15 Abschnitten ersetzt. Der gelbe öffentliche Draft-Hinweis ist entfernt.
- Inhalte beruhen auf geprüftem Anwendungscode und verfügbaren Kontoinformationen: Auth/Workspace, Supabase, Vercel, R2-Medien, KI-Provider, Meta/LinkedIn, Resend-Einladungen, notwendige Sitzungscookies, Rechte, Aufbewahrung und Löschung.
- Belegte Frist: Entwürfe im Papierkorb werden nach zehn Tagen inklusive zugehöriger Medien gelöscht. Keine pauschale Retention für übrige Daten behauptet.
- Social-Tokens werden als AES-256-GCM verschlüsselt gespeichert. Workspace-Einladungen laufen nach sieben Tagen ab. Resend wird im Code für Workspace-Einladungen genutzt; Auth-Mail-SMTP-Weg bleibt offen.
- Supabase-Projektregion eu-west-1 und Resend-Kontoversandregion eu-west-1 benannt. Vercel-Region/Log-Retention sowie Provider-Backups bleiben ausdrücklich unbestätigt.
- Cloudflare-DPA v3 ist als Dokument vorhanden; die Annahme ist über die verfügbare API nicht nachweisbar und wird nicht als erfolgt dargestellt.
- Neue interne Liste docs/PRIVACY-OPEN-POINTS.md priorisiert die noch erforderlichen Nachweise und Betriebsentscheidungen.
- Geänderte Dateien: src/app/[locale]/datenschutz/page.tsx, docs/PRIVACY-OPEN-POINTS.md, docs/HANDOVER.md.
- Keine Migration, Dependency oder Env-Variable.
- Build/Typecheck/Lint/Browser-QA: nicht lokal ausführbar über die GitHub-Dateioperationen; kein lokaler Build wurde ausgeführt. Vor Merge/Deployment müssen npm run typecheck, npm run lint und npm run build in einer Runtime ausgeführt und die DE/EN-Seite visuell geprüft werden. Daher ist dies noch kein als build-geprüft übergebener Zyklus.
- Nächster Schritt: CI/Vercel-Build nach Übernahme prüfen, anschließend offene Vertrags-/Retention-/Löschpunkte gemäß docs/PRIVACY-OPEN-POINTS.md schließen.

## 2026-12-21 – Rechtliche Seiten im öffentlichen Footer verlinkt

- Der öffentliche Landingpage-Footer verlinkt jetzt in Deutsch und Englisch auf Nutzungsbedingungen/Terms, Datenschutz/Privacy und Impressum/Legal notice. Die Kontaktmöglichkeit bleibt erhalten.
- Die drei rechtlichen Seiten verlinken sich gegenseitig; die Datenschutzseite hat nun ebenfalls die gemeinsame Legal-Navigation am Seitenende.
- Sprachabhängige Bezeichnungen und der passende Nutzungsbedingungen-Pfad (`/agb` bzw. `/terms`) werden über die bestehende Locale-Erkennung gesetzt. Keine neue Dependency, Migration oder Umgebungsvariable.
- Geänderte Dateien: `src/components/marketing/landing-page.tsx`, `src/app/[locale]/datenschutz/page.tsx`, `docs/HANDOVER.md`.
- Build/Typecheck/Lint/Browser-QA: über die GitHub-Dateioperationen nicht lokal ausführbar; nach dem Commit den Vercel-Production-Build prüfen und Footer auf DE/EN sowie Mobile/Desktop visuell abnehmen.
- Datenschutz-Inhalt bleibt ausdrücklich noch nicht veröffentlichungsreif: tatsächliche Anbieter, Datenübermittlungen und Aufbewahrungsfristen müssen gegen die produktive Konfiguration final verifiziert werden.

## 2026-12-20 – Lint-Paket: Render-Ref-Zugriffe in den Canvas-Editoren

- `src/components/admin/abyss-template-editor.tsx`: Der kurzlebige Pointer-Gesture-Zustand wird als React-State statt als während des Renderpfads ausgewerteter Ref gehalten. Start, Bewegung, Ende und Abbruch der Gruppen-/Layer-Transformation bleiben gleich; während Pointer-Move wird weiterhin nur das Dokument aktualisiert.
- `src/components/workspace/content-studio.tsx`: Die Canvas-Breite wird nicht mehr direkt über `previewCanvasRef.current` beim Rendern gelesen. Ein `ResizeObserver` misst die Preview-Fläche und aktualisiert einen State-Wert, der die Schriftgrößen-Skalierung der Ebenen speist. Damit bleibt die Größenanpassung responsiv.
- Keine UI- oder Datenmodelländerung beabsichtigt, keine Dependency, Migration oder ESLint-Ausnahme.
- Ausgangslage des vorherigen Pakets (`85c1d36`): TypeScript erfolgreich, Vercel Preview **READY**; Lint 46 Fehler / 32 Warnungen. Der CI-Buildschritt wurde wegen verbleibender Lint-Fehler übersprungen.
- Nach Commit TypeScript, Lint und Vercel-Build prüfen; insbesondere Pointer-Drag/Resize/Rotate sowie Canvas-Textskalierung bei Resize im Preview funktional testen.

## 2026-12-20 – Lint-Paket: AI-Provider-Antworten sicher typisiert

- Vorheriges Social-Comment-Paket: TypeScript erfolgreich; Vercel Preview für `ded87d6` **READY**. GitHub-Lint sank von 67 auf **52 Errors** bei 32 Warnungen. Der GitHub-Buildschritt wurde wegen der weiterhin vorhandenen Lint-Baseline übersprungen; Vercel hat den Next.js-Build erfolgreich abgeschlossen.
- `src/lib/ai/provider.ts`: Provider-Antworten werden als `unknown` eingelesen und über Guards für JSON-Objekte, OpenAI-/Cloudflare-Choices und Gemini-Candidates ausgewertet. Fehlercodes werden nur aus geprüften Feldern übernommen.
- Entfernt wurden die expliziten `any`-Typen; die drei Provider, Modell-Defaults, Timeouts, JSON-Modus, Image-Support-Grenze und Resultatstruktur bleiben erhalten. OpenAI-Fehlerantworten laufen nun ebenfalls durch denselben typisierten Fehlerparser.
- Keine Dependency, Migration, Env-Änderung oder globale ESLint-Ausnahme.
- Nach Commit: TypeScript, Lint und Vercel-Build erneut prüfen; Provider-Live-Aufrufe benötigen weiterhin konfigurierte Provider-Zugangsdaten.

## 2026-12-20 – Lint-Paket: Social-Comment-Sync und Provider-Normalisierung

- `src/app/api/cron/sync-social-comments/route.ts`: Meta-Graph-Antworten werden mit konkreten Instagram-/Facebook-DTOs statt `any` verarbeitet. Graph-JSON wird als unbekannt eingelesen und Fehler-/Nutzdaten werden vor Zugriff geprüft. Supabase-Client und Persistenzfunktionen sind typisiert.
- `src/lib/social/comments/normalizer.ts`: Normalizer akzeptieren jetzt unbekannte Provider-Payloads und validieren Objektform, IDs, Text, Autor- und Postdaten vor der Normalisierung. Instagram-, Facebook- und LinkedIn-Feldsemantik sowie Rückgabeformat bleiben erhalten.
- Ungültige oder unvollständige Kommentar-/Postobjekte werden sicher übersprungen statt unvollständige IDs wie `"undefined"` zu persistieren.
- Keine Migration, Dependency, API-Änderung oder globale ESLint-Ausnahme.
- CI-Ausgangslage vor diesem Paket: TypeScript erfolgreich; Lint meldet 67 Fehler / 32 Warnungen (gegenüber ursprünglich 110 / 31). Der Build-Schritt wird im Workflow wegen der noch vorhandenen Lint-Fehler übersprungen; Vercel Preview separat prüfen.
- Nach Commit: TypeScript, Lint und Vercel-Build erneut prüfen. Meta-Graph-Sync selbst benötigt anschließend einen kontrollierten Funktionstest mit geeigneten Testkonten.

## 2026-12-20 – TypeScript-Korrektur im KI-Draft-Update

- Der Vercel-Build nach dem RegEx-Fix kompilierte erfolgreich, stoppte aber in der TypeScript-Prüfung: In `src/app/api/ai/draft/route.ts` wurde im Update-Objekt ein nicht existentes Kurzname `canvas_document` als lokale Variable referenziert.
- Korrektur: explizite Zuordnung `canvas_document: canvasDocument`. Datenbankspaltenname und lokale Variable bleiben damit sauber getrennt.
- Kein Verhalten, keine API-Form und keine Datenstruktur geändert. Neuer CI-/Preview-Lauf erforderlich.

## 2026-12-20 – Korrektur Parserfehler im KI-Draft-Validator

- Vercel Preview und GitHub TypeScript meldeten denselben Syntaxfehler in `src/app/api/ai/draft/route.ts`: Der HTTPS-RegEx für `imageUrl` enthielt doppelt escapte Slashes und wurde von TypeScript/Turbopack nicht geparst.
- Korrektur: RegEx auf `/^https:\/\//i` normalisiert. Validierungsabsicht bleibt unverändert (nur HTTPS-URLs für Image-Layer).
- Der vorherige CI-Lauf brach bereits bei `npm run typecheck` ab; Lint und Build wurden deshalb übersprungen. Neuer CI-/Preview-Lauf nach diesem Commit erforderlich.
- Keine fachliche Änderung an Draft-/Canvas-Validierung, keine Migration oder Dependency.

## 2026-12-20 – Lint-Paket: Studio-Speichern und KI-Entwürfe typisiert

- Zusammenhängende Datenübergänge in `src/app/[locale]/workspace/studio/actions.ts` und `src/app/api/ai/draft/route.ts` gehärtet.
- JSON aus FormData und HTTP-Requests wird als `unknown` eingelesen; Publication-Media, Canvas-Dokumente, Elemente, Layer und Hashtags werden vor der Verwendung geprüft.
- Die bisherigen Rechte-/Workspace-Prüfungen, Asset-Zuordnung, Markenprüfung, Termin-/Formatregeln, Draft-Erstellung/-Aktualisierung und Redirects bleiben erhalten.
- Entfernt wurden die `any`-Typen in diesen beiden Dateien; keine globale ESLint-Ausnahme, Migration oder Dependency.
- Nach Commit: TypeScript, Lint und Build via GitHub Actions; Studio-/KI-Entwurfsflows müssen in Preview noch manuell geprüft werden.

## 2026-12-20 – Lint-Baseline: AI-Layout-Adapt API typisiert

- Das erste zusammenhängende Lint-Paket betrifft ausschließlich `src/app/api/ai/adapt-layout/route.ts`.
- Entfernt wurden die untypisierten `any`-Grenzen für den Request-Body, Design-Layer, Medienobjekte, Gruppenlayouts und die KI-Antwort. Eingehende JSON-/Provider-Daten werden als `unknown` behandelt und vor Nutzung validiert.
- Die bisherige Workspace-/Rollenprüfung, Rate-Limits, Draft-/Asset-/Brand-Zuordnung, KI-Prompt, Safe-Area-Begrenzung, Gruppen-Geometrie, Provider-Fehlerbehandlung und API-Antwort bleiben erhalten.
- Keine Migration, Dependency, Umgebungsvariable oder globale ESLint-Ausnahme.
- Validierung nach Commit: GitHub Actions Lint, TypeScript und Build prüfen; Preview-Funktionstest noch offen. Keine produktiven Daten wurden für diesen Paketwechsel verändert.

## 2026-12-20 – Abyss Localizations (Implementierung / Buildprüfung ausstehend)

- Neuer Bereich /abyss/localizations direkt neben Templates im Abyss-Control-Room; zentrierte, responsive Listenansicht mit Suche und Gruppierung nach Message-Namespace (u. a. Menü, Landingpage, Studio, Planner).
- Alle String-Blätter der deutschen Main-Nachrichten werden als Einträge dargestellt: technischer Schlüssel, deutscher Main-Text und editierbares Feld für die gewählte Sprache. Login-/Registrierungstexte wurden dafür aus der bisherigen Inline-Übersetzung in den zentralen auth-Namespace überführt. Bereiche: nav, home, auth, studio, aiWizard und privacy.
- Deutsch (de) bleibt Main-Sprache. Änderungen an DE/EN und zusätzlichen Sprachkatalogen werden als JSONB in Supabase gespeichert und beim next-intl-Request geladen.
- Globale Sperrliste für vollständige Message-Keys: gesperrte Werte werden zur Laufzeit aus dem deutschen Katalog übernommen; das Übersetzungsfeld bleibt in anderen Sprachen gesperrt. Die ursprüngliche Übersetzung bleibt gespeichert, damit Entsperren keinen Textverlust verursacht.
- KI-Spracherstellung nutzt den bestehenden completeWithAi-Provider und übersetzt den deutschen Katalog strukturerhaltend; neue BCP-47-Locale-Präfixe werden über proxy.ts, Layout und Request-Config dynamisch unterstützt.
- Neue Tabellen: platform_localization_languages, platform_localization_settings. Migration 20261220074139_create_platform_localization_management ist auf Supabase-Projekt jdtiwgwnxoslrmzewwwn angewendet; RLS aktiv, Zugriff auf service_role begrenzt, keine öffentlichen Grants/Policies. Keine neue Dependency oder Env-Variable.
- Geänderte Dateien: src/components/admin/abyss-admin.tsx, src/app/[locale]/abyss/page.tsx, src/app/[locale]/abyss/localizations/page.tsx, src/app/[locale]/abyss/localizations/actions.ts, src/components/admin/abyss-localization-manager.tsx, src/components/auth/auth-form.tsx, src/messages/de.json, src/messages/en.json, src/i18n/request.ts, src/app/[locale]/layout.tsx, src/proxy.ts, supabase/migrations/20261220074139_create_platform_localization_management.sql, docs/HANDOVER.md.
- Build/TypeScript: Vercel-Preview für Commit-Kandidat 5d802d09c75af88d2893b66656ad3c0cc442eec8 ist READY (Deployment dpl_DTU7mUUcUeLTy3CzkMqGeeSBkqsc). Turbopack-Compile erfolgreich, TypeScript erfolgreich, 55/55 statische Seiten generiert. Der erste TypeScript-Lauf hatte einen optionalen KI-Rückgabewert beanstandet; nach Guard-Fix ist der erneute Lauf sauber. Kein lokaler Checkout und daher kein lokales Lint ausgeführt.
- Offene QA: visuell Desktop/Mobile prüfen; KI-Spracherstellung mit aktuell konfiguriertem AI-Provider praktisch testen; neue Sprache über ihren Locale-Prefix und normale App-Routen testen.
- Production-Build nach Übernahme auf main: Deployment dpl_BMy7pHDnj591pymTCg8ufgP5Vymm ist READY. Turbopack-Compile und TypeScript erfolgreich, 55/55 statische Seiten generiert.

## 2026-12-20 – Landingpage und Auth-Bereich an das neue re4ct-Design angepasst

- Nachprüfung: Zeilenumbrüche im animierten Markenclaim korrigiert; Moduswechsel erhält jetzt auch Locale-Präfix und `next`-Query in der Adresszeile.

## 2026-12-20 – Landingpage und Auth-Bereich an das neue re4ct-Design angepasst

- Landingpage mit stärkeren schwarzen Konturen, versetzten Schatten und Comic-Karten-Akzenten aktualisiert; vorhandene Inhalte, next-intl-Texte, CTAs, Locale-Switcher und Links bleiben erhalten.
- Login und Registrierung teilen sich eine gemeinsame Auth-Oberfläche. Der Wechsel erfolgt clientseitig ohne Navigation; bestehende `/login`- und `/register`-Einstiegsrouten bleiben erhalten.
- Desktop: dunkle Markenfläche gleitet mit Federkurve zwischen den beiden Hälften. Mobile: einspaltiges Formular mit kompakter Markenfläche.
- Bestehende Eingaben, Passwortsichtbarkeit, Lade-/Fehlerzustände und Supabase-Login-/Sign-up-/E-Mail-Bestätigungsabläufe bleiben erhalten. `next`-Ziel bleibt auf Workspace-Pfade begrenzt.
- Keine Datenbankmigration, neue Dependency oder Umgebungsvariable.
- Geänderte Dateien: `src/components/marketing/landing-page.tsx`, `src/components/auth/auth-form.tsx`, `docs/HANDOVER.md`.
- Build/Test: GitHub-Tree-Commit ohne lokalen Checkout; kein lokaler Build, Typecheck, Lint oder Browser-QA. Vercel-Production-Build nach Commit prüfen; visuelle Abnahme von Slide-Wechsel und Mobile-Layout erforderlich.
- Nächster Schritt: Vercel-Buildstatus kontrollieren und anschließend Login, Registrierung und E-Mail-Bestätigung im Browser testen.



## 2026-12-19 – Wizard-Notch Referenzkorrektur

- JSX-Referenzen der Icon-Rotation und des Labels auf den neuen dreistufigen Zustand umgestellt; Mini/Normal verwenden jetzt durchgängig wizardPosition.
- Buildstatus: vorherige Zwischenrevision enthielt noch zwei alte wizardExpanded-Referenzen; in diesem Commit bereinigt. Production-Build erneut prüfen.


## 2026-12-19 – Wizard-Notch: Mini- und Normalposition wieder getrennt

- Korrektur: Mini (68 px) und Normal (112 px) sind wieder eigenständige Zustände statt eines booleschen Expanded-Flags. Der lange Zug ist weiterhin ein temporärer Overshoot während des Ziehens; beim Loslassen oberhalb der langen Schwelle federt die Notch zurück auf Mini. Ein kürzerer Zug rastet auf Normal ein.
- Mobile Account-Popup-Korrektur aus dem vorherigen Commit bleibt enthalten.
- Geänderte Dateien: src/components/workspace/ai-wizard.tsx, docs/HANDOVER.md.
- Keine Migration, Dependency oder Env-Änderung.
- Build/Test: kein lokaler Build/Typecheck/Browser-QA verfügbar; Vercel-Production-Build prüfen.
- Nächster Schritt: Mobile testen: Mini → kurzer Zug → Normal; Mini → langer Zug → federnd zurück auf Mini.


## 2026-12-19 – Mobile-Profilmenü und Wizard-Notch-Verhalten

- Mobiles Account-Menü öffnet jetzt oberhalb des Profilbereichs statt nach unten. Der Burger-Menü-Container schneidet das Popup nicht mehr per overflow-hidden ab.
- Wizard-Notch unterscheidet beim Loslassen zwischen kurzem und maximalem Ausziehen: kurzer Zug aus Mini rastet in der normalen Breite ein; ein weiter Zug über die Schwelle federt in Mini zurück und wippt mit abklingender horizontaler/skalierender Bewegung nach.
- Kurzer Zug in Gegenrichtung klappt die Notch weiterhin ein. Klick zum Öffnen bleibt erhalten.
- Geänderte Dateien: src/components/workspace/workspace-account-menu.tsx, src/components/workspace/workspace-mobile-nav.tsx, src/components/workspace/ai-wizard.tsx, docs/HANDOVER.md.
- Keine Datenbankmigration, keine neue Dependency und keine neue Umgebungsvariable.
- Build/Test: Implementierung über GitHub-Dateioperationen ohne lokalen Checkout; kein lokaler Build, Typecheck, Lint oder Browser-QA ausgeführt. Vercel-Production-Build nach Commit prüfen; anschließend auf echtem Mobilgerät Popup-Platzierung sowie Notch-Zug in kurzem und vollem Hub testen.
- Nächster Schritt: Production-Build abwarten und mobile Profile-Menü- sowie Wizard-Gesten praktisch abnehmen; bei Bedarf Schwelle/Amplitude feinjustieren.
## 2026-12-18 – Kommentare-Inbox kompakt und mobil bedienbar (Preview)
- Kommentare-Inbox auf das Interaktionsmuster der Content-Studio-Entwürfe umgestellt: Mobile Wischaktionen, Desktop-Icon-Aktionen.
- Wischrichtung nach rechts zeigt „Löschen“ (lokal aus der Inbox ausblenden); Wischrichtung nach links zeigt „Erledigt“. Desktop zeigt dafür Check- und Papierkorb-Icons.
- Die zweispaltige Liste-/Detailansicht und die separaten Account-Kacheln entfallen. Stattdessen eine kompakte Kommentar-Kachel pro Root-Kommentar; auf Klick klappt der Thread samt Antwortfeld innerhalb derselben Kachel auf.
- Die Kachel zeigt Autor, Plattform/Account, Datum, Kommentartext und den gespeicherten Posttext als kurze Beitragsüberschrift. Der separate Post-Kontextblock entfällt.
- Löschen entfernt den Kommentar nicht auf Instagram/Facebook, sondern blendet ihn nur lokal in dieser Workspace-Inbox aus. Das Flag bleibt bei erneuter Synchronisierung erhalten; keine Plattform-Moderation und kein irreversibles Löschen.
- Neue Migration: `20261218101746_social_comments_hidden.sql` ergänzt `social_comments.is_hidden` und einen partiellen Workspace/Datum-Index. Die von Supabase registrierte Migrationsversion lautet `20261218101746`. Die Inbox-Abfrage blendet lokal entfernte Kommentare aus.
- Preview-Build: Deployment `dpl_DtQ6fqiJTgXiGKZMq1DjKDcmgiYV` ist **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich, 51/51 statische Seiten generiert. Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Skripten bleiben. Keine lokale Lint-Ausführung und keine manuelle Browser-QA; kein separater lokaler Checkout verfügbar. Keine neue Dependency, keine Änderungen an Content Studio oder Social-API-Replies.
- Nächster Schritt: Preview auf Desktop und Mobil manuell prüfen (Swipe links/rechts, Icons, Erledigt-Filter, lokales Ausblenden, Thread/Reply inline) und erst nach Freigabe durch den Nutzer nach `main` übernehmen.

## 2026-12-18 – Kommentare-Inbox nach main übernommen

- PR [#13](https://github.com/grospitz-wreck-it/re4ct/pull/13) „Add unified social comments inbox“ per Squash-Merge in `main` übernommen.
- Merge-Commit: `a65d491bd2f9abad9abf7c26d165b8ca65d3e56b`; Feature-Branch-Head: `19c87aaad2daf7021c7ed93720a7e91c6fb8fd57`.
- Production Deployment: `dpl_9QgETYJNEDrkmENCWCuBJgN2sFC4`, Status **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript-Prüfung erfolgreich; Production-Aliase `https://re4ct.app` und `https://re4ct.vercel.app`.
- Supabase-Migration `20261218082301_social_comments_inbox.sql` wurde bereits auf dem Produktionsprojekt `jdtiwgwnxoslrmzewwwn` angewendet. Tabellen und serverseitige Berechtigungen wurden geprüft.
- Instagram-Kommentar-Lesezugriff wurde separat mit einem echten Kommentar erfolgreich getestet. Die neue Inbox selbst wurde nach dem Production-Deployment noch nicht manuell im Browser visuell/funktional abgenommen.
- Einschränkungen bleiben: Facebook benötigt nach Deployment eine erneute Autorisierung mit den zusätzlichen Scopes; LinkedIn-Normalisierung ist vorhanden, aber LinkedIn-Sync und Replies sind noch nicht angebunden. Meta-Sync läuft per Cron im 15-Minuten-Takt.
- Der Merge hat genau einen Production-Build ausgelöst. Diese Handover-Aktualisierung ist dokumentarisch und verwendet `[skip ci]`, um keinen weiteren Vercel-Build auszulösen.
- Nächster Schritt: Inbox auf `https://re4ct.app` öffnen und die Instagram-Kommentare, Statuswechsel sowie Antwortfunktion praktisch testen; Facebook erst nach erneuter Autorisierung testen.

## 2026-12-18 – Kommentare-Inbox: Datenbank- und Migrationsabgleich

- Supabase-Migration wurde auf dem produktiven Supabase-Projekt `jdtiwgwnxoslrmzewwwn` angewendet. Supabase führt sie in der Migrationshistorie unter Version `20261218082301`.
- Die Migration erstellt `social_comments` und `social_comment_sync_state`. Tabellen, Spalten, Indizes, Unique-Key und RLS wurden nach dem Apply geprüft.
- RLS ist auf beiden Tabellen aktiv. `anon` und `authenticated` besitzen keine direkten Tabellenrechte; `service_role` besitzt die benötigten Rechte. Die Advisor-Hinweise auf RLS-Tabellen ohne Policies sind hier beabsichtigt, da der Zugriff ausschließlich serverseitig über die Service Role erfolgt.
- Es wurden keine Kommentar-Datensätze angelegt oder importiert. Die Tabellen sind leer, bis die Comments-Inbox-Anwendung und der Sync live sind.
- Migrationsdatei im Feature-Branch auf den tatsächlich von Supabase registrierten Versionsnamen abgeglichen: `supabase/migrations/20261218082301_social_comments_inbox.sql`. Der vorherige Dateiname `20261218100000_social_comments_inbox.sql` wurde entfernt. So stimmen Repository und Datenbankhistorie überein.
- Letzter erfolgreicher Preview-Build vor diesem Migrations-/Handover-Abgleich: `dpl_EKP7X7mDDVAnGGxoae6szs6nd7Jg`, Status **READY**, Next.js 16.5.1, TypeScript erfolgreich, 51/51 Seiten generiert. Preview: https://re4ct-git-feat-comments-inbox-grospitz-wreck-its-projects.vercel.app
- Für diesen Abgleich wurde kein zusätzlicher Build absichtlich gestartet. Der Commit enthält ausschließlich den korrekten Migrationsdateinamen und diese Handover-Korrektur; es gab keinen Production-Merge und kein Production-Deployment.
- Manuelle Browser-QA der Comments-Oberfläche und ein echter End-to-End-Sync über den Cronjob stehen weiterhin aus.

# 2026-12-18 – Kommentare-Inbox (Preview-Implementierung)

- Neuer Bereich /workspace/comments, optisch und strukturell an Performance angelehnt: Kennzahlen, Filter Alle/Ungelesen/Offen/Erledigt, Plattform-/Account-Auswahl, Suche, Kommentar-Liste und Detail-/Threadansicht.
- Provider-neutrales internes Kommentarformat in src/lib/social/comments/normalizer.ts; Mapping-Funktionen für Instagram, Facebook und LinkedIn halten Anbieterfeldnamen aus der Oberfläche heraus.
- Meta-Synchronisierung über /api/cron/sync-social-comments im 15-Minuten-Takt. Instagram liest die letzten 15 Medien und deren Kommentare inklusive gelieferter Replies. Facebook-Seiten werden erst synchronisiert, wenn pages_read_user_content erteilt wurde. LinkedIn bleibt bis zur Freigabe von r_organization_social_feed bzw. r_member_social_feed als nicht verfügbar markiert.
- Statusaktionen laufen über authentifizierte, workspace-geprüfte Server-Routen. Antworten werden über Meta veröffentlicht und anschließend lokal im Thread abgelegt. Interne Statuswerte verändern keine Moderation auf der Plattform.
- Migration 20261218082301_social_comments_inbox.sql erstellt social_comments und social_comment_sync_state, mit Unique-Key pro Account/Provider-Kommentar, Workspace-Indizes und RLS; direkte Zugriffe für anon/authenticated sind entzogen, Service-Role-only.
- Meta OAuth fordert zusätzlich pages_read_user_content und pages_manage_engagement an. Bestehende Facebook-Seiten müssen Berechtigungen nach dem Production-Merge erneut autorisieren; Instagram-Kommentarzugriff ist bereits praktisch bestätigt.
- Vercel Cron ergänzt: /api/cron/sync-social-comments alle 15 Minuten. Keine neue Dependency oder Umgebungsvariable.
- Geänderte Dateien: src/app/[locale]/workspace/comments/page.tsx, src/components/workspace/comments-inbox.tsx, src/lib/social/comments/normalizer.ts, src/app/api/cron/sync-social-comments/route.ts, src/app/api/social/comments/[commentId]/status/route.ts, src/app/api/social/comments/[commentId]/reply/route.ts, src/app/[locale]/workspace/layout.tsx, src/components/workspace/workspace-mobile-nav.tsx, src/app/api/social/meta/connect/route.ts, vercel.json, supabase/migrations/20261218082301_social_comments_inbox.sql.
- Die Migration wurde auf dem produktiven Supabase-Projekt jdtiwgwnxoslrmzewwwn angewendet und verifiziert; die registrierte Migrationsversion ist 20261218082301.
- Der Preview-Build ist erfolgreich (siehe aktuellen Build-Status oben). Manuelle funktionale Browser-Abnahme steht noch aus. Kein Production-Merge oder Production-Deployment ohne ausdrückliche Freigabe.
- Einschränkungen: LinkedIn-Kommentare sind bis zur passenden Community-Management-Freigabe nicht abrufbar. Facebook-Kommentare erfordern die neuen Meta-Berechtigungen und eine erneute Autorisierung der jeweiligen Seiten. Die erste Synchronisierung ist auf die letzten 15 Beiträge je Account begrenzt; ältere Beiträge werden nicht rückwirkend vollständig importiert.

---

## 2026-12-18 – Serverseitiger Instagram-Kommentarzugriffstest

- Neue read-only Diagnose-Route `GET /api/social/meta/comments/test?accountId=<social-account-uuid>`. Sie authentifiziert den Nutzer, prüft dessen Workspace-Mitgliedschaft, lädt ausschließlich ein aktives Instagram-Professional-Konto aus demselben Workspace und prüft den gespeicherten Scope `instagram_manage_comments`.
- Das verschlüsselte Social-Token wird ausschließlich serverseitig entschlüsselt. Die Route liest maximal fünf Medien und ruft für maximal drei davon die `/{ig-media-id}/comments`-Edge ab. Es werden höchstens fünf Kommentare mit auf 500 Zeichen begrenztem Text zurückgegeben. Es erfolgt keine Speicherung und keine Moderations-/Schreibaktion.
- Meta-Fehler werden ohne Token ausgegeben; die Antwort enthält HTTP-Status sowie Meta-Fehlercode/-Subcode. Der Test benötigt keine zusätzliche Tabelle, Migration, Umgebungsvariable oder Dependency.
- Betroffene Datei: `src/app/api/social/meta/comments/test/route.ts`.
- Testaufruf nach erfolgreichem Production-Build bei angemeldetem Nutzer: `https://re4ct.app/api/social/meta/comments/test?accountId=a78da5b8-981e-45a0-8e3a-62d57191b8ad` (Konto `@meineschranke`). Ein erfolgreicher Medienabruf allein gilt nicht als Kommentar-Test; `permissions.commentRead` wird erst nach erfolgreichem Aufruf mindestens einer Kommentar-Edge auf `true` gesetzt.
- Vor Commit: manuelle Syntax-/Klammer-/Sicherheitsprüfung der neuen Route; kein lokaler Checkout verfügbar, daher kein lokales `npm run lint` oder `npm run typecheck`. Der Commit löst den Vercel-Production-Build aus; dessen Status ist vor dem API-Test zu prüfen. Der echte Graph-API-Aufruf steht nach dem Deployment noch aus.
- Nächster Schritt: Production-Build prüfen, danach den Testaufruf als angemeldeter Workspace-Nutzer ausführen und das Ergebnis (inklusive etwaiger Meta-Fehlercodes) auswerten. Erst danach Webhooks und die eigentliche Kommentare-Inbox umsetzen.

---

## 2026-12-17 – Abyss auf das gemeinsame Template-Dokumentmodell umgestellt (Paket 2)

- `src/lib/templates/document-schema.ts`: Legacy-Layer ohne fieldKey werden anhand stabiler Layer-IDs semantisch normalisiert: headline/title → hook, eyebrow → eyebrow, subline → subline, quote → quote, attribution → attribution, cta → cta, credit/photo-credit → photo_credit. Vorhandene explizite Feldbindungen haben Vorrang. Dadurch wird der frühere Quote→caption-Fehler vermieden.
- `src/components/admin/abyss-template-editor.tsx`: Abyss lädt Datenbankdokumente über `normalizeTemplateDocument` in den Editor-Zustand und speichert sie als Schema-Version 1 mit `canvas`, `format`, `content`, `brand` und semantischen Layer-Bindungen. Bestehende Layer-Erweiterungen wie Verläufe, Fade, Deckkraft, Formen, Font-Rollen und Bildrollen bleiben erhalten.
- Feld-Auswahl zeigt nur Canvas-Felder; Social-Post-Felder (`post_caption`, `hashtags`) können nicht versehentlich als Motivtext-Layer gebunden werden.
- Workspace- und Social-Account-Zuweisungen sind von langen Checkboxlisten auf Suchfelder mit maximal acht Treffern und ausgewählten, entfernbaren Chips umgestellt. Die Optionen kommen weiterhin dynamisch aus der Datenbank; es gibt keine manuell gepflegten Kundenlisten.
- `src/app/[locale]/abyss/template-actions.ts`: Serverseitige Normalisierung und Schema-Validierung vor dem Speichern; Dokumentformat und Canvas-Abmessungen werden verbindlich aus der gewählten Formatdefinition gesetzt.
- Datenbankprüfung vor der Umstellung: zehn veröffentlichte Vorlagen, fünf Editorial und fünf Publisher. Alle hatten Legacy-Wurzelkeys `version,width,height,layers`; Layer-Eigenschaften umfassten insbesondere Farbrollen, Hintergrundrollen, Font-Rollen, Deckkraft, Formen sowie Bildrollen. Keine DB-Migration erforderlich.
- Build-Verlauf: Zwei Zwischenbuilds scheiterten zunächst an TypeScript-Übergängen (fehlender TemplateImageRole-Import, zu enger Feld-ID-Typ, unknown vor Normalisierung gespreadet); alle Ursachen wurden behoben. Finaler Vercel-Production-Build für Commit 1658f65fab3532d8302243e2c7c14bdfc5523597, Deployment dpl_3i156knNijCPFwdkzD8c2BKR2E5m: **READY**. Next.js 16.5.1/Turbopack Compile erfolgreich, TypeScript erfolgreich (6,1 s), 47/47 statische Seiten generiert; Aliase re4ct.app und re4ct.vercel.app aktualisiert. Nicht blockierende npm-Warnungen zu cache-dir und install-scripts bleiben.
- Supabase-Kontrollabfrage nach dem Build bestätigt weiterhin exakt zehn veröffentlichte Vorlagen und keine automatische Datenbankumschreibung (alle zehn bleiben bis zum bewussten Speichern im Legacy-Format). Kein lokaler Repository-Checkout, daher keine lokalen Tests oder manuelle Browser-/UI-Abnahme. Die persistente Umstellung auf Schema-Version 1 erfolgt erst beim nächsten bewussten Speichern einer Vorlage, nicht durch automatische Massenmigration.
- Nächster Schritt: Manuelle Abnahme unter `/abyss/templates`: je eine Editorial- und Publisher-Vorlage öffnen, prüfen und speichern; dabei Feldbindungen, Testfoto, Brand-Farben/Fonts sowie Workspace-/Account-Suche und Chip-Entfernung kontrollieren. Danach Paket 3 (Wizard lädt veröffentlichte, passend zugewiesene Abyss-Vorlagen dynamisch).

## 2026-12-17 – Template-Dokumentfundament (Paket 1)

- Feldkatalog in src/lib/templates/content-fields.ts als verbindlicher semantischer Vertrag erweitert: Canvas-Felder (hook, eyebrow, subline, visual_body, quote, attribution, cta, photo_credit) sind von Post-Feldern (post_caption, hashtags) getrennt. Labels bleiben reine Darstellung und sind nicht Teil der KI-/Dokument-IDs.
- Bestehende Wizard-Verwendung von TEMPLATE_FIELD_IDS.caption bleibt vorerst kompatibel und zeigt auf visual_body; unscoped historische caption-Daten werden als post_caption interpretiert. Canvas-Layer werden kontextbezogen normalisiert; bekannte Quote-/Attribution-Layer erhalten eigene Feld-IDs.
- Neues gemeinsames Schema in src/lib/templates/document-schema.ts: kanonischer Dokumentvertrag, Formatdimensionen, Brand-Farb-/Font-/Bildrollen, Layer-Typen, Legacy-Normalisierung, Dokumenterzeugung und Laufzeitvalidierung. Unbekannte Root-Erweiterungen bleiben bei der Normalisierung erhalten.
- CanvasLayer im Workspace-Canvas kennt jetzt den erweiterten Feldkatalog sowie semantische Farb-, Hintergrund-, Font- und Bildrollen. Bestehende lokale Darstellungswerte bleiben weiterhin verfügbar.
- Keine Datenbankmigration und keine neue Dependency. Die neuen Normalisierungsfunktionen sind zunächst Infrastruktur; Wizard, Abyss-Persistenz und Content-Studio-Ladepfade werden erst in den folgenden Paketen schrittweise auf den Vertrag umgestellt.
- Build/Typecheck: Vercel Production Deployment dpl_33TnsRFK3sipAmk4CCD9EaKRe1PS für Commit 542e175bf725c62108687ce6075fbe7d7b1ea679 ist READY; Next.js 16.5.1/Turbopack, Compile erfolgreich, TypeScript in 8,0 s erfolgreich, 47/47 statische Seiten generiert. Aliase re4ct.app und re4ct.vercel.app aktualisiert. Nicht blockierende npm-Warnungen zu cache-dir und install-scripts. Kein lokaler Checkout; npm run lint wurde deshalb nicht separat ausgeführt. Keine manuellen UI-/Runtime-Tests.
- Nächster Schritt: Paket 2 – Abyss-Dokumentmodell und Editor schrittweise auf die gemeinsame Schema-API umstellen; dabei aktuelle DB-Dokumente vor jeder Persistenzänderung mit Fixtures gegen die Legacy-Normalisierung prüfen.

## 2026-12-17 – Logo-Upload-RLS und Format-Wheel korrigiert

- Ursache des Logo-Upload-Fehlers: Die Storage-RLS-Policies verglichen Brand-/Workspace-IDs irrtümlich mit `brands.name` statt mit `storage.objects.name`. Policies auf den tatsächlichen Objektpfad `workspace_id/brand_id/datei` korrigiert; Schreibrechte bleiben auf Workspace-Owner/Admin beschränkt.
- Format-Wheel im Content Studio entkoppelt: eigener niedriger Stacking-Kontext, neutrale weiße Grundfläche und gelbe Markierung nur auf dem ausgewählten Format. Dadurch liegt das Gelb nicht mehr als vollflächige Ebene über angrenzenden Controls/Optionen.
- Formatbeschriftungen und Icons um rund 50 % vergrößert; Zeilenhöhe und Scroll-Snap angepasst.
- Keine neue Dependency. Storage-Upload-Pfad bleibt `workspaceId/brandId/...`.

## 2026-12-17 – Brand-Kit im re4ct-Design und sichtbares Newline korrigiert

- Brand-Kit-Detailseite an das verbindliche re4ct-Design angepasst: kräftige schwarze Konturen, versetzte Comic-Schatten, Signalgelb/Pink als gezielte Akzente und klarere Flächen-/Typografiehierarchie. Formularfelder erhalten stärkere, konsistente Konturen.
- Einen versehentlich als Text ausgegebenen `\\n`-String vor dem Hauptinhalt entfernt; dadurch verschwindet das sichtbare `\\n` am Seitenanfang.
- Logo-Upload war bereits vorhanden und bleibt erreichbar: PNG/JPEG/WebP bis 5 MB in Supabase Storage. Nach dem Upload muss weiterhin „Brand Kit speichern“ gedrückt werden, damit die Logo-URL im Brand Kit übernommen wird.
- Keine Datenbankmigration und keine neue Dependency.

## 2026-12-17 – Template-Sets, Preview und Canvas-Gesten (Build-Korrektur)

- Editorial und Publisher sind als getrennte Sets umgesetzt. Auswahl über schlankes Dropdown; darunter erscheinen nur fünf kompakte Karten des gewählten Sets.
- Preview-Karten verwenden das aktuelle Motiv und Brandbook-Farbwerte statt generischer Miniaturen.
- Layer-Drag/Resize/Rotate basiert auf unveränderlichen Pointer-Down-Snapshots; Pointer-Events werden per requestAnimationFrame gebündelt. So werden kumulative Positionsfehler vermieden.
- Bildgesten werden ebenfalls per requestAnimationFrame zusammengefasst. Transformationswerte beziehen sich auf den Startzustand.
- Brand-Farben: Primär, Sekundär, Akzent und Hintergrund werden als Rollen verwendet; Kontrasttext wird aus der Helligkeit der jeweiligen Brand-Farbe berechnet.
- Nachkontrolle hat einen fehlenden Klammerabschluss in der proportionalen Gruppen-Skalierung gefunden; korrigiert, bevor der neue Build gestartet wird.
- Build-/Deployment-Verifikation folgt.

---

## 2026-12-17 – Template-Sets, Preview und Canvas-Gesten

- Editorial und Publisher sind als getrennte Sets umgesetzt. Auswahl über schlankes Dropdown; darunter erscheinen nur fünf kompakte Karten des gewählten Sets.
- Preview-Karten verwenden das aktuelle Motiv und Brandbook-Farbwerte statt generischer, gleichförmiger Miniaturen.
- Layer-Drag/Resize/Rotate basiert auf unveränderlichen Pointer-Down-Snapshots; Pointer-Events werden per requestAnimationFrame gebündelt. So werden kumulative Positionsfehler vermieden.
- Bildgesten werden ebenfalls per requestAnimationFrame zusammengefasst. Transformationswerte beziehen sich auf den Startzustand.
- Brand-Farben: Primär, Sekundär, Akzent und Hintergrund werden als Rollen verwendet; Kontrasttext wird aus der Helligkeit der jeweiligen Brand-Farbe berechnet. Bereits vorhandene Ebenen behalten ihre gespeicherten Farben.
- Vercel Production Build für Commit `50eaae5` ist `READY`; TypeScript-Check erfolgreich. Aliase `re4ct.app` und `re4ct.vercel.app` zugeordnet.

---

## 2026-12-17 – Produktionsstand Publisher-Templates

- Vercel Production Build für `d67eb2a` ist `READY`; Aliase `re4ct.app` und `re4ct.vercel.app` sind zugeordnet.
- Supabase-Migration `brandbook_owner_admin_only` wurde angewendet und die `save_brand_kit`-Funktion per `pg_get_functiondef` verifiziert: nur Owner/Admin.
- Supabase-Migration `brand_assets_storage` wurde angewendet. Bucket `brand-assets` ist öffentlich lesbar, Upload-Limit 5 MB, MIME-Typen PNG/JPEG/WebP. Storage-RLS-Policies für INSERT/UPDATE/DELETE sind vorhanden und auf Owner/Admin der Brand-Workspace-Zuordnung begrenzt.
- Logo-Upload im Brandbook ist implementiert; nach dem Upload muss das Brand Kit gespeichert werden. Build ist erfolgreich; ein echter Upload mit Owner- und Editor-Konto wurde noch nicht manuell durchgespielt.

---

## 2026-12-17 – Brandbook-Logo-Upload

- Brandbook unterstützt Logo-Datei-Upload (PNG/JPEG/WebP, max. 5 MB) in den öffentlichen `brand-assets`-Bucket. Schreibrechte sind per Storage-RLS auf Owner/Admin des zugehörigen Workspace begrenzt; öffentliche Leserechte sind für Logo-Verwendung in Content-Exporten erforderlich.
- Upload setzt die Logo-URL im Formular; die Brandbook-Änderung muss anschließend gespeichert werden.
- Migration `brand_assets_storage` muss auf Supabase angewendet und danach Storage-Policies/Upload mit Owner/Admin sowie Editor geprüft werden.

---

## 2026-12-17 – Publisher-Canvas: Ebenenpanel und Gruppentransformation

- CanvasEffectsPanel erhält Mehrfachauswahl und Gruppenaktionen nun über die tatsächlichen Props; Auswahl per Shift/Cmd/Ctrl in der Ebenenliste.
- Gruppenrotation startet um den gemeinsamen Bounding-Box-Mittelpunkt. Gruppenskalierung bleibt proportional, damit Layouts nicht verzerrt werden.
- Build-/Deployment-Verifikation steht aus.

---

## 2026-12-17 – Publisher-Templates und Gruppenbearbeitung

- Zweite Vorlagenfamilie `Publisher / News` mit fünf Layouts ergänzt: Titelbild, Text oben, Zitatkarte, News dunkel und Bild pur. Logo wird aus `brand.logo_url` als echte Canvas-Bildebene eingefügt und beim Export mitgerendert.
- Canvas-Layer unterstützen Bild-/Logo-Ebenen sowie `groupId`. Mehrfachauswahl per Shift/Cmd/Ctrl-Klick, Gruppieren und Gruppierung lösen im Ebenenpanel. Gruppen lassen sich gemeinsam verschieben, proportional skalieren und drehen; Elemente bleiben einzeln editierbar.
- Brandbook-RPC `save_brand_kit` wird per Migration zusätzlich auf Owner/Admin beschränkt. Der Schutz liegt damit auch in der Datenbankfunktion.
- Build-/Deployment-Verifikation steht aus. Logo-URL muss für Canvas-Export CORS erlauben; für verlässliche Verwendung empfiehlt sich ein Brand-Asset-Storage-Upload als nächster Schritt.

---

## 2026-12-17 – Brandbook-Navigation nach Rollen

- Brandbook-Link wird in Desktop- und Mobile-Navigation ausschließlich für Owner/Admin gerendert. Die Route und die Server Actions sind zusätzlich serverseitig geschützt.
- Editor sieht den Brandbook-Einstieg nicht; Markenauswahl im Content Studio bleibt unabhängig davon verfügbar.

---

## 2026-12-17 – Brandbook-Rechte und Brand-Kit-Verknüpfung

- Brandbook-Übersicht und einzelne Brand-Kit-Routen sind ausschließlich für Workspace-Owner und Admins zugänglich; Editoren werden serverseitig auf den Workspace zurückgeleitet bzw. erhalten keine Ressource.
- `createBrand` und `saveBrandKit` prüfen die Membership-Rolle serverseitig auf `owner` oder `admin`; UI-Sperren allein gelten nicht als Zugriffsschutz.
- Content-Studio lädt zusätzlich `heading_font` und `body_font`; Editorial-Templates verwenden die Marken-Schriften statt fest verdrahteter Schriftfamilien. Die vier Brand-Farben werden über die Brand-Auswahl in die Layouts übernommen.
- Offener nächster Schritt: semantische Farbrollen dauerhaft an Template-Layern speichern, damit bereits angewendete Templates bei einem Markenwechsel automatisch neu eingefärbt werden. Aktuell wirken die Farben beim Anwenden der Vorlage.

---

## 2026-12-17 – Content Studio: Bildgesten trotz ausgewählter Textebene

- Ursache: `pointerDown` für das Bild brach ab, sobald `selectedTarget` auf eine Textebene zeigte. Das passiert direkt nach dem Anwenden eines Templates, da dabei die erste Textebene ausgewählt wird. Die Pointer-Handler zum Verschieben/Zoomen waren weiterhin vorhanden, wurden aber durch diese Auswahlbedingung blockiert.
- Fix: Bildgesten sind wieder aktiv, sobald der Nutzer die Bildfläche berührt. Textebenen behalten eigene Pointer-Handler und stoppen das Event-Bubbling; dadurch kann das Bild nicht versehentlich durch Textgriffe bewegt werden.
- Brandbook-Integration wird im nächsten Schritt anhand der tatsächlichen Brand-Kit-Felder umgesetzt: vier Farbrollen plus `heading_font`, `body_font` und `logo_url`. Der vorige Stand verwendete Farben nur teilweise und band Typografie/Logo noch nicht an.
- Build-/Deploymentstatus folgt.

---

## 2026-12-17 – Editorial Draft 1: Brand-Farben und kompaktere Templates

- Vorlagen-Generator bindet jetzt `primary_color`, `secondary_color`, `accent_color` und `background_color` der ausgewählten Brand in die Komposition ein. Farbrollen sind damit nicht mehr nur eine einzelne Primärfarbe.
- Template-Auswahl optisch entschärft: kompaktere Kacheln, flachere Preview-Flächen, fünf Spalten ab Desktop und kleinere Labels.
- Canvas-Textgrößen in den fünf Startlayouts sowie beim generischen Textlayer reduziert, damit Headlines und Zusatzzeilen nicht mehr so wuchtig starten. Weiterhin über Ebenen-Panel editierbar.
- Grenzen: Brand-Logo und Hausschrift werden noch nicht automatisch eingesetzt, weil das aktuelle Canvas-Layer-Modell keine Bild-/Logo-Ebene kennt und das Brand-Objekt keine Font-Felder liefert. Dafür ist eine saubere Erweiterung des Layer-/Brand-Datenmodells nötig.
- Build-/Deploymentstatus folgt nach Commit.

---

## 2026-12-17 – Editorial Draft 1: Production-Deployment erfolgreich

- Korrigierter Commit: `89e4c07c4ba47396f89de6b83c2baa54d3fe24c4` (`Fix escaped newline in editorial template state`).
- Vercel Production Deployment `dpl_9bh7zWgc4xGBbLH7wia526iVfQQJ` meldet `READY`; Aliase `re4ct.app` und `re4ct.vercel.app` sind zugeordnet.
- Damit ist Draft 1 mit fünf Editorial-Vorlagen ausgerollt: Titelstory, Bild & Text, Impact, Event-Flag und Zitat.

---

## 2026-12-17 – Editorial Draft 1: Syntaxfehler im State-Fix korrigiert

- Der zweite Vercel-Build scheiterte nicht mehr am ursprünglichen State-Reihenfolgefehler, sondern an einem literal eingefügten `\\n` in der State-Deklaration (`content-studio.tsx:106`, Turbopack: `Expected unicode escape`).
- Korrektur: Literal `\\n` durch einen echten Zeilenumbruch ersetzt. Keine Änderung an Template-Logik oder Layouts.
- Neuer Production-Build muss `READY` erreichen; erst dann sind die fünf Editorial-Templates live.

---

## 2026-12-17 – Editorial Draft 1: TypeScript-Buildfehler korrigiert

- Vercel-Build von Commit `df084f6` schlug fehl: `activeTemplate` wurde in `canvasDocument` vor seiner Deklaration verwendet (TS2448/TS2454). Deshalb war das Template-UI nicht live.
- Fix: `activeTemplate`-State an den Anfang der Component-State-Deklarationen verschoben; Vorlagenfunktion und UI unverändert.
- Neuer Build muss erneut TypeScript und Production-Build bestehen, bevor Live-Status bestätigt wird.

---

## 2026-12-17 – Content Studio: Editorial Templates Draft 1

- Erste Template-Auswahl im Editor ergänzt: fünf Editorial-Layouts `Titelstory`, `Bild & Text`, `Impact`, `Event-Flag`, `Zitat` mit kleinen visuellen Vorschaubildern.
- Anwendung erzeugt Canvas-Layer im bestehenden Schema; Bild/Filter bleiben erhalten. Text, Formen, Größen und Positionen können anschließend über das bestehende Ebenen-Panel angepasst werden. Undo/Redo wird vor dem Anwenden gesichert. `templateId` wird im Canvas-Dokument persistiert.
- Brand-Bezug: Akzentfarbe kommt aus der aktiven Brand; Papier-/Tintenflächen bleiben neutral-editorial. Keine neue Dependency und keine Datenbankmigration.
- Grenzen Draft 1: zunächst Einzelbild-Kompositionen, keine automatisch erzeugten Carousel-Folgeseiten und noch keine konfigurierbaren Brand-Presets.
- Build-/Deployment-Verifikation folgt nach Commit.

---

## 2026-12-17 – AI Wizard: rechter Rand endgültig überdeckt und Buildfehler korrigiert

- Der vorherige Portal-Commit `608875c` hatte einen TypeScript-Fehler: Eine verbliebene Label-Bedingung referenzierte den entfernten State `wizardPull`. Vercel-Build schlug deshalb vor der Veröffentlichung fehl; dieser Commit war nicht live.
- Korrektur: Labelanzeige ausschließlich über `wizardExpanded`; Portal-Rendering bleibt bestehen. Zusätzlich 8 px negativer rechter Offset, damit die schwarze Fläche die äußerste Viewport-Kante sicher überdeckt und kein gelber Hintergrundstreifen durch Safe-Area-/Subpixel-Rundungen sichtbar bleibt.
- Drag-Folge bleibt direkt und transitionfrei während der Fingerbewegung; die kurze Federtransition greift erst nach dem Loslassen.
- Neuer Build-/Deploymentstatus folgt nach diesem Commit.

---

## 2026-12-17 – AI Wizard: Randversatz und Drag-Gefühl korrigiert

- Wizard-Lasche per React-Portal direkt in `document.body` gerendert; `right: 0` bezieht sich damit auf den echten Viewport statt auf einen möglicherweise transformierten Workspace-Containing-Block. Der sichtbare gelbe Seitenstreifen rechts soll dadurch verschwinden.
- Drag folgt während der Pointer-Bewegung direkt per DOM-Update ohne CSS-Transition und ohne React-State-Render pro Move. Begrenzter Widerstand; nur beim Loslassen kurze, gedämpfte Federbewegung. Größe und Symbol bleiben unverändert.
- Tap öffnet weiterhin direkt; Drag unterdrückt den nachfolgenden Click.
- Build-/Deployment-Verifikation folgt nach Commit.

---

## 2026-12-17 – AI Wizard: Lasche vergrößert und Rand bündig

- Wizard-Lasche um ca. 25 % vergrößert (Höhe, Grundbreite und Icon-Fläche); ausgeklappte Breite proportional angepasst. Pinker Sparkle deutlich vergrößert.
- Rechte Außenkante mit kleinem negativen Offset bündig an den Viewport gesetzt, damit kein dunkler Randspalt bleibt. Drag- und Federlogik unverändert.
- Build-/CI-Status folgt nach Commit.

---

## 2026-12-17 – AI Wizard: elastischer Griff und animiertes Symbol

- Wizard-Lasche folgt jetzt der Fingerbewegung kontinuierlich und entfaltet ihre Breite progressiv. Beim Loslassen federt sie mit Overshoot in den eingeklappten oder ausgeklappten Zustand; keine harte Aufklappschwelle.
- Symbol auf animierten Zauberstab mit dezentem Sparkle umgestellt. Keine neue Icon-Dependency.
- Drag-Ende und Tap sind getrennt: Drag unterdrückt den nachfolgenden Click, damit der Dialog nicht versehentlich öffnet. Tap öffnet direkt.
- Build-/CI-Status nach Commit ergänzen.

---

## 2026-12-17 – Wizard-Griff, Entwürfe-Touch und Performance-Optimierung

- Wizard im Workspace: Der breite Floating-Button ist auf einen schmalen Stift-Tab am rechten Rand reduziert. Nach links ziehen klappt ihn mit federnder Breiten-/Transform-Transition auf; Antippen öffnet den Wizard unmittelbar. Drag nach rechts klappt ihn wieder ein.
- Entwürfe: Draft-Karten erhalten eine unmittelbare Active-/Touch-Reaktion (leichtes Eindrücken und dezente Flächenänderung). Bewusst keine Ladeindikatoren und keine zusätzlichen Meldungen beim Öffnen.
- Performance-Fund: Die Workspace-Übersicht lud Social Accounts und Kalenderdaten nacheinander, obwohl beide nur von der Workspace-ID abhängen. Die beiden Supabase-Abfragen laufen jetzt parallel. Die LinkedIn-Community-Token-Abfrage bleibt abhängig von den geladenen Account-IDs und daher danach.
- Weitere Performance-Befunde: Studio-Start lädt Brands, Accounts, letzte Entwürfe und Papierkorb bereits parallel; bei einem geöffneten Beitrag werden Targets und Assets parallel geladen, Signed URLs parallel erstellt. Größere nächste Hebel sind Messung realer Server-TTFB/Client-Interaktionen, Prüfung von Supabase-Indizes/Query-Plänen sowie das Aufteilen des umfangreichen AI-Wizard-Client-Bundles und dynamisches Laden nicht sofort benötigter Wizard-Funktionen. Diese Umbauten werden erst nach Messung priorisiert.
- Vorheriger CI-Stand: Run `50045744389` für Commit `916c453` ist abgeschlossen mit **failure**; der fehlgeschlagene Step muss anhand der Job-Logs eingeordnet werden. Vercel-Status dieses Commits separat prüfen.
- Nach diesem Commit CI und Vercel kontrollieren; Handover mit echtem Buildstatus ergänzen.

---

## 2026-12-17 – Content Studio: Bottom-Sheet per Drag schließen

- Nutzerfeedback: Der mobile Griff muss nicht nur visuell eine Lasche andeuten, sondern das Panel auch per Swipe nach unten schließen können. Zusätzlich ist eine klare Architektur für weitere Editierfunktionen erforderlich.
- Umsetzung: Pointer-Drag am Griff, dynamisches Herunterziehen, Schließen bei ausreichender Distanz oder Swipe-Geschwindigkeit, Snap-back bei zu kurzer Bewegung. Pointer-Cancel setzt den Zustand zurück. X und Tap außerhalb bleiben erhalten; Escape schließt ebenfalls.
- Architekturentscheidung: Canvas-Leiste bleibt schlank (Effekte, Undo/Redo, Ebenen). Weitere Werkzeuge kommen in kontextuelle Bereiche: Effekte / Elemente hinzufügen / Ebenen / Inspector. Auswahl eines Text-/CTA-/Sticker-/Pixel-Elements öffnet direkt dessen Inspector. Keine dauerhafte Leiste mit vielen Werkzeugbuttons.
- Desktop und Mobile teilen dieselben Zustände und Funktionen; nur das Panel-Verhalten ist responsiv.
- Nach dem Commit: TypeScript, ESLint und Vercel-Deployment prüfen. Handover nach CI-/Build-Ergebnis ergänzen.
- Nächster Funktionsschritt nach dem Griff: „Elemente hinzufügen“ als Werkzeugkontext und direkter Text-Inspector. Template-Thema bleibt zurückgestellt.

---

## 2026-12-17 – Content Studio: Effekte-Layer umgesetzt und Build verifiziert

- Code-Commit: `95e9ca933bbdd126dcc546767288996c873e20b4` – `Refactor content studio effects into contextual layers`.
- `content-studio.tsx`: permanente Text-/Sticker-/CTA-/Pixel-Schnellleiste entfernt. Kompakter Effekt-Icon-Einstieg, separater Ebenen-Einstieg sowie Undo/Redo bleiben unter der Live-Preview erreichbar.
- `canvas-effects-panel.tsx`: Panel in zwei Kontexte getrennt. „Effekte“ zeigt Bildtransformation, Presets und die Regler für Helligkeit, Kontrast, Sättigung, Wärme und Vignette direkt. „Ebenen“ enthält Element hinzufügen und die vorhandene Ebenenverwaltung samt Auswahl, Bearbeitung, Sichtbarkeit, Sperre und Löschen.
- Mobile: Bottom-Sheet auf maximal 60dvh begrenzt, damit die Preview stärker sichtbar bleibt; Desktop behält das zentrierte Panel. Schließen per X und Tap auf den Hintergrund bleibt möglich.
- Bestehende Canvas-Datenstruktur, Filterberechnung, Render-/Exportlogik und Undo/Redo bleiben erhalten. Keine Datenbankmigration und keine neue Dependency.
- Vercel Production Deployment für Commit `95e9ca9` ist **READY**: `https://re4ct.app`; Next.js Build-Ausgabe „Build Completed“ in 14 Sekunden, Deployment erfolgreich.
- GitHub CI: `npm install` erfolgreich, `npm run typecheck` erfolgreich. `npm run lint` fehlgeschlagen mit 57 Fehlern und 26 Warnungen aus dem bestehenden Repository; der CI-Schritt `npm run build` wurde deshalb übersprungen. Die gemeldeten Fehler betreffen bestehende Regeln/Dateien (u. a. impure render values, Ref-Zugriff in der Preview, `social-accounts-dialog.tsx`, `ai/provider.ts`, `proxy.ts`); in den beiden geänderten Editor-Dateien wurden keine neuen Lint-Fehler gemeldet. Unbenutzte Imports/Variablen aus dem geänderten UI werden im anschließenden Cleanup entfernt.
- Nächster Schritt: tatsächliche Bedienung in `/workspace/studio` auf Desktop und Smartphone prüfen: Effekt-Icon öffnet den Filter-Layer, Ebenen-Icon öffnet die Ebenenverwaltung, Live-Preview bleibt während der Bedienung sichtbar. Danach Text-/CTA-Werkzeuge kontextuell ergänzen. Templates bleiben ausdrücklich später.
- Folge-Chat zuerst dieses Handover, danach `DEVELOPMENT-MANIFEST.md`, `content-studio.tsx` und `canvas-effects-panel.tsx` lesen.

---

## 2026-12-17 – Content Studio: Effekte als eigener Werkzeug-Layer

- Ausgangspunkt: `main` auf Commit `8ffc6153cf4332560e9648367bbbf0fdc764d3b3`.
- Umsetzung in Arbeit: Effekte und Ebenenverwaltung werden als getrennte, direkt aufrufbare Werkzeug-Layer strukturiert. Die Live-Preview bleibt sichtbar; Text-/Sticker-/CTA-Kacheln werden aus der permanenten Canvas-Leiste entfernt.
- Effekte umfassen bestehende Presets, Bildlook-Regler und Bildtransformation. Ebenen behalten die vorhandene Verwaltungs- und Elementbearbeitung.
- Bestehende Datenmodelle, Filterberechnung, Export und Undo/Redo werden weiterverwendet. Keine Datenbankmigration und keine neue Dependency.
- Vorheriger CI-Stand: TypeScript erfolgreich; ESLint fehlgeschlagen (57 Fehler / 25 Warnungen, u. a. bestehende Fehler in `content-studio.tsx`, `social-accounts-dialog.tsx`, `ai/provider.ts` und `proxy.ts`). Der Build-Schritt wurde deshalb in GitHub CI übersprungen.
- Nach dem Push: GitHub Actions und Vercel-Build prüfen; anschließend Handover mit echtem Buildstatus, Commit und Folgeaufgabe aktualisieren. Nicht als abgeschlossen melden, bevor der Buildstatus feststeht.

---

## 2026-12-17 – Publisher: Canonical Article Model und Partner-Feldmapping

- Einheitliches internes Modell in `src/lib/publisher/canonical-article.ts` eingeführt: Headline, Subheadline, Teaser, Body, Autor, Publisher, Quelle, Canonical URL, Veröffentlichungs-/Änderungsdatum, Sprache, Rubrik, Keywords, Bilder und Rechte.
- Bildmetadaten werden je Bild getrennt geführt: URL, MIME-Typ, Alt-Text, Caption, Fotograf, Creditline, Copyright, Nutzungsbedingungen und Abmessungen. Fehlende Rechteangaben bleiben unbekannt und werden nicht ergänzt.
- Normalisierer `normalizePartnerArticle(raw, mapping)` unterstützt konfigurierbare Partnerpfade, Fallback-Aliase und Array-Indizes. Vordefinierte Aliase orientieren sich an Schema.org, RSS/Atom, IPTC-NewsML-G2/NITF und gängigen HTML-/JSON-Feldern.
- Publisher Hub: pro Publisher-Quelle kann jetzt das Quellformat sowie ein JSON-Feldmapping gepflegt werden. Serveraktion prüft Rollen, Quellenbesitz, Quellformat, Zielfeldnamen und Feldpfade; Mapping-Version wird bei jeder Änderung erhöht.
- Supabase-Migration `20261217093000_publisher_canonical_article_mapping` erfolgreich angewendet: `publisher_field_mappings` speichert versionierte Partnerzuordnungen; `publisher_articles` ist für normalisierte Artikel plus unveränderte Rohdaten vorbereitet. Beide Tabellen haben RLS aktiviert und sind ausschließlich serverseitig über service_role zugänglich.
- Wichtig: Dies ist die Mapping-/Datenmodell-Grundlage samt Verwaltung. Der bestehende Test-Crawl importiert noch keine vollständigen Artikel in `publisher_articles`; Schema.org-/RSS-/Atom-/NewsML-Parser, echte Artikel-Extraktion, Mapping-Vorschau und anschließende Content-Studio-Medienübergabe sind die nächsten Integrationsschritte.
- Build-Feedback: erster Vercel-Lauf scheiterte zunächst an einem versehentlich als Literal eingefügten Zeilenumbruch in der Mapping-Typdeklaration, danach an einem Literal-\\n im Bildpfad-Normalisierer. Beide Syntaxfehler sind korrigiert; erneuter Produktionsbuild für den finalen Commit erforderlich.
- Nachfolgender Typecheck fand noch ein zweites Literal-\\n im neu ergänzten Bild-URL-Pfad; auch dieses wurde entfernt. Der nächste Vercel-Lauf muss den finalen Stand inklusive dieser Korrektur prüfen.
- Strikter TypeScript-Build fand anschließend einen Typkonflikt bei optionalen Bildmetadaten; CanonicalImage verwendet jetzt explizite nullable Felder und die URL-Pfadliste wird vor dem Zugriff typgesichert.
- Letzter TS-Fehler: Literal-\\n zwischen URL-Pfadliste und aufgelöstem Bildpfad. Zeilenumbruch ist jetzt korrekt; CanonicalImage-Felder sind nicht optional, sondern nullable. Vercel-Produktionsbuild für Code-Commit `a2829f2`/finalen Stand `74d1947` erfolgreich: `READY`; TypeScript und Next.js-Seitengenerierung abgeschlossen.
- Keine neue Dependency. Kein lokaler Checkout/Build verfügbar; TypeScript-Build und UI-Verifikation laufen über Vercel nach diesem Commit.
- Standards als fachliche Referenzen: IPTC NewsML-G2 und Photo Metadata, Schema.org NewsArticle, RSS 2.0 und Atom. Das re4ct-Modell bleibt bewusst eigenständig und versioniert.

---

## 2026-12-17 – Build-Fix: ArrowRight-Import in Workspace-Overview

- Vercel-Build für Commit `d22e669` schlug in der TypeScript-Prüfung fehl: `src/app/[locale]/workspace/page.tsx(56,14): Cannot find name 'ArrowRight'`.
- Ursache: Beim Entfernen der Publisher-Hub-Kachel wurde der Import entfernt, obwohl der Button „Beitrag erstellen“ das Icon weiterhin verwendet.
- Import `ArrowRight` wieder ergänzt; keine Laufzeitlogik oder UI geändert.
- Buildstatus nach dem Fix über Vercel prüfen.

---

## 2026-12-17 – Publisher Hub als eigener Navigationseintrag

- Publisher-Hub-Kachel aus der Workspace-Overview entfernt; die Overview bleibt dadurch auf Dashboard und Beitragserstellung fokussiert.
- Publisher Hub ist jetzt ein eigenständiger Menüpunkt in der Desktop-Sidebar und im mobilen Burger-Menü.
- Sichtbarkeit bleibt auf Nutzer mit Plattformrolle `publisher` oder `platform_admin` beschränkt; dieselbe serverseitige Rollenprüfung aus dem Workspace-Layout steuert beide Menüs.
- Publisher-Link und zugehörige Rollenabfrage aus der Overview entfernt. Keine Änderung an Route, Hub-Inhalten oder Berechtigungsprüfung des Hub selbst.
- Keine Migration oder Dependency.
- Buildstatus nach Vercel-Deployment prüfen.

---

## 2026-12-17 – AI-Wizard: Publisher-Quellenmodus (UI-Grundlage)

- Bestehenden AI-Wizard minimal erweitert; Post-/Bild-Eingabe, Mikrofon, Transkription und bestehender Generierungsablauf bleiben erhalten.
- Publisher-/Plattform-Admin-Berechtigung wird serverseitig im Workspace-Layout geprüft und als UI-Freigabe an den Wizard übergeben.
- Nur berechtigte Nutzer sehen den zusätzlichen „Artikel“-Schalter direkt neben „Post“ und „Bild“ sowie das dazugehörige URL-Eingabefeld. Kein separater Suchbutton.
- Das URL-Feld erscheint nur im Artikelmodus. Die spätere textbasierte Publisher-Suche ist noch nicht angebunden; ebenso ist URL-Abruf/Artikelimport samt Asset-Provenienz nicht Teil dieses UI-Schritts.
- Keine Datenbankmigration, keine neue Dependency und keine Änderungen an bestehenden Wizard-Modi.
- Build/Typecheck: über Vercel nach Commit prüfen; in dieser Umgebung kein lokaler Repo-Checkout/Build verfügbar.
- Nächster Schritt: geschützten Server-Endpunkt für URL-Auflösung innerhalb aktiver, verifizierter Publisher-Quellen implementieren; Artikelmetadaten und Bild-Credits/Rechte pro Asset speichern und alle Artikelbilder in die Content-Media-Liste übernehmen.

---

## 2026-12-16 – Content Studio: Format-Mixer und Draft-Aktionen

- Nutzerwunsch: Content Creator spielerischer und detailreicher gestalten; die vier statischen Format-Buttons durch eine scrollbare Slot-/Trommel-Auswahl mit Icons ersetzen. Entwürfe auf Desktop direkt löschen/archivieren können; auf Mobilgeräten per horizontalem Swipe.
- `src/components/workspace/content-studio.tsx`:
  - Neuer vertikaler Format-Mixer mit Scroll-Snap, mittlerem Auswahlfenster, Format-Icons, aktiver Markierung und re4ct-Farben. Unterstützt Scrollrad, Touch-Scroll und direkte Auswahl; setzt weiterhin denselben `format`-State und dieselbe Canvas-/Preview-Konfiguration.
  - Draft-Karten: Desktop zeigt sichtbare gelbe Archiv- und rote Papierkorb-Icon-Buttons. Mobile behält Swipe-Gesten (rechts = löschen, links = archivieren) und die farbigen Aktionsflächen. Maus-Drag löst die Mobile-Swipe-Aktion nicht mehr aus.
  - Draft-Bereich mit Icon, Anzahl und Mobile-Hinweis auf die Wischrichtung ergänzt.
- Keine Serveraktionen, Datenbanklogik, Migration, Environment-Variable oder Dependency geändert. Vorhandene `archiveDraftContentPiece`-/`deleteDraftContentPiece`-Serveraktionen werden weiterverwendet.
- Verifikation: Quelltextänderungen vorgenommen; kein lokaler Repo-Checkout, daher kein lokaler Lint/Typecheck/Build. GitHub/Vercel-Build nach Push prüfen und anschließend Desktop/Mobile visuell testen.
- Nächster Schritt: Buildstatus prüfen; danach Format-Trommel mit Mausrad/Touchpad und Mobile-Swipe sowie Desktop-Archivieren/Löschen testen.

---

## 2026-12-16 – LinkedIn Community API in den Social Connector integriert

- Nutzerhinweis: Analytics-Verbindung gehört als zweite Berechtigung derselben LinkedIn-Plattform in den zentralen Social Connector, nicht als separater Button im Performance-Dashboard.
- `src/app/[locale]/workspace/page.tsx` lädt den Status des separaten Community-Tokens serverseitig und übergibt ihn an den Connector.
- `src/components/workspace/social-accounts-dialog.tsx`: LinkedIn-Zeile zeigt nun eigenständigen Status/Aktionsknopf für „Analytics verbinden“ bzw. „Analytics verbunden“ neben „Publishing erneuern“. Beide OAuth-Verbindungen bleiben getrennt, werden aber an einer Plattform verwaltet. Erfolgs-/Fehlermeldungen für Community-OAuth erscheinen direkt im Connector.
- Community OAuth Connect/Callback leiten nach Abschluss oder Fehler zurück zum Workspace und öffnen automatisch den Social Connector.
- Den zusätzlichen Analytics-Connect-CTA aus dem Performance-Dashboard entfernt; das Dashboard ist wieder reine Auswertung.
- Keine neue Migration oder Dependency. Bereits angelegte Tabelle `social_account_community_tokens` wird wiederverwendet.
- Verifikation: Quelltextänderungen geprüft; kein lokaler Checkout/Build verfügbar. Vercel-Check nach Commit abwarten, anschließend Connector öffnen und Community-App verbinden.

---

- `.env.example` ergänzt um die getrennten Publishing- und Community-App-Variablen; keine Secrets eingetragen.
## 2026-12-16 – Separate LinkedIn Community Management API connection

- New LinkedIn app `re4ct-community` is kept separate from the existing publishing app. Publishing OAuth variables and `social_account_tokens` are unchanged.
- New Vercel variables required: `LINKEDIN_COMMUNITY_CLIENT_ID`, `LINKEDIN_COMMUNITY_CLIENT_SECRET`, `LINKEDIN_COMMUNITY_REDIRECT_URI`. Community redirect must exactly match LinkedIn app settings: `https://re4ct.app/api/social/linkedin/community/callback`.
- Added separate OAuth routes at `/api/social/linkedin/community/connect` and `/api/social/linkedin/community/callback`. Requested scopes: `r_member_profileAnalytics` and `r_member_postAnalytics` (plus `openid profile`). OAuth state and workspace-role checks reuse existing secure flow.
- Community access tokens are encrypted with existing `SOCIAL_TOKEN_ENCRYPTION_KEY` and stored separately in `social_account_community_tokens`; publishing token storage is not overwritten.
- Added migration `20261216194000_create_linkedin_community_tokens.sql`; applied successfully to Supabase project `jdtiwgwnxoslrmzewwwn`. RLS enabled, public/authenticated access revoked, service_role granted.
- Daily metric sync now uses the separate Community token for LinkedIn, while Meta continues using existing social_account_tokens. LinkedIn Marketing API version set to 202611 (latest documented active version as of 2026-12-16).
- Community OAuth callback immediately requests `GET /rest/memberFollowersCount?q=me` and stores a same-day follower snapshot. Scheduled cron continues daily at 03:15 UTC. The dashboard offers a separate “LinkedIn-Analytics verbinden” action when a LinkedIn publishing account exists but the Community token is not connected.
- LinkedIn's docs confirm `r_member_profileAnalytics` is required for member follower counts and `r_member_postAnalytics` for member post metrics. Access still depends on Community Management API approval and member consent.
- No changes to the existing publishing app credentials, OAuth callback, or publishing token.
- Verification: migration applied. OAuth/API flow requires a real browser consent test using the new LinkedIn app; no LinkedIn credentials are available to this environment. Build/typecheck must be confirmed by Vercel after commit.
- Next: connect Community app in Performance, confirm first follower snapshot is recorded; then implement/use post-level analytics endpoint and persist impressions/reactions/comments/shares.

---


- Nach der ersten Implementierung statische Typ-/Darstellungsprüfung nachgeschärft: ungenutzte Hilfskomponente und Icon-Import entfernt, Panel-Icon typisiert; Donut-Segmente werden proportional zu den tatsächlichen Followerzahlen berechnet und zeigen bei Gesamtwert 0 einen neutralen Ring.
## 2026-12-16 – Performance-Dashboard visuell und funktional an Referenz angenähert

- Nutzerfeedback: Das bisherige Dashboard entsprach der Vorlage nur in der groben Anordnung. Gewünscht sind deutlich mehr Icons, Plattformkennzeichen, Diagrammdetails, Tabellen, kräftige re4ct-Farben und ein vollständiger Dashboard-Eindruck.
- src/components/workspace/performance-overview.tsx umfassend überarbeitet:
  - KPI-Zeile mit Followern, Reichweite, Interaktionen und Beiträgen; fehlende Insights werden in der Oberfläche mit 0 dargestellt.
  - Re4ct-Pink/Gelb sowie ergänzende re4ct-Akzentfarben für plattformunabhängige Elemente; Plattformfarben und eigene Phosphor-Icons für Instagram, Facebook und LinkedIn.
  - Community-Wachstum als dauerhaft sichtbares SVG-Liniendiagramm mit Achsen, Gitternetz, Datumslabels, Linien und Legende. Ohne Messwerte bleibt die Kurve bei 0 statt eine leere Platzhalterfläche zu zeigen.
  - Community-Mix als Donut mit Gesamtzahl, Plattform-Icons, Followerzahlen und Prozentanteilen; Nullwerte bleiben sichtbar.
  - Veröffentlichungen als gruppiertes Balkendiagramm mit Plattformfarben, Icons, Zeitintervallen und Summen.
  - Top-Beiträge als eigener Bereich; bis Insights vorhanden sind, werden Beiträge nicht fälschlich nach Engagement gerankt. Der leere Zustand ist gestaltet.
  - Letzte Beiträge als kompakte Tabelle mit Plattform-Icons, Datum sowie Reichweite/Interaktionen/Engagement (bis Insights verfügbar sind: 0).
  - Responsives Layout für schmale und breite Displays; keine neue Chart-Library oder Dependency.
- Die Datenabfrage und vorhandenen Supabase-Fehler werden nicht verschleiert: Ein Quellenfehler wird weiterhin dezent angezeigt, die Oberfläche bleibt dennoch mit 0-Werten und Diagrammen benutzbar. Datenbank/API-Abfragen und Metrik-Sync wurden in diesem Schritt nicht geändert.
- Keine Migration, keine Environment-Änderung, keine neue Dependency.
- Verifikation: Quelltext auf Basis des letzten bestätigten main-Commits ec72148177048bc49db19902349cf49cc5df46a8 geändert. In dieser Umgebung kein lokaler Repo-Checkout und daher kein lokaler Lint/Typecheck/Build. GitHub/Vercel-Checks nach Push prüfen; insbesondere Phosphor-Icon-Exports und responsive Darstellung kontrollieren.
- Nächster Schritt: Buildstatus abwarten, Performance-Seite in Desktop und Mobile prüfen und danach Datenquellenfehler separat anhand der Supabase-Abfrage diagnostizieren.

---

## 2026-12-16 – Performance-Dashboard: Buildfehler durch nicht verfügbares Icon behoben

- Vercel-Produktionsbuild für Commit 137f608 meldete, dass `Layers` nicht aus `@phosphor-icons/react` exportiert wird.
- In `src/components/workspace/performance-overview.tsx` den nicht vorhandenen Icon-Import und die Verwendung im Kanalfilter durch das bereits verwendete, verfügbare `ShareNetwork`-Icon ersetzt. Keine funktionale oder visuelle Datenlogik geändert.
- Keine Migration, API-, Dependency- oder Environment-Änderung.
- Verifikation: Fehler anhand des vom Nutzer bereitgestellten Vercel-Logs eindeutig reproduzierbar eingegrenzt; Korrektur committed. Neuer Vercel-Build muss den Fix bestätigen.

---

## 2026-12-16 – Performance-Dashboard: Analytics-Layout mit erweiterbarem Plattformmodell

- Dashboard in Richtung des abgestimmten Mockups neu aufgebaut: kompakte KPI-Zeile, Community-Wachstum als Mehrkanal-Liniendiagramm, Community-Mix als Donut, Veröffentlichungen als gruppierte Balken, aktuelle Beiträge und kompakte Beitragstabelle.
- Globale Filter für Zeitraum (7/30/90/365 Tage) und Kanal. Die Filter steuern Kennzahlen, Diagramme und Beitragslisten gemeinsam.
- Plattformdarstellung zentralisiert: bekannte Instagram-/Facebook-/LinkedIn-Icons und Farben; unbekannte Plattformtypen erhalten automatisch generische Icons, lesbare Labels und deterministische Farben. Diagramme, Legenden, Tabellen und Filter iterieren über die Account-Daten statt Plattformen fest zu verdrahten.
- Datenwahrheit: Followerdiagramm und Donut nutzen ausschließlich erfolgreiche Follower-Snapshots; Veröffentlichungsbalken zählen tatsächliche veröffentlichte Content-Piece-Publikationen. Reichweite, Interaktionen und Top-Post-Ranking werden nicht simuliert, solange keine Post-Insights gespeichert werden. Stattdessen wird die Verfügbarkeit transparent ausgewiesen.
- Dateien: src/components/workspace/performance-overview.tsx. Keine Datenbankmigration, API-Änderung, neue Dependency oder Environment-Variable.
- Verifikation: Quelltext auf GitHub aktualisiert; lokaler Checkout/Build/Typecheck in dieser Umgebung nicht verfügbar. GitHub Actions und Vercel-Check für den Commit prüfen. Danach Desktop (≥1280 px), Tablet und Mobile visuell testen.
- Nächster sinnvoller Schritt: Post-Level-Insights je Plattform separat anbinden, sobald erforderliche Meta-/LinkedIn-/weitere Plattformberechtigungen tatsächlich verfügbar sind; erst dann Engagement-Ranking und Reichweiten-KPIs freischalten.

---

## 2026-12-16 – Performance-Dashboard: kompakte Datenübersicht statt leerer Platzhalter

- Screenshot-Feedback: Follower-Bereich wirkte durch hohe Einzelkarten und leere 64-px-Sparkline-Platzhalter aufgebläht; zu wenig Information im ersten sichtbaren Bereich.
- Follower-Wachstum auf kompakte, tabellarische Kanalzeilen umgestellt: Account/Status, Followerzahl, Zeitraumwachstum und kleine Verlaufsgrafik in einer Zeile. Wenn noch keine zwei Messpunkte vorliegen, erscheint nur ein kurzer Inline-Hinweis statt eines großen leeren Diagrammblocks.
- Plattformübersicht entschlackt: kompakte Balken und kurze Erklärung statt großflächiger schwarzer Infokarte. KPI-Kacheln zusätzlich leicht verdichtet.
- Responsives Verhalten: auf breiten Viewports zwei klar proportionierte Spalten; auf kleinen Viewports untereinander. Brand-Farben bleiben Akzente, nicht Hintergrundflächen.
- Keine Datenlogik, API, Datenbank, Abhängigkeiten oder Environment-Variablen geändert.
- Verifikation: Quelltext geprüft; lokaler Build/Typecheck nicht ausgeführt. GitHub/Vercel-Check nach Push prüfen.

---

## 2026-12-16 – Performance-Dashboard: Informationshierarchie am ersten Viewport ausgerichtet

- Layout nach der gezeigten Dashboard-Referenz neu geordnet: Titel und Zeitraumfilter bleiben oben; darunter stehen vier kompakte KPI-Karten in einer Reihe (auf schmalen Displays 2×2). Keine großflächige dunkle KPI-Hero-Fläche mehr.
- Darunter ein 12-Spalten-Dashboard: Follower-Wachstum erhält auf Desktop 8 Spalten, Plattformübersicht 4 Spalten. Auf Mobile werden die Bereiche gestapelt. Veröffentlichte Beiträge folgen als breite Tabelle darunter.
- Re4ct-Markenwelt bleibt über Pink-/Gelb-Akzente, dunkle Typografie, versetzte Schatten und dezente schräge Layer erhalten, ohne den sichtbaren Bereich mit Dekoration zu überladen.
- Datenlogik, Zeitraumfilter, API und Datenbank unverändert. Keine Dependency- oder Environment-Änderung.
- Verifikation: Quelltextänderung geprüft; lokaler Build/Typecheck nicht ausgeführt. Vercel-Check nach Push prüfen.

---

## 2026-12-16 – Performance-Dashboard: KPI-Bereich deutlich verdichtet

- Rückmeldung: Vier Kennzahlen beanspruchten zu viel Bildschirmfläche im Verhältnis zum Informationswert.
- Den großen dunklen Hero mit vier farbigen Einzelkarten durch eine kompakte Kennzahlenleiste ersetzt. Desktop zeigt vier Spalten in einer Zeile; auf schmalen Viewports zwei Spalten. Zahlen, Zeitraumlogik und Datenquellen bleiben unverändert.
- Brand-Farben erscheinen als schmale farbige Oberkanten; dunkler Grundton und dezente zweilagige Diagonalform bleiben erhalten. Die Kennzahlenleiste benötigt deutlich weniger Höhe, damit Follower-Verläufe und Plattforminformationen mehr Raum bekommen.
- Keine API-, Datenbank-, Abhängigkeits- oder Environment-Änderungen.
- Verifikation: Quelltextänderung geprüft; lokaler Build/Typecheck hier nicht ausgeführt. Vercel-Check nach Push prüfen.

---

## 2026-12-16 – Performance-Dashboard: responsives 2-/3-Spalten-Layout

- Unterhalb des KPI-Hero-Bereichs wird das Dashboard auf Desktop nicht mehr erst ab sehr breiten XL-Displays zweispaltig.
- `src/components/workspace/performance-overview.tsx`: Das Layout wechselt ab `lg` (ab 1024 px) auf zwei Spalten. Ab `2xl` (ab 1536 px) wird daraus ein Drei-Spalten-Raster: „Follower-Wachstum“ belegt zwei Spalten, „Deine Plattformen“ eine; „Deine letzten Beiträge“ läuft darunter über die gesamte Breite. Auf Mobile bleibt alles einspaltig.
- Keine Datenlogik, API, Datenbank, Abhängigkeiten oder Environment-Variablen geändert.
- Verifikation: Quelltextänderung geprüft; lokaler Lint/Typecheck/Build in dieser Umgebung nicht verfügbar. GitHub-/Vercel-Checks nach Push prüfen und Darstellung bei 1024 px sowie ≥1536 px gegenprüfen.

---

## 2026-12-16 – Performance-Design: schräge, zweilagige Brand-Formen

- Logo-Referenz geprüft: `public/re4ct-mark.svg` nutzt die Markenfarben Pink `#FF2E93` und Gelb `#FFE500` sowie eine kantige, diagonale Formsprache.
- In `src/components/workspace/performance-overview.tsx` eine wiederverwendbare SVG-Dekorform `BrandLayers` ergänzt: zwei versetzte, schräge Flächen als sichtbare Layer. Farben werden je nach KPI-Kachel variiert bzw. getauscht.
- Die Formen ersetzen die generischen Kreis-/Glow-Dekorationen im KPI-Header und in den pinken/gelben KPI-Karten. Zahlen, Datenlogik und übrige Performance-Bereiche bleiben unverändert.
- Keine neue Dependency, Migration oder Environment-Änderung.
- Verifikation: kein lokaler Checkout; kein lokaler Lint/Typecheck/Build. GitHub CI nach Push abwarten und mobile Darstellung prüfen.

---

## 2026-12-16 – Performance-Übersicht: kompakter Arcade-KPI-Einstieg

- Nutzerfeedback: erster Performance-Entwurf war zu textlastig und langweilig; gewünschte Richtung ist lebendig, spielerisch und farbstark, aber mit vorhandenen Next.js/Tailwind/CSS-Mitteln umsetzbar.
- `src/components/workspace/performance-overview.tsx`: oberer Bereich neu gestaltet. Erklärungstexte und große Community-Insights-Einleitung entfernt; kompakter Titel mit Zeitraumfilter und vier KPI-Kacheln (Follower gesamt, Follower-Wachstum im Zeitraum, veröffentlichte Posts, aktive Kanäle).
- Visuelle Sprache: kräftiges Pink/Gelb/Violett/Türkis, asymmetrische Dekorflächen, dicke Konturen, versetzte Schatten, kompakte Typografie. Keine 3D-Assets, keine neue Library und keine zusätzlichen Dependencies.
- Alle Werte stammen aus den vorhandenen Account-/Snapshot-/Publication-Daten. Reichweite und Engagement werden bewusst nicht als KPIs angezeigt, da diese Daten aktuell nicht zuverlässig verfügbar sind.
- Unterhalb bleiben die bestehenden Kanalverläufe, Plattformübersicht und veröffentlichten Beiträge erhalten.
- Keine Migration, keine Environment-Änderung, keine Social-API-Änderung.
- Verifikation: kein lokaler Checkout verfügbar; Lint/Typecheck/Build konnten in dieser Umgebung nicht lokal ausgeführt werden. Nach Push GitHub CI und Cloudflare-/Vercel-Build prüfen; mobile Ansicht in Production visuell abnehmen.
- Nächster Schritt: tatsächliche KPI-Daten und mobile Darstellung auf iPhone prüfen; anschließend bei Bedarf Abstände/Typografie feinjustieren.

---

## 2026-12-16 – LinkedIn-Verbindung vorübergehend auf Basisrechte zurückgestellt

- Nutzerauftrag: LinkedIn zunächst wieder verbinden können, bevor die zusätzlichen API-/Analytics-Produktanträge geklärt sind.
- `src/app/api/social/linkedin/connect/route.ts`: OAuth fordert vorerst nur noch `openid profile w_member_social` an. Die noch nicht freigegebenen Analytics-Scopes `r_member_profileAnalytics` und `r_member_postAnalytics` wurden aus dem normalen Connect-/Reauthorize-Flow entfernt.
- `src/app/api/social/linkedin/callback/route.ts` bleibt unverändert: Es speichert die tatsächlich von LinkedIn zurückgegebenen Scopes; die Verbindung bleibt damit kompatibel mit später zusätzlich erteilten Berechtigungen.
- Keine Datenbankmigration, keine Änderung an bestehenden gespeicherten Tokens, keine neuen Environment-Variablen oder Dependencies. Bestehende LinkedIn-Konten müssen über „Berechtigungen erneuern“ neu autorisiert werden, damit der neue Scope-Satz verwendet wird.
- Verifikation: Änderung über GitHub API auf `main` vorbereitet; kein lokaler Checkout verfügbar, daher kein lokaler Lint-/Typecheck-/Build-Lauf. CI und automatisches Cloudflare-/Vercel-Build nach Push prüfen; keine manuelle Veröffentlichung ausgelöst.
- Offener Punkt: Analytics-Endpunkte bleiben solange nicht nutzbar, bis LinkedIn Community Management API und die zugehörigen Berechtigungen freigibt. Die Basisverbindung und das Publishing benötigen nur `w_member_social`.
- Nächster Schritt: nach erfolgreichem Build LinkedIn über „Berechtigungen erneuern“ verbinden und einen OAuth-Callback/Accountstatus prüfen. Analytics-Scopes später separat wieder ergänzen, sobald LinkedIn-Zugriff bestätigt ist.

---

## 2026-12-16 – Erneute OAuth-Autorisierung im Social Connector

- Social Accounts zeigten bisher bei bereits verbundenen Konten nur „Entkoppeln“; ein erneuter OAuth-Consent war über die UI nicht erreichbar. Für Meta und LinkedIn ist jetzt „Berechtigungen erneuern“ direkt am verbundenen Plattform-Eintrag verfügbar.
- Reautorisierung verwendet dieselben Connect-/Callback-Routen und upsertet das vorhandene Konto; kein vorheriges Entkoppeln nötig.
- Fehlermeldungen für Meta-Berechtigungsablehnung und OAuth-State-Speicher ergänzt.
- Verifikation: GitHub CI für diesen Folgecommit ausstehend; kein Deployment ausgelöst.

---

## 2026-12-16 – Tägliche Follower-Insights

- Bestehende verschlüsselte Social-Verbindungen werden für eine tägliche Follower-Synchronisierung wiederverwendet; kein zweites Kontomodell.
- Meta OAuth fordert zusätzlich `read_insights` und `instagram_manage_insights`; LinkedIn zusätzlich `r_member_profileAnalytics` und `r_member_postAnalytics`. Bestehende Nutzer müssen erneut verbinden und Berechtigungen bestätigen.
- Facebook-/Instagram-Follower werden über Meta Graph API Account-Felder gelesen; LinkedIn über `GET /rest/memberFollowersCount?q=me` mit API-Version 202612. LinkedIn benötigt die Freischaltung des Community Management API Produkts. Fehler und fehlende Scopes werden pro Tages-Snapshot gespeichert.
- Neue Tabelle `social_account_metric_snapshots`, RLS aktiv, Zugriff ausschließlich service_role. Migration wurde auf dem aktiven Supabase-Projekt angelegt.
- Neuer Cron `/api/cron/sync-social-metrics`, täglich 03:15 UTC, geschützt durch bestehendes `CRON_SECRET`.
- Performance-Seite liest Snapshots serverseitig über Admin-Client und zeigt Followerstände/Veränderungen je Kanal. Verlauf startet mit der ersten Messung. Reichweite, Interaktionen und Post-Analytics sind noch nicht Teil dieses ersten Sync-Schritts.
- Keine neuen Env-Variablen oder Dependencies. Kein Deployment und keine Social-Veröffentlichung ausgelöst. CI/Build nach Commit prüfen.
- Meta/LinkedIn App Review bzw. Produktzugang können erforderlich sein; fehlende Berechtigungen werden als Sync-Fehler angezeigt, nicht durch erfundene Werte ersetzt.

---

## 2026-12-16 – Erste Performance-Übersicht

- Nutzerauftrag: schlanke Performance-Übersicht in re4ct-CI, zusätzlich Follower-/Abonnenten-Wachstum je Kanal. Batterievisualisierung für spätere Beitrags-Scores: Füllstand von unten nach oben, kontinuierlich 0–100 %, Ampelfarben Rot/Orange/Gelb/Grün. Nutzer bevorzugt einen großen zusammenhängenden Commit statt vieler Einzelcommits.
- Neue Route: src/app/[locale]/workspace/performance/page.tsx. Lädt verbundene Social Accounts und veröffentlichte Einträge aus content_piece_publications für das aktuelle Workspace.
- Neue Client-Komponente: src/components/workspace/performance-overview.tsx. Dunkler Charcoal-Hero mit Pink-/Gelb-Akzenten, KPI-Bereich, Follower-Wachstum pro Account, Kanal-Publishing-Übersicht, Liste veröffentlichter Beiträge und Batterie-SVG für künftige Performance-Scores. Zeitraumfilter 7/30/90/365 Tage.
- Navigation: Desktop-Sidebar und Mobile-Navigation führen nun auf /workspace/performance.
- Datenwahrheit: Es werden aktuell keine Reichweiten-, Interaktions-, Engagement-, Klick- oder Followerzahlen erfunden. Diese Felder zeigen bis zur Insights-API-Anbindung bewusst einen ausstehenden Status. Kanalbalken zählen nur tatsächliche veröffentlichte Content-Piece-Publikationen im gewählten Zeitraum; das ist keine Performance-Messung.
- Keine Migration, keine neuen Dependencies, keine neuen Environment-Variablen. Noch keine Meta/LinkedIn Insights-Berechtigungen oder API-Synchronisierung implementiert.
- Verifikation: GitHub-API-basierte Änderung; kein lokaler Checkout verfügbar, daher kein lokaler Typecheck/Build. CI/Vercel Build nach Commit prüfen. Insbesondere Supabase PostgREST Relation-Filter content_piece.workspace_id und TypeScript-Typen der Joins prüfen.
- Offene nächste Schritte: Meta OAuth scopes für Insights prüfen/ergänzen (Facebook Page Insights + Instagram Insights), LinkedIn Analytics Product/Scope-Zugang prüfen; Datenmodell für zeitgestempelte Snapshots der Followerstände und Post-Metriken festlegen; danach serverseitige Sync-Jobs und Score-Normalisierung implementieren.

---

## 2026-12-16 – Einheitlicher Medien-Upload in Studio und Wizard

- Nutzerauftrag: ein gemeinsamer Upload-Einstieg für Foto und Video im Content Studio; Foto-/Video-Anhänge auch im AI Wizard.
- Studio: drei getrennte Foto-/Galerie-/Video-Aktionen durch einen Button „Medien hinzufügen“ ersetzt. Ein gemeinsamer Picker routet Fotos an den bestehenden Mehrbild-Upload und ein einzelnes MP4/MOV an den bestehenden Video-Upload. Misch-Auswahl und mehrere Videos werden verständlich abgewiesen. Bestehende Grenzen bleiben: bis zu 10 Bilder (JPEG/PNG/WebP/AVIF, je 10 MB) oder ein MP4/MOV (max. 200 MB, 15 Minuten).
- Wizard: Picker akzeptiert Fotoformate und MP4/MOV. Fotos werden wie bisher als Bild-Assets in das Content-Piece übernommen. Ein Video wird über die bestehenden Upload-URL-/Complete-Endpunkte sicher in R2 hochgeladen und dem Wizard-Entwurf zugeordnet; anschließend öffnet der Wizard das Content Studio mit dem Video und generiert wie bisher den Beitragstext. Das Video selbst wird im aktuellen MVP nicht von der KI inhaltlich analysiert.
- Fotos und Videos bleiben in einem Content-Piece gegenseitig exklusiv. Keine neue Abhängigkeit, keine Migration, keine neuen Environment-Variablen.
- Änderungen: `src/components/workspace/content-studio.tsx`, `src/components/workspace/ai-wizard.tsx`.
- Verifikation: Kein lokaler Build/Typecheck verfügbar (GitHub-API-basierte Bearbeitung; keine lokale Repo-Kopie). Änderungen vor Merge/Deployment noch durch CI/Preview prüfen. Vorhandene CI-Lint-Probleme bestehen weiterhin; Typecheck für diesen neuen Stand ist noch nicht bestätigt.
- Nächster Schritt: CI Typecheck/Build prüfen und in Preview auf Desktop/iPhone testen: Mehrbildauswahl, Einzelvideo MP4, MOV und abgewiesene Misch-Auswahl.
- Folge-Chat: dieses Handover und `DEVELOPMENT-MANIFEST.md` lesen; danach die beiden Upload-Flows und den neuen Commit prüfen.
 
---

## 2026-12-16 – Einfacher Video-Upload und Video-Publishing

- Nutzerauftrag: einen einfachen Video-Editor/Upload im Content Studio vorbereiten; Schnitt-/Bearbeitungsfunktionen kommen später. Umsetzung auf `main`, keine neue Feature-Branch und keine neuen Dependencies.
- Studio / Medien:
  - `src/components/workspace/content-studio.tsx`: separater MP4-Datei-Upload, Metadaten-Auslesen im Browser (Dauer, Breite, Höhe), Upload-Fortschritt über vorhandenen Zustand, Videovorschau mit nativen Browser-Controls und Entfernen des Videos.
  - Video und Bilder sind im MVP gegenseitig exklusiv; ein Content-Piece enthält genau ein Video oder die bisherige Bild-/Carousel-Auswahl. Keine Video-Schnittfunktionen, Overlays, Untertitel, Transcodierung oder Thumbnail-Erzeugung.
  - MP4, max. 200 MB, max. 15 Minuten. Der Browser prüft Metadaten; der Server prüft Dateigröße, MIME/Storage-Metadaten und MP4-`ftyp`-Signatur. Die Signaturprüfung lädt nur einen kleinen R2-Range-Header, nicht das gesamte Video.
  - `src/app/[locale]/workspace/studio/page.tsx` lädt zusätzlich `duration_ms`; `actions.ts` validiert, dass ein Video-Asset allein im Content-Piece liegt und setzt `content_type='video_post'`.
- Upload / Storage:
  - `src/app/api/media/upload-url/route.ts`: MP4 wird über den vorhandenen R2-Presigned-PUT-Flow bis 200 MB akzeptiert; Bildlimit bleibt 10 MB.
  - `src/app/api/media/complete/route.ts`: prüft Upload-Metadaten und MP4-Signatur, speichert `duration_ms` und erzeugt bei einem neuen Content-Piece den Typ `video_post`.
  - `src/lib/r2.ts`: `getR2ObjectPrefix` liest zur Signaturprüfung nur den angeforderten Byte-Bereich.
- Publishing:
  - `src/app/api/cron/publish-content/route.ts`: Video-Publishing über native Plattform-APIs:
    - Instagram Professional: Reels-Container mit `video_url`, Statusprüfung und `media_publish`; Mindestdauer 3 Sekunden.
    - Facebook Page: `/{page_id}/videos` mit `file_url`.
    - LinkedIn Member: Videos API `initializeUpload`, Upload der angegebenen Byte-Bereiche, `finalizeUpload`, anschließend Posts API mit Video-URN.
  - Video-Datei bleibt im R2-Speicher; keine dauerhafte Binärspeicherung in PostgreSQL. Die Plattformen laden die signierte R2-URL bzw. die LinkedIn-Upload-Chunks.
  - Bestehende Text-/Bild-/Carousel-Pfade bleiben getrennt. LinkedIn Multi-Image-Carousels (2–10 Bilder) sind seit den vorangegangenen Commits auf `main` freigegeben; Stories bleiben gesperrt.
- Datenbankmigration:
  - Datei: `supabase/migrations/20261216150000_add_video_media_assets.sql`.
  - Supabase-Projekt `jdtiwgwnxoslrmzewwwn`: Migration `add_video_media_assets` erfolgreich angewendet und live read-only verifiziert.
  - `content_media_assets.mime_type` erlaubt nun zusätzlich `video/mp4`; `byte_size` maximal 209715200; nullable `duration_ms` mit Check 1–900000 ms.
  - `content_pieces.content_type` erlaubt zusätzlich `video_post`.
- Verifikation:
  - GitHub Actions CI für den aktuellen Code-Commit `24cb9791cc0f3ab3beeb260d3d372ec529d6ae7a`, Run `49793197327` (#389): npm install erfolgreich; `npm run typecheck` erfolgreich.
  - `npm run lint` scheitert weiterhin an bereits bestehenden Fehlern außerhalb dieser Änderung, u. a. `social-accounts-dialog.tsx` (setState in Effects), `src/lib/ai/provider.ts` (no-explicit-any) und `src/proxy.ts` (prefer-const); insgesamt 50 Fehler/22 Warnungen. Daher wurde `npm run build` im CI-Workflow übersprungen. Die vorherigen Typfehler in den Video-Änderungen wurden korrigiert; Typecheck des aktuellen Commits ist grün.
  - Vercel Deployment-Status konnte nicht unabhängig verifiziert werden: Vercel API antwortet mit 403 Forbidden. Keine Behauptung, dass Production-Deployment READY ist.
  - Noch kein echter MP4-End-to-End-Test gegen Instagram, Facebook oder LinkedIn durchgeführt. LinkedIn-Text-Publishing wurde zuvor live erfolgreich getestet; Bild-/Carousel-/Video-E2E bleiben gesondert abzunehmen.
- Offene Punkte / Risiken:
  - LinkedIn Video Upload läuft innerhalb des bestehenden Cron-Workers mit `maxDuration=60`; große/langsame Uploads können das Zeitlimit erreichen. Vor Freigabe mit einem kleinen MP4 testen; bei Bedarf Upload-/Publishing-Architektur bzw. Function-Laufzeit gezielt anpassen.
  - Die tatsächlichen Video-Codecs werden nicht serverseitig dekodiert; Meta/LinkedIn prüfen die Datei beim Import und können ungeeignete MP4-Codecs/Parameter ablehnen.
  - Signierte R2-URLs haben begrenzte Gültigkeit; Instagram/Meta müssen das Video während des Containerimports abrufen können.
  - Nächster Schritt: zuerst Vercel Preview/Production Buildstatus prüfen, dann mit einem kleinen MP4 (3–10 Sekunden) einen Test je verbundener Plattform ausführen. Fehlerstatus/Logs prüfen und keine Veröffentlichung blind wiederholen.
- Letzter bekannter Code-Commit: `24cb9791cc0f3ab3beeb260d3d372ec529d6ae7a` (`Clarify video media controls`). Der letzte Code-Commit enthält zusätzlich nur die Video-Zähleranzeige und deaktiviert den Foto-Button bei vorhandenem Video. Folge-Chat: dieses Handover und `re4ct-development-manifest.md` lesen; danach Video-Upload-Flow, `publish-content/route.ts` und Studio prüfen.

---

## 2026-12-16 – LinkedIn Publishing-Adapter (persönliches Profil)

- Nutzerauftrag: LinkedIn-Publishing-Adapter im bestehenden Veröffentlichungs-Worker implementieren.
- Umsetzung auf dem bestehenden Branch `preview/social-connector-ui`; keine Änderungen an `main`/Production, keine neue Branch, keine DB-Migration, keine neuen Dependencies.
- `src/app/api/cron/publish-content/route.ts`:
  - Provider/Account-Typ werden beim Laden des Publishing-Jobs berücksichtigt; LinkedIn-Token und gespeicherte Scopes werden serverseitig geladen und entschlüsselt.
  - LinkedIn-Veröffentlichung nur bei gültigem Token, nicht abgelaufenem Token und vorhandenem Scope `w_member_social`.
  - Posts API über `POST https://api.linkedin.com/rest/posts` mit `LinkedIn-Version` (Default `202609`, optional per `LINKEDIN_API_VERSION` konfigurierbar) und `X-Restli-Protocol-Version: 2.0.0`.
  - Persönlicher Autor wird als `urn:li:person:<provider_account_id>` gebildet.
  - Unterstützt: öffentliche Textbeiträge und Beiträge mit genau einem JPEG-/PNG-Bild. Bilder werden aus dem bestehenden Supabase-/R2-Medienspeicher geladen, über LinkedIn Images API `initializeUpload` registriert, an die von LinkedIn zurückgegebene Upload-URL übertragen und anschließend als Image-URN im Post verwendet.
  - LinkedIn Post-ID wird aus `x-restli-id` in `content_piece_publications.external_post_id` gespeichert; Status und `published_at` laufen über das bestehende Jobmodell.
  - Stories und Carousels werden für LinkedIn serverseitig abgewiesen; keine Unterstützung für Unternehmensseiten, Videos oder Multi-Image-Beiträge in diesem Schritt.
  - Fehlerverhalten: 4xx (außer 409/429) permanent; 409/429 und Upload-/API-Fehler mit explizitem HTTP-Status können nach bestehender Backoff-Logik erneut versucht werden. Netzwerkfehler bzw. mehrdeutige Fehler beim Erstellen des Posts und 5xx beim Posts-POST landen in `needs_review`, um Doppelposts zu vermeiden. Fehlende Post-ID nach erfolgreicher API-Antwort ebenfalls `needs_review`.
  - LinkedIn-Upload-URL wird auf HTTPS und den LinkedIn-Upload-Host/Pfad begrenzt, bevor der Bearer Token übertragen wird.
- `src/app/[locale]/workspace/studio/actions.ts`: geplante LinkedIn-Beiträge sind wieder erlaubt, aber Stories/Carousels/mehrere Bilder werden vor dem Speichern serverseitig abgewiesen. Text und Einzelbild bleiben zulässig.
- `src/components/workspace/content-studio.tsx`: verständliche Meldung für nicht unterstützte LinkedIn-Formate.
- Datenbank: Live-Schema vorab read-only geprüft. `social_account_tokens.scopes` ist vorhanden; bestehende Tabellen/Felder reichen aus. Keine Migration und keine SQL-Änderung.
- Umgebung: keine neue Pflichtvariable. Optional `LINKEDIN_API_VERSION` (Format `YYYYMM`); Default ist `202609`. Bestehender globaler Publishing-Schalter `META_PUBLISHING_ENABLED` bleibt unverändert und steuert weiterhin den gesamten Cron-Publisher.
- Relevante Code-Commits auf demselben Branch: `e6a99e584f37410c8e0a29900d7b3835f5c6e12e`, `39a25b799b737c2b8c8b911a52ffc93a0756f66d`, `ac40ef02565f2321fe1df6492bcb87041ed7f27a`, `0eb084d6acdcd147cddd45832412f2600295154f`, `925418da2cf6e79319e78c7525608b667abda286` (dazwischen weitere kleine Korrektur-Commits für UI-/Schedule-Validierung).
- Build: Vercel Preview Deployment `dpl_2vUHr4uHSjUCBEnDJ1BUeNznE9YM`, Commit `925418d`: **READY**. Next.js 16.5.1/Turbopack Compile erfolgreich (692 ms); TypeScript erfolgreich (3,7 s); statische Seitengenerierung gestartet und Deployment READY. Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Skripten von `@parcel/watcher`/`@swc/core` bestehen.
- API-Grundlage: LinkedIn Posts API und Images API; die Posts API erfordert `w_member_social`, die versionierten REST-Requests verwenden `LinkedIn-Version` und `X-Restli-Protocol-Version: 2.0.0`. Bei der Images API wird kein GET auf das Bild ausgeführt (w_member_social allein ist dafür write-only).
- **Noch nicht live verifiziert:** Es wurde kein Testbeitrag auf LinkedIn veröffentlicht. Die echte API-Berechtigung, der konkrete persönliche URN und der Upload-/Post-Ablauf müssen mit dem verbundenen Preview-Konto durch einen ausdrücklich geplanten Testbeitrag geprüft werden. Der Vercel-Build bestätigt Compile/TypeScript, nicht die externe LinkedIn-E2E-Funktion.
- Nächster Schritt: Preview öffnen, einen kleinen LinkedIn-Text-Testbeitrag und danach einen Einzelbild-Testbeitrag planen und veröffentlichen. Bei 403 Scope-/Produktfreigabe prüfen; bei `needs_review` zuerst das LinkedIn-Profil auf einen bereits veröffentlichten Beitrag prüfen, nicht blind erneut auslösen.
- Folge-Chat zuerst: dieses Handover und `re4ct-development-manifest.md` lesen; danach `src/app/api/cron/publish-content/route.ts`, LinkedIn OAuth Callback und die Studio-Schedule-Validierung prüfen.

---

## 2026-12-16 – LinkedIn im Content Studio

- Nutzerhinweis: LinkedIn war nach erfolgreichem OAuth noch nicht als Ziel im Content Generator/Content Studio auswählbar.
- Ursache: `ContentStudio` typisierte `Account.account_type` ausschließlich als `facebook_page | instagram_professional`; Zielauswahl zeigte nur Facebook/Instagram. Der AI Wizard übergab außerdem fest `['instagram','facebook']` als Plattformkontext.
- Änderungen:
  - `src/components/workspace/content-studio.tsx`: `linkedin_member` in Account-Typ aufgenommen; LinkedIn-Logo, LinkedIn-Profil-Label und LinkedIn-Farbfläche in Zielkonto-Auswahl; LinkedIn in der Live-Preview-Auswahl ergänzt.
  - `src/components/workspace/ai-wizard.tsx`: KI-Generierung erhält jetzt Plattformkontext `instagram, facebook, linkedin`.
  - `src/app/[locale]/workspace/studio/actions.ts`: geplante Veröffentlichung mit LinkedIn-Ziel wird serverseitig mit `linkedin_publishing_unavailable` abgewiesen. Grund: Der aktuelle Cron-Publisher unterstützt ausschließlich Facebook Pages und Instagram Professional; LinkedIn ist im Connector/OAuth vorhanden, aber noch nicht im Publishing-Worker. LinkedIn-Ziele können als Entwurf gespeichert werden.
- Keine DB-Migration, keine neuen Dependencies, kein neuer Branch. Änderungen auf `preview/social-connector-ui`.
- Commits:
  - `1910188887e666685c0fbec702c42b14c8ea2fae` – Content Studio LinkedIn-Ziel und Preview
  - `9558839016992e926422fcf209e288fa213f0601` – AI Wizard Plattformkontext
  - `6610bf6b2c2fc0a039f7fc0c310ef36e1e4edbf8` – LinkedIn Scheduling-Schutz
- Vercel Preview Deployment `dpl_BNN9DZRfDY7wpCUB5CxzrHsHAwci`: **READY**. Next.js 16.5.1/Turbopack compile erfolgreich; TypeScript erfolgreich in 5.1 s; statische Seitengenerierung gestartet und Build READY. Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Skripten von `@parcel/watcher`/`@swc/core` bestehen.
- Preview: `https://re4ct-git-preview-social-con-958df4-grospitz-wreck-its-projects.vercel.app`
- Noch offen: LinkedIn-Publishing-Adapter im `src/app/api/cron/publish-content/route.ts` implementieren und testen (LinkedIn Posts API, Token scopes/expiry, Text- und Medienbeiträge, externe Post-ID, Retry-/Fehlerzustände). Bis dahin keine LinkedIn-Termine planen; Entwürfe sind möglich.
- Nächster Schritt: Nutzer prüft LinkedIn im Content Studio: Zielkonto erscheint, ist auswählbar, Live-Preview LinkedIn umschaltbar, Entwurf speichern. Danach Publishing-Adapter als eigener Arbeitsschritt.

---

## 2026-12-16 – Social Connector: kompakte Plattformliste

- Nutzerfeedback zum ersten Dialog-Redesign: Plattform-Cards waren zu dominant, bunte Kantenstreifen wirkten wie generische UI-Elemente, die drei Aktionen waren uneinheitlich. Gewünschte Semantik: Gelb = Verknüpfen, Pink = Entkoppeln, Schwarz = Demnächst; alle Aktionsflächen gleich groß.
- Umsetzung in `src/components/workspace/social-accounts-dialog.tsx` auf dem bestehenden Branch `preview/social-connector-ui`:
  - Vier großen Plattform-Cards durch eine kompakte, durchgehende Liste mit schmalen Zeilen ersetzt.
  - Plattform-Icon und Name links, Beschreibung und Konten-/Aktivstatus darunter, einheitliche Aktion rechts.
  - Einheitliche Aktionsfläche: 132 × 40 px.
  - Gelb + LinkSimple-Icon: Verknüpfen.
  - Pink + LinkBreak-Icon: Entkoppeln.
  - Schwarz + ClockCountdown-Icon: Demnächst.
  - Meta-Entkoppeln trennt die Meta-Konten des Workspace; LinkedIn-Entkoppeln entfernt das verknüpfte LinkedIn-Konto. Beide mit Bestätigungsdialog.
  - Vorhandene Aktivieren/Pausieren/Trennen-Aktionen in der Kontenliste darunter bleiben erhalten.
  - Keine neuen Dependencies und keine Datenbankänderungen.
- Build/Preview:
  - Commit: `0f6c5036b14613d14348567622a0120f2cadb3a9` – `Compact social platforms into uniform action list`.
  - Vercel Preview Deployment `dpl_7NQJ4EudbV2cw491KyneB4vQHjPL`: **READY**. Next.js 16.5.1/Turbopack Compile erfolgreich (994 ms); TypeScript-Prüfung abgeschlossen; Deployment READY.
  - Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Skripten von `@parcel/watcher`/`@swc/core` bleiben bestehen.
- Offen: visueller Browser-/Mobile-Abnahmetest durch den Nutzer. Insbesondere Zeilenabstände, Buttonbreiten auf schmalen Mobilgeräten, Bestätigungsdialoge und tatsächliches Entkoppeln von Meta/LinkedIn prüfen.
- Preview-Branch-Alias: `https://re4ct-git-preview-social-con-958df4-grospitz-wreck-its-projects.vercel.app`.
- Nächster Schritt: Nutzer prüft die kompakte Liste; danach gezielt auf Feedback reagieren. Keine Production-Änderung ohne Freigabe.

---

## 2026-12-16 – Social Connector Redesign und Overview-Status

- Nutzerfreigabe: Social-Connector-Dialog visuell an die re4ct-Identität anpassen und den Plattformstatus auf der Workspace-Overview nach einer neuen Verbindung korrekt aktualisieren.
- Umsetzung auf dem bestehenden Branch `preview/social-connector-ui`; kein neuer Feature-Branch, keine Production-Änderung, keine Datenbankmigration und keine neuen Dependencies.
- `src/components/workspace/social-accounts-dialog.tsx`:
  - Dialog visuell neu gestaltet: dunkler Hero-Header, Signalgelb/Pink, kräftige Plattform-Icons, farbige Verbindungszustände und deutlichere Account-Zeilen.
  - Verbindungsstatus unterscheidet jetzt verbundene und pausierte Konten.
  - Bestehende Aktionen erhalten: Meta-Verbindung workspaceweit trennen (mit Bestätigung), einzelne Konten aktivieren/pausieren oder trennen (mit Bestätigung).
  - Modal-Portal, Escape-/Backdrop-Schließen und Body-Scroll-Sperre bleiben erhalten.
- `src/app/[locale]/workspace/page.tsx`:
  - LinkedIn wird jetzt korrekt über `account_type='linkedin_member'` erkannt. Zuvor war für LinkedIn `accountType: null` hinterlegt, wodurch die Overview-Kachel nach erfolgreichem OAuth grau blieb.
  - Statusmodell unterscheidet verknüpft/aktiv (gelb), verknüpft/pausiert (pink) und nicht verknüpft/nicht verfügbar (grau).
  - Die Overview liest die Social Accounts serverseitig bei jedem dynamischen Seitenaufruf. Der LinkedIn-Callback leitet auf `/workspace` zurück; Pausieren/Trennen revalidiert `/workspace`. Dadurch wird der Status nach Verbindung und Kontenänderungen neu geladen.
- Build/Preview:
  - Code-Commits: `16e9e8c0562d19f581b70331782edec76f5f7384` (Dialog-Redesign), `784ff36b6304733993a39db15d8661079f4b9208` (Overview-Status), `67b8bef131c4dfbb1de72bb1bf37a67c0db64596` (Meta-Entkoppeln im Redesign erhalten).
  - Vercel Preview Deployment `dpl_6comeh7UFeryLtLWz4YyE7R2nPvo` für `67b8bef`: **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich (839 ms), TypeScript erfolgreich (4,3 s), 34/34 statische Seiten generiert; Build abgeschlossen in 12 s.
  - Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Skripten von `@parcel/watcher`/`@swc/core` bestehen weiter.
  - Stabiler Preview-Branch-Alias: `https://re4ct-git-preview-social-con-958df4-grospitz-wreck-its-projects.vercel.app`. Das Deployment ist unter `https://re4ct-kc52fi1ai-grospitz-wreck-its-projects.vercel.app` erreichbar.
- Noch offen: visueller Browser-/Mobile-Abnahmetest durch den Nutzer. Insbesondere Dialog auf Desktop/Mobil, LinkedIn-Kachel nach OAuth, Meta-/LinkedIn-Kontenstatus, Pausieren und Trennen prüfen. Build READY bestätigt Compile/TypeScript, aber keinen manuellen UI-E2E-Test.
- Nächster Schritt: Preview aufrufen und Social Connector sowie Overview visuell abnehmen. Erst nach Freigabe weitere Plattformen oder Production-Merge angehen.

---

## 2026-12-16 – LinkedIn OAuth Preview-Callback korrigiert

- Nutzer-E2E-Test zeigte: Der Verbindungsdialog lädt auf Preview, der Browser wurde nach LinkedIn-Autorisierung jedoch auf `https://re4ct.app/api/social/linkedin/callback` zurückgeleitet. Damit landete der OAuth-Callback auf Production statt auf der Preview-Route.
- Ursache bestätigt: In Vercel existierte `LINKEDIN_REDIRECT_URI` nur gemeinsam für Production und Preview; kein Branch-Override war gesetzt.
- Vercel-Branch-Override erstellt:
  - Variable: `LINKEDIN_REDIRECT_URI`
  - Branch: `preview/social-connector-ui`
  - Wert: `https://re4ct-git-preview-social-con-958df4-grospitz-wreck-its-projects.vercel.app/api/social/linkedin/callback`
  - Production-Wert bleibt unverändert.
- **Noch vom Nutzer in LinkedIn Developer Portal einzutragen:** dieselbe Preview-Callback-URL exakt in die Liste der Authorized redirect URLs aufnehmen. Production-URL `https://re4ct.app/api/social/linkedin/callback` bleibt zusätzlich eingetragen.
- Danach ist ein neuer Preview-Deployment erforderlich, damit die Branch-Environment-Variable in den Serverless Functions aktiv wird. Erst anschließend OAuth erneut auf dem stabilen Preview-Branch-Alias starten.
- Der beim fehlgeschlagenen Test sichtbare OAuth-Code in der Browser-URL ist kurzlebig und nicht als Access Token zu behandeln; keine vollständigen Callback-URLs mit `code=` weitergeben oder veröffentlichen.
- Status: Ursache eingegrenzt und Vercel-Branch-Override angelegt; neuer Build und erneuter OAuth-E2E-Test stehen aus. Keine Änderungen an Production-Code oder Production-Umgebungsvariablen.

---

## 2026-12-16 – LinkedIn OAuth: Datenbankmigration angewendet

- Nutzer hat bestätigt, dass die LinkedIn-App-Produkte und OAuth-Einstellungen eingerichtet sind (inkl. Share on LinkedIn und OpenID Connect).
- Vor dem Datenbankwechsel wurden die Live-Schemafelder von `social_accounts`, `social_account_tokens`, `social_oauth_states` und `workspace_memberships`, die Check-Constraints sowie der Upsert-Unique-Index geprüft. Die Implementierung passt zu den bestehenden Meta-Strukturen.
- Supabase-Projekt `re4ct` (`jdtiwgwnxoslrmzewwwn`) ist **ACTIVE_HEALTHY**. Migration erfolgreich angewendet; Supabase führt sie unter Version `20261216102332`, Name `add_linkedin_social_accounts`.
- Verifiziert: Provider-Constraint erlaubt jetzt `meta` und `linkedin`; Account-Type-Constraint erlaubt `facebook_page`, `instagram_professional` und `linkedin_member`. Bestehende Meta-Werte bleiben erhalten.
- Migrationsdatei im Branch auf den tatsächlich angewendeten Versionsstempel `20261216102332_add_linkedin_social_accounts.sql` angeglichen; die vorherige Datei mit dem abweichenden Zeitstempel wurde entfernt.
- **Noch nicht getestet:** echter LinkedIn-OAuth-Login und Speicherung eines verbundenen Profils. Build READY ist kein OAuth-E2E-Nachweis. Publishing-Endpoint und Unternehmensseiten sind weiterhin nicht enthalten.
- Preview-Branch bleibt `preview/social-connector-ui`; kein Merge nach `main`, keine Production-Veröffentlichung.
- Nächster Schritt: Preview mit eingeloggtem re4ct-Nutzer öffnen, LinkedIn verbinden und Callback/Profilanzeige prüfen. Bei Fehler den `social_error`-Wert und die Vercel Function Logs auswerten.

---

## 2026-12-16 – LinkedIn: persönliches Profil verbinden (Preview)

- LinkedIn Developer Portal: Nutzer bestätigt, dass das Produkt **Share on LinkedIn** aktiviert ist. Vercel-Variablen `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` und `LINKEDIN_REDIRECT_URI` sind für Preview und Production angelegt; geheime Werte wurden nicht ausgelesen. Der tatsächlich hinterlegte Redirect-URI-Wert konnte wegen Secret-Sichtbarkeit nicht verifiziert werden.
- Umsetzung auf `preview/social-connector-ui`, keine Änderungen an `main`/Production:
  - `GET /api/social/linkedin/connect`: Workspace-Mitgliedschaft/Rolle prüfen, einmaligen OAuth-State in `social_oauth_states` speichern, LinkedIn Authorization Code Flow mit `openid profile w_member_social` starten.
  - `GET /api/social/linkedin/callback`: State einmalig konsumieren, angemeldeten Nutzer und Workspace erneut prüfen, Code serverseitig gegen Access Token tauschen, Profil über `https://api.linkedin.com/v2/userinfo` laden, Token mit AES-256-GCM verschlüsselt in `social_account_tokens` speichern.
  - LinkedIn-Mitglied wird als `provider='linkedin'`, `account_type='linkedin_member'` in `social_accounts` gespeichert; Reconnect upsertet über Workspace/Provider/Typ/Provider-ID.
  - Social Connector zeigt LinkedIn als verbindbar; Status, Profilname und Icon werden in der Kontenliste dargestellt. Meta-Verhalten bleibt separat.
  - Migration `20261216120000_add_linkedin_social_accounts.sql` erweitert Provider- und Account-Type-Constraints.
- Build: Vercel Preview Deployment `dpl_7aWyoMxPWa948xGMmQCKagqc4gZQ` (**READY**), Commit `119094a2010a2bd5c33624c4c13055aae9af963b`. Next.js 16.5.1/Turbopack Compile und TypeScript erfolgreich. Der erste Build scheiterte ausschließlich an einer zu engen Status-Union im UI; korrigiert im Folgecommit. Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Skripten bleiben bestehen.
- Preview: `https://re4ct-git-preview-social-con-958df4-grospitz-wreck-its-projects.vercel.app`.
- **Noch nicht erledigt:** Migration ist im Repository, aber noch nicht auf Supabase angewendet. LinkedIn-Redirect-URL in der Developer-App muss exakt `https://re4ct.app/api/social/linkedin/callback` (Production) und für Preview die passende Preview-Callback-URL enthalten; tatsächlichen Wert von `LINKEDIN_REDIRECT_URI` prüfen. Anschließend OAuth mit echtem LinkedIn-Konto testen.
- Einschränkung: Aktuell persönliches Mitgliedsprofil und Share-on-LinkedIn Scope. Unternehmensseiten sind nicht Teil dieses Schritts und benötigen weitere LinkedIn-Produkte/Berechtigungen. Kein Publishing-Endpoint in diesem Schritt.
- Nächste Schritte: Redirect-URI-Wert/App-Auth-Einstellung verifizieren; Migration in passender Datenbankumgebung anwenden; Preview-OAuth mit Nutzerkonto testen; danach ggf. Publishing-Flow für persönliche Profilposts ergänzen.
  
---

## 2026-12-16 – Social Connector: Layering und Verbindungsaktionen (Preview-Folgekorrektur)

- Nutzerfeedback zum ersten Preview: Modal wurde vom sticky Workspace-Header überlagert; verbundene Plattformen zeigten weiterhin „Verbinden“; CTA-Farben entsprachen nicht dem re4ct-Farbschema.
- Korrekturen in `src/components/workspace/social-accounts-dialog.tsx`:
  - Modal wird jetzt per React Portal direkt in `document.body` gerendert und nutzt einen hohen Overlay-z-index. Damit liegt es außerhalb des gestapelten Workspace-Content-Kontexts und über dem sticky Header.
  - Meta-CTA ist zustandsabhängig: bei bestehender Verbindung „Entkoppeln“, bei fehlender Verbindung „Verbinden“.
  - „Verbinden“ nutzt Gelb (`#ffe500`) mit dunkler Schrift; „Entkoppeln“ nutzt Pink (`#f00078`) mit weißer Schrift; nicht verfügbare Plattformen bleiben deaktiviert in neutralem Grau/Schwarz („Demnächst“).
  - Vor dem Trennen erscheint eine Bestätigung, die klar benennt, dass alle Facebook- und Instagram-Konten dieses Workspaces getrennt werden.
- Neue Server Action `disconnectMetaConnection` in `src/app/[locale]/workspace/social-accounts/actions.ts`: prüft angemeldeten Nutzer, Workspace-Mitgliedschaft und Rolle (owner/admin/editor) serverseitig und löscht anschließend alle Meta-Account-Datensätze der beiden unterstützten Account-Typen für genau diesen Workspace. Zugehörige Tokens werden durch den bestehenden FK-CASCADE entfernt. Keine clientseitigen Service-Role-Zugriffe.
- Build/Preview für Code-Commit `294fa1feeef6da627216e416e9d518b966430269`: Vercel Deployment `dpl_Aoc5Xw3MnoTSZuG1hBFTqxfyoLGh` **READY**. Next.js 16.5.1/Turbopack Compile und TypeScript erfolgreich. Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Skripten bleiben bestehen.
- Kein Datenbank-Schemawechsel. Noch kein manueller Browser-/Mobile-E2E-Test aus dieser Umgebung; insbesondere Overlay-Verhalten und Entkoppeln nach Nutzerbestätigung bitte in der Preview prüfen.
- Preview: `https://re4ct-czz00mc6j-grospitz-wreck-its-projects.vercel.app` (Branch-Alias bleibt stabil: `https://re4ct-git-preview-social-con-958df4-grospitz-wreck-its-projects.vercel.app`).
- Code-Commits: `e2390f1a132f20dd73d72e311d0b2cb7c4f140fd` (Portal/CTA), `294fa1feeef6da627216e416e9d518b966430269` (serverseitiges Entkoppeln).
- Nächster Schritt: Preview auf Desktop und Mobile prüfen. Erst nach Freigabe nach `main` übernehmen.

---

## 2026-12-16 – Social Connector: Multi-Plattform-UI (Preview)

- Umsetzung auf Branch `preview/social-connector-ui`; keine Änderungen an `main` und keine Production-Veröffentlichung.
- `src/components/workspace/social-accounts-dialog.tsx` überarbeitet:
  - Meta wird als gemeinsame Verbindung für Facebook und Instagram dargestellt.
  - TikTok, YouTube und LinkedIn sind als eigene Plattform-Karten vorbereitet und eindeutig als „In Vorbereitung“ / „Demnächst“ gekennzeichnet.
  - Verbundene Konten bleiben separat sichtbar und können wie bisher aktiviert, pausiert oder getrennt werden.
  - Dialogtitel, Status-/Kontenzähler, responsive Karten und klarere CTA-Hierarchie überarbeitet.
- Wichtig: Dies ist bewusst ein UI-/Preview-Schritt. Nur Meta hat aktuell einen funktionierenden OAuth-Flow. Die anderen Plattform-Karten lösen noch keine Verbindung aus; es wurden keine LinkedIn-/TikTok-/YouTube-OAuth-Routen, API-Berechtigungen oder Publishing-Funktionen vorgetäuscht.
- Datenbank/Migrationen: keine. Das bestehende Schema erlaubt aktuell ausschließlich `provider='meta'`; vor dem Speichern weiterer Provider muss dieses Schema in einer eigenen Migration erweitert und die jeweiligen OAuth-/Token-Flows umgesetzt werden.
- Build/Preview: Vercel Preview für Commit `7a163a6293198da23f7129f9885ce6bdaad5ec68` ist **READY** (Deployment `dpl_3HJ6npkx1W9mKmX3qXdSC9sSzUjT`). Next.js 16.5.1/Turbopack: Compile erfolgreich (1,3 s), TypeScript erfolgreich (5,4 s), 32/32 statische Seiten generiert; Build abgeschlossen in 16 s. Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Skripten von `@parcel/watcher`/`@swc/core` bleiben bestehen. Keine separate lokale Lint-Ausführung; kein manueller Browser-/Mobile-E2E-Test aus dieser Umgebung.
- Code-Commit: `24d77e9f63a5b11bf4b2b53b783a1f719f29a1fd`.
- Preview-URL: `https://re4ct-p27m1bd3d-grospitz-wreck-its-projects.vercel.app` (Branch-URL: `https://re4ct-git-preview-social-con-958df4-grospitz-wreck-its-projects.vercel.app`). Nach dieser Handover-Ergänzung wird Vercel erneut deployen; die Preview-URL des Branches bleibt der Einstiegspunkt. Nächster Schritt: UI auf Desktop und Mobile prüfen. Erst nach Freigabe den UI-Teil in `main` übernehmen und weitere Provider einzeln technisch anbinden.

---

## 2026-12-16 – Vorbereitung LinkedIn-Anbindung

- Ziel des nächsten Features: LinkedIn als weitere Social-Plattform in re4ct anbinden. Nutzer sollen ihr LinkedIn-Konto verbinden und beim jeweiligen Content-Piece einfach auswählen können, auf welchen verbundenen Plattformen bzw. Zielkonten der Beitrag erscheinen soll.
- Produktkontext: re4ct bleibt content-first. Eine verbundene Identität/ein Account ist nicht automatisch ein Publishing-Ziel. Verbindung und verfügbare LinkedIn-Ziele (persönliches Profil bzw. Unternehmensseite) müssen getrennt modelliert und in der UI verständlich dargestellt werden.
- Bisher festgehaltene Integrationsrichtung:
  - OAuth-Verbindung im Bereich Social Accounts.
  - Nach erfolgreicher Verbindung verfügbare Profile/Seiten laden und auswählbar machen.
  - Serverseitige Token-Speicherung; Tokens niemals im Browser, in Logs oder im Klartext in Dokumentation.
  - Workspace-Zugehörigkeit und Rollen serverseitig prüfen; Berechtigungen und tatsächlich verfügbare LinkedIn-Scopes vor jeder unterstützten Aktion berücksichtigen.
  - Token-Ablauf, Widerruf, Reconnect und fehlende Berechtigungen als eigene Zustände behandeln.
  - Persönliche Profile und Company Pages nur dann als Publishing-Ziele anbieten, wenn LinkedIn die dafür erforderlichen Produkte/API-Berechtigungen für die re4ct-App tatsächlich freigegeben hat.
- Wichtige Einschränkung: LinkedIn-API-Zugriff und Publishing-Rechte hängen von der LinkedIn Developer-App, aktivierten Produkten und genehmigten Berechtigungen ab. Noch nicht als gegeben voraussetzen, dass Profil- und Seitenveröffentlichung gleichermaßen möglich sind. Keine API-Fähigkeit oder Freigabe erfinden.
- Vor Implementierungsbeginn prüfen: bestehende Social-Account-/OAuth-Architektur, Datenbankschema/RLS, vorhandene Meta-Integration und Publishing-Abstraktion; anschließend die aktuellen offiziellen LinkedIn-Produkte, OAuth-Scopes und Freigabeanforderungen gegen den geplanten MVP-Umfang abgleichen.
- Noch keine LinkedIn-Codeänderung, Migration, OAuth-Konfiguration oder Build ausgeführt. Dieses Update ist eine Planungs-/Handover-Vorbereitung, kein fertiges Feature.
- Nächster konkreter Schritt: Repository-Audit der vorhandenen Social-Integrationsmodule und der Meta-Implementierung; daraus minimalen LinkedIn-Umfang, erforderliche Scopes, Callback-/Token-Lifecycle und eventuelle Migrationen festlegen, bevor Code geändert wird.

---
## 2026-12-16 – AI-Wizard: SpeechRecognition durch MediaRecorder + Cloudflare Whisper ersetzt

- Ziel: Wiederholte Diktate auf iOS ohne den fehleranfälligen WebKit-`SpeechRecognition`-Lifecycle ermöglichen, ohne den visuellen Wizard-Ablauf neu zu gestalten.
- UI in `src/components/workspace/ai-wizard.tsx`:
  - Post/Bild-Auswahl, Textfeld, Mikrofon-Button, Aufnahmefarbe/-animation und übriger Wizard-Aufbau bleiben erhalten.
  - Der Mikrofon-Button startet/stoppt jetzt eine `MediaRecorder`-Aufnahme. Die Aufnahme ist auf 120 Sekunden begrenzt.
  - Nach dem Stop wird die Datei an `POST /api/ai/transcribe` gesendet. Währenddessen zeigt die UI „Aufnahme wird transkribiert …“ und danach landet das Ergebnis im beim Aufnahmestart ausgewählten Feld.
  - Post/Bild-Wechsel während einer Aufnahme stoppt diese; das Transkript bleibt an das ursprüngliche Ziel gebunden. Jeder neue Durchlauf kann denselben Bereich erneut ersetzen.
  - Live-Text während des Sprechens entfällt bei dieser Batch-Transkription; die bisherige Aufnahme-Animation und Statusrückmeldung bleiben.
- Neuer Endpunkt `src/app/api/ai/transcribe/route.ts`:
  - Serverseitiger Cloudflare Workers AI-Aufruf mit `@cf/openai/whisper-large-v3-turbo`, Sprache aus UI-Locale (de/en).
  - Authentifizierung, Workspace-Mitgliedschaft und Rollenprüfung (owner/admin/editor), Rate-Limit 10 Anfragen/Minute, Audio-Maximalgröße 8 MB.
  - Audio wird im Request-Speicher verarbeitet und nicht in re4ct gespeichert oder geloggt. Keine Datenbankmigration und keine neue Dependency.
  - Nutzt `CLOUDFLARE_ACCOUNT_ID` und `CLOUDFLARE_AI_TOKEN`; die Cloudflare-Konfiguration muss in der Vercel-Umgebung vorhanden sein.
- `src/lib/ai/README.md` um den Speech-to-Text-Ablauf, Datenfluss und Modellhinweise ergänzt.
- Build-Verlauf:
  - Erste Zwischenbuilds scheiterten wegen eines fehlerhaften TypeScript-Typ-Austauschs (doppelte `type ProcessingStage=`) sowie einer dabei noch vorhandenen alten Permission-Abfrage/Status-Markup-Stelle.
  - Korrekturen in Commit `2ad966a4694ce0a289920397495de2981a2e8fc0`.
  - Finales Vercel Production Deployment `dpl_4mRXeQMB5bhviesyQgn1zQmGJ9ni` ist **READY**; Next.js 16.5.1/Turbopack meldet Compile erfolgreich (2,6 s) und TypeScript erfolgreich (11,1 s). Aliases enthalten `https://re4ct.app`.
  - Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts bleiben bestehen.
- Relevante Code-/Dokumentations-Commits auf `main`: `743585cc85e63790688c34c0c6e843688031e2fb` (Wizard-Umstellung), `255fd381a141080260a4e9d11d1fb1f3d63b1d9b` (Transkriptions-Endpunkt), `17812f6d19d04fe818c5ad2d6f38c3e6177cf50f` (AI-README), `9764e7db7f53603dc350670c4b7f422a6d199d63` (Cleanup/Markup), `2ad966a4694ce0a289920397495de2981a2e8fc0` (finale Typkorrektur).
- **Funktional auf dem iPhone bestätigt:** Der Nutzer hat den vollständigen Ablauf getestet und bestätigt, dass Aufnahme, Transkription, Post-/Bild-Zuordnung und wiederholte Aufnahmen funktionieren. Die frühere offene iPhone-Abnahme ist damit erledigt.

---

## 2026-12-15 – KI-Wizard: Regression durch frische Instanz pro Aufnahme zurückgenommen

- Gerätetest nach Commit `6c06a72`: Die Änderung hat das Verhalten verschlechtert. Jetzt funktioniert nur noch eine Aufnahme insgesamt; auch nach Schließen und erneutem Öffnen des Wizards ist keine weitere Aufnahme möglich.
- Sofortmaßnahme: Den Ansatz „neue Recognition-Instanz pro Aufnahme“ zurückgenommen und den vorherigen Lifecycle-Stand aus Commit `944df5c3729778526eb2ff40cee871c5ac376c8e` wiederhergestellt.
- Rollback-Commit: `2e1ef093670f19f8d633639ef429331cee16c6fa`.
- Dies ist ausdrücklich ein Rollback auf den vorherigen Stand, keine bestätigte Fehlerbehebung. Die iOS-Spracherkennung bleibt ungelöst.
- Nächste Diagnose: Vor weiteren Änderungen vollständige aktuelle Ereigniszeile nach (a) erster Aufnahme/Stop, (b) zweitem Startversuch innerhalb desselben Wizards und (c) erneutem Versuch nach Wizard-Schließen/Öffnen sichern. Zusätzlich prüfen, ob der Mikrofonbutton beim zweiten Versuch listening/disabled bleibt und ob ein sichtbarer Fehlercode erscheint.
- Keine weitere Lifecycle-Änderung ohne Auswertung dieser Diagnose. Build/Deployment nach diesem Rollback wird separat dokumentiert; echter iPhone-Test bleibt erforderlich.

---

## 2026-12-15 – KI-Wizard: frische SpeechRecognition-Instanz pro Aufnahme

- Nutzer-Test des vorherigen Lifecycle-Fixes: Nur die erste Aufnahme funktioniert. Auch ein erneuter Versuch im selben Feld scheitert. Der erkannte Text bleibt nach dem manuellen Stoppen korrekt im Feld stehen.
- Schlussfolgerung: Der bisherige Ansatz, dieselbe `SpeechRecognition`-Instanz wiederzuverwenden, ist auf dem getesteten iPhone/WebKit offenbar nicht zuverlässig. Das ist eine begründete Arbeitshypothese, kein browserübergreifend bewiesener Fehler.
- Änderung in `src/components/workspace/ai-wizard.tsx`:
  - Jede Aufnahme erhält eine neue `SpeechRecognition`-Instanz.
  - Die bisherige Instanz bleibt bis zu ihrem tatsächlichen `onend` reserviert.
  - Ein angeforderter Folgestart während `starting/active/stopping` wird vorgemerkt und erst nach `onend` mit einer frischen Instanz ausgeführt.
  - Transkript-Routing, Live-Text, Post/Bild-Auswahl und Fehlerdiagnose bleiben erhalten.
  - Kein Timer-Fallback und kein vorzeitiges `abort()` beim normalen Stoppen.
- Code-Commit auf `main`: `6c06a72c260a6d00d1abdcad8f24b13e478bd337`.
- Build/Deployment: wird nach diesem Handover-Commit geprüft; noch kein iPhone-Funktionstest für diese Änderung.
- Abnahmetest: im selben Wizard Post aufnehmen/stoppen/erneut aufnehmen; anschließend Bild aufnehmen/stoppen; zurück zu Post und erneut aufnehmen. Prüfen, dass nur das aktive Feld ersetzt wird und die vollständige Diagnosezeile sichern.
- Wichtig: Ein erfolgreicher Build belegt keine funktionierende iOS-Spracherkennung. Falls der zweite Start weiterhin scheitert, Diagnosezeile und sichtbaren Fehlercode sichern; nicht erneut blind am Lifecycle umbauen.

---

## 2026-12-15 – KI-Wizard: SpeechRecognition-Lifecycle ohne Abort-Race

- Nutzerbeobachtung: Nach der ersten erfolgreichen Aufnahme scheitert die nächste innerhalb derselben Wizard-Öffnung. Beim Schließen und erneuten Öffnen des Wizards funktioniert die Aufnahme wieder.
- Diagnose aus den iPhone-Ereignissen: Erfolgreich folgt auf `start/audio` ein `speech`-Ereignis. Im Fehlerfall folgt auf `start/audio` unmittelbar `stop/E:aborted/end`; Spracheingabe beginnt nicht.
- Konkrete Race-Condition im bisherigen Ablauf: Der Post/Bild-Wechsel rief `abort()` auf und entfernte die Instanz sofort. iOS/WebKit gibt die native Recognition-Ressource aber asynchron frei. Ein direkt folgender Start konnte dadurch mit dem noch laufenden Abbruch kollidieren.
- Änderung in `src/components/workspace/ai-wizard.tsx`:
  - Post/Bild-Wechsel beendet eine aktive Aufnahme mit `stop()`; die Recognition-Instanz bleibt bis `onend` reserviert.
  - Ein Lifecycle-Status (`idle/starting/active/stopping`) verhindert parallele Starts.
  - Ein während des Auslaufens angeforderter Start wird vorgemerkt und erst nach `onend` gestartet. Der bisherige 1,5-Sekunden-Fallback, der die alte Instanz vorzeitig abbrach, entfällt.
  - Ein harter `abort()`-Reset ist auf Schließen/Unmounten des Wizards beschränkt; Handler werden entfernt und die Instanz verworfen. Beim erneuten Öffnen wird eine neue Instanz angelegt.
  - Das Transkript bleibt an das beim Start ausgewählte Feld gebunden; temporäre Ereignisdiagnose bleibt erhalten.
- Keine Datenbankänderung, keine neue Dependency, keine Änderung am übrigen Prompt-/Generierungsverhalten.
- Code-Commit: `944df5c3729778526eb2ff40cee871c5ac376c8e`.
- Build/Deployment: Vercel Production für den Handover-Commit `1546ef1a928fb7d1b9ed8623fc5d38ead875956b` ist **READY** (`dpl_Gake5LzyuyS7BFAPajXZb9JVGQAk`, https://re4ct-entvs0at7-grospitz-wreck-its-projects.vercel.app; Production-Aliases `https://re4ct.app` und `https://re4ct.vercel.app`). Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (5,1s), 31/31 statische Seiten generiert, Build Completed in 16s. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts blieben nicht blockierend.
- Prüfstatus: Vercel-Build/TypeScript erfolgreich. Separater lokaler ESLint-Lauf und echter iPhone-Mikrofontest wurden nicht ausgeführt. READY bestätigt keine native iOS-Spracherkennung.
- Nächster Schritt: Auf dem iPhone innerhalb einer Wizard-Öffnung mehrfach Post aufnehmen/stoppen, zu Bild wechseln und aufnehmen/stoppen, zurück zu Post wechseln und erneut aufnehmen. Bei Fehler die vollständige Ereigniszeile sichern.

---

## Workspace-Einladung: zweite Auth-Sperre behoben (15.12.2026)

- Korrektur zur vorherigen Notiz: Der erste Fix in `src/proxy.ts` nahm `/workspace/invite/[token]` zwar vom Proxy-Login-Redirect aus, aber die Seite lag weiterhin unter `src/app/[locale]/workspace/layout.tsx`. Dieses Layout prüft unabhängig davon jede Anfrage und führt Gäste pauschal zu `/login`. Deshalb blieb der Fehler trotz READY-Deploy bestehen.
- Fix auf `main` in zwei zusammenhängenden Commits: `759e8c02502d48baeb7f19a7a081ae38732fcb5a` (öffentliche Invite-Seite rendert das Onboarding direkt) und `97094497d5ab3fe1c70d8ec748e43bdb1372fc84` (Proxy rewritet tokenisierte `/workspace/invite/[token]` intern auf die öffentliche Locale-Route `/[locale]/invite/[token]`). Die URL im Browser bleibt unverändert. Damit wird das geschützte Workspace-Layout für den Einladungsaufruf tatsächlich umgangen.
- Die öffentliche Seite führt dieselbe Tokenprüfung aus (Hash, Ablauf, Widerruf, Annahme) und rendert `InvitationOnboarding`; normale Workspace-Routen bleiben weiterhin geschützt.
- Production Deployment für Commit `9709449`: `dpl_HhSrnPP8PQ3ECHJJoocGZKvEcPN4`, **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich (1.984ms), TypeScript erfolgreich (5,3s), 31/31 statische Seiten generiert; Deployment READY. Nicht blockierende npm-Warnungen zu `cache-dir` und Install-Scripts.
- Routes im Build enthalten sowohl `/[locale]/invite/[token]` als öffentliche Seite als auch `/[locale]/workspace/invite/[token]`; letzterer Pfad wird durch den Proxy vor dem Layout intern auf die öffentliche Route umgeschrieben.
- **Noch offen: echter Browser-E2E-Test mit einer gültigen Einladung.** Ein Abruf über das verfügbare Web-Prüfwerkzeug war nicht möglich; keine Behauptung, dass Passwortanlage und Annahme bereits praktisch getestet wurden. Als Nächstes mit einem echten, noch gültigen Einladungslink unangemeldet testen: DE und EN, neue Account-Erstellung, danach Membership/Workspace-Ziel; außerdem bestehenden Account testen. Bei erneutem Login-Redirect die tatsächlich aufgerufene vollständige URL (ohne Token hier öffentlich zu posten) und den Redirect-Zielpfad prüfen.
- Letzter Code-Commit: `97094497d5ab3fe1c70d8ec748e43bdb1372fc84`. Letzter Build: Production READY.

---

## Public Invite Onboarding – nach main gemergt und Production READY (15.12.2026)

- PR #7 per Squash-Merge integriert: https://github.com/grospitz-wreck-it/re4ct/pull/7
- Merge-Commit auf `main`: `410400e1f32ad5ddf84e8ea2ade825738b4c7568` (`fix(auth): allow public workspace invitation onboarding`).
- Änderung in `src/proxy.ts`: Die tokenisierte Einladung `/workspace/invite/[token]` bzw. `/en/workspace/invite/[token]` ist ohne bestehende Session erreichbar. Andere Workspace-Routen bleiben sessiongeschützt.
- Preview mit Code und Handover-Update: `dpl_nmRovMi5LQYwQFobgnN5E8K3fqLd`, **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich (638ms), TypeScript erfolgreich (3,2s), 31/31 statische Seiten generiert. Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts.
- Production für Merge-Commit: `dpl_5NrspWP53jp422DxZFpxTbgNseV6`, **READY**; Aliases `https://re4ct.app` und `https://re4ct.vercel.app`. Next.js 16.5.1/Turbopack: Compile erfolgreich (834ms), TypeScript erfolgreich (3,2s); 31 statische Seiten werden generiert. Deployment-Status READY.
- Ein früherer Zwischencommit schlug wegen doppelt escapeter Regex-Slashes fehl; Korrekturcommit ersetzte die Regex durch URL-Segmentprüfung. Der finale Preview- und Production-Build sind erfolgreich.
- **Funktionale Einladungstest-Abnahme bleibt offen.** Noch nicht mit einem echten Browser geprüft: DE/EN-Direktaufruf ohne Session, vorausgefüllte und unveränderliche Einladungs-E-Mail, Account-Erstellung mit Passwort, Anmeldung eines bestehenden Accounts und Annahme der Einladung. Build-READY ist kein E2E-Nachweis.

---

## Öffentlicher Zugriff auf Workspace-Einladungs-Onboarding (15.12.2026)

- Ursache: Der allgemeine Session-Schutz in `src/proxy.ts` fing auch die öffentliche Route `/workspace/invite/[token]` ab und leitete eingeladene Personen ohne Konto/Session zum Login. Dadurch wurde das vorgesehene Onboarding zum Anlegen eines Accounts nicht erreicht.
- Fix: Die Proxy-Routenprüfung erkennt jetzt locale-unabhängig anhand der URL-Segmente `/workspace/invite/[token]` sowie `/en/workspace/invite/[token]` als öffentliche Einladungspfade. Diese Routen werden vom Session-Redirect ausgenommen; alle übrigen Workspace-Routen bleiben geschützt.
- Der erste Patch-Commit `7d0e6f87f101b7921bee55c60fef4b28160209f9` schlug im Preview-Build wegen doppelt escapeter Regex-Slashes in `src/proxy.ts` fehl (Parserfehler „Expression expected“). Korrekturcommit `cef1ca4f68585c75aa3bef5e894f84cf03c313aa` ersetzt die Regex durch robuste Segmentprüfung.
- Vercel Preview Deployment `dpl_HMpBE8VXi5wuyqP2B34xAjnahyRh` für `cef1ca4` ist **READY**: https://re4ct-24sjero8j-grospitz-wreck-its-projects.vercel.app. Deployment-Status READY bestätigt; Build-Detail-Logs wurden in diesem Schritt nicht erneut ausgelesen.
- PR #7: https://github.com/grospitz-wreck-it/re4ct/pull/7, Branch `fix/public-invite-route`.
- Funktionale Browser-/E2E-Abnahme ist weiterhin offen. Nach Deployment prüfen: unangemeldeter Direktaufruf DE und EN erreicht jeweils das Einladungs-Onboarding mit fest vorgegebener E-Mail; neuer Account kann Passwort setzen und Einladung annehmen; bestehender Account kann sich anmelden und Einladung annehmen; sonstige Workspace-Routen bleiben geschützt.
- Der Nutzer hat ausdrücklich die Integration nach `main` angefordert. Build-READY ist bestätigt; die funktionale Einladungstest-Abnahme ist nicht erfolgt und darf nicht als bestanden dokumentiert werden.

---

## Einladungslinks: Production auf re4ct.app kanonisiert (15.12.2026)

- Ursache: Der vom Nutzer vorgelegte Einladungslink zeigte auf Deployment `dpl_Ftrjte8oETmjmYt9XqsFq2S6ULzU`, Branch `feat/workspace-team`, Commit `7c46bdc7864dc07b809a3711708aa22165827f8c`. Das ist eine alte Preview-Deployment-URL, keine Production-Domain.
- Fix auf `main`: In `src/app/[locale]/workspace/team/actions.ts` wird bei `VERCEL_ENV === 'production'` als Origin ausschließlich `NEXT_PUBLIC_SITE_URL` oder als sicherer Fallback `https://re4ct.app` verwendet. Ein deployment-spezifischer `x-forwarded-host` kann Production-Einladungslinks nicht mehr überschreiben.
- Preview-Verhalten bleibt absichtlich unverändert: Preview-Einladungen verwenden weiterhin den jeweiligen Preview-Host, damit Testdaten/-links in Preview bleiben.
- Code-Commit: `52f04d2b5035027607dc0d51493d139d65814e90` (`fix(invites): use canonical domain for production invitation links`).
- Production Deployment `dpl_ErMskP5kTGLdu6oAoEdouVJX3R5z` ist **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich (829ms), TypeScript erfolgreich (4,3s), 31/31 statische Seiten generiert, Build Completed in 15s. Production-Aliases enthalten `https://re4ct.app` und `https://re4ct.vercel.app`. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts blieben nicht blockierend.
- Wichtig: Bereits versendete E-Mails/Links ändern sich nicht rückwirkend. Der konkrete alte Preview-Link bleibt eine URL auf das alte Deployment. Für den Live-Test muss die Einladung in Production unter `https://re4ct.app/workspace/team` neu erzeugt und der neue Link versendet/kopiert werden. Bestehende Einladung ggf. vorher widerrufen, wenn der alte Link nicht mehr verwendet werden soll.
- Funktionaler Versand-/Annahme-E2E-Test wurde noch nicht durchgeführt.

---

## Auth-Redirect-Fix – nach main gemergt (15.12.2026)

- Korrektur zur unmittelbar darunter stehenden Preview-Notiz: PR #6 wurde auf ausdrückliche Nutzeranweisung als Squash-Merge nach `main` integriert. PR: https://github.com/grospitz-wreck-it/re4ct/pull/6
- Merge-Commit: `a0839c3bba1c8f81a5e08836c2ec3831bb49431f` (`Fix auth redirects and Supabase session`). Änderungen: geschützte Workspace-Routen mit locale-erhaltendem Login-Redirect, vollständiger interner `next`-Pfad, Übernahme der Supabase-Session-Cookies sowie sichere Zielvalidierung im Login/Signup und Auth-Callback.
- Begründung: Die eingeladene Person soll den realen Einladungsablauf in der produktiven Anwendung testen können; Preview allein reicht für diesen Testkontext nicht aus.
- Production-Deployment für genau diesen Merge-Commit: `dpl_7JU14gujKjPsGk86imiGEjtdpKGF`, URL https://re4ct-ju03i88or-grospitz-wreck-its-projects.vercel.app. Status beim Handover-Update: **INITIALIZING**. READY/ERROR und Aliases nachfolgend separat prüfen.
- Der Code-Preview-Build war READY; ein echter Browser-E2E-Test wurde noch nicht durchgeführt. Der Merge bestätigt daher die Integration und den Build-Stand, nicht die funktionale Abnahme. Einladungstests mit der eingeladenen Person bleiben offen.
- Der Legacy-Einladungslink `/[locale]/invite/[token]` bleibt unverändert und leitet zur kanonischen Route `/[locale]/workspace/invite/[token]` um; Token, Locale und bestehende Ablauf-/Widerrufsprüfungen bleiben erhalten.

---

## Auth-Redirect-Fix – Preview Build READY (15.12.2026)

- PR #6: https://github.com/grospitz-wreck-it/re4ct/pull/6 – Branch `fix/auth-redirect-preview`, noch nicht gemergt.
- Preview Deployment `dpl_DtzokjGzQTfXQCLZJKDRxVaLso4X` ist **READY**: https://re4ct-etfhuhkpy-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack: Compile erfolgreich (776ms), TypeScript erfolgreich (4,0s), Page Data Collection gestartet; Deployment anschließend READY. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts blieben nicht-blockierend.
- `src/proxy.ts`: Supabase-Session wird vor Zugriff auf Workspace-Routen validiert. Ohne Session erfolgt Redirect auf locale-passendes Login (`/login` oder `/en/login`) mit vollständigem Zielpfad und Query als `next`. Session-Cookies aus dem Refresh werden beim Redirect übernommen.
- Login/Registrierung erhalten die aktive Locale explizit. Nach erfolgreichem Password-Login bzw. Signup mit sofortiger Session erfolgt eine vollständige Browsernavigation, damit die frisch gesetzten Supabase-Cookies beim nächsten Request sicher ankommen. Rücksprungziele sind auf interne Workspace-Pfade begrenzt; E-Mail-Callback validiert das Ziel ebenfalls.
- Geänderte Dateien: `src/proxy.ts`, `src/components/auth/auth-form.tsx`, `src/app/[locale]/login/page.tsx`, `src/app/[locale]/register/page.tsx`, `src/app/auth/callback/route.ts`.
- Der Legacy-Einladungslink bleibt unverändert: `/[locale]/invite/[token]` leitet locale-erhaltend zur kanonischen Route `/[locale]/workspace/invite/[token]` um. Token-/Ablauf-/Widerrufsprüfung der Einladung bleibt bestehen.
- **Nicht als funktional abgenommen:** Der Preview-Build ist grün, aber ein echter Browser-E2E-Test mit Testaccount wurde nicht ausgeführt (keine Zugangsdaten/Testadresse bereitgestellt; Preview-URL konnte mit dem verfügbaren Browserzugriff nicht geöffnet werden). Vor Merge testen: unangemeldeter Direktaufruf `/workspace/studio` → Login → Rückkehr exakt zu `/workspace/studio`; gleicher Ablauf mit `/en/workspace/studio`; Session-Reload; Signup-Mail-Callback. Keine Testmail ausgelöst.
- Merge nach `main` erst nach erfolgreicher praktischer Auth-Abnahme und ausdrücklicher Freigabe.

---

## Merge: Workspace-Team und Einladungs-Onboarding (15.12.2026)

- Branch `feat/workspace-team` mit 25 Commits und 15 geänderten Dateien per PR #5 als Squash-Merge nach `main` integriert. Merge-Commit: `d1e95a80b71a93a52717b60c89484fe59f5e8831`. PR: https://github.com/grospitz-wreck-it/re4ct/pull/5
- Enthalten: Workspace-Teamverwaltung, Rollenregeln, tokenbasierte Einladungen, separates Invite-Onboarding, Resend-Templates, locale-erhaltende Einladungslinks und Supabase-Migration `20261215110000_workspace_invitations.sql`.
- Laut vorheriger Verifikation ist die Workspace-Invitations-Migration bereits auf dem Supabase-Production-Projekt angewendet und registriert. Keine erneute Anwendung ohne Prüfung der Migrationshistorie.
- Preview für den Branch: `dpl_5YmeAtteqhHZuFudEWwpfs9FrGsZ` **READY** (Next.js Compile und TypeScript erfolgreich, 31/31 statische Seiten). Preview-URL: https://re4ct-3esz9cptq-grospitz-wreck-its-projects.vercel.app
- Production-Deployment für Merge-Commit `d1e95a80b71a93a52717b60c89484fe59f5e8831`: `dpl_7Nmizgt4fChPeUpwZUs15EYwDMH6`; Status beim Handover-Update: **BUILDING**. Finalen READY-/ERROR-Status separat prüfen.
- **Login/Auth ist NICHT als korrekt oder fertig bestätigt.** Codeprüfung: `src/proxy.ts` aktualisiert die Supabase-Session-Cookies und ruft `getUser()` auf, leitet dort aber nicht selbst geschützte URLs um. `src/app/[locale]/workspace/layout.tsx` prüft den User serverseitig und leitet ohne Session zu `/login` um. Die Login-Seite liest `next`, der Auth-Form-Handler navigiert nach erfolgreicher Anmeldung dorthin. Das ist noch kein vollständiger Nachweis für alle geschützten Routen, Locale-Redirects und Session-Fälle.
- Funktionaler E2E-Test bleibt offen: regulärer Login mit bestehendem Account, Logout/Session-Neuladen, direkter Aufruf einer geschützten URL ohne Session, Rückkehr zur ursprünglich angeforderten URL, Signup/Callback sowie Einladung für neuen und bestehenden Account inkl. Membership-Ziel. Keine Testmail oder Testregistrierung ohne ausdrücklich freigegebene Testadresse.
- Nächster Schritt: Production-Deployment auf READY prüfen; danach Login/Auth gezielt auf Preview reproduzieren und beheben. Nicht behaupten, dass der Merge den Login repariert hat.

---

## Workspace-Einladungen: eigenständiges Onboarding – Preview READY (15.12.2026)

- Nutzerfreigabe zur Umsetzung: reguläre Registrierung bleibt separat und unverändert unter `/register`; ausschließlich Einladungslinks führen in den neuen Onboarding-Ablauf.
- Neue kanonische Route `/[locale]/workspace/invite/[token]`: validiert den Token serverseitig gegen `workspace_invitations`, prüft Widerruf, Annahme und Ablaufzeit und zeigt Workspace, Rolle sowie die unveränderliche Einladungs-E-Mail.
- Neue Nutzer können Name, Passwort und Passwortbestätigung eingeben. Die E-Mail wird über den gültigen Einladungslink verifiziert; der Server legt den Auth-Account mit `email_confirm: true` über den ausschließlich serverseitigen Admin-Client an. Danach erfolgt die Anmeldung mit E-Mail/Passwort und die Annahme über die bestehende `accept_workspace_invitation`-RPC. Die Membership wird damit direkt dem eingeladenen Workspace zugeordnet.
- Bestehende Accounts können im selben Screen auf Anmeldung wechseln; die E-Mail bleibt fest. Bereits eingeloggte Nutzer sehen die Annahme direkt, sofern ihre E-Mail passt; bei abweichender Session kann der Account gewechselt werden.
- Die alte Route `/[locale]/invite/[token]` ist jetzt ein Locale-erhaltender Redirect auf die kanonische Route. Keine Änderung an `/register`, `/login` oder dem regulären Signup-Flow.
- Supabase-Prüfung: Für `auth.users` wurden keine nicht-internen Trigger gefunden. Damit wird durch den Invite-CreateUser-Pfad kein automatisch getriggerter persönlicher Workspace erzeugt. Die Annahme-RPC fügt ausschließlich die Membership zum Workspace der Einladung hinzu.
- Keine Datenbankmigration, keine Änderung an Supabase-RLS/RPC, keine neuen Environment-Variablen oder Dependencies. Der Supabase-Secret-Key bleibt ausschließlich serverseitig. Keine Testmail ausgelöst.
- Geänderte Dateien: `src/app/[locale]/workspace/team/actions.ts`, `src/app/[locale]/workspace/invite/[token]/page.tsx`, `src/app/[locale]/invite/[token]/page.tsx`, neu `src/components/auth/invitation-onboarding.tsx`.
- Commits: `e2323681a67fcc883c9c0f38cad5614877872f34` (Invite-Onboarding), `aee17cd7bdd32dc6ed8813ee5e09cd66425ba552` (lokalisierte Fehlermeldungen).
- Preview Deployment `dpl_5YmeAtteqhHZuFudEWwpfs9FrGsZ` ist **READY**: https://re4ct-3esz9cptq-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (5,9s), 31/31 statische Seiten generiert, Build Completed in 17s. Nicht blockierende npm-Warnungen zu `cache-dir` und Install-Scripts.
- Noch offen: funktionaler End-to-End-Test mit einer ausdrücklich freigegebenen Testadresse (neue Einladung, Registrierung, Session, Membership, Workspace-Ziel) sowie Login mit einem bestehenden Account. Kein Testkonto angelegt, keine E-Mail versendet, kein Merge nach `main`, kein Production-Deployment.
- Nächster Schritt: Preview mit einer kontrollierten Testeinladung abnehmen; danach ggf. gezielt Fehler beheben. Der reguläre Signup muss separat kurz gegengeprüft werden, damit die Trennung erhalten bleibt.

---

## Workspace-Team: Server-Action-Bindung repariert – Preview READY (15.12.2026)

- Nutzer hat die Reparatur nach dem TypeScript-Fehler ausdrücklich freigegeben.
- Ursache: `acceptInvitation(token, locale)` war als Server-Action direkt an `<form action>` gebunden. Next.js hängt `FormData` als letztes Argument an; die vorherige Signatur und Bindung passten nicht zum Form-Action-Vertrag.
- Fix in `src/app/[locale]/workspace/team/actions.ts`: Signatur ist jetzt `acceptInvitation(token, locale, _formData: FormData)`. Beide Einladungsseiten binden Token und Locale explizit mit `acceptInvitation.bind(null, token, locale)`. Login-Weiterleitung behält die Locale und führt zur kanonischen Workspace-Einladungsroute.
- Fix-Commit: `badc33c61dbbc37c86b5b5f9a1a0ce24d8439f29` (`fix(workspace): bind invitation action locale correctly`).
- Preview Deployment `dpl_arg1FzfkDiHwt8WGZNrxPWxmZzvS` ist **READY**: https://re4ct-ceygjq15d-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack: Kompilierung erfolgreich (770ms), TypeScript erfolgreich, Deployment READY. npm-Warnungen zu `cache-dir` und Install-Scripts bleiben nicht blockierend.
- Der vorherige Commit `9ce792f1cf0bd36cfac76284d45c982f0ef36951` schlug ausschließlich beim TypeScript-Check wegen der fehlerhaften Form-Action-Bindung fehl; dieser Fehler ist mit dem obigen Commit behoben.
- Kein Testmailversand, kein Merge nach `main`, kein Production-Deployment. Visuelle und funktionale Abnahme der Einladung bleibt offen.

---

## Workspace-Team: Resend-Templates, Einladungsname und Rollenrechte (15.12.2026)

- In Arbeit auf `feat/workspace-team` auf Basis `d0c3286ec4640a605af5e1e302ae7e93fd7aadc1`.
- Supabase Production-Migration `20261215170000_workspace_invitee_name` angewendet und Spalte `workspace_invitations.invitee_name` als nullable text verifiziert.
- Beide Resend-Templates veröffentlicht: DE `4d9efaca-0803-4b25-9612-449d54579e55`, EN `02052911-8379-400f-b4cc-a740b2bc2a87`. Versand wird von Inline-HTML auf Template-ID plus `ROLE`/`INVITE_URL` umgestellt. Kein Testversand ausgelöst.
- Optionaler Einladungsname und Anzeige in offenen Einladungen. Nur Owner darf Admin-Einladungen vergeben bzw. Admin-Rollen vergeben/ändern; Admin verwaltet Editoren. Locale-erhaltende Einladungsroute bleibt `/workspace/invite/[token]` (DE) bzw. `/en/workspace/invite/[token]` (EN).
- Build/Commit/Preview-Verifikation folgen. Kein Merge nach `main`, kein Production-Deployment.

---

## Workspace-Einladungen – Preview-Build erfolgreich (15.12.2026)

- Fehlerursache im vorherigen Build war die alte, doppelte Route `/[locale]/invite/[token]`, die die geänderte Server Action mit unvollständiger Argumentbindung aufrief.
- Fix: Legacy-Route leitet nun zur kanonischen Route `/[locale]/workspace/invite/[token]` um; Locale bleibt erhalten. Der E-Mail-Link führt bereits auf die kanonische Route.
- Commit `9e61040075cfd43b06bf72c4ebadd5332606d4b0` auf `feat/workspace-team`.
- Vercel Preview `dpl_EtCbX7BPuoKARLvnUbNQTHKFEbH7` ist **READY**: https://re4ct-mas9gja6r-grospitz-wreck-its-projects.vercel.app
- Next.js 16.5.1: Kompilierung erfolgreich, TypeScript erfolgreich (3,9s), statische Seitengenerierung 31/31, Build Completed in 13s. Nur bestehende npm-Warnungen zu `cache-dir` und install-scripts; keine Buildfehler.
- Noch keine visuelle oder funktionale Einladungstest-Abnahme, keine E-Mail ausgelöst. Kein Merge nach `main`, kein Production-Deployment.

## Workspace-Einladungen – Legacy-Routen-Fix (15.12.2026)

- Preview-Build für Commit `3fc0f5483b1cf37c4d475eaf14441ccaecdfc2b9` schlug in TypeScript fehl: Die ältere Route `/[locale]/invite/[token]` bindet `acceptInvitation` noch mit nur dem Token, während die Action inzwischen zusätzlich die Locale erwartet.
- Ursache eingegrenzt: Es gibt zwei Einladungsrouten. Die E-Mail verweist auf die kanonische Route `/[locale]/workspace/invite/[token]`; die alte Route bleibt als Kompatibilitäts-Redirect bestehen und leitet nun locale-erhaltend auf die kanonische Route weiter.
- Der vorherige Build ist fehlgeschlagen; gemäß Projektregel wurden bis zur ausdrücklichen Nutzerfreigabe keine weiteren Änderungen vorgenommen. Nutzer hat die Reparatur ausdrücklich freigegeben.
- Nächster Build wird separat überwacht. Bei erneutem Fehler sofort stoppen und diesen Status dokumentieren.

## Workspace-Einladungen – Datenbankmigration und Routen-/Rollenfix (15.12.2026)

- Supabase Production-Projekt `jdtiwgwnxoslrmzewwwn`: Migration `20261215144119_workspace_invitations` erfolgreich angewendet. Tabelle `workspace_invitations`, RLS-SELECT für Owner/Admin, Service-Role-Schreibzugriff und einmalige `accept_workspace_invitation(text)`-RPC angelegt.
- Verifikation direkt in Postgres: Tabelle vorhanden; authenticated hat SELECT, aber kein INSERT auf Invitations; service_role darf einfügen. authenticated hat keine INSERT-/UPDATE-/DELETE-Rechte mehr auf `workspace_memberships`; service_role behält INSERT. RPC EXECUTE: authenticated=true, anon=false. Migration ist in der Supabase-Historie registriert.
- Membership-Unique-Constraint `(workspace_id,user_id)` wurde vor Anwendung bestätigt; damit ist das `ON CONFLICT` der Annahme-RPC gültig.
- Code-Fixes im Branch `feat/workspace-team`: Einladungs-URL zeigt jetzt auf die tatsächlich vorhandene Route `/[locale]/workspace/invite/[token]` (DE ohne Prefix, EN mit `/en`). Login- und Erfolgs-/Fehler-Redirects behalten Locale und Route bei. Einladungsseite ist DE/EN.
- Rollenregeln serverseitig verschärft: Admin kann keine Admin-Einladung verschicken und keine Admin-Rolle vergeben. Owner kann weiterhin Admins einladen/zuweisen. Admins können weiterhin Editoren verwalten; Owner bleibt geschützt.
- Code-Commit/Preview-Build folgen; bis dahin kein echter Mailversand, kein Merge nach `main`, kein Production-Deployment.
- Nächster Schritt: Preview-Buildstatus prüfen, danach einen kontrollierten Einladungs-/Annahme-Test mit ausdrücklich freigegebener Testadresse durchführen.

## Resend: automatischer Versand von Workspace-Einladungen (15.12.2026)

- Resend-Domain und API-Key wurden vom Nutzer als verifiziert bzw. in Vercel hinterlegt bestätigt. Secret-Wert wurde nicht ausgelesen oder protokolliert.
- createInvitation speichert die Einladung zuerst in Supabase (Token bleibt ausschließlich gehasht in der DB), erzeugt anschließend den Link und sendet über die Resend-HTTP-API eine transaktionale E-Mail. Kein zusätzliches SDK/Package.
- Absender: re4ct <team@re4ct.app>. E-Mail-Text und HTML sind deutsch/englisch; Locale wird vom Team-Formular übergeben. Link bleibt bei Versandfehler zum manuellen Teilen verfügbar. Fehler werden serverseitig ohne Token protokolliert; Resend-Fehlerdetails werden gekürzt geloggt.
- Resend-Request verwendet eine Idempotency-Key auf Basis der Einladung-ID. Ein fehlender Key oder ein API-Fehler erzeugt keine falsche Versand-Erfolgsmeldung.
- Preview-Host wird für Einladungslinks priorisiert, damit Test-Einladungen nicht versehentlich auf Production zeigen. Außerhalb Preview bleibt NEXT_PUBLIC_SITE_URL maßgeblich.
- UI zeigt Versandstatus bzw. manuellen Fallback in Deutsch und Englisch. Keine E-Mail wurde während der Implementierung ausgelöst; keine Test-Empfängeradresse verwendet.
- Code-Commits/Builds:
  - bdd79f63cba6e197caeb3899789855053e3d4efe — Resend-Aufruf in Server Action. Preview dpl_D58R1ReiaRx6zEfDaSoin3pVXPRJ READY: https://re4ct-28wry9ryb-grospitz-wreck-its-projects.vercel.app
  - fa4534a76d2dc26220cc791cab957fcaae1ed582 — UI-Versandstatus. Preview dpl_9xd5tP5AcuvCWPiNd32vujuvAMEf READY: https://re4ct-qufqiwfie-grospitz-wreck-its-projects.vercel.app
  - 03fb720177a493367528356e045e590fe17ab700 — Korrektur: Versandfehler wird nicht als erfolgreicher Mailversand dargestellt. Preview dpl_4jVmNK9Ns2YwaqrcNraL6uSP3JP4 READY: https://re4ct-dx8z0a33d-grospitz-wreck-its-projects.vercel.app
- Buildstatus für alle drei Commits: Vercel Next.js Preview jeweils READY. Die Buildbestätigung belegt Compile/Deployment, nicht die tatsächliche Zustellung einer E-Mail.
- Noch offen: Supabase-Migration 20261215110000_workspace_invitations.sql ist laut bisherigem Stand nicht angewendet. Ohne Migration funktioniert das Erstellen/Versenden einer Einladung weiterhin nicht. Migration vor Live-Test sorgfältig auf bestehende workspace_memberships-DML-Flows prüfen.
- Nächster Test nach Migration: Preview öffnen, eine kontrollierte Testeinladung an eine vom Nutzer freigegebene Adresse senden, Resend-Event/Inbox prüfen, Link öffnen, Login/Registrierung und einmalige Annahme verifizieren. Kein Merge nach main, keine Production-Änderung ohne Freigabe.
- Branch: feat/workspace-team. Letzter Code-Commit: 03fb720177a493367528356e045e590fe17ab700.

---
## AI-Wizard: transparente Fortschrittsanzeige (15.12.2026)

- Nutzerfeedback: Die mehrstufige Erstellung dauerte zu lange, ohne dass erkennbar war, was gerade passiert. Der Wizard zeigt jetzt den aktuellen Verarbeitungsschritt mit kurzer Erklärung und grober Zeitspanne.
- Fortschrittsphasen im echten Ablauf: Entwurf vorbereiten, optionale Fotos sicher hochladen, KI erstellt Hook/Caption/Design, optional FLUX-Bildgenerierung, Entwurf speichern, Studio öffnen.
- Diskrete Phasenanzeige (8/20/45/72/90/98 %) ist ausdrücklich ein Ablaufindikator, kein gemessener Modellfortschritt oder Countdown. Die angezeigten Zeitspannen sind Richtwerte: Upload 2–10s, Text/Design 10–25s, Bild zusätzlich 15–40s, Speichern 2–5s. Abweichungen durch Providerlast, Modell, Dateigröße und Anzahl der Bilder sind möglich.
- Fortschritt wird über eine zugängliche `role=status`-Live-Region angekündigt. Kein Polling, keine neue Dependency, keine DB-/Telemetry-Änderung. Deutsch und Englisch ergänzt.
- Geänderte Dateien: `src/components/workspace/ai-wizard.tsx`, `src/messages/de.json`, `src/messages/en.json`, `docs/DEVELOPMENT-MANIFEST.md`.
- Code-/Manifest-Commit: `32871d29781774eb8468453211ae4fd31b516a3d`. Vercel Preview Deployment `dpl_Bi3KgtgZVBL64ZfNjrALng6UCKFa` ist **READY**: Next.js 16.5.1/Turbopack Compile erfolgreich (703ms), TypeScript erfolgreich, 29/29 statische Seiten generiert, Build Completed in 14s, Deployment completed. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts blieben nicht blockierend. Keine separate lokale Lint-Ausführung.
- Preview: https://re4ct-3y6asmtct-grospitz-wreck-its-projects.vercel.app
- Keine Datenbankmigration, keine neuen Environment-Variablen, keine Dependency. Echte Browser-/KI-Laufzeitprüfung der Statuswechsel ist noch offen; Build prüft nur Compile/TypeScript.
- Nächster Schritt: nach erfolgreichem Preview-Build Fortschrittsanzeige kurz visuell abnehmen und den bereits 23 Commits vor main liegenden Arbeitsbranch als zusammenhängenden PR nach main integrieren. Kein Production-Deployment vor Merge-Freigabe – die Nutzerfreigabe zum Merge nach main liegt vor.
- Folge-Chat: dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` lesen; für weitere Wizard-Arbeit `src/components/workspace/ai-wizard.tsx` sowie beide Locale-Dateien prüfen.

---

## AI-Wizard: sprachgesteuertes Briefing und optionaler Bildprompt (15.12.2026)

- Hauptnavigation vereinfacht: Der Content-Creator ist der Standardweg. Die bisherigen Spezial-Skills `platform-adapter`, `creative-critic` und `image-generation` liegen jetzt hinter „Weitere KI-Funktionen“ statt als gleichrangige Kacheln im Einstieg.
- Der zentrale Mikrofon-Button zeigt im Startzustand Mikrofon + Stift und diktiert in das Briefing. Nach dem Beenden der ersten Aufnahme wechselt er zu Mikrofon + Bildsymbol; eine zweite, optionale Bildbeschreibung wird eingeblendet. Die zweite Aufnahme schreibt ausschließlich in dieses Bildprompt-Feld. Manuelle Eingabe bleibt in beiden Feldern möglich.
- Ohne Bildprompt bleibt der Ablauf reine Textgenerierung. Mit Bildprompt wird zuerst der Content aus dem Briefing erstellt und danach das Bild aus der separaten Bildbeschreibung generiert. Text, generiertes Bild und Design-Layer werden gemeinsam im selben Draft gespeichert und im Studio geöffnet.
- Die bisherige Formulierungserkennung für Bildwünsche im Briefing bleibt als Rückwärtskompatibilität erhalten. Bildgenerierung mit angehängten Referenzbildern bleibt weiterhin nicht unterstützt.
- UI-Texte und Accessibility-Labels wurden in Deutsch und Englisch ergänzt. Keine DB-Migration, keine neuen Environment-Variablen und keine neuen Dependencies.
- Geänderte Dateien: `src/components/workspace/ai-wizard.tsx`, `src/messages/de.json`, `src/messages/en.json`.
- Code-Commit: `bf06a615ff6cd971802e66635116a84fad58d7ea`. Vercel Preview Deployment `dpl_5vRkUjx3dEcPhtTD2eyft1Co3HKz` ist **READY**: Next.js 16.5.1/Turbopack kompiliert erfolgreich (1.292ms), TypeScript-Check abgeschlossen, 29/29 statische Seiten generiert, Build Completed in 17s, Deployment completed. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts blieben nicht blockierend. Keine separate lokale Lint-Ausführung.
- Preview: https://re4ct-4wal24yar-grospitz-wreck-its-projects.vercel.app
- Funktionale Browser-/KI-Abnahme steht noch aus: Sprachaufnahme beenden und Stage-Wechsel prüfen, reinen Text generieren, danach Briefing + Bildprompt kombinieren und Draft im Studio speichern/wiederöffnen. Der Build bestätigt nur Kompilierung und Typprüfung, nicht den Live-Aufruf von Gemma/Llama Guard/FLUX.
- Kein Merge nach `main`, kein Production-Deployment.
- Nächster Schritt: Preview auf Desktop und Mobilgerät testen; bei einem Fehler zuerst den konkreten Request/Status des betroffenen Endpunkts sichern.
- Folge-Chat: zuerst dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` lesen, danach `src/components/workspace/ai-wizard.tsx` sowie `src/messages/de.json` und `src/messages/en.json` prüfen.

---

## Gemma 4: JSON-Ausgabe stabilisieren (15.12.2026)

- Nutzer meldet nach erfolgreichem Moderations-Fix beim normalen Wizard-Generierungsschritt HTTP 502: „Die KI-Antwort war nicht im erwarteten JSON-Format.“
- Diagnose: Der Fehler entsteht in `POST /api/ai/generate` nach dem Cloudflare-Chat-Completions-Aufruf, nicht in der separaten Llama-Guard-/FLUX-Bildgenerierung. Der Parser bekommt eine nicht parsebare Antwort. Gemma 4 hat in Workers AI standardmäßig den Thinking-Modus aktiviert; das Modell kann dadurch einen Teil des begrenzten Ausgabebudgets für Reasoning verbrauchen bzw. zusätzliche Reasoning-Ausgabe erzeugen, obwohl der Wizard ausschließlich maschinenlesbares JSON erwartet.
- Änderung in `src/lib/ai/provider.ts`: Cloudflare-Chat-Completions senden zusätzlich `chat_template_kwargs: { enable_thinking: false }`. JSON-Mode (`response_format: { type: 'json_object' }`) und bestehende Systemanweisungen bleiben erhalten. Kein Wechsel des Modells oder Providers.
- Cloudflare dokumentiert `enable_thinking` für Gemma 4 und JSON Mode als unterstützte Request-Optionen. Referenzen: Cloudflare Gemma 4 Modellseite und Workers AI JSON Mode.
- Keine Änderung an Bildmoderation, FLUX, R2, Datenbank, Secrets oder Dependencies.
- Code-Commit: `2264ff73335b15c492bf6ccf378d5d5260ea2e5e`. Preview Deployment `dpl_7QPJwzKkiaymYAUK1S6cxPcJ1YVQ` ist **READY**: Next.js 16.5.1/Turbopack Compile erfolgreich (732ms), TypeScript erfolgreich (3,7s), 29/29 statische Seiten generiert, Build Completed in 13s. npm-Warnung zu `cache-dir` blieb nicht blockierend.
- Preview: https://re4ct-jw2xe82rd-grospitz-wreck-its-projects.vercel.app
- Der Build belegt nur die Code-/Typprüfung. Der echte Gemma-JSON-Output und anschließende Wizard-Ablauf müssen noch live getestet werden. Bei Buildfehler sofort stoppen; keine weiteren Änderungen ohne erneute Freigabe.
- Kein Merge nach `main`, kein Production-Deployment.

---

## Cloudflare Llama Guard: Moderationsaufruf korrigiert (15.12.2026)

- Nutzer meldet beim Wizard: „Die Sicherheitsprüfung ist momentan nicht verfügbar.“
- Diagnose im bisherigen `POST /api/ai/image`: Llama Guard wurde mit einer `system`- und einer `user`-Nachricht aufgerufen. Das modellspezifische Cloudflare-Schema dokumentiert für `messages[].role` nur `user` und `assistant`; die Nachrichtensequenz muss alternieren. Der Aufruf kann deshalb bereits bei der Request-Validierung scheitern.
- Zweiter Robustheitsfehler: Die Antwort von Llama Guard kann laut Cloudflare als `response: { safe: boolean, categories: string[] }` geliefert werden. Der bisherige Code wandelte jedes Antwortobjekt in den String `[object Object]` um und konnte das Ergebnis nicht klassifizieren.
- Korrektur: Moderationsanfrage sendet jetzt eine einzelne `user`-Nachricht mit der Klassifizierungsanweisung und dem zu prüfenden Prompt. Antwortparser akzeptiert sowohl `response.safe` als booleschen Wert als auch die textuelle `safe`/`unsafe`-Antwort. Netzwerk-/Providerfehler werden serverseitig mit Fehlername, Status und Cloudflare-Code protokolliert, ohne den Prompt zu loggen.
- Fail-closed bleibt erhalten: unsicher → HTTP 422 `POLICY_VIOLATION`; technischer Fehler oder nicht eindeutige Antwort → HTTP 503; FLUX wird erst nach eindeutiger positiver Sicherheitsprüfung aufgerufen.
- Keine Änderung an FLUX, R2, Datenbank, Secrets oder Dependencies. Live-Moderationstest steht aus.
- Code-Commit: `724ace6d8a48e09d879d6e7aa9c1859cdfcb36f8`. Preview Deployment `dpl_G1REabB1wm4g8y28aSf6tTJYf4fB` ist **READY**: Next.js 16.5.1/Turbopack Compile erfolgreich (822ms), TypeScript erfolgreich (4,2s), 29/29 statische Seiten generiert, Build Completed in 14s. npm-Warnung zu `cache-dir` blieb nicht blockierend.
- Preview: https://re4ct-atwwp5vcs-grospitz-wreck-its-projects.vercel.app
- Live-Aufruf von Llama Guard und FLUX muss vom Nutzer noch getestet werden. Bei Buildfehler sofort stoppen; keine weiteren Änderungen ohne erneute Freigabe.
- Kein Merge nach `main`, kein Production-Deployment.

---

## Build-Fix: imageIntent-Scope im AI-Wizard (15.12.2026)

- Vercel-Build des Feature-Commits `5b53621525a051e2f9b240e8b4b165bd06eb5681` schlug beim TypeScript-Check fehl: `src/components/workspace/ai-wizard.tsx(259,322): Cannot find name 'imageIntent'`.
- Ursache: `imageIntent` war lokal in `run()` deklariert, wurde aber zusätzlich im JSX-Ladezustand referenziert.
- Korrektur: `imageIntent` wird jetzt im Komponenten-Scope aus `skill` und `input` abgeleitet. Dadurch ist dieselbe Intent-Erkennung sowohl im Handler als auch im JSX verfügbar; die Erkennungslogik selbst bleibt unverändert.
- Keine weiteren Verhaltensänderungen in diesem Fix. Der Build wird nach diesem Commit erneut vollständig abgewartet.
- Code-Commit: `e7db82ce1f187222cfcaabf3e7ff942bd07c8a61`. Preview Deployment `dpl_8MuXUVo8v2iPrJTzWJ59QfwY6bs6` ist **READY**: Next.js 16.5.1/Turbopack Compile erfolgreich (866ms), TypeScript erfolgreich (4,7s), 29/29 statische Seiten generiert, Build Completed in 14s. npm-Warnung zu `cache-dir` blieb nicht blockierend.
- Preview: https://re4ct-zjtndzjw9-grospitz-wreck-its-projects.vercel.app
- Bei einem weiteren Buildfehler: sofort stoppen; keine weiteren Änderungen/Builds ohne ausdrückliche Freigabe.
- Kein Merge nach `main`, kein Production-Deployment.

---

## AI-Wizard: Text-Layer-Art-Direction und Cloudflare-Bildgenerierung (15.12.2026)

- Nutzerfeedback: Bild-Upload und Bildanalyse funktionieren; Textpositionen/Größen sind brauchbar, aber die Gestaltung wirkt noch generisch. Gewünscht: CTA direkt als gestaltbarer Text-Layer, Form-/Balkenhintergrund und Alpha-Transparenz für Vorder- und Hintergrundfarben. Zusätzlich soll der Wizard neue Bilder aus einer Beschreibung generieren können.
- Content Studio: Der eigenständige CTA-Werkzeug-Button entfällt. Neue Text-Layer können eine Form (Pille, Soft, eckig, Outline, Fahne, Kapsel) und einen editierbaren Hintergrund besitzen. Textfarbe und Flächenfarbe haben jeweils einen Alpha-/Deckkraftregler (0–100 %). Alte gespeicherte CTA-Layer bleiben aus Kompatibilitätsgründen render- und editierbar; neu angelegte CTA-Aktionen werden als Text-Layer modelliert.
- Preview und Canvas-Export verwenden dieselben Alpha-Werte; die serverseitige Canvas-Validierung akzeptiert die optionalen Opacity-Felder im Bereich 0–100.
- Content-Creator-Prompt wurde um stärkere Art-Direction ergänzt: Bild bleibt dominant, keine generischen schwarzen Textboxen, mehr typografische Hierarchie/Weißraum, bewusste Stilwahl und nur notwendige Hinterlegungen. CTA-Kopie wird als editierbarer Text-Layer modelliert.
- Neuer Wizard-Modus „Bild generieren“; eindeutige Bild-Erstellungsformulierungen im normalen Content-Creator-Eingabefeld werden ebenfalls als Bildgenerierung erkannt. Ergebnis wird als Asset im privaten R2 gespeichert und in einem neuen Entwurf geöffnet.
- Neuer authentifizierter Endpoint `POST /api/ai/image`: Workspace-Rollenprüfung, Draft-Zuordnung, Rate-Limit (3 Bilder/10 Minuten/User), Llama Guard 3 Sicherheitsklassifizierung über Cloudflare Workers AI und anschließend FLUX.1-schnell. Unsichere Prompts liefern HTTP 422 mit `POLICY_VIOLATION`; wenn die Moderation nicht verfügbar/eindeutig ist, wird fail-closed abgebrochen. Bildbytes werden validiert und privat in R2 gespeichert; kein Provider-Secret im Browser.
- Cloudflare-Modelle: `@cf/meta/llama-guard-3-8b` zur Prompt-Sicherheitsprüfung und `@cf/black-forest-labs/flux-1-schnell` zur Generierung. Optional überschreibbar über `CLOUDFLARE_IMAGE_MODEL`; vorhandene `CLOUDFLARE_ACCOUNT_ID` und `CLOUDFLARE_AI_TOKEN` werden verwendet. Keine neuen Dependencies oder DB-Migration.
- Referenzdokumentation: Cloudflare Llama Guard 3 und FLUX.1-schnell. Generierung ist zunächst Text-zu-Bild; Bild-zu-Bild/Referenzbild-Editing ist nicht enthalten.
- Nach Implementierung: Buildstatus, Commit-SHA und Preview-Link ergänzen. Kein Merge nach `main`, kein Production-Deployment.
- Nächste Abnahme: 1) Text-Layer mit transparenter Farbe, Alpha-Hintergrund und Form in Preview/Export vergleichen. 2) harmlose Bildbeschreibung generieren und Editor-Speichern/Wiederöffnen prüfen. 3) nicht zulässige Bildbeschreibung prüfen; erwartet HTTP 422 und verständliche Meldung. 4) Cloudflare-Kontingent/Timeout testen. Buildfehler bedeutet sofortiger Stopp; keine weiteren Codeänderungen ohne erneute Freigabe.

---

## Build-Fix AI-Wizard Upload-Redirect (15.12.2026)

- Ausgangsfehler im Vercel-Build von Commit `d71276b76226a0bc47262396a08aaa882927fbb4`: TypeScript `TS2304 Cannot find name 'uploadProblem'` in `src/components/workspace/ai-wizard.tsx` (Zeile 207).
- Ursache: Nach Umstellung auf den authentifizierten serverseitigen Upload-Endpunkt `POST /api/media/upload` war eine alte bedingte Redirect-Referenz auf `uploadProblem` übrig. Die Variable wurde im aktuellen Ablauf nicht mehr deklariert.
- Korrektur: Veralteten Query-Parameter aus dem Erfolgsredirect entfernt. Uploadfehler werden bereits im Upload-Loop als Fehler geworfen und im bestehenden `catch` im Wizard angezeigt; der Editor wird nur nach vollständig erfolgreichem Upload-/Generierungs-/Speichervorgang geöffnet. Keine stillschweigende Weiterleitung mit fehlenden Bildern.
- Der serverseitige Upload-Proxy ist bereits vorhanden in `src/app/api/media/upload/route.ts`: Authentifizierung, Workspace-Rollenprüfung, Draft-Zuordnung, Rate-Limit, Größen-/MIME-/Signaturprüfung, R2-Speicherung und Asset-Datensatz. Kein zusätzlicher CORS-abhängiger Browser-PUT nötig.
- Code-Commit: `cd09c11d89710b9beac0626dfe4a96b297a89ea4` (`fix: remove stale upload error redirect`). Nur `src/components/workspace/ai-wizard.tsx` geändert.
- Build-Deployment: `dpl_FxbUQ5YRJTGQ3M3Hyh98iWSKXjXJ`, Preview https://re4ct-bizetngbi-grospitz-wreck-its-projects.vercel.app, Branch `fix/ai-wizard-microphone`, Status **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich (1.485ms), TypeScript erfolgreich (6,7s), 28/28 statische Seiten generiert, Build Completed in 16s, Deployment completed. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts blieben nicht blockierend. Lint nicht separat ausgeführt.
- Upload selbst ist noch nicht live durch einen erneuten Nutzer-Upload bestätigt. Bei erneutem Fehler die sichtbare Meldung bzw. Network-Response von `POST /api/media/upload` prüfen; keine weiteren Änderungen ohne konkrete Diagnose.
- Kein Merge nach `main`, kein Production-Deployment.
- Folge-Chat: zuerst dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` lesen; danach `src/components/workspace/ai-wizard.tsx`, `src/app/api/media/upload/route.ts` und `src/app/api/ai/generate/route.ts` prüfen. Nächster Schritt ist der echte Upload-/Design-E2E-Test auf der Preview.

---

## AI-Designer: adaptive Bildkomposition und lesbare Typografie (15.12.2026)

- Nutzerfeedback zum ersten Vision-Entwurf: Bilder wurden korrekt hochgeladen, aber die Text-/CTA-Layer waren übergroß, schlecht kontrastiert und lagen unabhängig vom Bildmotiv an festen Positionen.
- Ursache im Wizard: Die Schriftgröße wurde aus der Canvas-Pixelbreite berechnet (z. B. 1080/16 = 67,5). Der Editor skaliert diesen Wert zusätzlich anhand der Preview-Breite. Dadurch wurden Headlines im Preview unverhältnismäßig groß. Zusätzlich waren Positionen, Breiten und vertikale Abstände fest verdrahtet; die vom Modell gelieferte Textfarbe konnte einen unzureichenden Kontrast zum festen dunklen Hintergrund erzeugen.
- `src/lib/ai/skills.ts`: Content-Creator verlangt jetzt eine Bildanalyse mit Fokusmotiv und Negativraum sowie strukturierte Layoutentscheidungen (`composition`: minimal/editorial/campaign; `textPlacement`: top-left/top-right/bottom-left/bottom-right/center; `overlay`: dark/light). Das Modell soll Gesichter/Produkte und andere wichtige Details freihalten und bei fehlender sicherer Textfläche ein minimales Layout wählen.
- `src/components/workspace/ai-wizard.tsx`: Layout-Layer werden über eine zentrale Funktion aus den Modellentscheidungen aufgebaut. Schriftgrößen sind auf die Editor-Skalierung abgestimmt (Headline ca. 30–32 statt 67,5; Subline/CTA 14–15). Textposition und Kompositionsumfang variieren; Kontrastfarben werden verbindlich aus dem gewählten hellen/dunklen Overlay abgeleitet. Die Content-Sprache folgt jetzt außerdem der UI-Locale (de/en) statt fest codiert Deutsch.
- Keine DB-Migration, keine neuen Environment-Variablen, keine Dependency. Kein Eingriff in Publishing oder Export.
- Code-Commits: `bf0ade3272bde37ba2a0cf24314b098e305617e2` (adaptive Layout-Engine) und `c066f2d43de9643878f4cf98c508955cacd846a0` (Vision-Kompositionsvorgaben).
- Build für den Code-Stand: Vercel Preview Deployment `dpl_8WXUkoBpWV8THtvgDDbXwvpAUPCJ`, Branch `fix/ai-wizard-microphone`, Commit `c066f2d43de9643878f4cf98c508955cacd846a0`, Status **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich (733ms), TypeScript erfolgreich (3,9s), 27/27 statische Seiten generiert, Build Completed in 13s. Keine separate Lint-Ausführung.
- Preview: https://re4ct-q3urog0e0-grospitz-wreck-its-projects.vercel.app
- Noch offen: visuelle End-to-End-Abnahme mit mehreren echten Motiven (Person/Produkt, Bild mit Negativraum links/rechts, vollflächiges Motiv), inklusive Mobile-Preview und Speichern/Wiederöffnen. KI-Layout ist modellgesteuert und deshalb nicht deterministisch; der Editor erzwingt jedoch nun maßvolle Schriftgrößen und kontrastierende Kartenfarben.
- Nächster Schritt: Preview mit demselben Schrankenmotiv und mindestens einem Motiv mit anderem Fokusbereich testen. Bei weiterhin unpassender Komposition konkretes Motiv/Ergebnis sichern und die Layoutfamilien gezielt nachschärfen.
- Folge-Chat zuerst lesen: dieses Handover, `src/lib/ai/skills.ts`, `src/components/workspace/ai-wizard.tsx`, `src/components/workspace/content-studio.tsx` und das Root-Manifest.

## Cloudflare Gemma-Vision: Bilddatenformat korrigiert (15.12.2026)

- Ursache für Cloudflare HTTP 400 / Fehlercode 6004: `/api/ai/generate` hat private R2-Bilder bisher als signierte HTTPS-URLs in `image_url.url` an Gemma übergeben. Die Cloudflare-Modellvalidierung erwartet in diesem Feld Bilddaten als Data-URL (z. B. `data:image/jpeg;base64,...`); Cloudflare weist externe Bild-URLs mit 6004 zurück.
- Fix in `src/app/api/ai/generate/route.ts`: Bilder werden nach der bestehenden Workspace-/Content-Piece-Prüfung serverseitig aus R2 gelesen (`getR2ObjectBytes`), auf unterstützte MIME-Typen JPEG/PNG/WebP und Größen geprüft und als Base64-Data-URLs an Gemma übergeben. Summierte Asset-Grenze: 10 MB. Kein R2-Objekt wird öffentlich gemacht; keine Änderung an den R2-Berechtigungen.
- Keine DB-Migration, keine neuen Environment-Variablen, keine zusätzliche Dependency. Die bestehende R2-Byte-Lesehilfe wurde wiederverwendet.
- Build: Vercel Preview Deployment `dpl_9fW9J79T2ZvvsVgcZ9qXL1zJK65Q`, Commit `6c30fef37b86f225929cd3546b8e98ef3305384a`, Status **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (3,6s), 27/27 statische Seiten generiert. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts waren nicht blockierend.
- Wichtig: Der Build bestätigt die Code-/Typprüfung, nicht den Live-Aufruf mit einem echten R2-Bild. Die funktionale Abnahme steht noch aus.
- Nächster Schritt: Preview mit einem realen Bild im Content Wizard testen. Erwartung: kein 6004 mehr; Gemma analysiert das Bild. Falls weiter ein Providerfehler auftritt, zuerst die vollständige Cloudflare-Fehlermeldung samt Modell und Request-Pfad sichern.
- Folge-Chat zuerst lesen: dieses Handover, `src/app/api/ai/generate/route.ts`, `src/lib/r2.ts`, `src/lib/ai/provider.ts` und das Root-Manifest.

## Mikrofonbedienung im KI-Wizard (15.12.2026)

- Die Spracheingabe wurde von Press-and-hold (Pointer-Down/Pointer-Up) auf Click-to-toggle umgestellt: ein Klick startet die Web-Speech-Aufnahme, der nächste beendet sie. Damit ist die Bedienung auch mit Maus und Trackpad zuverlässig erreichbar.
- Der Wizard prüft beim Öffnen optional den Browser-Mikrofonstatus über die Permissions API, beobachtet Statusänderungen und zeigt bei verweigertem Zugriff bzw. fehlender SpeechRecognition-Unterstützung lokalisierte Hinweise.
- Spracheinstellung der SpeechRecognition-Instanz folgt der UI-Locale (de-DE/en-US). Neue Meldungen und Beschriftungen sind in `src/messages/de.json` und `src/messages/en.json` ergänzt.
- Keine DB-Migration, keine neuen Environment-Variablen und keine zusätzliche Dependency.
- Browsergrenze: Mikrofonrechte werden vom Browser/OS verwaltet. Bei „dieses Mal erlauben“ oder sitzungsgebundenen Berechtigungen kann die App die Freigabe nicht dauerhaft speichern oder eine erneute Browserabfrage verhindern. Sie prüft den verfügbaren Status und fordert keine separate getUserMedia-Freigabe an.
- Build: Vercel Preview für Commit `490040b95d243437765f2f1876c5362bd3813527`, Deployment `dpl_8hUdfNw95189GHojDS8PvwGjFZKa`, Status **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (3,9s), 27/27 statische Seiten generiert. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts waren nicht blockierend. Keine separate lokale Lint-Ausführung.
- Noch offen: reale Browser-Abnahme mit Desktop-Maus/Trackpad und mobilem Safari/Chrome. Besonders prüfen, ob der Browser „dieses Mal erlauben“ anbietet und ob die Aufnahme nach erneutem Öffnen der Seite erwartungsgemäß neu autorisiert werden muss.
- Nächster Schritt: Preview auf Desktop und Mobilgerät testen; bei Problemen Browser/OS und Berechtigungsmodus dokumentieren, bevor die SpeechRecognition-Architektur ersetzt wird.
- Folge-Chat zuerst lesen: dieses Handover, `src/components/workspace/ai-wizard.tsx`, `src/messages/de.json` und `src/messages/en.json`.

## KI-Bildverständnis: multimodaler Wizard-Ablauf (15.12.2026)

- Wizard-Ablauf für Content-Creator umgestellt: zunächst einen authentifizierten Draft im Workspace anlegen, ausgewählte Bilder direkt zu R2 hochladen und dort verifizieren lassen, danach die gespeicherten Assets serverseitig anhand Workspace- und Content-Piece-Zugehörigkeit auflösen.
- Die KI-Route erstellt kurzlebige signierte R2-Lese-URLs und übergibt die Bilder als OpenAI-kompatible `image_url`-Content-Parts an Workers AI. Die Bilder stehen vor dem Text im Prompt. Es werden keine Bildbytes/Base64-Daten durch den Next.js-Request geschleust.
- Das Modell erhält Analyseaufgaben zu Motiv, Bildaufbau, Farben, Licht, Fokus, Negativraum und vorhandenem Text. Die Analyse soll die kreative Ausgabe und das Layout beeinflussen.
- Der Draft-PATCH speichert nun auch generierte Caption-/Hook-/CTA-/Hashtag-Felder, nicht nur das Canvas-Dokument.
- Provider-Hinweis: Cloudflare Workers AI/Gemma 4 und OpenAI unterstützen den Bild-Content-Payload. Gemini ist für diesen Bildpfad noch nicht umgesetzt und wird mit einer verständlichen Fehlermeldung abgewiesen, statt Bilder still zu ignorieren.
- Bild-IDs werden ausschließlich akzeptiert, wenn sie im angemeldeten Workspace und genau zum betreffenden Content-Piece gehören. R2-URLs sind signiert und laufen nach einer Stunde ab.
- Build: Vercel Production Build für Commit `c267f612` erfolgreich; TypeScript-Prüfung abgeschlossen, Deployment READY. Der nachfolgende Fehlertext-Fix in `3d9e894d` wurde ebenfalls erfolgreich gebaut und ist READY. Keine DB-Migration und keine neuen Environment-Variablen.
- Noch nicht getestet: echter Browser-Upload mit Bild, Vision-Aufruf mit realem R2-Asset, mobile Darstellung und Editor-Übergabe. Fehlgeschlagene KI-Aufrufe können einen vorbereiteten Draft mit Platzhaltertext hinterlassen; Cleanup bleibt offen.
- Nächster Schritt: echten Bild-Upload und Vision-Aufruf mit einem Testmotiv durchspielen; erst anschließend die Layout-Engine auf mehrere visuell unterscheidbare Layout-Familien umstellen.
- Folge-Chat zuerst lesen: `src/components/workspace/ai-wizard.tsx`, `src/app/api/ai/draft/route.ts`, `src/app/api/ai/generate/route.ts`, `src/lib/ai/types.ts`, `src/lib/ai/provider.ts` und dieses Handover.

- Wizard-Ablauf für Content-Creator umgestellt: zunächst einen authentifizierten Draft im Workspace anlegen, ausgewählte Bilder direkt zu R2 hochladen und dort verifizieren lassen, danach die gespeicherten Assets serverseitig anhand Workspace- und Content-Piece-Zugehörigkeit auflösen.
- Die KI-Route erstellt kurzlebige signierte R2-Lese-URLs und übergibt die Bilder als OpenAI-kompatible `image_url`-Content-Parts an Workers AI. Die Bilder stehen vor dem Text im Prompt. Es werden keine Bildbytes/Base64-Daten durch den Next.js-Request geschleust.
- Das Modell erhält Analyseaufgaben zu Motiv, Bildaufbau, Farben, Licht, Fokus, Negativraum und vorhandenem Text. Die Analyse soll die kreative Ausgabe und das Layout beeinflussen.
- Der Draft-PATCH speichert nun auch generierte Caption-/Hook-/CTA-/Hashtag-Felder, nicht nur das Canvas-Dokument.
- Provider-Hinweis: Cloudflare Workers AI/Gemma 4 und OpenAI unterstützen den Bild-Content-Payload. Gemini ist für diesen Bildpfad noch nicht umgesetzt und wird mit einer Provider-Fehlermeldung abgewiesen, statt Bilder still zu ignorieren.
- Bild-IDs werden ausschließlich akzeptiert, wenn sie im angemeldeten Workspace und genau zum betreffenden Content-Piece gehören. R2-URLs sind signiert und laufen nach einer Stunde ab.
- Noch zu testen: echter Browser-Upload mit Bild, Vision-Aufruf mit realem R2-Asset, mobile Darstellung und Editor-Übergabe. Fehlgeschlagene KI-Aufrufe können einen vorbereiteten Draft mit Platzhaltertext hinterlassen; Cleanup bleibt offen.
- Build/Test: Vercel Production Build wird nach dem Commit geprüft. Keine DB-Migration und keine neuen Environment-Variablen.
- Nächster Schritt: Build- und TypeScript-Ergebnis prüfen, danach einen echten Bild-Upload und Vision-Aufruf mit einem Testmotiv durchspielen; erst anschließend die Layout-Engine auf mehrere visuell unterscheidbare Layout-Familien umstellen.
- Folge-Chat zuerst lesen: `src/components/workspace/ai-wizard.tsx`, `src/app/api/ai/draft/route.ts`, `src/app/api/ai/generate/route.ts`, `src/lib/ai/types.ts`, `src/lib/ai/provider.ts` und dieses Handover.

## R2-Medienupload – CORS-Konfiguration korrigiert (15.12.2026)

- Cloudflare-Konto und R2-Bucket `re4ct-media` geprüft. Die vorhandene CORS-Regel erlaubte bereits `PUT`, `Content-Type` und die Produktionsdomain `https://re4ct.app`, aber nicht die zuletzt verwendete Vercel-Deployment-URL.
- Die konkrete Deployment-Origin `https://re4ct-2m15oytnj-grospitz-wreck-its-projects.vercel.app` wurde zur bestehenden Allowlist ergänzt. Die Regel wurde anschließend per Cloudflare API erneut gelesen und der gespeicherte Zustand bestätigt.
- Bestehende Origins und Methoden wurden beibehalten; keine pauschale Freigabe für `*.vercel.app`. Kein Server-Proxy eingeführt: Das würde die 10-MB-Uploads unnötig durch das Vercel-Request-Limit führen.
- Code unverändert; keine Migration, keine neuen Environment-Variablen, kein Build erforderlich. Noch kein echter Browser-Upload mit Datei als End-to-End-Test durchgeführt.
- Das aktuell konfigurierte Modell `@cf/google/gemma-4-26b-a4b-it` besitzt laut Cloudflare Vision-Unterstützung. Die vorhandene Provider-Schnittstelle sendet bisher jedoch ausschließlich Text. Die Bilddateien werden aktuell erst nach der Textgenerierung hochgeladen.
- Nächster Schritt: multimodalen Ablauf ergänzen, ohne Bilder als große Base64-Payload durch die Next.js-Request-Route zu schicken. Dafür nach dem R2-Upload die gespeicherten Assets serverseitig anhand Workspace-/Content-Piece-Zugehörigkeit laden und in den Vision-Request einbetten. Danach das Bildverständnis in die Layout-Auswahl einfließen lassen.
- Startanweisung Folge-Chat: zuerst `src/components/workspace/ai-wizard.tsx`, `src/app/api/ai/generate/route.ts`, `src/lib/ai/provider.ts`, `src/lib/ai/types.ts`, `src/app/api/media/complete/route.ts` und diesen Handover lesen. Den Wizard-Ablauf so umbauen, dass Textgenerierung und Medienanalyse sauber zusammenarbeiten; danach Build/Typecheck und echten Upload testen.
 

## KI-Wizard – Leeres Eingabefeld und Timeout-Diagnose (15.12.2026)

- Beispieltext wurde als initialer Eingabewert entfernt. Das Textfeld startet leer; die kurze Anleitung steht ausschließlich als Placeholder im Feld und wird weder angezeigt noch mit an die KI gesendet. Beim ersten Klick ist daher nichts zu löschen.
- Vercel Runtime Error Cluster bestätigte den gemeldeten 502-Fehler als Provider-Timeout: `The operation was aborted due to timeout` am `/api/ai/generate`-Endpoint. Kein Beleg für einen erneuten Modell-/Berechtigungsfehler. Ein separater älterer Fehler zeigte noch das alte, abgekündigte Modell im Deployment vor dem Modellwechsel.
- Provider-Timeout von 45 auf 50 Sekunden erhöht; API-Route hat weiterhin 60 Sekunden maximale Laufzeit. Timeout wird jetzt gezielt als HTTP 504 mit verständlicher Meldung zurückgegeben, statt als unspezifischer HTTP 502 `AI generation failed`. Client-Abbruch auf 58 Sekunden angepasst.
- Code-Commits: `06b377b` (leeres Promptfeld), `7705c98` (Provider-Timeout 50s), `842bc7b` (Timeout als 504). Build-/Deploymentstatus nach diesen Änderungen noch zu prüfen. Keine Lint-Ausführung dokumentiert.
- Die KI-Bildverarbeitung ist weiterhin nicht implementiert: ausgewählte Bilddateien sind UI-seitig sichtbar, werden aber nicht an den Generierungsendpunkt übergeben.

## KI-Wizard – Drei Aktionsbuttons und Dateiauswahl (15.12.2026)

- Eingabe-Aktionsleiste auf drei nebeneinanderliegende Buttons umgestellt: links kleiner gelber Datei-Button, mittig unverändert großer schwarzer Push-to-talk-Mikrofonbutton, rechts pinker KI-Generieren-Button.
- Datei-Button öffnet den nativen Dateidialog für mehrere Bilddateien (image/*, multiple), aktuell maximal zehn Dateien. Ausgewählte Dateinamen erscheinen als entfernbare Chips.
- Pinker KI-Button löst denselben bestehenden Generierungsvorgang aus; dezenter animierter Ring und Sparkle-Icon signalisieren die Aktion. Der separate breite „KI testen“-Button wurde entfernt.
- WICHTIGE FUNKTIONSGRENZE: Die ausgewählten Bilder werden in diesem UI-Schritt nur ausgewählt und angezeigt, aber noch NICHT an /api/ai/generate übertragen oder vom Modell analysiert. Dafür braucht es einen separaten multimodalen API-/Provider-Schritt. Video und Audio sind bewusst noch nicht im Dateifilter freigegeben. Keine falsche Erwartung erzeugen, dass Bildinhalte bereits im KI-Kontext landen.
- Keine neue Dependency, keine DB-Änderung. Build-/Typecheck und Vercel-Deployment für Commit ad5a94b noch zu prüfen.
- UX-Abnahme offen: Datei-Button auf Desktop/iOS/Android, mehrere Bilder, Entfernen einzelner Chips, KI-Button während Loading/bei leerem Prompt, Push-to-talk unverändert testen.

## KI-Wizard – Push-to-talk-Mikrofon (15.12.2026)

- Diktat-UI vereinfacht: ein einzelner großer runder Mikrofon-Button unter dem Texteingabefeld; kein zusätzlicher Text, kein separater Stop-Button und keine Status-/Fehlertexte.
- Push-to-talk statt Toggle: Pointer-Down startet die deutsche Browser-Spracherkennung, Pointer-Up beendet sie. Pointer-Cancel und verlorener Pointer-Capture beenden ebenfalls; Touch wird über Pointer Events und `touch-none` behandelt.
- Während des Gedrückthaltens erscheint eine animierte Wellenform hinter dem Mikrofon. Erkanntes finales Transkript wird dem Textfeld hinzugefügt; KI-Anfrage bleibt ein separater bewusster Schritt.
- Stop setzt den UI-Status sofort zurück und ruft `recognition.stop()` auf; bei einem Browserfehler wird still beendet. Kein Audio-Upload und keine zusätzliche API.
- Build und reale Touch-/Mikrofonabnahme nach diesem UI-Umbau: ausstehend.

### Build-Nachtrag – Spracheingabe (15.12.2026)
- Erster Production-Build des Diktat-Commits schlug mit einem Parserfehler „Expected unicode escape“ fehl. Ursache: versehentlich als Literal gespeicherte Zeilenumbruch-Escapes im TSX-Quelltext.
- Quelltextformatierung korrigiert; Folge-Build läuft/steht aus. Spracheingabe ist bis zum erfolgreichen Build noch nicht freigegeben.


## KI-Wizard – Spracheingabe (15.12.2026)

- Im schwebenden KI-Wizard ergänzt: Diktierfunktion direkt unter dem Eingabefeld. Nutzt die native Web Speech API (`SpeechRecognition` bzw. Safari-Präfix `webkitSpeechRecognition`).
- Sprache `de-DE`, fortlaufende Erkennung mit Zwischenergebnis-Hinweis; finaler Text wird in das normale Eingabefeld übernommen und bleibt editierbar. Der Nutzer startet anschließend weiterhin selbst die KI-Anfrage.
- Start/Stop-Schaltfläche mit Mikrofonstatus; bei Dialogschluss und Unmount wird eine laufende Erkennung beendet. Fehler wie fehlende Browserunterstützung, verweigerte Mikrofonfreigabe, fehlendes Mikrofon und Netzwerkprobleme erhalten verständliche Hinweise.
- Kein Audio-Upload, keine zusätzliche Transkriptions-API, keine neuen Dependencies und keine Speicherung von Audiodaten. Die Browser-Spracherkennung kann je nach Browser/OS unterschiedlich verfügbar sein; Fallback ist die Diktierfunktion der Smartphone-Tastatur.
- Build-/Lint-/Typecheck und Geräteabnahme: noch ausstehend. Insbesondere iOS Safari und Android Chrome mit realem Mikrofon testen.

## API-/OAuth-/Media-Hardening – Build-Abschluss – 15.12.2026

- Vercel Preview für Code-Commit `9e2955fc75ac95baa3aa27a8e2a66f1932726431`: Deployment `dpl_GQjwKaBixqmzfJztFYJBb4A2voeV` ist **READY**: https://re4ct-brq1x3xrt-grospitz-wreck-its-projects.vercel.app
- Tatsächliche Build-Logs: Next.js 16.5.1/Turbopack kompiliert erfolgreich; TypeScript abgeschlossen; 25/25 statische Seiten generiert; Build Completed in 12s. Deployment completed. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts (`@parcel/watcher`, `@swc/core`) waren nicht blockierend.
- `npm run lint` wurde nicht separat ausgeführt; ein GitHub Actions Workflow für den Commit war nicht vorhanden. Keine Lint-Erfolgsaussage.
- DB-Regressionsprüfungen erfolgreich: Rate-Limit-Grenze 2 → `true, true, false`; anonymer/authentifizierter Zugriff auf Rate-Limit-RPC und -Tabelle verweigert, service_role-Zugriff erlaubt. Nicht-Mitglied sieht 0 Content-Pieces im fremden Workspace. OAuth-State-Test: erster Consume 1 Zeile, Replay 0 Zeilen.
- Supabase Security Advisor nach Migration vollständig: weiterhin nur die zuvor dokumentierten 4 SECURITY DEFINER-Warnungen für bestehende, absichtlich authenticated-erreichbare Workspace-/Brand-Helfer, 3 Info-Findings für server-only Tabellen ohne Policies und die vom Nutzer später manuell zu aktivierende Leaked-Password-Protection. Keine neue Warnung für Rate-Limit-Tabelle/-RPC.
- Vercel `META_REDIRECT_URI` ist bereits für **Production** gesetzt auf `https://re4ct.vercel.app/api/social/meta/callback`. Für Preview ist diese Variable nicht gesetzt; Meta OAuth kann deshalb auf Preview nicht durchlaufen. Das ist bewusst nicht auf die Production-Callback-URL umgebogen, da Cookies/Session-Host sonst nicht zusammenpassen. `.env.example` wurde auf die vorhandene Production-Konfiguration abgestimmt.
- OAuth-Flow und Upload-API wurden nicht mit echten Meta-Zugangsdaten bzw. realen R2-Dateien end-to-end durchgespielt. Build und Datenbankregressionen sind grün; diese externe Integration bleibt eine manuelle Preview-/Production-Abnahme. Kein Production-Deployment und kein Merge nach `main`.

## API-/OAuth-/Media-Hardening – 15.12.2026

- Umgesetzt auf `feat/supabase-security-hardening`: Meta-OAuth nutzt nur noch die explizit konfigurierte `META_REDIRECT_URI` (kein Fallback auf den Host der eingehenden Anfrage). Die URL wird auf HTTPS und den festen Callback-Pfad validiert; localhost HTTP ist nur außerhalb von Production zulässig.
- Meta-OAuth fordert nur die für Facebook Pages und Instagram Publishing vorgesehenen Scopes an. Der Callback prüft tatsächlich erteilte Berechtigungen; `pages_manage_posts` ist Voraussetzung für die Verbindung. In den Token-Datensätzen werden ausschließlich tatsächlich erteilte Scopes gespeichert. Instagram wird nur gespeichert, wenn beide benötigten Instagram-Scopes erteilt wurden. Nicht benötigtes `business_management` wurde aus der Anforderung entfernt.
- Medien-Uploads prüfen nach dem R2-HEAD zusätzlich die tatsächlichen Dateisignaturen für JPEG, PNG, WebP und AVIF. Die Prüfung erfolgt serverseitig vor dem Speichern der Asset-Metadaten; die maximale Dateigröße bleibt 10 MB.
- Rate-Limiting für Upload-URL (20/min/User) und Upload-Complete (30/min/User) über eine atomare PostgreSQL-Funktion. Zähler liegen in einem nicht exponierten `private`-Schema; Tabelle und RPC sind nur für `service_role` freigegeben. Bei Ausfall des Rate-Limit-Stores wird der Upload mit 503 geschlossen statt ungeschützt fortgesetzt.
- Neue Migration `${migrationPath}` wurde auf Supabase `jdtiwgwnxoslrmzewwwn` angewendet. Verifikation: Grenzwert-Test ergab `true, true, false` bei Limit 2; `anon` und `authenticated` haben keine EXECUTE-/Tabellenrechte, `service_role` hat die erforderlichen Rechte.
- Negative Tenant-Prüfung mit nicht zugehöriger User-ID: SELECT auf Content-Pieces des bestehenden Workspaces lieferte 0 Zeilen. OAuth-State-Replay-Test: erster atomarer Consume erfolgreich, zweiter Consume lieferte 0 aktualisierte Zeilen.
- `.env.example` enthält jetzt `META_REDIRECT_URI=https://re4ct.app/api/social/meta/callback`. Die entsprechende Variable muss in den Vercel-Umgebungen gesetzt sein; vorhandene Vercel-Variablen wurden nicht ausgelesen oder verändert.
- Build/Typecheck und Vercel-Preview für diesen Implementierungsstand: **noch ausstehend**. Nach dem Build dieses Handover erneut mit tatsächlichem Ergebnis aktualisieren.
- Kein Merge nach `main` und kein Production-Deployment ausgelöst. Passwort-Leak-Schutz bleibt wie gewünscht zur späteren manuellen Aktivierung offen.

## Supabase Security Hardening – 15.12.2026

- Production-Supabase-Projekt `jdtiwgwnxoslrmzewwwn`: zwei versionierte Security-Migrationen erfolgreich angewendet:
  - `20261215053530_security_hardening_anon_rpc_and_table_grants`
  - `20261215053557_restrict_trigger_function_execution`
- `anon` hat keine EXECUTE-Rechte mehr auf `create_workspace_with_owner`, `has_workspace_role`, `is_workspace_member` und `save_brand_kit`. `authenticated` und `service_role` behalten die benötigten Rechte.
- Die SECURITY DEFINER-Helfer bleiben für `authenticated` ausführbar, weil sie in bestehenden Workspace-/Brand-RLS-Policies verwendet werden. Die Funktionskörper binden den angefragten User an `auth.uid()`; `search_path` ist leer. `create_workspace_with_owner` und `save_brand_kit` prüfen ebenfalls Authentifizierung und Workspace-Rolle.
- `anon`-Tabellenrechte auf `content_pieces`, `content_piece_targets` und `content_media_assets` vollständig widerrufen. Vorhandene Workspace-RLS-Policies und authenticated-Rechte bleiben erhalten.
- `public.set_updated_at()` erhält festen leeren `search_path` und ist nicht mehr direkt durch PUBLIC/anon/authenticated/service_role ausführbar; Trigger bleiben Datenbank-intern.
- Nachprüfung per SQL: anon EXECUTE auf den vier RPCs = false; authenticated/service_role = true. anon SELECT/INSERT/UPDATE/DELETE auf den drei Content-Tabellen = false; authenticated-Zugriffe bleiben vorhanden.
- Supabase Security Advisor nach Fix: keine anon SECURITY DEFINER Findings und kein mutable-search_path Finding mehr. Erwartete Warnung bleibt für die vier SECURITY DEFINER-Funktionen gegenüber authenticated, da diese bewusst für RPCs bzw. RLS genutzt werden. Drei Info-Findings „RLS enabled, no policy“ bleiben für `content_piece_publications`, `social_account_tokens`, `social_oauth_states`; sie sind absichtlich service_role-only und haben keine anon/authenticated Tabellenrechte.
- Noch offen: Supabase Auth „Leaked Password Protection“ ist deaktiviert. Diese Auth-Einstellung ist nicht per SQL-Migration änderbar und muss im Supabase Dashboard unter Authentication / Security and Protection aktiviert werden. Advisor-Dokumentation: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- Vercel Preview für Code-Commit `1c91a194bdab6973432a5550a43348c611100c83`: Deployment `dpl_vdWGTXAry4DCh278c26HNdY3idWq` ist **READY**. Next.js 16.5.1 kompiliert erfolgreich, TypeScript erfolgreich (3,9s), 25/25 statische Seiten generiert; Build abgeschlossen in 12s. Nur nicht-blockierende npm-Warnungen (`cache-dir`, Install-Scripts für `@parcel/watcher` und `@swc/core`). Preview: https://re4ct-ao0l1shk8-grospitz-wreck-its-projects.vercel.app
- Kein Merge nach main und kein Production-App-Deployment ausgelöst.
- Security-Migrationen liegen im Feature-Branch `feat/supabase-security-hardening`; Basis ist `e775a00292af906ce1cf0155fa17b5b348db592e`.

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

### Deployment-Abschluss Desktop-Grid
- `dpl_E7kKDM1ctL7XKPRigynAp3GbQe5W` bestätigt READY auf Production. Next.js compile und TypeScript erfolgreich, 25/25 statische Seiten; Build completed in 13s.
- Der reine Doku-Folgecommit hält diesen Status fest; Produktionscode bleibt `2107ce0`.


## Content Studio – Desktop-Grid wiederhergestellt (14.12.2026)
- Nutzerfeedback anhand Screenshot: Desktop fiel nach vorherigem Umbau wieder in eine einspaltige Vollbreiten-Form zurück. Ursache: `form`-Element hatte `className="w-full min-w-0"`; die bisherigen `xl:col-start-*` Klassen der Kinder konnten ohne Grid nicht greifen.
- Commit `2107ce00f2129237afa053b03a4601e107187106` (`fix: restore two-column desktop content studio`) stellt das responsive Grid wieder her.
- Ab `xl`: linke Spalte `minmax(0,1fr)`, rechte Preview-Spalte `minmax(520px,620px)`; ab `2xl` rechte Spalte `minmax(580px,720px)`. Gap ab 2xl 24px.
- Content, Zielkonten und Brand Context bleiben links in Zeilen 1–3. Preview, Planung und ergänzende Preview-Infos sind rechts in derselben Spalte.
- Preview-Spalte ab `xl` sticky mit `top:84px`, am Mobile weiterhin normale einspaltige Reihenfolge. Keine Formularfelder aus dem Submit entfernt.
- Vercel Production Deployment `dpl_E7kKDM1ctL7XKPRigynAp3GbQe5W` für Commit `2107ce0`: **READY**. Next.js compile, TypeScript und 25/25 statische Seiten erfolgreich; Build completed in 13s. Alias `https://re4ct.app`.
- Visuelle Abnahme nach Deployment: Desktop-Browserbreite 1440/1920 und Mobile weiterhin offen.


### Finaler Production-Build erfolgreich (14.12.2026)
- Korrigierter Code-Commit `961af2a1c374b095f5f912f26e900a461bbb4a5f` (`fix: use available rotate handle icon`) ist **Production READY**.
- Vercel Deployment `dpl_Dpm9cKkZvdBGTj3GoUejjn2KDb9q` – **READY**, Aliases `https://re4ct.app` und `https://re4ct.vercel.app`.
- Next.js 16.5.1: Compile erfolgreich; TypeScript erfolgreich; 25/25 statische Seiten generiert; Deployment completed.
- Die zwei vorangegangenen Buildfehler sind behoben: zuerst fehlende `X`-/Rotate-Imports, danach nicht verfügbares `RotateCw` durch vorhandenes `ArrowClockwise` ersetzt.
- Handover/Manifest-Änderungen wurden anschließend als reine Dokumentations-Commits ergänzt. Der Production-Code stammt unverändert aus `961af2a`.
- Echte iPhone-/Desktop-Interaktion ist weiterhin nicht getestet. Ein erfolgreiches Build ersetzt keine UX-Abnahme.


### Nachfix Icon-Export (14.12.2026)
- Commit `f4d390f` ergänzte `X` und `RotateCw`, der Vercel-Build zeigte danach, dass `RotateCw` in der installierten `@phosphor-icons/react`-Version nicht exportiert wird.
- Commit `961af2a1c374b095f5f912f26e900a461bbb4a5f` ersetzt `RotateCw` durch das bereits vorhandene `ArrowClockwise`.
- Production Deployment `dpl_Dpm9cKkZvdBGTj3GoUejjn2KDb9q` für `961af2a` ist beim letzten Abruf noch `BUILDING`; Events/TypeScript-Ergebnis noch nicht verfügbar.
- Nächster Schritt: Deploymentstatus prüfen. Erst bei READY und grüner TypeScript-/Next-Buildmeldung Produktion als ausgeliefert dokumentieren.


## Content Studio – Ein-Schritt-Korrektur Canvas / Gesten (14.12.2026)
- Code-Commit `23c8e983814767c74e9cbd7e05fb4fe5f980d837` (`feat: unify canvas controls and image transforms`) und Import-Fix `f4d390f52de6c521d502ce772463f0cd31683445` (`fix: import canvas inspector icons`) auf `main`.
- `src/components/workspace/content-studio.tsx`: altes schmales Desktop-Grid entfernt; Canvas-/Preview-Container kann jetzt bis 1080 px wachsen und das Preview-Aside bis 1320 px.
- Dauerhafter Desktop-Block mit separaten Zoom-/Drehreglern entfernt. Als kleine Aktionen bleiben Bild zurücksetzen und Bild löschen.
- Werkzeug-Einstieg unter der Canvas auf eine kompakte Leiste mit Text, Sticker, CTA, Pixel, Undo/Redo und Inspector-Button reduziert. Das bisherige vollständige Panel wird in einem schließbaren Sheet/Modal gezeigt, das auch über Tap/Klick auf den Backdrop schließt.
- Bildtransformation (Größe/Drehung) ist nun ebenfalls im Inspector vorhanden. Direkte Bildmanipulation ist auf Ein-Finger-Drag und Zwei-Finger-Scale/Rotate ausgerichtet; pro zusammenhängender Bildgeste wird ein Undo-Snapshot angelegt, nicht pro Pointermove.
- Layer-Gesten setzen beim Pointer-Down den aktiven Target-Kontext; neu angelegte Layer öffnen den Inspector mit passendem Ziel.
- Drehgriff für selektierte Layer wurde mit farbigem Griff und sichtbarem Verbindungssteg neu positioniert. (Die Bildrotation nutzt weiterhin Zwei-Finger-Geste bzw. Inspector-Regler.)
- WICHTIG: Das ist ein erster, gezielter Korrekturschritt. Pixel-Preview/Export sind noch nicht vereinheitlicht. Echte SVG-Sticker-Sammlung noch nicht eingebunden. Mobile-/Desktop-Visuelltest fehlt.

### Build-/Deploymentstatus dieses Commits
- Erster Vercel Production Build `dpl_AzdcZZwPXoQWhi33CuGmsRsimZJy` für `23c8e98` schlug im TypeScript-Check fehl: fehlende Icon-Imports `RotateCw` und `X`. Kompilierung war erfolgreich.
- Korrekturcommit `f4d390f52de6c521d502ce772463f0cd31683445` ergänzt beide Imports. Folge-Deployment `dpl_CCFk2kdwpbufnkQAxz6JDuVNctmz` ist beim letzten Check noch `BUILDING`; TypeScript-/Build-Ergebnis noch offen.
- Build-Logs bisher nur: Repository geklont, Cache wiederhergestellt, `vercel build` gestartet, Abhängigkeiten installieren. Eine erfolgreiche Next.js-/TypeScript-Buildmeldung lag zum Dokumentationszeitpunkt noch nicht vor.
- Daher KEINE erfolgreiche Build-/Production-Abnahme behaupten. Bei nächster Session Deploymentstatus/Buildlogs zuerst kontrollieren.
- Nächste Tests: Desktop 1440/1920, iPhone Safari; eine Werkzeugleiste, Bilddrag, Zwei-Finger-Scale/Rotate, Elementdrag, Resize/Rotate-Griff, gesperrte Layer, Undo/Redo, Inspector-Schließen per X/Backdrop, Speichern/Wiederöffnen.
- Danach separater Render-Fix für Pixel-Preview/Export mit tatsächlichem Bildausschnitt. Nicht den CSS-Mosaik-Platzhalter als fertige Pixelierung behandeln.

# re4ct – Handover
**Aktualisiert:** 14.12.2026 · Repository `grospitz-wreck-it/re4ct` · Branch `main`

## Aktueller Ausgangspunkt
- Git-Head: `7d53b1344831c218422607ac07b4d312d3e58127` (`docs: specify responsive canvas-first editor layout`).
- Production Vercel deployment: `dpl_76Gtc8tM3yKmW6hoFbJfVHcupyNh` READY, Aliases `https://re4ct.app` und `https://re4ct.vercel.app`.
- Maßgebliche Manifestdatei: `docs/DEVELOPMENT-MANIFEST.md`; UX-Ergänzung Version 2.3.
- Letzte Code-Implementierung am Studio ist Commit `83571f1` (vorher `89e11d0`). Vorschau und Toolbar wurden neu angeordnet; die Vorschau ist aber weiterhin im alten Formular-Grid mit 560–640px Deckelung. Die folgenden Korrekturen müssen als nächster zusammenhängender Arbeitsblock umgesetzt werden.

## Aktueller Ist-Zustand / bestätigte Codebefunde
- `src/components/workspace/content-studio.tsx` ist die zentrale Editor-Datei (ca. 57 KB) und enthält State, Pointer-Interaktionen, Formular, Canvas und Export.
- `src/components/workspace/canvas-effects-panel.tsx` enthält ein eigenes großes Panel mit Add-Buttons, Undo/Redo, Layerliste, Auge/Schloss, Eigenschaften, CTA-Formen, Sticker-Symbolen und Bildlook-Reglern.
- Der Content-Editor steht in der ersten Grid-Spalte; die Preview steht in der zweiten `aside`-Spalte. Der Code setzt `xl:grid-cols-[minmax(0,1fr)_minmax(480px,560px)]` und `2xl:grid-cols-[minmax(0,1fr)_minmax(540px,640px)]`. Damit wird die Canvas nicht zur dominanten Arbeitsfläche.
- Unter der Canvas werden noch einmal vier Add-Buttons gerendert und darunter das gesamte `CanvasEffectsPanel` eingeblendet. Das Panel erscheint inline unter dem Motiv statt als kompakter, kontextbezogener Inspector.
- Zusätzlich existiert ein permanenter Desktop-Block „Bild bearbeiten“ mit Zoom- und Drehreglern (`hidden sm:block`). Das dupliziert Gesten und vergrößert die Oberfläche.
- Die Layer verwenden eigene Pointer-Handler. Bildgesten liegen auf einem separaten `pointerDown/pointerMove/pointerUp`-Pfad. Historie/Checkpointing muss bei zusammenhängenden Gesten sauber einmal pro Geste stattfinden und nicht pro Pointermove.
- Pixel-Preview rendert aktuell nur eine dunkle Overlay-Fläche mit `repeating-conic-gradient`/Linien; Export downsampled dagegen den tatsächlichen Ausschnitt des gerenderten Bildes. Dies ist ein echter Preview-/Export-Widerspruch.
- Gesperrte Ebenen haben Eye/Lock Controls im Panel. CTA-Formen sind bereits modelliert (`pill`, `rounded`, `rect`, `outline`, `flag`, `circle`); bestehende Implementierung erhalten.
- Sticker sind derzeit Zeichen aus einer Symbolpalette, keine echte kuratierte SVG-Bibliothek. Externe Sammlung erst nach Lizenzprüfung lokal einbinden.
- Image-Filter und Layer werden in `canvas_document` gespeichert; `canvas_document` Version 3, maximal 10 Medien und 40 Overlay-Layer serverseitig.
- Bestehender Publishing-/Export-Flow rendert Slides clientseitig und speichert Veröffentlichungsversionen in Supabase Storage. Den Workflow nicht durch reines UI-Refactoring beeinträchtigen.

## Letzter Arbeitsblock – Responsive Canvas Layout (14.12.2026)
- `89e11d0`: Vorschau vor Formular im mobilen Flow, Toolbar zusammengeführt, große Desktop-Preview-Spalte.
- `83571f1`: Build-Fix für obsolete Add-on-Menü-Referenzen.
- `7d53b13`: Dokumentationskorrektur und Layout-Anforderungen.
- Vercel Production `dpl_76Gtc8tM3yKmW6hoFbJfVHcupyNh` ist READY.
- Nutzerfeedback: Desktop ist ebenfalls nicht gut. Beide Ansichten bleiben zu formularlastig, Preview zu klein, Werkzeuge überladen. Nächste Implementierung soll die Canvas-first-Arbeitsweise konsequent einführen.

## Verbindlicher nächster Arbeitsblock
1. Studio in drei klare Modi/Tabs gliedern: **Design**, **Text**, **Planen** (kein Seitenwechsel; ein Content-Piece).
2. Im Design-Modus die Canvas breit und zentral rendern. Formularspalte darf dort nicht parallel den Hauptplatz verbrauchen.
3. Toolbar direkt an der Canvas mit nur Text, Sticker, CTA, Pixel, Undo/Redo und Inspector/Layers Trigger. Keine zweite zusätzliche Werkzeugleiste.
4. Vollständiges Eigenschaften-/Ebenenpanel in ein schließbares Bottom Sheet auf Mobile und ein kompaktes Inspector-Panel/Popover auf Desktop verschieben. Layerliste und Einstellungen nicht dauerhaft unter dem Bild zeigen.
5. Alte Desktop-Zoom-/Drehregler entfernen. Bildmanipulation über Maus-/Touch-Gesten; optional nur Reset- und Delete-Aktionen als Buttons.
6. Gesten stabilisieren: Begin checkpoint einmal beim pointer-down, State-Updates während der Bewegung ohne History-Push, finalen State beim pointer-up erhalten; Zwei-Finger-Bildgeste muss Zoom und Rotation zuverlässig liefern. Layer-Sperren respektieren.
7. Pixel-Preview technisch korrigieren: tatsächliche Bildpixel aus dem aktiven Bildbereich anhand der Bild-/Layer-Transform-Geometrie rendern. Nicht nur CSS-Raster. Export- und Preview-Geometrie angleichen und Einschränkungen nicht verschleiern.
8. Desktop-Breite bei 1440/1920 und Mobile Safe Areas prüfen. Text/Targets/Brand/Planning weiterhin zugänglich und responsive.
9. `docs/HANDOVER.md` aktualisieren; keine Build-/Deploy-Erfolge erfinden. Nach jedem Build die tatsächlichen Befehle und Ergebnisse eintragen.

## Dateien
- `src/components/workspace/content-studio.tsx`
- `src/components/workspace/canvas-effects-panel.tsx`
- `docs/DEVELOPMENT-MANIFEST.md`
- `docs/HANDOVER.md`

## Checks und Befehle
`package.json` Scripts: `npm run lint`, `npm run typecheck`, `npm run build`. Dependencies: Next.js 16.5.1, React 19.3.1, TypeScript 5, Tailwind v4. No added dependency is currently needed.

## Nicht tun
- Keine neue Feature-Branch für kleine Studio-Iterationen.
- Keine Commits/Pushes/Deployments ohne passenden Auftrag.
- Keine neuen Canvas-Dependencies, bevor ein begrenzter Prototyp validiert ist.
- Publishing-Worker, Supabase-Policies und Social API nicht anfassen, solange der Editor-Umbau sie nicht benötigt.

---

## AI Skills Foundation – Build-Abschluss 15.12.2026

- Implementiert auf `feat/re4ct-skills-foundation`, Code-Commit `6db7a447565a9b24c488fd4e4de93f77da5bcf85`.
- Neue Dateien: `src/lib/ai/types.ts`, `src/lib/ai/skills.ts`, `src/lib/ai/provider.ts`, `src/app/api/ai/generate/route.ts`, `src/lib/ai/README.md`.
- Drei Skills: `content-creator` (strukturierter Entwurf), `platform-adapter` (Varianten je Plattform), `creative-critic` (redaktionelle Prüfung mit ausdrücklich heuristischen Scores).
- Provider-Adapter unterstützen Cloudflare Workers AI, Gemini und OpenAI Chat Completions. Auswahl explizit über `AI_PROVIDER`, Standard Cloudflare. Kein stiller Fallback. Provider-Aufrufe nur serverseitig.
- API `POST /api/ai/generate`: Authentifizierung, Workspace-Mitgliedschaft, owner/admin/editor-Rollenprüfung, Rate-Limit 10 Anfragen/User/Minute, Eingabe- und Kontextlängen begrenzt. Antworten sind Vorschläge; kein Speichern, Planen oder Veröffentlichen.
- `.env.example` ergänzt um Provider-Konfiguration. Keine neuen Dependencies und keine DB-Migration.
- Vercel Preview Deployment `dpl_A3TYFEahRYKmBaGRKVS1ZwkCp28g` für Commit `6db7a44` ist **READY**: https://re4ct-1wk6derey-grospitz-wreck-its-projects.vercel.app
- Build-Logs: Next.js 16.5.1/Turbopack kompiliert erfolgreich; TypeScript abgeschlossen in 8,3s; 26/26 statische Seiten generiert; Build Completed in 18s; Deployment completed. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts (`@parcel/watcher`, `@swc/core`) waren nicht blockierend.
- `npm run lint` wurde nicht separat ausgeführt. Kein Live-KI-Aufruf getestet: Provider-Credentials/Model-Konfiguration wurden nicht geprüft oder verändert. API-/Prompt-/Output-E2E und Studio-UI-Integration stehen noch aus.
- Nächster Schritt: Provider-Credentials in Vercel bewusst auswählen/konfigurieren, dann geschützten API-Endpunkt mit einem echten Provider testen; danach den ersten Skill im Content Studio als Vorschlag integrieren. Kein Merge nach `main`, kein Production-Deploy.


---

## AI Wizard – UI-Testintegration (15.12.2026)

- Floating CTA „Wizard“ mit Zauberstab ist im authentifizierten Workspace-Layout eingebunden und öffnet ein responsives Modal auf re4ct-Designbasis.
- Das Modal stellt die drei vorhandenen Skills bereit: Content Creator, Platform Adapter und Creative Critic. Es ruft POST /api/ai/generate same-origin mit bestehender Supabase-Session auf; keine Provider-Secrets im Client.
- Ladezustand, 55-Sekunden-Timeout, HTTP-/Auth-/Rate-Limit-/Provider-Fehler und Netzwerkfehler werden im Modal sichtbar. Erfolgsantworten werden formatiert angezeigt; Content-Creator-Ergebnis mit Hook, Caption, CTA und Hashtags. JSON kann kopiert werden.
- Keine Speicherung, Übernahme ins Content-Piece oder Veröffentlichung; der Wizard ist zunächst ein Test-/Vorschlagswerkzeug.
- Neue Datei: src/components/workspace/ai-wizard.tsx. Workspace-Layout bindet den Floating Wizard ein. Keine DB-Migration und keine neuen Dependencies (Radix Dialog und Phosphor Icons bereits vorhanden).
- Prüfungen: noch nicht ausgeführt. GitHub-Änderung erstellt einen einzelnen Commit; Vercel-Deploymentstatus nach Commit prüfen. Vor Freigabe müssen npm run lint, npm run typecheck und npm run build erfolgreich sein. Anschließend echte UI-Anfrage mit aktivem Provider testen.
- Nächster Schritt: Build-/Typecheck-Ergebnis prüfen, Wizard in Production visuell testen, Provider-Aufruf verifizieren und danach den ersten KI-Entwurf als bewusst bestätigbaren Vorschlag in den Content-Studio-Flow integrieren.


---

## Cloudflare-AI-Fehlerdiagnose (15.12.2026)

- Provider-Adapter liest strukturierte Fehlerantworten statt Upstream-HTTP-Fehler pauschal zu verwerfen. Ein typisierter AiProviderError transportiert Provider, Modell, Upstream-HTTP-Status und – falls vorhanden – den Provider-Fehlercode.
- API protokolliert ausschließlich Provider, Modell, Upstream-Status und Fehlercode; keine Tokens, Prompts oder vollständigen Provider-Antworten. Die API liefert eine begrenzte Diagnose an den Wizard und ordnet 401/403, 404, 429 und 5xx verständlichen Hinweisen zu.
- Wizard zeigt neben dem eigenen HTTP-Status den Cloudflare-Upstream-Status, Provider, Modell und Fehlercode.
- Cloudflare-Token-Berechtigungen wurden anhand des Nutzer-Screenshots geprüft: Workers AI Read und Edit sind vorhanden. Damit ist ein einfacher Berechtigungsfehler weniger wahrscheinlich, aber nicht ausgeschlossen (z. B. falscher/alter Token in Vercel).
- Codeänderung noch nicht gebaut oder live getestet. Nach Commit Vercel-Build prüfen und anschließend einen KI-Aufruf ausführen; erst dann ist die eigentliche Fehlerursache belegt.
- Sicherheitsgrenze: keine Ausgabe von Tokenwerten, Authorization-Headern, Prompts oder vollständigen Upstream-Fehler-Bodies.


---

## Cloudflare-Modellwechsel nach 410/5028 (15.12.2026)

- Ursache bestätigt: Cloudflare Workers AI hat für `@cf/meta/llama-3.1-8b-instruct` HTTP 410 / internen Fehlercode 5028 geliefert. Cloudflare kennzeichnet damit ein zum 30.05.2026 abgekündigtes Modell.
- Standardmodell im Provider-Adapter und in `.env.example` auf `@cf/google/gemma-4-26b-a4b-it` umgestellt. Cloudflare empfiehlt dieses Modell als kleineren Ersatz; Modellseite bestätigt Text Generation und OpenAI-kompatible Chat Completions. Dokumentierter Preis: $0.10/M Input- und $0.30/M Output-Tokens.
- Vercel-Umgebungsvariable `CLOUDFLARE_AI_MODEL` war nicht gesetzt; deshalb greift der Code-Default. Bestehende Zugangsdaten/Secrets bleiben unverändert.
- Nächster Schritt: Production-Build READY abwarten und einen echten Wizard-Aufruf ausführen. Erst dieser Test bestätigt die Modellkompatibilität und die strukturierte JSON-Ausgabe im konkreten Prompt.
- Quellen: Cloudflare Workers AI Errors (5028 = deprecated model / HTTP 410); Cloudflare model deprecation changelog; Gemma 4 model page.


## Cloudflare JSON-Modus für AI Wizard (15.12.2026)

- Nach erfolgreichem Modellwechsel meldete der Wizard einen neuen Fehler: „invalid structured response“ (HTTP 502). Das ist kein nachgewiesener Upstream-HTTP-502, sondern der lokale JSON-Parse-Fehler im API-Handler.
- Cloudflare-Aufruf fordert jetzt explizit `response_format: { type: 'json_object' }` an. Das ist Cloudflares dokumentierter JSON-Modus; Gemma 4 führt `json_object` in der Modell-API-Spezifikation.
- Parser toleriert zusätzlich einen umschließenden Markdown-Codeblock bzw. begleitenden Text vor/nach dem ersten JSON-Objekt. Ungültige Antworten werden nur mit Skill, Provider, Modell, Antwortlänge und JSON-Anfangsindikator protokolliert – niemals mit Prompt oder Antwortinhalt.
- Die Antwort bleibt weiterhin eine ungespeicherte, nicht veröffentlichte Empfehlung. Die drei Skill-Ausgabestrukturen werden nicht verändert.
- Build-/Live-KI-Test nach Commit noch ausstehend. JSON-Modus ist eine Formatvorgabe, keine Garantie für semantische Schema-Validität; API-UI-Abnahme mit allen drei Skills bleibt erforderlich.
- Quelle: Cloudflare Workers AI JSON Mode und Gemma 4 Modell-API-Spezifikation.


### Build-Nachtrag – Syntaxkorrektur (15.12.2026)
- Der erste Build des JSON-Modus-Patches schlug mit „Unterminated template“ in `src/lib/ai/provider.ts` fehl. Ursache war ein fehlerhaft escaptes Template-Literal in der URL-Zusammensetzung.
- URL-Erzeugung auf String-Konkatenation umgestellt; keine Änderung an Provider-Konfiguration oder Secrets.
- Folge-Build für den Korrekturcommit läuft/steht aus. Bis READY wird die KI-Funktion nicht als repariert oder live bestätigt.


### Finaler Build-Abschluss – JSON-Modus (15.12.2026)
- Korrekturcommit `140802eed38f6ce8694709cde52cd6c41d9afc86` ist auf Production **READY**: Deployment `dpl_HZ9j8gEeCRwpNzuwEfkX9LFUhr14`, Aliases `https://re4ct.app` und `https://re4ct.vercel.app`.
- Build-Logs: Next.js 16.5.1/Turbopack kompiliert erfolgreich in 818ms; TypeScript abgeschlossen in 5,4s; 26/26 statische Seiten generiert; Build Completed in 16s; Deployment completed.
- Ein zwischenzeitlicher Build des vorherigen Zwischencommits schlug wegen „Unterminated template“ fehl; die URL-Zusammensetzung wurde danach korrigiert. Der finale Build des Korrekturcommits ist erfolgreich.
- Keine separate lokale Lint-Ausführung. Echter Live-KI-Aufruf nach Deployment noch nicht bestätigt; Nutzerabnahme des Wizards bleibt offen.

### Build-Nachtrag – Aktionsleiste (15.12.2026)
- Code-Commit ad5a94b38a3cfc439b3ee95fc994ff75ec64e3b0: Vercel-Build hat Next.js 16.5.1/Turbopack erfolgreich kompiliert (950ms), TypeScript erfolgreich abgeschlossen (3,6s), 26/26 statische Seiten generiert; Build Completed in 14s. Deployment `dpl_7krGCEgeEdxpLkksWA1YcQgdcdda` hat den Build abgeschlossen; Status beim letzten Abruf noch BUILDING während „Deploying outputs…“.
- Build-Warnungen zu npm `cache-dir` und nicht freigegebenen Install-Scripts sind nicht blockierend. Keine separate Lint-Ausführung.
- Nachfolgender Dokumentationscommit `9e181caf741b37379f1edcd4ba1b894b2b577bfa` löst einen weiteren Production-Build aus; finalen READY-Status für diesen neuesten Commit noch prüfen.


## KI-Wizard → gestalteter Content-Editor-Entwurf (15.12.2026)

- Erwarteter Workflow umgesetzt: Der Skill `content-creator` liefert neben Hook, Caption, CTA und Hashtags jetzt eine strukturierte Designbeschreibung (Format, Headline, Subline, Overlay-Position, Akzent-/Textfarbe, Schriftfamilie und Bildlook).
- Neuer authentifizierter Endpoint `POST/PATCH /api/ai/draft`: legt einen Entwurf im Workspace an und speichert das Canvas-Dokument. Zugriff ist auf Workspace-Mitglieder mit owner/admin/editor-Rolle begrenzt; Format, Canvas-Layer, Farben, Textlängen und Bildzuordnung werden serverseitig validiert. Der neueste Workspace-Brand-Kit-Eintrag wird als Marke zugewiesen.
- Wizard-Flow für `content-creator`: generiert den Inhalt, legt den Draft an, lädt angehängte Fotos über die bestehende R2-Upload-URL-/Complete-Pipeline in die Content-Medienverwaltung hoch, ergänzt Canvas-Bildelemente und gestaltete Text-/CTA-Layer und navigiert anschließend direkt zu `/workspace/studio?id=...`. Mehrere Bilder werden als Carousel angelegt. Der Entwurf bleibt `draft`; es wird nichts geplant oder veröffentlicht.
- Der Content-Editor nutzt seine bestehenden Canvas-Elemente, Bildlook-Presets, Formatwahl, Brand Kit und Bearbeitungsfunktionen. KI-Text und Foto-Layer sind nach dem Öffnen weiter editierbar.
- Teilweiser Foto-Upload wird kenntlich gemacht; der Editor zeigt dafür eine verständliche Meldung. Wizard-Clienttimeout für Generierung plus Medienupload auf 120 Sekunden erhöht.
- WICHTIGE GRENZE: Die angehängten Bilddateien werden gespeichert und im Canvas platziert, aber das aktuell verwendete Text-Completion-Providerinterface analysiert die Bildpixel NICHT multimodal. Die KI gestaltet also Text-Overlay und Bildlook passend zum Prompt, kennt aber den tatsächlichen Bildinhalt nicht. Für echte Bildanalyse ist ein eigener multimodaler Providerpfad (Bilddaten als Vision-Input) erforderlich.
- Andere Skills (`platform-adapter`, `creative-critic`) bleiben im bisherigen Ergebnisdialog und erstellen noch keinen Editor-Draft.
- Code-Commits auf `main`: `758f8d4` (Designschema im Skill), `9cd171f` (Draft-API), `99c29ca` (Wizard-Flow), `8c91ec8` (Hashtag-Sanitizing), `55b2808` (Upload-Fehlermeldung), `69f41c7` (Upload-Zeitbudget).
- Production-Deployment für finalen Code-Commit `69f41c7`: `dpl_DCF951AaEQeiwUafcYLd9xrBVPY9`, Status **READY**, Alias `https://re4ct.app`. Vercel-Build: Next.js compile erfolgreich (752ms), TypeScript erfolgreich (4,6s), 27/27 statische Seiten generiert, Build Completed in 13s. Keine separate lokale Lint-Ausführung.
- Nächste Abnahme: mit echtem Foto und Content-Brief im Wizard testen; prüfen, ob Foto im Editor erscheint, Bildlook und Layer stimmig sind, speichern/erneut öffnen funktioniert und Carousel bei mehreren Bildern korrekt geladen wird. Zusätzlich echte Bildanalyse separat planen.


## Teamverwaltung / Workspace-Einladungen (15.12.2026)

- Implementierungsstand auf Branch `feat/workspace-team`, ausgehend von `main` Commit `df9f4e26e0c7090f964408d2bfb24cd805447cae`.
- Bestehende `workspaces`- und `workspace_memberships`-Tabellen werden weiterverwendet; vorhandener Workspace und Owner bleiben erhalten.
- Neue Tabelle `workspace_invitations`: Einladungen für `admin` und `editor`, SHA-256-Token-Hash, Ablauf nach sieben Tagen, Widerruf und Annahmezeitpunkt. Kein Mailversand; Link wird nach Erstellung angezeigt und kann kopiert werden.
- Annahme nur nach Login mit exakt passender E-Mail-Adresse über `accept_workspace_invitation` RPC; Token ist einmalig und wird nicht im Klartext gespeichert.
- Teamverwaltung listet Mitglieder und offene Einladungen. Owner/Admin dürfen einladen und Einladungen widerrufen. Nur Owner darf Admins herabstufen/entfernen. Owner kann nicht über die Mitgliederliste verändert oder entfernt werden.
- Team ist in Desktop- und Mobile-Navigation verlinkt. UI enthält Owner/Admin/Editor; Viewer bleibt aus der UI ausgeschlossen.
- WICHTIG: Build und Supabase-Migration sind noch nicht ausgeführt. Vor Verwendung Migration anwenden und Preview-Build prüfen. Kein Merge nach main und kein Production-Deployment ohne explizite Freigabe.
- Offene technische Abnahme: E-Mail-Mailversand, mehrere Workspaces pro Nutzer / Workspace-Switcher, Ownership-Transfer und Workspace-Löschung sind nicht Teil dieses ersten Schnitts. Einladungs-URL-Basis nutzt `NEXT_PUBLIC_SITE_URL` mit Fallback auf `https://re4ct.app`.


### Build-Abschluss – Teamverwaltung Preview (15.12.2026)

- Finaler Branch-Commit `66503722a6152d2c4e958ccfe1addfc956e05fb9` auf `feat/workspace-team`.
- Vercel Preview Deployment `dpl_LZxarpbKyxiTJDgrKnAzYYCNUxb6` ist **READY**: Next.js 16.5.1/Turbopack Compile erfolgreich, TypeScript erfolgreich (9,4s), 31/31 statische Seiten generiert, Build Completed in 17s.
- Frühere Preview des ersten Zwischenstands `dpl_CTxVmWDDUG13qrXzXQngJKELj2cA` war ebenfalls READY; danach wurde der Einladungsannahme-Link aus dem geschützten Workspace-Routenbereich nach `/[locale]/invite/[token]` verlegt, damit nicht angemeldete Empfänger beim Login nicht den Tokenpfad verlieren. Finaler Build ist auf dem korrigierten Stand.
- Preview URL: `https://re4ct-50cd3v4w0-grospitz-wreck-its-projects.vercel.app`.
- Supabase-Migration wurde absichtlich NICHT auf Production angewendet. Ohne Migration funktionieren Datenbankoperationen der Teamseite noch nicht. Migration erst nach Review/Freigabe anwenden.
- Kein PR-Merge, kein Update von `main`, kein Production-Deployment. Keine echte E-Mail-Zustellung oder eingeladene Testperson geprüft; keine Browser-E2E-Abnahme durchgeführt.
- Nächste Schritte: SQL-Migration prüfen und kontrolliert anwenden; Preview mit echtem Owner/Admin/Editor-Konto testen; Einladung an eine passende E-Mail senden (Link manuell teilen), Ablauf/Widerruf/Einmalannahme testen; danach PR-Review und separate Freigabe für Merge/Production.


### Nachtrag – Auth-Weiterleitung und Preview-Link (15.12.2026)

- Einladungslinks zeigen jetzt auf den aktuellen Host (Preview bzw. Production), sofern `NEXT_PUBLIC_SITE_URL` nicht explizit gesetzt ist.
- Login, Registrierung und Supabase Auth Callback bewahren den sicheren lokalen `next`-Pfad. Damit bleibt der Einladungs-Token nach Login/E-Mail-Bestätigung erreichbar; externe Redirects (`//...`) werden verworfen.
- Finaler Code-Commit `8175c18cc5cd5c1679886a2b162e4af0bba55e6a`: Preview Deployment `dpl_BSsxfRNKBBqVrNk38MfBRVHinVVN` ist **READY**. Next.js 16.5.1/Turbopack Build und TypeScript erfolgreich; vorherige Deployments auf denselben Branch waren ebenfalls READY.
- Die Datenbankmigration ist weiterhin nur im Repository vorhanden und nicht auf Supabase Production angewendet. Runtime-Einladungstests stehen deshalb aus. Keine E-Mail-Zustellung, kein Browser-E2E-Test.


## Fix: Workspace-Einladungsformular / React #441 (15.12.2026)

- Nutzer meldet React #441 beim Erstellen eines Einladungslinks. Vercel Runtime-Log des Preview-Deployments `dpl_7JkChjS6vTuw4YHxPVkKdjCFA5jn` zeigt `POST /workspace/team` und den konkreten Serverfehler `Bitte gib eine gültige E-Mail-Adresse ein.` (Digest `1394564604`). React #441 ist hier nur die Produktions-Redaktion des Server-Action-Fehlers.
- Root Cause: Beide Formularfelder hatten keinen `name`-Attribut. `new FormData(form)` enthielt deshalb weder `email` noch `role`; die Server Action erhielt eine leere E-Mail.
- Fix in `src/components/workspace/team-manager.tsx`: `name="email"` und `name="role"` ergänzt. Der Client behandelt die neue Ergebnisunion `{success:false,error}` explizit.
- Fix in `src/app/[locale]/workspace/team/actions.ts`: Erwartbare Validierungs-/Duplikat-/Insertfehler werden als strukturierte Fehlerantwort zurückgegeben, statt die Server Action zu werfen und damit #441 auszulösen. Unvorhergesehene Auth-/Infrastrukturfehler bleiben serverseitig sichtbar; DB-Insertfehler werden mit Code protokolliert.
- Code-Commits: `5f2ef11ddf0f8e560365c767fbc0adc9cb95e10d` (Formularfelder) und `bd2055724f7c8fe59cb28225ff2884257dcc386b` (sichere Fehlerantworten), Branch `feat/workspace-team`.
- Vercel Preview Deployment `dpl_CSPU9gJeAGAM7BPFsTWZ5CRNGvbt` ist **READY**: Next.js 16.5.1/Turbopack Build abgeschlossen; Status READY. Preview: https://re4ct-dr7zn6q5o-grospitz-wreck-its-projects.vercel.app
- Der konkrete Runtime-Fehler ist durch Logs belegt und die Codekorrektur ist deployed. Ein echter erfolgreicher Einladungsdatensatz/Link wurde noch nicht live erstellt; dafür ist weiterhin die Supabase-Migration Voraussetzung. Migration nicht angewendet, kein Merge nach `main`, kein Production-Deployment.


## Workspace-Einladung: E-Mail-Validierung korrigiert (15.12.2026)

- Ursache des Fehlers „Bitte gib eine gültige E-Mail-Adresse ein“: Der Regex war doppelt maskiert (\\s und \\.) und prüfte dadurch Whitespace bzw. einen normalen Punkt in der Domain falsch.
- Korrektur in src/app/[locale]/workspace/team/actions.ts: Validator verwendet jetzt /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.
- Code-Commit: afc2175ccd97b7358a6f491b81de1ac5bee8eec5 (fix: correct workspace invitation email validation), Branch feat/workspace-team.
- Vercel Preview dpl_2nUMUhCQduL91eZfctjomoEjabyR ist READY: https://re4ct-2py8o0yqh-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1 Build erfolgreich; npm-Warnungen zu cache-dir und install-scripts blieben nicht-blockierend.
- Kein Mailversand im Rahmen des Fixes ausgelöst. Kein Merge nach main, kein Production-Deployment.
- Nächster Schritt: Einladung direkt in der Preview erneut mit einer gültigen E-Mail-Adresse erstellen und Zustellung/Annahme testen.


## 2026-12-15 – KI-Wizard: mobile Diktat / Bildbeschreibung

- Ausgangspunkt: `src/components/workspace/ai-wizard.tsx`.
- Problemursachen im bisherigen Ablauf:
  - Der Diktatmodus wechselte nach dem Briefing automatisch auf `visual`, bot aber keine sichtbare Möglichkeit, zurück zum Briefing zu wechseln.
  - Die Generieren-Schaltfläche und `run()` verlangten immer Text im Briefing-Feld. Ein allein ausgefüllter Bildprompt konnte deshalb nicht gestartet werden.
- Umsetzung auf Branch `fix/ai-wizard-mobile-dictation`:
  - Explizite Moduswahl „Text / Beitrag“ und „Bildbeschreibung“; Wechsel jederzeit möglich, beide Texteingaben bleiben erhalten.
  - Beim Wechsel während einer Aufnahme wird diese beendet, der Zielmodus aktualisiert und ein alter Mikrofonfehler zurückgesetzt.
  - Bildgenerierung kann auch dann gestartet werden, wenn nur die Bildbeschreibung ausgefüllt ist; der Bildprompt wird in diesem Fall als Eingabe für den KI-Aufruf verwendet.
  - Mikrofon-Button behält das Tap-to-toggle-Prinzip (einmal starten, erneut stoppen); `touch-manipulation` ergänzt.
- Code-Commit: `87bd20ed9d237463d733568e6423d4049bb0c5d1` – `fix(ai-wizard): stabilize mobile dictation modes`.
- Preview-Build: `dpl_DaEcXHz9GjRkELev6wp5q5F9u75a` – **READY**.
- Preview: https://re4ct-3jxrpx5cy-grospitz-wreck-its-projects.vercel.app
- Build: Next.js compile erfolgreich, TypeScript erfolgreich, 31/31 statische Seiten generiert.
- Noch offen: echte Aufnahme-/Transkriptionsprüfung auf iOS Safari und Android Chrome. Die SpeechRecognition-Verfügbarkeit und Berechtigungsdialoge bleiben browser-/betriebssystemabhängig; die UI-Moduswahl ist responsive, die Browser-Spracherkennung selbst wird nicht künstlich zwischen Desktop und Mobile unterschieden.
- Nächster Schritt: Preview auf einem Mobilgerät testen (Briefing diktieren, auf Bildbeschreibung wechseln, Bildprompt diktieren, zurückwechseln, nur mit Bildprompt generieren). Erst nach Abnahme nach `main` übernehmen.


## 2026-12-15 – KI-Wizard: ein dynamisches Promptfeld

- UI-Anpassung auf Basis des Feedbacks zum mobilen Umschalter:
  - Die getrennten Briefing- und Bildbeschreibung-Textareas wurden durch genau ein Textfeld ersetzt.
  - Der Feldinhalt, die Beschriftung und der Placeholder wechseln abhängig vom Modus.
  - Kompakter Umschalter direkt neben der Feldüberschrift: „Post“ mit Stift-Icon und „Bild“ mit Bild-Icon.
  - Beide Texte bleiben beim Moduswechsel im jeweiligen State erhalten; das Textfeld hat eine feste Höhe und springt nicht mehr.
  - Der große Umschalter im Mikrofonbereich wurde entfernt.
- Code-Commits:
  - `98cddc47b55df98381a47e001ded5c0b9b115297` – UI-Umstellung auf ein Promptfeld.
  - `d38418716319d6daed69bd55c64de0903fd30a7c` – JSX-Wrapper korrigiert.
- Der erste Build von Commit `98cddc4` schlug wegen eines übrig gebliebenen `</label>` fehl. Der Wrapper wurde korrigiert; der nachfolgende Preview-Build ist erfolgreich.
- Preview-Build: `dpl_AWGU1tweQkby4FPFCdqRSKY5AsWR` – **READY**.
- Preview: https://re4ct-2xtibam5d-grospitz-wreck-its-projects.vercel.app
- Noch offen: visuelle Prüfung auf echtem Mobilgerät und Test der Spracherkennung (iOS Safari / Android Chrome). Nicht nach `main` übernehmen, bevor der Nutzer die Preview abgenommen hat.


## 2026-12-15 – KI-Wizard: Fokus Content-Erstellung und Toggle unter Mikrofon

- Nutzerfeedback umgesetzt:
  - Bereich „Weitere KI-Funktionen“ vollständig entfernt.
  - Wizard ist auf Content-Erstellung fixiert; die Post-/Bild-Auswahl steuert nur noch das Ziel des einen Promptfelds.
  - Post/Bild-Toggle unterhalb des Mikrofon-/Aktion-Buttons mittig ausgerichtet.
  - Schwarze Toggle-Fläche, gelber aktiver Zustand, Stift- und Bild-Icon erhalten.
- Code-Commits:
  - `57eb9da23e6f96a5cffb2963c2982d9b267bb470` – UI-Bereinigung und Toggle-Positionierung.
  - `7b32d73329f48d949bce5563e91623a5d625cc7c` – TypeScript-Union-Typ für den fixierten Skill beibehalten.
- Der erste Build für `57eb9da` schlug fehl, da der auf einen Literalwert reduzierte Skill-Typ zwei vorhandene Bildgenerierungsvergleiche unzulässig machte. Die State-Typisierung wurde auf `SkillId` verbreitert, ohne einen Setter oder eine Auswahl weiterer Skills anzubieten.
- Korrigierter Preview-Build: `dpl_AaSk1rkakrV8BkTaW8KKeAkrJV2f` – **READY**.
- Preview: https://re4ct-bfyzxd6m4-grospitz-wreck-its-projects.vercel.app
- Noch offen: visueller Check auf Mobilgerät und echter Diktat-/Bildprompt-Test. Nicht nach `main` übernehmen, bevor der Nutzer die Preview abgenommen hat.


## 2026-12-15 – KI-Wizard: kompakter Medienbereich und Bild-Thumbs

- Entfernt:
  - Mikrofon-Hilfetext („Idee erzählen …“ / Listening-Hint).
  - Zeichenzähler.
  - Testmodus-/Rate-Limit-Fußzeile.
  - Alte Dateinamen-Chips.
- Bildanhänge erscheinen jetzt direkt unter dem Promptfeld als horizontale Reihe quadratischer 68-px-Thumbnails im Carousel-Stil des Content Editors.
- Thumbnail-Verhalten:
  - Tippen wählt ein Bild aus und zeigt oben rechts ein kleines rotes Papierkorb-Icon zum Entfernen.
  - Desktop: HTML5 Drag-and-drop zum Sortieren.
  - Touch: Long-press mit haptischem Feedback und anschließendem Ziehen zum Sortieren; horizontales Scrollen bleibt möglich.
  - Vorschau-URLs werden mit `URL.createObjectURL` erstellt und beim Wechsel der Dateiauswahl wieder freigegeben.
  - Maximal 10 Anhänge; Hinzufügen-Button wird bei Erreichen deaktiviert.
- Code-Commits:
  - `8343ab912879cf4528376fd5efe5d0c680d693b7` – erste Thumbnail-/Pointer-Implementierung.
  - `f299cbac1a64f05748547b97bd7a822b28845e78` – Thumbnail-Karten zugänglich gemacht; erster Build scheiterte noch an DragEvent-Typen.
  - `8466cd91616795bac8be5dced96e2b7533db0460` – DragEvent-Typen korrigiert.
  - `2f509849c903134ea082edfdec1b04d929fa1481` – Thumbnail-Reihe direkt unter das Promptfeld verschoben.
- Preview-Build: `dpl_DrHWyh3g18euvPpBMruQS46vDmKs` – **READY**.
- Preview: https://re4ct-ayt9temms-grospitz-wreck-its-projects.vercel.app
- Hinweis: Der pinke Stern-Button zum Ausführen der KI wurde beibehalten, weil er aktuell die einzige Aktion zum Starten der Content-Generierung ist. Vor einer Entfernung muss eine alternative Auslöseaktion festgelegt werden.
- Noch offen: Bildauswahl, Drag-Reihenfolge und Löschen auf iOS/Android praktisch testen. Nicht nach `main` übernehmen, bevor der Nutzer die Preview abgenommen hat.


### Nachtrag – doppelte Post/Bild-Auswahl entfernt

- Rückmeldung anhand des Screenshots: Gemeint war ausschließlich der zweite, redundante Post/Bild-Umschalter rechts in der Kopfzeile direkt über dem Textfeld.
- Dieser obere Umschalter wurde entfernt. Die Post/Bild-Auswahl unterhalb der Mikrofon-/Aktionstasten bleibt bestehen und steuert weiterhin den Eingabemodus.
- Commit: `525eb6e55bbadb0476c9acc65b9c8429e48a5692`.
- Preview-Build nach Änderung: `dpl_5m4HNw9wRDUqQQYxFNkDULdRkUDE` – **READY**.
- Preview: https://re4ct-kbpzxmz7e-grospitz-wreck-its-projects.vercel.app


### Wizard-Header – RE4CT AI WIZARD (2026-12-15)

- Header im KI-Wizard neu gestaltet und deutlich kompakter gemacht.
- Vorhandenes Asset `/brand/react-logo-icon.webp` links neben dem Titel eingebunden.
- Titel: `RE4CT AI WIZARD`, mittig zur Logo-Höhe ausgerichtet.
- Bisherige Badge-/Beschreibungstexte entfernt; Schließen-Button bleibt rechts.
- Dezente dunkle Fläche, feine gelb/pinke Akzentlinie und reduzierte Logo-Kachel.
- Code-Commit: `6e796d981dc394da2d7aa482175c0549bd0b581f`.
- Preview-Build: `dpl_CZk2eEEgj8vudPR8qYPFDfYgWXiY` – **READY**.
- Preview: https://re4ct-d69ali9c8-grospitz-wreck-its-projects.vercel.app
- Nächster Schritt: PR nach `main`; nach Merge Production-Deployment prüfen.


## 2026-12-15 – KI-Wizard: Diktat sicher dem ausgewählten Prompt zuordnen

- Ursache des fehlerhaften Befüllens:
  - Nach dem Ende einer Post-Aufnahme wechselte der Wizard automatisch in den Bildmodus.
  - Beim manuellen Stoppen wurde ebenfalls ein Moduswechsel ausgelöst.
  - Verspätete SpeechRecognition-Events konnten nach einem Wechsel noch den alten Prompt verändern.
  - Beim Absenden hatte der gespeicherte Post-Text Vorrang vor der aktuell ausgewählten Bildbeschreibung.
- Korrekturen:
  - Post-Aufnahmen bleiben im Post-Modus; Bild-Aufnahmen bleiben im Bild-Modus. Kein automatischer Wechsel mehr nach Stop oder Ende der Spracherkennung.
  - SpeechRecognition-Sitzungen erhalten eine fortlaufende ID. Ergebnisse einer verlassenen Sitzung werden nach einem Moduswechsel ignoriert.
  - Eine neue Aufnahme ersetzt den Text im gerade ausgewählten Feld. Der Text des jeweils anderen Modus bleibt erhalten.
  - Der KI-Aufruf verwendet ausschließlich den Prompt des aktuell ausgewählten Modus. Bildgenerierung wird nur im Modus „Bild“ ausgelöst.
  - Der Generieren-Button ist nur aktiv, wenn das aktuell ausgewählte Promptfeld Inhalt hat.
- Code-Commit: 16429971bec47e3a0ff2616339a3f63474113acf – fix(ai-wizard): route dictation to selected prompt mode.
- Build/Preview und echte Sprachtests stehen noch aus. Besonders iOS Safari und Android Chrome prüfen: Post diktieren/stoppen, Bildmodus wählen/diktieren, zurück zu Post wechseln und gezielt neu aufnehmen; jeweils kontrollieren, dass nur das aktive Feld überschrieben wird und der richtige Prompt abgesendet wird.
- Noch nicht nach main gemergt.


## 2026-12-15 – KI-Wizard: SpeechRecognition nach Moduswechsel sauber freigeben

- Regression aus dem vorherigen Diktat-Fix: Beim Wechsel von Post/Bild wurde die aktive Recognition-Instanz sofort aus `recognitionRef` entfernt, obwohl `recognition.stop()` asynchron beendet wird. Zusätzlich wurde die Session-ID erhöht, wodurch der alte `onend`-Handler die Instanz wegen der veralteten ID nicht mehr freigab. Ein erneuter Start traf dadurch auf eine noch laufende Browser-Recognition und schlug mit `InvalidStateError`/Startfehler fehl.
- Korrektur:
  - Die Recognition-Instanz bleibt bis zum tatsächlichen `onend`/ `onerror` in `recognitionRef` reserviert.
  - Ein Neustart wird blockiert, solange die vorherige Instanz noch beendet wird.
  - `onend` gibt die Instanz unabhängig von der Session-ID frei; die Session-ID schützt weiterhin vor verspäteten Transkript-Ergebnissen.
  - Beim absichtlichen Stoppen wird kein irreführender Berechtigungsfehler für `aborted` angezeigt.
- Code-Commit auf main: `98e59597e94141fce6df66f5e2da6606b9a3387a`.
- Production Deployment: `dpl_4CPUkmDCUxXqtH6H4efXmLxjhqtj` – **READY**.
- Live: https://re4ct.app
- Build: Next.js Build abgeschlossen; TypeScript und Routen-Generierung liefen erfolgreich.
- Noch zu prüfen: tatsächlicher Wechsel Post → Bild → Post und wiederholte Aufnahmen auf iOS Safari und Android Chrome. Build-READY bestätigt nur die Kompilierung, keinen Geräte-Mikrofontest.


## 2026-12-15 – KI-Wizard: Mikrofonstart nicht durch Permissions-API blockieren

- Nach der SpeechRecognition-Lifecycle-Korrektur meldete der Nutzer, dass keine Aufnahme-zu-Text-Funktion mehr startet.
- Weitere Schwachstelle: `startDictation()` hat bei `micPermission === 'denied'` vor dem Aufruf von `SpeechRecognition.start()` abgebrochen. Der Wert stammt aus `navigator.permissions.query({name:'microphone'})`; diese Permissions-Abfrage ist nicht in allen mobilen Browsern zuverlässig und kann einen veralteten Status liefern.
- Korrektur auf `main`:
  - Permissions-API-Status wird nicht mehr als Start-Gate verwendet.
  - Der Browser selbst entscheidet beim tatsächlichen `recognition.start()`, ob Mikrofonzugriff möglich ist, und liefert bei echter Verweigerung `not-allowed`/ `service-not-allowed`.
  - Nicht-abgebrochene Start-/Recognition-Fehler werden mit ihrem konkreten Code in der Browserkonsole protokolliert.
- Code-Commit: `e19daa712dd7f7a044d8447da85425e9570df548`.
- Production Deployment: `dpl_CAx2WvztYfHpwhxNPMLY5njtshkJ`; Build kompiliert erfolgreich, TypeScript und Routen-Generierung liefen durch, Deployment-Status zuletzt **BUILDING/Deploying outputs**.
- Nach Deployment READY: Live-Start testen. Geräte-/Browser-Mikrofontest ist weiterhin erforderlich; erfolgreicher Build allein bestätigt ihn nicht.


## AI Wizard – SpeechRecognition lifecycle stabilization (2026-12-15)

- User reported that dictation stopped working in both Post and Bild after the previous microphone lifecycle changes.
- Compared `src/components/workspace/ai-wizard.tsx` against pre-regression baseline `765532e`.
- Reworked only the SpeechRecognition lifecycle on main in commit `170a6d59dd8310e382045387b18eb48b01fee001`:
  - explicit idle/active/stopping phase held in a ref;
  - start/stop decisions use the phase rather than potentially stale React state;
  - `onstart` marks the session active;
  - only the currently owning recognition instance may release the ref or update listening UI state;
  - stale `onend`/`onerror` events cannot clear a newer session;
  - stop-in-progress disables the microphone button until the browser releases the instance;
  - the selected Post/Bild target is captured when recording starts; final transcript replaces only that field;
  - Permissions API remains advisory and is not used to block SpeechRecognition.
- Production build for code commit `170a6d59dd8310e382045387b18eb48b01fee001`: Next.js compile succeeded, TypeScript completed, 31/31 static pages generated, build output completed; deployment was still in output deployment at handover update time.
- Deployment ID: `dpl_CiQhGE1XGzA8xYoBLdsiCwx74r1d`.
- Important: no real-device/browser microphone E2E test has been performed from this environment. User confirmation on the actual device is still required; do not claim the regression is functionally resolved solely because the build passes.


## AI Wizard – Diktat: Ergebnisse nach stop() nicht mehr verwerfen (2026-12-15)

- Vergleich `765532e` (funktionierte) gegen `7c9a17b`: Der Lifecycle (neue Instanz pro Start, `recognitionRef` beim Stoppen sofort freigeben) ist inzwischen wieder identisch. Der eigentliche Unterschied war der Guard in `onresult`.
- Ursache der Regression: `stopDictation()` erhöhte die Session-ID und setzte `recognitionRef` auf `null`; `onresult` verwarf daraufhin jedes Ergebnis mit `recognitionRef.current!==recognition || sessionId!==current`. WebKit/iOS liefert das finale Transkript (`isFinal`) erst nach `stop()` – dadurch kam nie Text im Feld an. Das passt zeitlich zur zweiten Korrektur (`98e5959`, Session-ID beim Stoppen erhöht), nach der gar nichts mehr funktionierte.
- Änderung (nur Diktatlogik in `ai-wizard.tsx`):
  - Session-Zähler pro Ziel (`briefing`/`visual`), wird nur in `startDictation()` erhöht, nicht mehr beim Stoppen.
  - `onresult` verwirft nur Ergebnisse, wenn für dasselbe Ziel eine neuere Aufnahme gestartet wurde; Ergebnisse nach `stop()` landen weiterhin im beim Start festgehaltenen Feld.
  - `onerror`/`onend` prüfen weiter nur die Instanz (`recognitionRef.current===recognition`), damit alte Events den UI-Zustand einer neuen Aufnahme nicht ändern.
  - Unverändert: kein Auto-Wechsel, Überschreiben des gewählten Feldes, kein Permissions-API-Gate.
- Prüfung laut lokalem Claude-Commit `18b0640`: `tsc --noEmit` ohne Fehler; ESLint ohne neue Befunde (2 bestehende `set-state-in-effect`-Fehler im Permissions-Effekt). Voller `next build` lokal nicht möglich (Google-Fonts im Sandbox-Netz gesperrt) – Build-Check über Vercel.
- Offen: Test auf dem iPhone (Post aufnehmen → stoppen → Bild → aufnehmen → stoppen → zurück zu Post → erneut → Bild → erneut). Vercel READY bestätigt nur den Build.


## AI Wizard – Diktat: eine wiederverwendete Recognition-Instanz (2026-12-15)

- Befund vom iPhone: Nur die erste Aufnahme funktionierte (Post), die zweite nach dem Moduswechsel (Bild) nicht. Fehlercode lag nicht vor; ein `aborted` wurde bisher stillschweigend ignoriert.
- Vermutete Ursache (auf dem Gerät noch zu bestätigen): iOS/WebKit hat pro Seite nur einen Spracherkenner. Eine neu erzeugte Instanz wird abgebrochen, solange die vorherige nicht freigegeben ist.
- Änderung (nur Diktatlogik in `ai-wizard.tsx`):
  - Genau eine `SpeechRecognition`-Instanz wird angelegt und bei jeder Aufnahme wiederverwendet (`start()` erneut); Handler sind einmalig gebunden.
  - Die laufende Aufnahme (`dictationRef`: Ziel + Text) bleibt bis `onend` bestehen, damit der finale Text nach `stop()` im beim Start gewählten Feld landet.
  - Wird gestartet, bevor die vorige Aufnahme `end` gemeldet hat, wartet der Start auf `onend`; Fallback nach 1,5 s: Instanz verwerfen und neu erzeugen.
  - Wirft `start()`, wird die Instanz verworfen und beim nächsten Start neu erzeugt.
  - Diagnose: Bei „Aufnahme konnte nicht gestartet werden" wird der Fehlercode in Klammern angehängt (z. B. `(audio-capture)`); einzige sichtbare UI-Änderung, nach der Fehlersuche wieder entfernbar.
  - Unverändert: kein Auto-Wechsel, Überschreiben nur des gewählten Feldes, kein Permissions-API-Gate.
- Prüfung laut lokalem Patch: `tsc --noEmit` sauber, ESLint ohne neue Befunde. Vercel-Build und iPhone-Test stehen noch aus.

## AI Wizard – Diktat: Transkript aus allen Ergebnissen + temporäre Diagnose (2026-12-15)

- Befund nach v2 (`c2a2797`, deployt): Zweite Aufnahme (Bild) startet (Button pink), aber es erscheint kein Text.
- Änderung (nur Diktatlogik): `onresult` baut das Transkript aus allen Ergebnissen der laufenden Aufnahme (final und nicht final) statt nur aus `isFinal`-Ergebnissen; so hängt der Text nicht davon ab, dass WebKit Ergebnisse als final markiert. Live-Text erscheint zudem schon während der Aufnahme im gewählten Feld.
- TEMPORÄR: kleine Ereigniszeile unter dem Mikrofon (`micDebug`, z. B. `go-visual start audio speech R2/f0 stop R2/f1 end`). Zeigt, welche SpeechRecognition-Events iOS liefert. Nach erfolgreicher Geräteprüfung entfernen (State `micDebug`/`micDebugRef`, `dbg()`, Aufrufe, `<p>`-Zeile, `onaudiostart`/`onspeechstart` im Typ).
- Prüfung: `tsc --noEmit` sauber, ESLint ohne neue Befunde. Gerätetest steht aus.

## AI Wizard – Diktat: Post/Bild-Umschalter setzt Diktat komplett zurück (2026-12-15)

- Befund nach v3: Erste Aufnahme inkl. Live-Text funktioniert, zweite nicht. Idee des Nutzers: den Post/Bild-Umschalter als Reset nutzen.
- Änderung (nur Diktatlogik): `selectDictationStage()` ruft `resetDictation()` auf – wartende Starts werden verworfen, die Recognition-Instanz wird abgebrochen und freigegeben (Handler entfernt, `abort()`), `dictationRef` und `listening` werden zurückgesetzt. Die nächste Aufnahme legt eine frische Instanz an. Text geht dabei nicht verloren, da das Transkript live ins Feld geschrieben wird.
- Temporäre Diagnosezeile (`micDebug`) bleibt bis zur Geräteprüfung; sie zeigt jetzt zusätzlich `reset`.
- Gerätetest steht aus.

## AI Wizard – Diktat: Diagnose-Befunde vom iPhone und isolierter Test (2026-12-16)

### Belegte Befunde (Diagnosezeile)
- Chrome iOS: `… R1/f1 stop end go-visual start audio stop E:aborted end`
- Safari iOS (Post → Bild): `… R1/f0 stop R1/f1 end go-visual start audio stop E:aborted end`
- Safari iOS, zweite Aufnahme im selben Feld (ohne Moduswechsel): `… stop R1/f0 R1/f1 end go-briefing start audio stop E:aborted end`
- Desktop (Mac): Post/Bild-Aufnahme und Umschalten funktionieren reibungslos.

### Schlussfolgerungen
- Erste Aufnahme liefert Ergebnisse; `stop` und `end` kommen. Safari liefert das finale Ergebnis (`R1/f1`) erst nach `stop`.
- Zweite Aufnahme: `start()` wird ausgeführt, `start` und `audio` kommen, danach weder `speech` noch `R…`; Ende mit `E:aborted`, `end`.
- Damit ist die Hypothese „`onend` bleibt aus, Phase blockiert“ für dieses Fehlerbild widerlegt. Der Lifecycle-Umbau (v1–v6) setzte vermutlich nicht an der eigentlichen Fehlerstelle an.
- Kein Chrome-spezifisches Problem (Safari identisch), kein Problem des Post/Bild-Wechsels, kein Desktop-Problem.
- Offen/unbewiesen: ob WebKit selbst, die Freigabe des Audiostreams nach der ersten Aufnahme oder die Art des Neustarts verantwortlich ist.

### Isolierter Test (nur eine Variable)
- Zusätzliche Diagnose-Events in der Zeile: `audio-end`, `sound`, `sound-end`, `speech-end`. Sie zeigen, ob in der zweiten Aufnahme überhaupt Schall am Mikrofon ankommt (`sound`) und wann iOS das Audio beendet (`audio-end`). Zeile hält jetzt 26 statt 14 Einträge.
- Opt-in-Experiment per URL: `https://re4ct.app/?micmode=abort` beendet eine Aufnahme mit `abort()` statt `stop()` (Zeile zeigt dann `abort` statt `stop`). Ohne den Parameter bleibt das Verhalten unverändert (`stop`). Das Live-Transkript steht bereits im Feld, der Text geht nicht verloren.
- Testablauf: (1) normal (ohne Parameter) zwei Aufnahmen im selben Feld, Zeile sichern, dabei in der zweiten Aufnahme 5–10 s sprechen; (2) mit `?micmode=abort` wiederholen, Zeile sichern. Erst danach über eine Lösung entscheiden.
- `getUserMedia()` bewusst zurückgestellt (zusätzliche Berechtigungs-/Lifecycle-Komplexität, beweist keine Wirkung auf die Web-Speech-Audioverarbeitung).
- Temporär: Diagnosezeile und `?micmode=abort` nach Abschluss der Untersuchung entfernen.


## AI Wizard – Diktat: Testmodi in der Diagnosezeile (2026-12-16)

### Ausgangsbefund
- Der URL-Schalter `?micmode=abort` war auf dem iPhone nicht wirksam: die Diagnose zeigte weiterhin `stop`. Ein Stop-vs-Abort-Vergleich lag daher nicht vor.
- Zwei Aufnahmen direkt hintereinander: Die zweite endet nach `start audio` mit `E:aborted`, ohne `speech` oder `R…`. Nach kurzem Bildschirm-Aus/An funktionierte eine Folgeaufnahme wieder. Das ist ein beobachteter Zusammenhang, kein Beweis für die Ursache.

### Temporäre Teststeuerung
- Die URL-Abfrage wurde durch einen antippbaren Schalter in der grauen Diagnosezeile ersetzt. Tippen wechselt zyklisch `stop → abort → delay → gum → single → stop`; der aktive Modus steht als `[modus]` am Zeilenanfang.
- `stop`: bisheriges Verhalten; `abort`: `abort()` statt `stop()`; `delay`: Folgeaufnahme frühestens 3 Sekunden nach dem letzten `end`; `gum`: `getUserMedia({audio:true})` öffnen und Track vor Web-Speech-Start wieder freigeben; `single`: `continuous=false`.
- Die Modi verändern gezielt den Testablauf. Insbesondere `delay` und `gum` rufen `recognition.start()` zeitversetzt bzw. in einem Promise-Callback auf und können dadurch selbst iOS-spezifisches Verhalten beeinflussen. `gum` ist ein Experiment, keine empfohlene Produktionslösung.
- Ein Start-Token verwirft verzögerte Starts nach Stop, Reset oder Unmount; keine Aufnahme darf nach dem Schließen des Wizards nachträglich starten.

### Testablauf
- Je Modus: Modus zuerst antippen, erste Aufnahme 5–10 Sekunden sprechen und beenden; direkt danach zweite Aufnahme 5–10 Sekunden sprechen. Gesamte Diagnosezeile sichern.
- Erfolg der zweiten Aufnahme: während des Sprechens erscheinen `speech` und mindestens ein `R…`.
- Reihenfolge: `abort`, `delay`, `single`, zuletzt `gum`. Zwischen den Modi die Zeile antippen und prüfen, dass der Modus vorne stimmt.
- Noch nicht auf einem iPhone getestet. Nach Abschluss der Untersuchung Schalter, Modi und temporäre Diagnoseanzeige entfernen.
- Build/Deployment nach Einbau: Vercel Production `READY` (Deployment `dpl_ALJCBmPyPngzE7qZeABpjPfm3TZ8`, Commit `5958cd1882e4e31b76a6ef04e939c719f7537a8f`). Next.js 16.5.1: Kompilierung erfolgreich, TypeScript erfolgreich (3,5 s), 31 statische Seiten generiert; Build abgeschlossen in 12 s. Keine blockierenden Fehler; vorhandene npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Skripten von `@parcel/watcher`/`@swc/core`.

### Ergebnisse Testmodi gum/delay und neuer Modus ctx (2026-12-16)
- `gum` (zweimal) und `delay`: Folgeaufnahme scheitert unverändert (`start audio stop audio-end E:aborted end`, kein `speech`/`R…`). `gum-ok` belegt, dass der Mikrofonzugriff erlaubt ist. Weder Wartezeit (3 s) noch explizites Öffnen/Freigeben des Mikrofons löst das Problem. Das `E:aborted` folgt auf das manuelle Stoppen (kein Selbstabbruch).
- Noch nicht ausgewertet: `abort`, `single`.
- Neuer Modus `ctx` (einzige neue Variable): vor `start()` wird ein stiller `AudioContext` aktiviert (`resume()`, kurzer Nullpegel-Oszillator) und nach ca. 250 ms geschlossen; erst dann startet die Spracherkennung. Zeile zeigt `ctx-<state>`, `ctx-closed`, bei Fehlern `ctx-err`.
- Der Test ist ein Experiment. Ein erfolgreicher `AudioContext.resume()` beweist nicht, dass derselbe native Audiopfad wie bei SpeechRecognition verwendet wird.
- Erster Vercel-Build nach Einbau schlug im Typecheck fehl: `MIC_MODES`-Union enthielt `ctx` noch nicht, obwohl der `ctx`-Zweig bereits ergänzt war (TS2367). Korrektur: `ctx` in die Modusliste aufgenommen. Korrigierter Build läuft; iPhone-Test steht aus.

### iPhone-Test ctx (2026-12-16)
- Trace: `[ctx] go-briefing-ctx start audio speech R1/f0 … stop audio-end speech-end R1/f1 end ctx-suspended ctx-closed go-briefing-ctx start audio stop audio-end E:aborted Ende`.
- Erste Aufnahme funktioniert einschließlich verspätetem finalem Ergebnis nach `stop`; direkte zweite Aufnahme startet, liefert aber weder `speech` noch `R…` und endet nach manuellem Stop mit `E:aborted`.
- `ctx` löst das Folgeaufnahmeproblem nicht. `ctx-suspended` zeigt den initialen AudioContext-Zustand; `ctx-closed` belegt nur das Schließen des Kontexts, nicht eine Wiederherstellung der nativen SpeechRecognition-Audiosession.
- Nächste Auswertung: Modi `abort` und `single` sind weiterhin offen. Keine weitere AudioContext-Variante ohne neue Hypothese einbauen. Falls die übrigen Modi ebenfalls scheitern, Entscheidung über MediaRecorder + serverseitige Transkription; dabei Live-Text-Anforderung ausdrücklich berücksichtigen.

### iPhone-Tests abort und single (2026-12-16)
- `abort` Trace: erste Aufnahme erfolgreich (`start audio speech R1/f0 … abort audio-end speech-end E:aborted end`); direkt folgende zweite Aufnahme: `start audio abort audio-end E:aborted end`, ohne `speech` oder `R…`.
- `single` Trace: erste Aufnahme erfolgreich (`audio speech R1/f0 … stop audio-end speech-end R1/f1 end`); direkte Folgeaufnahme: `start audio stop audio-end E:aborted end`, ebenfalls ohne `speech` oder `R…`.
- Damit beheben auch `abort()` statt `stop()` und `continuous=false` den Fehler nicht. Zusammen mit den vorherigen erfolglosen `delay`-, `gum`- und `ctx`-Tests ist keine der bisher getesteten Start-/Stop-Varianten erfolgreich.
- Wichtige Präzisierung: `E:aborted` folgt in diesen beiden Folgeaufnahmen auf den manuellen Stop/Abort. Es belegt keinen spontanen Abbruch durch iOS. Der belastbare Fehlerbefund ist: Nach `start audio` fehlen `speech` und Recognition-Ergebnisse.
- Nächste Entscheidung: keine weiteren Varianten desselben `SpeechRecognition`-Lifecycles. Technisch getrennten Weg evaluieren: `MediaRecorder` plus serverseitige Transkription. Vor Umsetzung klären, wie die Anforderung „Text erscheint live während des Sprechens“ erfüllt werden kann; eine reine Transkription nach Aufnahmeende wäre funktional ein Rückschritt. Diagnoseanzeige bis zum Geräte-Abnahmetest beibehalten.
- Keine Codeänderung und kein Build in diesem Schritt; nur Testergebnis dokumentiert.


## 2026-12-16 – SpeechRecognition-Minimalreproduktion in Production bereitgestellt

- Die zuvor nur lokal verwendete, frameworkfreie Browser-Testseite ist jetzt als statische Datei unter `public/speech-recognition-repro.html` in das Next.js-Projekt integriert.
- Live-Test-URL: `https://re4ct.app/speech-recognition-repro.html`. Die Datei liegt unter `public/`; der bestehende Proxy-Matcher schließt Pfade mit Dateiendung aus, sodass die Diagnose ohne Workspace-Login erreichbar ist.
- Die Seite nutzt eine wiederverwendete `SpeechRecognition`-Instanz für bis zu fünf manuell gestartete Aufnahmen, zeigt Live-Transkript und Browser-/Geräteinformationen und protokolliert API-Aufrufe sowie Audio-, Sound-, Speech-, Result-, Fehler-, Fokus- und Visibility-Events. Protokoll kann kopiert oder als NDJSON heruntergeladen werden. Es werden keine Audiodaten gespeichert oder übertragen; die eigentliche Browser-Spracherkennung verwendet weiterhin den nativen Browserdienst.
- Gegenüber der lokalen Datei: statische Beispiel-/Mac-Logzeilen und lokale `file://`-Angaben wurden entfernt. Das Ereignisprotokoll startet auf der Live-Seite leer und enthält nur Ereignisse der aktuellen Sitzung.
- Neuer Code-Commit auf `main`: `c499408af6dc14332d68059fde33b4b3a4ca964b`.
- Mac-Testdatei des Nutzers (`speech-recognition-2026-12-16T07-09-37.124Z.ndjson`): vier Aufnahmen endeten mit `audiostart → audioend → error: network → end`; keine `speechstart`- oder `result`-Events. Fünfter Start wurde manuell gestoppt und endete ohne Audio-/Sprachereignisse. Dieser Befund stammt aus einem lokalen Test und ist kein Test der neuen Production-Seite.
- Build/Deployment: wird nach dem Handover-Commit über Vercel geprüft. Noch kein Live-Aufruf und kein Geräte-E2E-Test bestätigt.
- Nächster Schritt: Production-Deployment auf READY prüfen, danach die Live-URL auf Mac und iPhone öffnen und je Gerät einen frischen NDJSON-Log exportieren. Bei Mac-Vergleich den bisherigen lokalen Test nicht mit dem Production-Test vermischen.
- Folge-Chat: zuerst dieses Handover und `re4ct-development-manifest.md` lesen; danach Deployment für Commit `c499408` prüfen und den Live-Teststatus ergänzen.


### Build-Ergebnis Minimalreproduktion (16.12.2026, Ergänzung)

- Production-Deployment für den Code-Commit `c499408af6dc14332d68059fde33b4b3a4ca964b`: `dpl_8Urx1XvpZxtnjM4WUdrxE5viWRoG`, **READY**; Aliases enthalten `https://re4ct.app`.
- Vercel-Build: Next.js 16.5.1/Turbopack; Compile erfolgreich (362 ms), TypeScript erfolgreich (3,5 s), 31/31 statische Seiten generiert. Keine Buildfehler. Vorhandene npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts blieben nicht blockierend.
- Der Build belegt die erfolgreiche Bereitstellung des statischen Assets, nicht die tatsächliche Funktion der SpeechRecognition-API auf einem bestimmten Endgerät. Die Live-Seite wurde in diesem Schritt noch nicht interaktiv auf Mac/iPhone getestet.
- Handover-Stand zuletzt aktualisiert mit Commit `ad8921916d67490e86ec7ed8a77147e7093fd8b7`; diese Ergänzung dokumentiert das READY-Ergebnis.


## 2026-12-16 – SpeechRecognition-Workaround: natürliches Ende + speechSynthesis (Testmodus)

- Umsetzung in `public/speech-recognition-repro.html`, getrennt vom bisherigen Basistest und ohne Änderung am AI Wizard.
- Neuer manueller Testmodus „Workaround-Experiment: natürliches Ende + Sprachausgabe“:
  - startet maximal fünf Runden;
  - erzeugt für jede Runde eine frische `SpeechRecognition`-Instanz;
  - setzt `continuous=false` und `interimResults=true`;
  - ruft während einer Runde weder `stop()` noch `abort()` auf: WebKit soll die Erkennung natürlich beenden;
  - nach `onend` wird „Nächste Aufnahme“ via `speechSynthesis` gesprochen; erst nach `speechSynthesis.onend` startet die nächste Recognition-Instanz;
  - „Test abbrechen“ bricht den gesamten Test ab und ruft bei Bedarf `abort()` auf.
- Ereignisse werden mit `experiment: natural-end-tts` und Rundennummer im vorhandenen NDJSON-Protokoll erfasst. Live-Zwischenergebnisse bleiben sichtbar. Die Seite überträgt oder speichert keine Audiodaten.
- Test bewusst nur in der isolierten Minimalreproduktion; AI Wizard und bestehender Basistest bleiben unverändert.
- Code-Commit auf `main`: `71fd9280dff718765fac3d67f078bc7d8ee53cb5`.
- Noch offen: Vercel-Build/Deployment und echter iPhone-Test. Ein erfolgreicher Build belegt nicht, dass der Workaround auf iOS funktioniert.
- iPhone-Test: Seite neu laden, Workaround-Test starten, in jeder Runde deutlich sprechen und zwischen den Runden die Sprachausgabe abwarten. Erwartet: fünf Folgen aus `wa.event.start → wa.event.speechstart/result → wa.event.end → wa.tts.start → wa.tts.end`, danach jeweils neuer Start. NDJSON-Log inklusive Geräte-/Browserinformationen sichern. Zusätzlich prüfen, ob die TTS-Ausgabe die nächste Recognition-Session beeinflusst oder Audio/Mikrofon dauerhaft stummschaltet.


### Build-Ergebnis Workaround-Experiment (16.12.2026, Ergänzung)

- Production-Deployment für Code-Commit `71fd9280dff718765fac3d67f078bc7d8ee53cb5`: `dpl_8Sg9Po7eZvNrcbMNM95KM9HKoXC9`, **READY**; Aliases enthalten `https://re4ct.app`.
- Next.js 16.5.1/Turbopack: Compile erfolgreich (715 ms), TypeScript erfolgreich (3,0 s), 31/31 statische Seiten generiert; Build abgeschlossen und Deployment READY. Nicht blockierende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts blieben bestehen.
- Damit ist der Testmodus unter `https://re4ct.app/speech-recognition-repro.html` bereitgestellt. Kein echter iPhone-Test aus dieser Umgebung; der Workaround ist noch nicht als wirksam bestätigt.


## 2026-12-16 – SpeechRecognition-Experiment: speechSynthesis per Nutzeraktion freischalten

- iPhone-Test des vorherigen Experiments: erste Recognition-Runde endete natürlich und lieferte ein finales Transkript. Danach wurde keine Sprachausgabe gehört; im Log fehlten `wa.tts.start`, `wa.tts.end` und ein Start der zweiten Runde.
- Recherchehinweis: WebKit verlangt auf iOS für den Start von SpeechSynthesis zunächst eine Nutzeraktion. Ein späterer `speechSynthesis.speak()`-Aufruf aus `SpeechRecognition.onend` kann deshalb ignoriert werden, ohne dass ein sichtbarer Fehler entsteht. Siehe WebKit-Implementierung und Bug 223473.
- Änderung ausschließlich in `public/speech-recognition-repro.html`, weiterhin isolierter Testmodus:
  - Beim Tippen auf „Workaround-Test starten“ wird `speechSynthesis.speak()` synchron innerhalb des Click-Handlers aufgerufen („Test startet. Erste Aufnahme.“), um die iOS-Gesture-Sperre freizuschalten.
  - Erst nach `SpeechSynthesisUtterance.onend` beginnt Runde 1.
  - Nach jeder natürlich beendeten Recognition-Runde wird „Nächste Aufnahme“ gesprochen; nach deren `onend` startet die nächste frische Recognition-Instanz.
  - Zusätzliche Logs: `wa.tts.speak.call` und `wa.tts.speak.returned` mit `speaking/pending`; synchron geworfene Fehler werden als `wa.tts.speak.threw` protokolliert.
- AI Wizard und Basistest bleiben unverändert. Keine Audiodaten werden gespeichert oder übertragen.
- Code-Commit auf `main`: `9497e204bc341b4b34bae5af42d665bc28095f21`.
- Build/Deployment und anschließender Geräte-Test stehen noch aus. Erwarteter Ablauf: beim Start muss „Test startet. Erste Aufnahme.“ hörbar sein; danach Aufnahme 1, „Nächste Aufnahme“, Aufnahme 2 usw. Wenn bereits die erste Ansage fehlt, Log mit `wa.tts.speak.call/returned` und Status sichern.


## 2026-12-16 – Fix für Vercel-Produktionsbuild (Video-Editor)

- Vercel-Build für Commit `1ac918c` brach beim Parsen von `src/components/workspace/content-studio.tsx` ab: In Zeile 102 stand versehentlich `async async function removeMedia(...)`.
- Ursache war eine doppelte `async`-Deklaration; kein Fehler in Vercel-Konfiguration oder Datenbank.
- Korrektur: `async async function removeMedia(id:string)` zu `async function removeMedia(id:string)` geändert. Funktionslogik unverändert.
- Fix-Commit auf `main`: `fc9645e304cc44f0a55527321481e04f8b139356`.
- Der von Vercel gemeldete Parsingfehler ist damit im Quellcode behoben. Ein erneuter Vercel-Produktionsbuild wurde in diesem Schritt noch nicht beobachtet; Build-Ergebnis daher **ausstehend**.
- Nächster Schritt: Vercel-Deployment für Commit `fc9645e` abwarten und vollständiges Build-Log prüfen. Erst nach erfolgreichem Build den Video-Upload/Preview-Flow testen. Keine Social-Veröffentlichung ohne ausdrückliche Freigabe.


### Folgefehler im Vercel-Build: videoAsset nicht deklariert (16.12.2026)

- Vercel-Build für Commit `874c45d`: Turbopack-Compile erfolgreich; TypeScript schlug in `src/app/[locale]/workspace/studio/actions.ts` fehl (TS2304, mehrere Verwendungen von `videoAsset`).
- Ursache: Die Video-Erkennung setzte `videoAsset=true`, und nachfolgende Validierungen verwendeten die Variable, aber die lokale Variable war nicht deklariert.
- Korrektur: `let videoAsset=false;` unmittelbar vor dem autorisierten Media-Asset-Lookup innerhalb von `saveContentPiece` ergänzt. Die Variable wird erst nach Authentifizierung, Membership-/Rollenprüfung und erfolgreicher Workspace-Prüfung der Assets auf `true` gesetzt. Die nachfolgenden Scheduling-/Formatvalidierungen behalten ihre bestehende Reihenfolge.
- Fix-Commit auf `main`: `9c8761e5b35a171fd597406b2cbd9564161a2773`.
- Build für diesen Commit noch nicht durch Vercel bestätigt. Nächster Schritt: Deployment-Log für `9c8761e` prüfen; erst danach Video-Upload/Preview testen. Keine Social-Veröffentlichung ohne ausdrückliche Freigabe.


## 2026-12-16 – iPhone-Video-Upload: QuickTime/MOV unterstützen

- Ausgangsbefund: Der Editor akzeptierte ausschließlich Dateien mit `video/mp4` **und** Dateiendung `.mp4`. iPhone-Aufnahmen können trotz H.264-Codec als QuickTime/MOV (`video/quicktime`, `.MOV`) aus der Fotos-Mediathek geliefert werden. H.264 bedeutet nicht automatisch MP4-Container.
- Änderung:
  - Video-Dateiauswahl akzeptiert MP4 und QuickTime/MOV; MIME-Type wird anhand des Browsersignals oder – wenn dieses leer ist – anhand der Dateiendung bestimmt.
  - Der R2-Presigned-PUT verwendet den ermittelten MIME-Type. MOV-Dateien erhalten die Endung `.mov`; sie werden nicht lediglich in MP4 umbenannt.
  - Upload-Abschluss prüft für beide Formate die ISO-BMFF-`ftyp`-Signatur und speichert `video/quicktime` getrennt von `video/mp4`.
  - Editor lädt vorhandene MOV-Assets und zeigt Format, Dauer und Uploadfehler sichtbar an. Wenn iOS beim Picker kein `File` übergibt, erscheint jetzt eine konkrete Meldung.
  - Instagram Reels und Facebook-Video-Publishing verwenden die unveränderte MOV-Datei. LinkedIn bleibt MP4-only; geplante MOV-Beiträge mit LinkedIn-Ziel werden serverseitig abgewiesen. Es findet **keine Transkodierung** statt.
- Neue Migration: `supabase/migrations/20261216170000_support_quicktime_video_uploads.sql`. Noch nicht auf Supabase angewendet.
- Grenzen: Die Container-Signatur belegt nicht den Video-/Audiocodec. Browser-Metadaten belegen Dauer und Bildmaße, aber nicht H.264/AAC. iPhone-Gerätetest und Social-API-E2E-Test stehen aus. Die Änderung behebt den strikten MP4-only-Filter als belegte Codeursache; ob iOS den ausgewählten Clip danach korrekt als File bereitstellt, muss am Gerät bestätigt werden.
- Build/Typecheck: in dieser Umgebung noch nicht ausgeführt; Vercel-Sandbox-Erstellung wurde mit 403 verweigert. Keine Production-Änderung, keine Migration angewendet, kein Deployment.
- Nächster Schritt: Branch-Build/CI prüfen, Migration nach Freigabe anwenden, danach iPhone-Fotos-Picker testen. Bei erfolgreichem Upload anschließend Instagram/Facebook getrennt testen; LinkedIn nur mit MP4.


## 2026-12-16 – Draft-Karten: Desktop-Swipe-Flächen entfernt

- Nutzerfeedback zum Screenshot: Auf Desktop dürfen hinter den Entwurfskarten keine farbigen Archiv-/Lösch-Overlayflächen und keine roten/gelben Streifen am Kartenrand sichtbar sein. Die gelben Archiv- und roten Papierkorb-Icon-Buttons sollen unverändert erhalten bleiben.
- `src/components/workspace/content-studio.tsx`:
  - Die beiden Desktop-Reveal-Flächen (`sm:block`) aus `SwipeDraftCard` entfernt.
  - Mobile farbige Swipe-Aktionsflächen (`sm:hidden`) und Swipe-Gesten unverändert beibehalten.
  - Desktop-Archiv- und Papierkorb-Buttons einschließlich Farben, Icons und Inline-Serveraktionen unverändert beibehalten.
  - Vordergrundebene der Karte mit `min-h-full` abgesichert, damit keine darunterliegenden Reveal-Flächen durchscheinen.
- Commit: `0151d4bb9f8db84f72c40bd840581455d3b232cd` – `Remove desktop swipe reveal backgrounds`.
- Keine Datenbank-, Serverlogik-, Migration-, Dependency- oder Environment-Änderung.
- Verifikation: Vercel Production-Deployment `dpl_2TUgFGBEYm5F2AffmDa2KCZJHyny` für den Code-Commit ist **READY**. Turbopack-Compile und TypeScript-Prüfung wurden erfolgreich abgeschlossen; Production-Aliases enthalten `https://re4ct.app`. Keine Buildfehler gemeldet.
- Nächster Schritt: Deploymentstatus bis READY/ERROR prüfen; danach Handover-Buildstatus ergänzen und Desktop/Mobile visuell abnehmen. Desktop muss weiße Karten ohne farbige Streifen zeigen; farbige Aktionsflächen bleiben ausschließlich Teil der mobilen Swipe-Geste.


## 2026-12-16 – Content-Studio-Formatwheel: Arcade-Optik und iPhone-Scroll-Verhalten

- Nutzerwunsch: Slotmachine mit kräftiger schwarzer Umrandung, gelbem Innenbereich, größeren Icons/Texten; iPhone-Scrollen soll ohne sichtbares Zittern/Ruckeln laufen. Carousel-Symbol soll die Mehrbild-Funktion klarer vermitteln.
- `src/components/workspace/content-studio.tsx`:
  - Formatwheel: 3-px-schwarze Außenkontur, gelber Hintergrund (`#FFE500`), schwarzer versetzter Arcade-Schatten und schwarzer Rahmen um das aktive Auswahlfenster.
  - Zeilenhöhe auf 44 px erhöht; Format-Icons auf 20 px, Text auf 14 px und Checkmark auf 17 px vergrößert.
  - Scroll-Handler löst während der Bewegung keine laufenden React-State-Updates mehr aus. Die Auswahl wird 150 ms nach dem letzten Scroll-Event übernommen; dadurch sollen iOS-Snap-/Render-Konflikte reduziert werden.
  - `scroll-behavior: smooth` aus dem scrollbaren Element entfernt, damit programmatisches Smooth-Scrolling nicht mit Touch-/Momentum-Scrolling konkurriert. `-webkit-overflow-scrolling: touch` und `overscroll-y-contain` ergänzt.
  - Carousel-Button verwendet nun das Phosphor-Icon `Images` statt `SquaresFour`.
- Code-Commit: `9b3ca5f3e5aee1d7f3eb98b652c88df73d4acd12`.
- Keine Datenbank-, Serverlogik-, Migration-, Dependency- oder Environment-Änderung.
- Verifikation: Vercel Production-Deployment `dpl_FdVP4fofjJKF7DDeZcnaueFfT1jc` wurde gestartet; Status beim letzten Abruf **BUILDING**. Build-Ergebnis und iPhone-Verhalten sind noch nicht bestätigt.
- Nächster Schritt: Deployment bis READY/ERROR prüfen; danach Handover um Buildstatus ergänzen. Anschließend auf echtem iPhone Formatwheel mit langsamem und schnellem Wischen testen. Falls das iOS-Zittern bleibt, Scroll-Snap-Verhalten gezielt auf dem Gerät weiter isolieren.


## 2026-12-16 – Content-Studio-Steuerleiste kompakter und bündig

- Nutzerwunsch: Slotmachine schmaler; Bild-/Carousel-Buttons auf gleiche Höhe bringen; rote/pinke Akzente in der Slotmachine vollständig entfernen; Formatzeilen höchstens mit kurzen, mittig gesetzten gepunkteten Trennern andeuten.
- `src/components/workspace/content-studio.tsx`:
  - Formatwheel auf maximal 190 px Breite begrenzt; bleibt flexibel für schmale Viewports.
  - Einzelbild- und Carousel-Buttons auf 68 × 92 px vergrößert und auf gleiche Höhe wie das Wheel gebracht; Icons auf 30 px vergrößert, kurze Labels ergänzt.
  - Slotmachine ohne pinke/rote Akzente: aktive Icons und Checkmark schwarz, Auswahlfenster schwarz umrandet.
  - Zwischen den Formatzeilen nur kurze, mittig platzierte gepunktete Linien mit deutlichem seitlichem Abstand; nicht über die volle Breite.
  - Gelber Innenbereich, kräftiger schwarzer Außenrahmen und Arcade-Schatten bleiben erhalten.
- Code-Commit: `b9dda78f975c74aad22c856ed314f5d3cace50c7`.
- Keine Datenbank-, Serverlogik-, Migration-, Dependency- oder Environment-Änderung.
- Verifikation: Vercel Production-Deployment `dpl_4uhXdQQsaHRdcWKzDREDWPsZ4yuj` für den Code-Commit gestartet; Status beim letzten Abruf **BUILDING**. Gesamtbuild noch nicht bestätigt.
- Nächster Schritt: Deploymentstatus bis READY/ERROR prüfen und Buildstatus ergänzen; anschließend die neue gemeinsame Steuerleiste auf Desktop und iPhone visuell prüfen.


## 2026-12-16 – Content Studio: visuelle Überarbeitung der Arbeitsmodule

- Verbindliche Grundlage geprüft: `re4ct-development-manifest.md` und aktuelles Handover. Manifestprinzipien beibehalten: mobile-first, progressive disclosure, keine neue Dependency, wenige zusammenhängende Änderungen; Draft-Aktionen bleiben funktional und visuell separat.
- Nutzerwunsch: inneren Auswahlrahmen der Format-Slotmachine entfernen; aktiver Haken pink und ohne Layoutspringen; übrige Modulbuttons im kräftigen Arcade-Stil; Overview-Hintergrund übernehmen; Modultexte besonders mobil größer; oberen „Create something …“-Header inklusive „Neuer Entwurf“ entfernen; „Your Content“ entfernen; Titel zu „Content-Maschine“ vergrößern; Icons farbiger/präsenter.
- `src/components/workspace/content-studio.tsx`:
  - Oberen Create-Something-/Titel-/Intro-/Neuer-Entwurf-Header entfernt.
  - „Your Content“-Eyebrow entfernt; Hauptüberschrift wird über i18n „Content-Maschine“ (DE) / „Content Machine“ (EN) und ist deutlich größer.
  - Inneren Auswahlrahmen der Slotmachine entfernt. Formatzeilen verwenden ein festes 3-Spalten-Layout (Icon, Formattext, Status), damit der aktive Haken keinen Text-/Icon-Sprung auslöst; Haken in Re4ct-Pink.
  - Content-Studio-Hintergrund auf transparent gesetzt, sodass das im Workspace-Layout bereits vorhandene Overview-SVG-Hintergrundmotiv sichtbar wird.
  - Arbeitsmodul-Karten und markante Maschinenüberschrift optisch verstärkt; Module, Medienleiste, Canvas und Entwürfe mit eigenen Scope-Klassen versehen.
- Neue Datei `src/components/workspace/content-studio.css`:
  - Größere Mindestschriftgrößen, insbesondere auf Mobile; Eingabefelder mindestens 16 px und 48 px hoch.
  - Taktile Button-Gestaltung mit schwarzer Kontur, versetztem Schatten, größerer Icon-Darstellung und Hover-/Active-Feedback.
  - Draft-Bereich, Slotmachine und Medien-Thumbnail-Leiste von den generischen Buttonregeln ausgenommen; Draft-Typografie explizit ausgenommen.
- `src/messages/de.json` und `src/messages/en.json`: Studio-Hauptüberschrift übersetzt als „Content-Maschine“ bzw. „Content Machine“.
- Code-Commit: `76f91705b9873792fad0f7b85845121f2bdeee3d`; nachfolgender CSS-Scope-Fix: `d942249b287eba954052488520e20b6e91df3212`.
- Keine Datenbankmigration, API-/Serverlogik-, Dependency- oder Environment-Änderung.
- Verifikation: Vercel-Production-Deployment für aktuellen Code-Commit `d942249b287eba954052488520e20b6e91df3212`, ID `dpl_8xgjgsg2brfHAQXRVGM5rrmZ1Sdd`, beim letzten Abruf **BUILDING**. Gesamtbuild noch nicht bestätigt; kein lokaler Repo-Checkout/Build ausgeführt.
- Nächster Schritt: Deploymentstatus prüfen und Handover mit READY/ERROR aktualisieren. Danach Content Studio auf Desktop und schmalem iPhone-Viewport visuell prüfen; besonders Buttonüberlagerungen, Icongrößen, Feldlesbarkeit, SVG-Hintergrund und die weiterhin unveränderten Draft-Karten kontrollieren.


## 2026-12-16 – Content Studio: Modulrahmen, Icon-Aktionen und Planung

- Nutzerwunsch: Modul-Outlines schwarz; „Medien hinzufügen“ nur als Icon; Social-Plattform-Vorschau-Buttons ohne Text und mit größeren Icons; Planungsfeld darf nicht aus dem Modul wachsen; Desktop-Datum links und Uhrzeit rechts; Entfernen-Aktion als Papierkorb-Icon mit dezenter Animation.
- `src/components/workspace/content-studio.tsx`:
  - Content-Maschine und Modulpanels mit kräftig schwarzen Konturen.
  - Social-Account- und Brand-Module ebenfalls als schwarze, 2px umrandete Panels.
  - Medien hinzufügen ist nun ein pinker quadratischer Icon-Button mit großem Plus, zugänglichem aria-label und Tooltip.
  - Instagram-/Facebook-/LinkedIn-Vorschauumschalter sind icon-only, mit größeren Plattformlogos, Plattformfarben im Ruhezustand und pinkem aktivem Zustand. aria-label/title bleiben vorhanden.
  - `datetime-local` durch zwei responsive native Controls ersetzt: Datum links, Uhrzeit rechts auf Desktop; untereinander auf schmalen Screens. Beide Inputs haben `min-w-0`, `max-w-full`, `w-full` und `box-sizing:border-box`, um Overflow im Modul zu verhindern.
  - Lokale Datum-/Uhrzeit-Helfer erzeugen stabile lokale Eingabewerte; Änderungen aktualisieren weiterhin `scheduledAt` und das versteckte `scheduled_at` ISO-Feld für die bestehende Save-/Schedule-Action. Beim Setzen eines Datums ohne vorhandene Uhrzeit wird 09:00 als Startwert gesetzt.
  - Planungsentfernung ist nun ein Icon-only Papierkorb-Button mit aria-label/title. Dezente Wackelanimation beim Hover; bei `prefers-reduced-motion` deaktiviert.
- `src/components/workspace/content-studio.css`: schwarze Modulrahmen, responsive Scheduling-Input-Breiten, Icon-Button-Größe und Papierkorb-Hoveranimation ergänzt.
- Keine neue Dependency, Migration, API-/Serverlogik oder Environment-Änderung.
- Commits: `3e2bc0ea1c49ccca9a4597f61543aac5e5c79d9e` (gebündelte UI-Änderungen), `6fbd5e6a8a67041af9a58afc345f12e3dde9f659` (robuste lokale Datums-/Zeitformatierung).
- Buildstatus beim letzten Abruf: Vercel-Production-Deployment `dpl_HJdTTAKoLgxMh9uRTMhecjfTWDYP` für Commit `6fbd5e6` war **BUILDING**; bisher nur Dependency-Installation sichtbar, kein Buildresultat. Kein lokaler Checkout/Build in dieser Umgebung ausgeführt.
- Nächster Schritt: Deploymentstatus prüfen und nachfolgend dieses Handover mit READY/ERROR aktualisieren. Danach auf Desktop und Mobile prüfen: Datums-/Zeitwerte inklusive Zeitzone, Hidden-Field-Übernahme, Modul-Overflow, Icon-Button-Bedienbarkeit und Papierkorb-Hover.


## 2026-12-16 – Content Studio: schwarze Arcade-Schatten und kompakte Terminleiste

- Nutzerfeedback: Nicht nur die Konturen, sondern auch die versetzten Kartenschatten sollen schwarz sein. Im Planungsmodul soll links ein Kalender-Icon mit Datum im Format `dd/mm/yy` stehen, daneben unverändert die Uhrzeit und ein Kalender-Icon-Button zum Planner. Die Module „Weitere Einstellungen“ und „Creator Tip“ sind inhaltsarm und sollen entfallen.
- `src/components/workspace/content-studio.tsx`:
  - Datumseingabe als kompakte Kalenderfläche: Icon links, Datum als `dd/mm/yy`; der native Date-Picker bleibt als transparente, vollflächige Eingabe bedienbar.
  - Uhrzeitfeld bleibt als natives Time-Control erhalten.
  - Den bisherigen Textlink „Im Planner ansehen“ durch einen gelben Kalender-Icon-Button ersetzt; Linkziel bleibt `/workspace/planner`.
  - „Weitere Einstellungen“ und „Creator Tip“ vollständig aus der Sidebar entfernt.
- `src/components/workspace/content-studio.css`: Content-Maschine und Modul-Karten erhalten einen vollständig schwarzen, versetzten 5px-Schatten passend zur schwarzen Kontur.
- Keine neue Dependency, Migration oder Änderung an Server-/Datenbanklogik.
- Code-Änderungen auf `main`: `e318bd0bfda4a702cc10ddca42a92c498ef1ef47` (UI), `8e2dd5c63d2d3f6c7a0b2a0251682ea27d9af0b7` (CSS), `4f6afe756ece6262b6c61e1f01e1da18efafe0d8` (Handover).
- Verifikation: Production-Deployment `dpl_ELDeW9w7DBUoCGxt9zmWYZTDa2r4` für Handover-Commit `4f6afe7` ist **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (4,1 s), 39/39 statische Seiten generiert; Deployment-Aliases enthalten `https://re4ct.app`. Keine Buildfehler; nicht blockierende npm-Warnungen zu `cache-dir` und Install-Scripts bleiben bestehen.
- Keine echte Browser-/Geräteabnahme in diesem Schritt. Insbesondere das Öffnen des nativen Date-Pickers auf Desktop und Mobile sowie die neue Icon-Button-Anordnung anschließend visuell prüfen.


## 2026-12-16 – Re4ct Comic-Card-Designsystem

- Nutzerwunsch: Die Live Preview soll dieselbe schwarze Outline und denselben harten Versatzschatten wie die Content-Maschine erhalten. Der Comic-Stil soll als konsistente Designsprache über alle Workspace-Seiten hinweg eingesetzt werden.
- Globales Token `.comic-card` in `src/app/globals.css`: 2px Ink-Black-Kontur (#171717) plus 5px harter schwarzer Versatzschatten; Fokuszustand erhält einen dezenten pinken Außenring. Optionale Klasse `.comic-card-interactive` für interaktive Karten mit leichtem Hover-Lift.
- Bereits übertragen auf zentrale Flächen: Live Preview (äußerer Rahmen und Post-Mockup), Dashboard-Wochenübersicht und Workspace-CTA, Performance-KPIs/Diagrammflächen/Tabelle, Planner-Kalender, Brandbook-Karten/Empty State und Team-Verwaltungskarten.
- Bestehende Innenflächen, Status-Badges, Formularfelder, Dialoge und kleine Controls bleiben bewusst differenziert; der Stil wird auf tragende Karten und Hauptmodule angewendet statt wahllos auf jedes verschachtelte Element.
- Keine neue Dependency, Migration, Datenbank- oder Serverlogik.
- Codeänderungen liegen auf `main`; letzter Code-/Handover-Commit: `dba3cafc802a6f38fe7ac3127943fc4ae0366c15`.
- Verifikation: Vercel Production-Deployment `dpl_3Prr24KjJpyd8fwGX9vaVStcdugn` ist **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (5,0 s), 39/39 statische Seiten generiert. Production-Alias `https://re4ct.app` zugewiesen. Nicht blockierende npm-Warnungen zu `cache-dir` und Install-Scripts.
- Keine echte Browser-/Geräteabnahme in diesem Schritt. Insbesondere Live-Preview-Rahmen, Hoverzustände und Kartenversatz auf Desktop und Mobile visuell prüfen.


## 2026-12-16 – Planner-Feld im Content Studio korrigiert

- Nutzerfeedback anhand Mobile-Screenshot: natives Uhrzeitfeld lief seitlich aus dem Planungsmodul; Löschaktion soll auf gleicher Höhe wie der Planner-Link rechtsbündig sitzen; Hinweistext nur ohne Termin und dann zentriert.
- Datum/Uhrzeit als zwei gleich breite, min-width:0-gesicherte Felder neu strukturiert. Uhrzeitfeld zusätzlich in einen overflow-hidden-Wrapper gesetzt und native Control-Breite explizit begrenzt.
- Planner-Link und Papierkorb in eine gemeinsame Aktionszeile verschoben: Planner links, Löschen rechts.
- Hinweis „Ohne Termin bleibt der Beitrag ein Entwurf.“ erscheint zentriert ausschließlich ohne ausgewählten Termin. Der Status-/Erklärungstext bei ausgewähltem Termin wurde entfernt.
- Keine Änderung an Scheduling-Datenmodell, Save-Action oder Backend.
- Buildstatus nach Deployment ergänzen; Mobile-Viewport anhand des Screenshots erneut prüfen.


## 2026-12-17 – Drafts, Brand-Menü und Mobile-Navigation im Comic-Stil

- Content-Creator-Entwürfe erhalten die neue Comic-Card mit 2px schwarzer Outline und 5px hartem Versatzschatten. Swipe-Aktionsflächen und vorhandene Desktop-Aktionen bleiben funktional.
- Brand-Kontext/Markenauswahl im Content Creator erhält denselben schwarzen Versatzschatten. Papierkorb-/Archivbereich wird ebenfalls als Comic-Card gestaltet.
- Burger-Menü: gelber, schwarz umrandeter Trigger mit Versatzschatten; aufgeklapptes Menü als Comic-Panel mit schwarzer Outline und kräftigem Schatten. Workspace-Kennung und Navigationspunkte deutlich größer, Icons größer und mit eigener Outline.
- Keine Änderung an Navigation, Routing, Draft-Aktionen, Berechtigungen oder Datenbank.
- Verifikation: Production-Deployment `dpl_EGRXgzFSfHLggST8fe6gZgyXiUwD` für Commit `c5e19af` ist **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich, 39/39 Seiten generiert; `https://re4ct.app` ist als Production-Alias zugewiesen. Nicht blockierende npm-Warnungen zu `cache-dir` und Install-Scripts.
- Keine echte Browser-/Geräteabnahme in diesem Schritt. Auf iPhone Menügröße, Scrollbarkeit und Schließen per Außenklick/Escape prüfen; Entwurf-Swipe und Brand-Ausklappmenü visuell kontrollieren.

- Migration SQL versioniert: `supabase/migrations/20261217070928_platform_admin_roles_and_publisher_sources.sql`. Die Migration wurde mit Version `20261217070928` bereits auf das verknüpfte Produktionsprojekt angewendet; Dateiname und Remote-History stimmen überein.


## 2026-12-17 – Publisher-Freigabe und Zustimmungsprotokoll

- Publisher-Self-Service unter `/workspace/publisher`, nur für eingeloggte Nutzer mit Plattformrolle `publisher`; Einstiegskarte erscheint im Workspace-Dashboard.
- Website-Freigabe mit nicht vorausgewählter Pflicht-Checkbox, versioniertem Erklärungstext, Zeitstempel, Domain-/URL-Snapshot und festgehaltenem Crawl-Umfang. Die Freigabe wird explizit als noch nicht crawl-aktiv gekennzeichnet.
- Optionaler Upload einer unterschriebenen PDF-Vereinbarung (max. 10 MB, PDF-Signatur geprüft) in privaten Storage-Bucket `publisher-consents`; keine öffentliche URL.
- Audit-Tabelle `publisher_source_consent_events` dokumentiert Erteilung und Widerruf mit Text-/Versionssnapshot. Änderungen an Quellenstatus werden serverseitig geprüft; nur Service Role erhält Tabellenzugriff.
- Publisher können eigene Freigaben widerrufen. Der Widerruf setzt die Quelle auf `revoked` und erzeugt einen eigenen Audit-Eintrag.
- Abyss zeigt die letzten 100 Zustimmungsereignisse inklusive Publisher, Domain, Zeitpunkt, Erklärungsversion und zeitlich begrenztem Link zum privaten PDF.
- Publisher-API ist im Hub als noch nicht verfügbare Integrationsoption gekennzeichnet; es werden keine API-Zugangsdaten abgefragt.
- Sicherheitsgrenze: Domain-Verifizierung, robots.txt-/Sitemap-Prüfung, Crawl-Engine und rechtliche Prüfung der Erklärung sind noch nicht umgesetzt. Neue Quellen bleiben `pending`; dieser Build startet keinen Crawl.
- Migration: `20261217071500_publisher_consent_audit.sql`; RLS aktiv, Zugriff auf Audit-Tabelle ausschließlich über Service Role; Storage-Bucket privat und auf PDF/10 MB begrenzt.
- Verifikation: Production-Deployment `dpl_3gUuRTboYkZbL8FxfE6ED9tyjYng` für Commit `624d8b7` ist **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (11,3 s), 43/43 statische Seiten generiert; `https://re4ct.app` ist als Production-Alias zugewiesen. Nicht blockierende npm-Warnungen zu `cache-dir` und Install-Scripts.

- Follow-up access fix: Plattform-Admins dürfen `/workspace/publisher` ebenfalls öffnen; der Publisher-Hub-Einstieg wird im Workspace für `publisher` und `platform_admin` angezeigt. Dadurch ist der Bereich für das bestehende Admin-Konto direkt erreichbar, ohne eine zusätzliche Publisher-Rolle zu vergeben.


## 2026-12-17 – Publisher-Aktionen: Plattform-Admin-Berechtigung ergänzt

- Ursache des Produktionsfehlers: Die Seite und der Dashboard-Einstieg erlaubten `platform_admin`, die Serveraktionen `createPublisherSource` und `revokePublisherSource` prüften weiterhin ausschließlich `publisher`. Beim Absenden entstand dadurch die Runtime-Exception „Für den Publisher-Bereich ist die Publisher-Rolle erforderlich.“
- `src/app/[locale]/workspace/publisher/actions.ts`: gemeinsame serverseitige Berechtigungsprüfung akzeptiert jetzt `publisher` oder `platform_admin`. Die Prüfung bleibt serverseitig; es wird keine zusätzliche Rolle vergeben.
- Keine Datenbankmigration, keine Änderung an Consent-/Crawl-Logik.
- Deployment `dpl_9LBMQHM5tsUMcjQzn9BPhtWm9DWT` war **READY**, zeigte aber noch den Rollenfehler. Dieser Fix ist separat zu bauen und auf Production zu prüfen.
- Nach erfolgreichem Build: Publisher Hub als Plattform-Admin öffnen, Website-Freigabe speichern und widerrufen testen; dabei sicherstellen, dass kein Crawl gestartet wird.


## 2026-12-17 – Publisher-Domain-Preflight und begrenzter Test-Crawl

- Publisher Hub erweitert: Jede neue Website-Freigabe erhält einen zufälligen Domain-Verifizierungstoken. Bestehende offene Quelle `nw.de` wurde nachträglich mit einem Token versehen.
- UI zeigt den erforderlichen DNS-TXT-Record unter `_re4ct-verification.<domain>` mit Wert `re4ct-verification=<token>` und bietet „Prüfen & Test-Crawl“.
- Serverseitiger Preflight prüft öffentliche DNS-Auflösung, `robots.txt`, Sitemap und TXT-Verifizierung. DNS-Auflösung wird auf private/reservierte Adressen geprüft; HTTPS-only, Port 443, Domain-Allowlist (Root/WWW), begrenzte Redirects, Timeout und Antwortgrößenlimit schützen den Abruf vor SSRF und unkontrollierten Downloads.
- Content-Abruf ist erst nach erfolgreichem DNS-TXT-Nachweis und erlaubtem robots.txt-Pfad möglich. Dann höchstens drei HTML-Seiten, max. 1 MB pro Antwort und kurze Textauszüge (max. 6.000 Zeichen) werden in `publisher_crawl_pages` gespeichert. Kein Volltextarchiv, kein Hintergrund-Crawl und keine Veröffentlichung.
- Ergebnisse zeigen robots-Status, Sitemap-Fundstellen und Testseiten. Quelle wird erst nach erfolgreichem, nicht-leerem Test-Crawl auf `active` gesetzt. Widerruf bleibt serverseitig verfügbar.
- Datenbankmigration remote angewendet: Version `20261217074001`, `publisher_preflight_and_test_crawl`. Tabelle `publisher_crawl_pages` hat RLS; nur `service_role` besitzt Zugriff. Spalten für DNS-Token, Verifizierungszeit, Preflight-Ergebnis und letzten Crawlfehler ergänzt.
- Bestehende Quelle `nw.de` hat jetzt einen Verifizierungstoken; DNS-Verifizierung und tatsächlicher Crawl sind **noch nicht erfolgt**. Dafür muss der TXT-Record durch eine Stelle mit DNS-Verwaltungszugriff auf `nw.de` gesetzt werden. Bis dahin werden nur technische Preflight-Metadaten (DNS/robots/sitemap) abgerufen, keine HTML-Inhalte.
- Build: Production-Deployment `dpl_EXmYPKq39s6mJcva9veEiG6QGcFr` für Commit `060084f` ist **READY**. Next.js 16.5.1/Turbopack compile erfolgreich, TypeScript erfolgreich (3,8 s), 43/43 statische Seiten generiert. Ein vorheriger Zwischenbuild scheiterte an einem fehlenden JSX-Wrapper; im Folgecommit korrigiert und final erfolgreich gebaut.
- Offene Grenzen: robots.txt-Parser ist bewusst minimal und keine vollständige RFC-Implementierung; Sitemap-Indexdateien werden noch nicht rekursiv aufgelöst. Die Crawl-Daten sind ein technischer Test, keine rechtliche Freigabeprüfung. Vor produktivem großflächigem Crawl braucht es belastbare Rechteklärung, robots-/Crawl-Policy und Lösch-/Aufbewahrungskonzept.
- Nächster Schritt: DNS-TXT-Eintrag für `nw.de` durch Domain-Administration setzen lassen; anschließend im Publisher Hub „Prüfen & Test-Crawl“ ausführen und die drei Testseiten kontrollieren. Falls kein DNS-Zugriff besteht, alternative Datei-Verifizierung als zweiten Kanal konzipieren.



## 2026-12-17 – MediaWiki/Wikinews-Import im AI Wizard (Implementierung)

- Ziel: Artikel wie Wikinews-Beiträge für redaktionelle Präsentations-/Content-Arbeit strukturiert abrufen und in den AI Wizard übernehmen.
- Neuer Adapter `src/lib/publisher/mediawiki.ts`:
  - Unterstützt zunächst Wikimedia-gehostete MediaWiki-Seiten auf `wikinews.org` und `wikipedia.org`, nur HTTPS.
  - Nutzt die MediaWiki-API statt HTML-Scraping; liest Artikeltext, Abschnittsstruktur, Kategorien, externe Quellenlinks, aktuelle und erste Revision, Permalink sowie Bildmetadaten aus.
  - Bildmetadaten enthalten – soweit von der Wiki-API geliefert – Beschreibung, Fotograf/Artist, Credit, Lizenz, URL und Maße.
  - Lizenz wird nur übernommen, wenn sie über API-Template-Metadaten erkennbar ist; andernfalls bleibt sie ausdrücklich unbekannt.
  - Host-Allowlist, HTTPS-only, Redirects werden nicht verfolgt, 12-Sekunden-Timeout und 3-MB-Antwortlimit.
- Neuer authentifizierter Endpunkt `POST /api/publisher/import-wiki`: Workspace-Mitgliedschaft mit Owner/Admin/Editor, Rate-Limit, begrenzte URL-Länge und strukturierte Fehlerantworten.
- AI Wizard: URL importieren, Artikelvorschau mit Autor/Datum/Kategorien/Lizenz/Bildanzahl anzeigen und den Text samt Quellen-/Versionshinweisen in die Briefing-Eingabe übernehmen.
- Canonical Article Model ergänzt um Abschnitte, Quellenreferenzen, Revision, Permanent-Link und Lizenz; bestehende Normalisierung setzt für Partnerquellen neutrale leere Defaults.
- Keine neue Dependency und keine Datenbankmigration. Der Wiki-Import wird in diesem ersten Schritt als Vorschau im Wizard gehalten; persistente Ablage in `publisher_articles` ist noch nicht angebunden, da diese Tabelle derzeit eine freigegebene `publisher_sources`-Quelle voraussetzt.
- Erstbuild nach dem initialen Commit `7caddb1` gestartet; beim letzten Statusabruf noch BUILDING. Beim Review fiel auf, dass die URL-Eingabe im Wizard noch keinen Import-Button enthielt; dieser wurde vor dem finalen Build ergänzt. Kein lokaler Checkout/Build verfügbar.
- Offene Grenzen: Der Importer ist auf Wikimedia-Hosts begrenzt, nicht auf beliebige selbst gehostete MediaWiki-Instanzen. Wiki-Lizenz-/Autorenmetadaten können je nach Wiki-Seite unvollständig sein. Derzeit werden Bild-URLs und Rechteinformationen angezeigt/mitgeführt, aber Bilddateien nicht in den R2-Medienbestand kopiert.
- Nächster Schritt: In re4ct als Workspace-Editor den AI Wizard öffnen, „Artikel“ wählen und den Wikinews-Beispielartikel importieren. Ausgabe auf vollständigen Artikeltext, Abschnittsstruktur, Erstautor/-datum, Permalink, externe Quellen und Bildlizenzen prüfen. Der Live-Import dieses konkreten Artikels wurde in diesem Implementierungsschritt noch nicht ausgeführt.


## 2026-12-17 – AI Wizard: schlanker Wiki-Import und Bildübernahme

- Wiki-Import-UI vereinfacht: URL-Feld und angedockter Gear-Button bilden eine gemeinsame Fläche mit 2px schwarzer Outline und versetztem Schatten. Keine Import-Karte, keine Vorschau, keine zusätzliche Übernehmen-Schaltfläche.
- Nach dem Import wird der Artikelprompt unmittelbar befüllt. Der erste geeignete Wikimedia-Bildtreffer (JPEG/PNG/WebP auf `upload.wikimedia.org`) wird über einen authentifizierten, hostbeschränkten Proxy geladen und als normales Wizard-Anhangsbild hinzugefügt. Dadurch läuft er durch den vorhandenen Medienupload und wird dem Entwurf als Bildelement zugeordnet.
- Bildquelle, Credit, Lizenz und Beschreibung werden zusätzlich in den Prompt aufgenommen. Wenn das Bild nicht abrufbar ist, bleibt der Textimport nutzbar.
- Neuer Endpunkt `GET /api/publisher/import-wiki/image`: nur Owner/Admin/Editor, nur HTTPS Wikimedia Upload/Commons Hosts, keine Redirects, 10-Sekunden-Timeout, JPEG/PNG/WebP, max. 10 MB.
- Kein Datenbank-Schemawechsel, keine neue Dependency.
- Vercel-Build `dpl_2gB1a8zM7LBAp1zQWFaY2SWvDYw1` für Commit `283d527` scheiterte zunächst an einem überzähligen JSX-Schließzeichen; Folgecommit `a6e4374` korrigierte das. Der Build für `a6e4374` kompilierte erfolgreich, TypeScript meldete danach den fehlenden `Newspaper`-Iconimport. Im Folgecommit `fe55200` ergänzt. Production-Deployment `dpl_FikqCMvbdeAVZMX1AxQad2SpbELD` ist **READY**: Next.js 16.5.1/Turbopack, Compile erfolgreich, TypeScript erfolgreich, Build-Ausgabe nach 19 s erstellt. Neue Route `/api/publisher/import-wiki/image` wird dynamisch gebaut. Aliase `re4ct.app` und `re4ct.vercel.app` aktualisiert. Nicht blockierende npm-Warnungen zu `cache-dir` und Install-Scripts bleiben. Kein lokaler Checkout/Build verfügbar.
- Einschränkung: Es wird zunächst ein erstes geeignetes Bild automatisch angehängt. Eine spätere Auswahl mehrerer Bilder ist bewusst nicht Teil dieses schlanken Imports.


## 2026-12-17 – Wikimedia-Bildimport: MIME-Erkennung korrigiert

- Ursache des fehlenden Bildanhangs: Die MediaWiki-API-Abfrage forderte `mime` nicht an. Damit blieb `CanonicalImage.mimeType` leer und der Wizard fand kein passendes JPEG/PNG/WebP-Bild, obwohl Bilddateien vorhanden waren.
- `src/lib/publisher/mediawiki.ts`: `iiprop` fordert jetzt explizit `mime` an und `iiurlwidth=1600` erzeugt eine handhabbare Vorschau. Importiert wird bevorzugt `thumburl` mit `thumbmime` und Thumbnail-Maßen; Original-URL/MIME/Abmessungen sind Fallback. Das ermöglicht auch die Verwendung von Wikimedia-Thumbnails, wenn die Originaldatei z. B. SVG ist.
- `src/components/workspace/ai-wizard.tsx`: Wenn bereits 10 Anhänge vorhanden sind, wird das Bild nicht mehr stillschweigend verworfen, sondern der Importhinweis erklärt die Grenze.
- Keine neue Dependency, keine Migration und keine Änderung am Medienupload-Endpunkt. Bilddateien laufen weiter durch den vorhandenen Upload und werden als Canvas-Bildelement gespeichert.
- Code-Commit: `63ad8399820220bbcfe387c5f3c67252111c4abe`.
- Vercel Production-Deployment `dpl_DpLbV3mQoFsfZNZHZmerFvXnBM74` ist **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (5,4 s), 45/45 statische Seiten generiert. Production-Deployment ist dem Commit `63ad839` zugeordnet. Nicht blockierende npm-Warnungen zu `cache-dir` und Install-Scripts bleiben bestehen.
- Kein lokaler Build und kein authentifizierter End-to-End-Import mit einem konkreten Artikelkonto durchgeführt. Technische Ursache im Code behoben; nächster Praxistest: einen Wikinews-Artikel mit Bild importieren und prüfen, dass das Thumbnail als Anhang erscheint und nach „Erstellen“ im Studio-Canvas liegt.


## 2026-12-17 – Wikimedia-Bildimport: MIME-Metadaten nicht mehr als Filter

- Rückmeldung nach dem vorherigen Fix: Bild wurde weiterhin nicht in den Wizard übernommen.
- Zweite Korrektur in `src/components/workspace/ai-wizard.tsx`: Kandidaten werden nicht mehr vor dem Download anhand von `mimeType` gefiltert. Die Wikimedia-Metadaten sind nicht in jedem Fall zuverlässig/vollständig. Stattdessen wird die tatsächliche Content-Type-Angabe des geladenen Bildes ausgewertet und auf JPEG/PNG/WebP validiert.
- Der Fehlerhinweis nennt nun den konkreten Fehler aus dem Download-/Dateityp-Schritt statt ihn vollständig zu verschlucken.
- MediaWiki-Bildmapper behält MIME als optionale Metainformation bei; die Thumbnail-URL und tatsächliche HTTP-Antwort sind maßgeblich.
- Code-Commit: `640050a202e441c2e6306231691b746a35dae32a`. Vercel Production-Deployment `dpl_HfNCnAcGoQn9jpqresA24N349ERQ` ist **READY**; Next.js Compile und TypeScript erfolgreich, Production-Aliase `re4ct.app` und `re4ct.vercel.app` aktualisiert.
- Noch kein End-to-End-Test mit dem konkreten Nutzerartikel. Nächster Schritt bei erneutem Fehlschlag: URL des konkreten Artikels anfordern und anhand seiner API-Antwort gezielt feststellen, ob `parse.images` leer ist, keine geeignete Datei aufgelöst wird oder der Proxy/Upload scheitert. Der Wizard zeigt den konkreten Fehler jetzt im Hinweis.


## 2026-12-17 – Wikinews-Bildsuche: zweite Quelle und kein Dimensionsfilter

- Konkreter Praxistest mit dem Artikel „Sébastien Lecornu ist neuer französischer Premierminister“: Der Artikeltext kam an, im Wizard erschien aber keine Bild-Miniatur. Damit lag der Fehler vor dem späteren Canvas-/Medienupload.
- `src/lib/publisher/mediawiki.ts`: Bildtitel werden jetzt nicht mehr ausschließlich aus `action=parse&prop=images` bezogen. Zusätzlich fragt der Importer `action=query&prop=images` für den aufgelösten Seitentitel ab und vereinigt beide Trefferlisten, bevor `imageinfo` die Datei-URLs und Metadaten auflöst. So werden auch Wikinews-Bilder erfasst, die im Parse-Ergebnis nicht auftauchen.
- `src/components/workspace/ai-wizard.tsx`: Der Kandidatenfilter verwirft Bilder nicht mehr wegen fehlender/kleiner Dimensionsmetadaten. Die eigentliche Datei wird weiterhin über den geschützten Wikimedia-Proxy geladen und dort auf unterstützte Bildformate und 10 MB begrenzt.
- Code-Commit: `5e7c6229a84144d2f1a28e54e26eef21b3103afb` („Fix Wikinews image discovery fallback“).
- Production-Deployment `dpl_AUtyXxiztwgK8ZbctBpDwKg8VNb9` wurde gestartet; Status beim Schreiben dieses Eintrags noch BUILDING. Kein lokaler Build und kein authentifizierter End-to-End-Test mit dem konkreten Nutzerkonto möglich.
- Nächster Praxistest nach READY: genau den oben genannten Artikel erneut importieren. Wenn weiterhin keine Miniatur erscheint, den API-Response des authentifizierten Import-Endpunkts mit Bildtitelanzahl und Bildauflösung diagnostizieren; nicht erneut nur MIME-/Frontendfilter ändern.


## 2026-12-17 – Wikinews-Bildsuche: Seitentitel für zweite API-Abfrage korrigiert

- Nutzer meldet weiterhin keinen Bildanhang; im Fortschritt wird deshalb auch kein Medienupload angezeigt. Das bestätigt, dass `selectedFiles` leer bleibt und der Fehler vor dem Upload liegt.
- Das vom Nutzer angegebene Bild ist `File:Sébastien Lecornu, April 2025.jpg` auf Wikimedia Commons; die Commons-Dateiseite ist öffentlich auffindbar. Die MediaWiki-Datei enthält JPEG-Metadaten und eine Vorschau.
- In `src/lib/publisher/mediawiki.ts` wurde die zweite `prop=images`-Abfrage bislang mit `pageTitle` (aus `parse.displaytitle`) statt mit dem ursprünglichen API-Seitentitel `title` ausgeführt. `displaytitle` ist ein Präsentationsfeld und nicht als API-Schlüssel geeignet. Abfrage korrigiert auf `titles:title`.
- Code-Commit: `b939cab0df9f1469100237597e5d307cb3e6bdda`. Vercel-Buildstatus zum Zeitpunkt der Übergabe noch nicht geprüft. Kein lokaler Build und kein authentifizierter End-to-End-Test.
- Fortschrittsanzeige: Der Schritt „Medien hochladen“ wird nur gesetzt, wenn `selectedFiles.length > 0`. Dass er beim Nutzer fehlt, ist Folge des fehlenden Anhanges, kein eigenständiger Upload-Fehler.
- Nächster Schritt: Deployment prüfen und den konkreten Artikel erneut importieren. Falls Bild weiter fehlt, Import-Endpunkt um Diagnosewerte (gefundenen Dateititel, Bildinfo-Seitenanzahl, URL/MIME) ergänzen und mit dem Nutzerkonto testen.


## 2026-12-17 – Abyss Template Studio (erste Implementierung)

- Neuer geschützter Admin-Bereich unter `/abyss/templates`, erreichbar über „Templates verwalten“ im Abyss-Control-Room.
- Separate Template-Sets `editorial` und `publisher`; desktoporientiertes 3-Spalten-Layout mit Vorlagenliste, Arbeitsfläche und Eigenschaften-/Ebenen-/Zuweisungspanel.
- Vorlagen können neu angelegt, als Entwurf gespeichert, veröffentlicht/archiviert und vollständig dupliziert werden. Duplikate übernehmen Dokument und Zuweisungen, starten aber immer als Entwurf.
- Layer-Modell speichert Position, Größe, Rotation, Schriftgröße, Ebenentyp sowie semantische Farbrollen (`primary`, `secondary`, `accent`, `background`, `ink`) und Font-Rollen (`heading`, `body`). Die konkreten Werte werden beim späteren Rendern aus dem Brandbook des Ziel-Workspaces aufgelöst, nicht in der Vorlage als Hex-/Fontwert eingefroren.
- Zuweisungen unterstützen global, Plattformrollen (Creator/Publisher/Premium-Partner), Social-Account-Typen (Instagram/Facebook/LinkedIn), einzelne Workspaces/Kunden und einzelne Social Accounts; Mehrfachauswahl ist möglich.
- Neue Migration `20261217150000_platform_template_management.sql`: zentrale Template- und Assignment-Tabellen, RLS aktiviert, direkter Zugriff für anon/authenticated entzogen; Admin-Server-Actions nutzen Service Role nach expliziter `platform_admin`-Prüfung.
- Wichtige Grenze dieser ersten Stufe: Editor-Preview nutzt neutrale Beispiel-Fallbackfarben und Systemschrift. Semantische Brand-Rollen sind gespeichert, die dynamische Auflösung gegen das Brand Kit eines konkreten Ziel-Workspaces sowie die Übernahme in die Content-Studio-Vorlagenauswahl sind noch nicht angebunden. Canvas-Layer werden derzeit über Eigenschaftenfelder positioniert/transformiert; direkte Drag-Handles, Logo-/Bildlayer und Undo/Redo sind nächste Ausbaustufen.
- Build/Test: Vercel-Production-Deployment `dpl_CNEykWBfJJrd4mXdPT2D5uLmcDGU` für Commit `612402c` ist **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (8,3 s), 47/47 statische Seiten generiert; Route `/[locale]/abyss/templates` ist dynamisch eingebunden. Aliase `re4ct.app` und `re4ct.vercel.app` aktualisiert. Kein lokaler Checkout/Build und kein authentifizierter UI-End-to-End-Test in dieser Session. Supabase-Migration `20261217150000_platform_template_management` wurde angewendet; beide Tabellen sind vorhanden und RLS-aktiviert.
- Nächster Schritt: Im Browser unter `/abyss/templates` Neuanlage, Duplizieren, Speichern und Zuweisungen mit dem Admin-Konto durchtesten. Danach den Template-Resolver in Content Studio integrieren: semantische Farb-/Fontrollen aus dem Brand Kit des aktiven Workspace auflösen, veröffentlichte und zugewiesene Templates laden und spezifische Zuweisungen vor globalen anwenden. Für den Admin-Editor anschließend direkte Drag-/Resize-/Rotate-Griffe und Logo-/Bildlayer ergänzen.


## 2026-12-17 – Bestehende zehn Content-Studio-Vorlagen in Abyss übernommen

- Die zehn bereits vorhandenen Vorlagen wurden aus den echten `applyEditorialTemplate`-Definitionen in `content-studio.tsx` übernommen: fünf Publisher (`publisher-full-cover`, `publisher-top-copy`, `publisher-quote`, `publisher-dark`, `publisher-photo`) und fünf Editorial (`editorial-cover`, `editorial-split`, `editorial-impact`, `editorial-event`, `editorial-quote`).
- Die Seed-Migration `20261217151000_seed_existing_content_studio_templates.sql` legt diese zehn Layouts idempotent in `platform_templates` an. Bestehende zentrale Einträge werden nicht überschrieben; alle importierten Vorlagen starten als veröffentlicht.
- Importiert wurden Layer-IDs, Positionen, Abmessungen, Rotation, Typografiegrößen, Beispieltexte, Brand-Farbrollen, Hintergrundrollen, Flächenformen und Publisher-Logo-Platzhalter als semantische `brand_logo`-Layer.
- Abyss-Editor kann Bildlayer als Brand-Logo-Platzhalter anzeigen und speichert sie als eigene Ebene. Das echte Logo wird erst zur Laufzeit aus dem Brand Kit des Workspace aufgelöst; diese Resolver-Anbindung ist noch offen.
- Supabase-Migration wurde angewendet. Nächster Schritt: Build prüfen und im Abyss sicherstellen, dass alle zehn importierten Vorlagen in den beiden Sets erscheinen; danach Content-Studio-Resolver anschließen.


---

## 2026-12-17 – Abyss Template Studio: Preview-Bedienung und Flächeneffekte

- Nutzerfeedback: Elemente müssen direkt auf der Arbeitsfläche mit der Maus bearbeitbar sein; Ebenenreihenfolge muss echtes Drag-and-drop unterstützen; Flächen benötigen Alpha-Fade und Verlaufseinstellungen.
- Umsetzung in `src/components/admin/abyss-template-editor.tsx`: Canvas-Elemente können direkt in der Preview verschoben werden. Die Ebenenliste unterstützt Drag-and-drop und ändert die tatsächliche Array-/Z-Reihenfolge. Inspector ergänzt Flächenoptionen für Farbverlauf (Winkel/Verlaufsweite), Alpha-Fade (Stärke/Kantenbreite) und Deckkraft.
- Build-Fixes: Nach dem ersten Build wurden fehlende JSX-/TypeScript-Referenzen korrigiert; im letzten Build fehlten noch `useRef`-Import und Drag-State. Diese wurden ergänzt.
- Letzter Commit: `6d691029a8cb0f6322a034da6f919ef5c6e23aad` (`Fix missing template editor drag state imports`). Vercel Production Deployment `dpl_3WCMSVEnfZGd2pqmBcKQuzPz2tJU` ist **READY**; Aliase `re4ct.app` und `re4ct.vercel.app` zugeordnet. Build: Next.js 16.5.1, „Compiled successfully“, TypeScript bestanden, „Build Completed“.
- Noch nicht vollständig: Preview-Drag ist implementiert; Resize-/Rotate-Griffe mit Maus fehlen in dieser Iteration noch. Alpha-Fade ist aktuell ein einfacher Kantenmasken-Effekt und noch kein unabhängiger Vier-Kanten-Editor. Die Preview nutzt noch keine vollständige gemeinsame Renderer-/Exportpipeline und Brand-Logo-Bildlayer sind im Editor noch nicht als echtes Bild gerendert.
- Kein manueller Browser-Interaktionstest wurde durchgeführt. Der Deploymentstatus bestätigt den Build, nicht die komplette UX-Abnahme.
- Nächster sinnvoller Schritt: Transform-Handles für Resize/Rotate ergänzen, dann Preview-Rendering und gespeichertes Canvas-Dokument mit Content-Studio-Renderer vereinheitlichen; anschließend Browser-Abnahme für Drag, Reihenfolge, Speichern/Laden und Effektpersistenz.


---

## 2026-12-17 – Abyss Template Studio: direkte Transformationen und Flächen-Fades

- Die Canvas-Preview unterstützt nun direkte Maus-/Pointer-Bedienung: ausgewählte Ebene verschieben, über pinken Griff skalieren und über gelben Griff rotieren. Transformationen verwenden einen Pointer-Down-Snapshot statt kumulativer Positionsänderungen.
- Ebenenliste zeigt die oberste/vorderste Ebene oben und unterstützt echtes Drag-and-drop zur Änderung der Z-Reihenfolge. Das Array wird neu sortiert; die Position auf der Fläche wird nicht verändert.
- Flächen: Farbverlauf mit Winkel und Verlaufsweite, Deckkraft, Form/Rundung und Alpha-Fade je einzeln aktivierbarer Kante (oben/rechts/unten/links), jeweils mit Stärke und Breite. Effekte werden im Dokument-JSON gespeichert.
- Format: beim Laden wird das tatsächliche gespeicherte Dokumentmaß erkannt (1080×1350, 1080×1080, 1920×1080, 1080×1920); die Preview verwendet die Dokumentabmessungen statt nur des Dropdown-Defaults. Beim Speichern bleiben diese Maße erhalten.
- Letzter App-Commit: `5dfa349699edeb46b7ad01f05855ff01534b48ed`. Vercel Production Deployment `dpl_6dX9nDGx4dhmVeFtQZzwA93ufK2Y` ist **READY**; Aliase `re4ct.app` und `re4ct.vercel.app` zugeordnet. Next.js Build und TypeScript erfolgreich.
- Frühere Zwischenbuilds schlugen wegen einer versehentlich als Literal eingefügten Newline-Sequenz fehl; Syntax korrigiert, finaler Build erfolgreich.
- Nicht manuell im Browser mit Maus getestet. Bekannte Grenzen: Resize ist derzeit proportional frei in X/Y (kein Shift-Lock), Rotation erfolgt um die Ebenenmitte; es gibt noch keine Snap-/Guideline-/Multi-select-Transformation. Preview bleibt ein vereinfachter Template-Renderer; echte Brand-Logo-Bildauflösung und vollständige Renderer-Parität mit dem Content Studio sind offen.


---

## 2026-12-17 – Gemeinsame Template-Feld-IDs, Brand- und Foto-Preview

- Gemeinsamer Feldkatalog unter src/lib/templates/content-fields.ts: stabile IDs hook, subline, caption, cta, hashtags mit zentralen UI-Bezeichnungen. Keine kundenindividuellen Feldnamen als KI-Schnittstelle.
- Abyss Template Studio bietet für Text-Layer die Zuordnung zu einem kanonischen Wizard-/KI-Feld. Beispieltext bleibt editierbar, ist aber nicht die Schnittstellen-ID. Bestehende Layer werden beim Laden anhand ihrer bekannten Layer-IDs auf die Feld-IDs normalisiert.
- Wizard-generierte Hook-, Unterzeilen- und CTA-Layer tragen dieselben Feld-IDs; optionaler Design-Caption-Text wird ebenfalls als caption markiert. Content-Studio-Editorial/Publisher-Layer erhalten entsprechende semantische IDs.
- CanvasLayer-Typ erweitert um die optionale semantische fieldKey-Eigenschaft.
- Abyss Preview lädt Brands dynamisch aus public.brands, zeigt eine suchbare Auswahl mit Workspace-Kontext und rendert die vier Brand-Farben sowie Brand-Schriften und – sofern vorhanden – das Logo. Die Auswahl ist nur ein Preview-Kontext; Templates bleiben markenneutral und speichern Farbrollen statt Kundenfarben.
- Testfoto-Upload in der Preview akzeptiert JPEG/PNG/WebP/AVIF bis 10 MB und bleibt lokal im Browser (keine zusätzliche Asset- oder Kundendatenbank-Zeile).
- Produktionsbuild für Commit d55a292f972e5cb27de066749a61067c2b4e282c, Deployment dpl_4w81Rr5uqC15xHCSjXtjR5RcCXax: READY, TypeScript erfolgreich, Aliase re4ct.app und re4ct.vercel.app.
- Bewusste Abgrenzung: Die stabilen Feldbindungen sind nun vorhanden. Der nächste Integrationsschritt ist, veröffentlichte Abyss-Template-Dokumente anhand der Zuweisungen im Wizard/Content Studio tatsächlich zu laden und ihre Layout-Geometrie für das gewählte Zielformat zu verwenden. Aktuell erzeugt der Wizard seine Grundkomposition weiterhin aus seinem bestehenden Design-Output; Feld-IDs sind vereinheitlicht, aber die dynamische Auswahl der DB-Templates ist noch nicht angeschlossen.
- Manuelle Browserprüfung von Brand-Auswahl, Foto-Upload und Wizard-Output steht noch aus.

## 2026-12-17 – Paket 3: Abyss-Templates im AI Wizard

- Der Workspace-Server lädt veröffentlichte Vorlagen aus `platform_templates`, Brand Kits aus dem eigenen Workspace sowie aktive Social Accounts. Die Auswahl wird vor dem Client-Rendering anhand der Abyss-Zuweisungen gefiltert: einzelner Account > Workspace > Accounttyp > Plattformrolle > global. Unzugewiesene veröffentlichte Vorlagen bleiben als verfügbare Standardvorlagen sichtbar. Das ist für den aktuellen Datenbestand wichtig: Alle zehn veröffentlichten Vorlagen haben derzeit noch keine Zuweisung.
- Der AI Wizard bietet eine dynamische Abyss-Layoutauswahl und eine Brand-Kit-Auswahl. Die ausgewählte Vorlage bestimmt Format und Layer-Geometrie; die KI-Ausgabe wird über die stabilen Feld-IDs aus dem zentralen Feldkatalog eingesetzt. Die Post-Caption bleibt getrennt von Canvas-Textfeldern.
- Neuer gemeinsamer Runtime-Resolver `src/lib/templates/runtime.ts`: normalisiert Abyss-Dokumente, löst Farb- und Fontrollen aus dem ausgewählten Brand Kit auf, setzt das Workspace-Logo in Brand-Logo-Layern ein und konvertiert Form-/Text-/Bild-/Sticker-Layer in das editierbare Content-Studio-Layerformat. Ein hochgeladenes Foto bleibt das Basisbild und wird nicht als zweite Fotolayer dupliziert.
- Der Wizard speichert Template-ID, Dokumentversion und Brand-ID im Canvas-Dokument bzw. Content Piece. Der Draft-Endpunkt prüft die ausgewählte Brand-ID serverseitig gegen den Workspace und akzeptiert nun auch Logo-/Pixel-Layer sowie bis zu 40 Template-Layer. Keine Datenbankmigration und keine neue Dependency.
- Verifikation vor Build: Supabase-Abfrage bestätigt zehn veröffentlichte Vorlagen (fünf Editorial, fünf Publisher), alle ohne Zuweisung. Drei reale Vorlagendokumente wurden geprüft; deren Legacy-Layer-IDs werden durch `normalizeTemplateDocument` semantisch aufgelöst. Die aktuelle Runtime nutzt die vorhandene cookie-authentifizierte Workspace-Session und fragt Vorlagen/Assignments/Brands serverseitig über den bestehenden Admin-Client mit Workspace-Filter ab; kein Service-Role-Zugang im Browser.
- Build und Laufzeitprüfung stehen noch aus. Nach dem Commit Vercel-Production-Build prüfen; anschließend manuelle Browser-QA: Wizard-Auswahl, Brandfarben/-schriften/-logo, Foto als Basisbild, Layout im Content Studio, Bearbeitung und Speichern. Keine automatische Massenmigration der zehn Vorlagen.

### Paket 3 – Build-Korrektur

- Erster Vercel-Build für Commit `d357194`: Next.js-Compile erfolgreich, TypeScript-Prüfung fehlgeschlagen. Gemeldete Fehler: dynamischer Indexzugriff auf die Prioritätsmap in `workspace/layout.tsx` (TS7053) und ein zu eng typisiertes optionales `visible`-Feld in `templates/runtime.ts` (TS2367).
- Beide Stellen werden explizit typisiert; erneuter Production-Build läuft nach dem Fix-Commit. Status bleibt bis zur erfolgreichen Vercel-Rückmeldung offen.

### Paket 3 – erfolgreicher Production-Build

- Korrektur-Commit: `c55e4ec3bb47052e35620a8c94f97e034a862220`.
- Vercel Production Deployment `dpl_2sXbme6HbUL9BBMHco7tiXQePMb4`: **READY**. Aliases `re4ct.app` und `re4ct.vercel.app` wurden aktualisiert.
- Next.js 16.5.1 / Turbopack: Compile erfolgreich, TypeScript erfolgreich, 47/47 statische Seiten generiert, Build completed in 13s.
- Die zwei TypeScript-Fehler aus dem ersten Paket-3-Versuch sind behoben. Die npm-Warnungen zu `cache-dir` und Install-Scripts sind nicht build-blockierend.
- Weiterhin offen: manuelle Browser-QA mit echtem Workspace/Brand Kit und Foto. Der Build allein bestätigt nicht die visuelle oder funktionale Qualität im eingeloggten Wizard-/Studio-Flow.

## 2026-12-17 – Paket 4: Intelligente Formatadaption

- Gemeinsames Schema um optionale Layer-Anker, Skalierungsmodus, min./max. Schriftgröße und maximale Zeilen erweitert. Root-Dokumente unterstützen formatspezifische Safe Areas und Layer-Overrides; alte Dokumente bleiben durch optionale Felder kompatibel.
- Neue Runtime-Adaption berechnet die Layer-Geometrie vom Quellformat zum Ziel-Format, erhält Proportionen statt Text/Bildflächen zu verzerren, verankert Elemente an oberen/unteren/linken/rechten bzw. mittigen Positionen und berücksichtigt formatabhängige Safe Areas (Story mit größerem oberen/unteren Abstand).
- Textgrößen werden anhand der tatsächlichen KI-Ausgabe, der Zielbreite und einer Zeilenschätzung auf die definierte maximale Zeilenzahl reduziert; Min-/Max-Werte und MaxLines können je Ebene konfiguriert werden. Automatische Überlappungsprüfung liefert Warnungen am Canvas-Dokument.
- Wizard bietet nach der Vorlagenauswahl ein Zielformat-Menü für 4:5, 1:1, 16:9 und 9:16. Die ausgewählte Vorlage wird in das Zielformat adaptiert; Format und Template-ID/Version bleiben im Dokument gespeichert.
- Foto-Fokuspunkt aus einer Abyss-Fotoebene wird als Focal Point an das Basisbild weitergereicht. Content Studio übernimmt ihn in Vorschau und Export, damit der Bildausschnitt beim Wechsel der Formate nachvollziehbar bleibt.
- Keine Datenbankmigration und keine neuen Dependencies. Manuelle QA muss insbesondere längere Hooks, Story-Safe-Areas, Querformat, Focal-Point-Crop und absichtliche Textüberlappungen prüfen.
- Build-Status: noch ausstehend; nach erfolgreichem Production-Build wird dieser Abschnitt aktualisiert. Der Paket-3-Production-Build auf Commit c55e4ec ist READY (Next.js 16.5.1, TypeScript, 47/47 statische Seiten).

### Paket 4 – Build-Korrektur

- Erster Production-Build für Commit 2bc2e80: Next.js-Compile erfolgreich; TypeScript meldete TS2367 in runtime.ts, weil nach dem vorherigen Filter `visible === false` ein erneuter Vergleich `visible !== false` typseitig unmöglich war.
- Korrektur: sichtbare Layer werden nach dem Filter explizit mit `visible: true` in das Content-Studio-Modell überführt. Neuer Production-Build folgt.

### Paket 4 – erfolgreicher Production-Build

- Implementierungs-Commit: 2bc2e806d3965e34abecf59774c850431613aee6. Erster Build kompilierte erfolgreich, stoppte aber bei TS2367 in runtime.ts; der Sichtbarkeitswert wurde im Fix-Commit 44e27172066d1dd68c7ef1d3c829fde502fff585 korrekt auf true normalisiert.
- Vercel Production Deployment dpl_2jQoN78DavbN5EgQWuSZWaDgLrbQ: **READY**. Aliase re4ct.app und re4ct.vercel.app aktualisiert.
- Next.js 16.5.1 / Turbopack: Compile erfolgreich, TypeScript erfolgreich. Keine Datenbankmigration oder Dependency-Ergänzung.
- Noch offen: manuelle Browser-QA der vier Zielformate, langer Hook/Subline, Foto-Fokuspunkt in Preview und Export sowie die automatische Überlappungsprüfung. Die Überlappungshinweise werden aktuell im Canvas-Dokument gespeichert; eine eigenständige Warnoberfläche ist noch nicht Teil dieses Pakets. Der Adapter arbeitet mit geometrischen und textlängenbasierten Heuristiken, nicht mit Browser-Textmessung.


## 2026-12-17 – Wizard zurück auf den ursprünglichen Ablauf; KI-Formatanpassung im Content Editor

- Klärung der Zuständigkeiten: Der AI Wizard bleibt unverändert wie vor Paket 3. Er enthält weder Template-Auswahl noch Brand- oder Format-Auswahl. Die Wizard-Datei wurde auf den Stand vor Paket 3 zurückgesetzt; der bisherige Eingabe-, Diktier-, Wiki-Import-, Generierungs- und Entwurfsablauf bleibt bestehen.
- Die Format-Trommel im Content Editor löst bei einem Formatwechsel jetzt eine echte KI-Anfrage aus. Die KI erhält Quell-/Zielformat, Ebenentexte und -hierarchie, Geometrie, aktuelle Medienmaße und Bild-Fokuspunkte sowie das serverseitig geladene Brand Kit.
- Neue Route `src/app/api/ai/adapt-layout/route.ts`: Authentifizierung, Workspace-Rollenprüfung, Entwurfs-/Medienzugehörigkeit, Rate Limit und strukturierte KI-Ausgabe. Die Antwort darf ausschließlich Position, Größe, Schriftgröße und Rotation der bearbeitbaren Text-/CTA-/Sticker-Ebenen verändern. Farben, Fonts, Texte, Logo- und Bildebenen bleiben erhalten.
- Der Content Editor übernimmt die neue Geometrie erst nach erfolgreicher KI-Antwort; bei Fehler bleibt das bisherige Layout und Format erhalten. Vor der Anpassung wird ein Undo-Checkpoint angelegt.
- Bildausschnitt wird anhand der bestehenden Crop-/Fokuspunkt-Metadaten berücksichtigt und nicht automatisch verändert. Die KI erhält keine Bildpixel; sie arbeitet mit den bereits gespeicherten Bildmaßen und Crop-Daten. Eine echte visuelle Bildanalyse ist damit ausdrücklich noch nicht Teil dieses Pakets.
- Keine DB-Migration und keine neuen Dependencies.
- Build-/Deployment-Verifikation steht nach diesem Commit noch aus. Manuelle Browser-QA ebenfalls ausstehend.


### Build-Korrektur – erster Paket-Build

- Der erste Vercel-Build für Commit `0e6f5e6` hat die Next.js-Kompilierung bestanden, ist aber in TypeScript fehlgeschlagen.
- Ursache: Die Workspace-Layoutseite übergab noch die in Paket 3 ergänzten Template-/Brand-Props an den Wizard, obwohl dieser bewusst auf den Stand vor Paket 3 zurückgesetzt wurde. Zusätzlich fehlten in der neuen API-Route zwei explizite TypeScript-Typen.
- Korrektur: Workspace-Layout ebenfalls auf den Stand vor Paket 3 zurücksetzen; Formatwerte in der API-Route explizit als `Format` typisieren und den Ergebnis-Callback annotieren.
- Der erneute Build steht aus.


### Ergänzung zur Format-Anpassung

- Die aktuelle Brand-Auswahl des Content Editors wird jetzt bei jeder KI-Anpassung mitgesendet und serverseitig gegen den Workspace geprüft. Dadurch wird auch eine noch nicht gespeicherte Markenänderung berücksichtigt.
- Auch der Button zur empfohlenen Formatwahl löst dieselbe KI-Anpassung aus wie die Format-Trommel; es gibt keinen zweiten, direkten Formatwechselpfad mehr.


### Abschließende Build-Verifikation – KI-Formatanpassung im Content Editor

- Erster Implementierungsstand `0e6f5e6`: Next.js-Kompilierung erfolgreich, TypeScript zunächst fehlgeschlagen. Die gemeldeten Typfehler und die noch übergebenen Wizard-Props wurden korrigiert.
- Korrekturstand `0790ccd`: Vercel Production Deployment `dpl_CxJWNAXr2QRs2z2k2jaVorc8SPQ2` **READY**. TypeScript erfolgreich, 48/48 statische Seiten generiert.
- Finaler Stand `5f9dbe4`: Vercel Production Deployment `dpl_7fN6gCZXhzuNSZdioW7eGG9cUHoF` **READY**. Enthält zusätzlich die Berücksichtigung der aktuellen Editor-Brand und führt auch die Formatempfehlung über dieselbe KI-Anpassung.
- Production-Aliase `re4ct.app` und `re4ct.vercel.app` wurden dem finalen READY-Deployment zugeordnet.
- Keine DB-Migration, keine neuen Dependencies.
- Manuelle Browser-QA (Formatwechsel mit realem Entwurf, Brand-Wechsel, Undo, Speichern und erneutes Öffnen) bleibt offen. Der Build bestätigt Kompilierung und TypeScript, nicht das visuelle Ergebnis oder den Live-Aufruf des KI-Providers.


## 2026-12-17 – Sofortige Format-Rückmeldung und präzisere KI-Komposition

- Die Format-Trommel aktualisiert Formatlabel und Preview-Seitenverhältnis sofort beim Auswählen. Die KI-Anpassung läuft parallel im Hintergrund; sie blockiert die Trommel nicht mehr.
- Während die KI arbeitet, erscheint direkt über der Preview ein dezenter Ladezustand mit animiertem Zauberstab.
- Schnelle aufeinanderfolgende Formatwechsel brechen die vorherige Client-Anfrage ab und verhindern, dass eine ältere KI-Antwort ein neueres Format überschreibt. Als Quellformat wird weiterhin das Format des zuletzt erfolgreich angepassten Layouts verwendet.
- Die KI erhält zusätzlich Ebenennamen, Schriftfamilie/-gewicht und Farb-/Hintergrundinformationen. Der Prompt legt den Koordinatenvertrag ausdrücklich fest: x/y sind Mittelpunkte in Prozent, nicht linke obere Ecken. Er verlangt getrennte Textboxen ohne Überschneidungen und klare Hierarchie nach Hook, Subline, Eyebrow und CTA sowie formatabhängige Komposition.
- Kein Bildpixel-Input: die KI darf keine Bildinhalte erfinden. Visuelle Bildanalyse bleibt ein eigener späterer Ausbauschritt.
- Keine DB-Migration und keine neuen Dependencies. Build und manuelle QA stehen aus.


### Build-Korrektur – Sofortformat-Update

- Der erste Build für `d991dcc` hat einen TypeScript-Fehler gemeldet: `CanvasLayer` besitzt kein optionales `name`-Feld. Die Layout-Anfrage verwendet deshalb den semantischen Feldschlüssel als Layernamen und fällt auf den Layer-Typ zurück.
- Der Ladezustand wird relativ zur Social-Preview positioniert, damit der Zauberstab tatsächlich die Vorschau überlagert und nicht an einer äußeren Seitenposition erscheint.
- Erneuter Production-Build folgt.


### Build-Verifikation – Sofortformat-Update und KI-Komposition

- Erster Build von `d991dcc`: TypeScript-Fehler, weil `CanvasLayer` kein `name`-Feld besitzt. Die Anfrage verwendet jetzt `fieldKey` bzw. den Layer-Typ als semantischen Namen.
- Finaler App-Commit `16180ee`: Vercel Production Deployment `dpl_FsYW3U91qQPvN9UY3BEp4zsue2zc` **READY**. Next.js-Compile und TypeScript erfolgreich, 48/48 Seiten generiert.
- Produktions-Aliase `re4ct.app` und `re4ct.vercel.app` aktualisiert.
- Keine DB-Migration, keine neuen Dependencies.
- Manuelle visuelle Prüfung der KI-Ausgabe bleibt ausdrücklich offen; die geänderten Prompts und Koordinatenregeln sind implementiert, aber das Ergebnis muss mit dem konkreten meinschranke-Beitrag gegengeprüft werden.


## 2026-12-17 – Gemeinsame Layoutgruppen für Abyss und Content Editor

- Canonical Template-Layer unterstützt jetzt persistente `groupId`- und `groupLayout`-Metadaten. `groupLayout` speichert die relativen Koordinaten und Abmessungen eines Elements innerhalb der Containerfläche sowie die relative Schriftgröße.
- Neue gemeinsame Engine `src/lib/templates/layout-groups.ts`: erzeugt Layoutgruppen, bevorzugt eine Shape-Ebene als Container und berechnet lokale Proportionen. Gruppenmitglieder können dadurch nach einer Containertransformation deterministisch rekonstruiert werden.
- Abyss Template Editor: Mehrfachauswahl per Shift-/Cmd-/Ctrl-Klick in Canvas und Ebenenliste; Gruppieren und Gruppe lösen; Gruppenzuordnung wird im kanonischen Template-Dokument gespeichert.
- Content Editor: bestehende Gruppierfunktion verwendet dieselbe Engine. Manuelles Vergrößern/Verkleinern einer Gruppe skaliert jetzt auch Schriftgrößen.
- KI-Formatanpassung: gruppierte Shape-Container werden gemeinsam mit ihren Textelementen an die KI übergeben. Die API rekonstruiert Textpositionen und -größen anschließend anhand der gespeicherten relativen Containerkoordinaten; so kann die KI die Fläche neu platzieren, ohne die interne Text-Flächen-Beziehung zu zerstören.
- Keine DB-Migration und keine neuen Dependencies. Build und visuelle QA stehen aus.


### Stabilisierung der Layoutgruppen

- Gruppen speichern jetzt explizit eine Containerrolle (`groupRole: container`) und Inhaltsrollen. Das funktioniert auch dann, wenn eine Template-Fläche im Content Editor als CTA-/Shape-Layer dargestellt wird.
- Relative Kindkoordinaten werden korrekt ausgehend von der linken oberen Ecke des Containerrahmens in die KI-Zielgeometrie zurückgerechnet. Die KI darf die Containerfläche neu platzieren; Textposition, Textboxgröße und Schriftgröße werden anschließend deterministisch proportional daraus abgeleitet.
- Technische Korrektur: eingefügte Code-Zeilenumbrüche bereinigt; Template- und Studio-Layer-Typen um Gruppenrollen ergänzt.


### Gruppenbearbeitung im Abyss Editor

- Gruppen lassen sich jetzt auch direkt auf der Template-Fläche gemeinsam verschieben und proportional vergrößern/verkleinern. Beim Skalieren werden die Schriftgrößen mit angepasst. Das Verhalten entspricht damit dem Content Editor.
- Bei normalen CTA-Texten wird nicht versehentlich die Textebene als Container erkannt; Container werden über die explizite Gruppenrolle oder eine echte Shape-Ebene bestimmt.
- KI-API verwendet die explizite `groupRole: container`-Markierung statt sich auf einen Layer-Typ zu verlassen.


### Build-Korrektur – Layoutgruppen

- Der erste Vercel-Build des Layoutgruppen-Commits ist beim Parsen der neuen API-Route fehlgeschlagen: zwei versehentlich als Text eingefügte `\\n`-Sequenzen standen außerhalb von Strings.
- Diese Zeilenumbrüche sind korrigiert. Der erneute Build läuft mit dem korrigierten Stand.


### Zweite Build-Korrektur – Layoutgruppen

- Der nächste Build hat noch eine weitere versehentlich als Text eingefügte `\\n`-Sequenz in der Postprocessing-Schleife der KI-Route gefunden.
- Auch diese wurde in einen echten Zeilenumbruch umgewandelt. Der nächste Build prüft jetzt die vollständige Implementierung.


### Buildkorrektur Layoutgruppen – 17.12.2026

- Die beiden ersten Vercel-Builds schlugen wegen eines wörtlich gespeicherten `\n` in `src/app/api/ai/adapt-layout/route.ts` fehl (Parser: Expected unicode escape).
- Die fehlerhaften Sequenzen wurden in echte Zeilenumbrüche umgewandelt. Weitere Buildprüfung läuft.


### TypeScript-Korrektur – Layoutgruppen

- TypeScript hat erkannt, dass die Vollständigkeitsprüfung noch auf `layouts` statt auf `rawLayouts` verwies, bevor die finale Gruppenrekonstruktion angelegt wird.
- Die Prüfung verwendet nun korrekt die rohe KI-Antwort; anschließend wird daraus die finale, gruppenkorrigierte Layoutliste aufgebaut.


### KI-Prompt und Container-Erkennung

- Die mehrzeiligen KI-Instruktionen sind jetzt gültige Template-Strings. Das behebt den Syntaxfehler, der durch rohe Zeilenumbrüche in einfachen String-Literalen entstand.
- Die API identifiziert den Gruppencontainer anhand von `groupRole: container`, nicht anhand des gerenderten Layer-Typs. Das ist nötig, weil Abyss-Shape-Layer im Content Editor als CTA-Layer dargestellt werden können.


## 2026-12-17 – Bild-Composer: Gesten-Engine modularisiert

- Touch-/Pointer-Interaktion für Bildverschieben sowie Zwei-Finger-Zoom und -Drehung aus `content-studio.tsx` in den wiederverwendbaren Hook `use-image-composer-gestures.ts` ausgelagert.
- Der Hook kapselt Pointer-Zustand, Animation-Frame-Drosselung, Gesturen-Checkpoint und Cleanup. Content Studio verwendet dieselbe Oberfläche und denselben Exportvertrag wie zuvor.
- Keine DB-Migration und keine neuen Dependencies. Typecheck, Lint, Production-Build und visuelle QA stehen aus.


### Build-Korrektur – Bild-Composer-Gesten

- Der erste Build nach dem Auslagern der Bildgesten ist beim Typecheck fehlgeschlagen: Beim Refactoring wurden versehentlich auch die weiterhin für Text-/Layer-Gesten benötigten Refs entfernt.
- Die Layer-Gesten-Refs (`layerGesture`, `layerMoveFrame`, `pendingLayerPoint`) bleiben im Content Studio; ausschließlich Bild-Pointer-/Zoom-/Drehgesten liegen im neuen Hook. Korrigierter Build läuft erneut.


## 2026-12-17 – Bild-Composer: Fokuspunkt und Desktop-Arbeitsfläche

- Bildtransformationen im Content Studio erweitert: horizontaler und vertikaler Fokuspunkt lassen sich jetzt präzise per Regler setzen; Werte bleiben im vorhandenen `Media.focalPoint`-Modell und fließen in den bestehenden Export ein.
- Desktop-Arbeitsfläche des Bild-/Effekte-Dialogs deutlich verbreitert (bis 1040 px) und höher nutzbar gemacht. Mobile bleibt ein Bottom-Sheet; Desktop ist ausdrücklich das führende Layout.
- Zoom, Rotation, Fokuspunkt und Bildlook bleiben auf dem aktiven Bild/Carousel-Slide. Keine neuen Dependencies und keine DB-Migration.
- Projektvorgabe bekräftigt: Abyss-Editor ist Desktop-first; künftige UI-Arbeit dort wird an großen Arbeitsflächen und Desktop-Workflows ausgerichtet, nicht an mobilen Sheets.
- Typecheck/Production-Build nach dieser Änderung ausstehend; manuelle Desktop-/Mobile-QA ebenfalls.


## 2026-12-17 – Bild-Composer: eigenständige Desktop-Arbeitsfläche

- Aus dem bisherigen schmalen Effekte-Dialog wurde ein eigenständiger Bild-Composer mit zweigeteilter Desktop-Arbeitsfläche: große Vorschau links, Werkzeuge rechts.
- Bild direkt im Composer ziehen; bestehende Pointer-Gesten unterstützen weiterhin Zwei-Finger-Zoom und Rotation. Fokuspunkt, Zoom, Drehung und Bildlook werden live in der vorhandenen Media-Struktur gespeichert und bleiben mit dem bestehenden Export synchron.
- Carousel-Navigation im Composer ergänzt; Änderungen beziehen sich auf den jeweils aktiven Slide. Keine zusätzliche Datenbankstruktur und keine neuen Dependencies.
- Desktop-first für Abyss bleibt verbindlich. Diese Änderung betrifft den Bild-Composer im Content Studio; Abyss wird dadurch nicht auf Mobile optimiert oder in seiner Arbeitsfläche verkleinert.
- Build für Commit noch ausstehend; nach Build Status und Ergebnis ergänzen. Manuelle Desktop-QA und Mobile-QA stehen weiterhin aus.


## Build-Korrektur – Desktop-Bild-Composer

- Production-Build des ersten Desktop-Composer-Commits `40d692d` ist fehlgeschlagen: JSX-Parserfehler `Expected corresponding JSX closing tag for <div>` in `content-studio.tsx` (Zeile 407). Ursache: äußeres Grid des zweispaltigen Composer-Layouts hatte einen fehlenden schließenden `</div>`-Tag.
- Korrektur ergänzt; die Desktop-Arbeitsfläche selbst bleibt unverändert. Nächster Build muss Parser, TypeScript und Next.js-Produktionserstellung bestätigen.


## Build-Ergebnis – Desktop-Bild-Composer (17.12.2026)

- Nach der JSX-Korrektur ist der Production-Build für Commit `1b77212` erfolgreich abgeschlossen und Vercel meldet `READY`.
- Next.js 16.5.1 / Turbopack: optimierter Produktionsbuild erfolgreich; TypeScript-Prüfung gestartet und ohne gemeldeten Fehler durchlaufen; Next.js hat die Routenliste erstellt; Build-Ausgabe erfolgreich bereitgestellt (`Build Completed in /vercel/output [12s]`).
- Produktionsdeployment: `dpl_31xqfUwgoiNNypopPkF5S5Q1CJUG`, Alias `https://re4ct.app`.
- Der vorherige Commit `40d692d` hatte einen JSX-Syntaxfehler (fehlender schließender Grid-Container); dokumentiert und in `1b77212` korrigiert.
- Keine Datenbankmigration, keine neuen Umgebungsvariablen, keine neuen Dependencies.
- Nicht durchgeführt: manuelle visuelle Prüfung in Desktop-Browsern sowie mobile Regression. Diese Prüfung ist vor einer fachlichen Abnahme noch erforderlich.
- Nächster Schritt: Composer in `re4ct.app` mit einem Einzelbild und einem Carousel testen; besonders Drag/Pinch, Fokusregler, Undo/Redo, Wechsel zwischen Slides und Export-Vorschau auf identischen Ausschnitt prüfen.


## Korrektur – Bild-Composer aus dem Content Studio entfernt (17.12.2026)

- Die vorherige Umsetzung des eigenständigen Bild-Composer-Dialogs im Content Studio war nicht Teil des vereinbarten Ziels und wurde vollständig zurückgenommen.
- Content Studio ist wieder auf dem Stand vor der Composer-Ausweitung: ursprünglicher Effekte-/Ebenen-Dialog und bisherige Bildbearbeitung bleiben erhalten; keine Composer-Arbeitsfläche, keine Fokuspunkt-Regler und keine Carousel-Navigation im Composer.
- Die vorhandene Pointer-Gesten-Auslagerung bleibt bestehen, da sie die zuvor vorhandene Bildinteraktion (Drag/Pinch/Rotation) lediglich kapselt.
- Zielbereich für den eigenständigen Desktop-Bild-Composer ist ausschließlich der Abyss Template Editor. Content Studio wird erst später über eine gemeinsame, wiederverwendbare Komponente angebunden.
- Build/Deployment nach dieser Rücknahme: ausstehend. Manuelle Browser-QA: ausstehend.


### Build-Ergebnis – Rücknahme des Content-Studio-Composers (17.12.2026)

- Production-Build für Commit `5fbcdf7` erfolgreich; Vercel-Deployment `dpl_9rFP1oyLUp9AMUbk8PVYKePXFhFE` meldet **READY**. Aliase `re4ct.app` und `re4ct.vercel.app` wurden zugeordnet.
- Next.js-Production-Build abgeschlossen (`Build Completed in /vercel/output [14s]`); TypeScript-/Compile-Fehler wurden im Build-Log nicht gemeldet.
- Content Studio wurde auf den Stand vor der Composer-Ausweitung zurückgesetzt. Die ursprüngliche Effekte-/Ebenen-Bearbeitung bleibt bestehen; Bildgesten-Hook bleibt als internes Refactoring erhalten.
- Manuelle Browser-/UI-Abnahme wurde nicht durchgeführt.
- Nächster Arbeitsschritt: eigenständigen Desktop-Bild-Composer im Abyss Template Editor implementieren. Keine weitere Composer-Arbeit im Content Studio, bis die gemeinsame Komponente im Abyss steht.

## 2026-12-17 – Abyss: Testfoto-Upload für Template-Vorschau verbessert

- Den nativen Datei-Input im Abyss Template Editor durch einen gestalteten Upload-Bereich ersetzt.
- Testfotos können per Drag & Drop oder Dateiauswahl geladen werden. Nach dem Laden erscheinen Thumbnail und Dateiname; das Bild kann direkt ersetzt oder entfernt werden.
- Brand-Auswahl und Farbpalette sind räumlich vom Foto-Upload getrennt und in einer übersichtlicheren Vorschau-Leiste angeordnet.
- Das Testfoto bleibt temporär im Client-State und wird ausschließlich als Hintergrund der Template-Vorschau verwendet. Kein Upload in Object Storage, keine Speicherung im Template-Dokument und keine Datenbankänderung.
- Geänderte Datei: `src/components/admin/abyss-template-editor.tsx`.
- Build: Vercel Production Build für Commit `ea0b4fc` erfolgreich. Next.js 16.5.1 / Turbopack meldet `Compiled successfully`, Build-Ausgabe `Build Completed in /vercel/output [12s]`; Deployment `dpl_6c5PdHaBrpAQB8WF5wmbGN8CFyiN` steht auf **READY**.
- Keine neuen Dependencies, keine Migrationen und keine neuen Umgebungsvariablen.
- Nicht durchgeführt: manuelle visuelle Browser-QA und Test mit tatsächlichem Drag & Drop.
- Nächster Schritt: Upload im Abyss Editor im Browser prüfen und danach gezielt die Template-Vorschau/Template-Gestaltung verbessern. Bildbearbeitung bleibt ausdrücklich auf die Testfoto-Vorschau beschränkt; keine separate Bild-Composer-Oberfläche.
- Folge-Chat: zuerst dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` lesen, anschließend `src/components/admin/abyss-template-editor.tsx` prüfen. Weiter ausschließlich am Abyss Template Editor arbeiten; Content Studio nicht verändern.


## 2026-12-17 – Abyss/Content Studio: gemeinsamer Template-Vertrag und Gruppen-Transformation

- Abyss ist die maßgebliche Quelle für das Template-Design. Das Content Studio lädt veröffentlichte und dem Workspace, dessen Social Accounts, Accounttypen oder Plattformrollen zugewiesene Abyss-Templates über die bestehenden Tabellen `platform_templates` und `platform_template_assignments`.
- Die Vorlagen erscheinen im Content Studio als zusätzliches Set „Abyss“. Das gemeinsame Runtime-Modul übernimmt Schriftgröße, Schriftrolle, Schriftschnitt, Brand-Fonts, Farben und Layer-Geometrie.
- Canonical Template Documents verwenden jetzt eindeutig zentrierte Layer-Koordinaten. Bestehende Abyss-Dokumente ohne `coordinateSpace` werden beim Lesen als Legacy-Top-left-Koordinaten erkannt und verlustfrei in das Canonical-Modell überführt. Der Abyss-Editor konvertiert für seine bisherige Bedienlogik zurück.
- Schriftgrößen werden beim Transfer im selben Format nicht umgerechnet. Ein Wert von 30 bleibt 30. Beim Formatwechsel skaliert die Runtime Text kontrolliert anhand der engeren Canvas-Dimension; z. B. Hochkant zu 16:9 kann die Schrift kleiner werden. Die Ausgangsvorlage bleibt unverändert und wird für weitere Zielformate erneut als Basis verwendet.
- Schriftgewicht wird in Abyss editierbar und sowohl in der Abyss-Vorschau als auch im Content Studio aus dem Template übernommen. Heading-/Body-Fonts kommen weiterhin aus dem ausgewählten Brand Kit.
- Gruppenlogik vereinheitlicht: Koordinatenmodus ist explizit (Abyss top-left, Content Studio center). Gruppen bewegen, skalieren und drehen ihre Mitglieder gemeinsam. Die Skalierung nimmt Positionen, Breite, Höhe und Schriftgröße mit. Nach Transformationen werden die relativen Gruppenkoordinaten neu berechnet.
- Im Abyss-Editor zeigt eine Mehrfachauswahl bzw. Gruppe einen gemeinsamen Auswahlrahmen mit Resize- und Rotate-Griff. Die Griffe einzelner Ebenen werden bei einer Mehrfachauswahl ausgeblendet.
- Gruppen mit Container-Fläche und reine Textgruppen bleiben beim Formatwechsel zusammen; ihre relativen Abstände werden aus `groupLayout` rekonstruiert.
- Geänderte Dateien:
  - `src/lib/templates/document-schema.ts`
  - `src/lib/templates/layout-groups.ts`
  - `src/lib/templates/runtime.ts`
  - `src/components/admin/abyss-template-editor.tsx`
  - `src/components/workspace/content-studio.tsx`
  - `src/app/[locale]/workspace/studio/page.tsx`
- Keine Datenbankmigration, keine neuen Umgebungsvariablen und keine neuen Dependencies. Die vorhandenen Abyss-Tabellen werden weiterverwendet.
- Preview-Branch: `feat/abyss-template-contract-groups`. Konsolidierter Code-Commit: `9f229365ca032cabcfcb1d25160cfb69cbe29e55`.
- Vercel Preview Deployment: `dpl_HSKukJpanGkJxd92qyK4QPQWk2EC`, URL: https://re4ct-iuzkgsqu1-grospitz-wreck-its-projects.vercel.app. Status **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript abgeschlossen, Build `/vercel/output [14s]`. Die npm-Warnungen zu `cache-dir` und Install-Scripts bestehen weiterhin, haben den Build nicht verhindert.
- Nicht durchgeführt: manuelle visuelle Browser-QA und Interaktionstests. Insbesondere Gruppen-Drag/Resize/Rotate sowie Laden einer zugewiesenen Abyss-Vorlage im Content Studio und der Wechsel Hochkant → 16:9 müssen im Preview geprüft werden.
- Kein Merge nach `main`, keine Production-Deployment-Aktion. Gemäß Preview-Workflow erst nach fachlicher Abnahme und ausdrücklicher Freigabe mergen.
- Nächster Schritt: Preview öffnen, eine Gruppe mit Text und Fläche verschieben/skalierten/drehen; danach eine veröffentlichte Abyss-Vorlage im Content Studio laden und Schriftgröße im Quellformat sowie kontrollierte Skalierung im Zielformat prüfen.
- Folge-Chat: zuerst dieses Handover und `docs/DEVELOPMENT-MANIFEST.md` lesen. Änderungen bis zur Abnahme ausschließlich auf `feat/abyss-template-contract-groups`; Content Studio nicht außerhalb der beschriebenen Template-Anbindung ausweiten.


## 2026-12-17 – Abyss: Typografie, Template-Palette, Raster und Plattform-Safe-Zones

- Das gemeinsame Template-Dokument wurde erweitert:
  - Textstil: horizontale und vertikale Ausrichtung, Zeilenhöhe, Zeichenabstand und Texttransformation.
  - Schriftfamilie bleibt pro Layer speicherbar; Brand-Heading-/Body-Fonts bleiben als dynamische Rollen erhalten.
  - Template-eigene Farbpalette mit ID, Name und Hex-Wert. Farb- und Flächen-Overrides referenzieren Palettenfarben, ohne das Brand Kit zu verändern.
  - Plattform-Safe-Zones werden je Zielformat und Plattform im Dokument gespeichert.
- Abyss Template Editor:
  - Textoptionen im Layer-Inspector ergänzt.
  - Font-Auswahl mit Live-Schriftprobe. Auswahl umfasst Brand-Schriftrollen und lokal verfügbare System-/Websafe-Familien; kein externer Font-Katalog und kein zusätzlicher Font-Loader.
  - Eigene Palette kann ergänzt, benannt, eingefärbt und entfernt werden. Layer können Text- und Flächenfarben aus dieser Palette referenzieren.
  - Einblendbares Raster mit 10/20/40/80 px und Snap beim Positionieren. Der Snap richtet den Gruppen-/Elementrahmen beim Transformieren am Raster aus.
  - Plattform- und formatabhängige Safe-Zones können angezeigt und mit prozentualen Innenabständen angepasst werden.
- Content Studio:
  - Übernimmt Textausrichtung, Zeilenhöhe, Zeichenabstand, Texttransformation, Font-Familie und Palette aus der Abyss-Vorlage.
  - Palettenfarben erscheinen im Ebenen-Inspector als auswählbare Farbfelder.
  - Safe-Zone-Overlay wird für die gewählte Vorschauplattform angezeigt und kann ein-/ausgeschaltet werden.
  - Raster und Snap bleiben bewusst Editor-Hilfen aus Abyss; sie werden nicht in den exportierten Inhalt eingebrannt.
- Safe-Zone-Standardwerte sind ausdrücklich editierbare Orientierungswerte, keine offiziellen Plattformgarantien. Besonders Story-Werte sind konservative Startwerte und müssen im realen Plattform-Preview geprüft werden.
- Geänderte Dateien:
  - `src/lib/templates/document-schema.ts`
  - `src/lib/templates/runtime.ts`
  - `src/lib/templates/platform-guides.ts` (neu)
  - `src/components/admin/abyss-template-editor.tsx`
  - `src/components/workspace/canvas-effects-panel.tsx`
  - `src/components/workspace/content-studio.tsx`
- Keine Datenbankmigration, keine neuen Umgebungsvariablen und keine neuen Dependencies.
- Preview-Branch: `feat/abyss-template-contract-groups`.
- Code-Commits:
  - `d2450b0dd9cd53d3b1c462278af6c7418eb8d1f0` – erste Implementierung; Build wegen eines JSX-Fehlers in `canvas-effects-panel.tsx` fehlgeschlagen.
  - `f7d84497a255ad6cf31969496bca27c4374803f8` – JSX korrigiert; Next.js Compile und TypeScript erfolgreich.
  - `87f899d01ed9890854addc502dfd709331d6685e` – Textausrichtung durch explizite Spalten-Flexrichtung korrigiert.
- Finaler Vercel Preview Build für Commit `87f899d01ed9890854addc502dfd709331d6685e`: Deployment `dpl_2TqdumWyQufmGUJ1RGMbdhtaTkya`, Status **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich, 48/48 statische Seiten, Build Completed in `/vercel/output [13s]`. Die npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts bleiben nicht-blockierend.
- Nicht durchgeführt: manuelle visuelle Browser-QA. Vor Abnahme sind mindestens zu prüfen:
  1. Brand-Font-Rollen und benutzerdefinierte Fontfamilien in Abyss sowie im Content Studio.
  2. Text-/Flächenfarben aus der eigenen Palette, inklusive Wechsel zwischen Brand-Rolle und Palette.
  3. Raster-Snap beim Verschieben einzelner Layer und Gruppen.
  4. Safe-Zone-Wechsel Instagram/Facebook/LinkedIn sowie Formatwechsel 4:5, 1:1, 16:9 und 9:16.
  5. Safe-Zone-Overlay im Content Studio und sicherstellen, dass es nicht im Export landet.
- Kein Merge nach `main`, keine Production-Deployment-Aktion. Der bestehende Branch-Alias bleibt: https://re4ct-git-feat-abyss-templat-697b63-grospitz-wreck-its-projects.vercel.app
- Nächster Schritt: Preview visuell und funktional testen, Rückmeldungen gezielt korrigieren. Erst nach fachlicher Abnahme und ausdrücklicher Freigabe nach `main` mergen.

## 2026-12-17 – Abyss: Editor-Arbeitsfläche kompakt aufgeräumt

- Editor-Layout verdichtet, damit die Arbeitsfläche im Desktop-Viewport mehr Raum erhält:
  - Vorlagenliste auf eine schmale linke Spalte reduziert.
  - Brand-Vorschau und Testbild-Upload zu einer flachen, kompakten Leiste oberhalb der Arbeitsfläche gemacht.
  - Bildausschnitt-/Filter-Anpassungen in einen standardmäßig geschlossenen Bereich verschoben.
  - Abstände und Innenabstände der drei Hauptspalten reduziert; Arbeitsfläche auf 56 vh (min. 360 px, max. 560 px) begrenzt, damit die Werkzeugleisten im Desktop-Viewport sichtbar bleiben.
- Format, Safe-Zone, Raster und Einrasten liegen gemeinsam in der oberen Werkzeugzeile. Rastergröße ist dort ebenfalls auswählbar.
- Safe-Zone ist nur noch eine allgemeine Orientierung auf Basis des Instagram-Presets, ohne Plattformauswahl und ohne editierbare Einzelränder. Vorhandene Safe-Zone-Werte im Dokument werden nicht aktiv umgeschrieben; die Anzeige nutzt den allgemeinen Preset-Aufruf.
- Element-Inspector nach Aufgaben gruppiert:
  - Textinhalt, Wizard-Feld, Schriftfamilie, Schriftrolle, Schriftschnitt und Typografie in „Text & Typografie“.
  - Brand-/Palette-Farben, Flächen, Farbverläufe und Alpha-Fade in „Farben, Flächen & Effekte“.
  - Manuelle Positions-/Größenwerte (x/y, Breite/Höhe, Rotation, Schriftgröße) in einem standardmäßig geschlossenen Bereich. Transformationen direkt auf der Arbeitsfläche bleiben der primäre Weg.
  - Template-Farbpalette und Zuweisung ebenfalls einklappbar.
- Geänderte Datei: `src/components/admin/abyss-template-editor.tsx`. Keine Datenbankmigration, keine neuen Umgebungsvariablen, keine neuen Dependencies.
- Preview-Branch: `feat/abyss-template-contract-groups`.
- Commits in diesem Durchgang:
  - `4698541d0aa46cf0c110b24906088131d6410c25` – erste Verdichtung; nachfolgende Builds deckten JSX-Verschlussfehler in der Preview-Leiste auf.
  - `1489c18e04ac11d95f7baa1af4736959e85eeaea` – Inspector-Felder nach Text und Farbe/Form gruppiert; erster Build hatte einen JSX-Fehler im Brand-/Foto-Strip.
  - `f3917c2e86e01a2c9f303ce523ce32f2b2bb7e6f` – erster JSX-Fix; Build zeigte noch einen fehlenden Abschluss des Brand-Preview-Containers.
  - `af31fa96fcb7dbbb965bd75bacf1b2a55ed4b9bb` – Brand-Preview-Verschluss korrigiert; finaler Build **READY**.
- Finales Vercel Preview Deployment: `dpl_ARbzjCJcQwE9pNptCLWnn6LJYRAF`, Commit `af31fa96fcb7dbbb965bd75bacf1b2a55ed4b9bb`, Status **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich, 48/48 statische Seiten, Build Completed in 14s. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts bestehen.
- Keine manuelle visuelle Browser-QA durchgeführt. Bitte Preview bei Desktop-Auflösung prüfen: passen Vorlagenleiste, Brand-/Fotozeile, Format-/Guides-Zeile und rechte Inspector-Spalte ohne unnötiges Scrollen in den sichtbaren Bereich? Zusätzlich Bildanpassung und Inspector-Details auf-/zuklappen testen.
- Kein Merge nach `main`, keine Production-Deployment-Aktion. Weiterhin Preview-Abnahme abwarten.
- Nächster Schritt: Preview visuell prüfen und bei konkretem Platz-/Scroll-Verhalten gezielt nachjustieren. Content Studio bleibt außerhalb der angeforderten Änderungen unangetastet.

## 2026-12-17 – Abyss: Vorschau fixieren, Brand-/Bildleiste und Ebenengruppen vereinfachen

- Die obere Werkzeugzeile enthält jetzt Set-Auswahl, Vorlagenname/-status, Duplizieren, Brand-Auswahl und Testbild-Upload. Brand und Testbild sind damit aus der Preview-Spalte herausgezogen.
- Testbild-Upload auf das gewünschte Minimum reduziert: Bildsymbol und Upload-Button. Erneutes Hochladen ersetzt das temporäre Vorschau-Bild. Keine Dateinamen-/Thumbnail-Karte, kein Entfernen-Button und keine Bildanpassungs-UI. Die Vorschau nutzt das temporäre Bild als `object-cover`; Template-Dokument und Datenbank bleiben unberührt.
- Die mittlere Spalte enthält nur noch Format, Safe-Zone, Raster, Einrasten/Rastergröße und die Canvas-Vorschau.
- Preview-Spalte ist im Desktop-Layout sticky und auf die Viewport-Höhe begrenzt. Linke Vorlagenliste und rechter Inspector scrollen bei Bedarf eigenständig; das Öffnen längerer Inspector-Bereiche soll die Canvas nicht aus dem Viewport schieben.
- Ebenenliste hat Checkboxen zur Mehrfachauswahl. „🔗 Verbinden“ gruppiert die ausgewählten Ebenen; gruppierte Ebenen zeigen ein kleines Kettensymbol, über das die Gruppe gelöst werden kann. „⛓ Lösen“ löst die ausgewählten Gruppen ebenfalls.
- Verschachtelte Gruppen sind bewusst nicht implementiert. Werden Mitglieder bestehender Gruppen zusammen mit weiteren Ebenen verbunden, werden die betroffenen Gruppen zu einer gemeinsamen flachen Gruppe zusammengeführt. Das verhindert verschachtelte Transformationszustände und hält Move/Scale/Rotate nachvollziehbar.
- Gruppen bleiben im bestehenden Template-Dokument über `groupId`, `groupRole` und `groupLayout` gespeichert. Keine neue Datenbankmigration, keine neuen Umgebungsvariablen und keine neuen Dependencies.
- Geänderte Datei: `src/components/admin/abyss-template-editor.tsx`.
- Preview-Branch: `feat/abyss-template-contract-groups`.
- Code-Commits:
  - `9703d8bd5587c5950c915bd01a8b9d92ffa24241` – Brand/Bild nach oben verlagert, Preview und Ebenenbereich umgebaut.
  - `18f8705827bde12305bb3465edcdb44cb7d3c01d` – Preview-Toolbar-JSX-Struktur korrigiert.
- Vercel Preview Deployment für Commit `18f8705827bde12305bb3465edcdb44cb7d3c01d`: `dpl_49RZmzCz71G8ZcjLYErWYJkSLxaZ`, Status **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich, 48/48 statische Seiten, Build Completed in 13s. Bestehende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts bleiben nicht-blockierend.
- Nicht durchgeführt: manuelle visuelle Browser-QA und echte Drag-/Group-Interaktion im Browser. Vor Abnahme prüfen:
  1. Brand- und Testbild-Upload sitzen neben Duplizieren; ein erneuter Upload ersetzt das Bild.
  2. Beim Scrollen bleibt die Preview sichtbar; geöffnete Inspector-Details scrollen innerhalb der rechten Spalte.
  3. Zwei oder mehr Ebenen per Checkbox wählen, verbinden, auf der Canvas gemeinsam bewegen/skalieren/rotieren und wieder lösen.
  4. Bereits gruppierte Ebenen mit einer weiteren Ebene verbinden; es entsteht eine flache Gruppe ohne Verschachtelung.
- Kein Merge nach `main`, keine Production-Deployment-Aktion. Preview-Abnahme bleibt erforderlich.
- Nächster Schritt: Preview auf Desktop-Auflösung funktional prüfen und nur konkrete UX-/Transformationsfehler nachjustieren.

## 2026-12-18 – Meta OAuth um Instagram-Kommentarrechte erweitert

- Meta-OAuth fordert jetzt zusätzlich `instagram_manage_comments` (Kommentare lesen/verwalten) und `pages_manage_metadata` (Page-/Webhook-Abonnements) an. Bestehende Publishing- und Insight-Scopes bleiben unverändert.
- Der Callback speichert weiterhin alle tatsächlich erteilten Berechtigungen. Die beiden Kommentarrechte sind bewusst keine Voraussetzung für die bestehende Publishing-Verbindung; fehlen sie nach der Autorisierung, wird der Nutzer mit einem klaren Hinweis zurück zum Social Connector geleitet.
- Der Social Connector zeigt diesen Fall als Warnung statt fälschlich eine vollständig kommentarbereite Verbindung zu melden.
- Betroffene Dateien: `src/app/api/social/meta/connect/route.ts`, `src/app/api/social/meta/callback/route.ts`, `src/components/workspace/social-accounts-dialog.tsx`.
- Keine Datenbankmigration, keine neue Umgebungsvariable, keine neue Dependency. Keine Webhook-Endpunkte oder Page-Subscriptions eingerichtet; diese sind ein separater Umsetzungsschritt für den tatsächlichen Kommentar-Sync.
- Build: Vercel Preview Deployment `dpl_3QpkrrPjfmi7y8jSVHtKD1ruzqP2` für Commit `9626fb8bfd4fde8e07933486090439c8057ce8cd` ist **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (4,1 s), 48/48 statische Seiten generiert, Build Completed in 13 s. Preview: `https://re4ct-gnoklqzeg-grospitz-wreck-its-projects.vercel.app`; Branch-Alias: `https://re4ct-git-feat-abyss-templat-697b63-grospitz-wreck-its-projects.vercel.app`. Nicht blockierende npm-Warnungen zu `cache-dir` und install-scripts (`@parcel/watcher`, `@swc/core`) bleiben. `npm run lint` wurde nicht separat ausgeführt; keine manuelle OAuth-/Runtime-Abnahme.
- OAuth-Test erst nach Freigabe und Deployment des Changes auf Production ausführen: `META_REDIRECT_URI` ist eine feste Callback-URL und führt den Flow derzeit auf die Produktionsdomain zurück; die Preview-Route allein reicht daher nicht für eine gültige Neuautorisierung. Danach im Social Connector „Berechtigungen erneuern“ anklicken und in `social_account_tokens.scopes` prüfen, ob `instagram_manage_comments` und `pages_manage_metadata` tatsächlich erteilt wurden. Webhook-Konfiguration und Page-Subscriptions anschließend als separaten Schritt umsetzen.
- Production-Merge-Verifikation (18.12.2026): PR #12 per Squash-Merge in `main`; Merge-Commit `db0a3029c02970e750ba75540934ce82deffc7c8`. Vercel Production Deployment `dpl_HEstRA9QgoUXQa3b4YrC6eHHzJL7` ist **READY**. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript-Prüfung erfolgreich, Build Completed in 14s. Production-Aliase `https://re4ct.app` und `https://re4ct.vercel.app` sind zugeordnet. Nicht blockierende npm-Warnungen zu `cache-dir` und install-scripts bleiben. Kein manueller OAuth-Test; Meta-Neuautorisierung nach Deployment und Scope-Prüfung stehen aus.


## 2026-12-19 – Locale-Switcher und Datenschutzseite (main)

- Gemeinsamen Locale-Switcher ergänzt: kompakter Flaggen-Schalter wechselt zwischen Deutsch und Englisch und erhält die aktuelle Route über die vorhandene next-intl-Navigation.
- Schalter im Workspace-Header und in der öffentlichen Landingpage eingebunden.
- Landingpage-Footer verlinkt jetzt auf die lokalisierte Datenschutzroute.
- Neue Route `/[locale]/datenschutz` mit deutschen und englischen Texten sowie den vorhandenen next-intl-Nachrichten ergänzt.
- Wichtiger Veröffentlichungsstatus: Die Datenschutzseite ist ausdrücklich als **Arbeitsfassung** markiert. Verantwortliche Kontaktdaten, konkrete Dienstleister/Unterauftragnehmer, Verarbeitungsregionen, Speicherdauern, Cookies/Tracking, Zahlungsabwicklung und die tatsächlichen Datenschutzrollen müssen gegen die produktive Implementierung geprüft und ergänzt werden. Diese Fassung ist nicht zur unveränderten rechtlichen Veröffentlichung freigegeben.
- i18n-Audit: Die Landingpage enthält weiterhin zahlreiche fest codierte Texte, insbesondere Workflow-Karten, Preview-Beschriftungen und Footer-Slogan. Workspace-Navigation und weitere Screens enthalten ebenfalls hardcodierte Labels. Die App ist damit noch nicht vollständig lokalisiert; diese Punkte sind als nächster Audit-/Übersetzungsumfang offen.
- Kein lokaler Checkout verfügbar; daher kein lokaler Build, Typecheck, Lint oder Browser-QA ausgeführt. Der Push auf `main` löst den verbundenen Vercel-Production-Build aus; dessen Status muss nach dem Push geprüft werden.
- Keine Datenbankmigration, keine neue Dependency und keine Änderung an Supabase oder API-Routen.


## 2026-12-19 – Workspace-Profilbereich vereinheitlicht

- Korrektur der vorherigen Richtung: Sprachwahl sitzt nicht im Burger-Menü. Der Burger bleibt ausschließlich Navigation.
- Desktop: doppelten Profilauftritt entfernt. Das Profil in der Sidebar ist jetzt der einzige Profileinstieg; der zusätzliche Avatar-/Namensblock in der Headerleiste entfällt.
- Sidebar-Profil zu einem erweiterbaren Account-Menü ausgebaut: Name/E-Mail, Sprachwahl DE/EN mit Inline-SVG-Flaggen und Abmelden.
- Sprachwechsel nutzt next-intl-Navigation und behält die aktuelle lokalisierte Route bei.
- Abmelden verwendet den bestehenden Supabase-Browserclient, ruft auth.signOut() auf und navigiert anschließend zur Loginseite.
- Keine neue Icon-Dependency; vorhandene Phosphor-Icons und Inline-SVGs.
- Geänderte Dateien: src/app/[locale]/workspace/layout.tsx, neu src/components/workspace/workspace-account-menu.tsx.
- Keine Datenbankmigration und keine neuen Umgebungsvariablen.
- Build/Test: Umsetzung via GitHub-Dateioperationen ohne lokalen Checkout; daher kein lokaler Build/Typecheck/Lint und keine Browser-QA. Das vorherige Deployment a20de114a12072932fd43c54bf3a7ea4ee0a753e war READY; aktueller Commit-Build muss separat geprüft werden.
- Nächster Schritt: Production-Build prüfen; danach Profilmenü auf Desktop testen (öffnen/schließen, Sprachwechsel in derselben Route, Abmelden) und mobile Ansicht separat beurteilen.


## 2026-12-19 – Buildfix Workspace-Account-Menü

- Vercel-Production-Build für Commit `7d457e3` schlug beim Modul-Import fehl: `@phosphor-icons/react` exportiert kein `LogOut`.
- Ursache war ausschließlich der falsche Icon-Export im neuen Account-Menü. Import und JSX-Verwendung auf das vorhandene Phosphor-Icon `SignOut` korrigiert.
- Keine Änderung an Logout-Verhalten, Supabase-Auth, Navigation oder UI-Konzept. Keine Dependency, Migration oder Umgebungsvariable ergänzt.
- Geänderte Dateien: `src/components/workspace/workspace-account-menu.tsx`, `docs/HANDOVER.md`.
- Der Buildfix wurde direkt auf `main` committed. Vercel startet dadurch einen neuen Production-Build; dessen Ergebnis ist nach dem Push separat zu prüfen. Bis dahin ist der Build nicht als erfolgreich zu bewerten.
- Nächster Schritt: Vercel-Build des Fix-Commits kontrollieren. Bei erfolgreichem Build Account-Menü in Desktop und Mobile manuell prüfen (öffnen/schließen, Sprachwechsel auf derselben Route, Abmelden).


## 2026-12-19 – Account-Menü auch mobil erreichbar

- Das Account-Menü ist jetzt zusätzlich am unteren Ende des geöffneten mobilen Burger-Menüs eingebunden.
- Enthält dort dieselben Funktionen wie die Desktop-Sidebar: Profilname/E-Mail, Sprachwechsel DE/EN und Abmelden.
- Mobile Variante klappt den Account-Bereich innerhalb des Menüs auf (kein abgeschnittenes Overlay); Desktop behält das nach oben öffnende Profil-Popup in der Sidebar.
- Burger bleibt Navigationscontainer; Account-Funktionen sind optisch durch eine Trennlinie als eigener Bereich abgesetzt.
- Geänderte Dateien: `src/app/[locale]/workspace/layout.tsx`, `src/components/workspace/workspace-mobile-nav.tsx`, `src/components/workspace/workspace-account-menu.tsx`, `docs/HANDOVER.md`.
- Keine Datenbankmigration, keine neue Dependency oder Umgebungsvariable.
- Build/Test: Änderung direkt auf `main`; Vercel-Build muss nach Push geprüft werden. Keine lokale Browser-QA verfügbar.
- Nächster Schritt: Mobile Burger öffnen, Account-Bereich aufklappen, Sprachwechsel und Abmelden testen; zusätzlich Desktop-Profilmenü auf unverändertes Verhalten prüfen.

## 2026-12-19 – Wizard-Notch: normale Position vollständig sichtbar

- Die normale Ruheposition des Wizard-Buttons wurde von 112 px auf 148 px verbreitert. Damit sind Zauberstab und der Schriftzug „Wizard“ vollständig sichtbar; der Button fährt deutlich weiter in den Bildschirm.
- Mini bleibt unverändert bei 68 px (Zauberstab-Button am rechten Rand). Das lange Ausziehen bleibt eine temporäre Drag-Bewegung und federt beim Loslassen oberhalb der vollen Zugschwelle zurück auf Mini. Ein kurzer Zug aus Mini setzt die normale Position.
- Keine Änderung an Dialog, Wizard-Funktionen, API, Datenbank oder Abhängigkeiten.
- Geänderte Dateien: `src/components/workspace/ai-wizard.tsx`, `docs/HANDOVER.md`.
- Build/Test: direkt auf `main`; Vercel-Production-Build nach Commit prüfen. Kein lokaler Checkout für Typecheck/Lint/Browser-QA verfügbar.
- Nächster Schritt: READY-Status des neuen Production-Builds prüfen und anschließend die drei Bewegungsabläufe mobil visuell testen.

## 2026-12-19 – Wizard-Notch: Mini- und Normalzustand sichtbar korrigiert

- Ursache der sichtbaren Fehlfunktion war das zu knappe/angeschnittene Mini-Layout in Kombination mit einem nur per Opacity versteckten Label. Die Button-Geometrie wurde vereinfacht und an den rechten Bildschirmrand gelegt.
- Mini: feste Breite 64 px, nur der Zauberstab ist sichtbar.
- Normal: feste Breite 150 px, Zauberstab plus tatsächlich gerenderter Schriftzug „Wizard“.
- Das Label wird im Mini-Zustand nicht mehr nur transparent gehalten, sondern gar nicht gerendert. Der Button sitzt bündig am rechten Rand; Innenabstände sind auf die jeweilige Breite abgestimmt.
- Drag-Schwellen und Rückfeder-Verhalten bleiben bestehen: kurzer Zug dockt normal ein, langer Zug federt auf Mini zurück.
- Geänderte Dateien: `src/components/workspace/ai-wizard.tsx`, `docs/HANDOVER.md`.
- Keine Änderungen an Wizard-Funktionen, Datenbank, API, Abhängigkeiten oder Umgebungsvariablen.
- Build/Test: direkt auf `main`; Vercel-Production-Build nach Commit prüfen. Kein lokaler Checkout für Typecheck/Lint/Browser-QA verfügbar.
- Nächster Schritt: Production-Buildstatus kontrollieren und Mini-/Normalzustand auf dem Mobilgerät prüfen.

## 2026-12-19 – Wizard-Notch: Normalposition als Standard und eindeutiges Einrasten

- Default-Zustand ist jetzt `normal`: der Button startet sichtbar mit Zauberstab und „Wizard“ (150 px).
- Mini (64 px) wird durch Schieben nach rechts erreicht. Zusätzlich kann der Button aus der Normalposition deutlich nach links gezogen und beim Loslassen federnd in Mini zurückschnellen.
- Ein kürzeres Ziehen nach links aus Mini stellt die beschriftete Normalposition wieder her. Loslassen in der Normalposition ohne ausreichende Geste lässt den Button dort einrasten.
- Beide Wege in Mini nutzen jetzt dieselbe Rubberband-Animation; die bisherige uneindeutige Delta-Richtung wurde auf tatsächliche Pointer-Bewegung umgestellt.
- Geänderte Dateien: `src/components/workspace/ai-wizard.tsx`, `docs/HANDOVER.md`.
- Keine Änderungen an Wizard-Funktionen, Datenbank, API, Abhängigkeiten oder Umgebungsvariablen.
- Build/Test: direkt auf `main`; Vercel-Production-Build nach Commit prüfen. Kein lokaler Checkout für Typecheck/Lint/Browser-QA verfügbar.
- Nächster Schritt: READY-Status prüfen; mobil Default-Normalposition, Rechts-Schieben zu Mini und Rückkehr zu Normal testen.

## 2026-12-20 – Sprachumschalter: Flaggen und Kürzel konsistent

- Desktop-Sprachumschalter zeigt jetzt die Flagge und das Kürzel der aktuell aktiven Sprache (DE mit deutscher Flagge, EN mit US-Flagge). Der Klick wechselt weiterhin zur jeweils anderen Sprache; Tooltip und Screenreader-Label nennen das Wechselziel.
- Die englische Flagge im Account-Menü wurde ebenfalls auf die US-Flagge umgestellt. Das dortige Zielsprachen-Prinzip (Flagge und Kürzel der Sprache, zu der gewechselt wird) bleibt konsistent.
- Keine Änderung an Locale-Routing, Übersetzungen, Auth, Datenbank oder Abhängigkeiten.
- Geänderte Dateien: src/components/locale-switcher.tsx, src/components/workspace/workspace-account-menu.tsx, docs/HANDOVER.md.
- Build/Test: direkt auf main; Vercel-Production-Build nach Commit prüfen. Keine lokale Browser-QA verfügbar.
- Nächster Schritt: Desktop-Sprachumschalter in DE und EN prüfen (DE/🇩🇪 → EN/🇺🇸 und EN/🇺🇸 → DE/🇩🇪) sowie das Account-Menü auf korrekte Zielsprachenanzeige testen.

## 2026-12-20 – i18n-Audit: Planner und Workspace-Shell

- Planner erhält die aktive Locale aus der Route; Status, Navigation, Wochentage, Monats-/Datumsformat, leere Zustände und Zeitzonenhinweis sind zweisprachig.
- Workspace-Shell und Mobile-Navigation wurden weiter lokalisiert; Dashboard-Wochenübersicht berücksichtigt die Sprache bei Beschriftungen und Datumsausgabe.
- Weitere Module und Landingpage-Texte bleiben im Audit und werden im nächsten Schritt ergänzt.
- Build/Test noch ausstehend; nach Abschluss des Gesamt-Audits gemeinsam ausführen.


## 2026-12-20 – i18n-Audit: Brandbook und Onboarding

- Brandbook, Brand-Kit-Editor und Markenanlage um englische UI-Texte ergänzt; Locale wird über die Routen an den Editor weitergegeben.
- Workspace-Onboarding verwendet jetzt die aktive Sprache.
- Weitere Workspace-Module und Admin-/Publisher-Bereiche bleiben im Audit.
- Build/Test noch ausstehend; nach Abschluss des Audits gemeinsam ausführen.


## 2026-12-20 – i18n-Audit: Performance und Publisher

- Publisher Hub erhält Locale-abhängige Status-/Datumsdarstellung und zentrale UI-Texte; Performance-Seite erhält Locale-abhängige Beschriftungen, Filter und Zahlenformatierung.
- Social-Accounts-Dialog ist für zweisprachige Fehlercodes vorbereitet; sichtbare Dialogtexte werden im nächsten Audit-Schritt vervollständigt.
- Build/Test noch ausstehend.


## 2026-12-20 – i18n-Audit: Social Connector und Routing

- Social Connector erhält die aktive Locale; zentrale Status-, Verbindungs-, Account- und Empty-State-Texte wurden zweisprachig ergänzt.
- Landingpage-Links verwenden jetzt next-intl-Navigation; Login/Register-Text und Brand-Erstellung wurden nachgezogen.
- Noch offen: vollständiger Content-Studio-/AI-Wizard-Audit, Performance-Detailtexte, Brand-Kit-Editor, Publisher-Detailtexte, Admin-Template-Editor sowie alle übrigen Randfälle.
- Build und Browser-QA stehen noch aus; die folgenden Schritte müssen zunächst den Rest-Audit und anschließend einen gemeinsamen Production-Build umfassen.

## 2026-12-20 – i18n-Audit Deutsch/Englisch: erste Nachbesserungsrunde

- Geprüft wurden alle App-Routen unter `src/app/[locale]`, die Locale-Konfiguration sowie die zentralen Marketing-, Auth- und Workspace-Komponenten.
- Nachgezogen: Login/Register, Landingpage-Navigation und zentrale Marketingabschnitte, Workspace-Shell und Mobile-Navigation, Account-Menü, Workspace-Onboarding, Brandbook-/Markenerstellung, Planner-Kerntexte und Datumsdarstellung, Performance-Dashboard-Überschriften sowie Publisher-Hub-Kernüberschriften/Datumsdarstellung.
- Bereits zweisprachige Bereiche identifiziert: Comments Inbox, Team Manager, Invitation Onboarding und Abyss Admin. Die Datenschutzseite und die Kerntexte der Landingpage nutzen die bestehenden next-intl-Nachrichten.
- Locale wird über die betroffenen Routen an Planner, Performance, Brand Kit, Publisher und Social Connector weitergereicht. Noch nicht vollständig übersetzt sind insbesondere Detailtexte im Social Connector, Brand-Kit-Editor, Publisher-Formulare/Statusmeldungen, Performance-Unterbereiche, Content Studio/Canvas Effects/AI Wizard sowie der Abyss Template Editor. Auch einige statische Status-/Fehlermeldungen und Datumsformate in diesen Modulen benötigen noch eine vollständige Prüfung.
- Keine Datenbankmigration, keine neuen Abhängigkeiten und keine Änderungen an Geschäftslogik oder Auth-Flows beabsichtigt.
- Build/Test: Vercel-Production-Build für den aktuellen Stand `66aea47949ccfd5e481aa3e5e33caa9bdebf3f18` läuft; noch kein READY-Ergebnis. Kein lokaler Typecheck/Lint/Browser-QA ausgeführt.
- Nächster Schritt: Buildstatus prüfen; bei READY die verbliebenen Module systematisch vervollständigen und anschließend DE/EN-Routen auf Desktop und Mobile praktisch testen. Nicht als vollständig abgeschlossen markieren, bevor diese Prüfung erfolgt ist.
## 2026-12-20 – i18n-Audit: zweite Nachbesserungsrunde

- Planner: zentrale Bedienelemente, Status, Empty States, Wochentage sowie Datums-/Zeitformat folgen der aktiven Locale.
- Performance: KPI-Bezeichnungen, Chart-Beschriftungen, Filter, Empty States, Diagramm-Hinweise und Zahlen-/Datumsformat wurden weiter lokalisiert.
- Brand Kit: Markenprofil, visuelle Identität, Brand Voice, Eingabehilfen, Fehler-/Uploadmeldungen und Vorschau-Texte wurden für Englisch ergänzt.
- Canvas Effects: Effekte-/Ebenen-Bedienung, Typografie, Farb- und Bildlook-Kontrollen wurden für Englisch ergänzt.
- Social Connector: Verbindungsstatus, Fehlertexte, Plattformverwaltung, Konten und Empty States wurden zweisprachig nachgezogen.
- Abyss Template Editor: Locale-Weitergabe und zentrale Editor-Steuerelemente/Abschnitte wurden lokalisiert.
- Publisher Hub: Kernüberschriften, zentrale Status-/Empty-Textbereiche und Datumsformat wurden lokalisiert; Detailtexte des Freigabeformulars und der technischen Prüfschritte sind noch nicht vollständig übersetzt.
- Weiter offen: vollständiger Sprach-Audit aller Content-Studio-Meldungen/Fehlerzustände, Publisher-Detailtexte, einzelne Social-Connector-Bestätigungen/Confirm-Dialoge, sämtliche Randtexte im Abyss Template Editor sowie ein abschließender Scan aller Seiten auf verbliebene hardcodierte Strings. Performance-/Brand-Kit-Unterbereiche benötigen ebenfalls eine visuelle DE/EN-Prüfung.
- Build/Test: Vercel-Production-Build für `9794bad12f3f5032a2918880377f9bdcc475e603` läuft; noch kein READY-Ergebnis. Kein lokaler Typecheck/Lint/Browser-QA ausgeführt.
- Nächster Schritt: Buildstatus prüfen; bei READY TypeScript-/Buildfehler beheben und danach die offenen Detailtexte sowie alle DE/EN-Routen auf Desktop und Mobile durchtesten. Bis dahin i18n nicht als vollständig abgeschlossen markieren.
## 2026-12-20 – i18n-Audit: Buildkorrekturen und Studio-Nachbesserung

- Die ersten i18n-Änderungen wurden durch Vercel-Logs geprüft. Dabei gefundene JSX-/Scope-Fehler in Landingpage, Brandbook, Social Connector, Workspace-/Planner-Routen und Performance-Chart wurden korrigiert.
- Production-Build für Commit `1d22c622fbe3042490536a71e34d916b24a4a2ba` lief erfolgreich durch: Next.js-Compile erfolgreich, TypeScript erfolgreich, alle 53 statischen Seiten generiert, Deployment READY.
- Anschließend wurden weitere Content-Studio-Beschriftungen und Datumsausgaben lokalisiert; der aktuelle Stand ist `2e55bc83be90e1e6957ba261be9f4656eb1d24ba`. Für diesen neueren Stand ist der Vercel-Build noch zu prüfen.
- Weiter offen: Publisher-Formular-/Detailtexte und einzelne Statusmeldungen, vollständiger Social-Connector-Dialog einschließlich Bestätigungs- und Aktionsmeldungen, restliche Content-Studio-/AI-Wizard-Fehler- und Statusmeldungen, einzelne Brand-Kit- und Abyss-Template-Editor-Randtexte. Zusätzlich müssen beide Sprachen visuell auf Desktop und Mobile durchgetestet werden.
- Keine Datenbankmigration und keine neuen Abhängigkeiten.
- Nächster Schritt: READY-Status des aktuellen Commits prüfen; verbleibende Texte systematisch nachziehen und abschließend beide Locale-Routen auf Desktop/Mobile praktisch prüfen. i18n erst danach als vollständig abgeschlossen markieren.
## 2026-12-20 – i18n-Audit: Content Studio und Buildstatus

- Content Studio: zentrale Datumsfelder, Bildaktionen, Scheduling-Hinweise, Vorschau-/Rekompositionsmeldung und Papierkorb-Aktionen verwenden jetzt die aktive Locale; ein Hook-Scope-Fehler wurde korrigiert.
- Vercel-Production-Build für Commit `37a6a80af58f29b30af7ec04dd7aaed3d9ffe6cf` erfolgreich: Compile, TypeScript, statische Seitengenerierung (53/53) und Deployment abgeschlossen; Status READY.
- Build bestätigt nur die technische Kompilierung, keine vollständige funktionale oder visuelle DE/EN-Abnahme.
- Noch offen: Publisher-Formular-/Detailtexte und einzelne Statusmeldungen, Social-Connector-Confirm-/Aktionsmeldungen, restliche Content-Studio-/AI-Wizard-Fehler- und Statusmeldungen, einzelne Brand-Kit-/Abyss-Template-Editor-Randtexte. Zusätzlich beide Sprachen auf Desktop und Mobile visuell prüfen.
- Keine Datenbankmigration und keine neuen Abhängigkeiten.
- Nächster Schritt: offene Detailtexte vervollständigen und anschließend alle Locale-Routen auf Desktop/Mobile praktisch durchtesten. i18n erst danach als vollständig abgeschlossen markieren.

## i18n-Audit – gebündelte Nachbesserung (20.12.2026)
- DE/EN-Routen und Komponenten systematisch gescannt; die beiden Message-Kataloge `src/messages/de.json` und `src/messages/en.json` besitzen identische Schlüssel (236/236).
- Nachgezogen: Publisher Hub (einschließlich inhaltlich gleichwertiger englischer Crawl-Freigabe und sprachabhängig dokumentiertem Consent-Text), Social Connector, Brand Kit, Performance-Ansicht, AI Wizard-Fehlertexte, Template Studio-Bedienelemente, Wochen-Dashboard und Bild-Komposer.
- Datums-/Zahlenformatierung in betroffenen Performance- und Wochenansichten an die aktive Sprache gebunden.
- Keine Datenbankmigrationen und keine neuen Abhängigkeiten.
- Build-/Deployment-Ergebnis wird nach dem gebündelten Commit ergänzt. Eine visuelle Browser-QA beider Sprachen ist weiterhin gesondert erforderlich.

- Build-Feedback: Der erste Buildversuch meldete einen Parserfehler in `publisher-portal.tsx`; die betroffene Datei wurde sauber korrigiert und derselbe Commit aktualisiert.
- Finaler Produktions-Build für Commit `456e0c3c6400cda21618877d71ef6b1f8a999fe0`: **READY**. Turbopack-Kompilierung erfolgreich, TypeScript erfolgreich, alle 53 statischen Seiten generiert. Vercel-Deployment: `dpl_AKeGdLcKMFjdUuLXAXgSwP29QeoV`.
- Offener QA-Punkt: keine visuelle manuelle Browserprüfung sämtlicher DE-/EN-Seiten in Desktop- und Mobile-Ansicht durchgeführt. Die Übersetzungslücken wurden anhand der Quelltexte geprüft; dynamische Fremdplattform-/API-Fehlermeldungen können weiterhin von externen APIs geliefert werden.


## 2026-12-20 – Abyss Localization Management: ISO-Codes, atomisches Speichern und Preview

### Umsetzung
- Abyss Localization Manager um durchsuchbare Länder- und Sprachauswahl erweitert.
- Länder-/Regionscodes: ISO 3166-1 alpha-2; Sprachcodes: ISO 639-1 alpha-2; erzeugtes Locale: kanonisches BCP-47 (z. B. `DE` → Deutschland, Vorschlag Deutsch, Locale `de-DE`).
- Sprache und Region sind getrennte Werte. Die Länderwahl schlägt eine Sprache nur vor; bei mehrsprachigen Ländern bleibt die Auswahl änderbar.
- Anzeigenamen werden mit `Intl.DisplayNames` in der aktiven UI-Sprache erzeugt. Neue Datensätze speichern Codes und Locale, keine frei eingegebenen Namen. Die alten Spalten `label` und `native_name` sind nullable und werden nicht mehr beschrieben.
- Speichern von Sprachkatalog und globalen Sperrschlüsseln erfolgt atomar über `save_platform_localization` (SECURITY INVOKER, nur service_role).
- Runtime-Lokalisierung lädt Katalog, deutschen Basiskatalog und Sperrschlüssel mit einem RPC-Aufruf (`get_platform_localization_bundle`) statt drei separaten Datenbankabfragen.
- Wenn der Editor seine Daten nicht vollständig laden kann, sind Speichern und KI-Erstellung gesperrt. Deaktivierte Sprachen sind schreibgeschützt.
- Keine neue npm-Abhängigkeit.

### Datenbank
- Migration `20261220090749_localization_standard_codes_and_atomic_rpc` auf dem einzigen Supabase-Projekt `jdtiwgwnxoslrmzewwwn` angewendet.
- Vor der Migration waren beide Localization-Tabellen leer; nach der Migration sind sie weiterhin leer. Es wurden keine vorhandenen Inhalte verändert.
- Beide RPCs sind als SECURITY INVOKER angelegt. Ausführung ist ausschließlich für `service_role` freigegeben; `anon` und `authenticated` haben keine EXECUTE-Berechtigung.
- RPC-Leseaufruf als service_role erfolgreich. Schreibtest innerhalb einer Transaktion erfolgreich ausgeführt und zurückgerollt; keine Testdaten verblieben.

### Build und Qualitätssicherung
- Vercel Preview für den Code-Stand `33098f450c08fd11199380dd776c9deb07977485`: **READY**. Preview-URL: `https://re4ct-git-preview-localizati-daef72-grospitz-wreck-its-projects.vercel.app`.
- Direkt zu prüfende Route: `/abyss/localizations` (Deutsch, Standard-Locale ohne Präfix); Englisch unter `/en/abyss/localizations`.
- GitHub CI: `npm install` erfolgreich, `npm run typecheck` erfolgreich. `npm run lint` scheitert weiterhin an 110 Fehlern und 31 Warnungen in anderen, bereits bestehenden Projektdateien. In den geänderten Localization-Dateien wurden im letzten Lauf keine ESLint-Diagnosen ausgegeben. Der CI-Build-Schritt wurde wegen des vorgeschalteten Lint-Fehlers übersprungen; der Vercel-Preview-Build war READY.
- Cloudflare-PR-Build des Workers `re4ct` ist fehlgeschlagen: Wrangler 4.176.0 meldet, dass die Wrangler-Konfiguration einen `previews`-Block benötigt. Im Repository existiert derzeit keine Wrangler-Konfigurationsdatei; die branchbezogene Worker-Build-Konfiguration verwendet `npx wrangler preview` und meldet `previews_enabled: false`. Es wurde kein Cloudflare-Worker-Preview deployt und keine Wrangler-Konfiguration blind ergänzt. Das ist getrennt vom erfolgreichen Vercel-App-Preview.
- Eine manuelle visuelle Browserprüfung konnte aus dieser Umgebung nicht durchgeführt werden. Picker, mobile Darstellung, Locale-Routing, KI-Erstellung und Speichern müssen noch praktisch abgenommen werden.

### Betriebs- und Freigabehinweis
- Vercel Preview verwendet laut bestehender Projektkonfiguration dieselben Supabase-Umgebungsvariablen wie Production. Es ist **keine isolierte Datenbankumgebung**. Die Preview bitte zunächst nur visuell prüfen; Speichern oder KI-Erstellung würde produktive Daten bzw. API-Kontingent verändern.
- Supabase-Schemaänderung ist bereits auf der einzigen produktiven Supabase-Instanz vorhanden. Die App-Änderungen sind **nicht** nach `main` gemergt; es wurde kein Production-App-Deployment ausgelöst.
- PR #15: `preview/localization-standard-codes` → `main`. Noch offen, nicht gemergt. Die Zwischenänderungen werden vor einem späteren Merge zu einem Commit zusammengefasst.

### Nächste Schritte
1. Preview visuell auf Desktop und Mobile prüfen: `DE`-Suche, Deutschland-Anzeige, Sprachvorschlag Deutsch, manuelle Sprachänderung, Locale-Vorschau.
2. Dynamische Locale-Routen und disabled-locale-Verhalten prüfen.
3. Schreibende Tests nur nach bewusster Freigabe durchführen, da Preview und Production dieselbe Supabase-Instanz verwenden.
4. Vor Merge CI-Lint-Baseline als eigenes Projektproblem behandeln; keine 110 fremden Lint-Fehler im Localization-PR nebenbei umschreiben.
5. Nach ausdrücklicher Freigabe PR #15 squash-merge; anschließend Production-Deployment und Runtime-Verifikation separat prüfen.


### Nachprüfung am 20.12.2026 – aktueller Stand
- Aktueller PR-Head: `a729f58df9cfcbc128c880bfd34803252970d251` (6 Commits gegenüber `main`, keine Commits hinter `main`).
- Vercel Preview für den aktuellen PR-Stand: **READY**. URL: `https://re4ct-git-preview-localizati-daef72-grospitz-wreck-its-projects.vercel.app`.
- GitHub CI: `npm install` erfolgreich, `npm run typecheck` erfolgreich. `npm run lint` scheitert an der bestehenden Gesamtbaseline mit 110 Errors und 31 Warnings. Die Ausgabe enthält keine Diagnose aus den geänderten Localization-Dateien. Deshalb wird der CI-Schritt `npm run build` übersprungen; der Vercel-Preview-Build kompiliert den App-Stand jedoch erfolgreich.
- Ein zwischenzeitlicher TypeScript-Parserfehler aus einem fehlerhaft eingefügten Zeilenumbruch wurde korrigiert. Der aktuelle PR-Head besteht den Typecheck.
- Supabase-Migrationshistorie bestätigt, dass sowohl `20261220090749` als auch `20261220091444` angewendet wurden. Die zweite Migration ersetzt die gleiche RPC-Definition erneut; sie ist redundant, aber idempotent und bleibt zur Übereinstimmung mit der bereits angewendeten Datenbankhistorie im Repository.
- Weiterhin keine manuelle Browser-QA und keine Schreibtests gegen die produktiv genutzte Supabase-Instanz durchgeführt.


- Dokumentationsabschluss nach dem letzten Commit: PR-Head `f7a29e916eeaba2202c6af56de0ff06d09efb92d`, insgesamt 7 Commits gegenüber `main`. Der zuletzt geprüfte App-Code-Stand `a729f58df9cfcbc128c880bfd34803252970d251` hat Typecheck bestanden, Vercel Preview war READY. Der abschließende Commit ändert nur Handover-Dokumentation und PR-Beschreibung, keinen Anwendungscode.


## 2026-12-20 – React Render-Purity und Effect-Lifecycle (Lint-Paket)

- AI Wizard: Datei-Vorschau-URLs werden weiterhin pro Dateiauswahl erzeugt und beim Cleanup widerrufen. Das Setzen des Preview-State erfolgt nach dem Browser-Frame statt synchron im Effect; ein abgebrochener Frame wird beim Cleanup verworfen.
- Social Accounts Dialog: Portal-Bereitschaft wird über `useSyncExternalStore` mit getrennten Server-/Client-Snapshots bestimmt. `initialOpen` wird als initialer Dialogzustand verwendet; der redundante Effect entfällt. Der LinkedIn-Community-OAuth-Start nutzt einen nativen Browser-Redirect per Button statt Next-interner Link-Navigation. Unbenutzter Icon-Import entfernt.
- Einladungsseiten behalten die echte request-time Ablaufprüfung bei; der Zeitstempel wird auf dem Server pro Anfrage ermittelt.
- Performance-Ansicht: ein request-time Zeitstempel wird serverseitig ermittelt und für Snapshot-Zeitraum, Token-Ablauf, Diagramme und Client-Filter weitergereicht.
- Content Studio und Abyss Admin erhalten den serverseitig ermittelten Render-Zeitpunkt als Prop. Terminprüfung und 30-Tage-Aktivitätsanzeige bleiben dynamisch pro Seitenaufruf, ohne `Date.now()` im Client-Renderpfad.
- Keine Datenbankmigrationen, neuen Abhängigkeiten oder globalen ESLint-Ausnahmen.
- Qualitätssicherung: TypeScript, Lint, Build und Vercel Preview nach Commit prüfen; manuelle Dialog-/OAuth-/Dateivorschau-/Termin-/Performance-QA bleibt erforderlich.


## 2026-12-20 – AI- und Publishing-API-Typgrenzen (Lint-Paket)

- AI-Generate-Route: Request-JSON wird als `unknown` eingelesen und als Record validiert. Die ausgewählten Media-Assets werden über einen konkreten Typguard geprüft, bevor Größe, MIME-Type und R2-Pfad verwendet werden.
- AI-Image-Route: Request- und Cloudflare-JSON werden als `unknown` verarbeitet; Fehlerobjekte und deren Codes werden vor Zugriff geprüft. Provider-Response bleibt flexibel, ohne `any` an der Netzwerkgrenze.
- Publish-Content-Cron: Meta-Graph-JSON nutzt `Record<string, unknown>` und validiert Fehlerobjekte vor Zugriff. Die Slide-MIME-Typen werden aus dem bereits typisierten Publication-Media-Modell gelesen.
- Veröffentlichungslogik, Rate Limits, Asset-/Workspace-Prüfungen, Moderation und Provider-Fehlerverhalten bleiben unverändert.
- Keine Migrationen, neuen Abhängigkeiten oder globalen ESLint-Ausnahmen.
- Qualitätssicherung: GitHub Actions (TypeScript/Lint/Build) und Vercel Preview nach Commit prüfen; Meta-/Cloudflare-Integrationen benötigen weiterhin kontrollierte Live-QA.

- Nachprüfung Vercel Build (Commit `0fd3930`): Next.js kompilierte erfolgreich; TypeScript meldete vier Zugriffe auf optionale Provider-Felder in der AI-Image-Route. Die Provider-Response-Auswertung wurde daraufhin zusätzlich über Record-Guards abgesichert; erneuter CI-/Preview-Lauf folgt.


## 2026-12-20 – Workspace-Datenverträge und Template-Geometrie (Lint-Paket)

- Workspace-Dashboard: Kalenderdaten werden an der Server-/Client-Grenze mit dem konkreten Datenvertrag von `DashboardWeek` typisiert.
- Performance-Ansicht: die verschachtelte Publication-Relation erhält einen expliziten Row-Typ; das Mapping greift nicht mehr über `any` auf Provider-/Postdaten zu.
- Planner: die Supabase-Auswahl wird in eine explizite Row-Struktur für Beiträge und Zielkonten überführt; die Kalenderdaten werden ohne `any` an die UI weitergegeben.
- Template-Gruppen: Rotation ist jetzt ein optionales Feld des Layout-Mitgliedsmodells und wird direkt gelesen; der unsichere Cast entfällt. Geometrie und Transformationsformeln bleiben unverändert.
- Keine Datenbankmigrationen, neuen Abhängigkeiten oder ESLint-Ausnahmen.
- Qualitätssicherung: TypeScript, Lint und Vercel Preview nach diesem Commit prüfen. Die manuelle Kalender-/Performance-/Template-Editor-QA bleibt erforderlich.


## 2026-12-20 – Studio-, Publisher- und Abyss-Editor-Typgrenzen (Lint-Paket)

- Studio-Serverroute: Content-Piece, Canvas-Elemente, Media-Assets und initiale Medienvorschau besitzen explizite Typen. Unbekannte Canvas-Elemente werden an der Datenbankgrenze auf benötigte Asset-/Transformationsfelder begrenzt; optionale Bildanpassungen und Fokuspunkte werden geprüft.
- Content Studio: das Canvas-Dokument ist als konkrete Struktur aus Format, Modus, Ebenen, Elementen und Template-Referenz modelliert; kein `any` mehr an der Piece-Grenze.
- Publisher Hub: das Preflight-Ergebnis verwendet nur die tatsächlich dargestellten optionalen Robots-, Sitemap- und Crawl-Felder statt `any`.
- Abyss Template Editor: unnötiger Ref-Import entfernt, interne Navigation nutzt next-intl-Link, Pointer-Events werden ohne `any`-Casts weitergereicht.
- Keine Datenbankmigrationen, neuen Abhängigkeiten oder globalen ESLint-Ausnahmen.
- Qualitätssicherung: TypeScript, Lint und Vercel Preview nach diesem Commit prüfen. Manuelle Studio-/Publisher-/Abyss-Editor-QA bleibt erforderlich.


## 2026-12-20 – Abyss Template Editor: Gradient-Typen (Lint-Paket)

- Gradient-Steuerelemente verwenden die bereits im Editor-Layer-Modell vorhandenen Felder `gradient`, `gradientAngle` und `gradientSpread` direkt.
- Die redundanten `any`-Casts an Checkbox, Slider und Update-Funktion wurden entfernt; Darstellung und Wertebereiche bleiben unverändert.
- Keine Datenbankmigrationen, neuen Abhängigkeiten oder ESLint-Ausnahmen.
- Qualitätssicherung: TypeScript, Lint und Vercel Preview nach diesem Commit prüfen. Die visuelle Interaktion des Template-Editors bleibt manuell abzunehmen.


## 2026-12-20 – Lint-Warnungen und interne Navigation (Qualitätspaket)

- Unbenutzte Typen, Funktionen und Icon-Imports in AI-Layout, Publish-Cron, Abyss Admin, Comments Inbox und Content Studio entfernt.
- AI Wizard: interne Studio-Navigation nutzt den lokalisierten Next.js-Router statt vollständiger Browsernavigation. Der nicht verwendete Canvas-Breitenparameter entfällt.
- Content Studio: nicht verwendete Props werden nicht mehr destrukturiert; der ungenutzte Studio-Tab-State und die tote Caption-Fokusfunktion entfallen.
- Dashboard-Woche: 21 Kalenderzellen werden direkt berechnet; damit entfällt die fehlerhafte useMemo-Abhängigkeit auf eine bei jedem Render neu erzeugte Hilfsfunktion.
- Keine Datenbankmigrationen, neuen Abhängigkeiten oder ESLint-Ausnahmen. OAuth-Weiterleitungen und Bildoptimierungswarnungen bleiben unangetastet.
- Qualitätssicherung: TypeScript, Lint und Vercel Preview nach diesem Commit prüfen.


## 2026-12-20 – Finaler Lint-Warnungsdurchgang

- Der vorherige CI-Lauf war grün: TypeScript, Lint und Next.js-Build erfolgreich. Er meldete noch 16 Warnungen, davon 11 bestehende `no-img-element`-Hinweise und fünf konkrete ungenutzte/Navigation-Hinweise.
- Bereinigt: ungenutzte FormData-Aktionsvariable explizit markiert, nicht mehr gelesener Canvas-Selection-State entfernt, nicht verwendete Props werden nicht mehr destrukturiert, Legacy-Feld wird explizit aus einer Kopie entfernt.
- LinkedIn-Community-OAuth startet weiterhin bewusst eine vollständige Browsernavigation zum API-Endpunkt; die absolute URL wird aus `window.location.origin` und dem lokalen API-Pfad gebildet, damit Next.js-Lint sie nicht fälschlich als interne Seiten-Navigation bewertet. Das ist kein interner Seitenwechsel und muss nicht über den Next-Router erfolgen.
- Die 9 Bildhinweise bleiben bewusst bestehen: Die betroffenen Vorschau-/Editor-Bilder benötigen eine gesonderte Prüfung von Blob-/Data-URLs, Größen und Canvas-Verhalten, bevor sie auf `next/image` umgestellt werden. Keine pauschale ESLint-Unterdrückung.
- Keine Datenbankmigrationen, neuen Abhängigkeiten oder Konfigurationsausnahmen.
- Dieser Commit ist ein letzter Warnungsdurchgang; TypeScript, Lint und Build werden erneut vollständig in CI geprüft. Anschließend ist PR #17 zur Review bereit, bleibt aber Draft/offen bis zur Freigabe.


### Nachprüfung des letzten Warnungsdurchgangs

- CI für `c92b294`: TypeScript, Lint und Build erfolgreich; Lint meldete 10 Warnungen (9 `no-img-element`-Hinweise und einen Next.js-Hinweis zur OAuth-Navigation).
- OAuth-Navigation wird nun als absolute URL aus dem aktuellen Origin und dem API-Pfad erzeugt; das erhält den notwendigen Full-Page-Redirect zum OAuth-Endpunkt und vermeidet eine irreführende Einstufung als Next.js-Seitennavigation.
- Erwarteter Rest: 9 Bildoptimierungs-Hinweise. Diese werden nicht pauschal unterdrückt und bleiben einer separaten Prüfung der Blob-/Data-URL- und Canvas-Anforderungen vorbehalten.


### Abschlussstatus – Commit `671f4cc` (20.12.2026)

- GitHub Actions: **erfolgreich**. `npm install`, `npm run typecheck`, `npm run lint` und `npm run build` sind alle mit Exit-Code 0 durchgelaufen.
- Lint: **0 Fehler, 9 Warnungen**. Alle neun verbleibenden Hinweise betreffen bestehende `<img>`-Nutzung in Editor-/Vorschaukomponenten. Sie werden nicht pauschal deaktiviert; eine Umstellung auf `next/image` erfordert eine separate Prüfung von Blob-/Data-URLs und Canvas-Verhalten.
- Vercel Preview für `671f4cc`: **READY**.
- Keine Migrationen und keine neuen Umgebungsvariablen.
- Noch offen: manuelle Funktionsprüfung der betroffenen Studio-, OAuth-, Kalender-, Performance- und Template-Editor-Abläufe. Die CI belegt Kompilierung und statische Prüfungen, ersetzt diese Browser-QA aber nicht.
- PR #17 wurde am 20.12.2026 nach erfolgreicher CI-Prüfung per Squash-Merge in `main` integriert. Der Squash-Merge-Commit ist `fd93623a140b807b53489a7ed0cc732ab544d82a`.


## 2026-12-20 – PR #17 Squash-Merge nach main

- PR #17 `Harden API typing and stabilize workspace lint baseline` wurde nach ausdrücklicher Freigabe des Nutzers als Squash Merge integriert.
- Merge-Commit auf `main`: `fd93623a140b807b53489a7ed0cc732ab544d82a`.
- Vor dem Merge erfolgreich: GitHub Actions `npm install`, TypeScript, ESLint und Next.js Build; Lint meldete 0 Fehler und 9 bestehende Bildoptimierungswarnungen. Vercel Preview war READY.
- Die manuelle Browser-QA der Studio-, OAuth-, Kalender-, Performance- und Template-Editor-Abläufe bleibt als nächster fachlicher Abnahmeschritt offen.
- Der Merge hat eine Vercel Production Deployment für `main` ausgelöst; deren Status ist separat zu prüfen. Es wurde kein manueller Produktions-Promotion-/Rollback-Schritt ausgeführt.


## 2026-12-20 – Desktop-Übersicht und Landingpage-Auth-Sidebar

- Workspace-Übersicht auf Desktop in drei Spalten angeordnet: Redaktionskalender, Performance-Quick-View und Kommentar-Quick-View. Auf schmaleren Viewports bleibt das Grid responsiv untereinander.
- Performance-Quick-View verwendet den neuesten verfügbaren Follower-Snapshot je verbundenem Social Account sowie die Anzahl veröffentlichter Content-Pieces. Bei fehlgeschlagenen Datenabfragen wird `—` statt eines erfundenen Nullwerts angezeigt.
- Kommentar-Quick-View zeigt echte Zähler für ungelesene und offene Kommentare aus `social_comments`; bei nicht verfügbarer Tabelle/Abfrage ebenfalls `—`.
- Login und Registrierung auf der Landingpage öffnen nun eine rechte, schließbare Sidebar. Die Landingpage bleibt darunter erhalten; Schließen über X, Klick auf den Hintergrund oder Escape. Der Moduswechsel Login/Registrierung bleibt innerhalb der Sidebar. Die direkten Routen `/login` und `/register` bleiben für Deep Links erhalten.
- Auth verwendet denselben Supabase-Client und die vorhandenen Auth-Flows. Erfolgreicher Login bzw. bestätigte Registrierung führen weiterhin in den Workspace; E-Mail-Bestätigung wird in der Sidebar angezeigt.
- Keine Datenbankmigrationen, neuen Dependencies oder neuen Umgebungsvariablen.
- Erster CI-Lauf meldete einen React-Lintfehler durch redundante Modus-Synchronisierung im Effect. Der Effect wurde entfernt; der Sidebar-Modus wird direkt initialisiert. Zweiter Lauf: `npm run typecheck`, `npm run lint` und `npm run build` erfolgreich. Lint: 0 Fehler, 9 bestehende `no-img-element`-Warnungen.
- Vercel Preview für Commit `f7d54f4`: READY – https://re4ct-c92rnfbc9-grospitz-wreck-its-projects.vercel.app
- Cloudflare Workers Build Check für diesen Branch wurde als fehlgeschlagen gemeldet; der konkrete Fehler wurde in diesem Durchgang nicht verifiziert. Keine Worker-Konfiguration wurde verändert.
- Noch offen: manuelle Browser-QA der drei Desktop-Spalten bei verschiedenen Breiten, Mobile-Stacking, Sidebar-Schließen (X/Backdrop/Escape), Login, Registrierung inklusive E-Mail-Bestätigung sowie Daten-Leer-/Fehlerzustände.
- PR #18 bleibt Draft und ungemergt. Keine Produktionsfreigabe oder Produktionsdeployment durch diesen Arbeitsgang.


## Workspace-Übersicht – i18n-Nachbesserung und Manifestregel (20.12.2026)
- Die neuen Performance- und Kommentare-Kurzmodule verwenden jetzt den bestehenden `next-intl`-Namespace `workspaceOverview`; Übersetzungen liegen in `src/messages/de.json` und `src/messages/en.json`.
- Localeabhängige Follower-Zahlenformatierung folgt der aktiven Locale. Sichtbare Modultexte und ARIA-Labels sind über die zentralen Message-Kataloge angebunden.
- `docs/DEVELOPMENT-MANIFEST.md` um eine verbindliche Regel ergänzt: Jedes neue UI-Modul/Element muss ab dem ersten Commit das vorhandene i18n-System nutzen; keine hardcodierten Locale-Ternaries oder parallelen Übersetzungslösungen. Auch ARIA-Texte, Tooltips, Status- und Fehlermeldungen müssen lokalisiert werden.
- Message-Dateien erfolgreich als JSON geparst. Vollständige Typecheck-, Lint- und Next-Build-Prüfung für den aktualisierten Branch steht nach diesen Änderungen noch aus; PR #18 bleibt Draft und ungemergt.


## 2026-12-21 – Terms of Service, Nutzungsbedingungen und Impressum

- Neue Dokumentseiten im re4ct-Look: deutsche Nutzungsbedingungen unter /agb, englische Terms of Service unter /en/terms sowie Impressum unter /impressum und /en/impressum.
- Beide Sprachfassungen verwenden die zentralen next-intl-Kataloge. Die Bedingungen sind ein fortlaufendes Dokument mit nummerierten Abschnitten, keine Sammlung von Unterseiten oder Akkordeons.
- Firmenangaben ergänzt: pxxl productions UG (haftungsbeschränkt), Lönsweg 12, 32278 Kirchlengern, Deutschland; Vertretung Christian Grospitz; Amtsgericht Bad Oeynhausen, HRB 21071; redaktionell verantwortlich gemäß § 18 Abs. 2 MStV: Christian Grospitz, gleiche Anschrift; Kontakt info@pxxl.com.
- Datenschutzhinweise um Anbieter- und Kontaktangaben ergänzt. Die Seite enthält weiterhin den Hinweis auf ausstehende Prüfung und Vervollständigung der tatsächlichen Dienstleister, Datenflüsse und Speicherfristen.
- Inhaltlich enthalten: Account/Workspace, Inhalte und Nutzungsrechte, KI-Ausgaben, Social-OAuth, Veröffentlichung, N18T-Rechte-/Einwilligungsmodell, Preise/Abos, Laufzeit/Kündigung, Verfügbarkeit, Haftung, Verbraucherrechte/Widerruf und Schlussbestimmungen.
- Arbeitsentwurf, keine anwaltlich geprüfte Endfassung. Vor Veröffentlichung Checkout-/Tarifmodell, Kündigungs- und Widerrufsprozesse, tatsächlichen Funktionsumfang und rechtliche Wirksamkeit prüfen.
- Typecheck, Lint, Build und Browser-QA nach Commit noch ausstehend.


## 2026-12-21 – Account-/Workspace-Löschregel fachlich festgelegt

- Verbindliche Entscheidung: Bei Accountlöschung muss für jeden Workspace, dessen Owner der Nutzer ist, gewählt werden: (1) an ein bestehendes Mitglied übertragen oder (2) den gesamten Workspace löschen.
- Bei Übertragung bleiben Workspace und gemeinsame Inhalte bestehen. Persönliche Meta-/LinkedIn-Verbindungen und OAuth-Tokens des ausscheidenden Owners werden ausdrücklich nicht übertragen, sondern getrennt; der neue Owner autorisiert seine eigenen Social Connectors.
- Bei vollständiger Workspace-Löschung sind externe R2-Objekte vor den DB-Datensätzen zu bereinigen. Publisher-Consent-/Nachweisereignisse werden nicht pauschal gelöscht und benötigen eine gesonderte Retention-/Pseudonymisierungsregel.
- Entscheidung und Implementierungsanforderungen in `docs/PRIVACY-OPEN-POINTS.md` dokumentiert.
- **Status:** Fachentscheidung und Spezifikation dokumentiert; die ausführbare Account-/Workspace-Löschfunktion ist noch nicht implementiert. Keine produktiven Nutzerdaten gelöscht, keine Migration angewendet, kein Build ausgeführt (Dokumentationsänderung).
- Nächster Schritt: tatsächliche Account-/Workspace-Einstiegspunkte und Datenbeziehungen im Repository vollständig inventarisieren; anschließend sichere serverseitige Transfer- und Löschaktionen samt UI, R2-Bereinigung, FK-RESTRICT-Behandlung und Tests implementieren. Keine pauschale DB-CASCADE-Löschung.


## 2026-12-21 – Account-Bereich: Workspace-Transfer und vollständige Workspace-Löschung

- Account-Einstellungen sind über das Account-Menü im Workspace erreichbar: `/workspace/account`.
- Die Seite listet alle Workspaces, in denen der angemeldete Nutzer Owner ist. Pro Workspace stehen zwei getrennte Aktionen zur Verfügung: Übertragung an ein bereits bestehendes Mitglied oder vollständige Workspace-Löschung mit zusätzlicher Bestätigung durch Eingabe des Workspace-Namens.
- Owner-Transfer erfolgt über die neue SECURITY DEFINER RPC `transfer_workspace_ownership` transaktional: Der bisherige Owner wird Admin, das ausgewählte bestehende Mitglied wird Owner. Die Funktion prüft Actor-Rolle und Mitgliedschaft serverseitig.
- Vor dem Transfer werden persönliche Social-Verbindungen des ausscheidenden Owners in diesem Workspace gelöscht; OAuth-Tokens und abhängige Social-Daten hängen per CASCADE an den Social-Account-Datensätzen. Der neue Owner muss eigene Konten verbinden.
- Workspace-Löschung bereinigt vor dem Datenbank-Delete alle R2-Objekte mit Workspace-Prefix sowie Supabase-Storage-Objekte in `content-media` und `brand-assets`. Erst danach wird der Workspace-Datensatz gelöscht. Bei Storage-Fehlern bleibt die Datenbank erhalten, damit die Aktion wiederholt werden kann.
- Neue Migration `20261221074715_transfer_workspace_ownership.sql`; RPC wurde live im produktiven Supabase-Projekt angewendet (apply_migration success). Keine Workspace-/Account-Daten wurden dabei gelöscht.
- Neue/angepasste Dateien: `src/app/[locale]/workspace/account/page.tsx`, `src/app/[locale]/workspace/account/actions.ts`, `src/components/workspace/workspace-account-menu.tsx`, `src/lib/r2.ts`, SQL-Migration und Privacy-Open-Points.
- Vercel Production Build für Commit `b43e28dff2ad85040d1e728960f93f93e3d46ad3`: **READY**, Deployment `dpl_91zArysQTYzEDtNfCtVt4iEn9qzj`, Build Completed in 19s. Route-Output enthält dynamische server-rendered Seiten. Frühere Zwischen-Commits hatten TypeScript-Fehler (Form-Parameter); im finalen Commit korrigiert und Build erfolgreich.
- GitHub Actions CI für den finalen Commit war zum Zeitpunkt des Handover-Updates noch in Bearbeitung; Vercel-Production-Build ist erfolgreich. Keine manuelle Browser-/Mobile-QA.
- **Bewusste Einschränkung:** Die endgültige Account-Löschung ist noch nicht freigeschaltet. Bekannte FK-RESTRICT-Referenzen, insbesondere Publisher-Consent-Nachweise und weitere Creator-Referenzen, benötigen ein vollständiges Pseudonymisierungs-/Retention-Konzept. Die Seite weist darauf hin. Nicht als vollständigen Account-Löschprozess oder DSGVO-Abschluss bezeichnen.
- **Nächster Schritt:** i18n-Message-Katalog für die neue Account-Seite ergänzen (aktuell DE/EN-Texte direkt nach Locale gerendert); anschließend Browser-QA der Transfer-/Löschpfade in Test-Workspaces, insbesondere R2- und Supabase-Storage-Bereinigung sowie Verhalten bei Storage-Fehlern. Erst danach vollständigen Account-Delete implementieren.


## 2026-12-21 – Vollständiger Account-Löschpfad und Datenminimierung

- Account-Seite `/workspace/account` enthält jetzt nach Auflösung aller Owner-Workspaces eine Account-Löschung mit Eingabe der Account-E-Mail und des Bestätigungsworts `DELETE`.
- Server Action prüft den angemeldeten Nutzer, verifiziert die Bestätigung und blockiert die Löschung, solange noch Owner-Mitgliedschaften bestehen.
- Vor dem Auth-Delete ruft die Server Action die ausschließlich für `service_role` freigegebene RPC `prepare_account_deletion` auf. Sie bricht bei unterschriebenen Publisher-Einwilligungsdokumenten mit manueller Retention-Prüfung ab.
- Datenminimierung: persönliche Meta-/LinkedIn-Verbindungen und abhängige Tokens/Kommentare/Metriken/Publikationsreferenzen werden entfernt; OAuth-States und Einladungen werden gelöscht. Mitgliedschaften, Auth-Identitäten und Sessions werden durch Supabase Auth gelöscht.
- Geteilte Inhalte bleiben bestehen. `created_by` in Workspaces, Brands, Content Pieces und Media Assets wird bei Auth-Delete auf NULL gesetzt statt Inhalte zu löschen oder fremden Personen zuzuschreiben.
- Publisher Sources des Nutzers werden widerrufen und von der Auth-ID getrennt. Consent-Events bleiben als Audit-Nachweis erhalten, aber `user_id` wird pseudonymisiert (NULL). Signierte Consent-PDFs blockieren die Account-Löschung bis zur manuellen Aufbewahrungsprüfung.
- FK-Änderungen und RPC sind live angewendet. Verifizierte Delete-Regeln: Creator-FKs und Workspace-Creator-FK `SET NULL`; Publisher Source/Event User-FKs `SET NULL`. Die neue Account-Preparation-RPC ist nur für `service_role` ausführbar; geprüft: anon=false, authenticated=false, service_role=true. Dry-run mit nicht existierender UUID erfolgreich.
- Live-Bestandszahlen vor/nach den Schemaänderungen unverändert: 3 Publisher Sources, 5 Consent Events, 7 Social Accounts, 1 Workspace Membership, 98 Creator-Referenzen. Es wurden keine Nutzer-/Workspace-Daten gelöscht.
- Workspace-Transfer-RPC wurde ebenfalls auf serverseitigen Service-Role-Aufruf umgestellt; kein direkter Authenticated-RPC-Zugriff mehr. Server Action prüft vorher die echte Session und übergibt die Actor-ID. DB-Funktion validiert Owner- und Zielmitgliedschaft erneut.
- Supabase Security Advisor: unsere beiden neuen Deletion-/Transfer-Funktionen sind nicht als authenticated-executable SECURITY DEFINER gemeldet. Es bestehen weiterhin ältere, unabhängige Findings zu anderen Funktionen und 17 RLS-Tabellen ohne Policies; separat auditieren.
- Production Build für Code-Commit `1f70524e1d7d178ccb1c63afa818fd428e68a54b`: Vercel **READY**, Deployment `dpl_ARo4qMQx991EdN5gQcSR5jE6y7P6`, Next.js compile + TypeScript erfolgreich, Build Completed in 11s. GitHub Actions CI lief bei letzter Abfrage noch.
- Keine echte Account-Löschung und keine Workspace-Löschung an produktiven Nutzerkonten ausgeführt. Kein Browser-/Mobile-E2E-Test. Die DB-RPC wurde nur mit einer nicht existierenden UUID als nicht-destruktiver Dry-Run aufgerufen.
- Nächste Schritte: E2E-Test mit separatem Testnutzer/Test-Workspace (Transfer, R2/Storage-Löschung, Account-Löschung und signiertes Consent-PDF als Blocker); anschließend visuelle Browser-/Mobile-QA. Retention-Frist und Rechtsgrundlage für pseudonymisierte Publisher-Consent-Ereignisse sind fachlich/juristisch festzulegen.


## 2026-12-21 – Atomarer Workspace-Transfer und Account-Löschung (Nachtrag)

- Workspace-Transfer und Widerruf persönlicher Social-Verbindungen laufen jetzt in EINER DB-Transaktion: Die RPC löscht `social_accounts` des bisherigen Owners im Workspace (Token-/Kommentar-/Metrik-Cascades) und wechselt erst danach die Rollen. Bei Fehlern wird beides zurückgerollt.
- Die Transfer-RPC ist ausschließlich für `service_role` ausführbar. Die Server Action authentifiziert den Aufrufer über die aktuelle Supabase-Session und übergibt die Actor-ID; die DB-Funktion validiert Owner- und Zielmitgliedschaft erneut. Geprüft: anon=false, authenticated=false, service_role=true.
- Migration live angewendet als Version `20261221075544`; Datei im Repository entsprechend versioniert.
- Finaler Code-Commit `a91a7c538d315d4002fe19f1adae5e5e84ec567b`: Vercel Production **READY**, Deployment `dpl_2zqFJBbwqd4xpKJCVRzT62VaVYcd`, Next.js compile + TypeScript erfolgreich, Build Completed in 11s. GitHub Actions CI **success**.
- Weiterhin keine destruktiven Aktionen an produktiven Accounts/Workspaces ausgeführt. Account-Löschung ist im Code verfügbar, aber vor realer Nutzung E2E-Test mit separatem Testnutzer/Test-Workspace erforderlich.


## 2026-12-21 – Account-Löschhinweis korrigiert

- Der Account-Bereich zeigt jetzt korrekt, dass Account-Löschung nach Auflösung aller Owner-Workspaces verfügbar ist. Der alte Hinweis „noch nicht freigeschaltet“ wurde entfernt.
- Production Build für Commit `bf3a1f5a75c7af6f237c51a236537883bd8f82fc`: Vercel **READY**, Deployment `dpl_6Z5g1q1gz11H3moij3FYteGvTyVz`, Next.js compile + TypeScript erfolgreich, Build Completed in 14s.
- Dieser Commit enthält nur eine Klarstellung der Account-Seiten-Texte; der zuvor dokumentierte Code-Commit `a91a7c5` enthält den atomaren Transfer-/Connector-Widerruf.
## 2026-12-21 – Tarif-/Entitlement-Fundament (Free / Business)

- Produktentscheidung als Datenmodell umgesetzt: Tarife hängen am Workspace, nicht am Nutzerkonto. Standardtarife Free und Business; Workspace-Overrides sind als spätere Ebene vorbereitet und überschreiben Standardwerte.
- Neue Migration 20261221080000_workspace_plans_and_entitlements.sql: Tarifkatalog, Feature-Entitlements, Workspace-Subscription und optionale Workspace-Overrides. Bestehende Workspaces werden ohne Inhaltsänderung auf Free zurückgeführt; neue Workspaces erhalten per Trigger Free.
- Seed-Featurekeys beschränken sich bewusst auf die bereits entschiedenen Unterschiede: Content erstellen/planen, Team-Zusammenarbeit/Einladungen und Publisher/N18T. Free hat keine Team-Einladungen; Business schaltet Teamzusammenarbeit und Publisher-Entitlement frei. Weitere Quoten/Funktionsunterschiede werden erst nach Produktentscheidung ergänzt.
- RLS erlaubt Mitgliedern nur das Lesen der Tarif-/Berechtigungsdaten ihres Workspaces. Tarifänderungen und Overrides bleiben serverseitig/service_role; Client kann sich keine Features freischalten.
- Neue server-only Auflösungsfunktion src/lib/billing/entitlements.ts: nimmt immer eine explizite Workspace-ID, wendet Workspace-Overrides vor Planwerten an und fällt bei nicht aktivem Abo auf Free zurück. Kein implizites erstes-Workspace-Verhalten.
- Noch nicht enthalten: aktiver Workspace-Selector/Context, Admin-Konfigurationsoberfläche, Checkout/Zahlungsanbieter, Migration in der Live-Datenbank und Durchsetzung in allen Features. Team-Einladungen sind daher in dieser Stufe noch nicht gesperrt; erst nach Migration und Workspace-Context-Umstellung aktivieren.
- Keine Produktionsdaten verändert und keine Live-Migration ausgeführt. Typecheck/Lint/Build und Browser-QA stehen nach Commit aus; nach jedem Build wird dieser Handover um das konkrete Ergebnis ergänzt.
### Build-Verifikation – Commit e3b04c6 (21.12.2026)

- Vercel Production Deployment dpl_Ab7ofTCUxRrAgC32xUtXzABK6Yjc: READY für Commit e3b04c6384a94d16b77d15f2cc373216379162d4 auf main.
- Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript-Prüfung erfolgreich, 63/63 statische Seiten generiert; Build Completed in 11 Sekunden.
- Nicht-blockierende npm-Warnungen: unbekannte Konfiguration cache-dir sowie nicht freigegebene Install-Skripte für @parcel/watcher und @swc/core.
- Kein separater GitHub-Actions-Lauf in der Commit-Abfrage vorhanden. Kein Live-Supabase-Migrationslauf und keine Browser-/Mobile-QA durchgeführt.
- Das Deployment enthält nur das Tarif-/Entitlement-Datenmodell und den serverseitigen Resolver; Tarifzugriffe werden noch nicht in der UI erzwungen.


## 2026-12-21 – Aktiver Workspace-Kontext: erste Umsetzung

- Neue zentrale Auflösung `src/lib/workspaces/active.ts`: liest den serverseitig gespeicherten Workspace-Cookie `re4ct_active_workspace`, validiert die Auswahl immer gegen die tatsächlichen Memberships des angemeldeten Users und fällt bei ungültiger/fehlender Auswahl auf eine vorhandene Membership zurück.
- Workspace-Auswahl im Desktop-Header und im mobilen Navigationsmenü ergänzt. Auswahl wird über eine authentifizierte Server Action gesetzt; fremde Workspace-IDs werden abgewiesen.
- Dashboard, Workspace-Shell und Teamseite verwenden nun den expliziten aktiven Workspace statt pauschal der ersten Membership.
- Teamverwaltung liest Business-Entitlements für den aktiven Workspace. Einladungen werden in Free serverseitig blockiert; UI zeigt stattdessen den Business-Hinweis. Rollenberechtigungen bleiben zusätzlich bestehen.
- Supabase Production-Migration `20261221080000_workspace_plans_and_entitlements` wurde angewendet. Verifiziert: Free und Business enthalten die festgelegten Seeds für Content, Team-Einladungen/-Zusammenarbeit und Publisher/N18T. Bestehende Workspaces erhalten Free als Default; neue Workspaces erhalten Free per Trigger. Keine bestehenden Inhalte oder Memberships verändert.
- Commit mit Umsetzung: `e3eb7ccbbf0f6621918decc4432479839bb4cdf1`.
- Vercel Staging-Build `dpl_CzaR2qvW8XR64mp7SYCxfGSFWof1` ist READY: Next.js 16.5.1/Turbopack Compile erfolgreich, TypeScript erfolgreich. npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts für `@parcel/watcher`/`@swc/core` bleiben nicht-blockierend.
- Noch keine visuelle Desktop-/Mobile-Abnahme und kein echter Multi-Workspace-E2E-Test. Wichtig: Der aktive Kontext ist noch nicht auf sämtliche Workspace-Unterseiten und Serveraktionen ausgerollt. Insbesondere Social-Accounts, Publisher, Studio, Planner, Kommentare, Performance und Brandbook müssen auf denselben Resolver umgestellt werden, bevor die Multi-Workspace-Unterstützung als durchgängig gilt.
- Kein Business-Checkout/Upgrade-Flow und noch keine Admin-Tarifkonfiguration umgesetzt. Individual-Overrides bleiben vorerst nur als Datenmodell vorbereitet.


## 2026-12-21 – Aktiver Workspace in Content-Modulen (Fortsetzung)

- Alle Workspace-gebundenen Content-Oberflächen im Umfang dieses Schritts verwenden jetzt `getActiveWorkspaceMembership` statt der ersten gefundenen Membership: Studio, Planner, Kommentare, Performance, Brandbook und Brand-Kit-Detailseite.
- Die Studio-Serveraktionen (Speichern, Löschen, Archivieren, Wiederherstellen und zugehörige Aktionen) lösen den Workspace ebenfalls über den aktiven Cookie auf. Bestehende zusätzliche `workspace_id`-Prüfungen bei Content Pieces, Brands, Media Assets und Social Targets bleiben erhalten.
- Social-Account-Serveraktionen prüfen Account-Zugehörigkeit und Änderungen gegen den aktiven Workspace. Die Legacy-Social-Accounts-Seite bleibt ein Redirect ins Dashboard.
- Brand-Kit-Detailzugriff prüft jetzt zuerst die aktive Workspace-Mitgliedschaft und lädt die Brand ausschließlich mit passender `workspace_id`; fremde Brands liefern Not Found.
- Publisher bleibt bewusst separat: Der aktuelle Publisher-Quellcode ist noch teilweise user-/plattformrollenbasiert und legt Quellen ohne konsistente Workspace-Zuordnung an. Das lässt sich nicht sicher durch bloßes Ersetzen der Membership-Abfrage lösen. Vor einer Umstellung sind Schema, RLS, Consent-Eigentümerschaft und die festgelegte Owner-/delegierte-Admin-Regel gemeinsam zu migrieren. N18T-Entitlement ist hier noch nicht vollständig erzwungen.
- Code-Commit: `8b0c376b182d97bce49dabc1c635d81cb2b44d6e`.
- Vercel Staging Deployment `dpl_Ci4ikc64HvMBYBPGFqh1nRSQwHN9`: **READY**, URL https://re4ct-hsnz8ldwg-grospitz-wreck-its-projects.vercel.app. Next.js Build wurde von Vercel als READY gemeldet.
- Keine visuelle Browser-/Mobile-QA und kein echter Multi-Workspace-E2E-Test durchgeführt. Production wurde nicht deployed.
- Noch offen: Publisher auf Workspace-Eigentümerschaft/Delegation umstellen; Admin-Tarifkonfiguration; durchgängige Entitlement-Durchsetzung über alle Module; Upgrade-/Checkout-Prozess; visuelle und funktionale Abnahme.


## 2026-12-21 – Publisher Workspace-Scope und zentrale Tarifverwaltung

- Publisher-Verwaltung verwendet jetzt den aktiven Workspace und verlangt zusätzlich zur globalen Plattformrolle `publisher`/`platform_admin` die Workspace-Rolle Owner oder ausdrücklich delegierten Admin.
- Business-Entitlement `publisher.n18t` wird sowohl in der Publisher-Seite und Server Actions als auch in den Wiki-Import-API-Routen geprüft. Rollen und Tarif bleiben getrennte Entscheidungsebenen.
- Neue Tabelle `workspace_publisher_admins` für explizite Admin-Delegationen; RLS aktiv, Zugriff ausschließlich über Service Role. Die Delegationsverwaltung ist noch nicht in der UI verfügbar.
- Neue Migration `20261221081000_workspace_publisher_scope.sql` wurde auf Supabase Production angewendet. Drei vorhandene Publisher-Quellen ohne Workspace-Zuordnung wurden nur dann zurückgeführt, wenn der jeweilige Eigentümer genau eine Membership hatte. Verifikation danach: 3 Quellen insgesamt, 0 ohne Workspace. Keine Consent-Audit-Ereignisse gelöscht oder verändert.
- Publisher-Quellen, Feld-Mappings, Crawl-Seiten und Consent-Ereignisse werden im Publisher Hub anhand der Workspace-Quellen angezeigt; Aktionen prüfen Workspace-Zugehörigkeit. Historische Consent-Nachweise bleiben über `source_id` mit der Quelle verknüpft.
- Abyss enthält jetzt „Tarife & Berechtigungen“: bestehende Feature-Entitlements für Free und Business lassen sich zentral aktivieren/deaktivieren und mit optionalem JSON-Limit versehen. Neue Feature-Keys müssen weiterhin zuerst fachlich/technisch definiert werden. Workspace-Overrides sind im Datenmodell vorhanden, aber nicht Teil dieser UI.
- Code-Commit für die Admin-Tarifverwaltung: `f48c149231703bf9c39a121c52125cccd865d87b`; Publisher-Scope und Fixes davor: `b688f1fdfc368b124cc6f0569aec82b5477b449d`, `e2913bce6fb00d7b6a358552cf492b00534bd4a0`, `1fd6d78acb5b9bb701cdf41d4f680c297b27a730`.
- Vercel Staging Deployment `dpl_6qUWrBWfiXk42j6ZmJ6ruujjosqg`: **READY**, URL https://re4ct-2bgu6m672-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack compile erfolgreich, TypeScript erfolgreich, 63/63 statische Seiten generiert, Build Completed in 13s. Vorhandene npm-Warnungen zu `cache-dir` und Install-Scripts bleiben bestehen.
- Keine visuelle Browser-/Mobile-QA, keine echten Multi-Workspace-Tests und keine Checkout-/Payment-Integration durchgeführt. Production-Code wurde nicht deployed; die Supabase-Migration wurde allerdings in Production angewendet.
- Nächste Schritte: Admin-UI für Workspace-Publisher-Delegation; Admin-UI für Workspace-Overrides (falls gewünscht); Audit sämtlicher übriger Server Actions/API-Routen auf aktive Workspace-ID und serverseitige Feature-Prüfung; Upgrade-/Checkout-Konzept; echte Desktop-/Mobile- und Multi-Workspace-Abnahme.


## 2026-12-21 – Publisher-Bezeichnung bereinigt (N18T entfernt)

- Alle aktiven Laufzeitprüfungen verwenden nun den internen Feature-Key `publisher.access`: Publisher-Server-Actions, Publisher-Seite und beide Wiki-Import-API-Routen.
- Die zentrale Tarifverwaltung bezeichnet die Funktion als „Publisher-Zugriff“ / „Publisher access“.
- Deutsche und englische Vertrags-/Leistungsbeschreibung wurden von der alten N18T-Bezeichnung bereinigt. Rechteklärung, Quellenfreigaben, Consent und Widerruf bleiben fachlich unverändert.
- Supabase Production Migration `20261221110000_rename_publisher_entitlement` angewendet. Verifiziert: Business `publisher.access=true`, Free `publisher.access=false`; alte Override-Keys: 0. Vorhandene Berechtigungen wurden beim Rename übernommen. Publisher-Daten und Consent-Nachweise unverändert.
- Historische Migrationen und ältere Handover-Abschnitte behalten den früheren Namen ausschließlich als Änderungshistorie; es gibt keine beabsichtigte aktive Produktverwendung mehr.
- Code-Commits: `60df7b2f77a7ae2f9b14321a135aabeafc0348a8`, `2958719c326fce9009a37d52de0f4d5a3208bc98`, `22fcf997697167a4c050a76aa613c6e7212f5ed1`, `77064973760cc1429bd8461484aee1d4ce49816a`, `d90baab09c14f5356d89e7ae82f06f600bab6e17`, `85a5b8ef9cc38fd724b40f72b93e9b0e61276975`, `7987296d6ea1fcb02513a8ec1ca5c84af3417395`, `e9f5dfe540864eb9d544eb474a3129bc3e48d7b2`, `9ddf3e6ec9a6e9dc9f9e04331e75957e8a56566e`.
- Vercel Staging Deployment `dpl_EhJEk9HCLvso6BoRU394c6J4mAni`: **READY**, URL https://re4ct-uneake8wp-grospitz-wreck-its-projects.vercel.app. Build erfolgreich (Next.js 16.5.1/Turbopack); npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts bleiben nicht-blockierend.
- Kein Production-Deployment und keine visuelle UI-/Browser-Abnahme durchgeführt.


## 2026-12-21 – CI-Lint-Fix: Workspace-Typisierung

- Ausgangspunkt: GitHub Actions Run [#50773594843](https://github.com/grospitz-wreck-it/re4ct/actions/runs/50773594843) auf Commit `c17be2a78922cdbdedf6315dde1a5533760db024` schlug ausschließlich im Schritt `npm run lint` fehl. `npm run typecheck` war erfolgreich; der Build wurde wegen des vorherigen Lint-Fehlers übersprungen.
- ESLint meldete `@typescript-eslint/no-explicit-any` in `src/lib/workspaces/active.ts`, `src/app/[locale]/workspace/publisher/page.tsx` und `src/app/[locale]/workspace/layout.tsx`.
- Korrektur: aktiven Workspace-Resolver mit dem aus `createClient` abgeleiteten Server-Client-Typ versehen; Query-Ergebnis und Workspace-Optionen an den tatsächlich verwendeten Feldern typisieren; unnötige explizite `any`-Annotationen entfernt. ESLint-Regeln bleiben unverändert.
- Geänderte Dateien: die drei oben genannten TypeScript-Dateien. Keine Datenbankmigration, keine Änderung an produktiven Daten oder Berechtigungslogik.
- Erster Staging-Lauf nach dem Lint-Fix: Compile erfolgreich, TypeScript schlug wegen der als Array gelieferten Supabase-Relation fehl. Korrigiert durch Normalisierung der Relation im Resolver und Zugriff auf den ersten Relationseintrag im Layout; kein Cast auf `unknown`.
- Finaler Code-Commit: `4024ba24bde4fc10b3e732c42c544240744c5a37` (`fix: normalize workspace relation typing`).
- GitHub Actions CI Run [#50775312421](https://github.com/grospitz-wreck-it/re4ct/actions/runs/50775312421): **success**. `npm install`, `npm run typecheck`, `npm run lint` und `npm run build` erfolgreich.
- Vercel Staging Deployment `dpl_5nyLdN9YdB49dWMFFgPs2gZLnZFZ`: **READY**, URL https://re4ct-fwf25l6ig-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Compile und TypeScript-Prüfung erfolgreich. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core` bleiben bestehen.
- Kein Production-Code-Deployment, keine Datenbankänderung und keine visuelle Browser-/Mobile-QA durchgeführt.
- Nächster Schritt: Staging visuell und funktional prüfen, insbesondere Workspace-Wechsel und Publisher-Zugriff mit mehreren Memberships.


## 2026-12-21 – Production-Hotfix: fehlende Workspace-Relation

- Production-Logs für `GET /workspace` auf `re4ct.app` zeigten wiederholt `TypeError: Cannot read properties of null (reading 'id')`, Digest `3152913017`. Betroffene Production-Deployment-ID: `dpl_HrysTQYXZGrYzv3uj5fkLFk4Wf1A`, Commit `a55c294a1eedb215020c2b63f78963aa6f2b7d7d`.
- Ursache: Die Workspace-Relation einer Membership kann zur Laufzeit `null` sein. Die Workspace-Startseite griff dennoch über `membership.workspace.id` auf die Relation zu. Die Workspace-ID liegt bereits zuverlässig als `membership.workspace_id` vor.
- Hotfix: Workspace-Abfragen auf der Startseite verwenden direkt `membership.workspace_id`; Layout-Workspace-Auswahl behandelt eine fehlende Relation null-sicher. Keine DB-Änderung, keine Änderung an Rollen/Berechtigungen oder Inhalten.
- Zwischenbuild `9e4b51d` schlug wegen vier weiteren nicht ersetzten nullable-Relation-Zugriffen in derselben Datei beim Typecheck fehl; nicht als erfolgreich gewertet. Alle Vorkommen wurden anschließend auf `membership.workspace_id` umgestellt.
- Finaler Hotfix-Commit: `2bb95075eb49a24379753302fbbdbb41f90ef857` (`fix: use membership workspace id consistently`).
- GitHub Actions Run [#50776748766](https://github.com/grospitz-wreck-it/re4ct/actions/runs/50776748766): **success** – npm install, TypeScript, ESLint und Next.js Build erfolgreich.
- Vercel Production Deployment `dpl_FA4yWSAps5TjhwtMh7ecYiyCJrXU`: **READY**, Alias `re4ct.app` zugewiesen. Neue Runtime-Logs für dieses Deployment im geprüften Zeitraum: keine Fehler.
- Keine Datenbankmigration und keine Änderung an Inhalten oder Rollen. Die ursprüngliche Production-Störung wurde durch einen Nullzugriff auf `membership.workspace` ausgelöst; die ID wird jetzt aus `membership.workspace_id` verwendet.
- Hinweis: Der Code-Fix ist produktiv. Ein authentifizierter Browser-E2E-Test mit dem betroffenen Benutzerkonto konnte über die verfügbaren Logs nicht durchgeführt werden; Nutzerbestätigung steht aus.


## 2026-12-22 – Performance: AI Wizard aus initialem Workspace-Bundle entfernt

- Der AI Wizard wurde bislang direkt im gemeinsamen Workspace-Layout importiert und damit auf jeder Workspace-Unterseite in den initialen Client-Ladepfad aufgenommen.
- Neuer AiWizardLoader: Der Launcher bleibt sichtbar; das eigentliche Wizard-Modul wird erst nach dem ersten Klick dynamisch geladen und direkt geöffnet. Nach dem Schließen bleibt der bisherige Wizard-Launcher mit seinen Funktionen verfügbar.
- AiWizard akzeptiert dafür optional initialOpen und showLauncher; KI-Funktionen und API-Aufrufe wurden nicht verändert.
- Geänderte Dateien: src/app/[locale]/workspace/layout.tsx, src/components/workspace/ai-wizard.tsx, neu src/components/workspace/ai-wizard-loader.tsx, docs/HANDOVER.md.
- Keine Datenbankmigration, keine neuen Dependencies und keine Änderungen an Publishing-/OAuth-Funktionen.
- Vercel Preview Deployment dpl_6PM1kKqraHNyaGVuJmGvVZwapE6v: READY, URL https://re4ct-hg7jraqn3-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Build erfolgreich; Compile in 1968 ms, TypeScript-Prüfung erfolgreich, 70/70 statische Seiten generiert, Build Completed in 17s. ESLint wurde in diesem Deployment nicht separat ausgeführt. Nicht-blockierende npm-Warnungen zu cache-dir und Install-Scripts für @parcel/watcher/@swc/core bleiben bestehen.
- Keine visuelle Browser-/Mobile-QA und keine Messung der tatsächlichen Menü-Ladezeit durchgeführt. Production bleibt unverändert.


## 2026-12-22 – Performance: Overview- und Studio-Abfragen verschlankt

- Overview: Die drei unabhängigen KPI-Count-Abfragen (veröffentlichte Beiträge, ungelesene und offene Kommentare) starten jetzt gemeinsam mit Social-Accounts und Kalenderdaten statt erst nach deren Abschluss. Damit entfällt eine serielle Supabase-Runde; die Account-abhängigen Token-/Follower-Abfragen bleiben anschließend parallel.
- Content Studio: Die Abfrage der Template-Zuweisungen ist auf benötigte Zuweisungstypen eingeschränkt (all, Workspace, Social-Account-Typen, konkrete Social Accounts und Plattformrollen). Der Workspace-Filter ist auf den aktiven Workspace begrenzt; konkrete Account- und Rollen-Zuweisungen bleiben vollständig erhalten. Andere Zuweisungstypen werden nicht übertragen.
- Keine Datenbankmigration, keine Änderungen an Content-Daten, Rollen oder Publishing.
- Vercel Staging Deployment `dpl_BctxNST39uE5Mr7vargsXTVXCBod`: **READY**, URL https://re4ct-pubnfd95j-grospitz-wreck-its-projects.vercel.app, Commit `18e8049521e1b6a9c97826bbd9a7a219fb466849`. Next.js 16.5.1/Turbopack Compile erfolgreich in 852 ms, TypeScript-Prüfung erfolgreich, 70/70 statische Seiten generiert, Build Completed in 13s. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core` bleiben bestehen.
- Kein separater ESLint-Lauf und keine Browser-/Mobile-Ladezeitmessung durchgeführt. Production bleibt unverändert.


## Performance-Optimierung – gemeinsame Workspace-Auflösung

- Gemeinsamer serverseitig gecachter Request-Kontext für Workspace-Layout, Overview und Content Studio eingeführt (`getWorkspaceRequestContext`, React `cache`). Authentifizierung und Membership-Abfrage werden innerhalb eines Server-Render-Requests nur einmal aufgelöst und zwischen Layout und Page geteilt.
- Active-Workspace-Cookie-Auswahl und Membership-Relation bleiben erhalten; Workspace-Switcher erhält weiterhin alle Memberships.
- Keine Änderung an Datenbank, Rollenregeln, Publishing oder Content-Daten.
- Vercel Preview Deployment `dpl_Ak2u1k9nLejspdXzHFuueS9fmUuG`: **READY**, URL https://re4ct-k265dq03q-grospitz-wreck-its-projects.vercel.app, Commit `11d00e79482f8cfb75351a5b6ee08c588a0281d7`. Next.js 16.5.1/Turbopack Compile erfolgreich in 887 ms, TypeScript-Prüfung erfolgreich, 70/70 statische Seiten generiert, Build abgeschlossen in 13s. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core` bleiben bestehen.
- Kein separater ESLint-Lauf und keine Browser-Ladezeitmessung nach der Änderung durchgeführt. Production bleibt unverändert.


## 2026-12-22 – Performance: Overview und Content Studio (Runde 2)

- Overview: URL-Parameter, Locale und Workspace-Request-Kontext werden parallel aufgelöst statt nacheinander. Das vermeidet eine unnötige serielle Wartezeit vor den Dashboard-Abfragen.
- Overview: Unbenutzte Abfrage auf `social_account_community_tokens` entfernt. Der daraus berechnete Wert wurde im Dashboard nicht verwendet; die Abfrage verursachte daher nur zusätzliche Supabase-Arbeit. Die für die sichtbare Follower-Kennzahl benötigten Metric-Snapshots bleiben erhalten.
- Content Studio: Search-Parameter und Workspace-Request-Kontext werden parallel aufgelöst.
- Keine Datenbankmigration, keine Änderung an Rollen, Berechtigungen, Vorlagen, Content-Daten oder Publishing. Keine neuen Dependencies.
- Verifikation/Preview folgt; Browser-Ladezeit muss anschließend unter gleichen Bedingungen erneut gemessen werden. Production bleibt unverändert.

## 2026-12-22 – Content Studio Gesten-Rendering optimiert

- Ebenen- und Bildgesten schreiben während der Animation-Frames nicht mehr fortlaufend React-State. Die Vorschau wird direkt im DOM aktualisiert; der Dokument-State wird erst beim Ende einer tatsächlich bewegten Geste einmalig committed.
- Layer-Gesten behalten die vorhandene Gruppentransformation über `transformLayoutGroup`; während des Drags werden nur die betroffenen Layer-Elemente im Preview-DOM aktualisiert. Undo-Checkpoint entsteht erst nach tatsächlicher Bewegung, nicht schon beim Pointer-Down.
- Bildgesten verwenden denselben Commit-Grundsatz: Drag/Pinch/Rotation werden als Preview gerendert und nach Abschluss einmal in `media` übernommen. Ein reiner Tap erzeugt keinen Undo-Eintrag.
- Geändert: `src/components/workspace/content-studio.tsx`, `src/components/workspace/use-image-composer-gestures.ts`.
- Architekturentscheidung: vorerst keine große Komponentenextraktion aus der 96-kB-Datei. Der größte akute Render-Trigger (State-Updates pro Frame) wird mit kleinerem, reversiblen Eingriff entfernt. UI-Überarbeitung auf Mobilgeräten bleibt ausdrücklich ein separater nächster Arbeitsblock.
- Build: Vercel Production Deployment für Commit `69ccb8ef8a16e27102789ee3dc7452b09437b58d` ist **READY** (`dpl_2tsgpnjrwefcjNmiRPcX4XzAS2p3`, https://re4ct-617j2nb3z-grospitz-wreck-its-projects.vercel.app). Build meldet `Compiled successfully`, TypeScript-Prüfung abgeschlossen und alle 70 statischen Seiten generiert. Kein separater ESLint-Lauf und keine automatisierten Canvas-Interaktionstests ausgeführt.
- Noch manuell zu testen: Bild-Drag und Pinch/Rotation, Layer-Drag, Resize, Rotation, Gruppenbewegung sowie Undo/Redo. Der erfolgreiche Build beweist Kompilierung/TypeScript, nicht die Browser-Gesten.
- Nächster Schritt: Nutzer testet die Gesten in Production; erst nach Rückmeldung weitere Änderungen. Mobile UI-Überarbeitung bleibt danach ein eigener Arbeitsblock.

## 2026-12-22 – Content Studio: Text ohne Rahmen und Direkt-Löschen

- Neue Text-/CTA-Ebenen starten mit `shape: 'none'` statt einer dekorativen Form. Die Shape-Auswahl enthält jetzt explizit „Kein Rahmen“; bestehende Ebenen behalten ihre gespeicherte Form.
- Die Canvas-Vorschau zeigt bei einer ausgewählten, entsperrten Ebene ein kleines rotes Papierkorb-Icon. Löschen läuft über dieselbe `removeLayer`-Funktion wie in der Ebenenliste und entfernt die Ebene zugleich aus der Mehrfachauswahl.
- Die mobile/desktop Menüführung wird bewusst nicht in diesem Commit verändert. Nächster Arbeitsblock nach Funktionsprüfung: vollständige UX-/Menüführungsanalyse, mobile-first.
- Build: Vercel Production Deployment für Commit `2c648194534acffacf38cb1552816dd4ba07be8b` ist **READY** (`dpl_6yH2Cbxf9bXV4W5bUjSehWwBEKbo`, https://re4ct-cl2imqllj-grospitz-wreck-its-projects.vercel.app). Build abgeschlossen; kein separater Browser-Interaktionstest ausgeführt.
- Manuell prüfen: neue Textebene startet ohne Fläche/Rahmen; Auswahl „Kein Rahmen“ lässt sich setzen; Papierkorb-Icon löscht die aktive Ebene und räumt die Auswahl auf. Danach Menüführung auf Mobil/Desktop als eigener UX-Block analysieren.


## 2026-12-22 – Content Studio: Text ohne Schatten und Markenfarben für Canvas-Griffe

- Ursache des weiterhin rahmenartigen Eindrucks bei „Kein Rahmen“ war der auf Text-/CTA-Layern gesetzte `textShadow`. Für `shape: 'none'` wird dieser Schatten jetzt vollständig deaktiviert; andere Formen behalten ihr bisheriges Styling.
- Das Direkt-Löschen-Icon auf der Canvas verwendet jetzt das Re4ct-Pink `#ff2e93`.
- Der Drehgriff verwendet jetzt das Re4ct-Gelb `#ffe500` mit dunklem Icon. Der Größen-Griff bleibt pink, damit die beiden Aktionen unterscheidbar bleiben.
- Code-Commit: `020566ff66afcc4c2833b3941f66eec6a4c5f729`.
- Vercel Production Deployment `dpl_2UMY93MUL6agetYRUUwKocMJPQik` für Commit `d6324caef43cb226d91773f845345d806e5afe82`: **READY**, URL https://re4ct-bcw89s1ie-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Build erfolgreich; `Compiled successfully`, TypeScript-Prüfung abgeschlossen, Build Completed in 16s. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core` bleiben bestehen.
- Production-Alias `https://re4ct.app` gehört zum Production-Projekt; visuelle Browser-/Mobile-QA für diese Stylingkorrektur wurde noch nicht durchgeführt.

- Nachkorrektur: CSS-Selektoren auf die sechs tatsächlichen Button-Elemente angepasst (SVG zählt nicht als Button); SVG-Stege enden passend zu den Kreisbogen-Koordinaten.


## 2026-12-22 – Content Studio: Add-Menü visuell nachgeschärft

- Halbkreis-Segmente jetzt transparent Re4ct-Gelb statt deckend/dunkel; feine schwarze Konturen machen die sechs Bereiche sichtbar, ohne die Preview zu verdecken.
- Icons deutlich vergrößert (43 px, auf schmalen Geräten 40 px).
- Öffnungsanimation läuft gestaffelt von links nach rechts: Segmentflächen wachsen vom gemeinsamen unteren Mittelpunkt auf, der Außenbogen zeichnet sich anschließend auf. Schließen läuft über dieselben Übergänge rückwärts.
- Änderungen bleiben im Feature-Branch; visuelle Geräte-QA steht nach dem Preview-Build noch aus.


## 2026-12-22 – Content Studio: Add-Menü auf flachen Halbkreis umgestellt

- Nutzer hat das reduzierte Mockup ausdrücklich freigegeben: sechs gleich große Segmente als geometrischer Halbkreis, keine einzelnen Fächer-Karten.
- SVG-Geometrie mit gemeinsamem Mittelpunkt, Innen-/Außenradius und gleichmäßigen 30°-Segmenten. Cremefarbene Flächen, feine graue Segmentlinien, schwarze Außenkontur/Basislinie sowie dezente pinke und gelbe Randakzente.
- Icons groß und flach in den Segmenten; zentraler gelber Button wechselt beim Öffnen sichtbar von Plus auf Minus. Keine 3D-Kacheln, starken Schatten oder bunten Flächenverläufe.
- Segmente skalieren zeitversetzt von links nach rechts aus dem gemeinsamen Mittelpunkt auf; Außenbogen und Akzentlinien folgen.
- Geändert: src/components/workspace/content-studio.tsx, src/components/workspace/content-studio.css.
- Build/Deployment wird nach dem Commit ergänzt. Keine manuelle Browser-/iPhone-QA.

## 2026-12-22 – Content Studio: Add-Menü Feinschliff nach iPhone-Test

- Die farbigen pinken/gelben Außenbogen-Akzente wurden entfernt; der Halbkreis behält nur die schwarze Außenkontur und die feinen Segmenttrenner.
- Segmentflächen sind nun transparent Re4ct-Gelb. Beim Hover bzw. aktiven Berühren wird nur das jeweilige Segment sichtbar kräftiger gelb.
- Icons aus dem freigegebenen Mockup bleiben auch bei Hover/Touch sichtbar; sie sind auf 44–48 px vergrößert und verwenden flache Phosphor-Varianten ohne Duotone-Effekt.
- Die halbtransparente Dock-Fläche/Backdrop-Behandlung wurde aus dem mobilen Add-Menü entfernt. Das Element sitzt etwas tiefer; die Safe-Area wird weiterhin berücksichtigt.
- Geändert: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commits: `50ddb2ee353b871440888032428fef1a3987fb21`, `d57b65c38661d07dc829fa8bd686b1e65d042d9e`.
- Haptisches Feedback: keine native Vibration auf iOS Safari voraussetzen; es bleibt bei visuellem Touch-Feedback. Native Haptik wäre erst über eine native App/Bridge zuverlässig möglich.
- Preview-Build und visuelle iPhone-Abnahme stehen noch aus; Production bleibt unverändert.


## 2026-12-22 – Content Studio: Add-Menü-Icons und Touch-Stabilität

- Nutzerfeedback: Beim Touch verschwanden/verschoben sich die Icons; die bisherige Symbolauswahl entsprach optisch noch nicht exakt dem freigegebenen Mockup.
- Die sechs Menü-Symbole wurden als einheitliche, flache SVG-Line-Icons neu gezeichnet: Template-Bildstapel, Einzelbild, Text-T, Sparkles/Layer, Ebenenstapel und Diskette. Einheitliche Re4ct-Pink-Kontur, vergrößerte Icon-Fläche (56 px), keine Textlabels.
- Touch-/Hover-/Focus-/Active-Zustände fixieren jetzt dieselbe berechnete Position wie der offene Zustand. Die Button-Transformation kann dadurch beim Antippen nicht mehr durch globale Active-Styles überschrieben werden. SVGs sind nicht interaktiv und bleiben sichtbar; Touch-Highlight und Standard-Button-Animationen sind deaktiviert.
- Geändert: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`, `docs/HANDOVER.md`.
- Build/Preview folgt nach diesem Commit; keine manuelle iPhone-QA durch Agent.

- Buildkorrektur: Der erste Preview-Build für `a15fc7f` scheiterte an einer überzähligen schließenden Klammer in der neuen Active-State-CSS-Regel. Korrigiert; erneuter Build wird gestartet.

- Finaler Preview-Build nach CSS-Korrektur: Deployment `dpl_8WRoqrbjrRvp5u7qW3howYdvw9uD` **READY** für Commit `e42da01848939c19476a6ecaba0eaaf64a2a574a`, URL https://re4ct-3f8ngq8b0-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack-Compile erfolgreich; TypeScript-Prüfung abgeschlossen; Deployment READY. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts bleiben bestehen.
- Keine manuelle Browser-/iPhone-QA. `main` und Production unverändert. Nutzer soll insbesondere Touch auf den Segment-Icons testen; erst nach Bestätigung wieder Inhalte/weitere Editor-Funktionen bearbeiten.


## 2026-12-22 – Content Studio: Add-Menü Feinschliff und Touch-Scroll

- Nutzerfeedback: Templates-/Medien-Icons waren zu ähnlich; bei geöffnetem Add-Menü ließ sich die Seite nicht mehr zuverlässig vertikal scrollen; Halbkreis wirkte zu blass.
- Templates-Icon ersetzt durch ein eigenständiges Layout-/Raster-Symbol (keine Bildmetapher mehr). Medien behält ein einzelnes Bildsymbol; beide Funktionen sind optisch klar unterscheidbar.
- Segmentflächen des Halbkreises von 20% auf 43% Gelb-Deckkraft erhöht; Hover/Active hebt auf 78% an. Kontur bleibt dezent grau.
- Dekoratives SVG-Segment-Overlay nimmt keine Pointer-Events mehr entgegen. Die einzelnen Aktionsbuttons erlauben jetzt ausdrücklich vertikales Pan/Pinch-Zoom (`touch-action: pan-y pinch-zoom`), damit Touch auf einem Icon nicht die Seitenscroll-Geste blockiert.
- Geänderte Dateien: `src/components/workspace/content-studio.tsx`, `src/components/workspace/content-studio.css`.
- Code-Commit: `e502ed3ffead8e3f126e2dfd5bb346fbd1faf86b`.
- Preview-Build `dpl_DRm8pgyncdifNtPH3Z2WW8r5fpF3`: **READY**, URL https://re4ct-3ie4x5wyk-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack Compile erfolgreich in 1.078s, TypeScript-Prüfung abgeschlossen, Deployment READY. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts (`@parcel/watcher`, `@swc/core`) bestehen weiter.
- Keine manuelle iPhone-/Browser-QA. `main` und Production unverändert. Nutzer soll prüfen: neue Unterscheidung Templates/Medien, vertikales Scrollen bei offenem Halbkreis und stärkere gelbe Segmentflächen. Danach wieder Content-Funktionen bearbeiten.

 
## 2026-12-23 – Content Studio: Ebenenverwaltung UX

- Arbeitsbranch: `feat/layer-management-ux`, direkt von aktuellem `main` abgeleitet. Keine Änderungen an `main` oder Production.
- Ebenen-Kopfzeile: freie Zeilenfläche klappt die jeweilige Ebene unabhängig von der aktiven Canvas-Auswahl ein/aus. Die Einstellungen werden über einen eigenen Disclosure-Zustand gesteuert.
- Mehrfachauswahl: bisheriger Aktionsbutton wurde durch eine echte Touch-taugliche Checkbox rechts in der Zeile ersetzt. Checkboxen steuern weiterhin die vorhandene Mehrfachauswahl und Gruppieren-Funktion.
- Bestehende Gruppierungs-/Transformationslogik bleibt erhalten: `createLayoutGroup`, `transformLayoutGroup` und Layer-Pointer-Gesten transformieren ausgewählte bzw. bereits gruppierte Ebenen gemeinsam. Keine neue Datenstruktur und keine neue Canvas-Bibliothek.
- Aktionsicons (Reihenfolge, Sichtbarkeit, Sperren, Löschen) bleiben separat und lösen nicht das Auf-/Zuklappen aus.
- Geänderte Dateien: `src/components/workspace/canvas-effects-panel.tsx`, `src/components/workspace/content-studio.css`.
- Preview-Build für Commit `1c501841d83f3920bb3db9f0a094a2e6a19de983`: Deployment `dpl_DYzy3jr49KRu9S1QhAanWAX9BcUx` **READY**, URL https://re4ct-kzfjapnal-grospitz-wreck-its-projects.vercel.app. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript-Prüfung gestartet und Build abgeschlossen in 12s. Nicht-blockierende npm-Warnungen zu `cache-dir` und Install-Scripts für `@parcel/watcher`/`@swc/core`.
- Noch offen: visuelle Prüfung und Touch-Abnahme auf iPhone; insbesondere unabhängiges Auf-/Zuklappen, Mehrfachauswahl per Checkbox, Gruppieren, Gruppen-Drag/Resize/Rotation sowie Auflösen.
- Keine Browser-/iPhone-QA durch Agent. Kein Production-Deployment und kein Merge.
