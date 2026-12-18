import { t as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
import { l as resolveModel, n as ROLE_IDS, o as parseDocket, u as reviewOfficerCore } from "./types-B2WPlnWg.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-DlxENWom.js
var stamps = [];
function spendSlot(limit) {
	const now = Date.now();
	while (stamps.length && now - stamps[0] > 6e5) stamps.shift();
	if (stamps.length >= limit) return false;
	stamps.push(now);
	return true;
}
function clip(value, max) {
	return String(value ?? "").slice(0, max);
}
function isRole(value) {
	return ROLE_IDS.includes(value);
}
function parseGithubUrl(raw) {
	let url;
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
	return {
		owner,
		repo
	};
}
var TARGET_REPO_URL = "https://github.com/thelonghornoftexas-rgb/my-bolt-project";
function fetchWithRetry(url, init, attempts = 3) {
	return async function run(triesLeft) {
		try {
			return await fetch(url, init);
		} catch (err) {
			if (triesLeft <= 1) throw err;
			await new Promise((resolve) => setTimeout(resolve, 800 * (attempts - triesLeft + 1)));
			return run(triesLeft - 1);
		}
	}(attempts);
}
async function githubFetch(path, token, accept = "application/vnd.github+json") {
	const headers = {
		Accept: accept,
		"User-Agent": "Shiproom",
		"X-GitHub-Api-Version": "2022-11-28"
	};
	if (token) headers.Authorization = `Bearer ${token}`;
	return fetchWithRetry(`https://api.github.com${path}`, {
		headers,
		redirect: "error",
		signal: AbortSignal.timeout(15e3)
	});
}
function fileScore(path) {
	const p = path.toLowerCase();
	if (!(p.endsWith(".env.example") || p.endsWith(".env.sample")) && (p.endsWith(".env") || p.includes(".env.") || p.includes("credentials") || p.endsWith(".pem") || p.endsWith(".p12") || p.endsWith(".pfx")) || p.includes("node_modules/") || p.includes("/dist/") || p.startsWith("dist/") || p.includes(".lock") || p.endsWith(".png") || p.endsWith(".jpg") || p.endsWith(".webp") || p.endsWith(".gif") || p.endsWith(".svg") || p.endsWith(".map")) return -1;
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
var pullGithubRepo_createServerFn_handler = createServerRpc({
	id: "47bdea0080cee0e27cbcac788399e6b0f00ff3b34d3b2a659bb8824c36c0b433",
	name: "pullGithubRepo",
	filename: "src/lib/shiproom/api.ts"
}, (opts) => pullGithubRepo.__executeServer(opts));
var pullGithubRepo = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const src = input;
	return {
		url: clip(src.url, 300).trim() || TARGET_REPO_URL,
		token: clip(src.token, 280).trim()
	};
}).handler(pullGithubRepo_createServerFn_handler, async ({ data }) => {
	if (!spendSlot(30)) return {
		ok: false,
		error: "Too many pulls in a short window. Wait a few minutes and try again."
	};
	const parsed = parseGithubUrl(data.url);
	if (!parsed) return {
		ok: false,
		error: "Use a https://github.com/owner/repo URL from Bolt’s GitHub sync."
	};
	let metaRes;
	try {
		metaRes = await githubFetch(`/repos/${parsed.owner}/${parsed.repo}`, data.token);
	} catch {
		return {
			ok: false,
			error: "GitHub did not answer. Check the URL and try again."
		};
	}
	if (metaRes.status === 404) return {
		ok: false,
		error: data.token ? "GitHub returned 404. The token cannot see this repo, or the URL is wrong." : "That repo is private or missing. Paste a fine-grained token with Contents: Read for this repository only, or make it public for the review."
	};
	if (!metaRes.ok) {
		let extra = "";
		try {
			const body = await metaRes.json();
			if (typeof body.message === "string" && body.message.length < 160 && !/token|key/i.test(body.message)) extra = ` ${body.message}`;
		} catch {}
		return {
			ok: false,
			error: `GitHub refused the repository (${metaRes.status}).${extra}`
		};
	}
	const branch = (await metaRes.json()).default_branch || "main";
	if (!/^[A-Za-z0-9._/-]+$/.test(branch)) return {
		ok: false,
		error: "Unexpected default branch name."
	};
	const treeRes = await githubFetch(`/repos/${parsed.owner}/${parsed.repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`, data.token);
	if (!treeRes.ok) return {
		ok: false,
		error: `Could not list files (${treeRes.status}).`
	};
	const ranked = ((await treeRes.json()).tree ?? []).filter((entry) => entry.type === "blob" && entry.path && fileScore(entry.path) >= 0).map((entry) => ({
		path: entry.path,
		score: fileScore(entry.path)
	})).sort((a, b) => b.score - a.score).slice(0, 24);
	if (!ranked.length) return {
		ok: false,
		error: "The repository has no source files Shiproom can read."
	};
	const files = [];
	await Promise.all(ranked.map(async (entry) => {
		const path = entry.path.split("/").map((part) => encodeURIComponent(part)).join("/");
		try {
			const res = await githubFetch(`/repos/${parsed.owner}/${parsed.repo}/contents/${path}?ref=${encodeURIComponent(branch)}`, data.token, "application/vnd.github.raw");
			if (!res.ok) return;
			const text = await res.text();
			if (text.startsWith("{") && text.includes("\"message\"")) return;
			files.push({
				path: entry.path,
				text: text.slice(0, 16e3)
			});
		} catch {}
	}));
	files.sort((a, b) => fileScore(b.path) - fileScore(a.path));
	const chunks = [];
	const kept = [];
	let budget = 14e4;
	for (const file of files) {
		const block = `// FILE: ${file.path}\n${file.text}`;
		if (block.length > budget) continue;
		budget -= block.length;
		chunks.push(block);
		kept.push(file.path);
	}
	if (!kept.length) return {
		ok: false,
		error: "Files were listed but none could be downloaded."
	};
	return {
		ok: true,
		code: chunks.join("\n\n"),
		files: kept
	};
});
function jwtRole(key) {
	const parts = key.split(".");
	if (parts.length < 2 || !parts[1]) return null;
	try {
		const pad = parts[1].replace(/-/g, "+").replace(/_/g, "/");
		const json = atob(pad.padEnd(pad.length + (4 - pad.length % 4) % 4, "="));
		const payload = JSON.parse(json);
		return typeof payload.role === "string" ? payload.role : null;
	} catch {
		return null;
	}
}
function tableNames(spec) {
	if (!spec || typeof spec !== "object") return [];
	const paths = spec.paths;
	if (!paths) return [];
	const names = [];
	for (const path of Object.keys(paths)) {
		const clean = path.replace(/^\//, "").split("/")[0] ?? "";
		if (!clean || clean.startsWith("rpc") || clean.includes("{")) continue;
		if (!/^[A-Za-z0-9_]+$/.test(clean)) continue;
		if (!names.includes(clean)) names.push(clean);
	}
	return names.slice(0, 14);
}
var probeSupabase_createServerFn_handler = createServerRpc({
	id: "049f5eb1d880ada0d3fe547c314bb7ab92aa682a60708c4a5be23b08ae28fa30",
	name: "probeSupabase",
	filename: "src/lib/shiproom/api.ts"
}, (opts) => probeSupabase.__executeServer(opts));
var probeSupabase = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const src = input;
	return {
		projectUrl: clip(src.projectUrl, 200).trim(),
		anonKey: clip(src.anonKey, 2e3).trim()
	};
}).handler(probeSupabase_createServerFn_handler, async ({ data }) => {
	if (!spendSlot(30)) return {
		ok: false,
		error: "Too many database checks in a short window. Wait and try again."
	};
	let url;
	try {
		url = new URL(data.projectUrl);
	} catch {
		return {
			ok: false,
			error: "Paste the project URL as https://your-ref.supabase.co"
		};
	}
	if (url.protocol !== "https:" || !/^[a-z0-9]{8,}\.supabase\.co$/i.test(url.hostname)) return {
		ok: false,
		error: "Only a Supabase project URL (https://….supabase.co) is accepted. Do not paste a database password or a postgres connection string."
	};
	if (!data.anonKey || data.anonKey.length < 20) return {
		ok: false,
		error: "Paste the anon public key from Supabase → Project Settings → API."
	};
	const role = jwtRole(data.anonKey);
	if (role === "service_role") return {
		ok: false,
		error: "That is the service role secret. Shiproom will not use it. Paste the anon public key, then rotate the service role if you just copied it into a chat."
	};
	if (role && role !== "anon") return {
		ok: false,
		error: `That key’s role is “${role}”, not anon. Use the public anon key only.`
	};
	const root = `https://${url.hostname.toLowerCase()}`;
	const headers = {
		apikey: data.anonKey,
		Authorization: `Bearer ${data.anonKey}`,
		Accept: "application/openapi+json"
	};
	let specRes;
	try {
		specRes = await fetch(`${root}/rest/v1/`, {
			headers,
			redirect: "error",
			signal: AbortSignal.timeout(12e3)
		});
	} catch {
		return {
			ok: false,
			error: "The Supabase project did not answer. Check the URL."
		};
	}
	if (specRes.status === 401 || specRes.status === 403) return {
		ok: false,
		error: "Supabase rejected the key. Use the anon public key, not the service role."
	};
	if (!specRes.ok) return {
		ok: false,
		error: `Could not read the API catalog (${specRes.status}).`
	};
	const tables = tableNames(await specRes.json());
	if (!tables.length) return {
		ok: true,
		notes: "EXPOSURE\n- The anon key authenticated, but no public tables were listed."
	};
	const lines = ["EXPOSURE"];
	for (const table of tables) try {
		const res = await fetch(`${root}/rest/v1/${table}?select=*&limit=1`, {
			headers: {
				apikey: data.anonKey,
				Authorization: `Bearer ${data.anonKey}`,
				Accept: "application/json"
			},
			redirect: "error",
			signal: AbortSignal.timeout(8e3)
		});
		if (res.status === 401 || res.status === 403) {
			lines.push(`- public.${table}: permission denied.`);
			continue;
		}
		if (!res.ok) {
			lines.push(`- public.${table}: HTTP ${res.status}.`);
			continue;
		}
		const body = await res.json();
		if (!Array.isArray(body)) {
			lines.push(`- public.${table}: unexpected response.`);
			continue;
		}
		if (body.length === 0) {
			lines.push(`- public.${table}: anonymous read allowed but empty.`);
			continue;
		}
		const row = body[0];
		const columns = row && typeof row === "object" ? Object.keys(row).slice(0, 12).join(", ") : "";
		lines.push(`- public.${table}: anonymous read returned a row. Columns: ${columns || "unknown"}. Values were not stored.`);
	} catch {
		lines.push(`- public.${table}: timed out.`);
	}
	return {
		ok: true,
		notes: lines.join("\n")
	};
});
var reviewOfficer_createServerFn_handler = createServerRpc({
	id: "48517660cc96c615469c5756c25a6d990ed1920c40e134dca4e5d34157dce0eb",
	name: "reviewOfficer",
	filename: "src/lib/shiproom/api.ts"
}, (opts) => reviewOfficer.__executeServer(opts));
var reviewOfficer = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const src = input;
	const role = clip(src.role, 20);
	if (!isRole(role)) throw new Error("Unknown seat");
	return {
		role,
		docket: parseDocket(src.docket)
	};
}).handler(reviewOfficer_createServerFn_handler, async ({ data }) => {
	if (!spendSlot(40)) return {
		ok: false,
		error: "The board is pausing so this does not burn the model quota. Try again in a few minutes."
	};
	const config = resolveModel();
	if (!config) return {
		ok: false,
		error: "No AI key was found, so the officers cannot write opinions. Shiproom looked for XAI_API_KEY or NVIDIA_API_KEY in this environment and found neither. Add one in the hosting settings, then redeploy. The desk check above still stands."
	};
	return reviewOfficerCore(data.role, data.docket, config);
});
//#endregion
export { probeSupabase_createServerFn_handler, pullGithubRepo_createServerFn_handler, reviewOfficer_createServerFn_handler };
