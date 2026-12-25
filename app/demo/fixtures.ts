import { listing, amenities, type Flat } from "../../lib/model";
const sectors: [string, number, number][] = [
  ["Sector 137", 77.4105, 28.509],
  ["Sector 75", 77.3807, 28.576],
  ["Pari Chowk", 77.5105, 28.465],
  ["Sector 62", 77.364, 28.627],
  ["Sector 76", 77.384, 28.571],
  ["Gaur City", 77.431, 28.607],
  ["Sector 150", 77.478, 28.423],
  ["Alpha I", 77.517, 28.474],
];
export function demo(): Flat[] {
  return Array.from({ length: 16 }, (_, i) => {
    const [locality, x, y] = sectors[i % 8],
      society = [
        "Palm Residences",
        "Willow Heights",
        "The Courtyard",
        "Oakwood Park",
        "Indigo Towers",
        "Garden Square",
        "Lakeview Homes",
        "Cedar Court",
      ][i % 8],
      rent =
        [18500, 22000, 15500, 20500, 17000, 14000, 24500, 16000][i % 8] +
        (i >= 8 ? 1500 : 0);
    return {
      ...listing.parse({
        id: "demo-" + i,
        title: society + " · 1 BHK",
        society,
        city: [2, 5, 7].includes(i % 8) ? "Greater Noida" : "Noida",
        locality,
        coords: [x, y],
        accuracy: "Approximate Location",
        coordinateSource: "Illustrative area centre",
        type: "Flat",
        transaction: "Rent",
        currency: "INR",
        state: "Uttar Pradesh",
        bhk: 1,
        furnishing: "Fully furnished",
        rent,
        area: 510 + i * 15,
        areaType: "Built-up",
        floor: i + 2,
        floors: 24,
        agent: i % 2 ? "Broker" : "Owner",
        deposit: rent * 2,
        brokerage: i % 2 ? rent : 0,
        maintenance: i % 3 ? 1800 : null,
        amenities: amenities.filter((_, j) => (i + j) % 5),
        source: "Demo fixtures",
        sourceId: String(i),
        first: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
        checked: new Date(Date.now() - i * 3600000).toISOString(),
        description:
          "Illustrative furnished one-bedroom home. This sample cannot be rented.",
      }),
      demo: true,
    };
  });
}
