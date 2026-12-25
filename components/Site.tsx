"use client";
import { listings } from "@/lib/rentals";
import { areas } from "@/lib/areas";
import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  Radar,
  Map as MapIcon,
  Heart,
  GitCompareArrows,
  ChartNoAxesCombined,
  Menu,
  Compass,
} from "lucide-react";
import { money, places, search, median, clean, type Flat } from "@/lib/model";
import SearchBar from "./filters/Search";
import { Card, facts, Originals } from "./property/Card";
import Home from "./Home";
const Geo = dynamic(() => import("./map/Radar"), {
  ssr: false,
  loading: () => <section className="animate-pulse">Loading map…</section>,
});
const Charts = dynamic(() => import("./analytics/Charts"), { ssr: false });
const links = [
  ["explore", "Explore", Compass],
  ["map", "Map View", MapIcon],
  ["compare", "Compare", GitCompareArrows],
  ["saved", "Saved", Heart],
  ["insights", "Insights", ChartNoAxesCombined],
] as const;
export default function Site({
  today,
  route,
  id,
  data,
  query,
  demo,
  logs,
}: {
  today: string;
  route: string;
  id: string;
  data: Flat[];
  query: string;
  demo: boolean;
  logs: {
    source: string;
    at: string;
    ok: boolean;
    added: number;
    updated: number;
  }[];
}) {
  const [menu, open] = useState(false),
    [focus, setFocus] = useState<Flat>(),
    [hover, setHover] = useState(""),
    [lists, set] = useState<{ saved: string[]; compare: string[] }>({
      saved: [],
      compare: [],
    });
  const key = "radar-" + demo;
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        set(
          JSON.parse(localStorage.getItem(key) || "null") || {
            saved: [],
            compare: [],
          },
        );
      } catch {}
    }, 0);
    return () => clearTimeout(timer);
  }, [key]);
  function update(k: keyof typeof lists, v: string[]) {
    const l = { ...lists, [k]: v };
    localStorage.setItem(key, JSON.stringify(l));
    set(l);
  }
  const actions = {
    ...lists,
    toggle: (id: string, k: keyof typeof lists) => {
      const l = lists[k];
      if (k === "compare" && l.length >= 4 && !l.includes(id))
        return alert("Compare up to four homes");
      update(k, l.includes(id) ? l.filter((x) => x !== id) : [...l, id]);
    },
  };
  const q = useMemo(() => new URLSearchParams(query), [query]),
    local = places.find((x) => clean(x) === clean(id)) || id;
  const selected =
    route === "saved" || route === "compare" ? lists[route] : undefined;
  const results = useMemo(
    () =>
      search(
        data.filter((p) =>
          route === "locality"
            ? clean(p.locality) === clean(local)
            : selected
              ? selected.includes(p.id)
              : true,
        ),
        q,
      ),
    [data, route, local, selected, q],
  );
  const map = route === "map",
    explore = route === "explore",
    p = data.find((p) => p.id === id),
    page = Math.max(1, Number(q.get("page")) || 1),
    sources = Array.from(new Set(data.map((p) => p.source))),
    last = logs.find((l) => l.ok);
  const pins = useMemo(() => {
    if (route !== "map" || !demo || q.get("demo") === "1") return undefined;
    const b = q.get("bounds")?.split(",").map(Number);
    return listings(today).flatMap((ad) => {
      const point = areas[ad.locality];
      if (!point || (q.get("city") && ad.city !== q.get("city"))) return [];
      const [lat, lng] = point;
      if (b && (lng < b[0] || lng > b[2] || lat < b[1] || lat > b[3]))
        return [];
      return [{ ...ad, coords: [lng, lat] as [number, number] }];
    });
  }, [q, route, demo, today]);
  const toolbar = <SearchBar q={q} path={"/" + route} sources={sources} />;
  const cards = (items: Flat[]) => (
    <div className="cards">
      {items.map((f) => (
        <Card
          p={f}
          key={f.id}
          a={actions}
          focus={explore ? () => setFocus(f) : undefined}
          hover={explore ? setHover : undefined}
        />
      ))}
      {!items.length && (
        <section>
          No apartments here yet. <Link href="/explore">Explore all</Link>
        </section>
      )}
    </div>
  );
  return (
    <>
      <header>
        <nav>
          <Link href="/" className="brand">
            <Radar />
            <span>1 bhk flat for <b>Ankit bhai</b></span>
          </Link>
          <div className={menu ? "links show" : "links"}>
            {links.map(([k, l, I]) => (
              <Link
                className={route === k ? "active" : ""}
                key={k}
                href={"/" + k}
              >
                <I />
                {l}
                {((k === "compare" || k === "saved") && lists[k].length) || ""}
              </Link>
            ))}
          </div>
          {demo && (
            <Link className="demo" href="/sources">
              Demo tools
            </Link>
          )}
          <button
            className="hamb"
            onClick={() => open(!menu)}
            aria-label="Menu"
          >
            <Menu />
          </button>
        </nav>
      </header>
      {!route ? (
        <Home
          today={today}
          data={data}
          demo={demo}
          last={last?.at}
          cards={cards(data.slice(0, 3))}
          geo={<Geo data={data} />}
        />
      ) : pins ? (
        <div className="full adMap">
          <div className="list">
            <div className="row">
              <h2>{pins.length} rental ads</h2>
              <Link href="/rentals">List view →</Link>
            </div>
            <div className="wrap">
              <Link className="chip" href="/map">
                Both cities
              </Link>
              {["Noida", "Greater Noida"].map((c) => (
                <Link
                  className="chip"
                  key={c}
                  href={"/map?city=" + encodeURIComponent(c)}
                >
                  {c}
                </Link>
              ))}
              <Link href="/map?demo=1">Demo map</Link>
            </div>
            <small>
              Approximate localities · Tap a count for ad links. Confirm
              availability on Housing.com.
            </small>
          </div>
          <Geo data={data} ads={pins} target="/map" />
        </div>
      ) : explore || map ? (
        <>
          {demo && (
            <div className="adStrip">
              <Link href="/rentals">View rental ad map ↗</Link> ·{" "}
              {map ? "Map" : "Explorer"} uses demo data
            </div>
          )}
          {toolbar}
          <div className={map ? "full" : "split"}>
            <div className="list">
              <div className="row">
                <h2>{results.length} apartments</h2>
                <a
                  href={
                    (map ? "/explore?" : demo ? "/map?demo=1&" : "/map?") +
                    query
                  }
                >
                  {map ? "List view" : "Map view"}
                </a>
              </div>
              {!map && (
                <>
                  {cards(results.slice((page - 1) * 6, page * 6))}
                  <div className="wrap">
                    {Array.from(
                      { length: Math.ceil(results.length / 6) },
                      (_, i) => {
                        const u = new URLSearchParams(query);
                        u.set("page", String(i + 1));
                        return (
                          <a
                            key={i}
                            className={page === i + 1 ? "primary" : "chip"}
                            href={"?" + u}
                          >
                            {i + 1}
                          </a>
                        );
                      },
                    )}
                  </div>
                </>
              )}
            </div>
            <Geo
              data={results}
              focus={focus}
              hover={hover}
              target={"/" + route}
            />
          </div>
        </>
      ) : (
        <main>
          <h2 className="capitalize">
            {route === "locality"
              ? local
              : route === "property"
                ? p?.title
                : route}
          </h2>
          {route === "property" && p && (
            <>
              <div className="pair">
                <Card p={p} a={actions} detail />
                {p.coords && <Geo data={[p]} />}
              </div>
              <h2>Similar apartments</h2>
              {cards(
                data
                  .filter((x) => x.id !== p.id && x.city === p.city)
                  .sort(
                    (a, b) =>
                      Math.abs(a.rent - p.rent) - Math.abs(b.rent - p.rent),
                  )
                  .slice(0, 3),
              )}
            </>
          )}
          {route === "locality" && (
            <>
              <p>
                {results.length} apartments · Median rent{" "}
                {money(median(results.map((p) => p.rent)))}
              </p>
              {cards(results)}
            </>
          )}
          {(route === "saved" || route === "compare") && (
            <>
              {route === "saved" && toolbar}
              <div className="row">
                <Link href="/explore">Add apartments →</Link>
                {lists[route].length > 0 && (
                  <button
                    onClick={() => {
                      if (confirm("Clear " + route + "?")) update(route, []);
                    }}
                  >
                    Clear {route}
                  </button>
                )}
              </div>
              {route === "saved" ? (
                cards(results)
              ) : results.length ? (
                <div className="overflow-auto">
                  <table>
                    <tbody>
                      <tr>
                        <th>Apartment</th>
                        {results.map((f) => (
                          <td key={f.id}>
                            {f.demo ? "Demo Listing · " : ""}
                            <Link href={"/property/" + f.id}>{f.title} →</Link>
                            <Originals p={f} />
                            <button
                              onClick={() => actions.toggle(f.id, "compare")}
                            >
                              Remove
                            </button>
                          </td>
                        ))}
                      </tr>
                      {Object.keys(facts(results[0])).map((k) => (
                        <tr key={k}>
                          <th>{k}</th>
                          {results.map((f) => {
                            const v = (facts(f) as Record<string, string>)[k];
                            return (
                              <td
                                className={
                                  k === "Monthly rent" &&
                                  f.rent ===
                                    Math.min(...results.map((x) => x.rent))
                                    ? "active"
                                    : ""
                                }
                                key={f.id}
                              >
                                {v || "Not provided"}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <section>Select up to four homes using Compare.</section>
              )}
            </>
          )}
          {route === "insights" && (
            <>
              {demo && (
                <div className="adStrip">
                  <Link href="/rentals">View rental ad map ↗</Link> · Insights{" "}
                  uses demo data
                </div>
              )}
              {toolbar}
              <Charts data={results} />
            </>
          )}
          {route === "sources" && (
            <>
              <section>
                {demo
                  ? "Demo mode · Sample images, locations and prices are illustrative."
                  : "Only authorized imports are shown."}{" "}
                <Link href="/rentals">Recent external ads ↗</Link> · Feed
                refresh target 06:00 IST. Last success {last?.at || "none"}.
              </section>
              {[
                "Magicbricks",
                "Housing.com",
                "99acres",
                "NoBroker",
                "Square Yards",
              ].map((s) => (
                <section key={s}>
                  {s} · Disabled pending authorized feed and display rights
                </section>
              ))}
              {logs.map((l, i) => (
                <section key={i}>
                  {l.source} · {l.at} · {l.ok ? "Success" : "Failed"} ·{" "}
                  {l.added} new · {l.updated} updated
                </section>
              ))}
            </>
          )}
          {route === "about" && (
            <section>
              1 bhk flat for Ankit bhai · Find Your Next Home. Explore fully furnished
              one-bedroom flats for rent across Noida and Greater Noida. We do
              not handle payments or bookings.
            </section>
          )}
          {route === "privacy" && (
            <section>
              Saved homes and comparisons use local browser storage. Clear them
              from their pages. Map and image providers receive network
              requests. For removal requests include the listing ID via{" "}
              <a href="https://github.com/AnmolChoudhary506">
                the project owner’s profile
              </a>
              .
            </section>
          )}
          {route === "disclaimer" && (
            <section>
              Asking rents and availability may change. Confirm charges and
              location with the original provider. Area markers and building
              heights may be approximate. Demo listings cannot be rented.
            </section>
          )}
        </main>
      )}
      {!map && (
        <footer>
          <Link href="/">1 bhk flat for Ankit bhai</Link>
          {["about", "sources", "privacy", "disclaimer", "admin"].map((x) => (
            <Link href={"/" + x} key={x}>
              {x}
            </Link>
          ))}
        </footer>
      )}
    </>
  );
}
