# Project memory

## Product intent & audience

- App is a private back-office ("Shiproom"): an AI company board (CEO, CTO, CFO, Security, Legal) that reviews the user's other Bolt projects by repo link or file drop.
- Explicitly internal-only — end users of the target projects must never see this app or its output.
- Goal: operate/analyze the connected Bolt project autonomously "while the user sleeps or works," not just on-demand.
- Connection model is one-directional and read-only: target apps sync to GitHub via Bolt; Shiproom pulls the repo URL. Nothing is ever added to the target app.
- Each officer seat = two layers: a deterministic "desk check" (fixed, no model call) plus an AI-written opinion. Desk checks are not a pen test; legal seat is explicitly not legal advice.

## Brand personality & voice

- Private executive-boardroom feel; officer opinions read like formal docket/hearing records.

## Visual design & UX direction

- Five officer seats each show a desk-check score (0–100 scale observed) with notes, blocks, and fixes, plus AI opinion underneath; a docket represents the connected project snapshot.
- Board header hosts controls (autopilot toggle) without disturbing existing layout.
- Tabs: board view plus a History tab listing last 50 hearings; a past hearing can be reopened (restores docket and opinions) or deleted; autopilot runs labeled distinctly from manual ones.
- Graceful degradation: when the AI backend is unavailable, seats show an "unavailable in this environment" message while the deterministic desk check still renders. Error messages name exactly which env vars were checked; provider refusals surface the provider's own reason text.

## Decisions, constraints & rationale

- Stack: Vite + React; server functions follow a project convention — client-callable server functions live in plain-named files (e.g. `api.ts`), not `.server` files; client files may not import from `.server` files.
- Hearing persistence via a database table with save/load/list/delete surface; hearings store a docket snapshot so history stays meaningful after the project changes.
- Built-in database works with no setup (Bolt preview). Hosted-database creation is not permitted; external Postgres via `DATABASE_URL` optional, only for persistent history on Vercel.
- **Dual LLM provider (code in place):** `XAI_API_KEY` → xAI (Grok); else `NVIDIA_API_KEY` → NVIDIA OpenAI-compatible API; optional `NVIDIA_MODEL` override. Keys live in Bolt Secrets (preview) and Vercel env vars. Never store key values in memory. xAI path deprecated (410 = retired endpoint) and effectively abandoned; user prefers Nemotron, default model `nemotron-3.5-lightning-30b` (larger option via `NVIDIA_MODEL`).
- **Nemotron parsing fix (applied, not yet verified):** the "clerk could not read the opinion" failure was the Nemotron reasoning-before-answer quirk. Fix: (1) strip thinking/reasoning blocks before parsing; (2) roughly doubled the completion length limit so JSON verdicts aren't truncated; (3) added a smarter fallback that scans the whole answer for a verdict-shaped block (handles prose/code-fence wrapping). Failure messages made more specific.
- Desk checks operate directly on project files/db: security seat can detect service-role mentions, missing RLS, and publicly readable tables via anon-key probe (`probeSupabase`); legal seat checks policy documents (privacy, terms, refunds, CAN-SPAM, age, CCPA/CPRA, copyright, AI disclosure). Secret handling: GitHub tokens and Supabase keys used once per action, never written into the docket.
- True background autopilot: shared review core used by UI and `autopilotTick` in `runs.ts`, meant for external scheduler (e.g. cron-job.org / GitHub Actions) POSTing every 6 hours; protected by optional `AUTOPILOT_KEY`. In-page fallback: re-convene every 6 hours + catch-up on open.
- Bolt publish limitation (confirmed): Bolt hosting is static-only; app deployed to Vercel instead.
- Bolt allows only one repo connection per project; embedding Shiproom into the target project was declined (would expose the internal board). Options: temporarily public target repo, or Drop-a-folder local file reading.
- Fixed bugs: stale report collection after hearing, unused helper/ref, missing `OfficerReport` import, autopilot save labels; recovered a corrupted `api.ts` and re-added `probeSupabase`. Typecheck, build, and Vercel deploy pipeline pass.

## Open questions & assumptions

- **Nemotron parsing fix not yet verified live:** user must Redeploy on Vercel, then convene the board. All five seats should show real opinions; if one still fails, its now-more-specific error should be captured here for the next fix iteration.
- Has `DATABASE_URL` been set on Vercel? Until then, hearing history there is not persistent.
- Is `AUTOPILOT_KEY` set and an external cron configured? Until then, only in-page autopilot runs.
- Which route for connecting a target project: temporary public repo, folder drop, or fine-grained GitHub token ("Contents: Read", used once, not stored — verify handling)?
- Security desk already surfaced real findings in the target app (service-role mention, missing RLS, readable table) — user may act on these; rotation of any pasted service-role key advised.
- Optional Security review path: user may paste target project's Supabase URL + anon public key on the Database tab; assume anon key is safe to expose by design.
- No `.bolt/prompt` exists yet; no explicit global instructions stored there.