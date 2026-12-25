"use client";
import { imagery, SatelliteCredit } from "./Satellite";
import { useEffect, useRef, useState } from "react";
import { money, type Flat } from "@/lib/model";
import { areas } from "@/lib/areas";
type Ad = {
  id: string;
  url: string;
  city: string;
  locality: string;
  updated: string;
  monthlyRent?: number | null;
};
export default function Street({
  ads,
  data,
  focus,
  hover,
  target,
}: {
  ads?: Ad[];
  data?: Flat[];
  focus?: Flat;
  hover?: string;
  target?: string;
}) {
  const [sat, setSat] = useState(false),
    overlay = useRef<import("leaflet").TileLayer | null>(null);
  const box = useRef<HTMLDivElement>(null),
    map = useRef<import("leaflet").Map | null>(null),
    [failed, error] = useState(false);
  useEffect(() => {
    let stopped = false;
    let resize: ResizeObserver | undefined;
    import("leaflet")
      .then((L) => {
        if (stopped || !box.current) return;
        const m = L.map(box.current, { scrollWheelZoom: false, maxZoom: 19 });
        map.current = m;
        const layer = L.tileLayer(
          "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
            maxZoom: 19,
          },
        );
        let loaded = false;
        layer.on("tileload", () => {
          loaded = true;
          error(false);
        });
        layer.on("tileerror", () => {
          if (!loaded) error(true);
        });
        layer.addTo(m);
        const satellite = L.tileLayer(imagery, {
          maxNativeZoom: 14,
          maxZoom: 19,
          zIndex: 4,
        });
        satellite.on("tileerror", () => {
          if (!stopped) {
            setSat(false);
            satellite.remove();
          }
        });
        overlay.current = satellite;
        const groups = new Map<
          string,
          { point: [number, number]; items: (Ad | Flat)[] }
        >();
        for (const r of ads || data || []) {
          const p: [number, number] | undefined =
            "rent" in r
              ? r.coords
                ? [r.coords[1], r.coords[0]]
                : undefined
              : areas[r.locality];
          if (!p) continue;
          const key = p.join();
          if (!groups.has(key)) groups.set(key, { point: p, items: [] });
          groups.get(key)!.items.push(r);
        }
        const bounds = L.latLngBounds([]);
        for (const { point, items } of groups.values()) {
          bounds.extend(point);
          const first = items[0],
            label = document.createElement("span");
          label.className = "streetPin";
          label.dataset.ids = items.map((x) => x.id).join(" ");
          label.textContent =
            "rent" in first
              ? money(first.rent) +
                (items.length > 1 ? " · " + items.length : "")
              : String(items.length);
          const marker = L.marker(point, {
            title: first.locality + " · " + items.length,
            icon: L.divIcon({
              className: "streetIcon",
              html: label,
              iconSize: [32, 32],
            }),
          }).addTo(m);
          const popup = document.createElement("div");
          popup.className = "popupList";
          const h = document.createElement("b");
          h.textContent =
            first.locality +
            " · " +
            (ads
              ? "Approximate area"
              : "accuracy" in first
                ? first.accuracy || "Area"
                : "Area");
          popup.append(h);
          for (const x of items) {
            const a = document.createElement("a");
            if ("rent" in x) {
              a.href = "/property/" + x.id;
              a.textContent = x.title + " · " + money(x.rent);
            } else {
              a.href = x.url;
              a.target = "_blank";
              a.rel = "noopener noreferrer";
              a.textContent =
                (x.monthlyRent
                  ? money(x.monthlyRent) + " / month · "
                  : "Rent not listed · ") +
                "Housing.com #" +
                x.id +
                " · " +
                x.updated +
                " ↗";
            }
            popup.append(a);
          }
          marker.bindPopup(popup, { maxWidth: 260 });
        }
        if (bounds.isValid())
          m.fitBounds(bounds, { padding: [36, 40], maxZoom: 14 });
        else m.setView([28.535, 77.43], 11);
        resize = new ResizeObserver(() => m.invalidateSize());
        resize.observe(box.current);
      })
      .catch(() => error(true));
    return () => {
      stopped = true;
      resize?.disconnect();
      overlay.current = null;
      map.current?.remove();
      map.current = null;
    };
  }, [data, ads]);
  useEffect(() => {
    if (focus?.coords)
      map.current?.flyTo([focus.coords[1], focus.coords[0]], 16);
  }, [focus]);
  useEffect(() => {
    box.current
      ?.querySelectorAll<HTMLElement>(".streetPin")
      .forEach((e) =>
        e.classList.toggle(
          "hot",
          !!hover && !!e.dataset.ids?.split(" ").includes(hover),
        ),
      );
  }, [hover]);
  useEffect(() => {
    const m = map.current,
      layer = overlay.current;
    if (m && layer) {
      if (sat) layer.addTo(m);
      else layer.remove();
    }
  }, [sat, ads, data]);
  return (
    <div className="mapbox street">
      <button
        className="satSwitch"
        aria-pressed={sat}
        onClick={() => setSat(!sat)}
      >
        Satellite
      </button>
      {sat && <SatelliteCredit />}
      <div
        ref={box}
        className="streetSurface"
        aria-label="Interactive street map"
      />
      {target && (
        <button
          className="areaSearch"
          onClick={() => {
            const b = map.current?.getBounds();
            if (b) {
              const u = new URLSearchParams(location.search);
              u.delete("page");
              u.set("bounds", b.toBBoxString());
              location.assign(target + "?" + u);
            }
          }}
        >
          Search this area
        </button>
      )}
      {failed && (
        <a
          className="mapError"
          href="https://www.openstreetmap.org/#map=11/28.535/77.43"
          target="_blank"
          rel="noopener noreferrer"
        >
          Map unavailable · Open OpenStreetMap ↗
        </a>
      )}
    </div>
  );
}
