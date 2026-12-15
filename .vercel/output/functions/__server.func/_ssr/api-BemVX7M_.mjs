import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { n as ROLE_IDS } from "./types-BNxEh3nU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-BemVX7M_.js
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
		code: clip(src.code, 28e3),
		schemaSql: clip(src.schemaSql, 14e3),
		policies: clip(src.policies, 14e3),
		probeNotes: clip(src.probeNotes, 8e3),
		githubUrl: clip(src.githubUrl, 300)
	};
}
function isRole(value) {
	return ROLE_IDS.includes(value);
}
var pullGithubRepo = createServerFn({ method: "POST" }).validator((input) => {
	if (!input || typeof input !== "object") throw new Error("Invalid request");
	const src = input;
	const url = clip(src.url, 300).trim();
	const token = clip(src.token, 280).trim();
	if (!url) throw new Error("Paste the GitHub URL Bolt synced to");
	return {
		url,
		token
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
//#endregion
export { reviewOfficer as a, pullGithubRepo as i, parseDocket as n, probeSupabase as r, createSsrRpc as t };
