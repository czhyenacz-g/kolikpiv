import type { Metadata } from "next";
import Link from "next/link";
import { getVisibleInstituteResearch } from "../../../lib/institute-research";

const TITLE = "Pivní výzkumy | Pivní institut";
const DESCRIPTION =
  "Krátké pivní zajímavosti, výzkumné zprávy a budoucí Pivní kalendář projektu Kolikpiv.cz.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/institut/vyzkum" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/institut/vyzkum",
    siteName: "Kolik piv to je?",
    locale: "cs_CZ",
    type: "website",
  },
};

export default function InstitutVyzkumPage() {
  const research = getVisibleInstituteResearch();

  return (
    <div className="min-h-screen flex justify-center p-4">
      <div className="w-full max-w-md py-8">
        <div className="mb-6">
          <Link
            href="/institut"
            className="font-mono text-xs text-stone-400 hover:text-amber-400 transition-colors"
          >
            ← Pivní institut
          </Link>
        </div>

        <div className="bg-[#fdf8f0] shadow-2xl">
          <div className="px-5 pt-6 pb-4 text-center border-b border-dotted border-stone-300">
            <h1 className="font-mono text-lg font-bold text-stone-900">Pivní výzkumy</h1>
            <p className="font-mono text-[11px] text-stone-500 mt-2 leading-relaxed">
              Postupně zde bude vznikat Pivní kalendář — krátká výzkumná zpráva na každý den.
            </p>
          </div>

          <div className="divide-y divide-dotted divide-stone-300">
            {research.map((r) => (
              <Link
                key={r.slug}
                href={`/institut/vyzkum/${r.slug}`}
                className="block px-5 py-4 hover:bg-amber-50 transition-colors"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[10px] text-stone-400 tabular-nums">
                    č. {String(r.number).padStart(3, "0")}
                    {r.publishDate ? ` · ${r.publishDate}` : ""}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-amber-700">
                    {r.categoryLabel}
                  </span>
                </div>
                <p className="font-mono text-sm font-bold text-stone-900 mt-1">{r.title}</p>
                <p className="font-mono text-[11px] text-stone-500 mt-1 leading-relaxed">
                  {r.contentType === "satire" ? r.claim : r.teaser}
                </p>
              </Link>
            ))}
          </div>

          <div className="px-5 py-4 border-t border-dotted border-stone-300 flex justify-center gap-4">
            <Link
              href="/institut"
              className="font-mono text-[10px] text-stone-400 hover:text-stone-600 transition-colors"
            >
              ← Pivní institut
            </Link>
            <Link
              href="/"
              className="font-mono text-[10px] text-stone-400 hover:text-stone-600 transition-colors"
            >
              Hlavní kalkulačka
            </Link>
          </div>

          <div className="receipt-tear" />
        </div>
      </div>
    </div>
  );
}
