import { deskFor } from "./desk";
import { redactSecrets } from "./redact";
import type { Collects, Docket, Finding, OfficerReport, RoleId, Severity, Verdict } from "./types";

export function clip(value: unknown, max: number): string {
  return String(value ?? "").slice(0, max);
}

export function flagBag(value: unknown): Collects {
  const src = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const on = (key: keyof Collects) => src[key] === true;
  return {
    account: on("account"),
    email: on("email"),
    payments: on("payments"),
    location: on("location"),
    health: on("health"),
    children: on("children"),
    userContent: on("userContent"),
    ads: on("ads"),
    ai: on("ai"),
  };
}

export function parseDocket(value: unknown): Docket {
  if (!value || typeof value !== "object") throw new Error("Missing docket");
  const src = value as Record<string, unknown>;
  return {
    appName: clip(src.appName, 120),
    oneLiner: clip(src.oneLiner, 500),
    audience: clip(src.audience, 500),
    monetization: clip(src.monetization, 800),
    states: clip(src.states, 240),
    collects: flagBag(src.collects),
    code: clip(src.code, 100000),
    schemaSql: clip(src.schemaSql, 20000),
    policies: clip(src.policies, 20000),
    probeNotes: clip(src.probeNotes, 8000),
    githubUrl: clip(src.githubUrl, 300),
  };
}

export const SEAT_BRIEF: Record<RoleId, string> = {
  ceo: "You are only the chief executive. Judge whether a stranger understands the product, who it is for, and why it deserves to be published. Ignore statutes and exploit details except where they destroy trust in the product.",
  cto: "You are only the chief technology officer. Judge the Bolt codebase: structure, auth boundaries, schema drift, error handling, and whether it survives past the happy path. Bolt apps are usually Vite + React with Supabase or Bolt Database.",
  cfo: "You are only the chief financial officer. Judge runtime cost and the pricing story. Bolt’s subscription is the builder’s cost. Supabase, hosting, Stripe, and model APIs are the app’s cost. Do not invent dollar amounts. If monetization is blank, you cannot return ship.",
  security:
    "You are only the security checker. Hunt leaked secrets, a service role in client code, missing row level security, tables the exposure notes say an anonymous caller can read, XSS, and auth bypass. Trust exposure notes over guesses. A redaction hit means a secret-shaped string was removed before you saw the text — the secret was present.",
  legal:
    "You are only the US legal advisor. You are not a law firm and this is not legal advice; say that in one short clause in the summary. Judge only the policy text on the docket plus the collection toggles. If the policy text is missing or tiny, verdict is block. List the documents they still need. Do not draft a fake finished policy they could paste and ship.",
};

function packet(role: RoleId, docket: Docket, redactionHits: string[]): string {
  const collects = Object.entries(docket.collects)
    .filter(([, on]) => on)
    .map(([key]) => key)
    .join(", ");
  const desk = deskFor(role, docket)
    .map((entry) => `- [${entry.severity}] ${entry.title}: ${entry.detail}`)
    .join("\n");
  const focus =
    role === "ceo"
      ? `Pitch:\n${docket.oneLiner}\n\nAudience:\n${docket.audience}\n\nMoney note:\n${docket.monetization}\n\nCode excerpt:\n${docket.code.slice(0, 8000)}`
      : role === "cto"
        ? `Code:\n${docket.code.slice(0, 30000)}\n\nSchema:\n${docket.schemaSql.slice(0, 8000)}`
        : role === "cfo"
          ? `Money:\n${docket.monetization}\n\nDependencies and code excerpt:\n${docket.code.slice(0, 10000)}\n\nPolicies excerpt:\n${docket.policies.slice(0, 3000)}`
          : role === "security"
            ? `Code:\n${docket.code.slice(0, 26000)}\n\nSchema:\n${docket.schemaSql.slice(0, 10000)}\n\nExposure notes:\n${docket.probeNotes.slice(0, 6000)}\n\nRedaction hits: ${redactionHits.join(", ") || "none"}`
            : `Policy text:\n${docket.policies.slice(0, 16000)}\n\nCode mentions of policy pages:\n${docket.code.slice(0, 5000)}`;

  return [
    `Product: ${docket.appName || "(unnamed)"}`,
    `Where it will be published: ${docket.states || "United States"}`,
    `Collects: ${collects || "none marked"}`,
    `GitHub: ${docket.githubUrl || "(not connected)"}`,
    "",
    "Clerk desk check (you may sharpen these, but do not ignore a block without saying why the evidence is wrong):",
    desk || "- none",
    "",
    focus,
  ].join("\n");
}

