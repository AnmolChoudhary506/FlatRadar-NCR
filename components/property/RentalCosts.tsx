import { ChevronDown } from "lucide-react";
import { money } from "@/lib/model";
import { estimate, type RentalAd } from "@/lib/rentals";

export default function RentalCosts({ ad }: { ad: RentalAd }) {
  const info = ad.info || {};
  const { amount, partial } = estimate(ad);
  const fees = [
    ["Monthly rent", money(ad.monthlyRent)],
    ["Security deposit", money(info.deposit)],
    [
      "Brokerage",
      money(info.brokerage) + (info.negotiable ? " (negotiable)" : ""),
    ],
    ["Maintenance", money(info.maintenance)],
    [
      "Move-in estimate",
      amount == null
        ? "Not provided"
        : money(amount) + (partial ? " (partial)" : ""),
    ],
  ];
  const facts = [
    ["Society", info.society],
    ["Location", ad.locality + ", " + ad.city],
    ["Configuration", "1 BHK · Fully furnished"],
    ["Built-up area", info.builtUp ? info.builtUp + " ft²" : null],
    ["Carpet area", info.carpet ? info.carpet + " ft²" : null],
    [
      "Rent / built-up ft²",
      info.builtUp && ad.monthlyRent
        ? money(ad.monthlyRent / info.builtUp)
        : null,
    ],
    ["Floor", info.floor],
    ["Bathrooms", info.bathrooms],
    ["Balconies", info.balconies],
    ["Parking", info.parking],
    ["Facing", info.facing],
    ["Piped gas", info.gas],
    ["Gated community", info.gated],
    [
      "Nearby metro",
      info.metro
        ? info.metro + (info.metroKm ? " · " + info.metroKm + " km" : "")
        : null,
    ],
    [
      "Availability in ad",
      info.availability === "Available now"
        ? "Immediate when posted"
        : info.availability,
    ],
    ["Source", "Housing.com"],
  ];
  function rows(values: (string | number | null | undefined)[][]) {
    return (
      <dl>
        {values.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value ?? "Not provided"}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <details className="adDetails">
      <summary>
        Costs &amp; listing information <ChevronDown size={17} />
      </summary>
      {rows(fees)}
      <p>
        Includes the first month’s rent, deposit, brokerage and one maintenance
        payment where listed. {partial ? "Missing charges are excluded. " : ""}
        Confirm all costs and availability with the advertiser.
      </p>
      <h4>Apartment details</h4>
      {rows(facts)}
    </details>
  );
}
