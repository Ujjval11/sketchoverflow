import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/utils/constants"
import { prisma, getDB } from "@/lib/prisma/db"
import { GUIDES } from "@/lib/seo/guides"

export const dynamic = "force-dynamic"

/** Stable content revision date — keeps lastmod meaningful instead of "now". */
const CONTENT_LAST_MODIFIED = new Date("2026-12-21T00:00:00.000Z")

const staticRoutes: MetadataRoute.Sitemap = [
  { url: SITE_URL, lastModified: CONTENT_LAST_MODIFIED, changeFrequency: "daily", priority: 1 },
  { url: `${SITE_URL}/practice`, lastModified: CONTENT_LAST_MODIFIED, changeFrequency: "weekly", priority: 0.9 },
  { url: `${SITE_URL}/guides`, lastModified: CONTENT_LAST_MODIFIED, changeFrequency: "weekly", priority: 0.85 },
  { url: `${SITE_URL}/challenges`, lastModified: CONTENT_LAST_MODIFIED, changeFrequency: "weekly", priority: 0.8 },
  { url: `${SITE_URL}/articles`, lastModified: CONTENT_LAST_MODIFIED, changeFrequency: "weekly", priority: 0.7 },
  ...GUIDES.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    lastModified: CONTENT_LAST_MODIFIED,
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
        lastModified: a.updatedAt ? new Date(a.updatedAt) : CONTENT_LAST_MODIFIED,
        changeFrequency: "monthly",
        priority: 0.7,
      })
    }
  } catch {
    // DB unavailable at request time — static routes only
  }

  try {
    // Only list categories that have published references — empty categories
    // render as thin pages and should not be submitted to search engines.
    const db = getDB()
    const rows = await db
      .prepare(
        `SELECT c."slug" AS slug
         FROM "Category" c
         WHERE EXISTS (
           SELECT 1 FROM "ReferenceImage" ri
           WHERE ri."categoryId" = c."id" AND ri."isPublished" = 1
         )
         ORDER BY c."sortOrder" ASC`
      )
      .all()
    const categories = ((rows?.results || rows || []) as { slug?: string }[]).filter(
      (c) => Boolean(c.slug)
    )
    for (const c of categories) {
      dynamicRoutes.push({
        url: `${SITE_URL}/category/${c.slug}`,
        lastModified: CONTENT_LAST_MODIFIED,
        changeFrequency: "weekly",
        priority: 0.8,
      })
    }
  } catch {
    // DB unavailable at request time — static routes only
  }

  return [...staticRoutes, ...dynamicRoutes]
}
