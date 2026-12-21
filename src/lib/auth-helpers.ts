// Shared auth helper for API routes
// Uses Better Auth session validation

import { prisma } from "@/lib/prisma/db"
import { getAuth } from "@/lib/auth"

export async function getSession(request: Request): Promise<{ userId: string; email: string } | null> {
  try {
    const auth = await getAuth()
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    if (!session?.user) return null

    return {
      userId: session.user.id,
      email: session.user.email,
    }
  } catch {
    return null
  }
}

export async function checkAdmin(request: Request) {
  const session = await getSession(request)
  if (!session) return null

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, role: true, banned: true },
  })

  if (!user || user.role !== "admin" || user.banned) return null
  return { id: user.id, email: session.email }
}

export async function requireAuth(request: Request) {
  const session = await getSession(request)
  if (!session) return null

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, role: true, banned: true },
  })

  if (!user || user.banned) return null
  return user
}
