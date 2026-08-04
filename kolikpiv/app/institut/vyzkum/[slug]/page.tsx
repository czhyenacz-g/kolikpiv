import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import {
  getVisibleInstituteResearch,
  getInstituteResearchBySlug,
} from "../../../../lib/institute-research";

export const dynamicParams = false;

export function generateStaticParams() {
  // Draft záznamy se sem záměrně nedostanou -> pro jejich slug se
  // negeneruje statická stránka, takže s dynamicParams=false vrátí 404.
  return getVisibleInstituteResearch().map((r) => ({ slug: r.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const research = getInstituteResearchBySlug(slug);
  if (!research) return {};

  return {
    title: `${research.title} | Pivní institut`,
    description: research.contentType === "satire" ? research.claim : research.teaser,
    alternates: { canonical: `/institut/vyzkum/${research.slug}` },
  };
}

export default async function InstitutVyzkumDetailPage({ params }: Props) {
  const { slug } = await params;
  const research = getInstituteResearchBySlug(slug);
  // Draft nesmí být veřejně dostupný, ani kdyby se sem někdy dostal jinak
  // než přes generateStaticParams výše.
  if (!research || research.status === "draft") notFound();

  return (
    <div className="min-h-screen flex justify-center p-4">
      <div className="w-full max-w-md py-8">
        <div className="mb-6">
          <Link
            href="/institut/vyzkum"
            className="font-mono text-xs text-stone-400 hover:text-amber-400 transition-colors"
          >
            ← Pivní výzkumy
          </Link>
        </div>

        <div className="bg-[#fdf8f0] shadow-2xl">
          <div className="px-5 pt-6 pb-4 text-center border-b border-dotted border-stone-300">
            <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400">
              Pivní institut ekonomických studií
            </p>
            <p className="font-mono text-[10px] text-stone-400 mt-1">
              Výzkumná zpráva č. {String(research.number).padStart(3, "0")}
            </p>
            <div className="flex items-center justify-center gap-2 mt-2">
              {research.publishDate && (
                <span className="font-mono text-[10px] text-stone-400 tabular-nums">
                  {research.publishDate}
                </span>
              )}
              <span className="font-mono text-[10px] uppercase tracking-wider text-amber-700">
                {research.categoryLabel}
              </span>
            </div>
            <h1 className="font-mono text-lg font-bold text-stone-900 mt-3 leading-snug">
              {research.title}
            </h1>
          </div>

          {research.contentType === "satire" ? (
            <div className="px-5 py-5 space-y-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400 mb-1">
                  Naši vědci potvrdili:
                </p>
                <p className="font-mono text-sm font-bold text-stone-900 leading-relaxed">
                  {research.claim}
                </p>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400 mb-2">
                  Jak jsme na to přišli?
                </p>
                <div className="space-y-2">
                  {(research.methodology ?? []).map((p, i) => (
                    <p key={i} className="font-mono text-[12px] text-stone-700 leading-relaxed">
                      {p}
                    </p>
                  ))}
                </div>
              </div>

              {research.satireDisclaimer && (
                <p className="font-mono text-[10px] text-stone-400 italic leading-relaxed border-t border-dotted border-stone-300 pt-3">
                  {research.satireDisclaimer}
                </p>
              )}
            </div>
          ) : (
            <div className="px-5 py-5 space-y-4">
              <p className="font-mono text-sm text-stone-700 leading-relaxed italic">
                {research.teaser}
              </p>

              <div className="space-y-3">
                {(research.paragraphs ?? []).map((p, i) => (
                  <p key={i} className="font-mono text-[12px] text-stone-700 leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>

              {research.factBox && (
                <div className="border border-dotted border-stone-300 px-3 py-2">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400 mb-1">
                    Fact box
                  </p>
                  <p className="font-mono text-[11px] text-stone-600 leading-relaxed">
                    {research.factBox}
                  </p>
                </div>
              )}

              {research.status === "demo" && research.sourceLabel && (
                <p className="font-mono text-[10px] text-stone-400 italic leading-relaxed">
                  Toto je ukázkový (demo) záznam — {research.sourceLabel.toLowerCase()}.
                </p>
              )}
            </div>
          )}

          <div className="px-5 py-4 border-t border-dotted border-stone-300 flex justify-center gap-4">
            <Link
              href="/institut/vyzkum"
              className="font-mono text-[10px] text-stone-400 hover:text-stone-600 transition-colors"
            >
              ← Pivní výzkumy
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
