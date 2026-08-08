import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { prisma } from "@/lib/prisma/db"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") || "/"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const now = new Date().toISOString()
        const existing = await prisma.user.findUnique({ where: { id: user.id }, select: { id: true, banned: true } })
        if (existing?.banned) return NextResponse.redirect(new URL("/login?error=banned", request.url))
        if (!existing) {
          const name = user.user_metadata?.full_name || user.email?.split("@")[0] || "User"
          await prisma.user.create({ data: { id: user.id, email: user.email || "", name, createdAt: now, updatedAt: now, lastLogin: now } })
          await prisma.profile.upsert({
            where: { userId: user.id },
            update: { updatedAt: now },
            create: { userId: user.id, updatedAt: now },
          })
        } else {
          await prisma.user.update({ where: { id: user.id }, data: { lastLogin: now } })
        }
      }
      return NextResponse.redirect(new URL(next, request.url))
    }
  }

  return NextResponse.redirect(new URL("/login?error=auth", request.url))
}
