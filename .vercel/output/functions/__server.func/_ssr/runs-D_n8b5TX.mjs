import { t as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
import { c as redactSecrets, l as resolveModel, n as ROLE_IDS, o as parseDocket, u as reviewOfficerCore } from "./types-B2WPlnWg.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/runs-D_n8b5TX.js
var _001_board_runs_default = "create table if not exists board_runs (\n  id serial primary key,\n  created_at timestamptz not null default now(),\n  trigger text not null default 'manual',\n  fingerprint text not null default '',\n  app_name text not null default '',\n  docket jsonb not null,\n  reports jsonb not null default '[]'::jsonb\n);\n";
/**
* Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
* (deploy, `readdir`) and `src/lib/db.ts` (PGLite preview, `import.meta.glob`).
*
* Applied files are keyed by BASENAME, so the same file applies once no matter
* which directory it is globbed from. That is what makes the auth schema safe to
* copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
* a database that already has `0001_auth.sql` will not re-run it.
*
* Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
* out of scope for both until it is copied up.
*/
/**
* The `_migrations` key for a migration path (or bare filename).
* @param {string} path
* @returns {string}
*/
function migrationName(path) {
	return path.split("/").pop() ?? path;
}
/**
* @param {string} path
* @returns {boolean}
*/
function isMigrationFile(path) {
	return path.endsWith(".sql");
}
/**
* Migrations in `paths` that are not yet in `applied`, in apply order.
* Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
* @param {Iterable<string>} paths
* @param {Iterable<string>} applied
* @returns {Array<{ name: string, path: string }>}
*/
function pendingMigrations(paths, applied) {
	const done = new Set(applied);
	return [...paths].filter(isMigrationFile).map((path) => ({
		name: migrationName(path),
		path
	})).sort((a, b) => a.name.localeCompare(b.name)).filter(({ name }) => !done.has(name));
}
var rawDatabaseUrl = typeof process !== "undefined" ? process.env.DATABASE_URL : void 0;
var databaseUrl = rawDatabaseUrl && rawDatabaseUrl.trim() ? rawDatabaseUrl : void 0;
/**
* Active backend: real **Neon** when `DATABASE_URL` is set (deployed / configured
* sandbox), otherwise a local embedded **PGLite** (Postgres compiled to WASM) so
* the app has a working database even with nothing configured — the live preview
* included. Swap in Neon later by just setting `DATABASE_URL`; no code changes.
*/
var dbSource = databaseUrl ? "neon" : "pglite";
/**
* Init state lives on globalThis as promises: dev HMR creates new instances of
* this module, and two instances racing module-level state would open a second
* pool or run two concurrent PGLite migration passes (whose duplicate
* `_migrations` insert rejects — and would get memoized, poisoning every later
* `getSql()`). A failed init clears its slot so the next call retries.
*/
var globalRef = globalThis;
/**
* Result-type parity: Postgres sends every value as text plus a type OID — the
* JS value is the DRIVER's parsing choice, and pg and PGLite disagree (pg:
* int8 -> string, date -> local-midnight Date; PGLite: int8 -> BigInt, which
* JSON.stringify rejects, date -> UTC Date). Normalize both so preview and
* production return identical, JSON-safe shapes:
*   int8/bigint (incl. count(*)) -> number (past 2^53 loses precision — cast
*                                   `::text` if you ever need huge integers)
*   date                         -> 'YYYY-MM-DD' string
*   interval                     -> Postgres interval text
* numeric already comes back as a string on both (arbitrary precision).
*/
var OID_INT8 = 20;
var OID_DATE = 1082;
var OID_INTERVAL = 1186;
var identity = (v) => v;
/** Wrap a query runner in the tagged-template + `.query()` `Sql` surface. */
function toSql(run) {
	const sql = (async (strings, ...values) => {
		let text = strings[0];
		for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
		return run(text, values);
	});
	sql.query = (text, params = []) => run(text, params);
	return sql;
}
function createNeonSql() {
	globalRef.__pgSqlPromise__ ??= (async () => {
		const { Pool, types } = await import("../_libs/pg.mjs").then((n) => n.t);
		types.setTypeParser(OID_INT8, Number);
		types.setTypeParser(OID_DATE, identity);
		types.setTypeParser(OID_INTERVAL, identity);
		const pool = new Pool({ connectionString: databaseUrl });
		return toSql(async (text, params) => {
			return (await pool.query(text, params)).rows;
		});
	})().catch((err) => {
		globalRef.__pgSqlPromise__ = void 0;
		throw err;
	});
	return globalRef.__pgSqlPromise__;
}
async function createPgliteSql() {
	globalRef.__pgliteInstance__ ??= (async () => {
		const { PGlite } = await import("../_libs/electric-sql__pglite.mjs").then((n) => n.t);
		const pg = new PGlite({ parsers: {
			[OID_INT8]: Number,
			[OID_DATE]: identity,
			[OID_INTERVAL]: identity
		} });
		await pg.waitReady;
		await pg.exec("create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())");
		return pg;
	})().catch((err) => {
		globalRef.__pgliteInstance__ = void 0;
		throw err;
	});
	const pg = await globalRef.__pgliteInstance__;
	const migrate = async () => {
		const migrations = /* #__PURE__ */ Object.assign({ "/migrations/001_board_runs.sql": _001_board_runs_default });
		const done = (await pg.query("select name from _migrations")).rows.map((r) => r.name);
		for (const { name, path } of pendingMigrations(Object.keys(migrations), done)) await pg.transaction(async (tx) => {
			await tx.exec(migrations[path]);
			await tx.query("insert into _migrations (name) values ($1)", [name]);
		});
	};
	const pass = (globalRef.__pgliteMigrateChain__ ?? Promise.resolve()).catch(() => void 0).then(migrate);
	globalRef.__pgliteMigrateChain__ = pass;
	await pass;
	return toSql(async (text, params) => {
		return (await pg.query(text, params)).rows;
	});
}
var sqlPromise = null;
async function createSql() {
	if (typeof window !== "undefined") throw new Error("@/lib/db is server-only — call getSql() from a createServerFn handler or a server route loader, never from client code.");
	return dbSource === "neon" ? createNeonSql() : createPgliteSql();
}
/**
* Get the shared, **server-only** SQL client. Neon when `DATABASE_URL` is set,
* otherwise the local PGLite fallback. Memoized — safe to call per request.
*
* Schema comes from `migrations/*.sql`, auto-applied before the first query on
* both backends — define tables there, never inline in server functions.
*/
function getSql() {
	sqlPromise ??= createSql().catch((err) => {
		sqlPromise = null;
		throw err;
	});
	return sqlPromise;
}
/**
* Finish DB bootstrap before the server handles traffic.
*
* - **PGLite** (preview / no `DATABASE_URL`): open the in-memory DB and apply
*   `migrations/*.sql`. Idempotent — concurrent callers share one promise.
* - **Neon**: no-op (pool is created lazily on first query).
*
* Vite `configureServer` awaits this at dev startup; production imports of this
* module kick it off immediately (see bottom of file).
*/
function ensureDbReady() {
	if (dbSource !== "pglite") return Promise.resolve();
	return getSql().then(() => void 0);
}
var globalBoot = globalThis;
if (typeof window === "undefined" && dbSource === "pglite") globalBoot.__pgBootstrapPromise__ ??= ensureDbReady().catch((err) => {
	globalBoot.__pgBootstrapPromise__ = void 0;
	console.error("[db] PGLite bootstrap failed:", err);
	throw err;
});
function asReports(value) {
	if (!Array.isArray(value)) return [];
	const out = [];
	for (const entry of value.slice(0, 5)) {
		if (!entry || typeof entry !== "object") continue;
		const src = entry;
		const role = String(src.role ?? "");
		if (!isRole(role)) continue;
		out.push({
			role,
			verdict: src.verdict === "ship" || src.verdict === "block" ? src.verdict : "fix",
			score: Number.isFinite(Number(src.score)) ? Math.max(0, Math.min(100, Math.round(Number(src.score)))) : 55,
			headline: String(src.headline ?? "").slice(0, 220),
			summary: String(src.summary ?? "").slice(0, 900),
			findings: Array.isArray(src.findings) ? src.findings.slice(0, 5) : []
		});
	}
	return out;
}
function isRole(value) {
	return ROLE_IDS.includes(value);
}
function stripDocketSecrets(docket) {
	const code = redactSecrets(docket.code);
	const schemaSql = redactSecrets(docket.schemaSql);
	const policies = redactSecrets(docket.policies);
	return {
		...docket,
		code: code.text,
		schemaSql: schemaSql.text,
		policies: policies.text
	};
}
var saveRun_createServerFn_handler = createServerRpc({
	id: "fdf0abe51d5311c7fe361f1ac0cf44d513b50d92f1506fdbebe6ac657d9616b2",
	name: "saveRun",
	filename: "src/lib/shiproom/runs.ts"
}, (opts) => saveRun.__executeServer(opts));
var saveRun = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const src = input;
	const trigger = src.trigger === "auto" ? "auto" : "manual";
	const fingerprint = String(src.fingerprint ?? "").slice(0, 200);
	if (!fingerprint) throw new Error("Missing fingerprint");
	return {
		trigger,
		fingerprint,
		docket: parseDocket(src.docket),
		reports: src.reports
	};
}).handler(saveRun_createServerFn_handler, async ({ data }) => {
	try {
		const sql = await getSql();
		const cleanDocket = stripDocketSecrets(data.docket);
		return {
			ok: true,
			id: (await sql.query("insert into board_runs (trigger, fingerprint, app_name, docket, reports) values ($1, $2, $3, $4, $5) returning id", [
				data.trigger,
				data.fingerprint,
				cleanDocket.appName,
				JSON.stringify(cleanDocket),
				JSON.stringify(asReports(data.reports))
			]))[0].id
		};
	} catch {
		return {
			ok: false,
			error: "The hearing could not be saved."
		};
	}
});
var listRuns_createServerFn_handler = createServerRpc({
	id: "f41019b64cdf1ec6de0e3fb00a0f70d2fd1484741860bf96588ca3f4553a03db",
	name: "listRuns",
	filename: "src/lib/shiproom/runs.ts"
}, (opts) => listRuns.__executeServer(opts));
var listRuns = createServerFn({ method: "POST" }).handler(listRuns_createServerFn_handler, async () => {
	try {
		return {
			ok: true,
			runs: (await (await getSql()).query("select id, created_at, trigger, fingerprint, app_name, reports from board_runs order by created_at desc limit 50")).map((row) => ({
				id: row.id,
				createdAt: row.created_at,
				trigger: row.trigger,
				fingerprint: row.fingerprint,
				appName: row.app_name,
				reports: asReports(typeof row.reports === "string" ? JSON.parse(row.reports) : row.reports)
			}))
		};
	} catch {
		return {
			ok: false,
			error: "The hearing history could not be read."
		};
	}
});
var getRun_createServerFn_handler = createServerRpc({
	id: "127709afc3ddd73069ea6a2181fae3ee0394898fb6f8726698c33ee84a5b5540",
	name: "getRun",
	filename: "src/lib/shiproom/runs.ts"
}, (opts) => getRun.__executeServer(opts));
var getRun = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const id = Number(input.id);
	if (!Number.isInteger(id) || id < 1) throw new Error("Invalid run id");
	return { id };
}).handler(getRun_createServerFn_handler, async ({ data }) => {
	try {
		const row = (await (await getSql()).query("select id, created_at, trigger, fingerprint, app_name, docket, reports from board_runs where id = $1", [data.id]))[0];
		if (!row) return {
			ok: false,
			error: "That hearing is gone."
		};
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
				reports: asReports(typeof row.reports === "string" ? JSON.parse(row.reports) : row.reports)
			}
		};
	} catch {
		return {
			ok: false,
			error: "The hearing could not be read."
		};
	}
});
var deleteRun_createServerFn_handler = createServerRpc({
	id: "d03f9b4a35007c8a219feff3a040f7266a2ce0720e99a3f2adf1e702dee9ef2f",
	name: "deleteRun",
	filename: "src/lib/shiproom/runs.ts"
}, (opts) => deleteRun.__executeServer(opts));
var deleteRun = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const id = Number(input.id);
	if (!Number.isInteger(id) || id < 1) throw new Error("Invalid run id");
	return { id };
}).handler(deleteRun_createServerFn_handler, async ({ data }) => {
	try {
		await (await getSql()).query("delete from board_runs where id = $1", [data.id]);
		return { ok: true };
	} catch {
		return {
			ok: false,
			error: "The hearing could not be deleted."
		};
	}
});
var autopilotTick_createServerFn_handler = createServerRpc({
	id: "6e21c55f7f8302c14caa678a86a65bfd8445713115c82ee82a4fa889a958b131",
	name: "autopilotTick",
	filename: "src/lib/shiproom/runs.ts"
}, (opts) => autopilotTick.__executeServer(opts));
var autopilotTick = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const key = String(input.key ?? "");
	const expected = process.env.AUTOPILOT_KEY;
	if (!expected || key !== expected) throw new Error("Unauthorized");
	const intervalMs = Number(input.intervalMs);
	return { intervalMs: Number.isFinite(intervalMs) && intervalMs > 0 ? intervalMs : 216e5 };
}).handler(autopilotTick_createServerFn_handler, async ({ data }) => {
	try {
		const sql = await getSql();
		const last = (await sql.query("select created_at, docket from board_runs where trigger = 'auto' order by created_at desc limit 1"))[0];
		if (last && Date.now() - new Date(last.created_at).getTime() < data.intervalMs) return {
			ok: true,
			convened: false,
			reason: "not due"
		};
		if (!last) return {
			ok: true,
			convened: false,
			reason: "no docket"
		};
		const docket = parseDocket(typeof last.docket === "string" ? JSON.parse(last.docket) : last.docket);
		const config = resolveModel();
		if (!config) return {
			ok: false,
			error: "No AI key was found (XAI_API_KEY or NVIDIA_API_KEY) in this environment."
		};
		const reports = (await Promise.all(ROLE_IDS.map(async (role) => {
			try {
				const result = await reviewOfficerCore(role, docket, config);
				return result.ok ? result.report : null;
			} catch {
				return null;
			}
		}))).filter((report) => report !== null);
		if (!reports.length) return {
			ok: false,
			error: "No seat answered."
		};
		await sql.query("insert into board_runs (trigger, fingerprint, app_name, docket, reports) values ($1, $2, $3, $4, $5)", [
			"auto",
			`auto-${Date.now()}`,
			docket.appName,
			JSON.stringify(docket),
			JSON.stringify(reports)
		]);
		return {
			ok: true,
			convened: true,
			reason: "convened"
		};
	} catch {
		return {
			ok: false,
			error: "The background hearing failed."
		};
	}
});
//#endregion
export { autopilotTick_createServerFn_handler, deleteRun_createServerFn_handler, getRun_createServerFn_handler, listRuns_createServerFn_handler, saveRun_createServerFn_handler };
