import Link from "next/link";
import { Radar } from "lucide-react";
import Rentals from "@/components/Rentals";
import { istDate } from "@/lib/rentals";
export const dynamic = "force-dynamic";
export const metadata = { title: "Recent 1 BHK rental ads · FlatRadar NCR" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ city?: string | string[]; q?: string | string[] }>;
}) {
  const { city, q } = await searchParams;
  return (
    <>
      <header>
        <nav>
          <Link className="brand" href="/">
            <Radar />
            FlatRadar <b>NCR</b>
          </Link>
          <Link href="/">Back home</Link>
        </nav>
      </header>
      <main>
        <Rentals
          today={istDate()}
          city={typeof city === "string" ? city : ""}
          q={typeof q === "string" ? q : ""}
        />
      </main>
    </>
  );
}
