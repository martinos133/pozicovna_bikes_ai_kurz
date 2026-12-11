import Link from "next/link";
import { BIKE_TYPES, formatEur, type Bike } from "@/lib/bikes";
import { BikeIllustration } from "./BikeIllustration";

export function BikeCard({ bike }: { bike: Bike }) {
  return (
    <Link
      href={`/bicykle/${bike.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white/60 transition hover:-translate-y-1 hover:border-ink/20 hover:shadow-xl hover:shadow-forest/10"
    >
      <div className="relative bg-paper-2 px-6 pt-8 pb-4">
        <span className="absolute top-4 left-4 rounded-full bg-paper px-3 py-1 text-xs font-semibold text-forest">
          {BIKE_TYPES[bike.type]}
        </span>
        <BikeIllustration color={bike.color} type={bike.type} className="mx-auto w-full max-w-[260px] transition group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-bold">{bike.name}</h3>
        <p className="mt-1 text-sm text-ink/60">{bike.tagline}</p>
        <div className="mt-auto flex items-end justify-between pt-6">
          <p>
            <span className="font-display text-2xl font-bold">{formatEur(bike.pricePerDay)}</span>
            <span className="text-sm text-ink/60"> / deň</span>
          </p>
          <span className="rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper transition group-hover:bg-sun">
            Detail →
          </span>
        </div>
      </div>
    </Link>
  );
}
