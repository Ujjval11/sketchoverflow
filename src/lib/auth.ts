// Better Auth Configuration
// D1 (raw binding) + Google OAuth + email/password on Cloudflare Workers
// KV fallback keeps sign-in/session working when D1 free-tier row reads are exhausted

import { betterAuth } from "better-auth"
import { nextCookies } from "better-auth/next-js"
import { getCloudflareContext } from "@opennextjs/cloudflare"
import { getDB } from "@/lib/prisma/db"
import { createResilientAuthDatabase, createSecondaryStorage } from "@/lib/auth-kv-fallback"

function getD1() {
  const ctx = getCloudflareContext()
  return (ctx.env as any).DB || getDB()
}

function isoNow() {
  return new Date().toISOString()
}

async function provisionProfile(userId: string) {
  try {
    const d1 = getD1()
    if (!d1) return
    const now = isoNow()
    await d1
      .prepare(
        `INSERT INTO "Profile" ("id", "userId", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?)
         ON CONFLICT("userId") DO NOTHING`
      )
      .bind(crypto.randomUUID(), userId, now, now)
      .run()
  } catch {
    // non-fatal
  }
}

async function touchLastLogin(userId: string) {
  try {
    const d1 = getD1()
    if (!d1) return
    await d1
      .prepare(`UPDATE "User" SET "lastLogin" = ? WHERE "id" = ?`)
      .bind(isoNow(), userId)
      .run()
  } catch {
    // non-fatal
  }
}

export async function createAuth() {
  const d1 = getD1()

  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || "https://sketchoverflow.com",
    secret: process.env.BETTER_AUTH_SECRET,
    database: createResilientAuthDatabase(() => d1),
    secondaryStorage: createSecondaryStorage(),
    session: {
      modelName: "Session",
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      // Prefer KV sessions so get-session does not need D1 row reads
      storeSessionInDatabase: false,
    },
    advanced: {
      database: {
        generateId: "uuid",
      },
      ipAddress: {
        // Cloudflare Workers: prefer the edge client IP (x-forwarded-for can be multi-hop)
        ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"],
      },
    },
    emailAndPassword: {
      enabled: true,
    },
    socialProviders: {
      google: {
        clientId: (process.env.GOOGLE_CLIENT_ID as string) || "",
        clientSecret: (process.env.GOOGLE_CLIENT_SECRET as string) || "",
      },
    },
    account: {
      modelName: "Account",
      accountLinking: {
        enabled: true,
        trustedProviders: ["google"],
        // Legacy Supabase-era users were never emailVerified through Better Auth.
        // Google is a trusted IdP that verifies emails — allow same-email linking.
        requireLocalEmailVerified: false,
      },
    },
    onAPIError: {
      // OAuth failures land on the login page so the error is visible
      // (instead of silently bouncing to / with Sign In still showing).
      errorURL: "https://sketchoverflow.com/login",
    },
    user: {
      modelName: "User",
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "user",
          input: false,
        },
        banned: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
        lastLogin: {
          type: "date",
          required: false,
          input: false,
        },
      },
    },
    verification: {
      modelName: "Verification",
    },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            if (user?.id) await provisionProfile(user.id)
          },
        },
      },
      session: {
        create: {
          after: async (session) => {
            if (session?.userId) await touchLastLogin(session.userId)
          },
        },
      },
    },
    // Must be last — forwards Set-Cookie into Next.js server actions / RSC
    plugins: [nextCookies()],
  })
}

let _auth: Awaited<ReturnType<typeof createAuth>> | null = null

export async function getAuth() {
  if (!_auth) {
    _auth = await createAuth()
  }
  return _auth
}

export type Auth = Awaited<ReturnType<typeof createAuth>>
