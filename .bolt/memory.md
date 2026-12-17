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
- Built-in database: the app ships with a working local database requiring no setup (works in Bolt preview). Hosted-database creation is not permitted for this project; external Postgres via `DATABASE_URL` remains optional, only for persistent history on Vercel. User was told no database needs creating.
- **LLM provider is now dual-key (code changed):** if `XAI_API_KEY` is present, officers use xAI (Grok) as before; otherwise, if `NVIDIA_API_KEY` is present, they use NVIDIA's API (OpenAI-compatible) with a free-tier-friendly open model (Llama 3.3 70B). Optional `NVIDIA_MODEL` env var overrides the model choice. Users were told keys can come from either provider; NVIDIA key from build.nvidia.com (free).
- Key placement guidance: provider keys in Bolt Secrets (preview) and Vercel Settings → Environment Variables + Redeploy (env vars apply only on fresh deploys). Never store any key/connection-string values in memory.
- True background autopilot: shared review core used by both UI and `autopilotTick` in `runs.ts`, intended to be invoked by an external scheduler (e.g. cron-job.org or GitHub Actions) POSTing every 6 hours; endpoint protected by `AUTOPILOT_KEY` (optional, user would self-generate the value; deferred). In-page fallback autopilot: re-convene every 6 hours + catch-up on page open.
- **Bolt publish limitation (confirmed):** Bolt hosting is static-only; this server-rendered app cannot publish there. User deployed to Vercel successfully.
- Constraint confirmed by user: Bolt allows only one repo connection per project. Embedding this app's code into the target project was declined (would expose the internal board). Options offered: temporarily public target repo, or Drop-a-folder for local file reading.
- Fixed bugs: stale report collection after hearing, unused helper/ref, missing `OfficerReport` type import, autopilot saves not recording manual vs automatic; recovered a corrupted `api.ts` write and re-added a dropped `probeSupabase` function.
- Typecheck and build pass after the NVIDIA-key change; Vercel deploy pipeline works.

## Open questions & assumptions

- **Unverified live NVIDIA calls:** the preview has no internet, so the NVIDIA path is untested; if officers error on the deployed app after key setup, debug the request/response handling.
- Which provider key will the user actually use — xAI or NVIDIA? Has it been added to Vercel env vars (with Redeploy) and/or Bolt Secrets?
- Has `DATABASE_URL` been set on Vercel? Until then, hearing history on the Vercel deploy is not persistent (built-in DB works elsewhere).
- Is `AUTOPILOT_KEY` set and an external cron configured? Until then, only in-page autopilot runs.
- Which route for connecting a target project: temporary public repo, folder drop, or a fine-grained GitHub token ("Contents: Read", used once, not stored — verify handling is implemented)?
- Optional Security review path: user may paste target project's Supabase URL + anon public key on the Database tab; assume anon key is safe to expose by design.
- No `.bolt/prompt` exists yet; no explicit global instructions stored there.