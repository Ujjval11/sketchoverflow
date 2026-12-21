import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma/db"

export async function GET(request: Request) {
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const sessions = await prisma.practiceSession.findMany({
      where: { userId: session.userId },
      orderBy: { completedAt: "desc" },
      take: 50,
    })
    const enriched = await Promise.all(sessions.map(async (s: any) => {
      let category = null
      if (s.referenceId) {
        const ref = await prisma.referenceImage.findUnique({ where: { id: s.referenceId }, select: "categoryId" })
        if (ref) category = await prisma.category.findUnique({ where: { id: ref.categoryId } })
      }
      return { ...s, reference: s.referenceId ? { category } : null }
    }))
    return NextResponse.json({ sessions: enriched })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}
