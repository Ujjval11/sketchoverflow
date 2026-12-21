import { getCloudflareContext } from "@opennextjs/cloudflare"

function getKV(): any | null {
  try {
    const ctx = getCloudflareContext()
    return (ctx.env as any)?.SESSIONS || null
  } catch {
    return null
  }
}

export async function kvGet<T = any>(key: string): Promise<T | null> {
  try {
    const kv = getKV()
    if (!kv) return null
    return (await kv.get(key, "json")) as T | null
  } catch {
    return null
  }
}

export async function kvSet(key: string, value: unknown, ttlSeconds: number): Promise<void> {
  try {
    const kv = getKV()
    if (!kv) return
    await kv.put(key, JSON.stringify(value), { expirationTtl: Math.max(60, ttlSeconds) })
  } catch {
    // best-effort
  }
}

export function publicJsonHeaders(seconds: number): Record<string, string> {
  return {
    "Cache-Control": `public, s-maxage=${seconds}, stale-while-revalidate=${seconds * 4}`,
  }
}

export function isD1LimitError(message: string): boolean {
  return /free tier daily row read|row read limit|code: 7500|exceeded D1/i.test(message || "")
}
