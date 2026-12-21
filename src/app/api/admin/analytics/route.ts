import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth-helpers"
import { sqlAll, sqlGet } from "@/lib/prisma/db"
import { kvGet, kvSet, publicJsonHeaders, isD1LimitError } from "@/lib/edge-cache"

const CACHE_KEY = "cache:admin-analytics:v1"
const CACHE_TTL = 120

function fillDays(countMap: Record<string, number>, startDate: Date) {
  const out: { date: string; count: number }[] = []
  for (let i = 0; i < 30; i++) {
    const d = new Date(startDate)
    d.setDate(d.getDate() + i)
    const key = d.toISOString().slice(0, 10)
    out.push({ date: key, count: countMap[key] || 0 })
  }
  return out
}

function toBool(v: any): boolean {
  return v === 1 || v === true || v === "1" || v === "true"
}

export async function GET(request: Request) {
  try {
    const admin = await checkAdmin(request)
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const cached = await kvGet(CACHE_KEY)
    if (cached) {
      return NextResponse.json(cached, { headers: publicJsonHeaders(CACHE_TTL) })
    }

    const now = new Date()
    const startOfToday = new Date(now)
    startOfToday.setHours(0, 0, 0, 0)
    const startOfWeek = new Date(startOfToday)
    startOfWeek.setDate(startOfWeek.getDate() - 6)
    const startOfMonth = new Date(startOfToday)
    startOfMonth.setDate(startOfMonth.getDate() - 29)
    const startOfYesterday = new Date(startOfToday)
    startOfYesterday.setDate(startOfYesterday.getDate() - 1)
    const startOfPrevWeek = new Date(startOfWeek)
    startOfPrevWeek.setDate(startOfPrevWeek.getDate() - 7)
    const monthStart = new Date(startOfToday)
    monthStart.setDate(monthStart.getDate() - 29)

    const weekStr = startOfWeek.toISOString()
    const monthStr = startOfMonth.toISOString()
    const todayStr = startOfToday.toISOString()
    const yesterdayStr = startOfYesterday.toISOString()
    const prevWeekStr = startOfPrevWeek.toISOString()
    const monthStartStr = monthStart.toISOString()

    const [
      totalUsers,
      activeUsers,
      newUsersWeek,
      newUsersMonth,
      adminCount,
      bannedCount,
      neverSignedIn,
      roleRows,
      sessionTotals,
      sessionsToday,
      sessionsYesterday,
      sessionsWeek,
      sessionsPrevWeek,
      sessionsMonth,
      categories,
      articleCounts,
      challenges,
      challengeParticipants,
      drawings,
      communityPosts,
      imageAgg,
      imagesByCat,
      imagesByDiff,
      sessionsByDay,
      sessionsByUser,
      signupsByDay,
      sessionByCatDiff,
      topUsers,
      profileStats,
      topLocations,
      recentSessions,
      recentUsers,
    ] = await Promise.all([
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "User"`),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "User" WHERE "lastLogin" >= ?`, [weekStr]),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "User" WHERE "createdAt" >= ?`, [weekStr]),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "User" WHERE "createdAt" >= ?`, [monthStr]),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "User" WHERE "role" = 'admin'`),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "User" WHERE "banned" = 1`),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "User" WHERE "lastLogin" IS NULL`),
      sqlAll(`SELECT "role", COUNT(*) as c FROM "User" GROUP BY "role"`),
      sqlGet<{ c: number; dur: number; skipped: number }>(
        `SELECT COUNT(*) as c, COALESCE(SUM("duration"),0) as dur, COALESCE(SUM(CASE WHEN "isSkipped" = 1 THEN 1 ELSE 0 END),0) as skipped FROM "PracticeSession"`
      ),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "PracticeSession" WHERE "completedAt" >= ?`, [todayStr]),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "PracticeSession" WHERE "completedAt" >= ? AND "completedAt" < ?`, [yesterdayStr, todayStr]),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "PracticeSession" WHERE "completedAt" >= ?`, [weekStr]),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "PracticeSession" WHERE "completedAt" >= ? AND "completedAt" < ?`, [prevWeekStr, weekStr]),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "PracticeSession" WHERE "completedAt" >= ?`, [monthStr]),
      sqlAll(`SELECT "id", "name", "timerPreset", "sortOrder" FROM "Category" ORDER BY "sortOrder" ASC`),
      sqlAll(`SELECT "isPublished", COUNT(*) as c FROM "Article" GROUP BY "isPublished"`),
      sqlAll(`SELECT "id", "isActive", "startDate", "endDate" FROM "Challenge"`),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "ChallengeParticipant"`),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "DrawingSubmission"`),
      sqlGet<{ c: number }>(`SELECT COUNT(*) as c FROM "CommunityPost"`),
      sqlGet<{ total: number; unpublished: number }>(
        `SELECT COUNT(DISTINCT "url") as total,
                COUNT(DISTINCT CASE WHEN "isPublished" = 0 THEN "url" END) as unpublished
         FROM "ReferenceImage"`
      ),
      sqlAll(
        `SELECT "categoryId", COUNT(DISTINCT "url") as images FROM "ReferenceImage" GROUP BY "categoryId"`
      ),
      sqlAll(
        `SELECT "difficulty", COUNT(DISTINCT "url") as images FROM "ReferenceImage" GROUP BY "difficulty"`
      ),
      sqlAll(
        `SELECT substr("completedAt", 1, 10) as day, COUNT(*) as c
         FROM "PracticeSession" WHERE "completedAt" >= ? GROUP BY 1`,
        [monthStartStr]
      ),
      sqlAll(
        `SELECT "userId", COUNT(*) as sessions, COALESCE(SUM("duration"),0) as seconds
         FROM "PracticeSession" GROUP BY "userId"`
      ),
      sqlAll(
        `SELECT substr("createdAt", 1, 10) as day, COUNT(*) as c
         FROM "User" WHERE "createdAt" >= ? GROUP BY 1`,
        [monthStartStr]
      ),
      sqlAll(
        `SELECT ri."categoryId", ri."difficulty", COUNT(*) as sessions, COALESCE(SUM(ps."duration"),0) as seconds
         FROM "PracticeSession" ps
         INNER JOIN "ReferenceImage" ri ON ri."id" = ps."referenceId"
         GROUP BY ri."categoryId", ri."difficulty"`
      ),
      sqlAll(
        `SELECT u.id, u.name, u.email, u.role, u.xp, u.level, u.streak, u.lastLogin,
                COUNT(ps.id) as sessions, COALESCE(SUM(ps.duration),0) as seconds
         FROM "User" u
         INNER JOIN "PracticeSession" ps ON ps."userId" = u.id
         GROUP BY u.id
         ORDER BY sessions DESC, seconds DESC
         LIMIT 10`
      ),
      sqlGet<{ total: number; withLoc: number; withDetails: number }>(
        `SELECT COUNT(*) as total,
                COALESCE(SUM(CASE WHEN ("city" IS NOT NULL AND "city" != '') OR ("country" IS NOT NULL AND "country" != '') THEN 1 ELSE 0 END),0) as withLoc,
                COALESCE(SUM(CASE WHEN ("institution" IS NOT NULL AND "institution" != '') OR ("studyMode" IS NOT NULL AND "studyMode" != '') THEN 1 ELSE 0 END),0) as withDetails
         FROM "Profile"`
      ),
      sqlAll(
        `SELECT COALESCE(NULLIF(TRIM("city"), ''), NULLIF(TRIM("country"), '')) as name, COUNT(*) as count
         FROM "Profile"
         WHERE COALESCE(NULLIF(TRIM("city"), ''), NULLIF(TRIM("country"), '')) IS NOT NULL
         GROUP BY 1 ORDER BY count DESC LIMIT 8`
      ),
      sqlAll(
        `SELECT ps.id, ps.userId, ps.duration, ps.isSkipped, ps.completedAt, u.name, u.email
         FROM "PracticeSession" ps
         LEFT JOIN "User" u ON u.id = ps."userId"
         ORDER BY ps.completedAt DESC LIMIT 8`
      ),
      sqlAll(
        `SELECT id, name, email, role, createdAt, lastLogin FROM "User" ORDER BY createdAt DESC LIMIT 8`
      ),
    ])

    const totalUsersN = Number(totalUsers?.c || 0)
    const activeUsersN = Number(activeUsers?.c || 0)
    const totalSessionsN = Number(sessionTotals?.c || 0)
    const totalPracticeTime = Number(sessionTotals?.dur || 0)
    const skippedSessions = Number(sessionTotals?.skipped || 0)

    const imageCountByCat: Record<string, number> = {}
    for (const row of imagesByCat) {
      imageCountByCat[row.categoryId] = Number(row.images) || 0
    }

    const imageCountByDiff: Record<string, number> = {}
    for (const row of imagesByDiff) {
      imageCountByDiff[row.difficulty || "UNKNOWN"] = Number(row.images) || 0
    }

    const sessionCountByDay: Record<string, number> = {}
    for (const row of sessionsByDay) {
      if (row.day) sessionCountByDay[row.day] = Number(row.c) || 0
    }

    const signupCountByDay: Record<string, number> = {}
    for (const row of signupsByDay) {
      if (row.day) signupCountByDay[row.day] = Number(row.c) || 0
    }

    const sessionCountByUser: Record<string, number> = {}
    const timeByUser: Record<string, number> = {}
    let usersWithPractice = 0
    for (const row of sessionsByUser) {
      usersWithPractice++
      sessionCountByUser[row.userId] = Number(row.sessions) || 0
      timeByUser[row.userId] = Number(row.seconds) || 0
    }

    const sessionCountByCat: Record<string, number> = {}
    const sessionCountByDiff: Record<string, number> = {}
    const categoryTime: Record<string, number> = {}
    const labels: Record<string, string> = { BEGINNER: "Starter", INTERMEDIATE: "Intermediate", ADVANCED: "Pro" }
    for (const row of sessionByCatDiff) {
      if (row.categoryId) {
        sessionCountByCat[row.categoryId] = (sessionCountByCat[row.categoryId] || 0) + (Number(row.sessions) || 0)
        categoryTime[row.categoryId] = (categoryTime[row.categoryId] || 0) + (Number(row.seconds) || 0)
      }
      const diff = labels[row.difficulty] || row.difficulty || "Unknown"
      sessionCountByDiff[diff] = (sessionCountByDiff[diff] || 0) + (Number(row.sessions) || 0)
    }

    const roleCounts: Record<string, number> = {}
    for (const row of roleRows) {
      roleCounts[row.role || "user"] = Number(row.c) || 0
    }

    const imagesPerCategory = categories.map((c: any) => ({
      id: c.id,
      name: c.name,
      images: imageCountByCat[c.id] || 0,
      sessions: sessionCountByCat[c.id] || 0,
      seconds: categoryTime[c.id] || 0,
      timerPreset: c.timerPreset || "standard",
      sortOrder: c.sortOrder ?? 0,
    })).sort((a, b) => b.sessions - a.sessions || b.images - a.images)

    const emptyCategories = imagesPerCategory.filter((c) => c.images === 0)

    const difficultyLabels: Record<string, string> = { BEGINNER: "Starter", INTERMEDIATE: "Intermediate", ADVANCED: "Pro" }
    const imagesPerDifficulty = Object.entries(imageCountByDiff).map(([k, v]) => ({
      difficulty: difficultyLabels[k] || k,
      images: v,
      sessions: sessionCountByDiff[difficultyLabels[k] || k] || 0,
    }))

    const sessionsPerDifficulty = Object.entries(sessionCountByDiff)
      .map(([difficulty, count]) => ({ difficulty, count }))
      .sort((a, b) => b.count - a.count)

    const topUsersOut = topUsers.map((u: any) => ({
      id: u.id,
      name: u.name || u.email,
      email: u.email,
      role: u.role,
      level: u.level ?? 1,
      xp: u.xp ?? 0,
      streak: u.streak ?? 0,
      sessions: Number(u.sessions) || 0,
      seconds: Number(u.seconds) || 0,
      lastLogin: u.lastLogin,
    }))

    const engagementRate = totalUsersN > 0 ? Math.round((usersWithPractice / totalUsersN) * 100) : 0
    const activeRate = totalUsersN > 0 ? Math.round((activeUsersN / totalUsersN) * 100) : 0
    const avgSessionsPerActive = activeUsersN > 0
      ? Math.round((Number(sessionsWeek?.c || 0) / Math.max(activeUsersN, 1)) * 10) / 10
      : 0
    const sessionsWeekN = Number(sessionsWeek?.c || 0)
    const sessionsPrevWeekN = Number(sessionsPrevWeek?.c || 0)
    const weekOverWeek = sessionsPrevWeekN > 0
      ? Math.round(((sessionsWeekN - sessionsPrevWeekN) / sessionsPrevWeekN) * 100)
      : sessionsWeekN > 0 ? 100 : 0

    let publishedArticles = 0
    let draftArticles = 0
    for (const row of articleCounts) {
      const n = Number(row.c) || 0
      if (toBool(row.isPublished) || row.isPublished === 1) publishedArticles += n
      else draftArticles += n
    }

    const activeChallenges = challenges.filter((c: any) => toBool(c.isActive)).length
    const nowIso = now.toISOString()
    const liveChallenges = challenges.filter(
      (c: any) => toBool(c.isActive) && (!c.startDate || c.startDate <= nowIso) && (!c.endDate || c.endDate >= nowIso)
    ).length
    const upcomingChallenges = challenges.filter(
      (c: any) => toBool(c.isActive) && c.startDate && c.startDate > nowIso
    ).length

    const recentSessionFeed = recentSessions.map((s: any) => ({
      id: s.id,
      user: s.name || s.email || "Unknown",
      duration: s.duration || 0,
      isSkipped: toBool(s.isSkipped),
      completedAt: s.completedAt,
    }))

    const avgSessionDuration = totalSessionsN > 0 ? Math.round(totalPracticeTime / totalSessionsN) : 0
    const completionRate = totalSessionsN > 0
      ? Math.round(((totalSessionsN - skippedSessions) / totalSessionsN) * 100)
      : 0

    const payload = {
      generatedAt: now.toISOString(),
      userCounts: {
        total: totalUsersN,
        active7d: activeUsersN,
        new7d: Number(newUsersWeek?.c || 0),
        new30d: Number(newUsersMonth?.c || 0),
        admins: Number(adminCount?.c || 0),
        banned: Number(bannedCount?.c || 0),
        neverSignedIn: Number(neverSignedIn?.c || 0),
        engagementRate,
        activeRate,
        withPractice: usersWithPractice,
        roles: roleCounts,
      },
      sessionCounts: {
        total: totalSessionsN,
        today: Number(sessionsToday?.c || 0),
        yesterday: Number(sessionsYesterday?.c || 0),
        week: sessionsWeekN,
        prevWeek: sessionsPrevWeekN,
        month: Number(sessionsMonth?.c || 0),
        weekOverWeek,
        avgPerActiveUser: avgSessionsPerActive,
      },
      imageCounts: {
        total: Number(imageAgg?.total || 0),
        unpublished: Number(imageAgg?.unpublished || 0),
        categories: categories.length,
        emptyCategories: emptyCategories.length,
      },
      timeStats: {
        totalSeconds: totalPracticeTime,
        avgSeconds: avgSessionDuration,
        skipped: skippedSessions,
        completionRate,
      },
      content: {
        categories: categories.length,
        emptyCategories,
        articles: articleCounts.reduce((sum, r) => sum + (Number(r.c) || 0), 0),
        publishedArticles,
        draftArticles,
        challenges: challenges.length,
        activeChallenges,
        liveChallenges,
        upcomingChallenges,
        challengeParticipants: Number(challengeParticipants?.c || 0),
        drawings: Number(drawings?.c || 0),
        communityPosts: Number(communityPosts?.c || 0),
        profiles: Number(profileStats?.total || 0),
        profilesWithLocation: Number(profileStats?.withLoc || 0),
        profilesWithDetails: Number(profileStats?.withDetails || 0),
      },
      imagesPerCategory,
      imagesPerDifficulty,
      sessionsPerDifficulty,
      sessionsPerDay: fillDays(sessionCountByDay, monthStart),
      signupsPerDay: fillDays(signupCountByDay, monthStart),
      topUsers: topUsersOut,
      topLocations,
      recentSessions: recentSessionFeed,
      recentUsers,
    }

    await kvSet(CACHE_KEY, payload, CACHE_TTL)
    return NextResponse.json(payload, { headers: publicJsonHeaders(CACHE_TTL) })
  } catch (e: any) {
    if (isD1LimitError(e?.message)) {
      return NextResponse.json(
        {
          error:
            "Database row-read limit reached for today (resets midnight UTC). Analytics will recover automatically.",
          limited: true,
        },
        { status: 503 }
      )
    }
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 })
  }
}
