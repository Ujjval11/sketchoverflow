import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma/db"

export async function POST(request: Request) {
  const admin = await checkAdmin(request)
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  try {
    const { userId, role } = await request.json()
    if (!userId || !role) return NextResponse.json({ error: "Missing userId or role" }, { status: 400 })
    if (!["user", "admin"].includes(role)) return NextResponse.json({ error: "Invalid role" }, { status: 400 })

    await prisma.user.update({ where: { id: userId }, data: { role } })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}