export function asSeverity(value: unknown): Severity {
  return value === "block" || value === "warn" || value === "note" ? value : "note";
}

export function asVerdict(value: unknown): Verdict {
  return value === "ship" || value === "fix" || value === "block" ? value : "fix";
}

function balancedJsonObjects(text: string): unknown[] {
  const cleaned = text
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/<\|?reasoning[\s\S]*?<\/?\|?(?:reasoning|think)\|?>/g, "")
    .replace(/```(?:json)?/g, "");
  const found: unknown[] = [];
  for (let i = 0; i < cleaned.length; i++) {
    if (cleaned[i] !== "{") continue;
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let j = i; j < cleaned.length; j++) {
      const ch = cleaned[j];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') inString = true;
      else if (ch === "{") depth++;
      else if (ch === "}") {
        depth--;
        if (depth === 0) {
          try {
            found.push(JSON.parse(cleaned.slice(i, j + 1)));
          } catch {
            /* not valid JSON on its own — skip */
          }
          i = j;
          break;
        }
      }
    }
    if (found.length >= 4) break;
  }
  return found;
}

export function parseReport(raw: string, role: RoleId): OfficerReport | null {
  const trimmed = raw.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  let parsed: unknown = null;
  if (start >= 0 && end > start) {
    try {
      parsed = JSON.parse(trimmed.slice(start, end + 1));
    } catch {
      parsed = null;
    }
  }
  // Reasoning models often wrap or precede the JSON with prose. Fall back to
  // scanning balanced braces and taking the first object that looks like a report.
  if (!parsed || typeof parsed !== "object" || !("verdict" in (parsed as object))) {
    parsed = balancedJsonObjects(trimmed).find((entry) => entry && typeof entry === "object" && "verdict" in (entry as object)) ?? null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const src = parsed as Record<string, unknown>;
  const findingsIn = Array.isArray(src.findings) ? src.findings : [];
  const findings: Finding[] = [];
  for (const entry of findingsIn.slice(0, 5)) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as Record<string, unknown>;
    const title = clip(row.title, 140).trim();
    if (!title) continue;
    findings.push({
      severity: asSeverity(row.severity),
      title,
      detail: clip(row.detail, 500).trim(),
      fix: clip(row.fix, 400).trim(),
    });
  }
  let verdict = asVerdict(src.verdict);
  if (findings.some((finding) => finding.severity === "block") && verdict === "ship") verdict = "block";
  const scoreNum = Number(src.score);
  const score = Number.isFinite(scoreNum) ? Math.max(0, Math.min(100, Math.round(scoreNum))) : verdict === "ship" ? 80 : verdict === "block" ? 25 : 55;
  return {
    role,
    verdict,
    score,
    headline: clip(src.headline, 220).trim() || "No headline returned.",
    summary: clip(src.summary, 900).trim() || "No summary returned.",
    findings,
  };
}

export type OfficerOutcome = { ok: true; report: OfficerReport } | { ok: false; error: string };

export type ModelConfig = { apiKey: string; baseUrl: string; model: string };

/**
 * Resolve which AI provider to use from whatever key the platform injected.
 * xAI (Grok) and NVIDIA both expose OpenAI-compatible chat endpoints, so the
 * same packet and report parsing work against either.
 */
export function resolveModel(): ModelConfig | null {
  const xai = process.env.XAI_API_KEY;
  if (xai) return { apiKey: xai, baseUrl: "https://api.x.ai/v1", model: "grok-4.5" };
  const nvidia = process.env.NVIDIA_API_KEY;
  if (nvidia)
    return {
      apiKey: nvidia,
      baseUrl: "https://integrate.api.nvidia.com/v1",
      model: process.env.NVIDIA_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b",
    };
  return null;
}

export async function reviewOfficerCore(role: RoleId, rawDocket: Docket, config: ModelConfig): Promise<OfficerOutcome> {
  const redactedCode = redactSecrets(rawDocket.code);
  const redactedSql = redactSecrets(rawDocket.schemaSql);
  const redactedPolicies = redactSecrets(rawDocket.policies);
  const hits = [...new Set([...redactedCode.hits, ...redactedSql.hits, ...redactedPolicies.hits])];
  const docket: Docket = {
    ...rawDocket,
    code: redactedCode.text,
    schemaSql: redactedSql.text,
    policies: redactedPolicies.text,
  };

  const body = {
    model: "grok-4.5",
    temperature: 0.2,
    max_tokens: 2400,
    messages: [
      {
        role: "system",
        content: `${SEAT_BRIEF[role]} Speak in plain sentences. Ground every claim in the docket: cite the exact file name or docket field a claim comes from. If the docket does not contain the evidence for a claim, either omit the claim or mark it clearly as "not verifiable from the docket". Never invent file names, statutes’ dollar thresholds, or prices. When weighing the verdict, start from the desk check findings and state in the summary what would have to change to move the verdict up one level. Return one JSON object and nothing else, with keys verdict (ship|fix|block), score (0-100), headline, summary, findings (max 5 of {severity: block|warn|note, title, detail, fix}).`,
      },
      { role: "user", content: packet(role, docket, hits) },
    ],
    // Nemotron-family models: keep the answer in `content` instead of a
    // separate reasoning stream, so the clerk can read the verdict.
    ...(config.baseUrl.includes("nvidia") ? { chat_template_kwargs: { enable_thinking: false } } : {}),
  };

  let res: Response;
  try {
    res = await modelFetch(body, config);
  } catch {
    return {
      ok: false,
      error:
        "The seat could not reach the model after repeated tries. If you are viewing the preview, the officers can only write opinions once the app is deployed. The desk check above still stands.",
    };
  }
  if (!res.ok) {
    // Pull whatever reason text the provider sent so the seat can report it.
    let detail = "";
    try {
      const errBody = (await res.json()) as { code?: string; error?: string | { message?: string }; detail?: string; message?: string; errors?: { message?: string }[] };
      const asText = (value: unknown): string => {
        if (typeof value === "string") return value;
        if (value && typeof value === "object" && typeof (value as { message?: unknown }).message === "string") {
          return (value as { message: string }).message;
        }
        return "";
      };
      const code = asText(errBody.code);
      detail = [asText(errBody.error), asText(errBody.detail), asText(errBody.message), asText(errBody.errors?.[0])]
        .filter(Boolean)
        .join(" ");
      if (code.includes("spending-limit") || /credit|quota|insufficient/i.test(detail)) {
        return {
          ok: false,
          error: "This seat cannot write an opinion because the model quota is used up. The desk check above still stands.",
        };
      }
      if (/410|deprecat/i.test(detail)) {
        return {
          ok: false,
          error:
            "The AI provider retired the part of its service this seat called. The key works, but this endpoint no longer does — the app needs a provider update. The desk check above still stands.",
        };
      }
    } catch {
      /* no readable body — fall through to the status message */
    }
    const cleaned = detail.replace(/\s+/g, " ").trim().slice(0, 200);
    return {
      ok: false,
      error: `The officer could not be reached (${res.status}).${cleaned ? ` The provider said: ${cleaned}` : ""} The desk check still stands.`,
    };
  }
  const json = (await res.json()) as {
    choices?: { message?: { content?: string; reasoning_content?: string } }[];
  };
  const message = json.choices?.[0]?.message;
  const text = message?.content ?? "";
  const report = parseReport(text, role) ?? parseReport(message?.reasoning_content ?? "", role);
  if (!report) {
    const seen = text.trim()
      ? `The answer started with: ${text.replace(/\s+/g, " ").trim().slice(0, 120)}`
      : "The answer arrived empty — the model likely spent its whole budget thinking.";
    return { ok: false, error: `The seat answered, but the clerk could not read the opinion. ${seen} Convene again.` };
  }
  return { ok: true, report };
}

async function modelFetch(body: unknown, config: ModelConfig): Promise<Response> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await fetch(`${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
          Accept: "application/json",
        },
        body: JSON.stringify({ ...(body as Record<string, unknown>), model: config.model }),
        signal: AbortSignal.timeout(40000),
      });
    } catch (err) {
      lastError = err;
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 900));
    }
  }
  throw lastError;
}
