import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import * as Tabs from "@radix-ui/react-tabs";
import { Compass, Cpu, Landmark, Scale, Shield } from "lucide-react";
import { probeSupabase, pullGithubRepo, reviewOfficer, TARGET_REPO_URL } from "@/lib/shiproom/api";
import { deleteRun, getRun, listRuns, saveRun, type RunRow } from "@/lib/shiproom/runs";
import { deskFor, fingerprint, policyGaps, scoreDesk } from "@/lib/shiproom/desk";
import { OFFICERS } from "@/lib/shiproom/officers";
import { sampleDocket } from "@/lib/shiproom/sample";
import {
  COLLECT_FIELDS,
  emptyDocket,
  type Docket,
  type OfficerReport,
  type RoleId,
  type Severity,
  type Verdict,
} from "@/lib/shiproom/types";

const STORE_KEY = "shiproom-docket-v1";
const AUTOPILOT_KEY = "shiproom-autopilot-v1";
const AUTOPILOT_INTERVAL_MS = 6 * 60 * 60 * 1000;

type Slot =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; report: OfficerReport };

type Hearing = {
  fingerprint: string;
  slots: Record<RoleId, Slot>;
};

const ICONS = {
  ceo: Compass,
  cto: Cpu,
  cfo: Landmark,
  security: Shield,
  legal: Scale,
} as const;

const fieldClass =
  "w-full rounded-sm border border-line bg-elevated px-3 py-2.5 text-sm text-ink placeholder:text-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function idleSlots(): Record<RoleId, Slot> {
  return { ceo: { state: "idle" }, cto: { state: "idle" }, cfo: { state: "idle" }, security: { state: "idle" }, legal: { state: "idle" } };
}

function severityClass(severity: Severity): string {
  if (severity === "block") return "text-block";
  if (severity === "warn") return "text-fix";
  return "text-muted";
}

function severityLabel(severity: Severity): string {
  if (severity === "block") return "Block";
  if (severity === "warn") return "Fix";
  return "Note";
}

function verdictLabel(verdict: Verdict): string {
  if (verdict === "ship") return "Ship";
  if (verdict === "block") return "Hold";
  return "Fix first";
}

function verdictClass(verdict: Verdict): string {
  if (verdict === "ship") return "text-ship";
  if (verdict === "block") return "text-block";
  return "text-fix";
}

