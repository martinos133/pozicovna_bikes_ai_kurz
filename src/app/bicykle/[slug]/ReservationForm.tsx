"use client";

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createReservation, type ReservationState } from "@/app/actions";
import {
  EXTRAS,
  calculatePrice,
  countDays,
  discountFor,
  formatEur,
  formatEurWhole,
  formatPercent,
  todayISO,
  type Bike,
} from "@/lib/bikes";

type FieldName = keyof NonNullable<ReservationState["fieldErrors"]>;
const FIELD_ORDER: FieldName[] = ["from", "to", "quantity", "size", "name", "email", "phone"];

const noopSubscribe = () => () => {};
const initialState: ReservationState = {};

const inputClass =
  "w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-ink outline-none transition-[border-color,box-shadow] focus-visible:border-forest focus-visible:ring-2 focus-visible:ring-forest/20 aria-invalid:border-red-500";
const labelClass = "mb-1.5 block text-sm font-medium";

export function ReservationForm({ bike }: { bike: Bike }) {
  // Dnešný dátum počítame až v prehliadači, aby sa stránka mohla predgenerovať.
  const today = useSyncExternalStore(noopSubscribe, todayISO, () => "");
  const [state, formAction, pending] = useActionState(createReservation.bind(null, bike.slug), initialState);
  const formRef = useRef<HTMLFormElement>(null);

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

  const err = state.fieldErrors ?? {};

  // Po neúspešnom odoslaní presunieme kurzor na prvé chybné pole.
  useEffect(() => {
    const first = FIELD_ORDER.find((f) => state.fieldErrors?.[f]);
    if (first) (formRef.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  }, [state]);

  // Upozornenie pred zatvorením stránky s rozpísaným formulárom.
  const dirty = Boolean(form.from || form.name || form.email || form.phone || form.note);
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  /** Prepojí pole s jeho chybovou hláškou pre čítačky obrazovky. */
  const describe = (name: FieldName) =>
    err[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};

  const days = countDays(form.from, form.to);
  const price = calculatePrice(bike, days, form.quantity, form.extras);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-[2rem] border border-ink/10 bg-white/70 p-6 shadow-xl shadow-forest/5 sm:p-8"
    >
      <h2 className="font-display text-2xl font-bold">Rezervácia</h2>
      <p className="mt-1 text-sm text-ink/60">Platíte až pri vyzdvihnutí. Zrušenie zadarmo.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Field label="Vyzdvihnutie" name="from" error={err.from}>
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
            className={inputClass}
            {...describe("from")}
          />
        </Field>
        <Field label="Vrátenie" name="to" error={err.to}>
          <input
            type="date"
            name="to"
            required
            min={form.from || today || undefined}
            value={form.to}
            onChange={(e) => set("to", e.target.value)}
            className={inputClass}
            {...describe("to")}
          />
        </Field>
        <Field label="Počet kusov" name="quantity" error={err.quantity}>
          <select
            name="quantity"
            value={form.quantity}
            onChange={(e) => set("quantity", Number(e.target.value))}
            className={inputClass}
            {...describe("quantity")}
          >
            {Array.from({ length: bike.stock }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Veľkosť" name="size" error={err.size}>
          <select
            name="size"
            value={form.size}
            onChange={(e) => set("size", e.target.value)}
            className={inputClass}
            {...describe("size")}
          >
            {bike.sizes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>

      <fieldset className="mt-5">
        <legend className={labelClass}>Doplnky</legend>
        <div className="flex flex-wrap gap-2">
          {EXTRAS.map((e) => {
            const checked = form.extras.includes(e.id);
            return (
              <label
                key={e.id}
                className={`cursor-pointer rounded-full border px-3.5 py-2 text-sm transition-colors select-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sun has-[:focus-visible]:ring-offset-2 ${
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
                {e.label} +{formatEurWhole(e.pricePerDay)}/deň
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-3">
        <Field label="Meno a priezvisko" name="name" error={err.name}>
          <input
            name="name"
            required
            autoComplete="name"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputClass}
            {...describe("name")}
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="E-mail" name="email" error={err.email}>
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              spellCheck={false}
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              className={inputClass}
              {...describe("email")}
            />
          </Field>
          <Field label="Telefón" name="phone" error={err.phone}>
            <input
              type="tel"
              name="phone"
              required
              autoComplete="tel"
              inputMode="tel"
              placeholder="+421 900 123 456…"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              className={inputClass}
              {...describe("phone")}
            />
          </Field>
        </div>
        <Field label="Poznámka (nepovinné)">
          <textarea
            name="note"
            rows={2}
            maxLength={500}
            autoComplete="off"
            value={form.note}
            onChange={(e) => set("note", e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      {/* súhrn ceny – čítačka oznámi zmenu sumy */}
      <div aria-live="polite" aria-atomic="true" className="mt-6 rounded-2xl bg-paper-2/70 p-5 text-sm tabular-nums">
        {days > 0 ? (
          <>
            <Row
              label={`${bike.name} × ${form.quantity} · ${days} ${dayWord(days)}`}
              value={formatEur(price.bikeTotal)}
            />
            {price.discount > 0 && (
              <Row
                label={`Zľava ${formatPercent(discountFor(days))}`}
                value={`− ${formatEur(price.discountAmount)}`}
                accent
              />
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
        className="mt-5 w-full rounded-full bg-sun py-3.5 font-semibold text-white shadow-lg shadow-sun/30 transition-[filter,opacity] hover:brightness-110 disabled:opacity-60"
      >
        {pending ? "Odosielam…" : "Záväzne rezervovať"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
      {error && (
        <span id={`${name}-error`} className="mt-1 block text-xs font-medium text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-1 ${accent ? "font-medium text-sun" : ""}`}>
      <span className="min-w-0">{label}</span>
      <span className="shrink-0">{value}</span>
    </div>
  );
}

function dayWord(n: number) {
  if (n === 1) return "deň";
  if (n < 5) return "dni";
  return "dní";
}
