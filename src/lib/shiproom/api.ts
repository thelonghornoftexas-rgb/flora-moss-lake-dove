import { createServerFn } from "@tanstack/react-start";
import { redactSecrets } from "@/lib/shiproom/redact";
import { deskFor } from "@/lib/shiproom/desk";
import {
  ROLE_IDS,
  type Collects,
  type Docket,
  type Finding,
  type OfficerReport,
  type RoleId,
  type Severity,
  type Verdict,
} from "@/lib/shiproom/types";

const stamps: number[] = [];

function spendSlot(limit: number): boolean {
  const now = Date.now();
  while (stamps.length && now - stamps[0]! > 10 * 60 * 1000) stamps.shift();
  if (stamps.length >= limit) return false;
  stamps.push(now);
  return true;
}

function clip(value: unknown, max: number): string {
  return String(value ?? "").slice(0, max);
}

function flagBag(value: unknown): Collects {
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
    code: clip(src.code, 28000),
    schemaSql: clip(src.schemaSql, 14000),
    policies: clip(src.policies, 14000),
    probeNotes: clip(src.probeNotes, 8000),
    githubUrl: clip(src.githubUrl, 300),
  };
}

function isRole(value: string): value is RoleId {
  return (ROLE_IDS as readonly string[]).includes(value);
}

type GithubFile = { path: string; text: string };

function parseGithubUrl(raw: string): { owner: string; repo: string } | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.hostname !== "github.com") return null;
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 2) return null;
  const owner = parts[0] ?? "";
  const repo = (parts[1] ?? "").replace(/\.git$/, "");
  if (!/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(repo)) return null;
  return { owner, repo };
}

function fileScore(path: string): number {
  const p = path.toLowerCase();
  if (
    p.includes("node_modules/") ||
    p.includes("/dist/") ||
    p.startsWith("dist/") ||
    p.includes(".lock") ||
    p.endsWith(".png") ||
    p.endsWith(".jpg") ||
    p.endsWith(".webp") ||
    p.endsWith(".gif") ||
    p.endsWith(".svg") ||
    p.endsWith(".map")
  ) {
    return -1;
  }
  let score = 0;
  if (p.endsWith("package.json")) score += 100;
  if (p.includes("readme")) score += 90;
  if (p.includes("privacy") || p.includes("terms") || p.includes("legal")) score += 88;
  if (p.endsWith(".sql") || p.includes("migration") || p.includes("schema")) score += 84;
  if (p.includes("supabase")) score += 40;
  if (p.includes("auth") || p.includes("middleware")) score += 36;
  if (p.endsWith(".env.example") || p.endsWith(".env.sample")) score += 34;
  if (p.includes("/src/") || p.startsWith("src/")) score += 18;
  if (/\.(tsx|ts|jsx|js|vue|css|md|json|html)$/.test(p)) score += 8;
  return score;
}

async function githubFetch(path: string, token: string, accept = "application/vnd.github+json"): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: accept,
    "User-Agent": "Shiproom",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`https://api.github.com${path}`, {
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
}

