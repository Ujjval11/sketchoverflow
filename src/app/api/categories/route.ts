import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma/db"

export async function GET() {
  try {
    // Stable hourly seed so cover images rotate every 1 hour for all users
    const hourSeed = Math.floor(Date.now() / (1000 * 60 * 60))

    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    })

    const result = await Promise.all(categories.map(async (c: any) => {
      const count = await prisma.referenceImage.count({
        where: { categoryId: c.id, isPublished: true },
      })

      let coverImage: string | null = null
      if (count > 0) {
        // Deterministically pick a different image each hour
        const offset = hourSeed % count
        const samples = await prisma.referenceImage.findMany({
          where: { categoryId: c.id, isPublished: true },
          orderBy: { id: "asc" },
          select: { url: true },
          skip: offset,
          take: 1,
        })
        coverImage = (samples[0] as any)?.url || null
      }

      return {
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        imageCount: count,
        coverImage,
        sortOrder: c.sortOrder,
        timerPreset: c.timerPreset || "standard",
      }
    }))

    return NextResponse.json({ categories: result })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}
