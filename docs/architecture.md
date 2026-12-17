# Architecture: Jorchava Portfolio
> Single source of truth for all agents and contributors. Update this when
> architectural decisions change — never let code and documentation drift
> apart. This file stays public in the repo; it's usually the single most
> valuable document for a reviewer trying to understand the project quickly.

---

## 1. Project Overview

A senior frontend developer's personal portfolio — Nuxt 4, Vue 3,
TypeScript — built as a content-driven, mobile-first, accessible site.
Phase I (v1.0.0) shipped that core site. Phase II adds Contact World: an
isolated PixiJS mini-game where a visitor picks a persona, hand-writes an
actual letter, and sends it — replacing a generic `<form>` with a designed
interaction, while a plain accessible form covers anyone who skips the
game entirely. Current phase status lives in `PROJECT_CONTEXT.md`, not
here — this file describes the structure, not the moment-to-moment state.

### Core Stack

| Layer | Technology |
|---|---|
| Framework | Nuxt 4, Vue 3, TypeScript |
| Styling | SCSS, CSS custom properties, design tokens, responsive Sass mixins |
| Animation | GSAP |
| Game rendering | PixiJS v8 |
| Deployment | Netlify (Phase II forward) — see `docs/deployment-notes.md` |

---

## 2. Goals

- Keep the game layer (`game/`, `components/game/`) fully isolated — the
  core site must stay functional if Pixi fails, loads slowly, or is disabled
- Keep all content (projects, skills, experience, socials) data-driven in
  `/data`, decoupled from the components that render it
- Drive theming entirely through CSS custom properties with runtime
  `data-theme` switching — no component-level theme conditionals
- Treat message submission as a designed interaction (character-select →
  letter-writing modal → dual-path submit), not a generic form bolted onto
  a game
- Build server-side message handling (validate, sanitize, rate-limit,
  dual-channel dispatch) as its own concern, swappable behind an interface
- Tag every submission with the visitor's self-selected persona so
  messages are triageable at a glance
- Design notification for partial failure: one reliable channel, one
  best-effort channel, neither blocking the other
- Build a genuine, hand-rolled SCSS design-token system rather than
  adopting a utility framework

**Architectural principles kept explicit here** (mobile-first; accessibility
is frontend quality, not an add-on; performance is a feature; isolate
responsibilities; build scalable foundations early). Behavioral/process
principles — clarity over cleverness, avoid premature optimization, ship
over endless rebuilding — now live in `AGENTS.md` and aren't restated here
on purpose; duplicating them in both files is exactly the kind of drift
this file exists to prevent.

---

## 3. Non-Goals

**Scope**
- Not a CMS or blog platform
- No shared/synchronous real-time multiplayer in Contact World — each
  visitor gets an independent instance; NPCs are fine, a shared live world
  is not
- WhatsApp is not the only notification channel — email is primary
- Not attempting full canvas-only accessibility — resolved by keeping
  identity capture and message-writing in DOM modals, with two ways to
  submit (walk to the mailbox, or a button in the letter modal) so neither
  precise movement nor a mouse is required

**Rendering & components**
- Don't render the entire portfolio in canvas
- Don't replace semantic UI unnecessarily
- Don't couple app logic tightly to Pixi systems — see §5.1
- Don't animate every interaction; avoid excessive motion overload
- No giant mega-components, no business logic living inside components,
  no duplicated rendering logic

**Process**
- No MMO complexity, large realtime systems, excessive networking, or
  feature creep
- No adding systems for novelty alone, no unnecessary dependencies, no
  overengineering

---

## 4. Specification — Contact World & Message Submission

### Character Selection (entry screen, DOM-based — not canvas)

Four cards, each a sprite + one-line persona tag. Selecting one sets a
`persona` value that rides all the way through to the notification.

