import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma/db"

export async function POST(request: Request) {
  try {
    const admin = await checkAdmin(request)
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { action, userId } = await request.json()
    if (!action || !userId) return NextResponse.json({ error: "Missing action or userId" }, { status: 400 })

    if (action === "ban") {
      await prisma.user.update({ where: { id: userId }, data: { banned: true } })
      return NextResponse.json({ success: true })
    }

    if (action === "unban") {
      await prisma.user.update({ where: { id: userId }, data: { banned: false } })
      return NextResponse.json({ success: true })
    }

    if (action === "delete") {
      await prisma.$transaction([
        prisma.practiceSession.deleteMany({ where: { userId } }),
        prisma.drawingSubmission.deleteMany({ where: { userId } }),
        prisma.bookmark.deleteMany({ where: { userId } }),
        prisma.userAchievement.deleteMany({ where: { userId } }),
        prisma.profile.deleteMany({ where: { userId } }),
        prisma.user.delete({ where: { id: userId } }),
      ])
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}
