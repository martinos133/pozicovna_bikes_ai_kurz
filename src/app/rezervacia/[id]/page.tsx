import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EXTRAS, countDays, formatDate, formatEur, getBike } from "@/lib/bikes";
import { getReservation } from "@/lib/reservations";

export const metadata: Metadata = { title: "Rezervácia potvrdená", robots: { index: false } };

export default async function ConfirmationPage({ params }: PageProps<"/rezervacia/[id]">) {
  const r = await getReservation((await params).id);
  const bike = r && getBike(r.bikeSlug);
  if (!r || !bike) notFound();

  const days = countDays(r.from, r.to);
  const extras = EXTRAS.filter((e) => r.extras.includes(e.id)).map((e) => e.label);

  return (
    <div className="mx-auto max-w-2xl px-5 pt-16">
      <div className="grid size-16 place-items-center rounded-full bg-forest text-3xl text-paper">✓</div>
      <h1 className="mt-6 font-display text-5xl font-extrabold tracking-tight text-forest">Ďakujeme, {r.name.split(" ")[0]}!</h1>
      <p className="mt-3 text-lg text-ink/70">
        Rezervácia je prijatá. Bicykel pre vás pripravíme — stačí prísť s dokladom totožnosti.
      </p>

      <dl className="mt-10 divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-white/60 px-6">
        {[
          ["Číslo rezervácie", <span key="id" className="font-mono">{r.id.toUpperCase()}</span>],
          ["Bicykel", `${bike.name} · veľkosť ${r.size} · ${r.quantity} ks`],
          ["Termín", `${formatDate(r.from)} – ${formatDate(r.to)} (${days} ${days === 1 ? "deň" : days < 5 ? "dni" : "dní"})`],
          ["Doplnky", extras.length ? extras.join(", ") : "—"],
          ["Kontakt", `${r.email} · ${r.phone}`],
          ["Na úhradu pri vyzdvihnutí", <span key="t" className="font-display text-2xl font-bold text-forest">{formatEur(r.total)}</span>],
        ].map(([k, v]) => (
          <div key={String(k)} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-sm text-ink/60">{k}</dt>
            <dd className="font-medium sm:text-right">{v}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 text-sm text-ink/60">
        Ak potrebujete rezerváciu zmeniť alebo zrušiť, zavolajte nám na +421 900 123 456 a uveďte číslo rezervácie.
      </p>
      <Link href="/" className="mt-8 inline-block rounded-full bg-forest px-6 py-3 font-semibold text-paper hover:bg-forest-2">
        Späť na úvod
      </Link>
    </div>
  );
}