| Character | Persona value | Tag line | Selectable |
|---|---|---|---|
| Cat, formal suit | `client` | "I'm an important client" | Yes |
| Dog (female), formal dress + glasses | `recruiter` | "I'm a recruiter" | Yes |
| Dog (male), mustache | `developer` | "I'm a senior developer" | Yes |
| Chicken girl, 8-bit pixel art | `locked` | "Not unit tested yet" | No — grayed out, decoy/easter egg |

This screen (or the one immediately after) also collects name, email, and
optional phone — standard accessible form fields, not canvas-rendered.
This is the single most load-bearing accessibility decision in the whole
feature: as long as identity capture stays in real DOM form elements,
screen readers and keyboard navigation work here for free, independent of
whatever happens in the canvas afterward.

[Fill in during Session 1: exact card layout, whether character-select and
info-entry are one screen or two.]

### The World

Player enters with the selected character sprite in a single static
top-down room. Moves via keyboard (arrows/WASD) + a touch equivalent for
mobile. [Fill in: virtual d-pad vs. drag-to-move — genuinely open, pick
during Session 1 once there's something on screen to test against.]

### Writing the Letter

Player walks to a table (paper + pen as visual props). An interaction
prompt near the table opens a DOM modal with a textarea for the message.
On confirming, the modal closes and the letter becomes a visible item the
character is now "carrying" (sprite swap or an icon overlay — Session 1+
detail, not specified further here).

### Submitting — Two Paths, Same Endpoint

Both call the same `MessageSubmissionService.submit()`. Neither is a
fallback for the other — they're just two ways in:

1. **Walk it in** — carry the letter to the mailbox, trigger deposit.
2. **Button in the modal** — a "Send Letter" button, available the moment
   the message is written, no walking required.

Path 2 is what makes the accessible fallback (`ContactSection.vue`, a
standard form) not actually a separate implementation — it can reuse the
exact same message-writing modal and hit the exact same service, just
without the character-select/world detour. One component, two entry
points, not two things to maintain.

### Notification — Two Independent Channels, Not a Chain

On successful submit:

- **Email** (primary, reliable) — server-side dispatch via a free-tier
  transactional provider (pick one in Session 1).
- **CallMeBot → WhatsApp** (secondary, automatic) — one HTTP call from
  `/server` to callmebot.com, message includes persona + name + email +
  phone (if given) + message text. Free tier, restricted to
  notify-yourself use, which is exactly this.

These are independent best-effort dispatches, not a chain — CallMeBot
failing should never block or delay the email, and vice versa. Lead the
notification body with the persona (`"🔔 New message — RECRUITER"`) so it's
triageable at a glance without opening anything.

**Optional bonus, not required:** after a successful submit, show a
"prefer WhatsApp? tap here" button using a `wa.me` deep link as a
visitor-controlled backup channel. Zero setup, zero cost, purely additive.

---

## 5. Technical Architecture

### 5.1 Layer Model

```
┌────────────────────────────────────────────────────┐
│ UI Layer — components/, pages/, composables/        │
│ imports: vue, nuxt                                   │
└──────────────────────┬───────────────────────────────┘
                        │ mounts / reads state from
┌──────────────────────▼───────────────────────────────┐
│ Rendering Layer — game/scenes/, components/game/     │
│ imports: pixi.js (never vue, inside game/)            │
└──────────────────────┬───────────────────────────────┘
                        │ reads/drives
┌──────────────────────▼───────────────────────────────┐
│ Logic Layer — game/core/, game/entities/, game/input/,│
│ MessageSubmissionService                              │
│ imports: nothing framework-specific — zero vue,       │
│ zero pixi.js. Pure TypeScript, fully unit-testable    │
│ without mounting Vue or booting a Pixi Application.   │
└──────────────────────┬───────────────────────────────┘
                        │ calls (server-side)
┌──────────────────────▼───────────────────────────────┐
│ Server Layer — server/                                │
│ validate → sanitize → rate-limit → dispatch           │
│ (email + CallMeBot, independently)                    │
└────────────────────────────────────────────────────────┘

Data Layer (/data) feeds the UI layer directly — content-driven,
decoupled from rendering, same pattern as the rest of the site.
```

**Critical rule:** `game/core/`, `game/entities/`, and `game/input/` must
have zero framework imports. Verify with:
```bash
grep -rn "from 'vue'\|from 'pixi.js'\|from '#app'" game/core/ game/entities/ game/input/
```
Should return nothing. A hit means logic leaked into a layer that's
supposed to be testable without mounting Vue or booting Pixi.

**Component rule:** components own presentation, interaction, and
rendering only — no game logic, no business logic, no data-transformation
complexity. If a component needs either, that logic belongs in a
composable or the logic layer above, not inline in the component.

### 5.2 Directory Structure

```
jorchava.github.io/
├── AGENTS.md                    (gitignored — private)
├── SKILLS.md                    (gitignored — private)
├── PROJECT_CONTEXT.md           (gitignored — private)
├── components/
│   ├── layout/
│   ├── ui/
│   ├── sections/
│   ├── projects/
│   └── game/                    ← PixiJS mount points only, see 5.1
├── composables/
├── constants/
├── data/                        ← content, decoupled from rendering
├── docs/
│   ├── product-brief.md
│   ├── architecture.md          ← this file
│   ├── deployment-notes.md
│   └── lessons-learned.md       (gitignored — private)
├── game/                        ← isolated logic + rendering, see 5.1
│   ├── core/
│   ├── entities/
│   ├── input/
│   ├── scenes/
│   └── config/
├── layouts/
├── pages/
├── public/
├── server/                      ← message-submission API
├── sessions/                    (gitignored — private)
├── styles/
│   ├── abstracts/
│   ├── base/
│   ├── components/
│   ├── layouts/
│   ├── themes/
│   └── main.scss
├── tests/
├── types/
└── utils/
```

### 5.3 Styling & Theming

- Design-token system via CSS custom properties — colors, spacing,
  typography, radii, shadows, transitions. This is the primary runtime
  styling system, not a supplement to it.
- Theme switching via `data-theme="dark"` / `data-theme="light"` on the
  root — enables runtime theme changes and future themes without
  touching component logic.
- Responsive: mobile-first always, via reusable Sass breakpoint mixins,
  auto-injected globally (no explicit `@use` needed for abstracts — see
  `AGENTS.md` Stack Appendix).
- No utility-first CSS framework — a deliberate, design-system-building
  choice, not an oversight.

### 5.4 Naming Conventions

| Category | Convention | Examples |
|---|---|---|
| Components | PascalCase | `ProjectCard.vue`, `HeroSection.vue` |
| Composables | camelCase, `use`-prefixed | `useTheme.ts`, `useSeo.ts` |
| Utilities | kebab-case | `format-date.ts` |
| Routes | kebab-case | `/projects/contrast-the-color-wars` |

---

## 6. State Machine

### 6.1 Screen Flow

| State | Description | Allowed transitions |
|---|---|---|
| `character-select` | Choosing a persona | Select `client`\|`recruiter`\|`developer` → `info-entry`; `locked` is not selectable |
| `info-entry` | Name/email/phone form | Submit → `in-world` |
| `in-world` | Player moving/interacting | — |

### 6.2 Player / Scene States

| State | Description | Allowed transitions |
|---|---|---|
| `idle` | Standing, no input | Movement input → `walking` |
| `walking` | Moving per input direction | No input → `idle`; near table + interact → `writing` |
| `writing` | Letter modal open | Confirm → `carrying`; cancel → `idle`/`walking` |
| `carrying` | Holding the written letter | Near mailbox + interact → `depositing`; "Send Letter" button in modal → `submitting` directly |
| `depositing` | Mailbox deposit animation | → `submitting` |

### 6.3 Message Submission States

| State | Description | Allowed transitions |
|---|---|---|
| `idle` | Not yet triggered | → `submitting` |
| `submitting` | Request(s) in flight (email + CallMeBot, independently) | → `success` \| `error` |
| `success` | Confirmed sent (email succeeded — the channel that must not fail silently) | → `idle` (after timeout/dismiss) |
| `error` | Email dispatch failed, retry available | → `submitting` (retry) \| `idle` (dismiss) |

"Success" tracks the **email** channel specifically. A CallMeBot failure
alone shouldn't flip the whole submission to `error` — log it, don't
surface it as a failure to a visitor who already succeeded in reaching you.

---

## 7. Service Interfaces

```typescript
type Persona = 'client' | 'recruiter' | 'developer'

interface MessageSubmissionInput {
  persona: Persona
  name: string
  email: string
  phone?: string
  message: string
}

// The seam between a local/mock implementation (dev, before real
// dispatch exists) and the real backend once /server is deployed on
// Netlify. See docs/deployment-notes.md for the full dispatch and
// graceful-degradation behavior.
interface MessageSubmissionService {
  submit(input: MessageSubmissionInput): Promise<
    { ok: true } | { ok: false; reason: string }
  >
}
```

Server-side, `submit()` should validate + sanitize once, then fire the
email and CallMeBot dispatches independently (`Promise.allSettled`-style,
not sequential-with-early-exit) — see §4 on why these aren't a chain.

---

## 8. Testing Strategy

| Layer | Approach | Coverage target |
|---|---|---|
| Screen-flow + Player/Scene FSMs (§6.1, §6.2) | TDD | Near 100% — zero framework imports |
| `MessageSubmissionService` (validation, error shaping, dual-dispatch) | TDD | Near 100% — including the "CallMeBot fails, email succeeds" case explicitly |
| Composables & data-layer validation | TDD | High — existing pattern, see `tests/composables/`, `tests/data/` |
| PixiJS rendering (`Game.ts`, `SceneManager.ts`, sprites/animation) | Spec-driven + manual verification | N/A — see Manual Verification Script in the session prompt |
| `/server` handler | TDD for validation/sanitization/dispatch; integration test for the route | High |
| Playground routes | Smoke test | Loads without error |

Current gap: `tests/game/` doesn't exist yet.

---

## 9. Performance Targets

Performance is treated as a feature, not an afterthought: low bundle size,
minimal runtime JS, optimized media, lazy loading, fast navigation.
Concrete targets:

| Metric | Target |
|---|---|
| Lighthouse Performance (deployed URL) | ≥ 90 |
| Lighthouse Accessibility | ≥ 95 |
| First Contentful Paint | < 1.5s, throttled mobile profile |
| Contact World frame rate | Sustained 60fps on a mid-range mobile device |
| Contact World bundle impact | Lazy-loaded, kept out of the main page's critical bundle |

---

## 10. Assets and Credits

**Character sprites — original work, no license needed.** All four
character-select sprites (cat/client, dog-female/recruiter,
dog-male/developer, chicken/locked) are custom, hand-drawn 8-bit pixel
art. Nothing to credit here — track this section for anything sourced
externally later (room tileset, props, sound), which is still genuinely
TBD.

---

## Animation Philosophy

GSAP handles hero reveals, section transitions, scroll choreography, and
cinematic polish on the main site — not used inside the Pixi/game layer.
Animation should enhance clarity and atmosphere; avoid animating for
novelty alone (see §3 Non-Goals).

---

## Deployment

Full hosting details, environment variables, and the graceful-degradation
pattern live in `docs/deployment-notes.md`. This section covers only the
contribution workflow, which is unchanged by the hosting move:

1. Local development
2. Feature branch
3. Commit, push
4. Open PR into `dev`
5. Automated CI validation
6. Merge into `dev`
7. Merge `dev` into `main`
8. Automated Netlify deployment

Source control stays on GitHub either way — only the deploy target moved.

---

*Ship polished, focused systems. Avoid endless rebuilding.*
