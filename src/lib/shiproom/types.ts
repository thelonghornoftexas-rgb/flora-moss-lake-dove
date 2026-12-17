export const ROLE_IDS = ["ceo", "cto", "cfo", "security", "legal"] as const;

export type RoleId = (typeof ROLE_IDS)[number];

export type Severity = "block" | "warn" | "note";

export type Verdict = "ship" | "fix" | "block";

export type Collects = {
  account: boolean;
  email: boolean;
  payments: boolean;
  location: boolean;
  health: boolean;
  children: boolean;
  userContent: boolean;
  ads: boolean;
  ai: boolean;
};

export type Docket = {
  appName: string;
  oneLiner: string;
  audience: string;
  monetization: string;
  states: string;
  collects: Collects;
  code: string;
  schemaSql: string;
  policies: string;
  probeNotes: string;
  githubUrl: string;
};

export type Finding = {
  severity: Severity;
  title: string;
  detail: string;
  fix: string;
};

export type OfficerReport = {
  role: RoleId;
  verdict: Verdict;
  score: number;
  headline: string;
  summary: string;
  findings: Finding[];
};

export type DeskItem = {
  severity: Severity;
  title: string;
  detail: string;
};

export type PolicyGap = {
  name: string;
  status: "missing" | "thin" | "present";
  why: string;
};

export const COLLECT_FIELDS: { key: keyof Collects; label: string }[] = [
  { key: "account", label: "Accounts" },
  { key: "email", label: "Email" },
  { key: "payments", label: "Payments" },
  { key: "location", label: "Location" },
  { key: "health", label: "Health" },
  { key: "children", label: "Under 13" },
  { key: "userContent", label: "User posts" },
  { key: "ads", label: "Ads or tracking" },
  { key: "ai", label: "Uses AI" },
];

export function emptyCollects(): Collects {
  return {
    account: false,
    email: false,
    payments: false,
    location: false,
    health: false,
    children: false,
    userContent: false,
    ads: false,
    ai: false,
  };
}

export const DEFAULT_REPO_URL = "https://github.com/thelonghornoftexas-rgb/my-bolt-project";

export function emptyDocket(): Docket {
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
    githubUrl: DEFAULT_REPO_URL,
  };
}
