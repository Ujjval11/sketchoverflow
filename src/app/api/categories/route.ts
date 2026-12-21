import { NextResponse } from "next/server"
import { getDB } from "@/lib/prisma/db"
import { kvGet, kvSet, publicJsonHeaders } from "@/lib/edge-cache"

const CACHE_KEY = "cache:categories:live-v2"
const CACHE_TTL = 3600

async function loadLiveCategories() {
  const db = getDB()
  const hourSeed = Math.floor(Date.now() / (1000 * 60 * 60))

  // Only categories that actually have published reference images
  const countRows = await db
    .prepare(
      `SELECT ri."categoryId", COUNT(DISTINCT ri."url") as count
       FROM "ReferenceImage" ri
       WHERE ri."isPublished" = 1 AND ri."categoryId" IS NOT NULL
       GROUP BY ri."categoryId"
       HAVING count > 0`
    )
    .all()
  const counts = new Map<string, number>(
    (countRows.results || countRows || []).map((r: any) => [r.categoryId, Number(r.count) || 0])
  )

  if (counts.size === 0) {
    return { categories: [] as any[] }
  }

  const ids = [...counts.keys()]
  const placeholders = ids.map(() => "?").join(",")

  const cats = await db
    .prepare(
      `SELECT "id", "name", "slug", "description", "sortOrder", "timerPreset"
       FROM "Category" WHERE "id" IN (${placeholders}) ORDER BY "sortOrder" ASC`
    )
    .bind(...ids)
    .all()
  const categories: any[] = cats.results || cats || []
  if (categories.length === 0) return { categories: [] as any[] }

  const sampleRows = await db
    .prepare(
      `SELECT "categoryId", "url",
              ROW_NUMBER() OVER (PARTITION BY "categoryId" ORDER BY "id" ASC) - 1 AS rn,
              COUNT(*) OVER (PARTITION BY "categoryId") AS cnt
       FROM "ReferenceImage"
       WHERE "isPublished" = 1 AND "categoryId" IN (${placeholders})`
    )
    .bind(...ids)
    .all()
  const samples = (sampleRows.results || sampleRows || []) as any[]

  const covers = new Map<string, string>()
  for (const row of samples) {
    const count = Number(row.cnt) || 0
    if (count <= 0) continue
    const offset = hourSeed % count
    if (Number(row.rn) === offset) {
      covers.set(row.categoryId, row.url)
    }
  }

  const result = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageCount: counts.get(c.id) || 0,
    coverImage: covers.get(c.id) || null,
    sortOrder: c.sortOrder,
    timerPreset: c.timerPreset || "standard",
    available: true,
  }))

  return { categories: result }
}

export async function GET() {
  const cached = await kvGet<{ categories: any[] }>(CACHE_KEY)
  if (cached && Array.isArray(cached.categories)) {
    return NextResponse.json(cached, { headers: publicJsonHeaders(CACHE_TTL) })
  }

  try {
    const payload = await loadLiveCategories()
    await kvSet(CACHE_KEY, payload, CACHE_TTL)
    return NextResponse.json(payload, { headers: publicJsonHeaders(CACHE_TTL) })
  } catch {
    // D1 unavailable — never invent categories
    const empty = { categories: [] as any[] }
    await kvSet(CACHE_KEY, empty, 60)
    return NextResponse.json(empty, {
      headers: { "Cache-Control": "public, max-age=30, s-maxage=30, stale-while-revalidate=60" },
      status: 200,
    })
  }
}
