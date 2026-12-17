# Project memory

## Product intent & audience

- App is a private back-office ("Shiproom"): an AI company board (CEO, CTO, CFO, Security, Legal) that reviews the user's other Bolt projects by repo link or file drop.
- Explicitly internal-only — end users of the target projects must never see this app or its output.
- Goal: operate/analyze the connected Bolt project autonomously "while the user sleeps or works," not just on-demand.
- Connection model to target projects is one-directional and read-only: target apps sync to GitHub via Bolt; Shiproom pulls the repo URL. Nothing is ever added to the target app.
- Each officer seat = two layers: a deterministic "desk check" (fixed, no model call) plus an AI-written opinion. Desk checks are not a pen test; legal seat is explicitly not legal advice.

## Brand personality & voice

- Private executive-boardroom feel; officer opinions read like formal docket/hearing records.

## Visual design & UX direction

- Five officer seats each show a desk-check score (0–100 scale observed) with notes, blocks, and fixes, plus AI opinion underneath; a docket represents the connected project snapshot.
- Board header hosts controls (autopilot toggle) without disturbing existing layout.
- Tabs: board view plus a History tab listing last 50 hearings; a past hearing can be reopened (restores docket and opinions) or deleted; autopilot runs labeled distinctly from manual ones.
- Graceful degradation: when the AI backend is unavailable, seats show an "unavailable in this environment" message while the deterministic desk check still renders. Error messaging has been progressively improved: messages now name exactly which env vars were checked, and provider refusals (e.g. HTTP 410) now surface the provider's own reason text so the user can distinguish retired endpoints, missing keys, and quota problems.

## Decisions, constraints & rationale

- Stack: Vite + React; server functions follow a project convention — client-callable server functions live in plain-named files (e.g. `api.ts`), not `.server` files; client files may not import from `.server` files.
- Hearing persistence via a database table with save/load/list/delete surface; hearings store a docket snapshot so history stays meaningful after the project changes.
- Built-in database works with no setup (Bolt preview). Hosted-database creation is not permitted; external Postgres via `DATABASE_URL` optional, only for persistent history on Vercel.
- **Dual LLM provider (code in place):** `XAI_API_KEY` → xAI (Grok); else `NVIDIA_API_KEY` → NVIDIA OpenAI-compatible API, free-tier Llama 3.3 70B; optional `NVIDIA_MODEL` override. Keys live in Bolt Secrets (preview) and Vercel Settings → Environment Variables + Redeploy. Never store key values in memory.
- **xAI deprecation issue (diagnosed):** a 410 from xAI means the key is valid and the call reached the provider, but the called endpoint/model has been retired (xAI deprecated its older calling style and retired several Grok models). App now reads and displays the provider's refusal reason. Recommended fix path: switch to NVIDIA key; alternative is a code update to xAI's new calling style, pending the exact "provider said" text from a live hearing.
- Desk checks operate directly on project files/db: security seat can detect service-role mentions, missing RLS, and publicly readable tables via anon-key probe (`probeSupabase`); legal seat checks policy documents (privacy, terms, refunds, CAN-SPAM, age, CCPA/CPRA, copyright, AI disclosure). Secret handling: GitHub tokens and Supabase keys used once per action, never written into the docket.
- True background autopilot: shared review core used by UI and `autopilotTick` in `runs.ts`, meant for external scheduler (e.g. cron-job.org / GitHub Actions) POSTing every 6 hours; protected by optional `AUTOPILOT_KEY`. In-page fallback: re-convene every 6 hours + catch-up on open.
- Bolt publish limitation (confirmed): Bolt hosting is static-only; app deployed to Vercel instead.
- Bolt allows only one repo connection per project; embedding Shiproom into the target project was declined (would expose the internal board). Options: temporarily public target repo, or Drop-a-folder local file reading.
- Fixed bugs: stale report collection after hearing, unused helper/ref, missing `OfficerReport` import, autopilot save labels; recovered a corrupted `api.ts` and re-added `probeSupabase`. Typecheck, build, and Vercel deploy pipeline pass.

## Open questions & assumptions

- **xAI path is deprecated (410 confirmed live).** Did the user switch to an `NVIDIA_API_KEY` on Vercel + Redeploy, or stay on xAI? If xAI, capture the new "provider said" text from the next hearing to guide the calling-style fix. NVIDIA path remains otherwise untested live (preview has no internet).
- Has `DATABASE_URL` been set on Vercel? Until then, hearing history there is not persistent.
- Is `AUTOPILOT_KEY` set and an external cron configured? Until then, only in-page autopilot runs.
- Which route for connecting a target project: temporary public repo, folder drop, or fine-grained GitHub token ("Contents: Read", used once, not stored — verify handling)?
- Security desk already surfaced real findings in the user's target app (service-role mention, missing RLS, readable table) — user may act on these; rotation of any pasted service-role key advised.
- Optional Security review path: user may paste target project's Supabase URL + anon public key on the Database tab; assume anon key is safe to expose by design.
- No `.bolt/prompt` exists yet; no explicit global instructions stored there.