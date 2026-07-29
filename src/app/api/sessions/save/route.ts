import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { prisma } from "@/lib/prisma/db"
import { XP_PER_SESSION } from "@/lib/utils/constants"

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const { referenceId, duration, isSkipped, sessionGroup } = await request.json()
    if (!referenceId) {
      return NextResponse.json({ error: "referenceId required" }, { status: 400 })
    }

    await prisma.practiceSession.create({
      data: {
        userId: user.id,
        referenceId,
        duration: duration || 0,
        isSkipped: isSkipped === true,
        sessionGroup: sessionGroup || null,
      },
    })

    await prisma.user.update({
      where: { id: user.id },
      data: { xp: { increment: XP_PER_SESSION } },
    })

    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}
