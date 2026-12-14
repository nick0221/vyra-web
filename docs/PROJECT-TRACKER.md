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
- [x] **M1 Design system:** button (primary / quiet / ghost, plus `buttonStyles`
      for links) and self-labelling `Input` / `Textarea` / `FieldGroup` at
      `src/components/ui/`. Dialog is deferred to the native `<dialog>` element
      until a flow actually needs one.
- [x] **M3 Scroll narrative:** Lenis smooth scroll synced to GSAP ScrollTrigger,
      a reusable `Reveal`, and a chapters section whose hairline draws itself as
      you read. No scroll-jacking; reduced motion drops Lenis and the line.
- [x] **M2 3D foundation:** procedural VELA body and canopy lofted from a section
      table, smoothed as a matte clay maquette, four brand paints, wheel/brake
      assembly, progressive viewer with SVG fallback, WebGL probe and
      reduced-motion handling. Door mirrors are deliberately omitted — this is a
      form study, not a road-going car.
- [x] Documentation: README, environment template, this tracker

## IN PROGRESS

- [ ] M3 scroll narrative on `feat/scroll-narrative` — built, pending review

## UPCOMING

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
| 2026-12-14 | `main` | `chore: record verified GitHub remote in project tracker` | ✅ verified — `origin/main` = `e12dde1` |
| 2026-12-14 | `feat/3d-foundation` | `feat: procedural VELA body and progressive 3D hero viewer` | ✅ verified — `origin/feat/3d-foundation` = `6e962d6` |
| 2026-12-14 | `feat/3d-foundation` | `feat: smooth clay body finish, wider canopy, clean nose` | ✅ verified — `origin/feat/3d-foundation` = `5e3eb05` |
| 2026-12-15 | `feat/design-system` | `feat: button and text-field primitives` | ✅ verified — `origin/feat/design-system` = `43adea4` |
| 2026-12-15 | `feat/scroll-narrative` | `feat: smooth scroll and chapter narrative` | ✅ verified — `origin/feat/scroll-narrative` = `000b41c` |

Branch strategy: `main` is the stable branch; each milestone ships on a
`feat/*`, `test/*` or `chore/*` branch and merges once its checks pass.

---

## TEST STATUS

| Check | Result | Notes |
| --- | --- | --- |
| Production build | ✅ pass | 2 static routes, TypeScript clean |
| TypeScript | ✅ pass | `tsc --noEmit` and `next build` both clean |
| Lint | ✅ pass | `npm run lint`, zero errors/warnings |
| Unit tests | ⚪ none yet | Vitest added at M6 |
| E2E tests | ⚪ none yet | Playwright added at M6 |
| Lighthouse | ⚪ not measured | Baseline at M8 |
| Responsive check | ⚪ manual | Verified once at ~408 px hero; full sweep at M8 |
| Browser console | ✅ pass | Zero errors/warnings on `/` in dev, after 3D mount |
| 3D fallbacks | ✅ pass | SVG profile painted first; canvas crossfades over it |

Legend: ✅ pass · ❌ fail · ⚪ not run yet

---

## KNOWN LIMITATIONS

- The VELA on the hero is a **stylised, code-authored** model, not a licensed or
  scanned asset. It reads sculptural rather than photoreal by design. No `.glb`
  slot is wired yet; the swap point arrives with the configurator.
- Paint is limited to four brand colours. Nothing is unlockable or priced yet.
- No navigation links in the header by design: the rule in `src/lib/site.ts` forbids
  linking to routes that do not exist. Links unlock as milestones land.
- Performance figures on the home page are invented pre-production numbers for a
  fictional car and are labelled as such in the footer.
- No database, email, admin surface or booking flow yet.
- No deployed URL; version history lives on `github.com/nick0221/vyra-web`.
