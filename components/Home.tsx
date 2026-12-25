import Rentals from "./Rentals";
import Link from "next/link";
import {
  Map,
  ArrowRight,
  BedDouble,
  Sofa,
  Building2,
  MapPin,
  Database,
  IndianRupee,
  Clock,
} from "lucide-react";
import { money, places, median, type Flat } from "@/lib/model";
import SearchBar from "./filters/Search";
export default function Home({
  today,
  data,
  demo,
  last,
  cards,
  geo,
}: {
  today: string;
  data: Flat[];
  demo: boolean;
  last?: string;
  cards: React.ReactNode;
  geo: React.ReactNode;
}) {
  const stats = [
    ["Active apartments", data.length, Building2],
    ["Localities", new Set(data.map((p) => p.locality)).size, MapPin],
    [
      "Connected sources",
      demo ? 0 : new Set(data.map((p) => p.source)).size,
      Database,
    ],
    ["Median rent / mo", money(median(data.map((p) => p.rent))), IndianRupee],
    ["Last sync", last?.slice(0, 10) || "No sync yet", Clock],
  ] as const;
  return (
    <>
      <div className="hero">
        <main>
          <div className="eyebrow">
            <i /> RENTALS IN DELHI NCR
          </div>
          <h1>
            Find Your Next Home
            <br />
            in <em>Noida & Greater Noida</em>
          </h1>
          <p>
            Browse recent ads for fully furnished 1 BHK flats and check
            availability directly with the advertiser.
          </p>
          <div className="badges">
            <span>
              <BedDouble />1 BHK
            </span>
            <span>
              <Sofa />
              Fully Furnished
            </span>
            <Link href="/map">
              <Map />
              Explore 3D Map <ArrowRight />
            </Link>
          </div>
          <Link className="primary rentalCta" href="/rentals">
            Browse recent rental ads <ArrowRight />
          </Link>{" "}
          <a className="areaJump" href="#areas">
            Browse by area ↓
          </a>
        </main>
      </div>
      <main>
        <Rentals today={today} preview />
        <h2>{demo ? "Explore the demo catalogue" : "Explore apartments"}</h2>
        <SearchBar hero />
        <div className="stats">
          {stats.map(([k, v, I]) => (
            <div key={k}>
              <I />
              <div>
                <strong>{v}</strong>
                <small>{k}</small>
              </div>
            </div>
          ))}
        </div>
        <div className="row">
          <h2>{demo ? "Demo apartments" : "Featured apartments"}</h2>
          <Link href="/explore">
            View all <ArrowRight />
          </Link>
        </div>
        {cards}
        <h2>{demo ? "Demo localities" : "Popular localities"}</h2>
        <div className="wrap">
          {places.map((x) => (
            <Link
              className="chip"
              key={x}
              href={"/locality/" + encodeURIComponent(x)}
            >
              {x}
            </Link>
          ))}
        </div>
        <div className="row">
          <h2>{demo ? "Demo neighbourhoods" : "Explore the neighbourhood"}</h2>
          <Link href={demo ? "/map?demo=1" : "/map"}>Full map →</Link>
        </div>
        {geo}
        <h2>How it works</h2>
        <section>
          Search by budget and locality, compare costs and follow the original
          link to verify availability.{" "}
          {demo
            ? "The explorer, map and insights use synthetic examples. Recent ads open separately on Housing.com."
            : ""}{" "}
          <Link href="/sources">Data sources →</Link>
        </section>
        <h2>Rental market insights</h2>
        <section>
          Median asking rent across {data.length} apartments is {stats[3][1]}.{" "}
          <Link href="/insights">Explore insights →</Link>
        </section>
        <h2>Frequently asked questions</h2>
        <details>
          <summary>Is availability guaranteed?</summary>No. Even daily updates
          can lag behind the source.
        </details>
        <details>
          <summary>Where are my favourites stored?</summary>Saved and compared
          homes stay in this browser.
        </details>
      </main>
    </>
  );
}
