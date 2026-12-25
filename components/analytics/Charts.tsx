import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { median, money, type Flat } from "@/lib/model";
export default function Charts({ data: d }: { data: Flat[] }) {
  const rents = d.map((x) => x.rent);
  function group(pairs: [string, number][], price = false) {
    const groups = new Map<string, number[]>();
    for (const [k, v] of pairs) groups.set(k, [...(groups.get(k) || []), v]);
    return Array.from(groups, ([name, a]) => ({
      name,
      value: price ? median(a) : a.length,
      count: a.length,
    })).sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  }
  if (!d.length) return <section>No matching observations</section>;
  const charts = {
    "Median by city ₹": group(
      d.map((p) => [p.city, p.rent]),
      true,
    ),
    "Median by locality ₹": group(
      d.map((p) => [p.locality, p.rent]),
      true,
    ),
    "Rent distribution ₹": group(d.map((p) => [String(p.rent), 1])),
    "Budget bands": group(
      d.map((p) => [
        Math.floor(p.rent / 5000) * 5 +
          "k–" +
          (Math.floor(p.rent / 5000) + 1) * 5 +
          "k",
        1,
      ]),
    ),
    Sources: group(d.map((p) => [p.source, 1])),
    Localities: group(d.map((p) => [p.locality, 1])),
    Amenities: group(
      d.flatMap((p) => p.amenities.map((a) => [a, 1] as [string, number])),
    ),
    "Ads by source date": group(d.map((p) => [p.first.slice(0, 10), 1])),
    "Recorded price changes · median ₹": group(
      d.flatMap((p) =>
        p.history.map(([t, r]) => [t.slice(0, 10), r] as [string, number]),
      ),
      true,
    ),
  };
  return (
    <>
      <p>
        Advertised asking rents · {d.length} observations · Completed
        transactions excluded
      </p>
      <div className="wrap">
        {Object.entries({
          Ads: d.length,
          "Median rent": money(median(rents)),
          Min: money(Math.min(...rents)),
          Max: money(Math.max(...rents)),
          "Median ft²": median(d.map((p) => p.area)) ?? "—",
          "Median / ft²": money(
            median(d.map((p) => (p.area ? p.rent / p.area : null))),
          ),
          "Median deposit": money(median(d.map((p) => p.deposit))),
          "Updated today (UTC)": d.filter((p) =>
            p.first.startsWith(new Date().toISOString().slice(0, 10)),
          ).length,
        }).map(([k, v]) => (
          <section key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </section>
        ))}
      </div>
      <div className="cards">
        {Object.entries(charts).map(([title, rows]) => (
          <section key={title}>
            <h3>{title}</h3>
            {rows.length ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={rows}>
                  <XAxis dataKey="name" fontSize={10} />
                  <YAxis width={48} fontSize={11} />
                  <Tooltip contentStyle={{ background: "#111827" }} />
                  <Bar dataKey="value" fill="#49E3BB" radius={5} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              "No history available"
            )}
          </section>
        ))}
      </div>
    </>
  );
}
