import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma/db"

export async function GET() {
  try {
    const challenges = await prisma.challenge.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    })
    if (!challenges.length) {
      return NextResponse.json(
        { challenges: [] },
        { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600" } }
      )
    }

    const ids = (challenges as any[]).map((c) => c.id)

    const [counts, participants] = await Promise.all([
      prisma.challengeParticipant.findMany({
        where: { challengeId: { in: ids } },
        select: { challengeId: true },
      }),
      prisma.challengeParticipant.findMany({
        where: { challengeId: { in: ids } },
        orderBy: { score: "desc" },
        take: 50,
      }),
    ])

    const countMap = new Map<string, number>()
    for (const p of counts as any[]) {
      countMap.set(p.challengeId, (countMap.get(p.challengeId) || 0) + 1)
    }

    const userIds = [...new Set((participants as any[]).map((p) => p.userId).filter(Boolean))]
    const users = userIds.length
      ? await prisma.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, name: true, avatarUrl: true },
        })
      : []
    const userMap = new Map((users as any[]).map((u) => [u.id, u]))

    const byChallenge = new Map<string, any[]>()
    for (const p of participants as any[]) {
      const list = byChallenge.get(p.challengeId) || []
      if (list.length < 10) {
        list.push({ ...p, user: userMap.get(p.userId) || null })
        byChallenge.set(p.challengeId, list)
      } else {
        byChallenge.set(p.challengeId, list)
      }
    }

    const enriched = (challenges as any[]).map((c) => ({
      ...c,
      _count: { participants: countMap.get(c.id) || 0 },
      participants: byChallenge.get(c.id) || [],
    }))

    return NextResponse.json(
      { challenges: enriched },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600" } }
    )
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}
