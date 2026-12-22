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


---

## Aktualisierung 15.12.2026 – Carousel-Formatführung im Content Studio

- Carousel-Formatempfehlung abhängig von ausgewählten Zielkonten ergänzt: Instagram allein → 4:5 (1080 × 1350); Facebook allein → 1:1 (1080 × 1080); Instagram + Facebook → 1:1 als gemeinsames Format.
- Bei neuem Entwurf passt sich die Empfehlung automatisch an, solange der Nutzer noch kein Format bewusst gewählt hat. Gespeicherte Formate bleiben erhalten; nach manueller Auswahl wird das Format bei Zielkontoänderungen nicht ungefragt überschrieben.
- Im Carousel erscheint bei Abweichung ein re4ct-Brand-Hinweis (Pink/Gelb) mit Erklärung und Aktion zum Übernehmen der Empfehlung. Der Hinweis ist bewusst eine Empfehlung und kein künstliches Plattform-Verbot.
- 9:16 wird im Carousel-Kontext ausdrücklich als Story-Format gekennzeichnet. Die bestehende Export-Pipeline rendert weiterhin alle Slides einheitlich als JPEG in derselben Canvas-Größe.
- Deutsche und englische Übersetzungen ergänzt.
- Preview-Build für Code-Commit `5dd0a665db2e0233116d63819481b25524fb6cf4` erfolgreich: Vercel-Deployment `dpl_73kHKFJn1xMsZrTemRLLARGSba2C`, Status `READY`, URL `https://re4ct-n3ga63d62-grospitz-wreck-its-projects.vercel.app`.
- Next.js 16.5.1/Turbopack: Kompilierung erfolgreich; TypeScript-Prüfung wurde ausgeführt und Deployment wurde als `READY` abgeschlossen. `npm run lint` wurde in diesem Zyklus nicht separat ausgeführt.
- Nur nicht-blockierende npm-Hinweise zu `cache-dir` und Install-Scripts (`@parcel/watcher`, `@swc/core`); keine Build-Fehler im Deployment.
- Keine manuelle Production-Veröffentlichung ausgelöst. Visuelle Prüfung des angemeldeten Composer-Flows auf Mobil/Desktop steht noch aus.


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

## AI Wizard – Natürliches Diktatende mit Cooldown (16.12.2026)

- AI Wizard in `src/components/workspace/ai-wizard.tsx` auf den im iOS-Repro erfolgreichen Ansatz umgestellt: `continuous=false`; beim zweiten Tap wird **kein** `stop()` oder `abort()` aufgerufen. Stattdessen wird das Ende angefordert und auf das natürliche `onend` gewartet.
- Nach natürlichem Ende wird eine kurze `speechSynthesis`-Ausgabe abgespielt. Der Button bleibt währenddessen gesperrt.
- Visueller 12-Sekunden-Cooldown: schwarzer Button, Mikrofon-Icon ausgeblendet, gelbe SVG-Punktbahn im Uhrzeigersinn und Status „Aufnahme wird beendet … Ns“. Die Animation läuft ab Tap unabhängig davon, wann die Sprechpause eintritt.
- Die 12 Sekunden sind keine harte Abbruchfrist für die SpeechRecognition: Wenn iOS länger benötigt, bleibt die Bedienung gesperrt, bis natürliches Ende und TTS abgeschlossen sind. Kein erzwungener Abbruch nach 12 Sekunden.
- Post/Bild-Auswahl und getrennte Textfelder bleiben erhalten. Bei einem Wechsel während einer laufenden Aufnahme wird das natürliche Ende angefordert; das Ziel wird nicht mitten in der Session umgebunden.
- Code-Commit: `f52e4124904c8810ccd3c730a2a0c01b24ea1e3b`; anschließender TypeScript-Fix für den Intervall-Ref: `5e1d756ce12284f73755f04b8e07b13f23f362e4`.
- Erster Build von `f52e412` schlug wegen des Timer-Ref-Typs fehl (`number` vs. `Timeout`); korrigiert im Folgecommit.
- Finaler Production-Build für `5e1d756`: Deployment `dpl_GfbdfzA93x73VpY71Rz1DN9Rmdzb`, **READY**, Alias `https://re4ct.app`. Next.js 16.5.1/Turbopack: Compile erfolgreich, TypeScript erfolgreich (3,5 s), 31/31 statische Seiten generiert, Build in 12 s abgeschlossen. Nur bestehende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts (@parcel/watcher, @swc/core).
- Reale iPhone-Interaktion nach Integration noch nicht verifiziert. Insbesondere prüfen: Tap während des Sprechens, natürliche Pause, TTS-Ende, erneute Aufnahme, Wechsel Post/Bild und Schließen des Wizards während des Cooldowns.


