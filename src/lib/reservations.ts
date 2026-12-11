import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { randomUUID } from "node:crypto";

export type Reservation = {
  id: string;
  bikeSlug: string;
  from: string; // YYYY-MM-DD
  to: string; // YYYY-MM-DD
  quantity: number;
  size: string;
  extras: string[];
  name: string;
  email: string;
  phone: string;
  note: string;
  total: number;
  createdAt: string;
};

// Jednoduché úložisko v JSON súbore. Na produkciu ho nahraďte databázou.
// Na Verceli sa do projektu zapisovať nedá, preto ide súbor do dočasného priečinka /tmp.
// Ten je však pre každú inštanciu servera zvlášť a maže sa, takže rezervácie sa tam môžu stratiť.
const FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), "reservations.json")
  : path.join(process.cwd(), "data", "reservations.json");

let queue: Promise<unknown> = Promise.resolve();

/** Zápisy idú po jednom, aby sa dve rezervácie naraz neprepísali. */
function serialized<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

export async function listReservations(): Promise<Reservation[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as Reservation[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

export async function getReservation(id: string) {
  return (await listReservations()).find((r) => r.id === id);
}

/** Koľko kusov daného bicykla je už rezervovaných v niektorý deň z intervalu (maximum cez dni). */
export function bookedUnits(all: Reservation[], bikeSlug: string, from: string, to: string) {
  const relevant = all.filter((r) => r.bikeSlug === bikeSlug && r.from <= to && r.to >= from);
  let max = 0;
  for (let d = new Date(from + "T00:00:00Z"); d <= new Date(to + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
    const day = d.toISOString().slice(0, 10);
    const sum = relevant.filter((r) => r.from <= day && r.to >= day).reduce((s, r) => s + r.quantity, 0);
    if (sum > max) max = sum;
  }
  return max;
}

/** Uloží rezerváciu, ak je dosť voľných kusov. Vráti null, ak nie sú. */
export function addReservation(
  data: Omit<Reservation, "id" | "createdAt">,
  stock: number,
): Promise<Reservation | null> {
  return serialized(async () => {
    const all = await listReservations();
    if (bookedUnits(all, data.bikeSlug, data.from, data.to) + data.quantity > stock) return null;
    const reservation: Reservation = { ...data, id: randomUUID().slice(0, 8), createdAt: new Date().toISOString() };
    all.push(reservation);
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(all, null, 2));
    return reservation;
  });
}
