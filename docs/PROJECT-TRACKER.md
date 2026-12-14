# PROJECT DEVELOPMENT TRACKER

**Project:** VYRA — VELA interactive product experience
**Mode:** Creative Experience Build
**Stack:** Next.js 16.5 · React 19 · TypeScript · Tailwind CSS v4 · Three.js/R3F · GSAP · PostgreSQL/Prisma
**Design:** "Quiet Velocity" — warm basalt/bone, copper accent, editorial serif display

Last verified build: **passing** (`npm run build`, Next.js 16.5.1, Turbopack)

---

## COMPLETED

- [x] Discovery, project definition, stack selection, architecture blueprint, design direction
- [x] Local repository initialised; Next.js 16.5.1 scaffold
- [x] **GitHub remote configured and initial commit pushed (verified)**
- [x] Design tokens, type system (Fraunces / Instrument Sans / Geist Mono), base layer
- [x] Root layout: metadata, skip link, header, footer, security headers
- [x] Home page: hero, vehicle figures, design principles
- [x] Documentation: README, environment template, this tracker

## IN PROGRESS

- [ ] M1 Design system: UI primitives (button, input, field, dialog) at `feat/design-system` — *awaiting go-ahead*

## UPCOMING

- [ ] M1 Design system: UI primitives (button, input, field, dialog) at `feat/design-system`
- [ ] M2 3D foundation: vehicle mesh, material system, asset pipeline, fallbacks
- [ ] M3 Home cinematic scroll narrative
- [ ] M4 Design exploration page with geometry-anchored hotspots
- [ ] M5 Configurator with URL state and server-verified pricing
- [ ] M6 Booking flow: data layer, validation, email, admin inbox
- [ ] M7 Showrooms, contact, legal, SEO, analytics
- [ ] M8 Hardening: a11y, performance budgets, security, E2E tests
- [ ] M9 Polish, deployment, handover

---

## VERSION CONTROL LOG

| Date | Branch | Commit | Remote verified |
| --- | --- | --- | --- |
| 2026-12-14 | `main` | `chore: initialize project structure and development environment` (initial commit) | ✅ verified — `origin/main` = `4b7dc9a` |

Branch strategy: `main` is the stable branch; each milestone ships on a
`feat/*`, `test/*` or `chore/*` branch and merges once its checks pass.

---

## TEST STATUS

| Check | Result | Notes |
| --- | --- | --- |
| Production build | ✅ pass | 2 static routes, TypeScript clean |
| TypeScript | ✅ pass | `next build` type checks |
| Lint | ⚪ not run | ESLint configured; run before each merge |
| Unit tests | ⚪ none yet | Vitest added at M6 |
| E2E tests | ⚪ none yet | Playwright added at M6 |
| Lighthouse | ⚪ not measured | Baseline at M8 |
| Responsive check | ⚪ manual | Verify at 390 / 768 / 1024 / 1440 px |
| Browser console | ⚪ not inspected | Requires dev server review |

Legend: ✅ pass · ❌ fail · ⚪ not run yet

---

## KNOWN LIMITATIONS

- No 3D scene yet — the vehicle does not exist, so the home page carries the brand story only.
- No navigation links in the header by design: the rule in `src/lib/site.ts` forbids
  linking to routes that do not exist. Links unlock as milestones land.
- Performance figures on the home page are invented pre-production numbers for a
  fictional car and are labelled as such in the footer.
- No database, email, or admin surface yet.
- No GitHub remote; version history is local only.
