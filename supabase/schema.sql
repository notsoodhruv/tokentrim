-- Run once in the Supabase SQL editor. RLS is enabled with NO policies: the anon key can read nothing;
-- only the server (service-role key) can touch these tables.
create table if not exists reports (
  id text primary key,
  lines jsonb not null,
  result jsonb not null,
  priced_at date not null,
  created_at timestamptz not null default now()
);
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  report_id text references reports(id) on delete set null,
  email text not null,
  email_lc text generated always as (lower(email)) stored,
  company text, role text, spend_band text,
  kind text not null default 'report' check (kind in ('report','price_alert','call')),
  created_at timestamptz not null default now(),
  unique (email_lc, report_id, kind)
);
create table if not exists llm_spend (day date primary key, usd numeric not null default 0);
alter table reports enable row level security;
alter table leads enable row level security;
alter table llm_spend enable row level security;

-- Atomic daily spend cap: returns true and records the spend only if it stays within the cap.
create or replace function reserve_spend(p_day date, p_amount numeric, p_cap numeric) returns boolean
language plpgsql security definer as $$
declare ok boolean;
begin
  insert into llm_spend(day, usd) values (p_day, 0) on conflict (day) do nothing;
  update llm_spend set usd = usd + p_amount where day = p_day and usd + p_amount <= p_cap returning true into ok;
  return coalesce(ok, false);
end $$;
revoke all on function reserve_spend(date, numeric, numeric) from public, anon, authenticated;
