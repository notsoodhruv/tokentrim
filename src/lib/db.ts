import type { WorkloadLine, WorkloadResult } from "@/engine/types";

/**
 * Storage via the Supabase (Postgres) REST API using plain fetch: no SDK, server-only (service-role key never reaches the client).
 * If SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are unset we fall back to an in-memory store so local dev and tests work.
 * The in-memory store is NOT durable on serverless; production must configure Supabase (see supabase/schema.sql).
 */
export interface StoredReport { id: string; lines: WorkloadLine[]; result: WorkloadResult; pricedAt: string; createdAt: string }
export interface StoredLead {
  reportId: string; email: string; company?: string; role?: string; spendBand?: string; kind: string;
}

const url = () => process.env.SUPABASE_URL?.replace(/\/$/, "");
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY;
export const dbConfigured = () => Boolean(url() && key());

interface Mem { reports: Map<string, StoredReport>; leads: StoredLead[]; spend: Map<string, number> }
const g = globalThis as unknown as { __tt?: Mem };
const mem: Mem = (g.__tt ??= { reports: new Map(), leads: [], spend: new Map() });

async function rest(path: string, init: RequestInit & { prefer?: string } = {}): Promise<Response> {
  const { prefer, ...rest } = init;
  return fetch(`${url()}/rest/v1/${path}`, {
    ...rest, signal: AbortSignal.timeout(8000), cache: "no-store",
    headers: { apikey: key()!, authorization: `Bearer ${key()}`, "content-type": "application/json", ...(prefer ? { prefer } : {}), ...rest.headers },
  });
}

export async function saveReport(r: StoredReport): Promise<void> {
  if (!dbConfigured()) { mem.reports.set(r.id, r); return; }
  const res = await rest("reports", { method: "POST", prefer: "return=minimal",
    body: JSON.stringify({ id: r.id, lines: r.lines, result: r.result, priced_at: r.pricedAt, created_at: r.createdAt }) });
  if (!res.ok) throw new Error(`saveReport failed: ${res.status}`);
}

export async function getReport(id: string): Promise<StoredReport | null> {
  if (!/^[a-z0-9]{8,24}$/.test(id)) return null;
  if (!dbConfigured()) return mem.reports.get(id) ?? null;
  const res = await rest(`reports?id=eq.${id}&select=id,lines,result,priced_at,created_at&limit=1`);
  if (!res.ok) return null;
  const rows = (await res.json()) as { id: string; lines: WorkloadLine[]; result: WorkloadResult; priced_at: string; created_at: string }[];
  const row = rows[0];
  return row ? { id: row.id, lines: row.lines, result: row.result, pricedAt: row.priced_at, createdAt: row.created_at } : null;
}

export async function saveLead(l: StoredLead): Promise<void> {
  if (!dbConfigured()) { mem.leads.push(l); return; }
  const res = await rest("leads?on_conflict=email_lc,report_id,kind", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal",
    body: JSON.stringify({ report_id: l.reportId, email: l.email, company: l.company ?? null, role: l.role ?? null, spend_band: l.spendBand ?? null, kind: l.kind }) });
  if (!res.ok) throw new Error(`saveLead failed: ${res.status}`);
}

/** Atomically add `amount` USD to today's LLM spend iff it stays <= cap. Returns false when the cap would be exceeded. */
export async function reserveSpend(day: string, amount: number, cap: number): Promise<boolean> {
  if (!dbConfigured()) {
    const cur = mem.spend.get(day) ?? 0;
    if (cur + amount > cap) return false;
    mem.spend.set(day, cur + amount); return true;
  }
  const res = await rest("rpc/reserve_spend", { method: "POST", body: JSON.stringify({ p_day: day, p_amount: amount, p_cap: cap }) });
  if (!res.ok) return false; // fail CLOSED: if we cannot account for spend, we do not spend
  return (await res.json()) === true;
}
