import type { Metadata } from "next";
import { connection } from "next/server";
import { formatDate, formatEur, getBike, todayISO } from "@/lib/bikes";
import { listReservations } from "@/lib/reservations";

export const metadata: Metadata = { title: "Rezervácie", robots: { index: false } };

export default async function AdminPage() {
  await connection();
  const today = todayISO();
  const all = (await listReservations()).sort((a, b) => a.from.localeCompare(b.from));
  const upcoming = all.filter((r) => r.to >= today);
  const past = all.filter((r) => r.to < today).reverse();
  const revenue = upcoming.reduce((s, r) => s + r.total, 0);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-14">
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-forest">Rezervácie</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <Stat label="Nadchádzajúce" value={String(upcoming.length)} />
        <Stat label="Dnes vyzdvihnutie" value={String(upcoming.filter((r) => r.from === today).length)} />
        <Stat label="Tržby (nadchádzajúce)" value={formatEur(revenue)} />
      </div>
      <Table title="Nadchádzajúce a prebiehajúce" rows={upcoming} today={today} />
      {past.length > 0 && <Table title="Ukončené" rows={past} today={today} />}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white/60 px-5 py-4">
      <p className="text-sm text-ink/60">{label}</p>
      <p className="font-display text-2xl font-bold">{value}</p>
    </div>
  );
}

function Table({ title, rows, today }: { title: string; rows: Awaited<ReturnType<typeof listReservations>>; today: string }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-ink/60">Zatiaľ žiadne rezervácie.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-ink/10 bg-white/60">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-2/70 text-xs tracking-wider text-ink/60 uppercase">
              <tr>
                {["Č.", "Termín", "Bicykel", "Zákazník", "Kontakt", "Suma"].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {rows.map((r) => (
                <tr key={r.id} className={r.from <= today && r.to >= today ? "bg-sun-2/15" : ""}>
                  <td className="px-4 py-3 font-mono text-xs">{r.id.toUpperCase()}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatDate(r.from)} – {formatDate(r.to)}
                  </td>
                  <td className="px-4 py-3">
                    {getBike(r.bikeSlug)?.name ?? r.bikeSlug} · {r.size} · {r.quantity} ks
                    {r.extras.length > 0 && <span className="block text-xs text-ink/50">+ {r.extras.join(", ")}</span>}
                  </td>
                  <td className="px-4 py-3">
                    {r.name}
                    {r.note && <span className="block text-xs text-ink/50">„{r.note}“</span>}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <a href={`mailto:${r.email}`} className="block hover:text-forest">{r.email}</a>
                    <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="text-ink/60 hover:text-forest">{r.phone}</a>
                  </td>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">{formatEur(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
