# re4ct

AI-native Social Content & Performance Platform.

**Create once. Adapt everywhere. Learn from performance.**

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS v4, shadcn/ui-compatible primitives, Radix UI
- Phosphor Icons (Bold / Duotone)
- next-intl (German and English)
- Supabase Auth, PostgreSQL and Row Level Security
- Vercel deployment

## Getting started

Copy `.env.example` to `.env.local` and add the public Supabase URL and publishable key. Never expose server secrets to the browser.

```bash
npm install
npm run dev
```

## Project docs

- `docs/DEVELOPMENT-MANIFEST.md` — product and engineering rules
- `docs/HANDOVER.md` — current implementation state and next steps
- `docs/DESIGN_SYSTEM.md` — visual tokens, icon and motion rules
- `supabase/migrations/` — versioned database migrations
