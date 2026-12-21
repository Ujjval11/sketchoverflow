import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth-helpers"
import { prisma, sqlAll } from "@/lib/prisma/db"
import { kvGet, kvSet, publicJsonHeaders } from "@/lib/edge-cache"

const CACHE_KEY = "cache:admin-users:v1"
const CACHE_TTL = 60

export async function GET(request: Request) {
  try {
    const admin = await checkAdmin(request)
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const cached = await kvGet(CACHE_KEY)
    if (cached) {
      return NextResponse.json(cached, { headers: publicJsonHeaders(CACHE_TTL) })
    }

    const weekAgo = new Date()
    weekAgo.setHours(0, 0, 0, 0)
    weekAgo.setDate(weekAgo.getDate() - 6)
    const weekStr = weekAgo.toISOString()

    const [users, profiles, sessionAgg, userCats, allCats] = await Promise.all([
      prisma.user.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.profile.findMany(),
      sqlAll(
        `SELECT "userId",
                COUNT(*) as totalSessions,
                COALESCE(SUM("duration"),0) as totalTimeSpent,
                COALESCE(SUM(CASE WHEN "isSkipped" = 1 THEN 1 ELSE 0 END),0) as skipped,
                COUNT(DISTINCT "sessionGroup") as uniqueGroups,
                COUNT(DISTINCT "referenceId") as imagesWorked,
                MAX("completedAt") as lastPracticeAt
         FROM "PracticeSession" GROUP BY "userId"`
      ),
      sqlAll(
        `SELECT ps."userId", ri."categoryId"
         FROM "PracticeSession" ps
         INNER JOIN "ReferenceImage" ri ON ri."id" = ps."referenceId"
         GROUP BY ps."userId", ri."categoryId"`
      ),
      prisma.category.findMany(),
    ])

    const profileMap = new Map(profiles.map((p: any) => [p.userId, p]))
    const catMap = new Map(allCats.map((c: any) => [c.id, c.name]))
    const sessionMap = new Map(sessionAgg.map((s: any) => [s.userId, s]))

    const catsByUser = new Map<string, Set<string>>()
    for (const row of userCats) {
      const set = catsByUser.get(row.userId) || new Set<string>()
      if (row.categoryId) set.add(row.categoryId)
      catsByUser.set(row.userId, set)
    }

    let admins = 0
    let banned = 0
    let neverSignedIn = 0
    let active7d = 0
    let withPractice = 0
    let sessionsTotal = 0

    const enriched = users.map((u: any) => {
      const agg = sessionMap.get(u.id)
      const uniqueGroups = Number(agg?.uniqueGroups) || 0
      const rawSessions = Number(agg?.totalSessions) || 0
      sessionsTotal += rawSessions
      const totalSessions = uniqueGroups > 0 ? uniqueGroups : rawSessions
      const totalTimeSpent = Number(agg?.totalTimeSpent) || 0
      const imagesWorked = Number(agg?.imagesWorked) || 0
      const skipped = Number(agg?.skipped) || 0
      const lastPracticeAt = agg?.lastPracticeAt || null

      const categoryIds = catsByUser.get(u.id)
      const categoriesPracticed = categoryIds
        ? [...categoryIds].map((cid) => catMap.get(cid)).filter(Boolean).join(", ")
        : ""

      const profile = profileMap.get(u.id)

      if (u.role === "admin") admins++
      if (u.banned) banned++
      if (!u.lastLogin) neverSignedIn++
      if (u.lastLogin && u.lastLogin >= weekStr) active7d++
      if (rawSessions > 0) withPractice++

      let status: "active" | "idle" | "new" | "banned" = "idle"
      if (u.banned) status = "banned"
      else if (!u.lastLogin) status = "new"
      else if (u.lastLogin >= weekStr) status = "active"

      const initials = (u.name || u.email || "?")
        .split(/[\s@.]+/)
        .filter(Boolean)
        .map((part: string) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)

      return {
        id: u.id,
        email: u.email,
        name: u.name,
        avatarUrl: u.avatarUrl || null,
        initials,
        role: u.role,
        banned: u.banned,
        xp: u.xp ?? 0,
        level: u.level ?? 1,
        coins: u.coins ?? 0,
        streak: u.streak ?? 0,
        createdAt: u.createdAt,
        lastLogin: u.lastLogin,
        status,
        profile: profile ? {
          bio: profile.bio, age: profile.age, exam: profile.exam,
          studyMode: profile.studyMode, city: profile.city, country: profile.country,
          educationLevel: profile.educationLevel, goals: profile.goals,
          institution: profile.institution, interests: profile.interests, phone: profile.phone,
        } : null,
        totalSessions,
        totalTimeSpent,
        imagesWorked,
        skipped,
        lastPracticeAt,
        categoriesPracticed,
      }
    })

    const payload = {
      users: enriched,
      summary: {
        total: enriched.length,
        admins,
        banned,
        neverSignedIn,
        active7d,
        withPractice,
        sessions: sessionsTotal,
      },
    }

    await kvSet(CACHE_KEY, payload, CACHE_TTL)
    return NextResponse.json(payload, { headers: publicJsonHeaders(CACHE_TTL) })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 })
  }
}