---

## AI Wizard – Aufnahmezeit und Punkt-Cooldown (16.12.2026)

- UX-Korrektur nach Nutzerfeedback: Der 12-Sekunden-Zeitraum beginnt jetzt unmittelbar beim Start der Aufnahme, nicht erst beim manuellen Beenden.
- Während die SpeechRecognition läuft, wechselt der Mikrofonbutton von Schwarz auf Pink. Um den Button werden zwölf gelbe Punkte in Ein-Sekunden-Schritten sichtbar.
- Wird vorher manuell beendet, wechselt der Button sofort zurück auf Schwarz; die Punktanzeige läuft unabhängig davon bis zum Ende der ursprünglichen 12 Sekunden weiter.
- Nach zwölf Sekunden wird – falls SpeechRecognition noch aktiv ist – das natürliche Ende angefordert. Es wird weiterhin kein reguläres `stop()` oder `abort()` zum Beenden verwendet.
- Wenn SpeechRecognition vorher durch eine natürliche Sprechpause endet, wird der Button ebenfalls schwarz; die Punkte bleiben bis zum Ende der 12 Sekunden sichtbar.
- Die UI kehrt erst nach natürlichem Recognition-Ende, abgeschlossener Sprachausgabe und Ablauf des 12-Sekunden-Fensters in den Ausgangszustand zurück.
- Umsetzung auf `main`: Code-Commits `b65e2c662764525714c97a51b6a061cb6552f15c`, `2bf6a0f94ea56a91f0a174166e2f0faa816db1ba`, `cc2b78336c373049c5e7c5892605b97094c80896`.
- Production-Deployment für finalen Code-Commit `cc2b783`: `dpl_AUA8cj7vJensfoSuwKV8CiJHmGiH`, Status **READY**, Aliase `https://re4ct.app`.
- Next.js 16.5.1/Turbopack: Compile erfolgreich in ca. 1,0 s, TypeScript erfolgreich in 5,3 s, 31/31 statische Seiten generiert. Nur bestehende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts (@parcel/watcher, @swc/core).
- Noch offen: reale iPhone-Prüfung des neuen Button-/Punkt-Timings und des automatischen natürlichen Endes nach zwölf Sekunden. Ein erfolgreicher Build belegt nicht die iOS-Laufzeitfunktion.


---

## AI Wizard – iOS-Audio-Capture-Fehler behoben (16.12.2026)

- iPhone-Screenshot des Nutzers zeigte: Diktattext wurde erfasst, danach aber zweimal `SpeechRecognition error: audio-capture`; der UI-Zustand blieb bei „Aufnahme wird beendet … 0 s“ hängen.
- Wahrscheinliche Ursache im aktuellen Ablauf: `speechSynthesis` wurde während der aktiven SpeechRecognition zum „Unlock“ gestartet und nach dem Recognition-Ende erneut abgespielt. Das kann auf iOS/WebKit die Audioaufnahme stören. Diese Sprachausgabe ist für eine einzelne Wizard-Aufnahme nicht erforderlich (sie war nur Teil des Tests für unmittelbar aufeinanderfolgende Recognition-Runden).
- Beide `speechSynthesis`-Aufrufe aus dem Produktions-Diktatablauf entfernt. Natürliches `onend` beendet die Session; der 12-Sekunden-Punktezyklus läuft unabhängig davon bis zum Ende.
- Fehlerbehandlung ergänzt: Bei einem Recognition-Fehler wird die Aufnahme-UI sauber zurückgesetzt bzw. bei bereits angefordertem Ende bis zum Ablauf des 12-Sekunden-Fensters gehalten. Ein nach dem angeforderten Ende auftretendes `audio-capture` wird nicht mehr als Mikrofon-Berechtigungsfehler angezeigt.
- Code-Commits: `b222e413ae1a09c6073c0e192f47f948f3f90188`, `990b44b2e0781d2fe66b5fe17a13688ded67d46d`.
- Production-Deployment für `990b44b`: `dpl_4MoXkyzjjWAx6FFymrXnUZ9SDEZG`, **READY**, Alias `https://re4ct.app`.
- Next.js 16.5.1 Build erfolgreich; TypeScript und statische Seitengenerierung abgeschlossen. Nur bekannte, nicht blockierende npm-Warnungen.
- Reale iPhone-Verifikation steht aus. Insbesondere prüfen, ob 12-Sekunden-Ende und vorzeitiges Beenden nun ohne `audio-capture` funktionieren. Der Build allein kann iOS/WebKit-Verhalten nicht bestätigen.


