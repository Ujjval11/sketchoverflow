// KV-backed secondary storage + D1-limit fallback adapter for Better Auth
import { getCloudflareContext } from "@opennextjs/cloudflare"
import { isD1LimitError, kvGet, kvSet } from "@/lib/edge-cache"

export const AUTH_SNAPSHOT_KEY = "auth:snapshot"
const AUTH_SNAPSHOT_TTL = 7 * 24 * 60 * 60

type AuthSnapshot = {
  user: any[]
  account: any[]
  session: any[]
  verification: any[]
}

function getKV(): any | null {
  try {
    const ctx = getCloudflareContext()
    return (ctx.env as any)?.SESSIONS || null
  } catch {
    return null
  }
}

function errMessage(e: unknown): string {
  return String((e as any)?.message || e || "")
}

function isLimited(e: unknown): boolean {
  return isD1LimitError(errMessage(e))
}

function normalizeUser(u: any) {
  return {
    ...u,
    banned: u?.banned === true || u?.banned === 1,
    emailVerified: u?.emailVerified === true || u?.emailVerified === 1,
  }
}

async function loadSnapshot(): Promise<AuthSnapshot> {
  const snap = await kvGet<any>(AUTH_SNAPSHOT_KEY)
  if (snap && Array.isArray(snap.user)) {
    return {
      user: (snap.user || []).map(normalizeUser),
      account: snap.account || [],
      session: snap.session || [],
      verification: snap.verification || [],
    }
  }
  return { user: [], account: [], session: [], verification: [] }
}

async function persistSnapshot(store: AuthSnapshot): Promise<void> {
  await kvSet(
    AUTH_SNAPSHOT_KEY,
    {
      user: store.user || [],
      account: store.account || [],
      session: store.session || [],
      verification: store.verification || [],
      exportedAt: new Date().toISOString(),
    },
    AUTH_SNAPSHOT_TTL
  )
}

/** Better Auth secondaryStorage over the SESSIONS KV namespace. */
export function createSecondaryStorage() {
  return {
    async get(key: string) {
      const kv = getKV()
      if (!kv) return null
      const raw = await kv.get(key, "text")
      if (raw != null) return raw
      await hydrateSecondaryKey(key)
      return (await kv.get(key, "text")) || null
    },
    async getAndDelete(key: string) {
      const kv = getKV()
      if (!kv) return null
      const raw = await kv.get(key, "text")
      if (raw != null) await kv.delete(key)
      return raw
    },
    async set(key: string, value: string, ttl?: number) {
      const kv = getKV()
      if (!kv) return
      const opts = ttl && ttl > 0 ? { expirationTtl: Math.max(60, Math.floor(ttl)) } : undefined
      await kv.put(key, value, opts)
    },
    async delete(key: string) {
      const kv = getKV()
      if (!kv) return
      await kv.delete(key)
    },
    async increment(key: string, ttl: number) {
      const kv = getKV()
      if (!kv) return 1
      const raw = await kv.get(key, "text")
      const current = raw == null ? null : parseInt(raw, 10)
      const windowSec = Math.max(60, Math.floor(ttl || 60))
      if (current == null || Number.isNaN(current)) {
        await kv.put(key, "1", { expirationTtl: windowSec })
        return 1
      }
      const next = current + 1
      // Always rewrite with TTL so the key cannot outlive the window
      // (Cloudflare KV put replaces expiration).
      await kv.put(key, String(next), { expirationTtl: windowSec })
      return next
    },
  }
}

