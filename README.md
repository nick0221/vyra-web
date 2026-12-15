# VYRA — VELA

A cinematic, interactive 3D product experience for a fictional low-volume
electric grand tourer. Visitors scroll through an authored narrative, explore
the car, build a specification in a real-time configurator, and convert that
specification into a private showroom viewing request.

> **Status: demo build.** Home, `/design`, `/configure`, `/book`, `/showrooms`,
> `/contact`, `/legal` and a token-gated `/admin` all work. There is **no
> database**: booking and contact submissions are stored in a local JSON file and
> email is logged rather than sent, so the site can be shown end to end without
> any hosted services. Nothing is deployed. Unfinished areas are absent rather
> than stubbed, so there are no dead links or non-functional controls.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack) + React 19 + TypeScript |
| Styling | Tailwind CSS v4 with custom design tokens |
| 3D | Three.js + React Three Fiber + Drei |
| Animation | GSAP + ScrollTrigger, Lenis |
| Data | **Demo JSON store** (`src/lib/json-store.ts`) — Postgres + Prisma later |
| Auth | None yet — `/admin` is gated by `ADMIN_TOKEN`; Auth.js later |
| Forms | Server Actions + Zod |
| Email | Rendered and logged, not sent — Resend later |
| Analytics | Self-hosted, cookieless page counter |
| Testing | Vitest + Testing Library + Playwright *(not wired yet)* |
| Hosting | Nothing deployed; Vercel + object storage intended |

Note: Next.js 16 enables **Turbopack** and **Cache Components** by default. Check
`node_modules/next/dist/docs/` before changing routing, caching or params usage —
several conventions differ from Next 15 (notably `middleware.ts` → `proxy.ts`).

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in values as milestones land
npm run dev                  # http://localhost:3000
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (Next 16 removed `next lint`) |

## Project structure

```
src/
├── app/
│   ├── page.tsx            Home — hero, chapters, figures, principles
│   ├── design/             Design explorer (six geometry-anchored markers)
│   ├── configure/          Configurator, URL state, server-side pricing
│   ├── book/               Viewing request (form action + confirmation)
│   ├── showrooms/          Three fictional showrooms
│   ├── contact/            Contact form
│   ├── legal/              Privacy, cookies, terms
│   ├── admin/              Token-gated inbox: bookings, messages, views
│   ├── api/analytics/      Cookieless page-view endpoint
│   ├── sitemap.ts          Generated sitemap
│   ├── robots.ts           Generated robots
│   ├── layout.tsx          Root layout, metadata, header/footer
│   └── globals.css         Design tokens and base layer
├── components/
│   ├── site/               Header, footer, forms, analytics beacon
│   ├── three/              R3F scene and progressive viewer
│   ├── vehicle/            Silhouette, explorer, configurator, booking form
│   ├── motion/             Lenis bootstrap, Reveal
│   └── ui/                 Button, Input/Textarea/Select/FieldGroup
└── lib/
    ├── site.ts             Brand copy, navigation, route availability
    ├── catalog.ts          Options and the only price calculation
    ├── booking.ts          Validation + server-frozen configuration
    ├── contact.ts          Validation + storage
    ├── json-store.ts       Demo JSON collections (no database)
    ├── analytics.ts        Page-view recording and summary
    ├── showrooms.ts        Fictional showroom data
    ├── vehicle/            Geometry sections and hotspot anchors
    ├── fonts.ts            Fraunces / Instrument Sans / Geist Mono
    └── cn.ts               Class-name joiner
```

## Design system

"Quiet Velocity" — editorial restraint with instrument-grade precision.

| Token | Value | Use |
| --- | --- | --- |
| `basalt` | `#0B0A09` | Primary dark surface |
| `bone` | `#F3EFE7` | Primary light surface |
| `copper` | `#C2612F` | Accent — large text and graphics |
| `copper-bright` | `#E4936A` | Small accent text on dark (4.5:1+) |
| `ash` | `#8C877E` | Secondary text |

Rules: 2px maximum corner radius, hairline dividers instead of cards, no drop
shadows, no gradients, no rounded-card mosaics.

## Conventions

- **Navigation rule:** a route appears in `src/lib/site.ts` only once it works.
- **Branch prefixes:** `feat/`, `fix/`, `refactor/`, `docs/`, `test/`, `chore/`, `hotfix/`.
- **Commits:** Conventional Commits, e.g. `feat(configurator): add paint selection`.
- **Secrets:** never committed. `.env.example` carries placeholders only.
- **Honesty:** placeholder figures are labelled as pre-production in the UI and
  marked `[PLACEHOLDER]` in code.

## Roadmap

See [`docs/PROJECT-TRACKER.md`](docs/PROJECT-TRACKER.md) for live status.
