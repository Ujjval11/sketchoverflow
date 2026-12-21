import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/utils/constants"
import { prisma } from "@/lib/prisma/db"
import { GUIDES } from "@/lib/seo/guides"

export const dynamic = "force-dynamic"

const staticRoutes: MetadataRoute.Sitemap = [
  { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
  { url: `${SITE_URL}/practice`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
  { url: `${SITE_URL}/challenges`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  { url: `${SITE_URL}/articles`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  { url: `${SITE_URL}/community`, lastModified: new Date(), changeFrequency: "daily", priority: 0.6 },
  { url: `${SITE_URL}/guides`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  ...GUIDES.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  })),
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dynamicRoutes: MetadataRoute.Sitemap = []

  try {
    const articles = await prisma.article.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    })
    for (const a of articles) {
      if (!a.slug) continue
      dynamicRoutes.push({
        url: `${SITE_URL}/articles/${a.slug}`,
        lastModified: a.updatedAt ? new Date(a.updatedAt) : new Date(),
        changeFrequency: "monthly",
        priority: 0.7,
      })
    }
  } catch {
    // DB unavailable at build — static routes only
  }

  try {
    const categories = await prisma.category.findMany({
      select: { slug: true },
      orderBy: { sortOrder: "asc" },
    })
    for (const c of categories) {
      if (!c.slug) continue
      dynamicRoutes.push({
        url: `${SITE_URL}/category/${c.slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      })
    }
  } catch {
    // DB unavailable at build — static routes only
  }

  return [...staticRoutes, ...dynamicRoutes]
}
