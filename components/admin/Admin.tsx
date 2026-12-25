"use client";
import { useState } from "react";
import type { Flat } from "@/lib/model";
type Dashboard = {
  properties: { id: string; status: string; data: Flat }[];
  sources: { source: string; enabled: boolean }[];
  duplicates: { a: string; b: string; score: number }[];
  logs: {
    source: string;
    at: string;
    ok: boolean;
    added: number;
    updated: number;
  }[];
};
export default function Admin() {
  const [token, set] = useState(""),
    [data, show] = useState<Dashboard>(),
    [msg, note] = useState(""),
    [raw, load] = useState(""),
    [source, name] = useState("");
  async function run(action: string, id = "", b = "") {
    if (
      !["read", "export"].includes(action) &&
      !confirm(action + " " + id + "?")
    )
      return;
    const extra =
      action === "coordinates"
        ? {
            x: Number(prompt("Verified longitude")),
            y: Number(prompt("Verified latitude")),
            evidence: prompt("Verification source"),
          }
        : {};
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
          id,
          b,
          ...extra,
          raw: action === "import" ? raw : "",
        }),
      });
      if (!res.ok) throw Error();
      const json = await res.json();
      if (action === "export") {
        const a = document.createElement("a");
        a.download = "properties.json";
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify(json.properties)]),
        );
        a.click();
        URL.revokeObjectURL(a.href);
        return;
      }
      if (!json.properties) {
        await run("read");
        note(JSON.stringify(json));
        return;
      }
      show(json);
      note("Updated");
    } catch {
      note("Request failed. Check authorization and input.");
    }
  }
  return (
    <>
      <input
        type="password"
        placeholder="Admin secret"
        onChange={(e) => set(e.target.value)}
      />
      <button onClick={() => run("read")}>Authenticate</button>
      <p>{msg}</p>
      {data && (
        <>
          <section>
            {data.properties.length} total ·{" "}
            {["Active", "Stale", "Unconfirmed", "Inactive"]
              .map(
                (s) =>
                  s +
                  " " +
                  data.properties.filter((p) => p.status === s).length,
              )
              .join(" · ")}{" "}
            · Missing coordinates{" "}
            {data.properties.filter((p) => !p.data.coords).length} · Pending
            duplicates {data.duplicates.length} · Enabled{" "}
            {data.sources.filter((s) => s.enabled).length}
          </section>
          <button onClick={() => run("sync")}>Run sync</button>
          <button onClick={() => run("export")}>Export JSON</button>
          <section>
            <input
              placeholder="Authorized feed name"
              onChange={(e) => name(e.target.value)}
            />
            <input
              type="file"
              accept=".csv,.json"
              onChange={async (e) => load(await e.target.files![0].text())}
            />
            <button onClick={() => run("import", source)}>Import</button>
          </section>
          {data.sources.map((s) => (
            <section key={s.source}>
              {s.source} ·{" "}
              {[
                "Magicbricks",
                "Housing.com",
                "99acres",
                "NoBroker",
                "Square Yards",
              ].includes(s.source) ? (
                "Locked"
              ) : (
                <button onClick={() => run("toggle", s.source)}>
                  {s.enabled ? "Disable" : "Enable"}
                </button>
              )}
            </section>
          ))}
          {data.duplicates.map((d) => (
            <section key={d.a + d.b}>
              {d.a} + {d.b} · {d.score}%{" "}
              <button onClick={() => run("approve", d.a, d.b)}>Approve</button>
              <button onClick={() => run("reject", d.a, d.b)}>Reject</button>
            </section>
          ))}
          {data.properties.map((p) => (
            <details key={p.id}>
              <summary>
                {p.data.title} · {p.id} · {p.status}{" "}
                {!p.data.coords && "Missing coordinates"}
              </summary>
              <pre className="overflow-auto">
                {JSON.stringify(p.data, null, 2)}
              </pre>
              <button onClick={() => run("coordinates", p.id)}>
                Correct coordinates
              </button>
              <button onClick={() => run("inactive", p.id)}>
                Mark inactive
              </button>
            </details>
          ))}
          <h2>Sync logs</h2>
          <pre className="overflow-auto">
            {JSON.stringify(data.logs, null, 2)}
          </pre>
        </>
      )}
    </>
  );
}
