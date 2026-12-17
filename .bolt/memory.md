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

## Decisions, constraints & rationale

- Stack: Vite + React; server functions follow a project convention — client-callable server functions live in plain-named files (e.g. `api.ts`), not `.server` files; client files may not import from `.server` files.
- Hearing persistence via a database table with save/load/list/delete surface; hearings store a docket snapshot so history stays meaningful after the project changes.
- Autopilot: in-page re-convene every 6 hours plus catch-up on page open if the last automatic hearing is older than 6 hours; runs only while a page is open.
- True background autopilot: shared review core used by both UI and `autopilotTick` in `runs.ts`, intended to be invoked by an external scheduler (e.g. cron-job.org or GitHub Actions) POSTing every 6 hours; endpoint protected by an `AUTOPILOT_KEY` secret set in deploy settings (never store the value).
- No always-on cron natively: deploys are serverless; external scheduled trigger is the chosen path.
- **Bolt hosting limitation (confirmed via repeated publish failure "Could not find a build output directory"):** Bolt publish hosts static output only (Next.js excepted); this server-rendered app produces no static output folder, so it cannot be published to Bolt hosting as-is — a platform limitation, not a build bug. Options presented to user: (1) contact Bolt support, (2) keep using preview (note: preview DB is ephemeral; history may be wiped on restart), (3) deploy to Vercel (recommended — project already produces a Vercel-ready package and it unlocks background autopilot). Awaiting user's choice.
- Constraint confirmed by user: Bolt allows only one repo connection per project, so the user cannot connect another repo. Embedding/pasting this app's code into the target project was requested and declined — it would expose the internal board to end users. Steered instead to: (1) making the target repo public temporarily to pull via repo link, or (2) using the Drop-a-folder option to read files locally in the browser.
- Fixed bugs: stale report collection after hearing, unused helper/ref, missing `OfficerReport` type import, autopilot saves not recording manual vs automatic; recovered a corrupted `api.ts` write and re-added a dropped `probeSupabase` function.
- Typecheck and build pass (build itself verified working; only the publish step fails).

## Open questions & assumptions

- Which deployment path will the user pick after the publish failure: Bolt support, preview-only use, or Vercel? Vercel was recommended.
- Has the user set the `AUTOPILOT_KEY` secret and configured an external cron? Until then, only in-page autopilot runs.
- Which route for connecting the new target project: temporary public repo, folder drop, or a fine-grained GitHub token ("Contents: Read" on that repo only, used once and not stored — verify handling is implemented)?
- Optional Security review path: user may paste target project's Supabase URL + anon public key on the Database tab; assume anon key is safe to expose by design.
- No `.bolt/prompt` exists yet; no explicit global instructions stored there.