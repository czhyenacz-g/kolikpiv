import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pivní institut ekonomických studií | Kolikpiv.cz",
  description:
    "Pivní institut zkoumá běžné i nevšední otázky pomocí univerzální jednotky hodnoty: piva.",
  alternates: { canonical: "/institut" },
};

export default function InstitutPage() {
  return (
    <div className="min-h-screen flex justify-center p-4">
      <div className="w-full max-w-md py-8">
        <div className="mb-6">
          <Link
            href="/"
            className="font-mono text-xs text-stone-400 hover:text-amber-400 transition-colors"
          >
            ← kolikpiv.cz
          </Link>
        </div>

        <div className="bg-[#fdf8f0] shadow-2xl">
          <div className="px-5 pt-6 pb-4 text-center border-b border-dotted border-stone-300">
            <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400 mb-2">
              Kolikpiv.cz představuje
            </p>
            <h1 className="font-mono text-lg font-bold text-stone-900 leading-snug">
              Pivní institut ekonomických studií
            </h1>
          </div>

          <div className="px-5 py-5 space-y-4">
            <p className="font-mono text-sm text-stone-700 leading-relaxed italic">
              „Zkoumáme svět pomocí jediné skutečně univerzální jednotky hodnoty: piva.“
            </p>
            <p className="font-mono text-[11px] text-stone-500 leading-relaxed">
              Pivní institut je neformální výzkumné křídlo projektu Kolikpiv.cz.
              Postupně tu budou přibývat krátké pivní zajímavosti a výzkumné zprávy —
              od otázek pivní vědy až po ekonomické souvislosti přepočtu cen na piva.
            </p>
          </div>

          <div className="px-5 py-4 border-t border-dotted border-stone-300 space-y-2">
            <Link
              href="/institut/vyzkum"
              className="block w-full text-center font-mono text-xs font-bold uppercase tracking-wider text-amber-800 border border-amber-700 py-2 hover:bg-amber-50 transition-colors"
            >
              Otevřít výzkumy
            </Link>
            <div className="flex justify-center gap-4 pt-1">
              <Link
                href="/alkulacka"
                className="font-mono text-[10px] text-stone-400 hover:text-stone-600 transition-colors"
              >
                Alkulačka
              </Link>
              <Link
                href="/alkoholmetr"
                className="font-mono text-[10px] text-stone-400 hover:text-stone-600 transition-colors"
              >
                Alkoholměr
              </Link>
              <Link
                href="/"
                className="font-mono text-[10px] text-stone-400 hover:text-stone-600 transition-colors"
              >
                Hlavní kalkulačka
              </Link>
            </div>
          </div>

          <div className="receipt-tear" />
        </div>
      </div>
    </div>
  );
}
