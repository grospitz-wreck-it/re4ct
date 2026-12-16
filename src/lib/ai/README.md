# re4ct AI Skills

The first skill foundation is deliberately provider-neutral. Skills define task behavior; the provider adapter only transports messages to a configured model.

## Initial skills

- `content-creator`: creates an editable post draft.
- `platform-adapter`: creates platform-specific variants.
- `creative-critic`: reviews a draft with explicit heuristic scores.

The authenticated endpoint is `POST /api/ai/generate` with `{ "skill": "...", "input": "...", "context": { ... } }`. It requires an authenticated workspace member with owner/admin/editor role and is rate-limited to 10 requests per user per minute. It returns a structured suggestion only; it never saves, schedules or publishes content.

## Provider configuration

Set `AI_PROVIDER` to exactly one of `cloudflare`, `gemini` or `openai`. Default is `cloudflare`; there is no silent fallback because provider fallback can change data handling, cost and output quality.

- Cloudflare: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_AI_TOKEN`, optional `CLOUDFLARE_AI_MODEL`.
- Gemini: `GEMINI_API_KEY`, optional `GEMINI_MODEL`.
- OpenAI: `OPENAI_API_KEY`, optional `OPENAI_MODEL`.

All provider calls are server-side. Never expose provider credentials to the browser. Add secrets only in the relevant Vercel environment; do not commit them.

## Design constraints

- No new database, queue, vector store, SDK or dependency.
- No automatic publishing or silent content mutation.
- Brand and user context is optional and bounded before entering the prompt.
- Skill scores are editorial heuristics, not engagement predictions.
- Provider choice is explicit; usage/cost logging and UI integration are later steps.


## Speech-to-text im AI Wizard

Der Wizard nimmt Audio im Browser mit `MediaRecorder` auf und sendet die fertige Aufnahme an `POST /api/ai/transcribe`. Der Endpunkt verlangt eine angemeldete Workspace-Mitgliedschaft mit Editor-Rechten, begrenzt die Dateigröße auf 8 MB und rate-limitiert auf 10 Anfragen pro Minute.

- Transkription: Cloudflare Workers AI `@cf/openai/whisper-large-v3-turbo`.
- Verwendet dieselben serverseitigen Variablen `CLOUDFLARE_ACCOUNT_ID` und `CLOUDFLARE_AI_TOKEN`; keine neue Dependency und keine Datenbank-/Storage-Tabelle.
- Sprache wird aus der UI-Sprache als Deutsch oder Englisch übergeben.
- Audio wird nur für die Anfrage im Arbeitsspeicher verarbeitet und nicht in re4ct gespeichert oder geloggt.
- Cloudflare führt das Modell laut Modelldokumentation mit Zero Data Retention; der ausgewiesene Modellpreis beträgt $0.000513 pro Audiominute. Vor Produktivnutzung sind Cloudflare-Konto, Abrechnung und Datenverarbeitungsbedingungen zu prüfen.
- Der Wizard zeigt während der Aufnahme die bisherige Mikrofon-Animation. Erst nach dem Stoppen wird transkribiert; ein Live-Text während des Sprechens ist bei diesem Batch-Verfahren nicht verfügbar.
