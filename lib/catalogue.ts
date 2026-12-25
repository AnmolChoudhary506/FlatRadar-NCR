import { areas } from "./areas";
import { istDate, listings } from "./rentals";
import type { Flat } from "./model";

// Source dates have day precision. Do not imply that a person inspected the flat.
export function catalogue(today = istDate()): Flat[] {
  return listings(today).flatMap((ad): Flat[] => {
    if (!ad.monthlyRent) return [];
    const a = ad.info,
      point = areas[ad.locality],
      stamp = ad.updated + "T00:00:00.000Z";
    const floor = a?.floor?.match(/^(\d+) of (\d+) floors?$/);
    return [
      {
        id: "housing-" + ad.id,
        source: "Housing.com",
        sourceId: ad.id,
        url: ad.url,
        title: (a?.society || ad.locality) + " · 1 BHK",
        society: a?.society,
        locality: ad.locality,
        city: ad.city,
        state: "Uttar Pradesh",
        type: "Flat",
        transaction: "Rent",
        currency: "INR",
        bhk: 1,
        furnishing: "Fully furnished",
        rent: ad.monthlyRent,
        deposit: a?.deposit ?? null,
        brokerage: a?.brokerage ?? null,
        maintenance: a?.maintenance ?? null,
        area: a?.builtUp,
        areaType: "Built-up",
        floor: floor ? Number(floor[1]) : null,
        floors: floor ? Number(floor[2]) : null,
        amenities: [
          ...(a?.parking && a.parking !== "No Parking" ? ["Parking"] : []),
          ...(a?.balconies ? ["Balcony"] : []),
          ...(a?.gas === "Yes" ? ["Piped gas"] : []),
          ...(a?.gated === "Yes" ? ["Gated community"] : []),
        ],
        images: [],
        metro: a?.metro,
        km: a?.metroKm ?? null,
        coords: point ? [point[1], point[0]] : null,
        accuracy: point ? "Approximate Location" : null,
        coordinateSource: point ? "Locality reference only" : null,
        checked: stamp,
        first: stamp,
        history: [],
        sourceDate: ad.updated,
        description:
          "Source ad #" +
          ad.id +
          ". Confirm current rent, availability and charges with the advertiser.",
      },
    ];
  });
}
