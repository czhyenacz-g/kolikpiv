import { MetadataRoute } from 'next'
import { SEO_EXAMPLES } from '../data/seo-examples'
import { getVisibleInstituteResearch } from '../lib/institute-research'

export default function sitemap(): MetadataRoute.Sitemap {
  const seoPages: MetadataRoute.Sitemap = SEO_EXAMPLES.map((e) => ({
    url: `https://kolikpiv.cz/${e.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  // Draft záznamy getVisibleInstituteResearch() nevrací, takže se do
  // sitemap nemůžou dostat — žádný druhý ručně udržovaný seznam slugů.
  const institutePages: MetadataRoute.Sitemap = getVisibleInstituteResearch().map((r) => ({
    url: `https://kolikpiv.cz/institut/vyzkum/${r.slug}`,
    ...(r.publishDate ? { lastModified: new Date(r.publishDate) } : {}),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  return [
    {
      url: 'https://kolikpiv.cz',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: 'https://kolikpiv.cz/alkoholmetr',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://kolikpiv.cz/alkulacka',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://kolikpiv.cz/alkoholtester',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://kolikpiv.cz/kdy-vystrizlivim',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://kolikpiv.cz/institut/vyzkum',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: 'https://kolikpiv.cz/mcp',
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    ...seoPages,
    ...institutePages,
  ]
}
