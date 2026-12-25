import RentalCosts from "./property/RentalCosts";
import Street from "./map/Street";
import Link from "next/link";
import { ArrowUpRight, MapPin, ArrowRight } from "lucide-react";
import { cities, clean, money } from "@/lib/model";
import { listings } from "@/lib/rentals";
export default function Rentals({
  today,
  city = "",
  q = "",
  area = "",
  preview = false,
}: {
  today: string;
  city?: string;
  q?: string;
  area?: string;
  preview?: boolean;
}) {
  const all = listings(today);
  const rows = all.filter(
    (r) =>
      (!city || r.city === city) &&
      (area
        ? r.locality === area
        : clean(r.locality + " " + r.city).includes(clean(q))),
  );
  const directory = (
    <div id="areas" className="areaDirectory">
      <h2>Browse flats by area</h2>
      <p>
        Choose a sector or locality to see its recent ads. Confirm availability
        with the advertiser.
      </p>
      <div className="areaCities">
        {cities.map((c) => {
          const ads = all.filter((r) => r.city === c);
          if (!ads.length) return null;
          const counts = new Map<string, number>();
          for (const r of ads)
            counts.set(r.locality, (counts.get(r.locality) || 0) + 1);
          return (
            <section key={c} aria-label={c + " areas"}>
              <div className="row">
                <h3>{c}</h3>
                <Link
                  href={"/rentals?city=" + encodeURIComponent(c) + "#results"}
                >
                  All {ads.length} ads <ArrowRight />
                </Link>
              </div>
              <div className="areaChoices">
                {Array.from(counts)
                  .sort(
                    ([a, m], [b, n]) =>
                      n - m || a.localeCompare(b, "en", { numeric: true }),
                  )
                  .map(([name, n]) => (
                    <Link
                      key={name}
                      prefetch={false}
                      aria-current={
                        city === c && area === name ? "page" : undefined
                      }
                      className="areaChoice"
                      href={
                        "/rentals?" +
                        new URLSearchParams({ city: c, area: name }) +
                        "#results"
                      }
                    >
                      <span>{name}</span>
                      <b>
                        {n} {n === 1 ? "ad" : "ads"}
                      </b>
                    </Link>
                  ))}
              </div>
            </section>
          );
        })}
      </div>
      {!all.length && <p>No recent ads in either city.</p>}
    </div>
  );
  const groups = preview
    ? cities.map((c) => rows.find((r) => r.city === c)).filter((r) => !!r)
    : rows;
  return (
    <div className="rentals">
      {preview && directory}
      <div className="row">
        <h2>
          {preview ? "Recent rental ads" : "Fully furnished 1 BHK rentals"}
        </h2>
        {preview && (
          <Link href="/rentals">
            All {all.length} links <ArrowRight />
          </Link>
        )}
      </div>
      <p>
        Direct links to Housing.com ads in Noida and Greater Noida. Monthly
        asking rents and dates are from the ads. Extra charges may apply.
        Confirm rent and availability with the advertiser.
      </p>
      {!preview && (
        <>
          <form action="/rentals" className="wrap">
            <select
              key={city}
              name="city"
              defaultValue={city}
              aria-label="Rental city"
            >
              <option value="">Both cities</option>
              {cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              name="q"
              aria-label="Search locality"
              key={city + area + q}
              defaultValue={area || q}
              placeholder="Sector or locality"
            />
            <button className="primary">Find rentals</button>
            <Link href="/rentals">Reset</Link>
          </form>
          {directory}
          <div id="results" className="row">
            <h2>
              {area || city || q || "Both cities"} · {rows.length}{" "}
              {rows.length === 1 ? "ad" : "ads"}
            </h2>
            <a href="#areas">Change area ↑</a>
          </div>
          {rows.length > 0 && (
            <>
              <Street ads={rows} />
              <small>
                Numbers show ad counts by approximate locality. Select a marker
                to open ads. Apartment positions are unknown.
              </small>
            </>
          )}
          <p>
            {rows.length} ad links · Newest first · Ads older than 21 days are
            hidden
          </p>
        </>
      )}
      <div className={preview ? "rentalPreview" : "cards"}>
        {groups.map((r) => (
          <article key={r.id} className="rentalCard">
            <div>
              <small>
                <MapPin size={14} />
                {r.city}
              </small>
              <h3>{r.locality}</h3>
              {r.info?.society && (
                <div className="adSociety">{r.info.society}</div>
              )}
              <div className="adPrice">
                {r.monthlyRent != null ? (
                  <>
                    <strong>{money(r.monthlyRent)}</strong> / month
                  </>
                ) : (
                  "Rent not listed"
                )}
              </div>
              <small>
                1 BHK · Fully furnished{" "}
                {r.info?.builtUp && " · " + r.info.builtUp + " ft²"}
              </small>
              <div className="feePreview">
                <div>
                  Deposit<b>{money(r.info?.deposit)}</b>
                </div>
                <div>
                  Brokerage
                  <b>
                    {money(r.info?.brokerage)}
                    {r.info?.negotiable ? " (neg.)" : ""}
                  </b>
                </div>
              </div>
              <RentalCosts ad={r} />
              <small>
                Source updated{" "}
                {new Date(r.updated).toLocaleDateString("en-GB", {
                  timeZone: "UTC",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </small>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rentalLink"
              >
                Housing.com · #{r.id} <ArrowUpRight />
              </a>
            </div>
          </article>
        ))}
      </div>
      {!groups.length && (
        <section>
          No recent ads match. Try another area or check back after the next
          search.
        </section>
      )}
      {!preview && (
        <section>
          These links come from public search results. Individual ads may have
          expired or refer to the same apartment. No portal feed is connected.
          The demo catalogue is separate.
        </section>
      )}
    </div>
  );
}
