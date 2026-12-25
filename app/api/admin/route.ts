import { timingSafeEqual } from "node:crypto";
import { db, live } from "@/lib/database";
import { sync, ingest } from "@/scripts/sync/service";
import { z } from "zod";
const attempts = new Map<string, number>();
export async function POST(req: Request) {
  const key = process.env.ADMIN_SECRET,
    provided = Buffer.from(req.headers.get("authorization") || "");
  const minute = String(Math.floor(Date.now() / 60000));
  if (!attempts.has(minute)) attempts.clear();
  if ((attempts.get(minute) || 0) > 20)
    return new Response(null, { status: 429 });
  if (
    !live ||
    !process.env.DATABASE_URL ||
    !key ||
    key.length < 32 ||
    provided.length !== Buffer.byteLength("Bearer " + key) ||
    !timingSafeEqual(provided, Buffer.from("Bearer " + key))
  ) {
    attempts.set(minute, (attempts.get(minute) || 0) + 1);
    return new Response(null, { status: 403 });
  }
  try {
    const { action, id, b, raw, x, y, evidence } = z
      .object({
        action: z.enum([
          "read",
          "sync",
          "import",
          "toggle",
          "inactive",
          "approve",
          "reject",
          "coordinates",
          "export",
        ]),
        id: z.string().max(120).default(""),
        b: z.string().default(""),
        raw: z.string().max(3000000).default(""),
        x: z.number().min(77.28).max(77.65).optional(),
        y: z.number().min(28.32).max(28.66).optional(),
        evidence: z.string().optional(),
      })
      .parse(await req.json());
    const sql = db();
    await sql`insert into admin_audit_logs(action,target) values(${action},${id})`;
    if (action === "sync") return Response.json(await sync());
    if (action === "import") {
      if (!/^[\w-]+$/.test(id)) throw Error();
      return Response.json(await ingest(id, raw));
    }
    if (action === "inactive")
      await sql`update properties set hidden=true,status='Inactive' where id=${id}`;
    if (action === "toggle")
      await sql`update source_config set enabled=not enabled where source=${id} and source not in ('Magicbricks','Housing.com','99acres','NoBroker','Square Yards')`;
    if (action === "coordinates" && x && y && evidence)
      await sql`update properties set data=data || ${sql.json({ coords: [x, y], accuracy: "Verified building", coordinateSource: evidence })}::jsonb,point=st_setsrid(st_makepoint(${x},${y}),4326) where id=${id}`;
    if (action === "approve" || action === "reject")
      await sql.begin(async (t) => {
        const c =
          await t`update duplicate_candidates set decision=${action} where a=${id} and b=${b} and decision is null returning a`;
        if (c.length && action === "approve") {
          await t`update property_sources set property=${b} where property=${id}`;
          await t`update price_history set property=${b} where property=${id}`;
          await t`update properties set hidden=true,status='Inactive' where id=${id}`;
        }
      });
    return Response.json(
      {
        properties: await sql`select id,status,data from properties`,
        sources: await sql`select * from source_config`,
        duplicates:
          await sql`select * from duplicate_candidates where decision is null`,
        logs: await sql`select * from sync_logs order by at desc limit 100`,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "Check input, feed and database configuration" },
      { status: 400 },
    );
  }
}
