# VYRA — VELA

A cinematic, interactive 3D product experience for a fictional low-volume
electric grand tourer. Visitors scroll through an authored narrative, explore
the car, build a specification in a real-time configurator, and convert that
specification into a private showroom viewing request.

> **Status: in development.** Only the foundation and the home page exist today.
> Nothing is deployed. Every unfinished area is absent rather than stubbed, so
> the site contains no dead links or non-functional controls.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack) + React 19 + TypeScript |
| Styling | Tailwind CSS v4 with custom design tokens |
| 3D | Three.js + React Three Fiber + Drei *(milestone 2)* |
| Animation | GSAP + ScrollTrigger, Lenis *(milestone 3)* |
| Data | PostgreSQL + Prisma *(milestone 6)* |
| Auth | Auth.js — admin only *(milestone 6)* |
| Forms / email | Server Actions + Zod + Resend *(milestone 6)* |
| Testing | Vitest + Testing Library + Playwright *(from milestone 6)* |
| Hosting | Vercel + object storage for GLB/KTX2 assets |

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
│   ├── layout.tsx          Root layout, metadata, header/footer
│   ├── page.tsx            Home — brand narrative
│   └── globals.css         Design tokens and base layer
├── components/
│   └── site/               Header, footer
└── lib/
    ├── fonts.ts            Fraunces / Instrument Sans / Geist Mono
    ├── site.ts             Brand copy, navigation, route availability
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
