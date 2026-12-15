create table if not exists board_runs (
  id serial primary key,
  created_at timestamptz not null default now(),
  trigger text not null default 'manual',
  fingerprint text not null default '',
  app_name text not null default '',
  docket jsonb not null,
  reports jsonb not null default '[]'::jsonb
);
