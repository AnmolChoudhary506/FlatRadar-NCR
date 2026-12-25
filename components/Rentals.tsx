import Street from "./map/Street";
import Link from "next/link";
import { ArrowUpRight, MapPin, ArrowRight } from "lucide-react";
import { cities, clean } from "@/lib/model";
import { listings } from "@/lib/rentals";
export default function Rentals({
  today,
  city = "",
  q = "",
  preview = false,
}: {
  today: string;
  city?: string;
  q?: string;
  preview?: boolean;
}) {
  const all = listings(today);
  const rows = all.filter(
    (r) =>
      (!city || r.city === city) &&
      clean(r.locality + " " + r.city).includes(clean(q)),
  );
  const groups = preview
    ? cities.map((c) => rows.find((r) => r.city === c)).filter((r) => !!r)
    : rows;
  return (
    <div className="rentals">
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
        Direct links to Housing.com ads in Noida and Greater Noida. Dates are
        from the source. Confirm rent and availability with the advertiser.
      </p>
      {!preview && (
        <>
          <form action="/rentals" className="wrap">
            <select name="city" defaultValue={city} aria-label="Rental city">
              <option value="">Both cities</option>
              {cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              name="q"
              aria-label="Search locality"
              defaultValue={q}
              placeholder="Sector or locality"
            />
            <button className="primary">Find rentals</button>
            <Link href="/rentals">Reset</Link>
          </form>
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
          <a
            key={r.id}
            className="rentalLink"
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div>
              <small>
                <MapPin size={14} />
                {r.city}
              </small>
              <h3>{r.locality}</h3>
              <small>1 BHK · Fully furnished</small>
              <small>
                Source updated{" "}
                {new Date(r.updated).toLocaleDateString("en-GB", {
                  timeZone: "UTC",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </small>
              <span>
                Housing.com · #{r.id} <ArrowUpRight />
              </span>
            </div>
          </a>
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
