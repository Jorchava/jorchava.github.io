# Deployment Notes

> How this project deploys, and how it behaves when a backend dependency
> isn't available. A service interface with graceful, honest degradation
> rather than a broken UI or a raw error.

---

## Deploy Targets

| Environment | What it needs | Status |
|-------------|---------------|--------|
| Local dev | Nothing extra — `pnpm dev` | — |
| Netlify (confirmed, Phase II forward) | `nitro.preset: 'netlify'` in `nuxt.config.ts` so `/server` builds as Netlify Functions | Not yet migrated — currently still on GitHub Pages |
| GitHub Pages (current, being phased out for hosting) | Fully static via `nuxt generate` | Source control stays on GitHub either way — only the *hosting* target moves |

The Netlify move isn't just a nicer host — it's what makes `/server`
possible at all. GitHub Pages is static-only and cannot run the Nitro
handlers the message-submission feature depends on. Until the migration
happens, message submission needs the graceful degradation pattern below,
not a broken "Send Letter" button.

---

## The Graceful Degradation Pattern

Message submission (`ContactSection.vue`'s standard form, or Contact
World's letter modal / mailbox deposit — see `docs/architecture-additions-phase2.md`
§4) should:

1. Be built behind `MessageSubmissionService` (§7 of the same doc), so a
   local/demo implementation and the real backend are interchangeable
   without touching calling code.
2. Detect at runtime whether a backend is actually reachable (an
   environment variable pointing at it, effectively "are we on Netlify
   with `/server` live yet").
3. If not, skip the network call and show an honest "this needs a backend"
   notice — never a raw network error, never a silently broken button.
4. Once deployed for real, fire **email and CallMeBot independently** —
   see below. Everything else in the app keeps working regardless of
   either channel's state.

### Dual-channel dispatch specifics

- **Email is the channel that must not fail silently.** If it fails,
  surface `error` state to the visitor (per the Message Submission state
  table) and let them retry.
- **CallMeBot is best-effort.** If the HTTP call to callmebot.com fails —
  service down, rate-limited, whatever — log it server-side and move on.
  The visitor already succeeded (their email went through); a WhatsApp
  ping failing quietly is not their problem to see.
- Fire both from `Promise.allSettled`, not sequentially with an early
  return — one channel's failure should never block or delay the other.

---

## Environment Variables

| Variable | Purpose | Set where |
|----------|---------|-----------|
| `EMAIL_API_KEY` (working name — depends on which free provider gets picked in Session 1) | Sends the primary notification email | Netlify dashboard, never committed |
| `CALLMEBOT_PHONE` | Your registered WhatsApp number for CallMeBot | Netlify dashboard, never committed |
| `CALLMEBOT_APIKEY` | Issued by CallMeBot's one-time WhatsApp registration | Netlify dashboard, never committed |

Add matching entries to `.env.example` (committed, no real values) once
these are actually introduced.

---

## Deploy Checklist

```
[ ] Production build runs clean locally (pnpm build && pnpm generate && pnpm preview)
[ ] Netlify build settings match nitro.preset: 'netlify'
[ ] Environment variables set in Netlify dashboard, not committed
[ ] Message submission shows the graceful offline notice when no backend
    is configured — verify this, don't assume it
[ ] Submit once for real: confirm email arrives AND WhatsApp arrives
[ ] Kill CallMeBot on purpose (bad API key) and confirm email still
    arrives and the visitor still sees success — this is the test that
    actually proves the degradation pattern works, not just that the
    happy path works
[ ] No console errors on a fresh load of the deployed URL
[ ] README updated with the live URL and any new Getting Started steps
```
