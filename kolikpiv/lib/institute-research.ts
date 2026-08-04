import researchData from "../data/institute-research.json";

/**
 * "demo" = původní ukázkový formát (teaser/paragraphs/factBox/zdroj).
 * "satire" = satirické výzkumné zprávy (claim/methodology/satireDisclaimer).
 * Chybějící contentType se všude bere jako "demo" pro zpětnou kompatibilitu.
 */
export type InstituteResearchContentType = "demo" | "satire";

export type InstituteResearch = {
  id: string;
  number: number;
  slug: string;
  title: string;
  publishDate: string | null;
  category: string;
  categoryLabel: string;
  status: string;
  featured: boolean;
  relatedSlugs: string[];
  contentType?: InstituteResearchContentType;
  // Původní ("demo") tvar záznamu.
  teaser?: string;
  paragraphs?: string[];
  factBox?: string;
  sourceLabel?: string;
  sourceUrl?: string | null;
  // Satirický tvar záznamu.
  claim?: string;
  methodology?: string[];
  satireDisclaimer?: string;
};

const ALL_RESEARCH = researchData as InstituteResearch[];

export function getAllInstituteResearch(): InstituteResearch[] {
  return ALL_RESEARCH;
}

/**
 * "draft" se veřejně nezobrazuje vůbec (žádný preview/dev režim zatím
 * v projektu neexistuje — viz zadání "nevymýšlej nový složitý preview
 * systém"). "demo" a "published" jsou veřejně viditelné.
 */
export function getVisibleInstituteResearch(): InstituteResearch[] {
  return ALL_RESEARCH.filter((r) => r.status !== "draft");
}

export function getInstituteResearchBySlug(slug: string): InstituteResearch | null {
  return ALL_RESEARCH.find((r) => r.slug === slug) ?? null;
}
