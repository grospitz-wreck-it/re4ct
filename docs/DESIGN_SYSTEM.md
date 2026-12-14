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
- Progressive disclosure: compact controls, contextu¶»§q«^