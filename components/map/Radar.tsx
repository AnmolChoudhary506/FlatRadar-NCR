import { imagery, SatelliteCredit } from "./Satellite";
import Street from "./Street";
import * as gl from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { money, type Flat } from "@/lib/model";
type AreaPin = {
  id: string;
  city: string;
  locality: string;
  updated: string;
  monthlyRent?: number | null;
  url: string;
  coords: [number, number];
};
export default function Radar({
  data,
  ads,
  focus,
  hover,
  target = "/explore",
}: {
  data: Flat[];
  ads?: AreaPin[];
  focus?: Flat;
  hover?: string;
  target?: string;
}) {
  const [sat, setSat] = useState(false);
  const [fallback, setFallback] = useState(false);
  const box = useRef<HTMLDivElement>(null),
    map = useRef<gl.Map | null>(null),
    [three, setThree] = useState(true),
    [street, setStreet] = useState(true),
    [msg, message] = useState("Loading map…");
  useEffect(() => {
    if (fallback) return;
    const points = ads ?? data;
    let m: gl.Map;
    try {
      gl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      m = new gl.Map({
        container: box.current!,
        style:
          "https://tiles.openfreemap.org/styles/" +
          (street ? "liberty" : "dark"),
        center: (points.length === 1 && points[0].coords) || [77.432, 28.533],
        zoom: points.length === 1 ? 15 : 10.4,
        pitch: 45,
        maxPitch: 75,
      });
    } catch {
      queueMicrotask(() => setFallback(true));
      return;
    }
    map.current = m;
    const timeout = window.setTimeout(() => setFallback(true), 15000);
    const bounds = new gl.LngLatBounds();
    for (const p of points) if (p.coords) bounds.extend(p.coords);
    if (points.length > 1 && !bounds.isEmpty())
      m.fitBounds(bounds, { padding: 80, maxZoom: 15, pitch: 45, duration: 0 });
    m.addControl(new gl.NavigationControl({ visualizePitch: true }));
    m.addControl(
      new gl.FullscreenControl({ container: box.current!.parentElement! }),
    );
    m.on("error", (e) => {
      if ("sourceId" in e && e.sourceId === "satellite") {
        setSat(false);
        message("Satellite unavailable · Street view restored");
        return;
      }
      if (/worker failed/i.test(e.error.message)) setFallback(true);
      else message("Some map data unavailable");
    });
    m.on("load", () => {
      clearTimeout(timeout);
      message("");
      for (const l of m.getStyle().layers)
        if (l.type === "fill-extrusion")
          m.setLayoutProperty(l.id, "visibility", "none");
      if (m.getSource("openmaptiles")) {
        m.addLayer({
          id: "metro-labels",
          type: "symbol",
          source: "openmaptiles",
          "source-layer": "poi",
          minzoom: 12,
          filter: ["in", "subclass", "subway", "station", "metro"],
          layout: {
            "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]],
            "text-size": 12,
            "text-font": ["Noto Sans Regular"],
          },
          paint: {
            "text-color": "#149c83",
            "text-halo-color": "#ffffff",
            "text-halo-width": 1,
          },
        });
        m.addLayer({
          id: "homes",
          source: "openmaptiles",
          "source-layer": "building",
          type: "fill-extrusion",
          minzoom: 14,
          filter: ["has", "render_height"],
          paint: {
            "fill-extrusion-height": ["get", "render_height"],
            "fill-extrusion-color": [
              "case",
              ["boolean", ["feature-state", "selected"], false],
              "#49E3BB",
              street ? "#8d99ae" : "#485c78",
            ],
            "fill-extrusion-opacity": 0.82,
          },
        });
        m.on("click", "homes", (e) => {
          const f = e.features?.[0];
          if (f)
            new gl.Popup()
              .setLngLat(e.lngLat)
              .setText(
                "Estimated height · " + f.properties.render_height + " m",
              )
              .addTo(m);
        });
      }
    });
    let markers: gl.Marker[] = [];
    const popup = new gl.Popup({ offset: 16, closeOnClick: false });
    function draw() {
      markers.forEach((x) => x.remove());
      markers = [];
      const groups = new Map<string, (Flat | AreaPin)[]>();
      for (const p of points) {
        if (!p.coords) continue;
        const pos = m.project(p.coords),
          key =
            m.getZoom() < 12
              ? [Math.floor(pos.x / 70), Math.floor(pos.y / 46)].join()
              : "rent" in p && p.society && p.accuracy === "Society Location"
                ? p.locality + p.society
                : p.coords.join();
        groups.set(key, [...(groups.get(key) || []), p]);
      }
      for (const g of groups.values()) {
        const p = g[0],
          el = document.createElement("button");
        el.className = "marker";
        el.dataset.ids = g.map((x) => x.id).join(" ");
        el.title = Array.from(new Set(g.map((x) => x.locality))).join(", ");
        el.textContent = ads
          ? g.length + (g.length === 1 ? " ad" : " ads")
          : money(
              Math.min(...g.map((x) => ("rent" in x ? x.rent : Infinity))),
            ) + (g.length > 1 ? " · " + g.length : "");
        el.onclick = (event) => {
          event.stopPropagation();
          const list = document.createElement("div");
          list.className = "popupList";
          for (const x of g) {
            const link = document.createElement("a");
            if (!("rent" in x)) {
              link.href = x.url;
              link.target = "_blank";
              link.rel = "noopener noreferrer";
              link.textContent =
                x.locality +
                " · " +
                (x.monthlyRent
                  ? money(x.monthlyRent) + " / month"
                  : "Rent not listed") +
                " · Housing.com #" +
                x.id +
                " · " +
                x.updated +
                " ↗";
              list.append(link);
              continue;
            }
            link.href = "/property/" + x.id;
            link.textContent =
              x.title + " · " + money(x.rent) + " · " + x.accuracy + " →";
            list.append(link);
            if (x.url) {
              const a = document.createElement("a");
              a.href = x.url;
              a.target = "_blank";
              a.rel = "noopener noreferrer";
              a.textContent = "Original listing ↗";
              list.append(a);
            }
          }
          popup.setLngLat(p.coords!).setDOMContent(list).addTo(m);
        };
        markers.push(
          new gl.Marker({ element: el }).setLngLat(p.coords!).addTo(m),
        );
      }
    }
    draw();
    m.on("moveend", draw);
    return () => {
      clearTimeout(timeout);
      map.current = null;
      m.remove();
    };
  }, [data, ads, street, fallback]);
  useEffect(() => {
    box.current
      ?.querySelectorAll<HTMLElement>(".marker")
      .forEach((el) =>
        el.classList.toggle(
          "hot",
          !!hover && !!el.dataset.ids?.split(" ").includes(hover),
        ),
      );
  }, [hover]);
  useEffect(() => {
    const m = map.current;
    if (m && focus?.coords) {
      m.flyTo({ center: focus.coords, zoom: 16, duration: 750 });
      m.once("moveend", () => {
        if (focus.accuracy === "Verified building" && m.getLayer("homes")) {
          const f = m.queryRenderedFeatures(m.project(focus.coords!), {
            layers: ["homes"],
          })[0];
          if (f?.id != null)
            m.setFeatureState(
              { source: "openmaptiles", sourceLayer: "building", id: f.id },
              { selected: true },
            );
        }
      });
    }
  }, [focus]);
  useEffect(() => {
    const m = map.current;
    if (!m || fallback) return;
    function apply() {
      if (!m) return;
      if (sat && !m.getSource("satellite")) {
        m.addSource("satellite", {
          type: "raster",
          tiles: [imagery],
          tileSize: 256,
          maxzoom: 14,
        });
        const firstLabel = m
          .getStyle()
          .layers.find((l) => l.type === "symbol")?.id;
        m.addLayer(
          {
            id: "satellite",
            type: "raster",
            source: "satellite",
            paint: { "raster-fade-duration": 180 },
          },
          firstLabel,
        );
      }
      if (m.getLayer("satellite"))
        m.setLayoutProperty(
          "satellite",
          "visibility",
          sat ? "visible" : "none",
        );
      if (m.getLayer("homes"))
        m.setLayoutProperty(
          "homes",
          "visibility",
          three && !sat ? "visible" : "none",
        );
    }
    if (m.getLayer("homes") || m.isStyleLoaded() || m.getLayer("satellite"))
      apply();
    else m.once("load", apply);
    return () => {
      m.off("load", apply);
    };
  }, [sat, three, street, data, ads, fallback]);
  if (fallback)
    return (
      <Street
        ads={ads}
        data={data}
        focus={focus}
        hover={hover}
        target={target}
      />
    );
  return (
    <div className="mapbox" data-rendered={msg === "" ? "yes" : "pending"}>
      <div className="absolute inset-0" ref={box} />
      {sat && <SatelliteCredit />}
      <div className="controls">
        <button aria-pressed={sat} onClick={() => setSat(!sat)}>
          Satellite
        </button>
        <button
          onClick={() => {
            const m = map.current;
            m?.easeTo({ pitch: three ? 0 : 50 });
            if (m?.getLayer("homes"))
              m.setLayoutProperty(
                "homes",
                "visibility",
                three || sat ? "none" : "visible",
              );
            setThree(!three);
          }}
        >
          {three ? "2D" : "3D"}
        </button>
        <button
          onClick={() => {
            setThree(true);
            setSat(false);
            setStreet(!street);
          }}
        >
          {street ? "Dark" : "Streets"}
        </button>
        <button
          onClick={() => {
            const b = map.current?.getBounds();
            if (b) {
              const u = new URLSearchParams(location.search);
              u.delete("page");
              u.set("bounds", b.toArray().flat().join());
              location.assign(target + "?" + u);
            }
          }}
        >
          Search this area
        </button>
      </div>
      <small className="legend">
        {msg ||
          (sat
            ? "Sentinel-2 · 2025"
            : "Zoom in for buildings · Heights estimated")}
      </small>
    </div>
  );
}
