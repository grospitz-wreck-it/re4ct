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
