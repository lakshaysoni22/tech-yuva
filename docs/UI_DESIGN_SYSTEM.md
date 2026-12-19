# UI Design System

**Concept:** circuit traces in the logo's three hues, on a deep navy field. The logo and the name "Tech Yuva" are used exactly as supplied.

Tokens live in `src/index.css` under `@theme` and are available as Tailwind utilities.

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `ink-950` | `#040c1f` | Page background |
| `ink-900` | `#07122b` | Raised panels, navbar pill |
| `ink-850` / `ink-800` | `#0a1735` / `#0d1d42` | Cards, inputs |
| `ink-700` / `ink-600` | `#14285a` / `#1d3875` | Borders, dividers, inactive traces |
| `blue` / `sky` | `#2f8cff` / `#5cc8ff` | Primary accent, links, focus rings |
| `saffron` / `saffron-soft` | `#ff8a1f` / `#ffb066` | Primary action, events |
| `leaf` / `leaf-soft` | `#27c75f` / `#7be3a0` | Success, "open" states |
| `snow` / `mist` / `haze` | `#eef4ff` / `#9db0d6` / `#6c80a8` | Text: primary / secondary / tertiary |

The three accents map to the logo and, in sequence, to the tricolour bar at the top of every page. Saffron is reserved for the one main action in a view.

## Type

- **Display:** Bricolage Grotesque (variable) — headings and the wordmark
- **Body:** Instrument Sans (variable)
- **Numerals:** Martian Mono — countdowns, counters, IDs
- **Devanagari:** Yatra One — the "युवा" footer mark

All fonts are self-hosted through Fontsource; there are no third-party font requests. Headings and labels use sentence case.

## Motion

Motion is concentrated in a few places so it means something:

1. Hero circuit intro and the cursor flashlight
2. Scroll-scrubbed mission statement
3. Trace rail on the left (desktop ≥ 1360px) following the active section
4. Spotlight borders on cards (`.spot`)
5. Counters, ticket reveal after registering, lightbox, command palette

Everything respects `prefers-reduced-motion`. Page changes use the View Transitions API where available.

## Components

- `Button` — variants `saffron`, `primary`, `ghost`; renders a link, router link or button. Its base is `inline-flex`, so hide it by wrapping it in a span, not with `hidden` on the button.
- `Modal` — portal, focus trap, Esc to close, scroll lock
- `Toast` — success / error messages
- `Node` — the circular "trace node" marker used by section heads and rails
- `SectionHead` — node + label + heading + intro
- `TicketCard` — event card with notch edges, countdown and spots left

## Layout rules

- Content width up to 1280px, 16–24px side gutters on mobile
- No horizontal scroll at 360px and up (checked on `/`, `/events`, event pages)
- Floating UI order (low → high): page, trace rail, YuvaAI button (`z-80`), mobile menu (`z-85`), header (`z-95`), tricolour bar
- Dynamic Tailwind class names are not generated — write full class names

## Accessibility

Skip link, visible focus rings, `aria-label` on icon buttons, Esc closes every overlay, colour contrast of text on `ink-950` is AA or better, images have alt text.
