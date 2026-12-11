"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { createReservation, type ReservationState } from "@/app/actions";
import { EXTRAS, calculatePrice, countDays, discountFor, formatEur, todayISO, type Bike } from "@/lib/bikes";

const noopSubscribe = () => () => {};
const initialState: ReservationState = {};

export function ReservationForm({ bike }: { bike: Bike }) {
  // Dnešný dátum počítame až v prehliadači, aby sa stránka mohla predgenerovať.
  const today = useSyncExternalStore(noopSubscribe, todayISO, () => "");
  const [state, formAction, pending] = useActionState(createReservation.bind(null, bike.slug), initialState);

  // Všetky polia sú riadené, takže po chybe validácie sa nevymažú.
  const [form, setForm] = useState({
    from: "",
    to: "",
    quantity: 1,
    size: bike.sizes[Math.floor(bike.sizes.length / 2)],
    extras: [] as string[],
    name: "",
    email: "",
    phone: "",
    note: "",
  });
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const days = countDays(form.from, form.to);
  const price = calculatePrice(bike, days, form.quantity, form.extras);
  const err = state.fieldErrors ?? {};

  const input =
    "w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/20";
  const label = "mb-1.5 block text-sm font-medium";

  return (
    <form action={formAction} className="rounded-[2rem] border border-ink/10 bg-white/70 p-6 shadow-xl shadow-forest/5 sm:p-8">
      <h2 className="font-display text-2xl font-bold">Rezervácia</h2>
      <p className="mt-1 text-sm text-ink/60">Platíte až pri vyzdvihnutí. Zrušenie zadarmo.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Field label="Vyzdvihnutie" error={err.from} className={label}>
          <input
            type="date"
            name="from"
            required
            min={today || undefined}
            value={form.from}
            onChange={(e) => {
              const from = e.target.value;
              setForm((f) => ({ ...f, from, to: !f.to || f.to < from ? from : f.to }));
            }}
            className={input}
          />
        </Field>
        <Field label="Vrátenie" error={err.to} className={label}>
          <input
            type="date"
            name="to"
            required
            min={form.from || today || undefined}
            value={form.to}
            onChange={(e) => set("to", e.target.value)}
            className={input}
          />
        </Field>
        <Field label="Počet kusov" error={err.quantity} className={label}>
          <select name="quantity" value={form.quantity} onChange={(e) => set("quantity", Number(e.target.value))} className={input}>
            {Array.from({ length: bike.stock }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Veľkosť" error={err.size} className={label}>
          <select name="size" value={form.size} onChange={(e) => set("size", e.target.value)} className={input}>
            {bike.sizes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>

      <fieldset className="mt-5">
        <legend className={label}>Doplnky</legend>
        <div className="flex flex-wrap gap-2">
          {EXTRAS.map((e) => {
            const checked = form.extras.includes(e.id);
            return (
              <label
                key={e.id}
                className={`cursor-pointer rounded-full border px-3.5 py-2 text-sm transition select-none ${
                  checked ? "border-forest bg-forest text-paper" : "border-ink/15 hover:border-forest"
                }`}
              >
                <input
                  type="checkbox"
                  name="extras"
                  value={e.id}
                  checked={checked}
                  onChange={() => set("extras", checked ? form.extras.filter((x) => x !== e.id) : [...form.extras, e.id])}
                  className="sr-only"
                />
                {e.label} +{e.pricePerDay} €/deň
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-3">
        <Field label="Meno a priezvisko" error={err.name} className={label}>
          <input name="name" required autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} className={input} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="E-mail" error={err.email} className={label}>
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              className={input}
            />
          </Field>
          <Field label="Telefón" error={err.phone} className={label}>
            <input
              type="tel"
              name="phone"
              required
              autoComplete="tel"
              placeholder="+421 …"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              className={input}
            />
          </Field>
        </div>
        <Field label="Poznámka (nepovinné)" className={label}>
          <textarea name="note" rows={2} maxLength={500} value={form.note} onChange={(e) => set("note", e.target.value)} className={input} />
        </Field>
      </div>

      {/* súhrn ceny */}
      <div className="mt-6 rounded-2xl bg-paper-2/70 p-5 text-sm">
        {days > 0 ? (
          <>
            <Row label={`${bike.name} × ${form.quantity} · ${days} ${dayWord(days)}`} value={formatEur(price.bikeTotal)} />
            {price.discount > 0 && (
              <Row label={`Zľava ${Math.round(discountFor(days) * 100)} %`} value={`− ${formatEur(price.discountAmount)}`} accent />
            )}
            {price.extrasTotal > 0 && <Row label="Doplnky" value={formatEur(price.extrasTotal)} />}
            <div className="mt-3 flex items-baseline justify-between border-t border-ink/10 pt-3">
              <span className="font-semibold">Spolu</span>
              <span className="font-display text-3xl font-bold text-forest">{formatEur(price.total)}</span>
            </div>
          </>
        ) : (
          <p className="text-ink/60">Vyberte termín a hneď uvidíte cenu.</p>
        )}
      </div>

      {state.error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-5 w-full rounded-full bg-sun py-3.5 font-semibold text-white shadow-lg shadow-sun/30 transition hover:brightness-110 disabled:opacity-60"
      >
        {pending ? "Odosielam…" : "Záväzne rezervovať"}
      </button>
    </form>
  );
}

function Field({
  label,
  error,
  className,
  children,
}: {
  label: string;
  error?: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className={className}>{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-1 ${accent ? "font-medium text-sun" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function dayWord(n: number) {
  if (n === 1) return "deň";
  if (n < 5) return "dni";
  return "dní";
}
