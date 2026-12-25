import { z } from "zod";
export const places = [
  "18",
  "44",
  "62",
  "63",
  "74",
  "75",
  "76",
  "77",
  "78",
  "93",
  "104",
  "107",
  "110",
  "128",
  "135",
  "137",
  "142",
  "143",
  "150",
  "168",
]
  .map((n) => "Sector " + n)
  .concat(
    "Alpha I|Alpha II|Beta I|Beta II|Gamma I|Gamma II|Delta I|Delta II|Pari Chowk|Knowledge Park|Techzone|Greater Noida West|Noida Extension|Gaur City".split(
      "|",
    ),
  );
export const amenities =
  "Parking|AC|Refrigerator|Washing machine|Bed|Wardrobe|Wi-Fi|TV|Modular kitchen|Geyser|Balcony|Lift|Power backup|Security".split(
    "|",
  );
export const cities = ["Noida", "Greater Noida"] as const;
export const clean = (v: string) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace("noidaextension", "greaternoidawest")
    .replace(/^sec(\d)/, "sector$1");
const str = z.string().trim().min(1).max(500),
  cash = z.number().nonnegative().finite().nullable().default(null);
const url = z
  .url({ protocol: /^https$/ })
  .refine((v) => new URL(v).pathname.length > 1 && !new URL(v).username);
export const listing = z
  .object({
    id: str.regex(/^[a-zA-Z0-9_-]+$/),
    title: str,
    description: str.nullish(),
    city: z.enum(cities),
    locality: str,
    society: str.nullish(),
    unit: str.nullish(),
    pin: str.nullish(),
    state: z.literal("Uttar Pradesh"),
    type: z.enum(["Apartment", "Flat"]),
    bhk: z.literal(1),
    transaction: z.literal("Rent"),
    furnishing: z.literal("Fully furnished"),
    currency: z.literal("INR"),
    rent: z.number().positive(),
    area: z.number().positive().nullish(),
    areaType: str.nullish(),
    floor: z.number().int().nullish(),
    floors: cash,
    deposit: cash,
    maintenance: cash,
    brokerage: cash,
    available: z.iso.date().nullish(),
    agent: z.enum(["Owner", "Broker"]).nullish(),
    metro: str.nullish(),
    km: cash,
    amenities: z.array(str).default([]),
    images: z.array(url).default([]),
    source: str,
    sourceId: str,
    url: url.nullish(),
    coords: z
      .tuple([
        z.number().min(77.28).max(77.65),
        z.number().min(28.32).max(28.66),
      ])
      .nullish(),
    accuracy: z
      .enum(["Approximate Location", "Society Location", "Verified building"])
      .nullish(),
    coordinateSource: str.nullish(),
    first: z.iso.datetime(),
    checked: z.iso.datetime(),
    history: z.array(z.tuple([z.string(), z.number()])).default([]),
  })
  .refine((p) => !p.coords || (p.accuracy && p.coordinateSource))
  .refine(
    (p) =>
      !/(?:studio|hostel|shared|commercial|\bpg\b|1\s*rk|[2-9]\s*bhk|semi[- ]?furnished|unfurnished)/i.test(
        p.title,
      ),
  );
export type Flat = z.infer<typeof listing> & {
  sourceDate?: string;
  offers?: Flat[];
  status?: string;
};
export const money = (v?: number | null) =>
  v == null ? "Not provided" : "₹" + Math.round(v).toLocaleString("en-IN");
export function median(values: (number | null | undefined)[]) {
  const a = values.filter((n): n is number => n != null).sort((x, y) => x - y);
  return a.length
    ? (a[Math.floor(a.length / 2)] + a[Math.floor((a.length - 1) / 2)]) / 2
    : null;
}
export const costs = (p: Flat) => [
  p.rent,
  p.deposit,
  p.brokerage,
  p.maintenance,
];
export const total = (p: Flat) =>
  costs(p).reduce<number>((a, n) => a + (n ?? 0), 0);
export const sorts = [
  "Recently updated",
  "Rent ↑",
  "Rent ↓",
  "Newest first",
  "Largest area",
  "Nearest metro",
];
export function search(data: Flat[], q: URLSearchParams) {
  const s = (k: string) => q.get(k) || "",
    b = s("bounds").split(",").map(Number);
  return data
    .filter(
      (p) =>
        clean([p.locality, p.city, p.society, p.title].join(" ")).includes(
          clean(s("q")),
        ) &&
        (!s("city") || p.city === s("city")) &&
        (!s("locality") || clean(p.locality) === clean(s("locality"))) &&
        clean(p.society || "").includes(clean(s("society"))) &&
        (!s("source") || p.source === s("source")) &&
        (!s("agent") || p.agent === s("agent")) &&
        (!s("floor") || p.floor === +s("floor")) &&
        (!s("available") || (p.available && p.available <= s("available"))) &&
        (!s("since") || p.first >= s("since")) &&
        (!s("until") || p.first.slice(0, 10) <= s("until")) &&
        (!s("days") ||
          Date.now() - Date.parse(p.checked) <= +s("days") * 86400000) &&
        q.getAll("amenity").every((a) => p.amenities.includes(a)) &&
        Object.entries({
          min: p.rent,
          max: p.rent,
          minArea: p.area,
          maxArea: p.area,
          deposit: p.deposit,
          maintenance: p.maintenance,
          brokerage: p.brokerage,
          km: p.km,
        }).every(
          ([k, n]) =>
            !s(k) ||
            (n != null && (k.startsWith("min") ? n >= +s(k) : n <= +s(k))),
        ) &&
        (!s("bounds") ||
          (p.coords &&
            p.coords[0] >= b[0] &&
            p.coords[0] <= b[2] &&
            p.coords[1] >= b[1] &&
            p.coords[1] <= b[3])),
    )
    .sort(
      (a, b) =>
        [
          b.checked.localeCompare(a.checked),
          a.rent - b.rent,
          b.rent - a.rent,
          b.first.localeCompare(a.first),
          (b.area || 0) - (a.area || 0),
          (a.km ?? Infinity) - (b.km ?? Infinity),
        ][sorts.indexOf(s("sort"))] ?? b.checked.localeCompare(a.checked),
    );
}
