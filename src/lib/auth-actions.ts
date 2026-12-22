"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { prisma } from "@/lib/prisma/db"
import { getAuth } from "@/lib/auth"
import { uploadToR2, getR2Env } from "@/lib/r2"
import { sendEmail } from "@/lib/email/resend"
import { sanitizeRedirect } from "@/lib/utils/redirect"
import { SITE_URL } from "@/lib/utils/constants"

async function getSessionUser() {
  try {
    const auth = await getAuth()
    const session = await auth.api.getSession({
      headers: await headers(),
    })
    return session?.user || null
  } catch {
    return null
  }
}

export async function signInWithEmail(formData: FormData) {
  try {
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const redirectTo = sanitizeRedirect(formData.get("redirect") as string, "/")

    if (!email || !password) return { error: "Email and password are required." }

    const auth = await getAuth()
    const result = await auth.api.signInEmail({
      body: { email, password },
      headers: await headers(),
    })

    const userId = result?.user?.id
    if (userId) {
      // Session is already established (KV secondaryStorage). Profile/lastLogin
      // writes may fail while D1 is limited — do not fail the sign-in for that.
      try {
        const now = new Date().toISOString()
        const existing = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, banned: true } })
        if (existing?.banned) return { error: "Your account has been disabled. Contact support." }
        if (!existing) {
          const name = result.user?.name || email.split("@")[0]
          await prisma.user.create({ data: { id: userId, email, name, createdAt: now, updatedAt: now, lastLogin: now } })
          await prisma.profile.upsert({
            where: { userId },
            update: { updatedAt: now },
            create: { userId, updatedAt: now },
          })
        } else {
          await prisma.user.update({ where: { id: userId }, data: { lastLogin: now } })
        }
      } catch {
        // non-fatal during D1 row-read limit
      }
    }

    revalidatePath("/", "layout")
    return { success: true, redirectTo }
  } catch (e: any) {
    const msg = String(e?.message || "")
    if (/free tier daily row read|row read limit|code: 7500|exceeded D1/i.test(msg)) {
      return {
        error:
          "Sign-in is temporarily unavailable (database daily limit). Please try again after midnight UTC.",
      }
    }
    return { error: e.message || "Failed to sign in." }
  }
}

export async function signInWithGoogle(formData: FormData) {
  const redirectTo = sanitizeRedirect(formData.get("redirect") as string, "/")
  const auth = await getAuth()
  const result = await auth.api.signInSocial({
    body: { provider: "google", callbackURL: redirectTo },
    headers: await headers(),
  })
  if ((result as any)?.url) redirect((result as any).url)
  redirect("/")
}

export async function signUp(formData: FormData) {
  try {
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const name = formData.get("name") as string
    const redirectTo = sanitizeRedirect(formData.get("redirect") as string, "/practice")

    if (!email || !password || !name) return { error: "Name, email and password are required." }
    if (password.length < 6) return { error: "Password must be at least 6 characters." }

    const auth = await getAuth()
    const requestHeaders = await headers()
    const result = await auth.api.signUpEmail({
      body: { email, password, name, callbackURL: redirectTo },
      headers: requestHeaders,
    })

    // Better Auth signs new users in automatically (email verification is not
    // required) and nextCookies() forwards the session cookie. Fall back to an
    // explicit sign-in only if no session token was issued.
    if (!result?.token) {
      await auth.api.signInEmail({
        body: { email, password },
        headers: requestHeaders,
      })
    }

    const userId = result?.user?.id
    if (userId) {
      try {
        const now = new Date().toISOString()
        await prisma.user.upsert({
          where: { id: userId },
          update: { lastLogin: now },
          create: { id: userId, email, name, createdAt: now, updatedAt: now, lastLogin: now },
        })
        await prisma.profile.upsert({
          where: { userId },
          update: { updatedAt: now },
          create: { userId, updatedAt: now },
        })
      } catch {
        // Profile sync is non-fatal — Better Auth hooks already provision it.
      }
    }

    revalidatePath("/", "layout")
    return { success: true, email, redirectTo }
  } catch (e: any) {
    const msg = String(e?.message || "")
    if (/already exists|user_already_exists|use another email/i.test(msg)) {
      return {
        error:
          "An account with this email already exists. Sign in instead, or use Continue with Google.",
      }
    }
    return { error: msg || "Failed to create account." }
  }
}

