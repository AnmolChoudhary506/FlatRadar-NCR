import { parse } from "csv-parse/sync";
import { randomUUID } from "node:crypto";
import { listing, clean, places } from "../../lib/model";
export function decode(raw: string, source: string) {
  const rows: Record<string, unknown>[] = raw.trim().startsWith("[")
    ? JSON.parse(raw)
    : parse(raw, { columns: true, skip_empty_lines: true, bom: true });
  if (!Array.isArray(rows) || !rows.length) throw Error("Empty import");
  return rows.map((row) => {
    const r = { ...row };
    for (const k of Object.keys(r)) {
      if (r[k] === "") delete r[k];
      else if (
        "rent deposit area floor floors maintenance brokerage km bhk"
          .split(" ")
          .includes(k) &&
        typeof r[k] === "string"
      )
        r[k] = Number(r[k]);
      else if (
        ["images", "amenities", "coords"].includes(k) &&
        typeof r[k] === "string"
      )
        r[k] = JSON.parse(r[k]);
    }
    const now = new Date().toISOString();
    return listing.parse({
      ...r,
      locality:
        places.find((l) => clean(l) === clean(String(r.locality))) ||
        r.locality,
      source,
      id: randomUUID(),
      history: [],
      first: now,
      checked: now,
    });
  });
}
