import Link from "next/link";
import { money } from "@/lib/model";
import { demo } from "./fixtures";

export const metadata = { title: "Demo apartments", robots: { index: false } };

export default function DemoPage() {
  return (
    <main className="py-8">
      <div className="flex justify-between">
        <Link href="/">← Home</Link>
        <Link href="/rentals">Browse rental ads →</Link>
      </div>
      <h1>Demo apartments</h1>
      <p className="mb-6">These 16 examples use sample photos and prices. They cannot be rented.</p>
      <div className="cards items-start">
        {demo().map((p, i) => (
          <article key={p.id}>
            <div className="photo" style={{
              backgroundImage: "url(/rooms.webp)",
              backgroundSize: "202% 202%",
              backgroundPosition: (i % 2 ? "right" : "left") + (i % 4 > 1 ? " bottom" : " top"),
            }}>
              <span className="rounded-lg px-3 py-1">Demo listing</span>
            </div>
            <div className="body">
              <strong className="text-xl">{money(p.rent)} / month</strong>
              <h2>{p.title}</h2>
              <p>{p.locality}, {p.city}</p>
              <p>{p.furnishing} · {p.area} ft² · Floor {p.floor} of {p.floors}</p>
              <details>
                <summary>Costs and amenities</summary>
                <p>Deposit {money(p.deposit)}</p>
                <p>Brokerage {money(p.brokerage)}</p>
                <p>Monthly maintenance {money(p.maintenance)}</p>
                <p>{p.amenities.join(", ")}</p>
              </details>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
