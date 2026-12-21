import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma/db"
import { kvGet, kvSet, publicJsonHeaders } from "@/lib/edge-cache"

function cacheKey(categorySlug: string | null, duration: string | null, difficulty: string | null, limit: number) {
  return `cache:refs:${categorySlug || "all"}:${duration || "-"}:${difficulty || "-"}:${limit}`
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const categorySlug = searchParams.get("category")
  const duration = searchParams.get("duration")
  const difficulty = searchParams.get("difficulty")
  const limitParam = searchParams.get("limit")
  const limit = limitParam ? Math.min(Math.max(Number(limitParam) || 0, 0), 1000) : 1000
  const key = cacheKey(categorySlug, duration, difficulty, limit)

  const cached = await kvGet<{ images: any[]; total: number }>(key)
  if (cached) {
    return NextResponse.json(cached, { headers: publicJsonHeaders(60) })
  }

  try {
    const filters: Record<string, unknown> = { isPublished: true }

    if (duration) {
      filters.duration = Number(duration)
    }

    if (difficulty) {
      filters.difficulty = difficulty
    }

    if (categorySlug) {
      const cat = await prisma.category.findFirst({
        where: { slug: categorySlug },
        select: { id: true },
      })
      if (cat) {
        filters.categoryId = cat.id
      } else {
        const empty = { images: [], total: 0 }
        await kvSet(key, empty, 300)
        return NextResponse.json(empty, { headers: publicJsonHeaders(300) })
      }
    }

    const fetchLimit = limitParam
      ? Math.min(Math.max(limit * 4, 50), 300)
      : 300
    const [rawImages, total] = await Promise.all([
      prisma.referenceImage.findMany({
        where: filters,
        take: fetchLimit,
        select: {
          id: true,
          url: true,
          categoryId: true,
          difficulty: true,
          duration: true,
        },
      }),
      prisma.referenceImage.count({ where: filters }),
    ])

    const uniqueImages = Array.from(new Map(rawImages.map((img) => [img.url, img])).values())
    for (let i = uniqueImages.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[uniqueImages[i], uniqueImages[j]] = [uniqueImages[j], uniqueImages[i]]
    }
    const images = uniqueImages.slice(0, limit)
    const payload = { images, total }
    await kvSet(key, payload, 60)
    return NextResponse.json(payload, { headers: publicJsonHeaders(60) })
  } catch (e: any) {
    const empty = { images: [], total: 0 }
    if (cached) {
      return NextResponse.json(cached, { headers: publicJsonHeaders(60) })
    }
    await kvSet(key, empty, 60)
    return NextResponse.json(empty, { headers: publicJsonHeaders(60), status: 200 })
  }
}
