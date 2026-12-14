# re4ct Design System

## Brand world

re4ct is bold, bright and editorial. Hot pink and signal yellow are the signature colors; warm off-white and charcoal provide breathing room. The result should feel expressive and premium, never like a generic admin template.

## Core tokens

| Token | Value | Use |
|---|---|---|
| Hot Pink | `#FF2E93` | Primary actions, active states, expressive highlights |
| Pink Deep | `#E9167B` | Text accents and contrast on light backgrounds |
| Signal Yellow | `#FFE500` | Secondary highlights, AI accents, badges |
| Charcoal | `#171717` | Dark surfaces, typography |
| Warm Off-white | `#F7F5F0` | Main canvas |
| Paper | `#FFFEFA` | Cards and form surfaces |

Use semantic CSS variables rather than scattering hex values. Pink and yellow should be intentional accents, not simultaneous fills on every surface.

## Typography and layout

- Geist is the primary UI typeface.
- Strong, tight display typography for editorial moments; readable, calm body text.
- Rounded surfaces are used with restraint; avoid generic card grids where a simple hierarchy is clearer.
- Mobile-first, responsive, with desktop density added only where useful.

## Components

- Tailwind CSS v4 is the styling foundation.
- shadcn/ui-compatible patterns with Radix primitives; every control must be styled, keyboard accessible and have visible focus/error/disabled states.
- No unstyled browser-default controls or native select menus.
- Progressive disclosure: compact controls, contextual popovers and focused dialogs.

## Icons

- Phosphor Icons is the only primary icon family.
- Bold is the default UI weight; Duotone is reserved for selected highlights.
- No emoji, Unicode glyphs or CSS-drawn substitutes as product icons.
- Icon-only actions require an accessible name and tooltip where needed.

## Motion

- Use small, purposeful transitions for AI generation, upload/publishing, success feedback and selected hover/active states.
- Prefer CSS animations on Phosphor SVGs before adding a motion dependency.
- Never communicate status through motion alone; respect `prefers-reduced-motion`.
- Avoid constant decorative movement.

## Accessibility

- Keyboard interaction, focus visibility, semantic labels, error descriptions and sufficient contrast are required.
- Reduced-motion preference is respected globally.


## Brand assets

- Primary wordmark / standard logo: `/brand/react-logo.webp`.
- Compact mark for browser tabs, app icons and square brand moments: `/brand/react-logo-icon.webp`.
- The source files are maintained in `apps/web/public/brand/`; the active Next.js app is currently rooted at the repository root, so deployable copies also live in `public/brand/`.
- Prefer the wordmark in navigation, marketing headers, auth screens and footers. Use the compact mark for favicon/app icons and small decorative brand moments where the full wordmark would be too large.
- Use the supplied WebP variants as the runtime default; PNG variants remain source/compatibility assets.
- Do not recreate the logo with styled text or replace it with a generic icon.