async function hydrateSecondaryKey(key: string): Promise<void> {
  const kv = getKV()
  if (!kv) return

  if (key.startsWith("active-sessions-")) {
    const userId = key.slice("active-sessions-".length)
    const snap = await loadSnapshot()
    const now = Date.now()
    const list = (snap.session || [])
      .filter((s) => s?.userId === userId && Date.parse(s.expiresAt) > now)
      .map((s) => ({ token: s.token, expiresAt: Date.parse(s.expiresAt) }))
      .sort((a, b) => a.expiresAt - b.expiresAt)
    if (!list.length) return
    const furthest = list[list.length - 1]?.expiresAt ?? now
    const ttl = Math.max(60, Math.floor((furthest - now) / 1000))
    await kv.put(key, JSON.stringify(list), { expirationTtl: ttl })
    return
  }

  const snap = await loadSnapshot()
  const session = (snap.session || []).find((s) => s?.token === key)
  if (!session) return
  const user = (snap.user || []).find((u) => u?.id === session.userId)
  if (!user) return
  const payload = JSON.stringify({ session, user: normalizeUser(user) })
  const expiresMs = Date.parse(session.expiresAt)
  if (expiresMs <= Date.now()) return
  const ttl = Math.max(60, Math.floor((expiresMs - Date.now()) / 1000))
  await kv.put(key, payload, { expirationTtl: ttl })
}

/**
 * `database` factory: returns a DBAdapterInstance synchronously (Better Auth
 * does not await `options.database(options)`). Primary path is Kysely/D1;
 * on D1 free-tier row-read limit, each call falls back to an in-memory adapter
 * seeded from the KV auth snapshot.
 */
export function createResilientAuthDatabase(getD1: () => any) {
  return (options: any) => {
    let primaryPromise: Promise<any> | null = null
    let store: AuthSnapshot | null = null
    let fallback: any = null

    async function getPrimary() {
      if (!primaryPromise) {
        primaryPromise = (async () => {
          const d1 = getD1()
          const { createKyselyAdapter, kyselyAdapter } = await import("@better-auth/kysely-adapter")
          const { kysely, databaseType, transaction } = await createKyselyAdapter({
            ...options,
            database: d1,
          })
          if (!kysely) throw new Error("Failed to initialize D1 auth adapter")
          return kyselyAdapter(kysely, {
            type: (databaseType as any) || "sqlite",
            transaction,
          })(options)
        })()
      }
      return primaryPromise
    }

    async function ensureFallback() {
      if (!fallback) {
        store = await loadSnapshot()
        const { memoryAdapter } = await import("@better-auth/memory-adapter")
        // memoryAdapter indexes by Better Auth modelName (default "User", etc.)
        const userModel = options?.user?.modelName || "User"
        const accountModel = options?.account?.modelName || "Account"
        const sessionModel = options?.session?.modelName || "Session"
        const verificationModel = options?.verification?.modelName || "Verification"
        fallback = memoryAdapter({
          [userModel]: store.user,
          [accountModel]: store.account,
          [sessionModel]: store.session,
          [verificationModel]: store.verification,
        } as any)(options)
      }
      return fallback
    }

    async function saveStore() {
      if (store) await persistSnapshot(store)
    }

    const writeMethods = new Set(["create", "update", "updateMany", "delete", "deleteMany"])

    async function call<T>(method: string, run: (adapter: any) => Promise<T>): Promise<T> {
      const primary = await getPrimary()
      try {
        return await run(primary)
      } catch (e) {
        if (!isLimited(e)) throw e
        const fb = await ensureFallback()
        try {
          const result = await run(fb)
          if (writeMethods.has(method)) await saveStore()
          return result
        } catch (fbErr) {
          if (isLimited(fbErr)) throw e
          throw fbErr
        }
      }
    }

    const adapter: any = {
      id: "kysely-kv-fallback",
      create: (data: any) => call("create", (a) => a.create(data)),
      findOne: (data: any) => call("findOne", (a) => a.findOne(data)),
      findMany: (data: any) => call("findMany", (a) => a.findMany(data)),
      count: (data: any) => call("count", (a) => a.count(data)),
      update: (data: any) => call("update", (a) => a.update(data)),
      updateMany: (data: any) => call("updateMany", (a) => a.updateMany(data)),
      delete: (data: any) => call("delete", (a) => a.delete(data)),
      deleteMany: (data: any) => call("deleteMany", (a) => a.deleteMany(data)),
      transaction: async (cb: any) => cb(adapter),
    }

    return adapter
  }
}