export async function provisionUser() {
  try {
    const user = await getSessionUser()
    if (!user) return { error: "Not authenticated" }

    const now = new Date().toISOString()
    const existing = await prisma.user.findUnique({ where: { id: user.id }, select: { id: true, banned: true } })
    if (existing?.banned) return { error: "banned" }
    if (!existing) {
      const name = user.name || user.email?.split("@")[0] || "User"
      await prisma.user.create({ data: { id: user.id, email: user.email || "", name, createdAt: now, updatedAt: now, lastLogin: now } })
      await prisma.profile.upsert({
        where: { userId: user.id },
        update: { updatedAt: now },
        create: { userId: user.id, updatedAt: now },
      })
    }
    return { success: true }
  } catch (e: any) {
    return { error: e.message || "Failed" }
  }
}

export async function signOut() {
  try {
    const auth = await getAuth()
    await auth.api.signOut({
      headers: await headers(),
    })
  } catch {
    // ignore
  }
  revalidatePath("/", "layout")
  redirect("/")
}

export async function resetPassword(formData: FormData) {
  try {
    const email = formData.get("email") as string
    if (!email) return { error: "Email is required." }
    const auth = await getAuth()
    await auth.api.requestPasswordReset({
      body: { email, redirectTo: `${SITE_URL}/reset-password` },
      headers: await headers(),
    })
    return { success: true }
  } catch (e: any) {
    return { error: e.message || "Failed to send reset email." }
  }
}

export async function resetPasswordWithToken(formData: FormData) {
  try {
    const token = formData.get("token") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string

    if (!token) return { error: "This reset link is invalid or has expired. Request a new one." }
    if (!password || password.length < 6) {
      return { error: "Password must be at least 6 characters." }
    }
    if (password !== confirmPassword) return { error: "Passwords do not match." }

    const auth = await getAuth()
    await auth.api.resetPassword({
      body: { token, newPassword: password },
      headers: await headers(),
    })
    return { success: true }
  } catch (e: any) {
    const message = String(e?.message || "")
    if (/invalid token|expired|invalid_token/i.test(message)) {
      return { error: "This reset link is invalid or has expired. Request a new one." }
    }
    return { error: message || "Failed to reset password." }
  }
}

export async function updatePassword(formData: FormData) {
  try {
    const currentPassword = formData.get("currentPassword") as string
    const password = formData.get("password") as string
    if (!currentPassword || !password) return { error: "Current and new passwords are required." }
    const auth = await getAuth()
    await auth.api.changePassword({
      body: { currentPassword, newPassword: password },
      headers: await headers(),
    })
    redirect("/")
  } catch (e: any) {
    return { error: e.message || "Failed to update password." }
  }
}

export async function updateProfile(formData: FormData) {
  try {
    const user = await getSessionUser()
    if (!user) return { error: "Not authenticated" }

    const name = formData.get("name") as string
    const bio = formData.get("bio") as string
    const phone = formData.get("phone") as string
    const age = formData.get("age") ? Number(formData.get("age")) : null
    const exam = formData.get("exam") as string
    const studyMode = formData.get("studyMode") as string
    const institution = formData.get("institution") as string
    const educationLevel = formData.get("educationLevel") as string
    const goals = formData.get("goals") as string
    const interests = formData.get("interests") as string
    const city = formData.get("city") as string
    const country = formData.get("country") as string

    await prisma.user.update({ where: { id: user.id }, data: { name } })
    await prisma.profile.upsert({
      where: { userId: user.id },
      update: { bio, phone, age, exam, studyMode, institution, educationLevel, goals, interests, city, country },
      create: { userId: user.id, bio, phone, age, exam, studyMode, institution, educationLevel, goals, interests, city, country },
    })
    revalidatePath("/settings")
    return { success: true }
  } catch (e: any) {
    return { error: e.message || "Failed to update profile." }
  }
}

export async function updateTheme(theme: string) {
  try {
    const user = await getSessionUser()
    if (!user) return

    await prisma.profile.upsert({
      where: { userId: user.id },
      update: { theme },
      create: { userId: user.id, theme },
    })
    revalidatePath("/settings")
  } catch {
    // Silent fail for theme updates
  }
}

export async function uploadAvatar(formData: FormData) {
  try {
    const user = await getSessionUser()
    if (!user) return { error: "Not authenticated" }

    const file = formData.get("avatar") as File
    if (!file) return { error: "No file" }

    const ext = file.name.split(".").pop() || "png"
    const path = `${user.id}_${Date.now()}.${ext}`

    const r2Env = getR2Env()
    const { url, error: uploadError } = await uploadToR2(r2Env, "avatars", path, file, file.type)
    if (uploadError) return { error: uploadError }

    await prisma.user.update({ where: { id: user.id }, data: { avatarUrl: url } })
    revalidatePath("/settings")
    return { avatarUrl: url }
  } catch (e: any) {
    return { error: e.message || "Failed to upload avatar." }
  }
}
