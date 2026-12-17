# Project memory

## Product intent & audience

- App is a private back-office ("Shiproom"): an AI company board (CEO, CTO, CFO, Security, Legal) that reviews the user's other Bolt projects by repo link or file drop.
- Explicitly internal-only — end users of the target projects must never see this app or its output.
- Goal: operate/analyze the connected Bolt project autonomously "while the user sleeps or works," not just on-demand.
- Connection model to target projects is one-directional and read-only: target apps sync to GitHub via Bolt; Shiproom pulls the repo URL. Nothing is ever added to the target app.

## Brand personality & voice

- Private executive-boardroom feel; officer opinions read like formal docket/hearing records.

## Visual design & UX direction

- Five officer seats each deliver a report/verdict; a docket represents the connected project snapshot.
- Board header hosts controls (autopilot toggle) without disturbing existing layout.
- Tabs: board view plus a History tab listing last 50 hearings; a past hearing can be reopened (restores docket and opinions) or deleted; autopilot runs are labeled distinctly from manual ones.
- Graceful degradation pattern: when the AI backend is unavailable, officers show an "unavailable in this environment" message while the deterministic desk check still renders.

## Decisions, constraints & rationale

- Stack: Vite + React; server functions follow a project convention — client-callable server functions live in plain-named files (e.g. `api.ts`), not `.server` files; client files may not import from `.server` files.
- Hearing persistence via a database table with save/load/list/delete surface; hearings store a docket snapshot so history stays meaningful after the project changes.
- True background autopilot: shared review core used by both UI and `autopilotTick` in `runs.ts`, intended to be invoked by an external scheduler (e.g. cron-job.org or GitHub Actions) POSTing every 6 hours; endpoint protected by an `AUTOPILOT_KEY` secret (never store its value). In-page fallback autopilot: re-convene every 6 hours + catch-up on page open.
- **Bolt publish limitation (confirmed):** Bolt hosting is static-only; this server-rendered app cannot publish there. Resolution: user deployed to Vercel (the recommended option) — the deploy succeeded.
- **Vercel deployment status:** app runs, but officers report unavailable because `XAI_API_KEY` was not configured on Vercel. Guided user to add env vars in Vercel Settings → Environment Variables, then Redeploy (env vars only apply on fresh deploys). Missing env vars surface as that "unavailable" message, not a crash.
- Required Vercel env vars: `XAI_API_KEY` (AI access, needed for officers), `DATABASE_URL` (persistent hearing history on Vercel; suggested Supabase or Neon Postgres), `AUTOPILOT_KEY` (optional, for external cron later). Never store any of these values in memory.
- Constraint confirmed by user: Bolt allows only one repo connection per project. Embedding this app's code into the target project was declined (would expose the internal board). Steered to: (1) temporarily making the target repo public, or (2) Drop-a-folder to read files locally.
- Fixed bugs: stale report collection after hearing, unused helper/ref, missing `OfficerReport` type import, autopilot saves not recording manual vs automatic; recovered a corrupted `api.ts` write and re-added a dropped `probeSupabase` function.
- Typecheck and build pass; deploy pipeline (Vercel) works.

## Open questions & assumptions

- Has the user added `XAI_API_KEY` on Vercel and redeployed? If the "unavailable" message persists after that, next step is inspecting the Vercel deployment output.
- Has `DATABASE_URL` been set on Vercel? Until then, hearing history on the Vercel deploy is not persistent.
- Is `AUTOPILOT_KEY` set and an external cron configured? Until then, only in-page autopilot runs.
- Which route for connecting the new target project: temporary public repo, folder drop, or a fine-grained GitHub token ("Contents: Read", used once, not stored — verify handling is implemented)?
- Optional Security review path: user may paste target project's Supabase URL + anon public key on the Database tab; assume anon key is safe to expose by design.
- No `.bolt/prompt` exists yet; no explicit global instructions stored there.