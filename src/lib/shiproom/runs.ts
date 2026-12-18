import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { parseDocket, resolveModel, reviewOfficerCore } from "@/lib/shiproom/review-core";
import { redactSecrets } from "@/lib/shiproom/redact";
import {
  ROLE_IDS,
  type Docket,
  type OfficerReport,
  type RoleId,
} from "@/lib/shiproom/types";

export type RunRow = {
  id: number;
  createdAt: string;
  trigger: string;
  fingerprint: string;
  appName: string;
  reports: OfficerReport[];
};

function asReports(value: unknown): OfficerReport[] {
  if (!Array.isArray(value)) return [];
  const out: OfficerReport[] = [];
  for (const entry of value.slice(0, 5)) {
    if (!entry || typeof entry !== "object") continue;
    const src = entry as Record<string, unknown>;
    const role = String(src.role ?? "");
    if (!isRole(role)) continue;
    out.push({
      role: role as RoleId,
      verdict: src.verdict === "ship" || src.verdict === "block" ? src.verdict : "fix",
      score: Number.isFinite(Number(src.score)) ? Math.max(0, Math.min(100, Math.round(Number(src.score)))) : 55,
      headline: String(src.headline ?? "").slice(0, 220),
      summary: String(src.summary ?? "").slice(0, 900),
      findings: Array.isArray(src.findings) ? src.findings.slice(0, 5) : [],
    });
  }
  return out;
}

function isRole(value: string): value is RoleId {
  return (ROLE_IDS as readonly string[]).includes(value);
}

function stripDocketSecrets(docket: Docket): Docket {
  const code = redactSecrets(docket.code);
  const schemaSql = redactSecrets(docket.schemaSql);
  const policies = redactSecrets(docket.policies);
  return { ...docket, code: code.text, schemaSql: schemaSql.text, policies: policies.text };
}

export const saveRun = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Invalid request");
    const src = input as Record<string, unknown>;
    const trigger = src.trigger === "auto" ? "auto" : "manual";
    const fingerprint = String(src.fingerprint ?? "").slice(0, 200);
    if (!fingerprint) throw new Error("Missing fingerprint");
    return { trigger, fingerprint, docket: parseDocket(src.docket), reports: src.reports };
  })
  .handler(async ({ data }): Promise<{ ok: true; id: number } | { ok: false; error: string }> => {
    try {
      const sql = await getSql();
      const cleanDocket = stripDocketSecrets(data.docket);
      const rows = await sql.query<{ id: number }>(
        "insert into board_runs (trigger, fingerprint, app_name, docket, reports) values ($1, $2, $3, $4, $5) returning id",
        [
          data.trigger,
          data.fingerprint,
          cleanDocket.appName,
          JSON.stringify(cleanDocket),
          JSON.stringify(asReports(data.reports)),
        ],
      );
      return { ok: true, id: rows[0]!.id };
    } catch {
      return { ok: false, error: "The hearing could not be saved." };
    }
  });

export const listRuns = createServerFn({ method: "POST" }).handler(async (): Promise<{ ok: true; runs: RunRow[] } | { ok: false; error: string }> => {
  try {
    const sql = await getSql();
    const rows = await sql.query<{
      id: number;
      created_at: string;
      trigger: string;
      fingerprint: string;
      app_name: string;
      reports: string;
    }>("select id, created_at, trigger, fingerprint, app_name, reports from board_runs order by created_at desc limit 50");
    return {
      ok: true,
      runs: rows.map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        trigger: row.trigger,
        fingerprint: row.fingerprint,
        appName: row.app_name,
        reports: asReports(typeof row.reports === "string" ? JSON.parse(row.reports) : row.reports),
      })),
    };
  } catch {
    return { ok: false, error: "The hearing history could not be read." };
  }
});

