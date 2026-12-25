import {
  Heart,
  GitCompareArrows,
  MapPin,
  Maximize2,
  Layers,
  ExternalLink,
  Share2,
} from "lucide-react";
import { money, total, costs, type Flat } from "@/lib/model";
export function Originals({ p }: { p: Flat }) {
  return (
    <>
      {[p, ...(p.offers || [])].map((f) =>
        f.url ? (
          <a key={f.id} href={f.url} target="_blank" rel="noopener noreferrer">
            View original listing · {f.source} {money(f.rent)} <ExternalLink />
          </a>
        ) : (
          <small key={f.id}>Original URL unavailable</small>
        ),
      )}
    </>
  );
}
export function facts(p: Flat) {
  return {
    "Monthly rent": money(p.rent),
    Society: p.society,
    Locality: p.locality,
    Area: p.area ? p.area + " ft² · " + (p.areaType || "Type unknown") : null,
    "Rent / ft²": p.area ? money(p.rent / p.area) : null,
    Floor: p.floor != null ? p.floor + " / " + (p.floors ?? "—") : null,
    Furnishing: p.furnishing,
    Deposit: money(p.deposit),
    Maintenance: money(p.maintenance),
    Brokerage: money(p.brokerage),
    "Move-in estimate":
      money(total(p)) + (costs(p).includes(null) ? " (partial)" : ""),
    Availability: p.available,
    "Listed by": p.agent,
    Amenities: p.amenities.join(", "),
    Metro: [p.metro, p.km != null ? p.km + " km" : ""]
      .filter(Boolean)
      .join(" · "),
    Source: p.source,
    Checked:
      new Date(p.checked).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      }) + " IST",
  };
}
export type Actions = {
  saved: string[];
  compare: string[];
  toggle: (id: string, key: "saved" | "compare") => void;
};
export function Card({
  p,
  a,
  detail = false,
  focus,
  hover,
}: {
  p: Flat;
  a: Actions;
  detail?: boolean;
  focus?: () => void;
  hover?: (v: string) => void;
}) {
  const saved = a.saved.includes(p.id),
    comp = a.compare.includes(p.id),
    prices = [p, ...(p.offers || [])].map((o) => o.rent),
    i = Number(p.sourceId) % 4;
  return (
    <article
      onMouseEnter={() => hover?.(p.id)}
      onMouseLeave={() => hover?.("")}
      onClick={(e) => {
        if (!(e.target as Element).closest("button,a,summary")) focus?.();
      }}
      className={focus ? "interactive" : ""}
    >
      <div
        className="photo"
        style={
          p.demo
            ? {
                backgroundImage: "url(/rooms.webp)",
                backgroundSize: "202% 202%",
                backgroundPosition:
                  (i % 2 ? "right" : "left") + " " + (i > 1 ? "bottom" : "top"),
              }
            : p.images.length
              ? { backgroundImage: "url(" + JSON.stringify(p.images[0]) + ")" }
              : {}
        }
      >
        {p.demo ? (
          <span>Demo Listing</span>
        ) : !p.images.length ? (
          "Image unavailable"
        ) : null}
        <button
          aria-label={saved ? "Unsave" : "Save"}
          className={saved ? "selected" : ""}
          onClick={() => a.toggle(p.id, "saved")}
        >
          <Heart fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="body">
        <strong>
          {money(Math.min(...prices))}
          {Math.max(...prices) > Math.min(...prices)
            ? " – " + money(Math.max(...prices))
            : ""}
        </strong>{" "}
        / month
        <h3>{p.title}</h3>
        <p>
          <MapPin />
          {p.locality}, {p.city}
        </p>
        <p>
          <Maximize2 />
          {p.area ?? "—"} ft² <Layers />
          Floor {p.floor ?? "—"} · Fully furnished
        </p>
        <div className="row">
          {detail ? (
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(location.href);
                  alert("Link copied");
                } catch {
                  prompt("Share link", location.href);
                }
              }}
            >
              <Share2 /> Share
            </button>
          ) : (
            <a href={"/property/" + p.id}>View details →</a>
          )}
          <button
            className={comp ? "selected" : ""}
            onClick={() => a.toggle(p.id, "compare")}
          >
            <GitCompareArrows />
            {comp ? "Remove" : "Compare"}
          </button>
        </div>
        <details open={detail}>
          <summary>Costs & listing information</summary>
          {Object.entries(facts(p)).map(([k, v]) => (
            <div className="row fact" key={k}>
              <small>{k}</small>
              {v || "Not provided"}
            </div>
          ))}
          {!detail && <Originals p={p} />}
        </details>
        {detail && (
          <>
            <p>{p.description || "Description unavailable"}</p>
            <p>
              {p.accuracy || "Location unavailable"} · {p.coordinateSource}
            </p>
            {p.coords && (
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={
                  "https://www.google.com/maps/dir/?api=1&destination=" +
                  p.coords[1] +
                  "," +
                  p.coords[0]
                }
              >
                Get directions ↗
              </a>
            )}
            <Originals p={p} />
            {p.images.map((u) => (
              <a
                key={u}
                href={u}
                target="_blank"
                rel="noopener noreferrer"
                className="photo"
                aria-label="Open image"
                style={{ backgroundImage: "url(" + JSON.stringify(u) + ")" }}
              />
            ))}
            <h3>Price history</h3>
            {p.history.length
              ? p.history.map(([d, r]) => (
                  <p key={d}>
                    {d} · {money(r)}
                  </p>
                ))
              : "No recorded changes"}
          </>
        )}
      </div>
    </article>
  );
}
