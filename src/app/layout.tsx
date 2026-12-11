import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin", "latin-ext"] });
const body = Geist({ variable: "--font-body", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: { default: "Šľapaj — požičovňa bicyklov", template: "%s · Šľapaj" },
  description: "Požičovňa mestských, horských, cestných a elektrobicyklov. Rezervácia online za minútu.",
};

export const viewport: Viewport = { themeColor: "#f5f0e6" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sk" suppressHydrationWarning className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#obsah"
          className="fixed top-3 left-3 z-50 -translate-y-20 rounded-full bg-forest px-4 py-2 font-medium text-paper shadow-lg transition-[translate] focus:translate-y-0"
        >
          Preskočiť na obsah
        </a>
        <header className="sticky top-0 z-20 border-b border-ink/10 bg-paper/85 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
            <Link href="/" translate="no" className="font-display text-2xl font-extrabold tracking-tight text-forest">
              Šľapaj<span className="text-sun" aria-hidden="true">.</span>
            </Link>
            <div className="flex items-center gap-1 text-sm font-medium sm:gap-2">
              <Link href="/bicykle" className="rounded-full px-3 py-2 hover:bg-ink/5">
                Bicykle
              </Link>
              <Link href="/#cennik" className="hidden rounded-full px-3 py-2 hover:bg-ink/5 sm:block">
                Cenník
              </Link>
              <Link href="/#kontakt" className="hidden rounded-full px-3 py-2 hover:bg-ink/5 sm:block">
                Kontakt
              </Link>
              <Link href="/bicykle" className="rounded-full bg-forest px-4 py-2 text-paper hover:bg-forest-2">
                Rezervovať
              </Link>
            </div>
          </nav>
        </header>

        <main id="obsah" tabIndex={-1} className="flex-1 scroll-mt-24 outline-none">
          {children}
        </main>

        <footer id="kontakt" className="mt-24 bg-forest text-paper">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-3">
            <div>
              <p translate="no" className="font-display text-3xl font-extrabold">
                Šľapaj<span className="text-sun" aria-hidden="true">.</span>
              </p>
              <p className="mt-3 max-w-xs text-sm text-paper/70">
                Požičovňa bicyklov pri nábreží. Servisované bicykle, prilby a mapy tras v cene dobrej nálady.
              </p>
            </div>
            <div className="text-sm">
              <p className="mb-3 font-semibold uppercase tracking-wider text-sun-2">Kde nás nájdete</p>
              <p>Nábrežná 12</p>
              <p>811 01 Bratislava</p>
              <p className="mt-3">
                <a href="tel:+421900123456" className="hover:text-sun-2">
                  +421&nbsp;900&nbsp;123&nbsp;456
                </a>
              </p>
              <p>
                <a href="mailto:ahoj@slapaj.sk" className="hover:text-sun-2">
                  ahoj@slapaj.sk
                </a>
              </p>
            </div>
            <div className="text-sm">
              <p className="mb-3 font-semibold uppercase tracking-wider text-sun-2">Otváracie hodiny</p>
              <p>Po – Pi: 9:00 – 19:00</p>
              <p>So – Ne: 8:00 – 20:00</p>
              <p className="mt-3 text-paper/60">Sezóna apríl – október, v zime po dohode.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
