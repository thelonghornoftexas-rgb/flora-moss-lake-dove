# Project memory

## Product intent & audience

- App is a private back-office ("Shiproom"): an AI company board (CEO, CTO, CFO, Security, Legal) that reviews the user's other Bolt projects by repo link or file drop.
- Explicitly internal-only — end users of the target projects must never see this app or its output.
- Goal: operate/analyze the connected Bolt project autonomously "while the user sleeps or works," not just on-demand.

## Brand personality & voice

- Private executive-boardroom feel; officer opinions read like formal docket/hearing records.

## Visual design & UX direction

- Five officer seats each deliver a report/verdict; a docket represents the connected project snapshot.
- Board header hosts controls (autopilot toggle) without disturbing existing layout.
- Tabs: board view plus a History tab listing last 50 hearings; a past hearing can be reopened (restores docket and opinions) or deleted; autopilot runs are labeled distinctly from manual ones.

## Decisions, constraints & rationale

- Stack: Vite + React; server functions follow a project convention — client-callable server functions live in plain-named files (e.g. `api.ts`), not `.server` files; client files may not import from `.server` files.
- Hearing persistence added via a database table with save/load/list/delete surface; hearings store a docket snapshot so history stays meaningful after the project changes.
- Autopilot: re-convenes board every 6 hours, plus a catch-up on page open if the last automatic hearing is older than 6 hours. Runs only while a page is open somewhere.
- No always-on cron possible: deploys are serverless with no background process. Accepted limitation; external scheduled trigger (pinging the app) is the proposed future path.
- Fixed bugs: stale report collection after hearing, unused helper/ref, missing `OfficerReport` type import, autopilot saves needing to record whether run was manual or automatic.
- Typecheck and build pass.

## Open questions & assumptions

- Should a truly background-running autopilot be added via an external scheduled trigger hitting the app?
- No `.bolt/prompt` exists yet; no explicit global instructions stored there.