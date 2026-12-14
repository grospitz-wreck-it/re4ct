# re4ct – Handover
Stand: 14.12.2026
Code-Stand: 838f4fe (Brand Kit / Brand Voice)
Vorheriger Verlauf: docs/HANDOVER-FOUNDATION.md
Brand-Kit-Spezifikation: docs/BRAND-KIT-SPEC.md
Manifest: docs/DEVELOPMENT-MANIFEST.md

## Aktueller Stand
- Next.js 16 / React 19 / Tailwind v4 / next-intl / Phosphor Icons.
- Supabase Auth, Workspace, Rollen und RLS sind eingerichtet.
- Brand Kit ist unter /workspace/brands/[brandId] bearbeitbar.
- Markenprofil, Logo-URL, vier Farben, Typografie und Brand Voice werden gemeinsam per RPC save_brand_kit gespeichert.
- Owner, Admin und Editor dürfen bearbeiten; Viewer lesen nur.
- Migration 20261214092656_add_editable_brand_kit ist in Supabase angewendet.
- Lokale Prüfungen: npm run typecheck, npm run lint und npm run build erfolgreich.

## Noch offen
- Vercel-Deployment für Code-Commit 838f4fe nach dem Transferfehler erneut prüfen.
- Reale Registrierung, Speichern und RLS mit Benutzerkonto testen.
- Logo-Datei-Upload über R2/Medienbibliothek; aktuell nur Logo-URL.
- Font-Auswahl an tatsächlich geladene Fonts anbinden.
- re4ct.app als Custom Domain zuordnen.

## Nächster Schritt
Deployment und CI prüfen. Danach mit echtem Konto Marke öffnen, Farben und Brand Voice ändern, speichern und nach Reload Persistenz prüfen. Erst dann Brand-Kit-Kontext an Content Studio anbinden.
