import { db } from "../../lib/database";
import { decode } from "../sources/import";
import { score } from "../../lib/deduplication/match";
import { z } from "zod";
export async function ingest(source: string, raw: string, snapshot = false) {
  const rows = decode(raw, source),
    sql = db();
  return sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(70212)`;
    await tx`insert into source_config values(${source},true) on conflict do nothing`;
    let added = 0,
      updated = 0;
    const existing = await tx`select id,data from properties where not hidden`;
    for (const p of rows) {
      const [prior] =
        await tx`select property,data from property_sources where source=${source} and external_id=${p.sourceId}`;
      const matches = prior
        ? []
        : existing
            .map((r) => ({ id: r.id, n: score(p, r.data) }))
            .sort((x, y) => y.n - x.n);
      const id =
        prior?.property || (matches[0]?.n >= 95 ? matches[0].id : p.id);
      const old = existing.find((r) => r.id === id);
      if (old) {
        updated++;
        p.first = old.data.first;
      } else added++;
      const offer = { ...p, id: prior?.data.id || p.id };
      p.id = id;
      const coords = p.coords;
      await tx`insert into properties(id,data,point) values(${id},${tx.json(p)},${coords ? tx`st_setsrid(st_makepoint(${coords[0]},${coords[1]}),4326)` : null}) on conflict(id) do update set data=excluded.data,point=excluded.point,status='Active'`;
      await tx`insert into property_sources values(${source},${p.sourceId},${id},${tx.json(offer)}) on conflict(source,external_id) do update set data=excluded.data`;
      if (!prior || prior.data.rent !== p.rent)
        await tx`insert into price_history(property,source,rent) values(${id},${source},${p.rent})`;
      if (!old) {
        existing.push({ id, data: p });
        for (const m of matches.filter((m) => m.n >= 40))
          await tx`insert into duplicate_candidates values(${id},${m.id},${m.n},null) on conflict do nothing`;
      }
    }
    if (snapshot)
      await tx`update properties set status=case when (data->>'checked')::timestamptz < now()-interval '30 days' then 'Inactive' when (data->>'checked')::timestamptz < now()-interval '7 days' then 'Stale' else 'Unconfirmed' end where data->>'source'=${source} and (data->>'checked')::timestamptz < ${rows[0].checked}::timestamptz and not hidden`;
    await tx`insert into sync_logs(source,ok,added,updated) values(${source},true,${added},${updated})`;
    return { source, added, updated };
  });
}
export async function pull(url: string, token?: string) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, {
        redirect: "error",
        signal: AbortSignal.timeout(12000),
        headers: token ? { Authorization: "Bearer " + token } : {},
      });
      if (r.ok) return await r.text();
      if (r.status < 500) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000 * 2 ** i));
  }
  throw Error("Feed unavailable");
}
export async function sync() {
  const sql = db(),
    feeds = z
      .array(
        z.object({
          source: z.string().regex(/^[\w-]+$/),
          url: z.url({ protocol: /^https$/ }),
          token: z.string().optional(),
        }),
      )
      .parse(JSON.parse(process.env.FEEDS_JSON || "[]"));
  let failed = 0,
    ran = 0;
  for (const f of feeds) {
    await sql`insert into source_config values(${f.source},true) on conflict do nothing`;
    if (
      !(
        await sql`select enabled from source_config where source=${f.source}`
      )[0].enabled
    )
      continue;
    ran++;
    try {
      console.log(
        JSON.stringify(
          await ingest(f.source, await pull(f.url, f.token), true),
        ),
      );
    } catch {
      failed++;
      await sql`insert into sync_logs(source,ok) values(${f.source},false)`;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return { failed, ran };
}
