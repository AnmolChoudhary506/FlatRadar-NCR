import postgres from "postgres";
import { catalogue } from "../catalogue";
import type { Flat } from "../model";
export const live = process.env.DATA_MODE === "production";
let pool: ReturnType<typeof postgres>;
export function db() {
  if (!live || !process.env.DATABASE_URL)
    throw Error("Database not configured");
  return (pool ??= postgres(process.env.DATABASE_URL, {
    ssl: "verify-full",
    prepare: false,
    max: 3,
    idle_timeout: 5,
    connect_timeout: 8,
  }));
}
export async function read(bounds?: number[]) {
  if (!live) return { data: catalogue(), directory: true, logs: [] };
  if (!process.env.DATABASE_URL)
    return { data: [], directory: false, logs: [] };
  const sql = db();
  const rows =
    await sql`select p.data - 'unit' as flat, (select jsonb_agg(s.data - 'unit') from property_sources s where s.property=p.id and (s.source<>p.data->>'source' or s.external_id<>p.data->>'sourceId')) offers,(select jsonb_agg(jsonb_build_array(h.at,h.rent) order by h.at) from price_history h where h.property=p.id) history from properties p where not hidden and status='Active' ${bounds ? sql`and point && st_makeenvelope(${bounds[0]},${bounds[1]},${bounds[2]},${bounds[3]},4326)` : sql``} order by data->>'checked' desc`;
  const logs =
    await sql`select source,at::text,ok,added,updated from sync_logs order by at desc limit 100`;
  return {
    data: rows.map(
      (r) =>
        ({
          ...r.flat,
          offers: r.offers || [],
          history: r.history || [],
        }) as Flat,
    ),
    directory: false,
    logs: logs.map((r) => ({
      source: String(r.source),
      at: String(r.at),
      ok: Boolean(r.ok),
      added: Number(r.added),
      updated: Number(r.updated),
    })),
  };
}
