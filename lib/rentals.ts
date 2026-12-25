import { z } from "zod";
import records from "./rentals.json";
import { cities } from "./model";

const fee = z.number().int().nonnegative().nullish();
const measure = z.number().positive().nullish();
const label = z.string().trim().min(1).max(140).nullish();
const adInfo = z
  .object({
    society: label,
    deposit: fee,
    brokerage: fee,
    negotiable: z.boolean().optional(),
    maintenance: fee,
    builtUp: measure,
    carpet: measure,
    floor: label,
    bathrooms: fee,
    balconies: fee,
    parking: label,
    availability: label,
    metro: label,
    metroKm: measure,
    facing: label,
    gas: label,
    gated: label,
  })
  .strict();

export const rentalSchema = z
  .object({
    city: z.enum(cities),
    locality: z.string().trim().min(2).max(75),
    updated: z.iso.date(),
    info: adInfo.nullish(),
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

export type RentalAd = z.infer<typeof rentalSchema>;
export function estimate(ad: RentalAd) {
  const fees = [
    ad.monthlyRent,
    ad.info?.deposit,
    ad.info?.brokerage,
    ad.info?.maintenance,
  ];
  const known = fees.filter((x): x is number => x != null);
  return {
    amount: known.length ? known.reduce((a, b) => a + b, 0) : null,
    partial: known.length !== fees.length,
  };
}
