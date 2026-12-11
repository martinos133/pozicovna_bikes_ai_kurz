import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BIKES, BIKE_TYPES, formatEur, getBike } from "@/lib/bikes";
import { BikeIllustration } from "@/components/BikeIllustration";
import { ReservationForm } from "./ReservationForm";

export function generateStaticParams() {
  return BIKES.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/bicykle/[slug]">): Promise<Metadata> {
  const bike = getBike((await params).slug);
  return { title: bike?.name ?? "Bicykel nenájdený" };
}

export default async function BikePage({ params }: PageProps<"/bicykle/[slug]">) {
  const bike = getBike((await params).slug);
  if (!bike) notFound();

  return (
    <div className="mx-auto max-w-6xl px-5 pt-10">
      <Link href="/bicykle" className="text-sm font-medium text-ink/60 hover:text-forest">
        ← Späť na bicykle
      </Link>

      <div className="mt-6 grid gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="rounded-[2.5rem] bg-paper-2 p-8 sm:p-14">
            <BikeIllustration color={bike.color} type={bike.type} label={`Ilustrácia: ${bike.name}`} className="w-full" />
          </div>
          <span className="mt-8 inline-block rounded-full bg-forest/10 px-3 py-1 text-sm font-semibold text-forest">
            {BIKE_TYPES[bike.type]}
          </span>
          <h1 className="mt-3 font-display text-5xl font-extrabold tracking-tight text-forest">{bike.name}</h1>
          <p className="mt-4 text-lg text-ink/70">{bike.description}</p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {bike.features.map((f) => (
              <li key={f} className="flex items-center gap-3 rounded-2xl border border-ink/10 px-4 py-3">
                <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-sun text-xs font-bold text-white">
                  ✓
                </span>
                {f}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink/60">
            Veľkosti: {bike.sizes.join(", ")} · V&nbsp;požičovni máme {bike.stock}&nbsp;ks · {formatEur(bike.pricePerDay)}&nbsp;/&nbsp;deň
          </p>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <ReservationForm bike={bike} />
        </div>
      </div>
    </div>
  );
}
