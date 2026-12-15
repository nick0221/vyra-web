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
- [x] **M1b Page intro:** the header, the hero's details and the stage assemble on
      the first paint, top-down, on a `--intro-delay` stagger. CSS-only on purpose —
      a JavaScript entrance has to paint the page, hide it and replay, which reads
      as a flicker; applying the keyframes in the stylesheet means the first frame
      is already the hidden one, so nothing flashes. Below the fold the page still
      hands over to `Reveal`, which now takes a `stagger` so the design-intent list
      arrives a row at a time.
- [x] **M1c Brand, footer and the mobile gap:** the tab icon is the brand mark
      (`app/icon.svg`, replacing the framework's default `favicon.ico`), the
      wordmark is Archivo on its wide axis, and the footer closes on it at
      `clamp(3.5rem,17vw,13rem)`. The audit behind those changes also closed a
      real hole: below `md` the bar had no navigation at all — the chip only ever
      opened on hover, which a touch device cannot do — so there is now a
      full-screen menu sheet (`md:hidden`, Escape to close, focus moved into it,
      page behind frozen). Muted copy moved off `ash/50–70`, which measured
      2.3–3.4:1 against basalt and failed AA, onto full `ash` at 5.3:1. The
      unbranded default 404 is replaced by `app/not-found.tsx`.
- [x] **M3 Scroll narrative:** Lenis smooth scroll synced to GSAP ScrollTrigger,
      a reusable `Reveal`, and a chapters section whose hairline draws itself as
      you read. No scroll-jacking; reduced motion drops Lenis and the line.
- [x] **M3b Home drive:** the home hero is a scroll-driven 3D drive — a pinned
      full-viewport stage over a tall track. Scrolling sweeps the camera front
      three-quarter → profile → rear, and the display furniture (stage badge,
      progress rule, headline figures, call to action) fades in once the car has
      pinned, so the car is the opening and the specification is the reveal.
      Progress is written to a ref the scene reads in `useFrame`, so scrolling
      causes no React render. No scroll-jacking; reduced motion collapses the
      track to a static hero.
- [x] **M3c Specification:** `src/lib/vehicle/spec.ts` is the single source of the
      published figures and the three detail cards on `/` (`Powertrain`,
      `Chassis`, `Cabin`). Body dimensions are read from `VEHICLE`, so the page
      cannot disagree with the model it renders. Performance figures are
      placeholders.
- [x] **M3d Turntable:** the car stands on a solid 3D deck (a cylinder slab with a
      copper rim) sized to its footprint, rather than floating over nothing. A
      show-light stand on the deck edge aims a real `spotLight` at the car, so the
      body and the deck both take a warm pool of light. The fixture is a real prop:
      from the front camera it stands behind the car and only the head clears the
      roof, while the profile and rear views show the whole stand.
- [x] **M3e Story over the drive:** the narrative moved from a static block under
      the drive into the pinned stage, so one scroll gesture turns the car,
      changes its paint and advances the words. The beats are the whole pitch:
      three design chapters on the left, then the three specification cards on the
      right. The camera aim is pushed off the car — right for the chapters, left
      for the specification, flipping at `DRIVE_SPEC_AT` — so the car and the copy
      never share a column, and the car keeps orbiting (a fourth keyframe swings
      past the rear corner) while the specification comes in. Scrims follow the
      copy, plus a bottom vignette so the pinned figures stay legible when the car
      passes under them. Copy arrives as a masked line rise with a staggered
      blur-to-sharp lift (`.beat` in `globals.css`), not a flat fade. The shell
      sweeps continuously between `aerolite`, `sand` and `copper` by sampling
      progress in `useFrame`; no per-frame React render.
- [x] **M3f Deck only:** the show-light mast was removed from the turntable at the
      client's request; the car now stands on the lit slab and copper rim alone.
- [x] **M3g Whole car in shot:** during the specification half of the drive the
      framing offset is given back (`SPEC_FRAMING_DROP`), because the closer rear
      three-quarter camera would otherwise crop the nose off the left edge. The
      specification card laps the car's rear instead, dimmed by the right scrim, so
      the car stays whole and the copy stays legible.
- [x] **M3h All five paints:** the drive now walks the shell through the whole
      catalogue — `sand`, `copper`, `verdant`, `basalt`, `aerolite` — so every
      finish on the configurator is seen on the home page. Ordered warm-to-light so
      the darkest ones fall mid-drive and the drive still closes on a light body.
- [x] **M3i Specification panel slimmed:** the client found the right-hand panel too
      heavy against the car. The card column was narrowed and the right scrim eased,
      so the car reads through behind the text instead of being half-covered.
- [x] **M3j Compressing header:** past the hero the bar collapses to a floating
      brand chip centred at the top of the viewport, and grows back to the full
      width on hover or keyboard focus (`group-hover/bar` / `group-focus-within/bar`)
      — takes its cue from ascenthelicopters.ca. No overlay, no scroll lock, and the
      brand stays centred through the transition.
- [x] **M2 3D foundation:** the VELA 3D render, a progressive viewer with an SVG
      fallback profile, WebGL probe and reduced-motion handling. Started as a
      procedural loft, then replaced with a real car mesh (`public/sports_car.glb`)
      loaded through GLTF, normalised to `VEHICLE` dimensions and re-clad in the
      brand paints at runtime. Five paints, two wheel finishes.
- [x] **M2b Real model:** the mesh's own materials are kept for carbon, chrome and
      lens; only the painted shell, the wheels, the glazing and the lights are
      retuned. A studio environment built from light boxes (no HDRI file, no
      licensed asset) draws the flank highlights.
- [x] **M2c Loading state:** the pre-load slot used to show the SVG profile, which
      read as a line drawing of a car standing in for the product. It now shows a
      brand lockup over a hairline track with a copper segment walking it
      (`.load-track`), drawn on the page's own basalt so it fades out on the first
      rendered frame with no flash. The SVG profile is kept only for what it is
      actually good at: the permanent experience when WebGL is missing.
- [x] **M4 Design exploration:** `/design` route with the model and six numbered
      markers projected from real world-space anchors in `src/lib/vehicle/hotspots.ts`.
      Markers are ordinary DOM buttons in an overlay the scene positions each
      frame — no portals. The list beside the car repeats them, so the page works
      with a keyboard, a screen reader, and with no WebGL. First navigation entry.
- [x] **M5 Configurator:** `/configure` with the state held in the URL
      (`?paint=&wheels=&interior=`) and every price recomputed on the server in
      `src/lib/catalog.ts` — the browser never does the arithmetic. Native radio
      groups; an unknown or tampered parameter falls back to that group's default.
      Paint and wheel choices drive the model, so the option is visible, not just
      priced. Second navigation entry.
- [x] **M6 Booking flow (demo store):** `/book` with Zod-validated fields, a
      Server Action, and a frozen `Configuration` snapshot priced on the server at
      submission time. Bookings are written to `.data/bookings.json` behind
      `src/lib/booking.ts` — **no database**. `/admin?token=…` lists them, gated by
      `ADMIN_TOKEN`. Confirmation email is rendered and logged, not sent. The
      header CTA and hero now point at `/book`.
- [x] **M7 Site pages, SEO, analytics:** `/showrooms` (three fictional rooms,
      each linking into `/book?showroom=…`), `/contact` (validated form → the same
      demo store), `/legal` (privacy, cookies, terms; states the fictional brand
      and the data handling plainly). `sitemap.ts`, `robots.ts` (disallows
      `/admin`, `/api/`), JSON-LD on home without an `offers` claim, canonical on
      `/configure` and `/book`. Analytics are **self-hosted and cookieless**: one
      beacon, one `/api/analytics` route, path + timestamp only, Do Not Track
      honoured, counts surfaced on `/admin`.
- [x] Documentation: README, environment template, this tracker

## IN PROGRESS

- [ ] M7 site pages on `feat/site-pages` — built, pending review

## UPCOMING

- [ ] M8 Hardening: auth, a11y, performance budgets, security, E2E tests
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
| 2026-12-15 | `feat/design-exploration` | `feat: design explorer with geometry-anchored markers` | ✅ verified — `origin/feat/design-exploration` = `b7344a8` |
| 2026-12-15 | `feat/configurator` | `feat: server-priced configurator with URL state` | ✅ verified — `origin/feat/configurator` = `2813ff0` |
| 2026-12-15 | `feat/booking` | `feat: booking flow with server-frozen configuration` | ✅ verified — `origin/feat/booking` = `aedd516` |
| 2026-12-15 | `feat/site-pages` | `feat: showrooms, contact, legal, SEO and self-hosted analytics` | ✅ verified — `origin/feat/site-pages` = `2b23440` |
| 2026-12-15 | `feat/vehicle-shape` | `feat: reshape VELA into a low GT — wedge bonnet, fastback cabin, splitter` | ✅ verified — `origin/feat/vehicle-shape` = `b926538` |
| 2026-12-15 | `feat/vehicle-shape` | `feat: shutlines, door mirrors, bumper intakes, diffuser, denser wheels` | ✅ verified — `origin/feat/vehicle-shape` = `086ca91` |
| 2026-12-15 | `feat/vehicle-model` | `feat: load a real car mesh with runtime paint, wheels and studio lighting` | ✅ verified — `origin/feat/vehicle-model` = `81c9cee` |
| 2026-12-15 | `feat/vehicle-model` | `feat: monochrome trim — grey cladding, tail panel and interior accent` | ✅ verified — `origin/feat/vehicle-model` = `0fc704b` |
| 2026-12-15 | `feat/home-drive` | `feat: scroll-driven 3D drive on the home hero` | ✅ verified — `origin/feat/home-drive` = `79ca7ab` |
| 2026-12-15 | `feat/home-drive` | `feat: pinned spec strip, stage badge and specification cards` | ✅ verified — `origin/feat/home-drive` = `e78dc14` |
| 2026-12-15 | `feat/home-drive` | `feat: recede the hero statement as the drive takes the frame` | ✅ verified — `origin/feat/home-drive` = `8a23812` |
| 2026-12-15 | `feat/home-drive` | `fix: recede the hero statement with fade and lift, not a corner scale` | ✅ verified — `origin/feat/home-drive` = `aa4c243` |
| 2026-12-15 | `feat/home-drive` | `feat: stand the car on a 3d turntable with a show-light rig` | ✅ verified — `origin/feat/home-drive` = `2e4d4eb` |
| 2026-12-15 | `feat/home-drive` | `feat: speak the chapters over the drive and sweep the paint with scroll` | ✅ verified — `origin/feat/home-drive` = `f884154` |
| 2026-12-15 | `feat/home-drive` | `refactor: drop the standalone chapter section now the drive speaks them` | ✅ verified — `origin/feat/home-drive` = `92b3516` |
| 2026-12-15 | `feat/home-drive` | `feat: hand the drive over to the specification, reveal copy through masks, drop the light stand` | ✅ verified — `origin/feat/home-drive` = `c93f554` |
| 2026-12-15 | `feat/home-drive` | `fix: keep the whole car in shot while the specification is on screen` | ✅ verified — `origin/feat/home-drive` = `7e75c2b` |
| 2026-12-15 | `feat/home-drive` | `feat: sweep every catalogue paint, slim the specification panel, compress the nav to a brand chip` | ✅ verified — `origin/feat/home-drive` = `78c1c8a` |
| 2026-12-15 | `feat/home-drive` | `feat: show a styled loading state while the 3D scene loads instead of the profile drawing` | ✅ verified — `origin/feat/home-drive` = `934e07d` |
| 2026-12-15 | `feat/home-drive` | `feat: assemble the page on load with a staggered css intro` | ✅ verified — `origin/feat/home-drive` = `d40804e` |
| 2026-12-16 | `feat/home-drive` | `feat: brand mark, signed footer, real mobile nav, AA contrast, branded 404` | ✅ verified — `origin/feat/home-drive` = `dd45681` |
| 2026-12-16 | `feat/home-drive` | `feat: show the brand mark alone in the compressed chip and the name alone when it opens` | ✅ verified — `origin/feat/home-drive` = `366de0c` |
| 2026-12-16 | `feat/home-drive` | `feat: enlarge the chip mark and let the compressed nav hug it` | ✅ verified — `origin/feat/home-drive` = `f11addb` |
| 2026-12-16 | `feat/home-drive` | `feat: stand the footer on a faded ghost of the wordmark` | ✅ verified — `origin/feat/home-drive` = `fbab0e7` |
| 2026-12-16 | `feat/home-drive` | `feat: drive the design-intent section from scroll, and fix the stagger that never applied` | ✅ verified — `origin/feat/home-drive` = `2ad1dc3` |
| 2026-12-16 | `feat/home-drive` | `feat: assemble the footer block by block, and float the ghost mark in` | ✅ verified — `origin/feat/home-drive` = `b7f58cf` |

Branch strategy: `main` is the stable branch; each milestone ships on a
`feat/*`, `test/*` or `chore/*` branch and merges once its checks pass.

---

## TEST STATUS

| Check | Result | Notes |
| --- | --- | --- |
| Production build | ✅ pass | 7 pages + robots + sitemap + dynamic admin/api, TypeScript clean |
| TypeScript | ✅ pass | `tsc --noEmit` and `next build` both clean |
| Lint | ✅ pass | `npm run lint`, zero errors/warnings |
| Unit tests | ⚪ none yet | Vitest added at M8 |
| E2E tests | ⚪ none yet | Playwright added at M8 |
| Lighthouse | ⚪ not measured | Baseline at M8 |
| Responsive check | ⚪ manual | Verified at ~320 px; wide-screen sweep still due |
| Browser console | ✅ pass | Zero errors on all public routes and `/admin` after 3D mount |
| 3D fallbacks | ✅ pass | SVG profile painted first; canvas crossfades over it |
| Hotspot projection | ✅ pass | All six markers project and hide correctly when behind the camera |
| Server-side pricing | ✅ pass | Selection changed → server recomputed `£192,400` = `184,000 + 2,400 + 3,200 + 2,800` |
| URL tamper handling | ✅ pass | `?paint=__proto__` fell back to `aerolite`, total kept consistent |
| Booking validation | ✅ pass | Bad name/email/date returned field errors + `role="alert"`; nothing stored |
| Booking persistence | ✅ pass | Valid submit wrote one record with server-frozen config and total |
| Booking confirmation | ✅ pass | Reference `VELA-…` shown; email body rendered into the server log |
| Admin gate | ✅ pass | `/admin?token=…` lists; wrong or missing token → 404 |
| Showroom → booking | ✅ pass | `/book?showroom=milan` opened with Milan preselected |
| Contact validation | ✅ pass | Bad name/email/message returned three field errors + `role="alert"` |
| Contact persistence | ✅ pass | Valid submit stored one message and rendered the success panel |
| robots / sitemap | ✅ pass | `/robots.txt` disallows `/admin`, `/api/`; `/sitemap.xml` lists 7 routes |
| Structured data | ✅ pass | Home ships a `Product` JSON-LD with no `offers`; OG title/type present |
| Analytics | ✅ pass | Beacon posts each route; `/admin` shows `/contact`, `/book`, `/legal` counts |

Legend: ✅ pass · ❌ fail · ⚪ not run yet

---

## KNOWN LIMITATIONS

- The hero drive has been checked at one desktop viewport (1112×670 CSS). The
  camera pulls back automatically on narrow viewports (the orbit radius is scaled
  by the aspect ratio in `fitPull`), but that framing has **not** been eyeballed
  on a phone, and neither has the reduced-motion fallback — both need a device
  pass before this is called done.
- The VELA on the hero is a **third-party car mesh** (`public/sports_car.glb`,
  a McLaren 600LT asset exported from Sketchfab). It is used here as a stand-in
  for the fictional VELA and is **not cleared for commercial use** — its licence
  must be confirmed, or the mesh replaced with an owned/commissioned one, before
  anything ships. The asset carries no textures: its materials are flat colour
  factors, so the render is high-end studio CG, not photoreal. The GHOST-branded
  badges on the mesh belong to the original car, not to VYRA.
- Paint is limited to five brand colours, applied to the mesh's shell material at
  runtime; nothing is wired to a real finish catalogue. Wheel finish is the only
  chassis option and changes only the wheel material. The mesh has one fixed
  interior (grey), so the interior choice is carried in the specification and the
  price but is not shown on the model — stated on the page rather than implied.
- The car is rendered **monochrome**: the lower cladding, tail panel and interior
  accent are all mapped to greys so the body reads as one light car. The mesh's
  original black aero pack and red lamp lens are overridden in
  `src/components/three/vehicle-model.tsx` (`TRIM_MATERIALS`, the taillight and
  `interiorcolor` branches) — change the hex values there to retune the trim.
- Prices are invented pre-production figures for a fictional car. Nothing is
  orderable, reservable or payable yet.
- **No database.** Bookings are written to `.data/bookings.json` by
  `src/lib/booking.ts`. That is a single-process file store: it is fine for a
  demo and for local review, it is not safe across multiple server instances, and
  it will not survive a redeploy to a read-only filesystem. Replacing the three
  store functions with Prisma models is the only change needed.
- **No email is sent.** Booking and contact confirmations are rendered and written
  to the server log. Resend needs an API key and a verified domain.
- **`/admin` is gated by a token, not a login.** `ADMIN_TOKEN` keeps a demo link
  from being public; it is not an admin surface. Auth.js replaces it at M8.
- Analytics are a self-hosted page counter, not a product analytics tool: it
  answers "which pages", nothing more. In development React Strict Mode fires the
  beacon twice per navigation, so counts read high there; production fires once.
- Showroom names, addresses and the legal entity are fictional and labelled as
  such on the pages that show them.
- The submitted specification is not persisted from the configurator — only the
  booking freezes a copy of it. Closing the tab loses an unsubmitted build.
- Navigation holds four entries (`/design`, `/configure`, `/showrooms`,
  `/contact`) plus the `/book` CTA; `/legal` lives in the footer. The rule in
  `src/lib/site.ts` forbids linking to routes that do not exist.
- The design explorer's hotspot copy is editorial, not sourced from a design
  programme. No measurements are published anywhere on the site.
- Performance figures on the home page are invented pre-production numbers for a
  fictional car and are labelled as such in the footer.
- No deployed URL; version history lives on `github.com/nick0221/vyra-web`.