export function ShiproomApp() {
  const pullRepo = useServerFn(pullGithubRepo);
  const probeDb = useServerFn(probeSupabase);
  const askOfficer = useServerFn(reviewOfficer);
  const writeRun = useServerFn(saveRun);
  const readRuns = useServerFn(listRuns);
  const readRun = useServerFn(getRun);
  const dropRun = useServerFn(deleteRun);

  const [docket, setDocket] = useState<Docket>(emptyDocket);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState("wire");
  const [projectUrl, setProjectUrl] = useState("");
  const [anonKey, setAnonKey] = useState("");
  const [pullNote, setPullNote] = useState("");
  const [probeNote, setProbeNote] = useState("");
  const [busy, setBusy] = useState<"pull" | "probe" | null>(null);
  const [hearing, setHearing] = useState<Hearing>({ fingerprint: "", slots: idleSlots() });
  const [history, setHistory] = useState<RunRow[]>([]);
  const [historyNote, setHistoryNote] = useState("");
  const [autopilot, setAutopilot] = useState(false);
  const generation = useRef(0);
  const conveneRef = useRef<() => void>(() => {});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { docket?: Docket; hearing?: Hearing };
        if (saved.docket?.collects) setDocket({ ...emptyDocket(), ...saved.docket, collects: { ...emptyDocket().collects, ...saved.docket.collects } });
        if (saved.hearing?.slots) setHearing(saved.hearing);
      }
    } catch {
      /* ignore a bad snapshot */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORE_KEY, JSON.stringify({ docket, hearing }));
  }, [docket, hearing, hydrated]);

  useEffect(() => {
    try {
      setAutopilot(localStorage.getItem(AUTOPILOT_KEY) === "on");
    } catch {
      /* default off */
    }
  }, []);

  useEffect(() => {
    if (!autopilot) return;
    const tick = () => {
      conveneRef.current();
    };
    const id = window.setInterval(tick, AUTOPILOT_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [autopilot]);

  const refreshHistory = useMemo(() => {
    return async () => {
      try {
        const result = await readRuns();
        if (result.ok) {
          setHistory(result.runs);
          setHistoryNote("");
        } else {
          setHistoryNote(result.error);
        }
      } catch {
        setHistoryNote("The hearing history could not be read.");
      }
    };
  }, [readRuns]);

  useEffect(() => {
    if (!hydrated) return;
    void refreshHistory();
  }, [hydrated, refreshHistory]);

  const caughtUp = useRef(false);
  useEffect(() => {
    if (!hydrated || !autopilot || caughtUp.current) return;
    const lastAuto = history.find((run) => run.trigger === "auto");
    const due = !lastAuto || Date.now() - new Date(lastAuto.createdAt).getTime() > AUTOPILOT_INTERVAL_MS;
    if (!due) return;
    caughtUp.current = true;
    conveneRef.current();
  }, [autopilot, history, hydrated]);

  const desks = useMemo(() => {
    return {
      ceo: deskFor("ceo", docket),
      cto: deskFor("cto", docket),
      cfo: deskFor("cfo", docket),
      security: deskFor("security", docket),
      legal: deskFor("legal", docket),
    };
  }, [docket]);

  const currentPrint = fingerprint(docket);
  const stale = OFFICERS.some((officer) => hearing.slots[officer.id].state === "ready") && hearing.fingerprint !== currentPrint;
  const reading = OFFICERS.some((officer) => hearing.slots[officer.id].state === "loading");
  const sample = docket.probeNotes.includes("sample notes");

  function patch(partial: Partial<Docket>) {
    setDocket((prev) => ({ ...prev, ...partial }));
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
      patch({ code: result.code, githubUrl: TARGET_REPO_URL });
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
      const result = await probeDb({ data: { projectUrl, anonKey } });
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

  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    const parts: string[] = [];
    const names: string[] = [];
    for (const file of Array.from(list).slice(0, 40)) {
      if (file.size > 180_000) continue;
      const rel = file.webkitRelativePath || file.name;
      if (rel.includes("node_modules") || rel.includes("/dist/")) continue;
      if (!/\.(tsx?|jsx?|sql|md|json|css|html|txt|vue|prisma|mjs|cjs)$/i.test(rel) && !rel.includes(".env")) continue;
      const text = await file.text();
      names.push(rel);
      parts.push(`// FILE: ${rel}\n${text.slice(0, 12000)}`);
    }
    if (!parts.length) {
      setPullNote("None of those files look like source. Drop the project folder, not node_modules.");
      return;
    }
    patch({ code: parts.join("\n\n") });
    setPullNote(`Read ${names.length} files in the browser. They upload only when you convene the board.`);
    setTab("code");
  }

  async function convene(trigger: "manual" | "auto" = "manual") {
    const print = fingerprint(docket);
    const snapshot = docket;
    const id = ++generation.current;
    const next = idleSlots();
    for (const officer of OFFICERS) next[officer.id] = { state: "loading" };
    setHearing({ fingerprint: print, slots: next });
    document.getElementById("board")?.scrollIntoView({ behavior: "smooth", block: "start" });
    const settled = await Promise.all(
      OFFICERS.map(async (officer) => {
        let slot: Slot;
        try {
          const result = await askOfficer({ data: { role: officer.id, docket: snapshot } });
          slot = result.ok ? { state: "ready", report: result.report } : { state: "error", message: result.error };
        } catch {
          slot = {
            state: "error",
            message: "The seat could not be reached. If you are in the preview, the officers can only write opinions once the app is deployed. The desk check above still stands.",
          };
        }
        if (generation.current !== id) return null;
        setHearing((prev) => ({
          fingerprint: print,
          slots: { ...prev.slots, [officer.id]: slot },
        }));
        return slot.state === "ready" ? slot.report : null;
      }),
    );
    if (generation.current !== id) return;
    const reports = settled.filter((report): report is OfficerReport => report !== null);
    if (!reports.length) return;
    try {
      await writeRun({ data: { trigger, fingerprint: print, docket: snapshot, reports } });
      await refreshHistory();
    } catch {
      /* history stays as it was */
    }
  }

  conveneRef.current = () => void convene("auto");

  async function onAutopilot(next: boolean) {
    setAutopilot(next);
    try {
      localStorage.setItem(AUTOPILOT_KEY, next ? "on" : "off");
    } catch {
      /* toggle still works for the session */
    }
  }

  async function onOpenRun(id: number) {
    try {
      const result = await readRun({ data: { id } });
      if (!result.ok) {
        setHistoryNote(result.error);
        return;
      }
      setDocket(result.run.docket);
      setHearing({
        fingerprint: result.run.fingerprint,
        slots: Object.fromEntries(
          OFFICERS.map((officer) => {
            const report = result.run.reports.find((entry) => entry.role === officer.id);
            return [officer.id, report ? { state: "ready" as const, report } : { state: "idle" as const }];
          }),
        ) as Record<RoleId, Slot>,
      });
      setTab("brief");
      document.getElementById("board")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setHistoryNote("That hearing could not be opened.");
    }
  }

  async function onDeleteRun(id: number) {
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

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-line bg-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="font-display text-xl leading-none text-ink">Shiproom</p>
            <p className="text-xs text-muted">Five separate readings of one Bolt app</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border border-line bg-elevated px-3 text-sm text-ink">
              <input type="checkbox" checked={autopilot} onChange={(event) => void onAutopilot(event.target.checked)} />
              Autopilot
            </label>
            <button
              type="button"
              onClick={() => void convene("manual")}
              disabled={reading}
              className="min-h-11 rounded-sm bg-accent px-4 text-sm font-medium text-accent-fg transition-opacity duration-150 ease-out disabled:opacity-50"
            >
              {reading ? "The board is reading" : "Convene the board"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start">
        <section className="lg:sticky lg:top-20">
          <p className="text-xs font-medium uppercase tracking-wide text-subtle">Docket</p>
          <h1 className="mt-2 font-display text-2xl leading-tight text-ink">What Bolt will not hand over by itself.</h1>
          <p className="mt-3 text-sm text-muted">
            Bolt has no switch that lets an outside reviewer log into your project. You connect the codebase through GitHub or a file drop, and the database through a schema paste plus an optional anon-key check.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-11 rounded-sm border border-line bg-elevated px-3 text-sm text-ink"
              onClick={() => {
                setDocket(sampleDocket());
                setHearing({ fingerprint: "", slots: idleSlots() });
                setTab("brief");
                setPullNote("");
                setProbeNote("");
              }}
            >
              Load a flawed sample
            </button>
            <button
              type="button"
              className="min-h-11 rounded-sm px-3 text-sm text-muted"
              onClick={() => {
                setDocket(emptyDocket());
                setHearing({ fingerprint: "", slots: idleSlots() });
                setAnonKey("");
                setProjectUrl("");
                setPullNote("");
                setProbeNote("");
                setTab("wire");
              }}
            >
              Clear docket
            </button>
          </div>

          {sample ? (
            <p className="mt-4 rounded-xl border border-line bg-wash px-4 py-3 text-sm text-ink">
              Sample docket. Pocket Pantry is fictional, with holes left on purpose. It is not your Bolt project.
            </p>
          ) : null}

          <Tabs.Root value={tab} onValueChange={setTab} className="mt-5">
            <Tabs.List aria-label="Docket sections" className="flex gap-1 overflow-x-auto border-b border-line">
              {[
                ["wire", "Connect"],
                ["brief", "Brief"],
                ["code", "Code"],
                ["database", "Database"],
                ["policies", "Policies"],
                ["history", "History"],
              ].map(([id, label]) => (
                <Tabs.Trigger
                  key={id}
                  value={id}
                  className="min-h-11 shrink-0 border-b-2 border-transparent px-3 text-sm text-muted data-[state=active]:border-accent data-[state=active]:text-ink"
                >
                  {label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>

            <Tabs.Content value="wire" className="pt-4">
              <WireSteps />
            </Tabs.Content>

            <Tabs.Content value="brief" className="space-y-3 pt-4">
              <Field label="App name" value={docket.appName} onChange={(appName) => patch({ appName })} placeholder="Pocket Pantry" />
              <Area label="One line" value={docket.oneLiner} onChange={(oneLiner) => patch({ oneLiner })} placeholder="Who it is for, and what changes for them." />
              <Area label="Audience" value={docket.audience} onChange={(audience) => patch({ audience })} placeholder="Adults in the US. Not children." />
              <Area label="Money" value={docket.monetization} onChange={(monetization) => patch({ monetization })} placeholder="Free, or $6/month. Say if refunds exist." />
              <Field label="Where you will publish" value={docket.states} onChange={(states) => patch({ states })} placeholder="United States" />
              <fieldset>
                <legend className="text-sm font-medium text-ink">What the app collects</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {COLLECT_FIELDS.map((entry) => (
                    <label key={entry.key} className="flex min-h-11 items-center gap-2 rounded-sm border border-line bg-elevated px-3 text-sm">
                      <input
                        type="checkbox"
                        checked={docket.collects[entry.key]}
                        onChange={(event) =>
                          patch({ collects: { ...docket.collects, [entry.key]: event.target.checked } })
                        }
                      />
                      {entry.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </Tabs.Content>

            <Tabs.Content value="code" className="space-y-3 pt-4">
              <div className="rounded-sm border border-line bg-wash px-3 py-2.5">
                <p className="text-xs font-medium uppercase tracking-wide text-subtle">Connected repository</p>
                <p className="mt-1 break-all font-mono text-sm text-ink">{TARGET_REPO_URL}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={onPull} disabled={busy === "pull"} className="min-h-11 rounded-sm bg-accent px-4 text-sm font-medium text-accent-fg disabled:opacity-50">
                  {busy === "pull" ? "Pulling" : "Pull repository"}
                </button>
                <label className="inline-flex min-h-11 cursor-pointer items-center rounded-sm border border-line bg-elevated px-4 text-sm">
                  Drop a folder
                  <input
                    className="sr-only"
                    type="file"
                    multiple
                    onChange={(event) => {
                      void onFiles(event.target.files);
                      event.target.value = "";
                    }}
                    {...{ webkitdirectory: "", directory: "" }}
                  />
                </label>
              </div>
              {pullNote ? <p className="text-sm text-muted">{pullNote}</p> : null}
              <Area
                label="Source on the docket"
                value={docket.code}
                onChange={(code) => patch({ code })}
                placeholder={"// FILE: src/App.tsx\nPaste from Bolt’s code panel, or pull GitHub."}
                tall
              />
              <p className="text-xs text-subtle">{docket.code.length.toLocaleString()} characters. Secrets are stripped before a model sees them.</p>
            </Tabs.Content>

            <Tabs.Content value="database" className="space-y-3 pt-4">
              <p className="text-sm text-muted">
                Paste migrations and the policy query. The live check uses only the public anon key. A database password or service role key will be refused.
              </p>
              <Field label="Supabase project URL" value={projectUrl} onChange={setProjectUrl} placeholder="https://abcdef.supabase.co" />
              <Field label="Anon public key" value={anonKey} onChange={setAnonKey} placeholder="Not saved. Never the service role." secret />
              <button type="button" onClick={onProbe} disabled={busy === "probe"} className="min-h-11 rounded-sm bg-accent px-4 text-sm font-medium text-accent-fg disabled:opacity-50">
                {busy === "probe" ? "Checking" : "Check what strangers can read"}
              </button>
              {probeNote ? <p className="text-sm text-muted">{probeNote}</p> : null}
              <Area label="Schema and policies" value={docket.schemaSql} onChange={(schemaSql) => patch({ schemaSql })} placeholder="CREATE TABLE … and the pg_policies result." tall />
              <Area label="Exposure notes" value={docket.probeNotes} onChange={(probeNotes) => patch({ probeNotes })} placeholder="Filled by the check above, or paste a description of your policies." />
            </Tabs.Content>

            <Tabs.Content value="policies" className="space-y-3 pt-4">
              <p className="text-sm text-muted">
                Paste the privacy policy and terms the app shows today. If Bolt never wrote them, leave this empty. The legal seat treats silence as missing documents, not as a pass.
              </p>
              <Area label="Privacy policy, terms, refunds" value={docket.policies} onChange={(policies) => patch({ policies })} placeholder="Paste the real text. An outline is not enough to publish." tall />
            </Tabs.Content>

            <Tabs.Content value="history" className="space-y-3 pt-4">
              <p className="text-sm text-muted">
                Every hearing is saved here with its verdicts. Autopilot re-convenes the board every six hours while this page is open.
              </p>
              {historyNote ? <p className="text-sm text-block">{historyNote}</p> : null}
              {!history.length && !historyNote ? <p className="text-sm text-subtle">No hearings saved yet.</p> : null}
              <ol className="space-y-2">
                {history.map((run) => (
                  <li key={run.id} className="rounded-sm border border-line bg-elevated p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-ink">
                          {run.appName || "Unnamed app"}
                          <span className="ml-2 font-mono text-xs text-subtle">
                            {new Date(run.createdAt).toLocaleString()} · {run.trigger === "auto" ? "autopilot" : "manual"}
                          </span>
                        </p>
                        <p className="text-xs text-muted">
                          {run.reports.length ? run.reports.map((report) => `${report.role}: ${report.verdict}`).join(" · ") : "No seat answered."}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => void onOpenRun(run.id)} className="min-h-9 rounded-sm border border-line bg-paper px-3 text-xs text-ink">
                          Open
                        </button>
                        <button type="button" onClick={() => void onDeleteRun(run.id)} className="min-h-9 rounded-sm border border-line bg-paper px-3 text-xs text-block">
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </Tabs.Content>
          </Tabs.Root>
        </section>

        <section id="board" className="scroll-mt-20">
          <div className="rounded-xl border border-line bg-elevated p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-subtle">The board</p>
            <h2 className="mt-1 font-display text-xl text-ink">{banner.title}</h2>
            <p className="mt-2 text-sm text-muted">{banner.detail}</p>
            {stale ? (
              <p className="mt-3 text-sm text-fix">The docket changed after this hearing. Convene again before you trust it.</p>
            ) : null}
          </div>

          <ol className="mt-4 space-y-3">
            {OFFICERS.map((officer) => (
              <Seat
                key={officer.id}
                officerId={officer.id}
                slot={hearing.slots[officer.id]}
                deskScore={scoreDesk(desks[officer.id])}
                desk={desks[officer.id]}
                gaps={officer.id === "legal" ? policyGaps(docket) : null}
              />
            ))}
          </ol>

          <p className="mt-6 text-xs leading-relaxed text-subtle">
            Each seat is a separate reading. The desk lines are fixed checks and do not call a model. Security is not a penetration test. The legal seat is not a lawyer and not legal advice. Have a US attorney read anything you actually publish. GitHub tokens and Supabase keys are used for the one action you press and are not written into the docket.
          </p>
        </section>
      </main>
    </div>
  );
}

function boardBanner(
  docket: Docket,
  desks: Record<RoleId, { severity: Severity }[]>,
  hearing: Hearing,
  reading: boolean,
): { title: string; detail: string } {
  if (reading) {
    return {
      title: "The board is in session.",
      detail: `${docket.appName || "Your project"} is on the table. All five officers are reading it now; opinions appear seat by seat as each finishes.`,
    };
  }
  const reports = OFFICERS.map((officer) => hearing.slots[officer.id]).filter((slot) => slot.state === "ready");
  const started =
    docket.appName.trim().length > 1 ||
    docket.oneLiner.trim().length > 12 ||
    docket.code.trim().length > 40 ||
    docket.schemaSql.trim().length > 40 ||
    docket.policies.trim().length > 40;
  const hardDesk =
    started &&
    (["security", "legal"] as const).some((role) => desks[role].some((entry) => entry.severity === "block"));
  const anyBlock = reports.some((slot) => slot.state === "ready" && slot.report.verdict === "block") || hardDesk;
  const anyFix = reports.some((slot) => slot.state === "ready" && slot.report.verdict === "fix");
  if (reports.length === 5 && !anyBlock && !anyFix) {
    return {
      title: "No seat is holding the launch.",
      detail: "That is a hearing, not a clearance. A lawyer should still read the policies, and you should rotate anything the security seat called a secret.",
    };
  }
  if (reports.length > 0 && anyBlock) {
    return {
      title: "Do not publish yet.",
      detail: `${docket.appName || "This app"} has a hold from the desk or from a seat. Read security and the US legal seat before the others.`,
    };
  }
  if (reports.length > 0 && anyFix) {
    return {
      title: "Fix, then reconvene.",
      detail: "Nothing is an outright hold, but at least one seat wants a change before people in the United States see it.",
    };
  }
  if (hardDesk) {
    return {
      title: "The desk would already stop a launch.",
      detail: "Convene the board for the written opinions. Security and legal blocks do not wait on a model.",
    };
  }
  return {
    title: "The seats are empty.",
    detail: "Fill the docket from your Bolt project, then convene. The sample is a fictional app you can practice on.",
  };
}

function WireSteps() {
  const steps = [
    {
      n: "01",
      title: "Codebase, from Bolt to GitHub",
      body: "The board is already wired to one repository: my-bolt-project. Press Pull repository on the Code tab and Shiproom reads its files straight from GitHub. If the repo is private, open it on GitHub and set it to public for the review — no token needed.",
    },
    {
      n: "02",
      title: "Or drop the files Bolt is showing you",
      body: "If you have not connected GitHub, open Bolt’s code panel and copy the important files, or unzip an export and use Drop a folder. Include package.json, src, and supabase/migrations. Skip node_modules.",
    },
    {
      n: "03",
      title: "Database, without handing over the password",
      body: "Bolt uses its built-in database or Supabase. The database icon at the top of Bolt opens it. Supabase itself is linked once under project settings, Applications. Do not paste the database password or the service role. In the SQL editor, run the policy query below and paste the result with your CREATE TABLE or migration files.",
    },
    {
      n: "04",
      title: "Optional: what a stranger can already read",
      body: "On the Database tab, paste the Supabase URL (https://….supabase.co) and the anon public key from Project Settings → API. Shiproom asks the public API which tables return a row with no logged-in user. It keeps column names only, then forgets the key. If a table of emails comes back, security will hold the launch.",
    },
  ];
  return (
    <div className="space-y-4">
      <ol className="space-y-4">
        {steps.map((step) => (
          <li key={step.n} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3">
            <span className="font-mono text-xs text-subtle">{step.n}</span>
            <div>
              <h3 className="text-sm font-medium text-ink">{step.title}</h3>
              <p className="mt-1 text-sm text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <pre className="overflow-x-auto rounded-md bg-wash p-3 font-mono text-xs leading-relaxed text-ink">{`select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public';`}</pre>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  secret,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  secret?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <input
        className={`${fieldClass} mt-1 font-normal`}
        value={value}
        placeholder={placeholder}
        type={secret ? "password" : "text"}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function Area({
  label,
  value,
  onChange,
  placeholder,
  tall,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  tall?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <textarea
        className={`${fieldClass} mt-1 font-normal ${tall ? "min-h-48" : "min-h-24"}`}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

const WORK_LINES = [
  "Reading the docket…",
  "Going through the source files…",
  "Checking the schema…",
  "Comparing notes with the desk…",
  "Drafting the opinion…",
] as const;

function WorkingLines({ offset }: { offset: number }) {
  const lines = WORK_LINES.map((line, index) => {
    const shifted = WORK_LINES[(index + offset) % WORK_LINES.length] ?? "";
    return shifted || line;
  });
  return (
    <ul className="space-y-1.5">
      {lines.map((line, index) => (
        <li
          key={line}
          className={`pending-label flex items-center gap-2 text-sm ${index === 0 ? "text-ink" : "text-subtle"}`}
          style={index > 0 ? { animationDelay: `${index * 220}ms` } : undefined}
        >
          <span className={`work-dot inline-block size-1.5 shrink-0 rounded-full ${index === 0 ? "bg-accent" : "bg-line"}`} />
          {line}
        </li>
      ))}
    </ul>
  );
}

function Seat({
  officerId,
  slot,
  desk,
  deskScore,
  gaps,
}: {
  officerId: RoleId;
  slot: Slot;
  desk: { severity: Severity; title: string; detail: string }[];
  deskScore: number;
  gaps: ReturnType<typeof policyGaps> | null;
}) {
  const officer = OFFICERS.find((entry) => entry.id === officerId)!;
  const Icon = ICONS[officerId];
  return (
    <li className="rounded-xl border border-line bg-elevated p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          <Icon className="mt-0.5 size-4 shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
          <div>
            <p className="font-mono text-xs text-subtle">{officer.seat}</p>
            <h3 className="text-sm font-medium text-ink">{officer.title}</h3>
            <p className="mt-1 text-sm text-muted">{officer.mandate}</p>
          </div>
        </div>
        <p className="shrink-0 text-right">
          <span className="block font-mono text-xs text-subtle">Desk</span>
          <span className="font-mono text-lg tabular-nums text-ink">{deskScore}</span>
        </p>
      </div>

      <ul className="mt-4 space-y-2">
        {desk.map((entry) => (
          <li key={entry.title} className="text-sm">
            <span className={`font-medium ${severityClass(entry.severity)}`}>{severityLabel(entry.severity)}</span>
            <span className="text-ink"> {entry.title}. </span>
            <span className="text-muted">{entry.detail}</span>
          </li>
        ))}
      </ul>

      {gaps ? (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {gaps.map((gap) => (
            <li key={gap.name} className="rounded-sm bg-wash px-3 py-2">
              <p className="text-sm text-ink">
                <span className={gap.status === "present" ? "text-ship" : gap.status === "thin" ? "text-fix" : "text-block"}>
                  {gap.status === "present" ? "Present" : gap.status === "thin" ? "Thin" : "Missing"}
                </span>{" "}
                {gap.name}
              </p>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-4 border-t border-line pt-4">
        {slot.state === "idle" ? <p className="text-sm text-subtle">Not convened.</p> : null}
        {slot.state === "loading" ? <WorkingLines offset={OFFICERS.findIndex((entry) => entry.id === officerId)} /> : null}
        {slot.state === "error" ? <p className="text-sm text-block">{slot.message}</p> : null}
        {slot.state === "ready" ? (
          <div className="seat-in">
            <p className={`text-sm font-medium ${verdictClass(slot.report.verdict)}`}>
              {verdictLabel(slot.report.verdict)}
              <span className="ml-2 font-mono tabular-nums text-ink">{slot.report.score}</span>
            </p>
            <p className="mt-1 text-sm font-medium text-ink">{slot.report.headline}</p>
            <p className="mt-2 text-sm text-muted">{slot.report.summary}</p>
            {slot.report.findings.length ? (
              <ul className="mt-3 space-y-3">
                {slot.report.findings.map((finding) => (
                  <li key={finding.title}>
                    <p className="text-sm text-ink">
                      <span className={`font-medium ${severityClass(finding.severity)}`}>{severityLabel(finding.severity)}</span>{" "}
                      {finding.title}
                    </p>
                    <p className="text-sm text-muted">{finding.detail}</p>
                    {finding.fix ? <p className="text-sm text-ink">Do this: {finding.fix}</p> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}
