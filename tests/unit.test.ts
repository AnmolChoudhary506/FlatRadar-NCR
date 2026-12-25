import { it, expect, vi } from "vitest";
import { demo } from "../app/demo/fixtures";
import { search, median, listing } from "../lib/model";
import { decode } from "../scripts/sources/import";
import { score } from "../lib/deduplication/match";
import { pull } from "../scripts/sync/service";
const a = demo()[0];
it("filters by bounds and budget", () =>
  expect(
    search(
      demo(),
      new URLSearchParams("bounds=77.4,28.5,77.42,28.52&max=19000"),
    ),
  ).toHaveLength(1));
it("checks median", () => expect(median([null, 1, 4])).toBe(2.5));
it("does not merge same society", () =>
  expect(score(a, demo()[8])).toBeLessThan(95));
it("matches unit and floor with area", () =>
  expect(
    score({ ...a, unit: "A" }, { ...a, unit: "A", source: "other" }),
  ).toBeGreaterThanOrEqual(95));
it("rejects wrong type and bad links", () => {
  for (const p of [
    { bhk: 2 },
    { title: "Studio" },
    { url: "https://example.com/" },
    { coords: [0, 0] },
    { furnishing: "Semi furnished" },
  ])
    expect(listing.safeParse({ ...a, ...p }).success).toBe(false);
});
it("normalizes imports", () =>
  expect(
    decode(JSON.stringify([{ ...a, locality: "Sec 137" }]), "test")[0].locality,
  ).toBe("Sector 137"));
it("respects denied access", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("", { status: 403 })),
  );
  await expect(pull("https://example.org")).rejects.toThrow();
  expect(fetch).toHaveBeenCalledTimes(1);
  vi.unstubAllGlobals();
});

import { listings, rentalSchema, estimate } from "../lib/rentals";
import records from "../lib/rentals.json";
it("accepts only direct housing rental links and hides stale ads", () => {
  for (const r of records) expect(rentalSchema.safeParse(r).success).toBe(true);
  expect(
    rentalSchema.safeParse({ ...rentalSchema.parse(records[0]), url: "https://housing.com/" })
      .success,
  ).toBe(false);
  expect(listings("2099-01-01")).toEqual([]);
  expect(listings("2020-01-01")).toEqual([]);
  expect(
    new Set(records.map((x) => x.url.split("/").pop()?.split("-")[0])).size,
  ).toBe(records.length);
});

it("distinguishes an unlisted fee from zero and includes deposit only once", () => {
  const base = {
    ...rentalSchema.parse(records[0]),
    monthlyRent: 15000,
    info: { deposit: 30000, brokerage: 0 },
  };
  expect(estimate(base)).toEqual({ amount: 45000, partial: true });
  expect(
    estimate({ ...base, info: { ...base.info, maintenance: 1500 } }),
  ).toEqual({ amount: 46500, partial: false });
  expect(estimate({ ...base, monthlyRent: null, info: null })).toEqual({
    amount: null,
    partial: true,
  });
  expect(
    rentalSchema.safeParse({ ...base, info: { maintenance: -1 } }).success,
  ).toBe(false);
});
