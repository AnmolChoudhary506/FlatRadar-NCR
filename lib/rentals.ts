import { z } from "zod";
import records from "./rentals.json";
import { cities } from "./model";

export const rentalSchema = z
  .object({
    city: z.enum(cities),
    locality: z.string().trim().min(2).max(75),
    updated: z.iso.date(),
    monthlyRent: z.number().int().positive().nullish(),
    url: z
      .string()
      .regex(
        /^https:\/\/housing\.com\/rent\/\d+-\d+-sqft-1-bhk-apartment-on-rent-in-[a-z0-9-]*noida(?:-v\d+)?$/,
      ),
  })
  .strict();
export function listings(today: string) {
  const ids = new Set<string>();
  return records
    .flatMap((r) => {
      const parsed = rentalSchema.safeParse(r);
      if (!parsed.success) return [];
      const id = r.url.split("/").pop()!.split("-")[0];
      const age = (Date.parse(today) - Date.parse(r.updated)) / 86400000;
      if (ids.has(id) || age < 0 || age > 21) return [];
      ids.add(id);
      return [{ ...parsed.data, id }];
    })
    .sort((a, b) => b.updated.localeCompare(a.updated));
}
export function istDate() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}
