import { NextResponse } from "next/server"
import { getAuth } from "@/lib/auth"
import { prisma } from "@/lib/prisma/db"

export async function GET(request: Request) {
  try {
    const auth = await getAuth()
    const session = await auth.api.getSession({ headers: request.headers })

    if (!session?.user) {
      return NextResponse.json({ user: null, profile: null })
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    })

    return NextResponse.json({
      user: {
        ...session.user,
        avatarUrl: session.user.image || null,
      },
      profile: profile || null,
    })
  } catch {
    return NextResponse.json({ user: null, profile: null })
  }
}
