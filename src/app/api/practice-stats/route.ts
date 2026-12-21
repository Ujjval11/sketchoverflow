import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma/db"
import { getXPProgress } from "@/lib/utils/constants"

export async function GET(request: Request) {
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const [dbUser, allUserSessions, drawingsCount, uaRaw, allCats] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.userId },
        select: { xp: true, level: true, streak: true, coins: true, name: true, email: true, avatarUrl: true, createdAt: true },
      }),
      prisma.practiceSession.findMany({
        where: { userId: session.userId },
        orderBy: { completedAt: "desc" },
      }),
      prisma.drawingSubmission.count({ where: { userId: session.userId } }),
      prisma.userAchievement.findMany({ where: { userId: session.userId } }),
      prisma.category.findMany({ select: { id: true, name: true } }),
    ])

    if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 })

    const refIds = [...new Set(allUserSessions.map((s: any) => s.referenceId).filter(Boolean))]
    const allRefs = refIds.length
      ? await prisma.referenceImage.findMany({
          where: { id: { in: refIds } },
          select: { id: true, categoryId: true, difficulty: true },
        })
      : []

    const refMap = new Map(allRefs.map((r: any) => [r.id, r]))
    const catMap = new Map(allCats.map((c: any) => [c.id, c.name]))

    function getCatName(refId: string): string {
      const ref = refMap.get(refId)
      return ref ? catMap.get(ref.categoryId) || "Unknown" : "Unknown"
    }

    const recentSessions = allUserSessions.slice(0, 10).map((s: any) => ({
      id: s.id,
      duration: s.duration,
      completedAt: s.completedAt,
      isSkipped: s.isSkipped,
      difficulty: refMap.get(s.referenceId)?.difficulty || null,
      category: getCatName(s.referenceId),
    }))

    const totalTimeSpent = allUserSessions.reduce((sum: number, s: any) => sum + (s.duration || 0), 0)
    const totalSessions = [...new Set(allUserSessions.map((s: any) => s.sessionGroup).filter(Boolean))].length
    const imagesPracticed = [...new Set(allUserSessions.map((s: any) => s.referenceId))].length

    const sessionsByCategory: Record<string, number> = {}
    const sessionsByDifficulty: Record<string, number> = {}
    const sessionsByDay: Record<string, number> = {}
    for (const s of allUserSessions) {
      const name = getCatName(s.referenceId)
      sessionsByCategory[name] = (sessionsByCategory[name] || 0) + 1
      const diff = refMap.get(s.referenceId)?.difficulty || "UNKNOWN"
      sessionsByDifficulty[diff] = (sessionsByDifficulty[diff] || 0) + 1
      const day = s.completedAt?.slice(0, 10)
      if (day) sessionsByDay[day] = (sessionsByDay[day] || 0) + 1
    }

    const difficultyLabels: Record<string, string> = { BEGINNER: "Starter", INTERMEDIATE: "Intermediate", ADVANCED: "Pro" }
    const difficultyColors: Record<string, string> = { BEGINNER: "bg-green-500", INTERMEDIATE: "bg-amber-500", ADVANCED: "bg-red-500" }

    const achievementIds = uaRaw.map((ua: any) => ua.achievementId).filter(Boolean)
    const achievements = achievementIds.length
      ? (
          await prisma.achievement.findMany({
            where: { id: { in: achievementIds } },
            select: { id: true, name: true, description: true, icon: true },
          })
        ).map((ach) => {
          const ua = uaRaw.find((x: any) => x.achievementId === ach.id)
          return {
            id: ach.id,
            name: ach.name,
            description: ach.description,
            icon: ach.icon,
            unlockedAt: ua?.unlockedAt,
          }
        })
      : []

    return NextResponse.json({
      user: { name: dbUser.name, email: dbUser.email, avatarUrl: dbUser.avatarUrl, joinedAt: dbUser.createdAt },
      totalXP: dbUser.xp,
      level: dbUser.level,
      streak: dbUser.streak,
      coins: dbUser.coins,
      totalSessions,
      totalTimeSpent,
      imagesPracticed,
      drawingsCount,
      categoriesAccessed: Object.keys(sessionsByCategory).length,
      xpProgress: getXPProgress(dbUser.xp),
      recentSessions,
      categoryBreakdown: Object.entries(sessionsByCategory).map(([category, sessions]) => ({ category, sessions })),
      difficultyBreakdown: Object.entries(sessionsByDifficulty).map(([diff, count]) => ({
        difficulty: difficultyLabels[diff] || diff,
        count,
        color: difficultyColors[diff] || "bg-gray-500",
      })),
      sessionsPerDay: Object.entries(sessionsByDay).sort(([a], [b]) => a.localeCompare(b)).slice(-30).map(([date, count]) => ({ date, count })),
      achievements,
    })
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 })
  }
}
