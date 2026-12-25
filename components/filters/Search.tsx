import { cities, places, amenities, sorts } from "@/lib/model";
import {
  MapPin,
  Search,
  Wallet,
  SlidersHorizontal,
  Building2,
  X,
} from "lucide-react";
import { useRef } from "react";
export default function SearchBar({
  hero = false,
  q = new URLSearchParams(),
  sources = [],
  path = "/explore",
}: {
  hero?: boolean;
  q?: URLSearchParams;
  sources?: string[];
  path?: string;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const input = (key: string, label: string, type = "number") => (
    <label key={key}>
      {label}
      <input
        name={key}
        type={type}
        defaultValue={q.get(key) || ""}
        step="any"
      />
    </label>
  );
  const select = (key: string, label: string, options: readonly string[]) => (
    <select aria-label={label} name={key} defaultValue={q.get(key) || ""}>
      <option value="">{label}</option>
      {options.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
  return (
    <form
      className={hero ? "heroSearch" : "tools"}
      action={path}
      onSubmit={(e) => {
        e.preventDefault();
        const u = new URLSearchParams();
        new FormData(e.currentTarget).forEach((v, k) => {
          if (v) u.append(k, String(v));
        });
        location.assign(path + "?" + u);
      }}
    >
      <label className="query">
        <MapPin />
        <input
          aria-label="Location"
          name="q"
          list="areas"
          placeholder="Search sector, locality or society"
          defaultValue={q.get("q") || ""}
          onChange={(e) => {
            if (!hero) {
              const f = e.currentTarget.form;
              clearTimeout(window.searchTimer);
              window.searchTimer = window.setTimeout(
                () => f?.requestSubmit(),
                750,
              );
            }
          }}
        />
      </label>
      <datalist id="areas">
        {places.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </datalist>
      <label>
        <Building2 />
        {select("city", "Both cities", cities)}
      </label>
      {hero ? (
        <label>
          <Wallet />
          <select aria-label="Budget" name="max">
            <option value="">Any budget</option>
            {[15000, 20000, 25000, 30000, 40000].map((v) => (
              <option value={v} key={v}>
                Up to ₹{v / 1000}k
              </option>
            ))}
          </select>
        </label>
      ) : (
        <>
          <button type="button" onClick={() => drawer.current?.showModal()}>
            <SlidersHorizontal />
            Filters
          </button>
          <dialog ref={drawer}>
            <div className="row">
              <h2>Filters</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => drawer.current?.close()}
              >
                <X />
              </button>
            </div>
            <div className="fields">
              {input("locality", "Sector / locality", "text")}
              {input("society", "Society", "text")}
              {input("min", "Min rent ₹")}
              {input("max", "Max rent ₹")}
              {input("minArea", "Min area ft²")}
              {input("maxArea", "Max area ft²")}
              {["deposit", "maintenance", "brokerage"].map((k) =>
                input(k, "Max " + k + " ₹"),
              )}
              {input("km", "Max metro distance (km)")}
              {input("floor", "Floor")}
              {input("days", "Checked within days")}
              {input("available", "Available by", "date")}
              {select("agent", "Listed by", ["Owner", "Broker"])}
              {select("source", "Any source", sources)}
              {input("since", "Added from", "date")}
              {input("until", "Added through", "date")}
            </div>
            <div className="wrap">
              {amenities.map((a) => (
                <label key={a}>
                  <input
                    type="checkbox"
                    name="amenity"
                    value={a}
                    defaultChecked={q.getAll("amenity").includes(a)}
                  />
                  {a}
                </label>
              ))}
            </div>
            <div className="row">
              <a href={path}>Reset filters</a>
              <button className="primary">Apply filters</button>
            </div>
          </dialog>
          <select
            aria-label="Sort"
            name="sort"
            defaultValue={q.get("sort") || sorts[0]}
            onChange={(e) => e.target.form?.requestSubmit()}
          >
            {sorts.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {path === "/map" && q.get("demo") === "1" && (
            <input type="hidden" name="demo" value="1" />
          )}
          <input type="hidden" name="bounds" value={q.get("bounds") || ""} />
        </>
      )}
      <button className="primary">
        <Search />
        {hero ? "Explore Properties" : "Search"}
      </button>
      {!hero &&
        Array.from(q).map(([k, v], i) => {
          const u = new URLSearchParams(q);
          u.delete(k, v);
          u.delete("page");
          return (
            k !== "page" &&
            k !== "sort" && (
              <a className="chip" key={i} href={path + "?" + u}>
                {k === "bounds" ? "Map area" : k + " · " + v}
                <X size={14} />
              </a>
            )
          );
        })}
    </form>
  );
}
declare global {
  interface Window {
    searchTimer: number;
  }
}
