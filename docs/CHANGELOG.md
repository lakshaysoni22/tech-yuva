# System Changelog (CHANGELOG.md)

## Overview
- **Product Lifecycle Status**: Pre-Production Release Candidate (v0.9)
- **Author**: Lakshay Soni (Lead Architect & Founder)
- **Last Updated**: July 2026
- **Status**: Platform Version Log (v0.9)

---

## v1.0 - Full redesign - December 2026
### Added
- New visual identity (circuit traces in the logo's hues on navy), new home page sections, ticket-style events, event detail pages with calendar files and JSON-LD, command palette, YuvaAI chat widget with live events, gallery lightbox, certificate verification, member portal rewrite, admin console recoloured.
- Self-hosted fonts, WebP logo variants, compressed gallery images, sitemap, robots, web manifest, code-split vendor chunks.

### Security
- Session tokens are now stored as SHA-256 hashes consistently (the old code stored the raw token, so Bearer requests never matched).
- Removed automatic admin promotion based on email text. Admin needs `ADMIN_EMAILS` plus `ADMIN_LOGIN_CODE`.
- `/api/users` is admin-only; `/api/registrations` and `/api/certificates` require sign-in and non-admins only see their own rows.
- Removed a hardcoded quick-login and a spoofable `x-user-email` header from the front end.

### Known follow-ups
- Member sign-in uses a placeholder one-time code until an email provider is connected.
- `POST /api/registrations` still trusts `userId` from the request body.
- Seed and retrieval data still mention an old "YuvaHack 2026" campaign; review them in the admin console.

---

## v0.9 (Current Stable Pre-Production) - July 2026
### Added
- **Visual Identity Restructuring**: Completely migrated leadership models to represent **Lakshay Soni** as Lead Architect & Founder across the entire database, AI knowledge base, and layout signatures.
- **High-Contrast Portraits**: Replaced initial dummy assets with a high-resolution, professional portrait placeholder representing the founder in formal attire.
- **Administrative CLI Commands**: Extended `AdminTerminal` commands (`stats`, `events`, `announcement`) to control the PostgreSQL state directly.
- **System Constraints Hardening**: Configured strict unique composite indexes on event registration rows to block double-booking.

---

## v0.8 (Alpha Feature Merge) - June 2026
### Added
- **Interactive CMS Core**: Built visual forms supporting 9 major layout editors.
- **RAG AI Assistant**: Integrated the `@google/genai` model endpoint mapping database-supported text knowledge chunks.
- **Client Switcher Controls**: Programmed header identity buttons supporting fast role switches.

### Fixed
- **State Invalidation**: Corrected TanStack Query caching anomalies where updating CMS headers didn't update active visitor sliders instantly.

---

## v0.5 (Proof of Concept Prototype) - April 2026
### Added
- **Full-Stack Express Integration**: Connected the client application to a custom Node server.
- **Drizzle Database Pipeline**: Installed Drizzle ORM and established automated schema structures.
- **Dynamic Certificate Visualizer**: Created print-friendly layouts for participation badges.

### Fixed
- **Webpack Bundle Size**: Replaced heavy SVG images with streamlined `lucide-react` icons.

---

## v0.1 (Initial Bootstrap) - February 2026
### Added
- **Vite React Template**: Scaled initial project structure with Tailwind configuration.
- **Local Static Data Models**: Established sample fallback mock objects for events.

---

## Future Release Projections

### v1.0 (Production Release Target - August 2026)
- **Security Upgrade**: Swap header profile mockups with complete client-side Firebase Auth.
- **Media Uploads**: Integrate real Cloud Storage buckets to support admin image uploads.
- **Live Slots**: Integrate WebSockets to stream concurrent capacity deductions.
