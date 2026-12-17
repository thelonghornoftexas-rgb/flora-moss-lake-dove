import { o as __toESM } from "../_runtime.mjs";
import { a as require_jsx_runtime, o as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { H as isRedirect, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as fingerprint, i as emptyDocket, n as ROLE_IDS, o as parseDocket, r as deskFor, s as policyGaps, t as COLLECT_FIELDS, u as scoreDesk } from "./types-BO1SC2qQ.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "../_libs/radix-ui__react-tabs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CP3RMKMC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useServerFn(serverFn) {
	const router = useRouter();
	return import_react.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
var ROLE_STYLE = {
	ceo: {
		suit: "#243140",
		cap: "#1b2530",
		tie: "#8f3d32"
	},
	cto: {
		suit: "#2c6e63",
		cap: "#22554d",
		tie: "#243140"
	},
	cfo: {
		suit: "#1f6b45",
		cap: "#175236",
		tie: "#243140"
	},
	security: {
		suit: "#8f3d32",
		cap: "#6f2f26",
		tie: "#243140"
	},
	legal: {
		suit: "#8a5a12",
		cap: "#6d470e",
		tie: "#243140"
	}
};
function mouth(state) {
	if (state === "ready") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
		d: "M50 72 Q60 82 70 72",
		fill: "none",
		stroke: "#1c1c1a",
		strokeWidth: "2.6",
		strokeLinecap: "round"
	});
	if (state === "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
		d: "M51 76 Q60 68 69 76",
		fill: "none",
		stroke: "#1c1c1a",
		strokeWidth: "2.6",
		strokeLinecap: "round"
	});
	if (state === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
		cx: "60",
		cy: "74",
		rx: "3.4",
		ry: "4.2",
		fill: "#1c1c1a"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
		d: "M52 74 H68",
		stroke: "#1c1c1a",
		strokeWidth: "2.4",
		strokeLinecap: "round"
	});
}
function brows(state) {
	if (state === "error") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		stroke: "#1c1c1a",
		strokeWidth: "2.4",
		strokeLinecap: "round",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M42 42 L52 45" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M78 42 L68 45" })]
	});
	if (state === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		stroke: "#1c1c1a",
		strokeWidth: "2.4",
		strokeLinecap: "round",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M42 44 H52" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M68 44 H78" })]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		stroke: "#1c1c1a",
		strokeWidth: "2.4",
		strokeLinecap: "round",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M42 41 H52" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M68 41 H78" })]
	});
}
function OfficerAvatar({ role, state, size = 72 }) {
	const gradientId = (0, import_react.useId)();
	const style = ROLE_STYLE[role];
	const working = state === "loading";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 120 120",
		role: "img",
		"aria-label": `${role} officer, ${state}`,
		className: "officer-avatar",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
				id: `${gradientId}-head`,
				cx: "38%",
				cy: "30%",
				r: "80%",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: "#fdf3e7"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "70%",
						stopColor: "#f0d9bf"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: "#d9bb9a"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
				id: `${gradientId}-suit`,
				x1: "0",
				y1: "0",
				x2: "0",
				y2: "1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0%",
					stopColor: style.suit
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "100%",
					stopColor: style.cap
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "60",
				cy: "112",
				rx: "30",
				ry: "6",
				fill: "#1c1c1a",
				opacity: "0.14"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				className: working ? "off-working" : void 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "20",
						y: "84",
						width: "80",
						height: "30",
						rx: "14",
						fill: `url(#${gradientId}-suit)`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M52 86 L60 96 L68 86 Z",
						fill: "#fafaf8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M57 90 H63 L61.5 100 H58.5 Z",
						fill: style.tie
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "31",
						cy: "58",
						r: "5",
						fill: "#e8cbaa"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "89",
						cy: "58",
						r: "5",
						fill: "#e8cbaa"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "60",
						cy: "56",
						rx: "30",
						ry: "32",
						fill: `url(#${gradientId}-head)`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M30 48 Q34 22 60 22 Q86 22 90 48 Q76 38 60 38 Q44 38 30 48 Z",
						fill: style.cap
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "28",
						y: "44",
						width: "64",
						height: "6",
						rx: "3",
						fill: style.cap
					}),
					brows(state),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: working ? "off-pupils" : "off-eye",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "49",
							cy: "54",
							r: "3.2",
							fill: "#1c1c1a"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "71",
							cy: "54",
							r: "3.2",
							fill: "#1c1c1a"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
						className: "off-eye",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "49",
							cy: "54",
							rx: "7",
							ry: "8",
							fill: "none",
							stroke: "#1c1c1a",
							strokeWidth: "1.6",
							opacity: "0.35"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "71",
							cy: "54",
							rx: "7",
							ry: "8",
							fill: "none",
							stroke: "#1c1c1a",
							strokeWidth: "1.6",
							opacity: "0.35"
						})]
					}),
					mouth(state)
				]
			}),
			working ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				className: "off-dots",
				fill: "#243140",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "46",
						cy: "12",
						r: "3.4",
						style: { animationDelay: "0ms" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "60",
						cy: "8",
						r: "3.4",
						style: { animationDelay: "180ms" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "74",
						cy: "12",
						r: "3.4",
						style: { animationDelay: "360ms" }
					})
				]
			}) : null
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
function clip(value, max) {
	return String(value ?? "").slice(0, max);
}
function isRole(value) {
	return ROLE_IDS.includes(value);
}
var TARGET_REPO_URL = "https://github.com/thelonghornoftexas-rgb/my-bolt-project";
var pullGithubRepo = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const src = input;
	return {
		url: clip(src.url, 300).trim() || "https://github.com/thelonghornoftexas-rgb/my-bolt-project",
		token: clip(src.token, 280).trim()
	};
}).handler(createSsrRpc("47bdea0080cee0e27cbcac788399e6b0f00ff3b34d3b2a659bb8824c36c0b433"));
var probeSupabase = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const src = input;
	return {
		projectUrl: clip(src.projectUrl, 200).trim(),
		anonKey: clip(src.anonKey, 2e3).trim()
	};
}).handler(createSsrRpc("049f5eb1d880ada0d3fe547c314bb7ab92aa682a60708c4a5be23b08ae28fa30"));
var reviewOfficer = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const src = input;
	const role = clip(src.role, 20);
	if (!isRole(role)) throw new Error("Unknown seat");
	return {
		role,
		docket: parseDocket(src.docket)
	};
}).handler(createSsrRpc("48517660cc96c615469c5756c25a6d990ed1920c40e134dca4e5d34157dce0eb"));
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
}).handler(createSsrRpc("fdf0abe51d5311c7fe361f1ac0cf44d513b50d92f1506fdbebe6ac657d9616b2"));
var listRuns = createServerFn({ method: "POST" }).handler(createSsrRpc("f41019b64cdf1ec6de0e3fb00a0f70d2fd1484741860bf96588ca3f4553a03db"));
var getRun = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const id = Number(input.id);
	if (!Number.isInteger(id) || id < 1) throw new Error("Invalid run id");
	return { id };
}).handler(createSsrRpc("127709afc3ddd73069ea6a2181fae3ee0394898fb6f8726698c33ee84a5b5540"));
var deleteRun = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const id = Number(input.id);
	if (!Number.isInteger(id) || id < 1) throw new Error("Invalid run id");
	return { id };
}).handler(createSsrRpc("d03f9b4a35007c8a219feff3a040f7266a2ce0720e99a3f2adf1e702dee9ef2f"));
createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const key = String(input.key ?? "");
	const expected = process.env.AUTOPILOT_KEY;
	if (!expected || key !== expected) throw new Error("Unauthorized");
	const intervalMs = Number(input.intervalMs);
	return { intervalMs: Number.isFinite(intervalMs) && intervalMs > 0 ? intervalMs : 216e5 };
}).handler(createSsrRpc("6e21c55f7f8302c14caa678a86a65bfd8445713115c82ee82a4fa889a958b131"));
var OFFICERS = [
	{
		id: "ceo",
		seat: "01",
		title: "Chief executive",
		mandate: "Would a stranger understand what this is, who it is for, and why it should ship?"
	},
	{
		id: "cto",
		seat: "02",
		title: "Chief technology",
		mandate: "Will this Bolt codebase still make sense after the demo, or is it one prompt away from breaking?"
	},
	{
		id: "cfo",
		seat: "03",
		title: "Chief financial",
		mandate: "What burns money once real people use it, and does the pricing story cover that?"
	},
	{
		id: "security",
		seat: "04",
		title: "Security",
		mandate: "What can an outsider already take from the code and the database?"
	},
	{
		id: "legal",
		seat: "05",
		title: "US legal",
		mandate: "Do you have the policies required before people in the United States use this?"
	}
];
/** A fictional Bolt app with deliberate holes, so the board has something to read. */
function sampleDocket() {
	const docket = emptyDocket();
	docket.appName = "Pocket Pantry";
	docket.oneLiner = "A phone-first pantry list for home cooks in the US who want dinner ideas from what they already bought.";
	docket.audience = "Adults cooking at home in the United States. Not for children.";
	docket.monetization = "$6 a month after a 14-day trial. Charged with Stripe. No written refund rule yet.";
	docket.states = "All US states, expecting California users";
	docket.collects = {
		account: true,
		email: true,
		payments: true,
		location: false,
		health: false,
		children: false,
		userContent: true,
		ads: false,
		ai: true
	};
	docket.githubUrl = "";
	docket.schemaSql = `-- supabase/migrations/0001_init.sql
create table public.profiles (
  id uuid primary key,
  email text not null,
  full_name text
);

create table public.pantry_items (
  id uuid primary key,
  user_id uuid,
  name text
);

create table public.recipes (
  id uuid primary key,
  user_id uuid,
  body text,
  shared boolean default true
);
-- No policies. Bolt generated the tables and stopped.`;
	docket.probeNotes = `EXPOSURE (sample notes, not a live call against your database)
- public.profiles: anonymous read returned a row. Columns: id, email, full_name.
- public.recipes: anonymous read returned a row. Columns: id, user_id, body, shared.
- public.pantry_items: permission denied.`;
	docket.policies = "";
	docket.code = `// FILE: package.json
{
  "name": "pocket-pantry",
  "dependencies": {
    "react": "^18.3.1",
    "@supabase/supabase-js": "^2.45.0"
  }
}

// FILE: src/lib/supabase.js
import { createClient } from "@supabase/supabase-js";

const url = "https://exampleproject.supabase.co";
const key = "sb_publishable_example_only";
// Bolt pasted this into the client during a debug session:
const service = "service_role key was left in this file";

export const supabase = createClient(url, key);
export const admin = createClient(url, service);

// FILE: src/pages/Ideas.jsx
export function Ideas() {
  async function load() {
    const { data } = await supabase.from("recipes").select("*").eq("shared", true);
    document.getElementById("out").innerHTML = data.map((r) => r.body).join("");
  }
  async function suggest(pantry) {
    await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer sk-live_REPLACE_ME" },
      body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "user", content: pantry }] })
    });
  }
  return null;
}
`;
	return docket;
}
var STORE_KEY = "shiproom-docket-v1";
var AUTOPILOT_KEY = "shiproom-autopilot-v1";
var AUTOPILOT_INTERVAL_MS = 216e5;
var fieldClass = "w-full rounded-sm border border-line bg-elevated px-3 py-2.5 text-sm text-ink placeholder:text-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
function idleSlots() {
	return {
		ceo: { state: "idle" },
		cto: { state: "idle" },
		cfo: { state: "idle" },
		security: { state: "idle" },
		legal: { state: "idle" }
	};
}
function severityClass(severity) {
	if (severity === "block") return "text-block";
	if (severity === "warn") return "text-fix";
	return "text-muted";
}
function severityLabel(severity) {
	if (severity === "block") return "Block";
	if (severity === "warn") return "Fix";
	return "Note";
}
function verdictLabel(verdict) {
	if (verdict === "ship") return "Ship";
	if (verdict === "block") return "Hold";
	return "Fix first";
}
function verdictClass(verdict) {
	if (verdict === "ship") return "text-ship";
	if (verdict === "block") return "text-block";
	return "text-fix";
}
function ShiproomApp() {
	const pullRepo = useServerFn(pullGithubRepo);
	const probeDb = useServerFn(probeSupabase);
	const askOfficer = useServerFn(reviewOfficer);
	const writeRun = useServerFn(saveRun);
	const readRuns = useServerFn(listRuns);
	const readRun = useServerFn(getRun);
	const dropRun = useServerFn(deleteRun);
	const [docket, setDocket] = (0, import_react.useState)(emptyDocket);
	const [hydrated, setHydrated] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("wire");
	const [projectUrl, setProjectUrl] = (0, import_react.useState)("");
	const [anonKey, setAnonKey] = (0, import_react.useState)("");
	const [pullNote, setPullNote] = (0, import_react.useState)("");
	const [probeNote, setProbeNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [hearing, setHearing] = (0, import_react.useState)({
		fingerprint: "",
		slots: idleSlots()
	});
	const [history, setHistory] = (0, import_react.useState)([]);
	const [historyNote, setHistoryNote] = (0, import_react.useState)("");
	const [autopilot, setAutopilot] = (0, import_react.useState)(false);
	const generation = (0, import_react.useRef)(0);
	const conveneRef = (0, import_react.useRef)(() => {});
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem(STORE_KEY);
			if (raw) {
				const saved = JSON.parse(raw);
				if (saved.docket?.collects) setDocket({
					...emptyDocket(),
					...saved.docket,
					collects: {
						...emptyDocket().collects,
						...saved.docket.collects
					}
				});
				if (saved.hearing?.slots) setHearing(saved.hearing);
			}
		} catch {}
		setHydrated(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		localStorage.setItem(STORE_KEY, JSON.stringify({
			docket,
			hearing
		}));
	}, [
		docket,
		hearing,
		hydrated
	]);
	(0, import_react.useEffect)(() => {
		try {
			setAutopilot(localStorage.getItem(AUTOPILOT_KEY) === "on");
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		if (!autopilot) return;
		const tick = () => {
			conveneRef.current();
		};
		const id = window.setInterval(tick, AUTOPILOT_INTERVAL_MS);
		return () => window.clearInterval(id);
	}, [autopilot]);
	const refreshHistory = (0, import_react.useMemo)(() => {
		return async () => {
			try {
				const result = await readRuns();
				if (result.ok) {
					setHistory(result.runs);
					setHistoryNote("");
				} else setHistoryNote(result.error);
			} catch {
				setHistoryNote("The hearing history could not be read.");
			}
		};
	}, [readRuns]);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		refreshHistory();
	}, [hydrated, refreshHistory]);
	const caughtUp = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!hydrated || !autopilot || caughtUp.current) return;
		const lastAuto = history.find((run) => run.trigger === "auto");
		if (!(!lastAuto || Date.now() - new Date(lastAuto.createdAt).getTime() > AUTOPILOT_INTERVAL_MS)) return;
		caughtUp.current = true;
		conveneRef.current();
	}, [
		autopilot,
		history,
		hydrated
	]);
	const desks = (0, import_react.useMemo)(() => {
		return {
			ceo: deskFor("ceo", docket),
			cto: deskFor("cto", docket),
			cfo: deskFor("cfo", docket),
			security: deskFor("security", docket),
			legal: deskFor("legal", docket)
		};
	}, [docket]);
	const currentPrint = fingerprint(docket);
	const stale = OFFICERS.some((officer) => hearing.slots[officer.id].state === "ready") && hearing.fingerprint !== currentPrint;
	const reading = OFFICERS.some((officer) => hearing.slots[officer.id].state === "loading");
	const sample = docket.probeNotes.includes("sample notes");
	function patch(partial) {
		setDocket((prev) => ({
			...prev,
			...partial
		}));
	}
	async function onPull() {
		setBusy("pull");
		setPullNote("");
		try {
			const result = await pullRepo({ data: { url: TARGET_REPO_URL } });
			if (!result.ok) {
				setPullNote(result.error);
				return;
			}
			patch({
				code: result.code,
				githubUrl: TARGET_REPO_URL
			});
			setPullNote(`Pulled ${result.files.length} file${result.files.length === 1 ? "" : "s"} from the repository.`);
			setTab("code");
		} catch {
			setPullNote("The pull failed before GitHub answered.");
		} finally {
			setBusy(null);
		}
	}
	async function onProbe() {
		setBusy("probe");
		setProbeNote("");
		try {
			const result = await probeDb({ data: {
				projectUrl,
				anonKey
			} });
			if (!result.ok) {
				setProbeNote(result.error);
				return;
			}
			patch({ probeNotes: result.notes });
			setAnonKey("");
			setProbeNote("Exposure notes are on the docket. The key was not saved. Row values were not copied.");
			setTab("database");
		} catch {
			setProbeNote("The database check failed before Supabase answered.");
		} finally {
			setBusy(null);
		}
	}
	async function onFiles(list) {
		if (!list?.length) return;
		const parts = [];
		const names = [];
		for (const file of Array.from(list).slice(0, 40)) {
			if (file.size > 18e4) continue;
			const rel = file.webkitRelativePath || file.name;
			if (rel.includes("node_modules") || rel.includes("/dist/")) continue;
			if (!/\.(tsx?|jsx?|sql|md|json|css|html|txt|vue|prisma|mjs|cjs)$/i.test(rel) && !rel.includes(".env")) continue;
			const text = await file.text();
			names.push(rel);
			parts.push(`// FILE: ${rel}\n${text.slice(0, 12e3)}`);
		}
		if (!parts.length) {
			setPullNote("None of those files look like source. Drop the project folder, not node_modules.");
			return;
		}
		patch({ code: parts.join("\n\n") });
		setPullNote(`Read ${names.length} files in the browser. They upload only when you convene the board.`);
		setTab("code");
	}
	async function convene(trigger = "manual") {
		const print = fingerprint(docket);
		const snapshot = docket;
		const id = ++generation.current;
		const next = idleSlots();
		for (const officer of OFFICERS) next[officer.id] = { state: "loading" };
		setHearing({
			fingerprint: print,
			slots: next
		});
		document.getElementById("board")?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
		const settled = await Promise.all(OFFICERS.map(async (officer) => {
			let slot;
			try {
				const result = await askOfficer({ data: {
					role: officer.id,
					docket: snapshot
				} });
				slot = result.ok ? {
					state: "ready",
					report: result.report
				} : {
					state: "error",
					message: result.error
				};
			} catch {
				slot = {
					state: "error",
					message: "The seat could not be reached. If you are in the preview, the officers can only write opinions once the app is deployed. The desk check above still stands."
				};
			}
			if (generation.current !== id) return null;
			setHearing((prev) => ({
				fingerprint: print,
				slots: {
					...prev.slots,
					[officer.id]: slot
				}
			}));
			return slot.state === "ready" ? slot.report : null;
		}));
		if (generation.current !== id) return;
		const reports = settled.filter((report) => report !== null);
		if (!reports.length) return;
		try {
			await writeRun({ data: {
				trigger,
				fingerprint: print,
				docket: snapshot,
				reports
			} });
			await refreshHistory();
		} catch {}
	}
	conveneRef.current = () => void convene("auto");
	async function onAutopilot(next) {
		setAutopilot(next);
		try {
			localStorage.setItem(AUTOPILOT_KEY, next ? "on" : "off");
		} catch {}
	}
	async function onOpenRun(id) {
		try {
			const result = await readRun({ data: { id } });
			if (!result.ok) {
				setHistoryNote(result.error);
				return;
			}
			setDocket(result.run.docket);
			setHearing({
				fingerprint: result.run.fingerprint,
				slots: Object.fromEntries(OFFICERS.map((officer) => {
					const report = result.run.reports.find((entry) => entry.role === officer.id);
					return [officer.id, report ? {
						state: "ready",
						report
					} : { state: "idle" }];
				}))
			});
			setTab("brief");
			document.getElementById("board")?.scrollIntoView({
				behavior: "smooth",
				block: "start"
			});
		} catch {
			setHistoryNote("That hearing could not be opened.");
		}
	}
	async function onDeleteRun(id) {
		try {
			const result = await dropRun({ data: { id } });
			if (!result.ok) {
				setHistoryNote(result.error);
				return;
			}
			await refreshHistory();
		} catch {
			setHistoryNote("That hearing could not be deleted.");
		}
	}
	const banner = boardBanner(docket, desks, hearing, reading);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "sticky top-0 z-10 border-b border-line bg-paper",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-xl leading-none text-ink",
					children: "Shiproom"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted",
					children: "Five separate readings of one Bolt app"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-line bg-elevated px-3 text-sm text-ink",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: autopilot,
							onChange: (event) => void onAutopilot(event.target.checked)
						}), "Autopilot"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void convene("manual"),
						disabled: reading,
						className: "min-h-11 rounded-sm bg-accent px-4 text-sm font-medium text-accent-fg transition-opacity duration-150 ease-out disabled:opacity-50",
						children: reading ? "The board is reading" : "Convene the board"
					})]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "lg:sticky lg:top-20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium uppercase tracking-wide text-subtle",
						children: "Docket"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-display text-2xl leading-tight text-ink",
						children: "What Bolt will not hand over by itself."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: "Bolt has no switch that lets an outside reviewer log into your project. You connect the codebase through GitHub or a file drop, and the database through a schema paste plus an optional anon-key check."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 rounded-sm border border-line bg-elevated px-3 text-sm text-ink",
							onClick: () => {
								setDocket(sampleDocket());
								setHearing({
									fingerprint: "",
									slots: idleSlots()
								});
								setTab("brief");
								setPullNote("");
								setProbeNote("");
							},
							children: "Load a flawed sample"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 rounded-sm px-3 text-sm text-muted",
							onClick: () => {
								setDocket(emptyDocket());
								setHearing({
									fingerprint: "",
									slots: idleSlots()
								});
								setAnonKey("");
								setProjectUrl("");
								setPullNote("");
								setProbeNote("");
								setTab("wire");
							},
							children: "Clear docket"
						})]
					}),
					sample ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 rounded-xl border border-line bg-wash px-4 py-3 text-sm text-ink",
						children: "Sample docket. Pocket Pantry is fictional, with holes left on purpose. It is not your Bolt project."
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
						value: tab,
						onValueChange: setTab,
						className: "mt-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList, {
								"aria-label": "Docket sections",
								className: "flex gap-1 overflow-x-auto border-b border-line",
								children: [
									["wire", "Connect"],
									["brief", "Brief"],
									["code", "Code"],
									["database", "Database"],
									["policies", "Policies"],
									["history", "History"]
								].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
									value: id,
									className: "min-h-11 shrink-0 border-b-2 border-transparent px-3 text-sm text-muted data-[state=active]:border-accent data-[state=active]:text-ink",
									children: label
								}, id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
								value: "wire",
								className: "pt-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WireSteps, {})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "brief",
								className: "space-y-3 pt-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "App name",
										value: docket.appName,
										onChange: (appName) => patch({ appName }),
										placeholder: "Pocket Pantry"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
										label: "One line",
										value: docket.oneLiner,
										onChange: (oneLiner) => patch({ oneLiner }),
										placeholder: "Who it is for, and what changes for them."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
										label: "Audience",
										value: docket.audience,
										onChange: (audience) => patch({ audience }),
										placeholder: "Adults in the US. Not children."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
										label: "Money",
										value: docket.monetization,
										onChange: (monetization) => patch({ monetization }),
										placeholder: "Free, or $6/month. Say if refunds exist."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Where you will publish",
										value: docket.states,
										onChange: (states) => patch({ states }),
										placeholder: "United States"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
										className: "text-sm font-medium text-ink",
										children: "What the app collects"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 grid grid-cols-2 gap-2",
										children: COLLECT_FIELDS.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex min-h-11 items-center gap-2 rounded-sm border border-line bg-elevated px-3 text-sm",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: docket.collects[entry.key],
												onChange: (event) => patch({ collects: {
													...docket.collects,
													[entry.key]: event.target.checked
												} })
											}), entry.label]
										}, entry.key))
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "code",
								className: "space-y-3 pt-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-sm border border-line bg-wash px-3 py-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-medium uppercase tracking-wide text-subtle",
											children: "Connected repository"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 break-all font-mono text-sm text-ink",
											children: TARGET_REPO_URL
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: onPull,
											disabled: busy === "pull",
											className: "min-h-11 rounded-sm bg-accent px-4 text-sm font-medium text-accent-fg disabled:opacity-50",
											children: busy === "pull" ? "Pulling" : "Pull repository"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "inline-flex min-h-11 cursor-pointer items-center rounded-sm border border-line bg-elevated px-4 text-sm",
											children: ["Drop a folder", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: "sr-only",
												type: "file",
												multiple: true,
												onChange: (event) => {
													onFiles(event.target.files);
													event.target.value = "";
												},
												webkitdirectory: "",
												directory: ""
											})]
										})]
									}),
									pullNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted",
										children: pullNote
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
										label: "Source on the docket",
										value: docket.code,
										onChange: (code) => patch({ code }),
										placeholder: "// FILE: src/App.tsx\nPaste from Bolt’s code panel, or pull GitHub.",
										tall: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-subtle",
										children: [docket.code.length.toLocaleString(), " characters. Secrets are stripped before a model sees them."]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "database",
								className: "space-y-3 pt-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted",
										children: "Paste migrations and the policy query. The live check uses only the public anon key. A database password or service role key will be refused."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Supabase project URL",
										value: projectUrl,
										onChange: setProjectUrl,
										placeholder: "https://abcdef.supabase.co"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Anon public key",
										value: anonKey,
										onChange: setAnonKey,
										placeholder: "Not saved. Never the service role.",
										secret: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: onProbe,
										disabled: busy === "probe",
										className: "min-h-11 rounded-sm bg-accent px-4 text-sm font-medium text-accent-fg disabled:opacity-50",
										children: busy === "probe" ? "Checking" : "Check what strangers can read"
									}),
									probeNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted",
										children: probeNote
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
										label: "Schema and policies",
										value: docket.schemaSql,
										onChange: (schemaSql) => patch({ schemaSql }),
										placeholder: "CREATE TABLE … and the pg_policies result.",
										tall: true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
										label: "Exposure notes",
										value: docket.probeNotes,
										onChange: (probeNotes) => patch({ probeNotes }),
										placeholder: "Filled by the check above, or paste a description of your policies."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "policies",
								className: "space-y-3 pt-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted",
									children: "Paste the privacy policy and terms the app shows today. If Bolt never wrote them, leave this empty. The legal seat treats silence as missing documents, not as a pass."
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
									label: "Privacy policy, terms, refunds",
									value: docket.policies,
									onChange: (policies) => patch({ policies }),
									placeholder: "Paste the real text. An outline is not enough to publish.",
									tall: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "history",
								className: "space-y-3 pt-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted",
										children: "Every hearing is saved here with its verdicts. Autopilot re-convenes the board every six hours while this page is open."
									}),
									historyNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-block",
										children: historyNote
									}) : null,
									!history.length && !historyNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-subtle",
										children: "No hearings saved yet."
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
										className: "space-y-2",
										children: history.map((run) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "rounded-sm border border-line bg-elevated p-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-sm font-medium text-ink",
													children: [run.appName || "Unnamed app", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "ml-2 font-mono text-xs text-subtle",
														children: [
															new Date(run.createdAt).toLocaleString(),
															" · ",
															run.trigger === "auto" ? "autopilot" : "manual"
														]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-muted",
													children: run.reports.length ? run.reports.map((report) => `${report.role}: ${report.verdict}`).join(" · ") : "No seat answered."
												})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => void onOpenRun(run.id),
														className: "min-h-9 rounded-sm border border-line bg-paper px-3 text-xs text-ink",
														children: "Open"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => void onDeleteRun(run.id),
														className: "min-h-9 rounded-sm border border-line bg-paper px-3 text-xs text-block",
														children: "Delete"
													})]
												})]
											})
										}, run.id))
									})
								]
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "board",
				className: "scroll-mt-20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-line bg-elevated p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium uppercase tracking-wide text-subtle",
								children: "The board"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-1 font-display text-xl text-ink",
								children: banner.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted",
								children: banner.detail
							}),
							stale ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-fix",
								children: "The docket changed after this hearing. Convene again before you trust it."
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-4 space-y-3",
						children: OFFICERS.map((officer) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Seat, {
							officerId: officer.id,
							slot: hearing.slots[officer.id],
							deskScore: scoreDesk(desks[officer.id]),
							desk: desks[officer.id],
							gaps: officer.id === "legal" ? policyGaps(docket) : null
						}, officer.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 text-xs leading-relaxed text-subtle",
						children: "Each seat is a separate reading. The desk lines are fixed checks and do not call a model. Security is not a penetration test. The legal seat is not a lawyer and not legal advice. Have a US attorney read anything you actually publish. GitHub tokens and Supabase keys are used for the one action you press and are not written into the docket."
					})
				]
			})]
		})]
	});
}
function boardBanner(docket, desks, hearing, reading) {
	if (reading) return {
		title: "The board is in session.",
		detail: `${docket.appName || "Your project"} is on the table. All five officers are reading it now; opinions appear seat by seat as each finishes.`
	};
	const reports = OFFICERS.map((officer) => hearing.slots[officer.id]).filter((slot) => slot.state === "ready");
	const hardDesk = (docket.appName.trim().length > 1 || docket.oneLiner.trim().length > 12 || docket.code.trim().length > 40 || docket.schemaSql.trim().length > 40 || docket.policies.trim().length > 40) && ["security", "legal"].some((role) => desks[role].some((entry) => entry.severity === "block"));
	const anyBlock = reports.some((slot) => slot.state === "ready" && slot.report.verdict === "block") || hardDesk;
	const anyFix = reports.some((slot) => slot.state === "ready" && slot.report.verdict === "fix");
	if (reports.length === 5 && !anyBlock && !anyFix) return {
		title: "No seat is holding the launch.",
		detail: "That is a hearing, not a clearance. A lawyer should still read the policies, and you should rotate anything the security seat called a secret."
	};
	if (reports.length > 0 && anyBlock) return {
		title: "Do not publish yet.",
		detail: `${docket.appName || "This app"} has a hold from the desk or from a seat. Read security and the US legal seat before the others.`
	};
	if (reports.length > 0 && anyFix) return {
		title: "Fix, then reconvene.",
		detail: "Nothing is an outright hold, but at least one seat wants a change before people in the United States see it."
	};
	if (hardDesk) return {
		title: "The desk would already stop a launch.",
		detail: "Convene the board for the written opinions. Security and legal blocks do not wait on a model."
	};
	return {
		title: "The seats are empty.",
		detail: "Fill the docket from your Bolt project, then convene. The sample is a fictional app you can practice on."
	};
}
function WireSteps() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "space-y-4",
			children: [
				{
					n: "01",
					title: "Codebase, from Bolt to GitHub",
					body: "The board is already wired to one repository: my-bolt-project. Press Pull repository on the Code tab and Shiproom reads its files straight from GitHub. If the repo is private, open it on GitHub and set it to public for the review — no token needed."
				},
				{
					n: "02",
					title: "Or drop the files Bolt is showing you",
					body: "If you have not connected GitHub, open Bolt’s code panel and copy the important files, or unzip an export and use Drop a folder. Include package.json, src, and supabase/migrations. Skip node_modules."
				},
				{
					n: "03",
					title: "Database, without handing over the password",
					body: "Bolt uses its built-in database or Supabase. The database icon at the top of Bolt opens it. Supabase itself is linked once under project settings, Applications. Do not paste the database password or the service role. In the SQL editor, run the policy query below and paste the result with your CREATE TABLE or migration files."
				},
				{
					n: "04",
					title: "Optional: what a stranger can already read",
					body: "On the Database tab, paste the Supabase URL (https://….supabase.co) and the anon public key from Project Settings → API. Shiproom asks the public API which tables return a row with no logged-in user. It keeps column names only, then forgets the key. If a table of emails comes back, security will hold the launch."
				}
			].map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono text-xs text-subtle",
					children: step.n
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-medium text-ink",
					children: step.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: step.body
				})] })]
			}, step.n))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
			className: "overflow-x-auto rounded-md bg-wash p-3 font-mono text-xs leading-relaxed text-ink",
			children: `select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public';`
		})]
	});
}
function Field({ label, value, onChange, placeholder, secret }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-sm font-medium text-ink",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: `${fieldClass} mt-1 font-normal`,
			value,
			placeholder,
			type: secret ? "password" : "text",
			autoComplete: "off",
			onChange: (event) => onChange(event.target.value)
		})]
	});
}
function Area({ label, value, onChange, placeholder, tall }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-sm font-medium text-ink",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			className: `${fieldClass} mt-1 font-normal ${tall ? "min-h-48" : "min-h-24"}`,
			value,
			placeholder,
			onChange: (event) => onChange(event.target.value)
		})]
	});
}
var WORK_LINES = [
	"Reading the docket…",
	"Going through the source files…",
	"Checking the schema…",
	"Comparing notes with the desk…",
	"Drafting the opinion…"
];
function WorkingLines({ offset }) {
	const lines = WORK_LINES.map((line, index) => {
		return (WORK_LINES[(index + offset) % WORK_LINES.length] ?? "") || line;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-1.5",
		children: lines.map((line, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: `pending-label flex items-center gap-2 text-sm ${index === 0 ? "text-ink" : "text-subtle"}`,
			style: index > 0 ? { animationDelay: `${index * 220}ms` } : void 0,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `work-dot inline-block size-1.5 shrink-0 rounded-full ${index === 0 ? "bg-accent" : "bg-line"}` }), line]
		}, line))
	});
}
function Seat({ officerId, slot, desk, deskScore, gaps }) {
	const officer = OFFICERS.find((entry) => entry.id === officerId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "rounded-xl border border-line bg-elevated p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfficerAvatar, {
						role: officerId,
						state: slot.state,
						size: 76
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-mono text-xs text-subtle",
							children: officer.seat
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-medium text-ink",
							children: officer.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: officer.mandate
						})
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "shrink-0 text-right",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-mono text-xs text-subtle",
						children: "Desk"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-lg tabular-nums text-ink",
						children: deskScore
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 space-y-2",
				children: desk.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `font-medium ${severityClass(entry.severity)}`,
							children: severityLabel(entry.severity)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-ink",
							children: [
								" ",
								entry.title,
								". "
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: entry.detail
						})
					]
				}, entry.title))
			}),
			gaps ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-2 sm:grid-cols-2",
				children: gaps.map((gap) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "rounded-sm bg-wash px-3 py-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-ink",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: gap.status === "present" ? "text-ship" : gap.status === "thin" ? "text-fix" : "text-block",
								children: gap.status === "present" ? "Present" : gap.status === "thin" ? "Thin" : "Missing"
							}),
							" ",
							gap.name
						]
					})
				}, gap.name))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 border-t border-line pt-4",
				children: [
					slot.state === "idle" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-subtle",
						children: "Not convened."
					}) : null,
					slot.state === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkingLines, { offset: OFFICERS.findIndex((entry) => entry.id === officerId) }) : null,
					slot.state === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-block",
						children: slot.message
					}) : null,
					slot.state === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "seat-in",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: `text-sm font-medium ${verdictClass(slot.report.verdict)}`,
								children: [verdictLabel(slot.report.verdict), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 font-mono tabular-nums text-ink",
									children: slot.report.score
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm font-medium text-ink",
								children: slot.report.headline
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted",
								children: slot.report.summary
							}),
							slot.report.findings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 space-y-3",
								children: slot.report.findings.map((finding) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-ink",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `font-medium ${severityClass(finding.severity)}`,
												children: severityLabel(finding.severity)
											}),
											" ",
											finding.title
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted",
										children: finding.detail
									}),
									finding.fix ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-ink",
										children: ["Do this: ", finding.fix]
									}) : null
								] }, finding.title))
							}) : null
						]
					}) : null
				]
			})
		]
	});
}
var SplitComponent = ShiproomApp;
//#endregion
export { SplitComponent as component };
