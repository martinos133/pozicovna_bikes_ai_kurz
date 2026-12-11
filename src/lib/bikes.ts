export type BikeType = "mestsky" | "horsky" | "elektro" | "cestny" | "detsky";

export type Bike = {
  slug: string;
  name: string;
  type: BikeType;
  pricePerDay: number; // EUR
  stock: number; // počet kusov v požičovni
  sizes: string[];
  tagline: string;
  description: string;
  features: string[];
  color: string; // farba rámu pre ilustráciu
};

export const BIKE_TYPES: Record<BikeType, string> = {
  mestsky: "Mestské",
  horsky: "Horské",
  elektro: "Elektrobicykle",
  cestny: "Cestné",
  detsky: "Detské",
};

export const BIKES: Bike[] = [
  {
    slug: "mestsky-classic",
    name: "Mestský Classic",
    type: "mestsky",
    pricePerDay: 15,
    stock: 8,
    sizes: ["S", "M", "L"],
    tagline: "Pohodlná jazda po meste a nábreží",
    description:
      "Vzpriamený posed, košík vpredu a 7-rýchlostný náboj. Ideálny na výlet po meste, k jazeru alebo na kávu.",
    features: ["7 rýchlostí v náboji", "Košík a nosič", "Blatníky a svetlá", "Zámok v cene"],
    color: "#2f6b8a",
  },
  {
    slug: "horsky-trail",
    name: "Horský Trail 29",
    type: "horsky",
    pricePerDay: 25,
    stock: 6,
    sizes: ["M", "L", "XL"],
    tagline: "Na lesné cesty a single traily",
    description:
      "Hardtail s 29\" kolesami, odpruženou vidlicou 120 mm a hydraulickými brzdami. Zvládne šotolinu aj korene.",
    features: ["Vidlica 120 mm", "Hydraulické kotúčové brzdy", "1×12 prevodov", "Bezdušové plášte"],
    color: "#c4502a",
  },
  {
    slug: "elektro-tour",
    name: "E-Tour 500",
    type: "elektro",
    pricePerDay: 39,
    stock: 5,
    sizes: ["M", "L"],
    tagline: "Kopce bez námahy, dojazd až 110 km",
    description:
      "Trekingový elektrobicykel so stredovým motorom a batériou 500 Wh. Na celodenné výlety aj pre menej trénovaných.",
    features: ["Stredový motor 85 Nm", "Batéria 500 Wh", "Dojazd 60–110 km", "Nabíjačka v cene"],
    color: "#1f6f4a",
  },
  {
    slug: "elektro-mtb",
    name: "E-MTB Ridge",
    type: "elektro",
    pricePerDay: 49,
    stock: 3,
    sizes: ["M", "L"],
    tagline: "Celoodpružený elektro na hory",
    description:
      "Plne odpružený horský elektrobicykel s 140 mm zdvihom. Vyvezie vás hore, dole sa už len bavíte.",
    features: ["Zdvih 140/140 mm", "Batéria 625 Wh", "4-piestové brzdy", "Teleskopická sedlovka"],
    color: "#3b3b3b",
  },
  {
    slug: "cestny-aero",
    name: "Cestný Aero",
    type: "cestny",
    pricePerDay: 29,
    stock: 4,
    sizes: ["52", "54", "56", "58"],
    tagline: "Ľahký karbón na rýchle kilometre",
    description:
      "Karbónový rám, 2×11 prevodov a kotúčové brzdy. Pre tých, ktorí si chcú dať okruh okolo jazera v tempe.",
    features: ["Karbónový rám 8,4 kg", "2×11 prevodov", "Kotúčové brzdy", "Pedále SPD na požiadanie"],
    color: "#b8892d",
  },
  {
    slug: "detsky-24",
    name: "Detský 24\"",
    type: "detsky",
    pricePerDay: 9,
    stock: 6,
    sizes: ["20\"", "24\""],
    tagline: "Pre deti od 6 do 12 rokov",
    description:
      "Ľahký hliníkový bicykel s nízkym nástupom a jednoduchým radením. Prilba pre dieťa je v cene.",
    features: ["Hliníkový rám", "8 rýchlostí", "V-brzdy", "Detská prilba zdarma"],
    color: "#d4568c",
  },
];

export function getBike(slug: string): Bike | undefined {
  return BIKES.find((b) => b.slug === slug);
}

export const EXTRAS = [
  { id: "prilba", label: "Prilba", pricePerDay: 2 },
  { id: "detska-sedacka", label: "Detská sedačka", pricePerDay: 4 },
  { id: "brasna", label: "Brašna na nosič", pricePerDay: 3 },
] as const;

export type ExtraId = (typeof EXTRAS)[number]["id"];

/** Počet dní prenájmu vrátane prvého aj posledného dňa. */
export function countDays(from: string, to: string): number {
  const a = Date.parse(from + "T00:00:00Z");
  const b = Date.parse(to + "T00:00:00Z");
  if (Number.isNaN(a) || Number.isNaN(b) || b < a) return 0;
  return Math.round((b - a) / 86_400_000) + 1;
}

export function discountFor(days: number): number {
  if (days >= 7) return 0.2;
  if (days >= 3) return 0.1;
  return 0;
}

export function calculatePrice(
  bike: Bike,
  days: number,
  quantity: number,
  extras: string[],
) {
  const bikeTotal = bike.pricePerDay * days * quantity;
  const discount = discountFor(days);
  const discountAmount = Math.round(bikeTotal * discount * 100) / 100;
  const extrasTotal = EXTRAS.filter((e) => extras.includes(e.id)).reduce(
    (sum, e) => sum + e.pricePerDay * days * quantity,
    0,
  );
  return {
    bikeTotal,
    discount,
    discountAmount,
    extrasTotal,
    total: Math.round((bikeTotal - discountAmount + extrasTotal) * 100) / 100,
  };
}

export function formatEur(n: number) {
  return new Intl.NumberFormat("sk-SK", { style: "currency", currency: "EUR" }).format(n);
}

/** Suma bez centov, napr. „9 €“ (s nezlomiteľnou medzerou). */
export function formatEurWhole(n: number) {
  return new Intl.NumberFormat("sk-SK", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
}

/** Percento so slovenskou nezlomiteľnou medzerou, napr. „10 %“. */
export function formatPercent(fraction: number) {
  return new Intl.NumberFormat("sk-SK", { style: "percent" }).format(fraction);
}

/** Dnešný dátum (YYYY-MM-DD) v slovenskom časovom pásme. */
export function todayISO() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Bratislava" }).format(new Date());
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("sk-SK", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso + "T00:00:00Z"),
  );
}
