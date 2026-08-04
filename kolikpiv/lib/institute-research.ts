import researchData from "../data/institute-research.json";

export type InstituteResearch = {
  id: string;
  number: number;
  slug: string;
  title: string;
  publishDate: string;
  category: string;
  categoryLabel: string;
  teaser: string;
  paragraphs: string[];
  factBox: string;
  sourceLabel: string;
  sourceUrl: string | null;
  status: string;
  featured: boolean;
  relatedSlugs: string[];
};

const ALL_RESEARCH = researchData as InstituteResearch[];

export function getAllInstituteResearch(): InstituteResearch[] {
  return ALL_RESEARCH;
}

export function getInstituteResearchBySlug(slug: string): InstituteResearch | null {
  return ALL_RESEARCH.find((r) => r.slug === slug) ?? null;
}