export const pullGithubRepo = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Invalid request");
    const src = input as Record<string, unknown>;
    const url = clip(src.url, 300).trim();
    const token = clip(src.token, 280).trim();
    if (!url) throw new Error("Paste the GitHub URL Bolt synced to");
    return { url, token };
  })
  .handler(async ({ data }): Promise<{ ok: true; code: string; files: string[] } | { ok: false; error: string }> => {
    if (!spendSlot(30)) {
      return { ok: false, error: "Too many pulls in a short window. Wait a few minutes and try again." };
    }
    const parsed = parseGithubUrl(data.url);
    if (!parsed) {
      return { ok: false, error: "Use a https://github.com/owner/repo URL from Bolt’s GitHub sync." };
    }
    let metaRes: Response;
    try {
      metaRes = await githubFetch(`/repos/${parsed.owner}/${parsed.repo}`, data.token);
    } catch {
      return { ok: false, error: "GitHub did not answer. Check the URL and try again." };
    }
    if (metaRes.status === 404) {
      return {
        ok: false,
        error: data.token
          ? "GitHub returned 404. The token cannot see this repo, or the URL is wrong."
          : "That repo is private or missing. Paste a fine-grained token with Contents: Read for this repository only, or make it public for the review.",
      };
    }
    if (!metaRes.ok) {
      let extra = "";
      try {
        const body = (await metaRes.json()) as { message?: string };
        if (typeof body.message === "string" && body.message.length < 160 && !/token|key/i.test(body.message)) {
          extra = ` ${body.message}`;
        }
      } catch {
        /* status code is enough */
      }
      return { ok: false, error: `GitHub refused the repository (${metaRes.status}).${extra}` };
    }
    const meta = (await metaRes.json()) as { default_branch?: string };
    const branch = meta.default_branch || "main";
    if (!/^[A-Za-z0-9._/-]+$/.test(branch)) {
      return { ok: false, error: "Unexpected default branch name." };
    }
    const treeRes = await githubFetch(
      `/repos/${parsed.owner}/${parsed.repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
      data.token,
    );
    if (!treeRes.ok) {
      return { ok: false, error: `Could not list files (${treeRes.status}).` };
    }
    const tree = (await treeRes.json()) as { tree?: { path?: string; type?: string }[] };
    const ranked = (tree.tree ?? [])
      .filter((entry) => entry.type === "blob" && entry.path && fileScore(entry.path) >= 0)
      .map((entry) => ({ path: entry.path as string, score: fileScore(entry.path as string) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 16);

    if (!ranked.length) {
      return { ok: false, error: "The repository has no source files Shiproom can read." };
    }

    const files: GithubFile[] = [];
    await Promise.all(
      ranked.map(async (entry) => {
        const path = entry.path
          .split("/")
          .map((part) => encodeURIComponent(part))
          .join("/");
        try {
          const res = await githubFetch(
            `/repos/${parsed.owner}/${parsed.repo}/contents/${path}?ref=${encodeURIComponent(branch)}`,
            data.token,
            "application/vnd.github.raw",
          );
          if (!res.ok) return;
          const text = await res.text();
          if (text.startsWith("{") && text.includes('"message"')) return;
          files.push({ path: entry.path, text: text.slice(0, 10000) });
        } catch {
          /* skip a single file */
        }
      }),
    );

    files.sort((a, b) => fileScore(b.path) - fileScore(a.path));
    const chunks: string[] = [];
    const kept: string[] = [];
    let budget = 72000;
    for (const file of files) {
      const block = `// FILE: ${file.path}\n${file.text}`;
      if (block.length > budget) continue;
      budget -= block.length;
      chunks.push(block);
      kept.push(file.path);
    }
    if (!kept.length) return { ok: false, error: "Files were listed but none could be downloaded." };
    return { ok: true, code: chunks.join("\n\n"), files: kept };
  });

