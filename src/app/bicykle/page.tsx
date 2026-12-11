import type { Metadata } from "next";
import Link from "next/link";
import { BIKES, BIKE_TYPES, type BikeType } from "@/lib/bikes";
import { BikeCard } from "@/components/BikeCard";

export const metadata: Metadata = { title: "Bicykle" };

export default async function BikesPage({ searchParams }: PageProps<"/bicykle">) {
  const { typ } = await searchParams;
  const active = typeof typ === "string" && typ in BIKE_TYPES ? (typ as BikeType) : null;
  const bikes = active ? BIKES.filter((b) => b.type === active) : BIKES;
  const tabs: [BikeType | null, string][] = [[null, "Všetky"], ...(Object.entries(BIKE_TYPES) as [BikeType, string][])];

  return (
    <div className="mx-auto max-w-6xl px-5 pt-14">
      <h1 className="font-display text-5xl font-extrabold tracking-tight text-forest">Naše bicykle</h1>
      <p className="mt-3 max-w-xl text-ink/70">Vyberte si bicykel, pozrite detaily a zarezervujte si termín.</p>

      <nav aria-label="Filter podľa typu" className="mt-8 flex flex-wrap gap-2">
        {tabs.map(([key, label]) => {
          const isActive = key === active;
          return (
            <Link
              key={label}
              href={key ? `/bicykle?typ=${key}` : "/bicykle"}
              aria-current={isActive ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                isActive ? "bg-forest text-paper" : "border border-ink/10 hover:border-forest hover:text-forest"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <h2 className="sr-only">Zoznam bicyklov</h2>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {bikes.map((b) => (
          <BikeCard key={b.slug} bike={b} />
        ))}
      </div>
    </div>
  );
}
