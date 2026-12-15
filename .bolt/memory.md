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
- True background autopilot added: review logic extracted into a shared core used by both UI and a server function (`autopilotTick` in `runs.ts`) that convenes the board over the latest saved docket. Intended to be invoked by an external scheduler (e.g. cron-job.org or GitHub Actions schedule) POSTing every 6 hours.
- Background endpoint protected by an `AUTOPILOT_KEY` secret the user must set in deploy settings and pass in the request payload. Never store the key value in memory.
- No always-on cron natively: deploys are serverless; external scheduled trigger is now the chosen path (implemented as above).
- Fixed bugs: stale report collection after hearing, unused helper/ref, missing `OfficerReport` type import, autopilot saves not recording manual vs automatic; also recovered a corrupted `api.ts` write and re-added a dropped `probeSupabase` function during refactor.
- Typecheck and build pass.

## Open questions & assumptions

- Has the user set the `AUTOPILOT_KEY` secret and configured an external cron to hit the background endpoint? Until then, only in-page autopilot runs.
- Target project may be private: plan is fine-grained GitHub token with "Contents: Read" on that repo only, used once and not stored (verify this handling is implemented).
- Optional Security review path: user may paste target project's Supabase URL + anon public key on the Database tab; assume anon key is safe to expose by design.
- No `.bolt/prompt` exists yet; no explicit global instructions stored there.