function jwtRole(key: string): string | null {
  const parts = key.split(".");
  if (parts.length < 2 || !parts[1]) return null;
  try {
    const pad = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(pad.padEnd(pad.length + ((4 - (pad.length % 4)) % 4), "="));
    const payload = JSON.parse(json) as { role?: string };
    return typeof payload.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}

function tableNames(spec: unknown): string[] {
  if (!spec || typeof spec !== "object") return [];
  const paths = (spec as { paths?: Record<string, unknown> }).paths;
  if (!paths) return [];
  const names: string[] = [];
  for (const path of Object.keys(paths)) {
    const clean = path.replace(/^\//, "").split("/")[0] ?? "";
    if (!clean || clean.startsWith("rpc") || clean.includes("{")) continue;
    if (!/^[A-Za-z0-9_]+$/.test(clean)) continue;
    if (!names.includes(clean)) names.push(clean);
  }
  return names.slice(0, 14);
}

export const probeSupabase = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Invalid request");
    const src = input as Record<string, unknown>;
    return {
      projectUrl: clip(src.projectUrl, 200).trim(),
      anonKey: clip(src.anonKey, 2000).trim(),
    };
  })
  .handler(async ({ data }): Promise<{ ok: true; notes: string } | { ok: false; error: string }> => {
    if (!spendSlot(30)) {
      return { ok: false, error: "Too many database checks in a short window. Wait and try again." };
    }
    let url: URL;
    try {
      url = new URL(data.projectUrl);
    } catch {
      return { ok: false, error: "Paste the project URL as https://your-ref.supabase.co" };
    }
    if (url.protocol !== "https:" || !/^[a-z0-9]{8,}\.supabase\.co$/i.test(url.hostname)) {
      return {
        ok: false,
        error: "Only a Supabase project URL (https://….supabase.co) is accepted. Do not paste a database password or a postgres connection string.",
      };
    }
    if (!data.anonKey || data.anonKey.length < 20) {
      return { ok: false, error: "Paste the anon public key from Supabase → Project Settings → API." };
    }
    const role = jwtRole(data.anonKey);
    if (role === "service_role") {
      return {
        ok: false,
        error: "That is the service role secret. Shiproom will not use it. Paste the anon public key, then rotate the service role if you just copied it into a chat.",
      };
    }
    if (role && role !== "anon") {
      return { ok: false, error: `That key’s role is “${role}”, not anon. Use the public anon key only.` };
    }
    const root = `https://${url.hostname.toLowerCase()}`;
    const headers = {
      apikey: data.anonKey,
      Authorization: `Bearer ${data.anonKey}`,
      Accept: "application/openapi+json",
    };
    let specRes: Response;
    try {
      specRes = await fetch(`${root}/rest/v1/`, {
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(12000),
      });
    } catch {
      return { ok: false, error: "The Supabase project did not answer. Check the URL." };
    }
    if (specRes.status === 401 || specRes.status === 403) {
      return { ok: false, error: "Supabase rejected the key. Use the anon public key, not the service role." };
    }
    if (!specRes.ok) {
      return { ok: false, error: `Could not read the API catalog (${specRes.status}).` };
    }
    const tables = tableNames(await specRes.json());
    if (!tables.length) {
      return { ok: true, notes: "EXPOSURE\n- The anon key authenticated, but no public tables were listed." };
    }
    const lines: string[] = ["EXPOSURE"];
    for (const table of tables) {
      try {
        const res = await fetch(`${root}/rest/v1/${table}?select=*&limit=1`, {
          headers: {
            apikey: data.anonKey,
            Authorization: `Bearer ${data.anonKey}`,
            Accept: "application/json",
          },
          redirect: "error",
          signal: AbortSignal.timeout(8000),
        });
        if (res.status === 401 || res.status === 403) {
          lines.push(`- public.${table}: permission denied.`);
          continue;
        }
        if (!res.ok) {
          lines.push(`- public.${table}: HTTP ${res.status}.`);
          continue;
        }
        const body = (await res.json()) as unknown;
        if (!Array.isArray(body)) {
          lines.push(`- public.${table}: unexpected response.`);
          continue;
        }
        if (body.length === 0) {
          lines.push(`- public.${table}: anonymous read allowed but empty.`);
          continue;
        }
        const row = body[0];
        const columns =
          row && typeof row === "object" ? Object.keys(row as Record<string, unknown>).slice(0, 12).join(", ") : "";
        lines.push(
          `- public.${table}: anonymous read returned a row. Columns: ${columns || "unknown"}. Values were not stored.`,
        );
      } catch {
        lines.push(`- public.${table}: timed out.`);
      }
    }
    return { ok: true, notes: lines.join("\n") };
  });

