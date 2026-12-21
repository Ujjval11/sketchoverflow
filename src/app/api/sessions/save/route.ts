import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma/db"
import { XP_PER_SESSION } from "@/lib/utils/constants"

export async function POST(request: Request) {
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { referenceId, duration, isSkipped, sessionGroup } = await request.json()
    if (!referenceId) {
      return NextResponse.json({ error: "referenceId required" }, { status: 400 })
    }

    await prisma.practiceSession.create({
      data: {
        userId: session.userId,
        referenceId,
        duration: duration || 0,
        isSkipped: isSkipped === true,
        sessionGroup: sessionGroup || null,
      },
    })

    await prisma.user.update({
      where: { id: session.userId },
      data: { xp: { increment: XP_PER_SESSION } },
    })

    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}
