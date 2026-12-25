import { read } from "@/lib/database";
import { search, median } from "@/lib/model";
import { z } from "zod";
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const check = z
    .object({
      page: z.coerce.number().int().positive().default(1),
      bounds: z
        .string()
        .transform((s) => s.split(",").map(Number))
        .pipe(z.array(z.number()).length(4))
        .optional(),
      id: z.string().max(200).optional(),
    })
    .safeParse(Object.fromEntries(q));
  if (!check.success)
    return Response.json({ error: "Invalid query" }, { status: 400 });
  try {
    const { page, bounds, id } = check.data,
      { data, logs, demo } = await read(bounds),
      items = search(data, q).filter(
        (p) => !id || id.split(",").includes(p.id),
      );
    return Response.json(
      {
        demo,
        logs,
        total: items.length,
        median: median(items.map((p) => p.rent)),
        properties: items.slice((page - 1) * 20, page * 20),
      },
      { headers: { "Cache-Control": "public,s-maxage=60" } },
    );
  } catch {
    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }
}