export const getRun = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Invalid request");
    const id = Number((input as Record<string, unknown>).id);
    if (!Number.isInteger(id) || id < 1) throw new Error("Invalid run id");
    return { id };
  })
  .handler(async ({ data }): Promise<{ ok: true; run: RunRow & { docket: Docket } } | { ok: false; error: string }> => {
    try {
      const sql = await getSql();
      const rows = await sql.query<{
        id: number;
        created_at: string;
        trigger: string;
        fingerprint: string;
        app_name: string;
        docket: string;
        reports: string;
      }>("select id, created_at, trigger, fingerprint, app_name, docket, reports from board_runs where id = $1", [data.id]);
      const row = rows[0];
      if (!row) return { ok: false, error: "That hearing is gone." };
      const docket = parseDocket(typeof row.docket === "string" ? JSON.parse(row.docket) : row.docket);
      return {
        ok: true,
        run: {
          id: row.id,
          createdAt: row.created_at,
          trigger: row.trigger,
          fingerprint: row.fingerprint,
          appName: row.app_name,
          docket,
          reports: asReports(typeof row.reports === "string" ? JSON.parse(row.reports) : row.reports),
        },
      };
    } catch {
      return { ok: false, error: "The hearing could not be read." };
    }
  });

export const deleteRun = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Invalid request");
    const id = Number((input as Record<string, unknown>).id);
    if (!Number.isInteger(id) || id < 1) throw new Error("Invalid run id");
    return { id };
  })
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    try {
      const sql = await getSql();
      await sql.query("delete from board_runs where id = $1", [data.id]);
      return { ok: true };
    } catch {
      return { ok: false, error: "The hearing could not be deleted." };
    }
  });

/**
 * True when an autopilot run happened within the last `intervalMs`. Called by
 * the scheduled background trigger so it can decide whether to convene.
 */
export const autopilotTick = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Invalid request");
    const key = String((input as Record<string, unknown>).key ?? "");
    const expected = process.env.AUTOPILOT_KEY;
    if (!expected || key !== expected) throw new Error("Unauthorized");
    const intervalMs = Number((input as Record<string, unknown>).intervalMs);
    return { intervalMs: Number.isFinite(intervalMs) && intervalMs > 0 ? intervalMs : 6 * 60 * 60 * 1000 };
  })
  .handler(async ({ data }): Promise<{ ok: true; convened: boolean; reason: string } | { ok: false; error: string }> => {
    try {
      const sql = await getSql();
      const rows = await sql.query<{ created_at: string; docket: string }>(
        "select created_at, docket from board_runs where trigger = 'auto' order by created_at desc limit 1",
      );
      const last = rows[0];
      if (last && Date.now() - new Date(last.created_at).getTime() < data.intervalMs) {
        return { ok: true, convened: false, reason: "not due" };
      }
      if (!last) {
        // No docket on file yet — nothing to review in the background.
        return { ok: true, convened: false, reason: "no docket" };
      }
      const docket = parseDocket(typeof last.docket === "string" ? JSON.parse(last.docket) : last.docket);
      const config = resolveModel();
      if (!config) return { ok: false, error: "No AI key was found (XAI_API_KEY or NVIDIA_API_KEY) in this environment." };
      const settled = await Promise.all(
        ROLE_IDS.map(async (role) => {
          try {
            const result = await reviewOfficerCore(role, docket, config);
            return result.ok ? result.report : null;
          } catch {
            return null;
          }
        }),
      );
      const reports = settled.filter((report): report is OfficerReport => report !== null);
      if (!reports.length) return { ok: false, error: "No seat answered." };
      await sql.query(
        "insert into board_runs (trigger, fingerprint, app_name, docket, reports) values ($1, $2, $3, $4, $5)",
        ["auto", `auto-${Date.now()}`, docket.appName, JSON.stringify(docket), JSON.stringify(reports)],
      );
      return { ok: true, convened: true, reason: "convened" };
    } catch {
      return { ok: false, error: "The background hearing failed." };
    }
  });

