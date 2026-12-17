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
- Built-in database: the app ships with a working local database requiring no setup (works in Bolt preview). External Postgres via `DATABASE_URL` is only needed for persistent history on Vercel.
- Officers run on xAI's Grok model via a single `XAI_API_KEY`. Confirmed: this key is not auto-injected in this project's Bolt preview — officers fail there too, not just on Vercel. User needs their own key from console.x.ai (requires account, payment card, credit).
- Key placement guidance given: `XAI_API_KEY` in Bolt Secrets (for preview) and in Vercel Settings → Environment Variables + Redeploy (env vars apply only on fresh deploys). Never store any key/connection-string values in memory.
- True background autopilot: shared review core used by both UI and `autopilotTick` in `runs.ts`, intended to be invoked by an external scheduler (e.g. cron-job.org or GitHub Actions) POSTing every 6 hours; endpoint protected by `AUTOPILOT_KEY` (optional, user would self-generate the value; deferred for now). In-page fallback autopilot: re-convene every 6 hours + catch-up on page open.
- **Bolt publish limitation (confirmed):** Bolt hosting is static-only; this server-rendered app cannot publish there. User deployed to Vercel successfully.
- **Vercel status:** app runs, but officers report unavailable pending `XAI_API_KEY`; missing env vars surface as the "unavailable" message, not a crash.
- Constraint confirmed by user: Bolt allows only one repo connection per project. Embedding this app's code into the target project was declined (would expose the internal board). Options offered: temporarily public target repo, or Drop-a-folder for local file reading.
- Fixed bugs: stale report collection after hearing, unused helper/ref, missing `OfficerReport` type import, autopilot saves not recording manual vs automatic; recovered a corrupted `api.ts` write and re-added a dropped `probeSupabase` function.
- Typecheck and build pass; Vercel deploy pipeline works.

## Open questions & assumptions

- Has the user obtained an xAI key from console.x.ai and added it to Bolt Secrets and/or Vercel? If "unavailable" persists after that, inspect the Vercel deployment output.
- Has `DATABASE_URL` been set on Vercel? Until then, hearing history on the Vercel deploy is not persistent.
- Is `AUTOPILOT_KEY` set and an external cron configured? Until then, only in-page autopilot runs.
- Which route for connecting a target project: temporary public repo, folder drop, or a fine-grained GitHub token ("Contents: Read", used once, not stored — verify handling is implemented)?
- Optional Security review path: user may paste target project's Supabase URL + anon public key on the Database tab; assume anon key is safe to expose by design.
- No `.bolt/prompt` exists yet; no explicit global instructions stored there.