import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma/db"

export async function GET() {
  try {
    const articles = await prisma.article.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        content: true,
        imageUrl: true,
        isPublished: true,
        sortOrder: true,
        createdAt: true,
        updatedAt: true,
      },
    })
    return NextResponse.json(
      { articles },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } }
    )
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 })
  }
}