---

## AI Wizard – Verhindern eines Neustarts nach Aufnahmeende (16.12.2026)

- Nutzerlog zeigte nach `end-natural` unerwartet `go-briefing`, `start`, `audio`: eine zweite Aufnahme wurde aus der Pending-Queue gestartet, obwohl der Wizard bereits beenden sollte.
- Ursache: Bei einem Recognition-Fehler wird `listening=false` gesetzt, während die Recognition-Phase noch `stopping` ist. Ein erneuter Tap konnte in diesem Zeitfenster bislang eine neue Diktation als `pendingDictationRef` vormerken. Das bisherige `onend` startete diesen Pending-Eintrag anschließend.
- Korrektur: Während die Recognition nicht `idle` ist, wird ein Startversuch jetzt verworfen statt in eine Warteschlange gelegt. Nach `onend` wird kein Pending-Diktat mehr gestartet; das Ende schließt die Session und beendet den Cooldown-Zyklus.
- Code-Commit: `e337327552ae2d8f8511ad08cb3359fa23147524` (`Prevent queued dictation restart after natural end`).
- Production-Deployment: `dpl_7KtL5wit9a37mTaafGggrpRuhwwv`, **READY**, Alias `https://re4ct.app`.
- Build: Next.js 16.5.1/Turbopack; Compile erfolgreich in 700 ms, TypeScript erfolgreich in 3,4 s, 31/31 statische Seiten generiert. Nur bestehende npm-Warnungen zu `cache-dir` und nicht freigegebenen Install-Scripts.
- iPhone-Laufzeit noch zu testen. Erwartetes Log: Nach `end-natural` darf kein `go-briefing`/zweites `start` mehr erscheinen, bis der Nutzer bewusst erneut auf den Mikrofonbutton tippt.


---

## AI Wizard – Schutz vor verspätetem iOS-Tap (16.12.2026)

- Nutzerlog nach vorheriger Queue-Korrektur zeigte weiterhin `end-natural go-briefing start audio finish-requested`. Ein neuer Start wird also nach dem natürlichen Ende ausgelöst, obwohl keine Pending-Queue mehr existiert.
- Zusätzliche Schutzmaßnahme: `startDictation()` blockiert neue Starts innerhalb von 1.200 ms nach `lastEndRef`. Diagnosemarker: `start-blocked-recent-end-<ms>`.
- Code-Commit: `b80d8ace1d302234775f3ee261f2baeee9645cbf` (`Debounce stale iOS tap after dictation end`).
- Production-Deployment: `dpl_FjbnAUb91Fguf6A5vXo6ZipEK4ng`, **READY**, Alias `https://re4ct.app`.
- Build erfolgreich; Next.js Compile und TypeScript-Prüfung abgeschlossen, statische Seitengenerierung 31/31. Bekannte nicht-blockierende npm-Warnungen bleiben.
- iPhone-Verifikation offen. Nächster Log muss zeigen, ob `start-blocked-recent-end` den unerwünschten Neustart abfängt. Falls danach weiterhin `go-briefing` erscheint, muss die Quelle des zweiten Aufrufs anhand zusätzlicher Trigger-Logs (UI click/pointer, stage switch, timer) instrumentiert werden, statt weitere pauschale Delays einzubauen.


---

## AI Wizard – Diagnose des zweiten iOS-Aufnahmestarts (16.12.2026)

- Nutzer bestätigt: erste Aufnahme funktioniert, nachfolgende Aufnahme scheitert. Log zeigt nach `end-natural` erneut `go-briefing start audio finish-requested E:audio-capture audio-end E:aborted end-natural`.
- Frühere Annahme eines alleinigen Queue-/Tap-Timing-Problems ist nicht belegt; der Neustartpfad aus `onend` ist bereits entfernt, trotzdem tritt ein neuer Start auf.
- Keine weitere Lifecycle-Änderung auf Verdacht. Diagnoseinstrumentierung ergänzt:
  - `mic-pointerdown` und `mic-click` direkt am Mikrofonbutton
  - `toggle-<state>-<phase>-<finish-state>`
  - `startDictation-<state>-<phase>-<finish-state>`
  - `runRecognition-briefing|visual`
  - `stage-select-briefing|visual`
