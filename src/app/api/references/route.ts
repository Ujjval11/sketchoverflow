import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma/db"
import { supabaseAdmin } from "@/lib/supabase/admin"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const categorySlug = searchParams.get("category")
  const duration = searchParams.get("duration")
  const difficulty = searchParams.get("difficulty")
  const limitParam = searchParams.get("limit")
  const limit = limitParam ? Math.min(Math.max(Number(limitParam) || 0, 0), 1000) : 1000

  try {
    const filters: Record<string, unknown> = { isPublished: true }

    if (duration) {
      filters.duration = Number(duration)
    }

    if (difficulty) {
      filters.difficulty = difficulty
    }

    if (categorySlug) {
      const { data: cat } = await supabaseAdmin
        .from("Category")
        .select("id")
        .eq("slug", categorySlug)
        .maybeSingle()
      if (cat) {
        filters.categoryId = cat.id
      } else {
        return NextResponse.json({ images: [], total: 0 })
      }
    }

    const fetchLimit = limitParam ? Math.min(Math.max(limit * 4, 50), 1000) : 1000
    const [rawImages, total] = await Promise.all([
      prisma.referenceImage.findMany({ where: filters, take: fetchLimit }),
      prisma.referenceImage.count({ where: filters }),
    ])

    // Deduplicate by URL so the same image is never shown twice in a preview/session
    const uniqueImages = Array.from(new Map(rawImages.map((img) => [img.url, img])).values())
    const images = uniqueImages.sort(() => Math.random() - 0.5).slice(0, limit)
    return NextResponse.json({ images, total })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to fetch references" }, { status: 500 })
  }
}
