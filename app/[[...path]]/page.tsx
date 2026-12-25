import { istDate } from "@/lib/rentals";
import Site from "@/components/Site";
import { read } from "@/lib/database";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [route = "", id = "", extra] = (await params).path || [];
  if (
    extra ||
    ![
      "",
      "explore",
      "map",
      "saved",
      "compare",
      "insights",
      "locality",
      "property",
      "about",
      "sources",
      "privacy",
      "disclaimer",
    ].includes(route) ||
    Boolean(id) !== ["property", "locality"].includes(route)
  )
    notFound();
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams))
    for (const s of [v].flat()) if (s) q.append(k, s);
  const store = await read();
  if (route === "property" && !store.data.some((p) => p.id === id)) notFound();
  return (
    <Site
      today={istDate()}
      key={route + id + q}
      route={route}
      id={id}
      query={q.toString()}
      {...store}
    />
  );
}
