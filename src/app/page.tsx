import Link from "next/link";
import { BIKES, BIKE_TYPES, formatEur, formatEurWhole, formatPercent, type BikeType } from "@/lib/bikes";
import { BikeCard } from "@/components/BikeCard";
import { BikeIllustration } from "@/components/BikeIllustration";

const steps = [
  { n: "01", title: "Vyberte bicykel", text: "Mestský, horský, cestný alebo elektro. Každý je po servise a pripravený na cestu." },
  { n: "02", title: "Zarezervujte termín", text: "Zvoľte dni, veľkosť a doplnky. Cenu vidíte hneď, platíte až pri vyzdvihnutí." },
  { n: "03", title: "Vyzdvihnite a šľapte", text: "Prídete s dokladom totožnosti, nastavíme vám sedlo a môžete vyraziť." },
];

export default function Home() {
  const featured = BIKES.slice(0, 3);
  const types = Object.entries(BIKE_TYPES) as [BikeType, string][];

  return (
    <>
      {/* hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-14 pb-20 md:grid-cols-[1.1fr_1fr] md:pt-24">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-forest/20 px-3 py-1 text-sm font-medium text-forest">
              <span aria-hidden="true" className="size-2 rounded-full bg-sun" /> Sezóna je otvorená
            </p>
            <h1 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight text-forest sm:text-7xl">
              Požičajte si bicykel a&nbsp;vyrazte <span className="text-sun">ešte dnes.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-ink/70">
              Od pohodlných mestských bicyklov po elektro na celodenné výlety. Rezervácia online za minútu, prilba ku každému
              bicyklu.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/bicykle" className="rounded-full bg-sun px-6 py-3.5 font-semibold text-white shadow-lg shadow-sun/30 hover:brightness-110">
                Vybrať bicykel
              </Link>
              <Link href="#cennik" className="rounded-full border border-ink/15 px-6 py-3.5 font-semibold hover:bg-ink/5">
                Pozrieť cenník
              </Link>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-ink/10 pt-6">
              {[
                ["bicyklov", String(BIKES.reduce((s, b) => s + b.stock, 0))],
                ["na deň", `od\u00a0${formatEurWhole(Math.min(...BIKES.map((b) => b.pricePerDay)))}`],
                ["od 7 dní", `−${formatPercent(0.2)}`],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm text-ink/60">{label}</dt>
                  <dd className="font-display text-2xl font-bold text-forest tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <div className="absolute inset-0 -z-10 translate-x-6 translate-y-6 rounded-[3rem] bg-sun-2/50" />
            <div className="rounded-[3rem] bg-forest p-8 sm:p-12">
              <BikeIllustration
                color="#f4a261"
                type="elektro"
                className="w-full [&_*[stroke='#1d1d1b']]:stroke-paper [&_circle[fill='#1d1d1b']]:fill-paper [&_rect]:fill-paper"
              />
            </div>
          </div>
        </div>
      </section>

      {/* typy */}
      <section className="border-y border-ink/10 bg-paper-2/60">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-3 px-5 py-6">
          {types.map(([key, label]) => (
            <Link
              key={key}
              href={`/bicykle?typ=${key}`}
              className="rounded-full border border-ink/10 bg-paper px-5 py-2 text-sm font-medium hover:border-forest hover:text-forest"
            >
              {label}
            </Link>
          ))}
        </div>
      </section>

      {/* ako to funguje */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-4xl font-extrabold tracking-tight text-forest">Ako to funguje</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="rounded-3xl border border-ink/10 p-7">
              <p aria-hidden="true" className="font-display text-5xl font-extrabold text-sun">
                {s.n}
              </p>
              <h3 className="mt-4 font-display text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-ink/70">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* obľúbené */}
      <section className="mx-auto max-w-6xl px-5">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-extrabold tracking-tight text-forest">Najobľúbenejšie</h2>
          <Link href="/bicykle" className="font-semibold text-sun hover:underline">
            Všetky bicykle <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((b) => (
            <BikeCard key={b.slug} bike={b} />
          ))}
        </div>
      </section>

      {/* cenník */}
      <section id="cennik" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24">
        <div className="grid gap-10 rounded-[2.5rem] bg-forest p-8 text-paper sm:p-12 md:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 className="font-display text-4xl font-extrabold tracking-tight">Cenník</h2>
            <p className="mt-4 text-paper/70">
              Cena je za celý deň (vyzdvihnutie od otvorenia, vrátenie do zatvorenia). Pri dlhšom prenájme automaticky
              zľavňujeme.
            </p>
            <div className="mt-8 flex gap-3">
              <div className="rounded-2xl bg-paper/10 px-5 py-4">
                <p className="font-display text-3xl font-bold text-sun-2">−{formatPercent(0.1)}</p>
                <p className="text-sm text-paper/70">od 3 dní</p>
              </div>
              <div className="rounded-2xl bg-paper/10 px-5 py-4">
                <p className="font-display text-3xl font-bold text-sun-2">−{formatPercent(0.2)}</p>
                <p className="text-sm text-paper/70">od 7 dní</p>
              </div>
            </div>
            <p className="mt-8 text-sm text-paper/60">Záloha {formatEurWhole(50)} / bicykel, elektro {formatEurWhole(150)}. Platba kartou alebo v&nbsp;hotovosti.</p>
          </div>
          <ul className="divide-y divide-paper/15">
            {BIKES.map((b) => (
              <li key={b.slug}>
                <Link href={`/bicykle/${b.slug}`} className="flex items-center justify-between gap-4 py-4 hover:text-sun-2">
                  <span>
                    <span className="font-semibold">{b.name}</span>
                    <span className="ml-2 text-sm text-paper/50">{BIKE_TYPES[b.type]}</span>
                  </span>
                  <span className="font-display text-lg font-bold tabular-nums">{formatEur(b.pricePerDay)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
