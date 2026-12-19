# Tech Yuva — Where Youth Meet to Build Future Tech

Tech Yuva is a student-led tech community in Delhi-NCR: hackathons, hands-on workshops and industry visits that turn learners into builders. This repository is the community's website, event platform and admin console.

The visual identity is **circuit traces in the logo's three hues** (blue, saffron, leaf-green) on a deep navy field. The logo and the name "Tech Yuva" are unchanged.

## What is in the site

| Area | What it does |
| --- | --- |
| Home | Circuit-board hero with a cursor flashlight, scroll-scrubbed mission statement, programs, journey, founder, upcoming events, film-strip gallery, FAQ, certificate verification, join section |
| Events | Search + category filters, upcoming and archive lists, ticket-style cards, per-event page with countdown, add-to-calendar (ICS and Google), share, JSON-LD for search engines |
| Registration | Name / email / GitHub (team size and focus for hackathons) → registration ID shown as a ticket |
| Portal | Signed-in members see their registrations and certificates, and can copy a verifiable certificate code |
| Admin | CMS (content, events, announcements, gallery, FAQ) and a terminal for quick stats — admin accounts only |
| YuvaAI | Chat assistant (Gemini + retrieval) that knows the live upcoming events |
| Command palette | `Ctrl/⌘ + K` or `/` — jump to any section, event or page |
| Polish | View transitions, preloader once per session, reduced-motion support, keyboard focus states, self-hosted fonts, compressed images, sitemap, robots, web manifest |

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `motion`, TanStack Query
- **Server:** Express (`server.ts`) serving the API and the built SPA
- **Database:** Neon serverless Postgres via Drizzle ORM
- **AI:** Google Gemini (`@google/genai`) with a retrieval layer over the CMS and events

## Quick start

```bash
npm install
cp .env.example .env     # then fill in the values below
npm run db:push          # only if you have the drizzle scripts configured for your DB
npm run dev              # http://localhost:3000
```

Production:

```bash
npm run build            # builds the SPA and bundles the server to dist/server.cjs
npm start
```

Type-check: `npm run lint`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Neon Postgres connection string |
| `GEMINI_API_KEY` | for YuvaAI | Gemini API key. Without it the chat falls back to a short built-in answer |
| `ADMIN_EMAILS` | for admin | Comma-separated emails that are allowed to be admins, e.g. `you@example.com,teammate@example.com` |
| `ADMIN_LOGIN_CODE` | for admin | Secret sign-in code for admin accounts, **at least 8 characters**. If it is missing, admin sign-in is disabled (the server answers 503) |
| `APP_URL` | optional | Public URL of the site |

## Project layout

```
src/
  index.css            design tokens (@theme) and shared effects
  App.tsx              providers, shell, route table
  pages/               Home, EventsPage, EventDetail, Portal, Admin, NotFound
  components/
    layout/            Navbar, Footer, TraceRail, Preloader, CommandPalette, YuvaAI, modals
    sections/          Hero, Mission, Programs, Journey, Founder, Gallery, FaqVerify, Join, ...
    events/            ticket cards, countdown, registration state
    ui/                Button, Modal, Toast, Node, CountUp, SectionHead
  lib/                 router, api client, auth, content fallbacks, queries
  db/                  Drizzle schema, seed, retrieval
server.ts              API + SPA fallback
docs/                  architecture, API, security, design system, changelog
```

## Security notes

- Session tokens are stored hashed; the browser sends them as `Authorization: Bearer`.
- Admin rights come only from `ADMIN_EMAILS`, and admin sign-in needs `ADMIN_LOGIN_CODE`. Nobody becomes admin by choosing an email address.
- `/api/users`, `/api/registrations` and `/api/certificates` require sign-in; non-admins only see their own rows.
- Member sign-in currently uses a **placeholder one-time code** because no email provider is connected. Connect one before you rely on member accounts for anything sensitive — see `docs/SECURITY.md`.
- Content from the CMS is rendered as text; code snippets in the CMS are never executed.

## Docs

`docs/` has the architecture, API reference, authentication notes, database schema, deployment guide, the UI design system (`UI_DESIGN_SYSTEM.md`) and the changelog.

## License

© 2026 Tech Yuva. All rights reserved.
