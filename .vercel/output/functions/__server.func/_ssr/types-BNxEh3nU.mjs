//#region node_modules/.nitro/vite/services/ssr/assets/types-BNxEh3nU.js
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
		githubUrl: ""
	};
}
//#endregion
export { ROLE_IDS as n, emptyDocket as r, COLLECT_FIELDS as t };
