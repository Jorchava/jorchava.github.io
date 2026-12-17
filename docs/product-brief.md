# Product Brief: Jorchava Portfolio
> Phase 0 — the "why" behind every decision in `docs/architecture.md`. This
> file is meant to stay public in the repo: it's what shows a reviewer you
> thought about the problem before writing code, not just that you can
> write code.

---

## One-Line Pitch

A senior frontend developer's personal portfolio — Nuxt 4 + Vue 3 — where
visitors can also reach out through an isolated PixiJS mini-game: a retro
top-down room where opening a mailbox *is* the contact-form interaction.

---

## Who Is This For

Primary: engineers and hiring leads evaluating this work during an active
job search — this is very likely the first thing a recruiter or technical
interviewer opens. Secondary: anyone who lands on the site and wants to
actually get in touch. Contact World has to work as real contact
infrastructure, not just a tech demo — for the primary audience, that's
exactly what proves the idea is production-solid rather than a gimmick.

---

## What This Demonstrates

- The game layer is architecturally isolated from the app shell — PixiJS
  failing, loading slowly, or being disabled must never break the rest of
  the site ("the portfolio is NOT the game" — see `docs/architecture.md`)
- Content is data-driven, not hardcoded: projects, skills, experience, and
  social links live in `/data`, decoupled from the components that render
  them, so adding a project never means touching component code
- Theming runs on CSS custom properties, not component-level conditionals
  — dark/light (and future themes) switch at runtime via one `data-theme`
  attribute
- The contact "form" is a designed interaction, not a `<form>` tag —
  replacing the default with a mailbox pickup in a small game world is a
  specific, considered UX decision, not decoration bolted onto a standard
  form
- Server-side message handling (sanitization, rate limiting, validation)
  is being built as its own concern, separate from whatever UI triggers it
- The character-select screen doubles as functional UX, not just flavor:
  the persona a visitor picks (client / recruiter / developer) tags their
  message so it's triageable at a glance — a small detail that signals
  thinking about the person receiving the data, not just the person
  submitting it
- Notifications go out on two independent channels (email, WhatsApp) with
  one explicitly designated as the reliable path and the other as
  best-effort — a small, concrete instance of designing for partial
  failure instead of assuming every dependency stays up
- Styling is a hand-built SCSS design-token system (mixins, breakpoints,
  custom properties) rather than a utility framework — evidence of being
  able to build a design system, not just consume one

---

## Non-Goals

- [ ] Not a CMS or blog platform
- [ ] Not a general-purpose game engine — each visitor gets an independent
      instance; no shared/synchronous real-time multiplayer (optional NPCs
      are fine, a shared live world is not)
- [ ] Not attempting full canvas-based accessibility parity for every
      visual flourish — resolved by keeping identity capture and message
      writing in DOM modals, and giving final submit two paths (walk to
      the mailbox, or a button in the letter modal) so neither precise
      movement nor a mouse is required to actually send something
- [ ] Not making WhatsApp the only notification channel — email is
      primary specifically because recruiters, the stated primary
      audience, skew toward it over WhatsApp outside LatAm

---

## Smallest Demonstrable Version

The smallest provable slice doesn't need the mailbox at all yet: a
hardcoded persona, a player-controlled sprite that can walk up to the
table, a modal to write the message, and its "Send Letter" button actually
calling the message-submission service — proving movement → interaction →
service call → success/error UI end-to-end before character-select, the
mailbox walk-in path, art, sound, or polish get layered on. Everything
currently in `game/` is scaffolding for exactly this slice — zero logic
yet.

---

## How This Differs From a Generic Version of the Same Idea

Searching "portfolio contact form" mostly returns the same Formspree- or
EmailJS-wrapped `<form>`. Searching "PixiJS portfolio game" mostly returns
fully playable canvas experiences where the *rest* of the portfolio is
secondary or absent. The differentiation here isn't either piece alone —
it's the constraint they're built under together: the game has to earn its
place as real UX infrastructure for an actual task (sending a message)
without being allowed to compromise the reliability, accessibility, or
load performance of the portfolio around it.
