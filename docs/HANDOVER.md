# re4ct – Handover
Stand: 14.12.2026
Code-Stand: 838f4fe (Brand Kit / Brand Voice)
Dokumentations-Commit: ed4b645
Vorheriger Verlauf: docs/HANDOVER-FOUNDATION.md
Brand-Kit-Spezifikation: docs/BRAND-KIT-SPEC.md
Manifest: docs/DEVELOPMENT-MANIFEST.md

## Aktueller Stand
- Next.js 16 / React 19 / Tailwind v4 / next-intl / Phosphor Icons.
- Supabase Auth, Workspace, Rollen und RLS sind eingerichtet.
- Brand Kit unter /workspace/brands/[brandId]: Profil, Logo-URL, vier Farben, Typografie, Live-Preview und Brand Voice.
- Gemeinsames Speichern über RPC save_brand_kit; Owner/Admin/Editor bearbeiten, Viewer lesen.
- Supabase-Migration 20261214092656_add_editable_brand_kit ist angewendet.
- Typecheck, Lint, Build und GitHub-CI für Code-Commit 838f4fe erfolgreich.
- Vercel Production für Code-Commit 838f4fe: READY. Deployment: https://re4ct-nv4vqnl0d-grospitz-wreck-its-projects.vercel.app

## Noch offen
- Reale Registrierung, Speichern und RLS mit Benutzerkonto testen. Deployment-Smoke-Test war durch Vercel SSO-Schutz blockiert.
- Logo-Datei-Upload über R2/Medienbibliothek; aktuell nur Logo-URL.
- Font-Auswahl an tatsächlich geladene Fonts anbinden.
- re4ct.app als Custom Domain zuordnen.

## Nächster Schritt
Mit echtem Konto Marke öffnen, Farben und Brand Voice ändern, speichern und nach Reload Persistenz prüfen. Danach Brand-Kit-Kontext an Content Studio anbinden.
