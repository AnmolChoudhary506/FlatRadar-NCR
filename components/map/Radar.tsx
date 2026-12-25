import * as gl from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { money, type Flat } from "@/lib/model";
export default function Radar({
  data,
  focus,
  hover,
  target = "/explore",
}: {
  data: Flat[];
  focus?: Flat;
  hover?: string;
  target?: string;
}) {
  const box = useRef<HTMLDivElement>(null),
    map = useRef<gl.Map | null>(null),
    [three, setThree] = useState(true),
    [street, setStreet] = useState(false),
    [msg, message] = useState("Loading mapâ€¦");
  useEffect(() => {
    let m: gl.Map;
    try {
      m = new gl.Map({
        container: box.current!,
        style:
          "https://tiles.openfreemap.org/styles/" +
          (street ? "liberty" : "dark"),
        center: (data.length === 1 && data[0].coords) || [77.432, 28.533],
        zoom: data.length === 1 ? 15 : 10.4,
        pitch: 45,
        maxPitch: 75,
      });
    } catch {
      queueMicrotask(() => message("WebGL unavailable. Use list view."));
      return;
    }
    map.current = m;
    const bounds = new gl.LngLatBounds();
    for (const p of data) if (p.coords) bounds.extend(p.coords);
    if (data.length > 1 && !bounds.isEmpty())
      m.fitBounds(bounds, { padding: 60, maxZoom: 15, pitch: 45, duration: 0 });
    m.addControl(new gl.NavigationControl({ visualizePitch: true }));
    m.addControl(
      new gl.FullscreenControl({ container: box.current!.parentElement! }),
    );
    m.on("error", () => message("Some map data unavailable"));
    m.on("load", () => {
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
                "Estimated height Â· " + f.properties.render_height + " m",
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
      const groups = new Map<string, Flat[]>();
      for (const p of data) {
        if (!p.coords) continue;
        const pos = m.project(p.coords),
          key =
            m.getZoom() < 12
              ? [Math.floor(pos.x / 70), Math.floor(pos.y / 46)].join()
              : p.society && p.accuracy === "Society Location"
                ? p.locality + p.society
                : p.coords.join();
        groups.set(key, [...(groups.get(key) || []), p]);
      }
      for (const g of groups.values()) {
        const p = g[0],
          el = document.createElement("button");
        el.className = "marker";
        el.dataset.ids = g.map((x) => x.id).join(" ");
        el.textContent =
          money(Math.min(...g.map((x) => x.rent))) +
          (g.length > 1 ? " Â· " + g.length : "");
        el.onclick = (event) => { event.stopPropagation();
          const list = document.createElement("div");
          list.className = "popupList";
          for (const x of g) {
            const link = document.createElement("a");
            link.href = "/property/" + x.id;
            link.textContent =
              (x.demo ? "Demo Listing Â· " : "") +
              x.title +
              " Â· " +
              money(x.rent) +
              " Â· " +
              x.accuracy +
              " â†’";
            list.append(link);
            if (x.url) {
              const a = document.createElement("a");
              a.href = x.url;
              a.target = "_blank";
              a.rel = "noopener noreferrer";
              a.textContent = "Original listing â†—";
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
      map.current = null;
      m.remove();
    };
  }, [data, street]);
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
  return (
    <div className="mapbox">
      <div className="absolute inset-0" ref={box} />
      <div className="controls">
        <button
          onClick={() => {
            const m = map.current;
            m?.easeTo({ pitch: three ? 0 : 50 });
            if (m?.getLayer("homes"))
              m.setLayoutProperty(
                "homes",
                "visibility",
                three ? "none" : "visible",
              );
            setThree(!three);
          }}
        >
          {three ? "2D" : "3D"}
        </button>
        <button
          onClick={() => {
            setThree(true);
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
        {msg || "Zoom in for buildings Â· Heights estimated"}
      </small>
    </div>
  );
}