const SEAT_BRIEF: Record<RoleId, string> = {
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
      ? `Pitch:\n${docket.oneLiner}\n\nAudience:\n${docket.audience}\n\nMoney note:\n${docket.monetization}\n\nCode excerpt:\n${docket.code.slice(0, 4000)}`
      : role === "cto"
        ? `Code:\n${docket.code.slice(0, 14000)}\n\nSchema:\n${docket.schemaSql.slice(0, 6000)}`
        : role === "cfo"
          ? `Money:\n${docket.monetization}\n\nDependencies and code excerpt:\n${docket.code.slice(0, 6000)}\n\nPolicies excerpt:\n${docket.policies.slice(0, 2000)}`
          : role === "security"
            ? `Code:\n${docket.code.slice(0, 12000)}\n\nSchema:\n${docket.schemaSql.slice(0, 8000)}\n\nExposure notes:\n${docket.probeNotes.slice(0, 6000)}\n\nRedaction hits: ${redactionHits.join(", ") || "none"}`
            : `Policy text:\n${docket.policies.slice(0, 12000)}\n\nCode mentions of policy pages:\n${docket.code.slice(0, 3000)}`;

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

function asSeverity(value: unknown): Severity {
  return value === "block" || value === "warn" || value === "note" ? value : "note";
}

function asVerdict(value: unknown): Verdict {
  return value === "ship" || value === "fix" || value === "block" ? value : "fix";
}

function parseReport(raw: string, role: RoleId): OfficerReport | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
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

export const reviewOfficer = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Invalid request");
    const src = input as Record<string, unknown>;
    const role = clip(src.role, 20);
    if (!isRole(role)) throw new Error("Unknown seat");
    return { role, docket: parseDocket(src.docket) };
  })
  .handler(async ({ data }): Promise<{ ok: true; report: OfficerReport } | { ok: false; error: string }> => {
    if (!spendSlot(40)) {
      return { ok: false, error: "The board is pausing so this does not burn the model quota. Try again in a few minutes." };
    }
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false, error: "The officers are unavailable in this environment. The desk check above still stands." };

    const redactedCode = redactSecrets(data.docket.code);
    const redactedSql = redactSecrets(data.docket.schemaSql);
    const redactedPolicies = redactSecrets(data.docket.policies);
    const hits = [...new Set([...redactedCode.hits, ...redactedSql.hits, ...redactedPolicies.hits])];
    const docket: Docket = {
      ...data.docket,
      code: redactedCode.text,
      schemaSql: redactedSql.text,
      policies: redactedPolicies.text,
    };

    const body = {
      model: "grok-4.5",
      temperature: 0.2,
      max_tokens: 900,
      messages: [
        {
          role: "system",
          content: `${SEAT_BRIEF[data.role]} Speak in plain sentences. Cite file names only if they appear. Do not invent files, statutes’ dollar thresholds, or prices. Return one JSON object and nothing else, with keys verdict (ship|fix|block), score (0-100), headline, summary, findings (max 5 of {severity: block|warn|note, title, detail, fix}).`,
        },
        { role: "user", content: packet(data.role, docket, hits) },
      ],
    };

    let res: Response;
    try {
      res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(45000),
      });
    } catch {
      return { ok: false, error: "The officer did not answer in time. Convene again." };
    }
    if (!res.ok) {
      let message = `The officer could not be reached (${res.status}). The desk check still stands.`;
      try {
        const errBody = (await res.json()) as { code?: string; error?: string };
        const code = errBody.code ?? "";
        const detail = errBody.error ?? "";
        if (code.includes("spending-limit") || /credit|quota/i.test(detail)) {
          message = "This seat cannot write an opinion because the model quota is used up. The desk check above still stands.";
        }
      } catch {
        /* keep the status message */
      }
      return { ok: false, error: message };
    }
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = json.choices?.[0]?.message?.content ?? "";
    const report = parseReport(text, data.role);
    if (!report) return { ok: false, error: "The officer answered in a form Shiproom could not read. Convene again." };
    return { ok: true, report };
  });
