import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma/db"

export async function GET() {
  try {
    const articles = await prisma.article.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    })
    const authors = await prisma.user.findMany({ select: "id,name" })
    const authorMap = new Map(authors.map((a: any) => [a.id, a]))
    const enriched = (articles as any[]).map(a => ({
      id: a.id, title: a.title, slug: a.slug, excerpt: a.excerpt, imageUrl: a.imageUrl,
      content: a.content, createdAt: a.createdAt, author: authorMap.get(a.authorId) || null,
    }))
    return NextResponse.json({ articles: enriched })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 })
  }
}