- Damit lässt sich im nächsten iPhone-Log erkennen, ob der zweite Start von einem echten zweiten Button-Event, einem doppelten Pointer/Click, einem Stage-Wechsel oder einem anderen Aufruf kommt.
- Code-Commit: `7a23397b8ad66a5a7145d3f764cdacf34cd4d81f` (`Instrument iOS dictation restart trigger`).
- Production-Deployment: `dpl_7oyx8miQbDHGv67LHNarN3z3QzRx`, **READY**, Alias `https://re4ct.app`.
- Build erfolgreich (Deployment READY). Diese Änderung ist Diagnoseinstrumentierung, keine behauptete Behebung des iOS-Fehlers.


---

## AI Wizard – Frische SpeechRecognition-Instanz pro Aufnahme (16.12.2026)

- Nutzer bestätigte weiterhin: erste Aufnahme funktioniert, ab der zweiten funktioniert die Erkennung nicht zuverlässig. Logs zeigen zweite Session mit `go-briefing start audio finish-requested E:audio-capture E:aborted end-natural`.
- Die bisherige Produktionsimplementierung verwendete dieselbe `SpeechRecognition`-Instanz für mehrere Aufnahmen. Das widerspricht dem erfolgreichen isolierten iPhone-Experiment, in dem für jede Runde eine neue Instanz erstellt wurde.
- Änderung: `runRecognition()` erstellt jetzt bei jedem bewussten Start ein neues `SpeechRecognition`-Objekt, registriert alle Events neu und setzt `recognitionRef.current` beim passenden `onend` wieder auf `null`. So kann keine bereits beendete iOS/WebKit-Instanz wiederverwendet werden.
- Vorige Pending-Queue-Blockade und 1.200-ms-Schutz nach Ende bleiben bestehen.
- Code-Commit: `5c214975b1501624f4bfb60a1e9be3b4af6f3678` (`Create fresh speech recognition instance for every take`).
- Production-Deployment: `dpl_Bos8tbnxbs2risGxFr6dJ7ZbyeJz`, **READY**, Alias `https://re4ct.app`.
- Build erfolgreich (Deployment READY).
- iPhone-Verifikation ausstehend. Testkriterium: zwei oder mehr Aufnahmen nacheinander; jede Aufnahme muss eine neue Recognition-Instanz verwenden. Keine Behauptung, dass iOS-Laufzeit bereits verifiziert ist.

---

## AI Wizard – Launcher-Interaktion nach Lazy Loading wiederhergestellt (22.12.2026)

- Referenz für korrektes Verhalten: Production-Commit `c821ec3`. Dort war der Wizard-Launcher direkt eingebunden und unterstützte Ziehen, horizontales Einklappen/Ausklappen sowie den Rubberband-Snapback.
- Regression im aktuellen Lazy-Loading-Aufbau: `AiWizardLoader` zeigte zwar weiterhin den Launcher, hatte aber nur noch einen einfachen Klick-Handler. Die Pointer-Interaktion und der Einklappzustand fehlten.
- Korrektur ausschließlich in `src/components/workspace/ai-wizard-loader.tsx`: Pointer-Down/Move/Up, Drag-Erkennung, horizontale Widerstandsbewegung, Mini-/Normalzustand und Snapback-Animation ergänzt. Der Wizard bleibt dynamisch geladen und wird erst beim ersten Klick initialisiert.
- Keine Änderung am Canvas, keine Feature-Branches, keine weiteren Builds in anderen Projekten.
- Code-Commit auf `main`: `b8d3d0e6c61386ec75dde6cdd9217e1c56500d2b` (`fix: restore wizard launcher drag interaction`).
- Production-Deployment: `dpl_5hYWAd3QykfANqCtMUTS6zvrT151`, **READY**. Deployment-URL: `https://re4ct-5pin0wieb-grospitz-wreck-its-projects.vercel.app`; Production-Alias `https://re4ct.app`.
- Build erfolgreich; Vercel meldete lediglich die bekannte npm-Warnung zu `cache-dir`. Der Build bestätigt die Kompilierung, nicht das reale Drag-Verhalten im Browser.
- Manueller Funktionstest in Production steht noch aus: Launcher antippen, nach rechts ziehen/einklappen, nach links ausklappen, Snapback prüfen und danach Wizard öffnen.
- Nächster Schritt: Nutzer testet den Launcher in Production. Erst danach weitere Änderungen; keine pauschalen Änderungen am Wizard oder Canvas.
