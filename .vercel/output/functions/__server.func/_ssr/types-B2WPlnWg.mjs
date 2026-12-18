//#region node_modules/.nitro/vite/services/ssr/assets/types-B2WPlnWg.js
function item(severity, title, detail) {
	return {
		severity,
		title,
		detail
	};
}
function scoreDesk(items) {
	let score = 100;
	for (const entry of items) if (entry.severity === "block") score -= 28;
	else if (entry.severity === "warn") score -= 12;
	else score -= 4;
	return Math.max(0, Math.min(100, score));
}
function policyGaps(docket) {
	const text = docket.policies.trim();
	const has = (re) => re.test(text);
	const privacyLen = text.length;
	const gaps = [{
		name: "Privacy policy",
		status: !has(/privacy/i) || privacyLen < 280 ? "missing" : privacyLen < 700 ? "thin" : "present",
		why: "Name who you are, what you collect, why, who you share it with (hosting, Supabase, payments, model vendors), how long you keep it, and how to reach you. California’s online privacy rules and the major app stores expect this before you collect personal information."
	}, {
		name: "Terms of use",
		status: has(/terms of (use|service)|user agreement|terms and conditions/i) ? privacyLen < 400 ? "thin" : "present" : "missing",
		why: "Say what the product does, who may use it, acceptable use, your right to suspend accounts, and which US state’s law governs the agreement."
	}];
	if (docket.collects.payments) gaps.push({
		name: "Refund and cancellation terms",
		status: has(/refund|cancellation|money back/i) ? "present" : "missing",
		why: "If you charge people, say the price, when you bill, how to cancel, and whether you refund. Do not store raw card numbers; use a processor."
	});
	if (docket.collects.email) gaps.push({
		name: "CAN-SPAM, if you send marketing email",
		status: has(/unsubscribe|opt out|opt-out/i) ? "present" : "thin",
		why: "Marketing email to US recipients needs a truthful header, a physical postal address, and a working way to opt out. A password-reset mail is not marketing. Confirm which emails you send."
	});
	if (docket.collects.children) gaps.push({
		name: "COPPA, children under 13",
		status: has(/coppa|under 13|children/i) ? "thin" : "missing",
		why: "If the app is directed at children under 13, or you know you have them, COPPA requires verifiable parental consent before you collect their personal information. A sentence in a policy is not that consent. If the app is not for children, say so and do not collect age-identifying data from kids."
	});
	else gaps.push({
		name: "Age statement",
		status: has(/not directed at children|under 13|13 years|age/i) ? "present" : "missing",
		why: "Say the product is not for children under 13 unless it actually is. Do not leave this implied."
	});
	gaps.push({
		name: "California notice (CCPA / CPRA)",
		status: has(/california|ccpa|cpra|do not sell|do not share/i) ? "present" : "missing",
		why: "If California residents’ personal information is in play, publish a notice of collection and a way to request deletion. “Do not sell or share” applies if you sell data or share it for cross-context advertising. Revenue thresholds change; confirm with a lawyer whether the statute applies, and still write the notice if an app store or your users expect it."
	});
	if (docket.collects.userContent) gaps.push({
		name: "User content and copyright",
		status: has(/copyright|dmca|user content|your content/i) ? "present" : "missing",
		why: "Say who owns what users post, what license you need to operate the service, and how to send a copyright complaint. A designated DMCA agent is a separate registration on copyright.gov if you want the safe harbor."
	});
	if (docket.collects.location) gaps.push({
		name: "Location disclosure",
		status: has(/location|geolocat/i) ? "present" : "missing",
		why: "Say whether location is precise or coarse, why you need it, and how to turn it off."
	});
	if (docket.collects.health) gaps.push({
		name: "Health data",
		status: has(/health|hipaa|medical/i) ? "thin" : "missing",
		why: "Do not claim HIPAA applies unless you are actually a covered entity or business associate. Consumer health apps can still fall under FTC health-breach rules. Say what health information you collect and who sees it."
	});
	if (docket.collects.ads) gaps.push({
		name: "Tracking and ads",
		status: has(/cookie|tracking|advertis|analytics/i) ? "present" : "missing",
		why: "Name analytics and ad tools. If you “share” personal information for cross-context ads, California expects an opt-out, not just a cookie banner."
	});
	if (docket.collects.ai) gaps.push({
		name: "AI disclosure",
		status: has(/\bAI\b|artificial intelligence|language model|automated/i) ? "present" : "missing",
		why: "If a model drafts, decides, or talks to the user, say so in plain language. Do not present model output as a professional human opinion."
	});
	return gaps;
}
function deskFor(role, docket) {
	if (role === "ceo") return ceoDesk(docket);
	if (role === "cto") return ctoDesk(docket);
	if (role === "cfo") return cfoDesk(docket);
	if (role === "security") return securityDesk(docket);
	return legalDesk(docket);
}
function ceoDesk(docket) {
	const items = [];
	if (docket.appName.trim().length < 2) items.push(item("block", "No product name", "The hearing needs a name before anyone can judge the pitch."));
	if (docket.oneLiner.trim().length < 24) items.push(item("warn", "The one-line pitch is thin", "Write who it is for and what changes for them. “An app that helps people” is not a product."));
	if (docket.audience.trim().length < 8) items.push(item("warn", "No audience", "Name the person in the United States you expect to show up. Not “everyone”."));
	if (items.length === 0) items.push(item("note", "The brief is filled in", "The executive still has to decide whether the promise is specific enough to publish."));
	return items;
}
function ctoDesk(docket) {
	const items = [];
	const code = docket.code.trim();
	if (code.length < 40 && !docket.githubUrl.trim()) items.push(item("block", "No codebase on the docket", "Pull the GitHub repo Bolt syncs to, or drop the source files from the Bolt project."));
	else if (code.length < 40) items.push(item("warn", "Repository URL is set but no files were pulled", "Run the pull, or paste the files, before this seat can read the code."));
	if (/from\s*\(\s*['"][^'"]+['"]\s*\)/.test(code) && docket.schemaSql.trim().length < 40) items.push(item("warn", "Queries without a schema", "The code talks to tables, but no SQL or migrations were pasted. Schema and app will drift."));
	const files = code.split("// FILE:").length - 1;
	if (code.length > 80 && files === 0) items.push(item("note", "Code has no file names", "Prefix each file with a // FILE: path line so findings can cite them."));
	if (/TODO|FIXME/i.test(code)) items.push(item("note", "Unfinished markers in the source", "Bolt often leaves TODO comments that are real product holes, not reminders."));
	if (items.length === 0) items.push(item("note", "There is code to read", "The technology seat still judges structure, auth, and what happens past the happy path."));
	return items;
}
function cfoDesk(docket) {
	const items = [];
	if (docket.monetization.trim().length < 8) items.push(item("warn", "No money story", "Say free, paid, or undecided. A blank price is not a plan, and vendor bills start when real users arrive."));
	const vendors = [];
	const blob = `${docket.code}\n${docket.schemaSql}`.toLowerCase();
	if (blob.includes("supabase")) vendors.push("Supabase");
	if (blob.includes("stripe")) vendors.push("Stripe");
	if (docket.collects.ai || /openai|anthropic|grok|ai\.sdk/i.test(docket.code)) vendors.push("a model API");
	if (vendors.length) {
		const list = vendors.length === 1 ? vendors[0] : `${vendors.slice(0, -1).join(", ")} and ${vendors[vendors.length - 1]}`;
		items.push(item("note", "Meters that bill you", `${list}, plus wherever you host after Bolt. Free tiers end. Bolt’s own subscription is your building cost, separate from the app’s runtime cost.`));
	}
	if (docket.collects.payments && !/refund/i.test(`${docket.monetization}\n${docket.policies}`)) items.push(item("warn", "You charge people and never mention refunds", "Chargebacks cost more than a written refund rule."));
	if (items.length === 0) items.push(item("note", "A pricing note is on the docket", "The financial seat still checks whether it covers fees and support."));
	return items;
}
function securityDesk(docket) {
	const items = [];
	const code = `${docket.code}\n${docket.schemaSql}`;
	if (docket.code.trim().length < 40 && docket.schemaSql.trim().length < 40 && docket.probeNotes.trim().length < 20) return [item("warn", "Nothing to inspect yet", "Pull the Bolt repo or paste the schema. An empty docket is not a clean security review.")];
	if (/service[_-]?role/i.test(code)) items.push(item("block", "Service role is mentioned in project files", "The service role bypasses row security. It must never ship in a Bolt frontend, a public repo, or a chat log. Rotate it if it was ever pasted."));
	if (/\b(?:sk|rk)[_-](?:live|test)[_-]/i.test(code) || /\bsk-[A-Za-z0-9]{16,}/.test(code)) items.push(item("block", "A secret API key is in the source", "Remove it, rotate it, and keep only publishable keys in the client."));
	if (/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./.test(code)) items.push(item("warn", "A JWT-shaped string is in the source", "Treat it as a leaked credential. Rotate whatever it unlocks. Do not commit tokens."));
	if (/dangerouslySetInnerHTML|innerHTML\s*=/.test(docket.code)) items.push(item("warn", "HTML is injected from data", "If any of that string is user-controlled, it is a cross-site scripting bug."));
	const creates = docket.schemaSql.match(/create\s+table/gi);
	if (creates && creates.length > 0 && !/enable\s+row\s+level\s+security|create\s+policy/i.test(docket.schemaSql)) items.push(item("block", "Tables without row level security", "Bolt and Supabase expose tables through the public API. A table with no policy is often readable by anyone who has the anon key, and that key is in your frontend."));
	if (/anonymous read returned a row/i.test(docket.probeNotes)) items.push(item("block", "The public anon key can read a row", "The exposure check saw data without a user session. Lock it with row level security before you publish."));
	else if (/anonymous read allowed but empty/i.test(docket.probeNotes)) items.push(item("warn", "Anonymous read is allowed", "The table was empty, but the anon key is permitted to select. The first real row will be public."));
	if (items.length === 0) items.push(item("note", "No obvious secret or open table in what was pasted", "This is not a penetration test. Missing files can hide the real hole."));
	return items;
}
function legalDesk(docket) {
	const items = [];
	const gaps = policyGaps(docket);
	for (const gap of gaps) {
		if (gap.status === "present") continue;
		const hard = gap.status === "missing" && (gap.name.startsWith("Privacy") || gap.name.startsWith("Terms") || gap.name.startsWith("COPPA") || gap.name.startsWith("Refund"));
		items.push(item(hard ? "block" : "warn", `${gap.name} is ${gap.status}`, gap.why));
	}
	if (items.length === 0) items.push(item("note", "The pasted policies mention the expected headings", "Headings are not the same as a policy a lawyer would sign. Read them for your real company name, contact, and subprocessors."));
	return items;
}
function fingerprint(docket) {
	const c = docket.collects;
	return [
		docket.appName,
		docket.oneLiner,
		docket.audience,
		docket.monetization,
		docket.states,
		docket.githubUrl,
		String(docket.code.length),
		docket.code.slice(0, 120),
		String(docket.schemaSql.length),
		docket.schemaSql.slice(0, 80),
		String(docket.policies.length),
		docket.policies.slice(0, 80),
		docket.probeNotes.slice(0, 80),
		Object.values(c).map((v) => v ? "1" : "0").join("")
	].join("␞");
}
var RULES = [
	{
		name: "GitHub token",
		re: /\b(?:ghp_|github_pat_|gho_|ghu_|ghs_)[A-Za-z0-9_]{12,}\b/g
	},
	{
		name: "Stripe secret",
		re: /\b(?:sk|rk)[_-](?:live|test)[_-][A-Za-z0-9]+\b/g
	},
	{
		name: "Stripe webhook secret",
		re: /\bwhsec_[A-Za-z0-9]+\b/g
	},
	{
		name: "model API key",
		re: /\bsk-[A-Za-z0-9]{16,}\b/g
	},
	{
		name: "NVIDIA API key",
		re: /\bnvapi-[A-Za-z0-9_-]{16,}\b/g
	},
	{
		name: "AWS access key",
		re: /\bAKIA[0-9A-Z]{16}\b/g
	},
	{
		name: "JWT",
		re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{8,}\b/g
	},
	{
		name: "assigned secret",
		re: /((?:password|passwd|secret|api[_-]?key|service[_-]?role(?:[_-]?key)?|token)\s*[:=]\s*)(['"])[^'"]{6,}\2/gi
	},
	{
		name: "database connection string",
		re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s'"<>]*:[^\s'"<>]*@[^\s'"<>]*/g
	},
	{
		name: "private key block",
		re: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g
	}
];
function redactSecrets(input) {
	const hits = /* @__PURE__ */ new Set();
	let text = input;
	for (const rule of RULES) text = text.replace(rule.re, () => {
		hits.add(rule.name);
		return `[redacted ${rule.name}]`;
	});
	return {
		text,
		hits: [...hits]
	};
}
function clip(value, max) {
	return String(value ?? "").slice(0, max);
}
function flagBag(value) {
	const src = value && typeof value === "object" ? value : {};
	const on = (key) => src[key] === true;
	return {
		account: on("account"),
		email: on("email"),
		payments: on("payments"),
		location: on("location"),
		health: on("health"),
		children: on("children"),
		userContent: on("userContent"),
		ads: on("ads"),
		ai: on("ai")
	};
}
function parseDocket(value) {
	if (!value || typeof value !== "object") throw new Error("Missing docket");
	const src = value;
	return {
		appName: clip(src.appName, 120),
		oneLiner: clip(src.oneLiner, 500),
		audience: clip(src.audience, 500),
		monetization: clip(src.monetization, 800),
		states: clip(src.states, 240),
		collects: flagBag(src.collects),
		code: clip(src.code, 1e5),
		schemaSql: clip(src.schemaSql, 2e4),
		policies: clip(src.policies, 2e4),
		probeNotes: clip(src.probeNotes, 8e3),
		githubUrl: clip(src.githubUrl, 300)
	};
}
var SEAT_BRIEF = {
	ceo: "You are only the chief executive. Judge whether a stranger understands the product, who it is for, and why it deserves to be published. Ignore statutes and exploit details except where they destroy trust in the product.",
	cto: "You are only the chief technology officer. Judge the Bolt codebase: structure, auth boundaries, schema drift, error handling, and whether it survives past the happy path. Bolt apps are usually Vite + React with Supabase or Bolt Database.",
	cfo: "You are only the chief financial officer. Judge runtime cost and the pricing story. Bolt’s subscription is the builder’s cost. Supabase, hosting, Stripe, and model APIs are the app’s cost. Do not invent dollar amounts. If monetization is blank, you cannot return ship.",
	security: "You are only the security checker. Hunt leaked secrets, a service role in client code, missing row level security, tables the exposure notes say an anonymous caller can read, XSS, and auth bypass. Trust exposure notes over guesses. A redaction hit means a secret-shaped string was removed before you saw the text — the secret was present.",
	legal: "You are only the US legal advisor. You are not a law firm and this is not legal advice; say that in one short clause in the summary. Judge only the policy text on the docket plus the collection toggles. If the policy text is missing or tiny, verdict is block. List the documents they still need. Do not draft a fake finished policy they could paste and ship."
};
function packet(role, docket, redactionHits) {
	const collects = Object.entries(docket.collects).filter(([, on]) => on).map(([key]) => key).join(", ");
	const desk = deskFor(role, docket).map((entry) => `- [${entry.severity}] ${entry.title}: ${entry.detail}`).join("\n");
	const focus = role === "ceo" ? `Pitch:\n${docket.oneLiner}\n\nAudience:\n${docket.audience}\n\nMoney note:\n${docket.monetization}\n\nCode excerpt:\n${docket.code.slice(0, 8e3)}` : role === "cto" ? `Code:\n${docket.code.slice(0, 3e4)}\n\nSchema:\n${docket.schemaSql.slice(0, 8e3)}` : role === "cfo" ? `Money:\n${docket.monetization}\n\nDependencies and code excerpt:\n${docket.code.slice(0, 1e4)}\n\nPolicies excerpt:\n${docket.policies.slice(0, 3e3)}` : role === "security" ? `Code:\n${docket.code.slice(0, 26e3)}\n\nSchema:\n${docket.schemaSql.slice(0, 1e4)}\n\nExposure notes:\n${docket.probeNotes.slice(0, 6e3)}\n\nRedaction hits: ${redactionHits.join(", ") || "none"}` : `Policy text:\n${docket.policies.slice(0, 16e3)}\n\nCode mentions of policy pages:\n${docket.code.slice(0, 5e3)}`;
	return [
		`Product: ${docket.appName || "(unnamed)"}`,
		`Where it will be published: ${docket.states || "United States"}`,
		`Collects: ${collects || "none marked"}`,
		`GitHub: ${docket.githubUrl || "(not connected)"}`,
		"",
		"Clerk desk check (you may sharpen these, but do not ignore a block without saying why the evidence is wrong):",
		desk || "- none",
		"",
		focus
	].join("\n");
}
function asSeverity(value) {
	return value === "block" || value === "warn" || value === "note" ? value : "note";
}
function asVerdict(value) {
	return value === "ship" || value === "fix" || value === "block" ? value : "fix";
}
function balancedJsonObjects(text) {
	const cleaned = text.replace(/<think>[\s\S]*?<\/think>/g, "").replace(/<\|?reasoning[\s\S]*?<\/?\|?(?:reasoning|think)\|?>/g, "").replace(/```(?:json)?/g, "");
	const found = [];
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
				else if (ch === "\"") inString = false;
				continue;
			}
			if (ch === "\"") inString = true;
			else if (ch === "{") depth++;
			else if (ch === "}") {
				depth--;
				if (depth === 0) {
					try {
						found.push(JSON.parse(cleaned.slice(i, j + 1)));
					} catch {}
					i = j;
					break;
				}
			}
		}
		if (found.length >= 4) break;
	}
	return found;
}
function parseReport(raw, role) {
	const trimmed = raw.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
	const start = trimmed.indexOf("{");
	const end = trimmed.lastIndexOf("}");
	let parsed = null;
	if (start >= 0 && end > start) try {
		parsed = JSON.parse(trimmed.slice(start, end + 1));
	} catch {
		parsed = null;
	}
	if (!parsed || typeof parsed !== "object" || !("verdict" in parsed)) parsed = balancedJsonObjects(trimmed).find((entry) => entry && typeof entry === "object" && "verdict" in entry) ?? null;
	if (!parsed || typeof parsed !== "object") return null;
	const src = parsed;
	const findingsIn = Array.isArray(src.findings) ? src.findings : [];
	const findings = [];
	for (const entry of findingsIn.slice(0, 5)) {
		if (!entry || typeof entry !== "object") continue;
		const row = entry;
		const title = clip(row.title, 140).trim();
		if (!title) continue;
		findings.push({
			severity: asSeverity(row.severity),
			title,
			detail: clip(row.detail, 500).trim(),
			fix: clip(row.fix, 400).trim()
		});
	}
	let verdict = asVerdict(src.verdict);
	if (findings.some((finding) => finding.severity === "block") && verdict === "ship") verdict = "block";
	const scoreNum = Number(src.score);
	return {
		role,
		verdict,
		score: Number.isFinite(scoreNum) ? Math.max(0, Math.min(100, Math.round(scoreNum))) : verdict === "ship" ? 80 : verdict === "block" ? 25 : 55,
		headline: clip(src.headline, 220).trim() || "No headline returned.",
		summary: clip(src.summary, 900).trim() || "No summary returned.",
		findings
	};
}
/**
* Resolve which AI provider to use from whatever key the platform injected.
* xAI (Grok) and NVIDIA both expose OpenAI-compatible chat endpoints, so the
* same packet and report parsing work against either.
*/
function resolveModel() {
	const xai = process.env.XAI_API_KEY;
	if (xai) return {
		apiKey: xai,
		baseUrl: "https://api.x.ai/v1",
		model: "grok-4.5"
	};
	const nvidia = process.env.NVIDIA_API_KEY;
	if (nvidia) return {
		apiKey: nvidia,
		baseUrl: "https://integrate.api.nvidia.com/v1",
		model: process.env.NVIDIA_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b"
	};
	return null;
}
async function reviewOfficerCore(role, rawDocket, config) {
	const redactedCode = redactSecrets(rawDocket.code);
	const redactedSql = redactSecrets(rawDocket.schemaSql);
	const redactedPolicies = redactSecrets(rawDocket.policies);
	const hits = [.../* @__PURE__ */ new Set([
		...redactedCode.hits,
		...redactedSql.hits,
		...redactedPolicies.hits
	])];
	const docket = {
		...rawDocket,
		code: redactedCode.text,
		schemaSql: redactedSql.text,
		policies: redactedPolicies.text
	};
	const body = {
		model: "grok-4.5",
		temperature: .2,
		max_tokens: 2400,
		messages: [{
			role: "system",
			content: `${SEAT_BRIEF[role]} Speak in plain sentences. Ground every claim in the docket: cite the exact file name or docket field a claim comes from. If the docket does not contain the evidence for a claim, either omit the claim or mark it clearly as "not verifiable from the docket". Never invent file names, statutes’ dollar thresholds, or prices. When weighing the verdict, start from the desk check findings and state in the summary what would have to change to move the verdict up one level. Return one JSON object and nothing else, with keys verdict (ship|fix|block), score (0-100), headline, summary, findings (max 5 of {severity: block|warn|note, title, detail, fix}).`
		}, {
			role: "user",
			content: packet(role, docket, hits)
		}],
		...config.baseUrl.includes("nvidia") ? { chat_template_kwargs: { enable_thinking: false } } : {}
	};
	let res;
	try {
		res = await modelFetch(body, config);
	} catch {
		return {
			ok: false,
			error: "The seat could not reach the model after repeated tries. If you are viewing the preview, the officers can only write opinions once the app is deployed. The desk check above still stands."
		};
	}
	if (!res.ok) {
		let detail = "";
		try {
			const errBody = await res.json();
			const asText = (value) => {
				if (typeof value === "string") return value;
				if (value && typeof value === "object" && typeof value.message === "string") return value.message;
				return "";
			};
			const code = asText(errBody.code);
			detail = [
				asText(errBody.error),
				asText(errBody.detail),
				asText(errBody.message),
				asText(errBody.errors?.[0])
			].filter(Boolean).join(" ");
			if (code.includes("spending-limit") || /credit|quota|insufficient/i.test(detail)) return {
				ok: false,
				error: "This seat cannot write an opinion because the model quota is used up. The desk check above still stands."
			};
			if (/410|deprecat/i.test(detail)) return {
				ok: false,
				error: "The AI provider retired the part of its service this seat called. The key works, but this endpoint no longer does — the app needs a provider update. The desk check above still stands."
			};
		} catch {}
		const cleaned = detail.replace(/\s+/g, " ").trim().slice(0, 200);
		return {
			ok: false,
			error: `The officer could not be reached (${res.status}).${cleaned ? ` The provider said: ${cleaned}` : ""} The desk check still stands.`
		};
	}
	const message = (await res.json()).choices?.[0]?.message;
	const text = message?.content ?? "";
	const report = parseReport(text, role) ?? parseReport(message?.reasoning_content ?? "", role);
	if (!report) return {
		ok: false,
		error: `The seat answered, but the clerk could not read the opinion. ${text.trim() ? `The answer started with: ${text.replace(/\s+/g, " ").trim().slice(0, 120)}` : "The answer arrived empty — the model likely spent its whole budget thinking."} Convene again.`
	};
	return {
		ok: true,
		report
	};
}
async function modelFetch(body, config) {
	let lastError = null;
	for (let attempt = 0; attempt < 2; attempt++) try {
		return await fetch(`${config.baseUrl}/chat/completions`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${config.apiKey}`,
				Accept: "application/json"
			},
			body: JSON.stringify({
				...body,
				model: config.model
			}),
			signal: AbortSignal.timeout(4e4)
		});
	} catch (err) {
		lastError = err;
		if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 900));
	}
	throw lastError;
}
var ROLE_IDS = [
	"ceo",
	"cto",
	"cfo",
	"security",
	"legal"
];
var COLLECT_FIELDS = [
	{
		key: "account",
		label: "Accounts"
	},
	{
		key: "email",
		label: "Email"
	},
	{
		key: "payments",
		label: "Payments"
	},
	{
		key: "location",
		label: "Location"
	},
	{
		key: "health",
		label: "Health"
	},
	{
		key: "children",
		label: "Under 13"
	},
	{
		key: "userContent",
		label: "User posts"
	},
	{
		key: "ads",
		label: "Ads or tracking"
	},
	{
		key: "ai",
		label: "Uses AI"
	}
];
function emptyCollects() {
	return {
		account: false,
		email: false,
		payments: false,
		location: false,
		health: false,
		children: false,
		userContent: false,
		ads: false,
		ai: false
	};
}
var DEFAULT_REPO_URL = "https://github.com/thelonghornoftexas-rgb/my-bolt-project";
function emptyDocket() {
	return {
		appName: "",
		oneLiner: "",
		audience: "",
		monetization: "",
		states: "People in the United States",
		collects: emptyCollects(),
		code: "",
		schemaSql: "",
		policies: "",
		probeNotes: "",
		githubUrl: DEFAULT_REPO_URL
	};
}
//#endregion
export { fingerprint as a, redactSecrets as c, scoreDesk as d, emptyDocket as i, resolveModel as l, ROLE_IDS as n, parseDocket as o, deskFor as r, policyGaps as s, COLLECT_FIELDS as t, reviewOfficerCore as u };
