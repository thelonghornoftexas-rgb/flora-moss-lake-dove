import type { Docket } from "@/lib/shiproom/types";
import { emptyDocket } from "@/lib/shiproom/types";

/** A fictional Bolt app with deliberate holes, so the board has something to read. */
export function sampleDocket(): Docket {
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
    ai: true,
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
