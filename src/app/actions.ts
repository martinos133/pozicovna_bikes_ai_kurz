"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { EXTRAS, calculatePrice, countDays, getBike, todayISO } from "@/lib/bikes";
import { addReservation } from "@/lib/reservations";

export type ReservationState = {
  error?: string;
  fieldErrors?: Partial<Record<"from" | "to" | "quantity" | "size" | "name" | "email" | "phone", string>>;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DAYS = 30;

export async function createReservation(
  bikeSlug: string,
  _prev: ReservationState,
  formData: FormData,
): Promise<ReservationState> {
  const bike = getBike(bikeSlug);
  if (!bike) return { error: "Tento bicykel neexistuje." };

  const str = (k: string) => String(formData.get(k) ?? "").trim();
  const from = str("from");
  const to = str("to");
  const quantity = Number(str("quantity"));
  const size = str("size");
  const name = str("name");
  const email = str("email");
  const phone = str("phone");
  const note = str("note").slice(0, 500);
  const extraIds: string[] = EXTRAS.map((e) => e.id);
  const extras = formData.getAll("extras").map(String).filter((e) => extraIds.includes(e));

  const fieldErrors: ReservationState["fieldErrors"] = {};
  const today = todayISO();
  if (!DATE_RE.test(from)) fieldErrors.from = "Zadajte dátum vyzdvihnutia.";
  else if (from < today) fieldErrors.from = "Dátum nemôže byť v minulosti.";
  if (!DATE_RE.test(to)) fieldErrors.to = "Zadajte dátum vrátenia.";
  else if (DATE_RE.test(from) && to < from) fieldErrors.to = "Vrátenie musí byť po vyzdvihnutí.";
  const days = countDays(from, to);
  if (!fieldErrors.to && days > MAX_DAYS) fieldErrors.to = `Maximálne ${MAX_DAYS} dní.`;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > bike.stock)
    fieldErrors.quantity = `Vyberte 1 až ${bike.stock} ks.`;
  if (!bike.sizes.includes(size)) fieldErrors.size = "Vyberte veľkosť.";
  if (name.length < 2) fieldErrors.name = "Zadajte meno a priezvisko.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = "Zadajte platný e-mail.";
  if (!/^\+?[\d\s]{9,15}$/.test(phone)) fieldErrors.phone = "Zadajte platné telefónne číslo.";

  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const { total } = calculatePrice(bike, days, quantity, extras);
  const reservation = await addReservation(
    { bikeSlug, from, to, quantity, size, extras, name, email, phone, note, total },
    bike.stock,
  );
  if (!reservation) {
    return { error: "V zvolenom termíne už nemáme dosť voľných kusov. Skúste iný termín alebo menej kusov." };
  }

  revalidatePath("/admin");
  redirect(`/rezervacia/${reservation.id}`);
}
