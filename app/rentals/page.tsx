import Link from "next/link";
import { Radar } from "lucide-react";
import Rentals from "@/components/Rentals";
import { istDate } from "@/lib/rentals";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Recent 1 BHK rental ads · 1 bhk flat for Ankit bhai",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    area?: string | string[];
    city?: string | string[];
    q?: string | string[];
  }>;
}) {
  const { city, q, area } = await searchParams;
  return (
    <>
      <header>
        <nav>
          <Link className="brand" href="/">
            <Radar />
            <span>
              1 bhk flat for <b>Ankit bhai</b>
            </span>
          </Link>
          <Link href="/">Back home</Link>
        </nav>
      </header>
      <main>
        <Rentals
          today={istDate()}
          area={typeof area === "string" ? area : ""}
          city={typeof city === "string" ? city : ""}
          q={typeof q === "string" ? q : ""}
        />
      </main>
    </>
  );
}
