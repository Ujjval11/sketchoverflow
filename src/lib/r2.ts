// Cloudflare R2 Storage Helper
// Replaces Supabase Storage for all image uploads

import { getCloudflareContext } from "@opennextjs/cloudflare"

export interface R2Env {
  IMAGES: any
}

export function getR2Env(): R2Env {
  const ctx = getCloudflareContext()
  return { IMAGES: (ctx.env as any).IMAGES }
}

const BUCKETS = {
  avatars: "avatars",
  references: "references",
  challenges: "challenges",
  articles: "articles",
} as const

function getPublicUrl(bucket: string, path: string): string {
  return `https://pub-66a14282864d475bad52307296bbf295.r2.dev/${bucket}/${path}`
}

export async function uploadToR2(
  env: R2Env,
  bucket: keyof typeof BUCKETS,
  path: string,
  file: File | ArrayBuffer,
  contentType: string
): Promise<{ url: string; error?: string }> {
  try {
    const key = `${BUCKETS[bucket]}/${path}`
    const body = file instanceof File ? await file.arrayBuffer() : file

    await env.IMAGES.put(key, body, {
      httpMetadata: { contentType },
    })

    return { url: getPublicUrl(BUCKETS[bucket], path) }
  } catch (e: any) {
    return { url: "", error: e.message || "Upload failed" }
  }
}

export async function deleteFromR2(
  env: R2Env,
  bucket: keyof typeof BUCKETS,
  path: string
): Promise<{ error?: string }> {
  try {
    const key = `${BUCKETS[bucket]}/${path}`
    await env.IMAGES.delete(key)
    return {}
  } catch (e: any) {
    return { error: e.message || "Delete failed" }
  }
}

export async function listR2Files(
  env: R2Env,
  bucket: keyof typeof BUCKETS,
  prefix: string = ""
): Promise<{ keys: string[]; error?: string }> {
  try {
    const folderPrefix = prefix ? `${BUCKETS[bucket]}/${prefix}` : `${BUCKETS[bucket]}/`
    const listed = await env.IMAGES.list({ prefix: folderPrefix })
    const keys = (listed.objects || []).map((obj: any) => obj.key.replace(`${BUCKETS[bucket]}/`, ""))
    return { keys }
  } catch (e: any) {
    return { keys: [], error: e.message || "List failed" }
  }
}

export async function getR2File(
  env: R2Env,
  bucket: keyof typeof BUCKETS,
  path: string
): Promise<{ body: any; contentType?: string; error?: string }> {
  try {
    const key = `${BUCKETS[bucket]}/${path}`
    const object = await env.IMAGES.get(key)
    if (!object) return { body: null, error: "File not found" }
    return {
      body: object.body,
      contentType: object.httpMetadata?.contentType,
    }
  } catch (e: any) {
    return { body: null, error: e.message || "Get failed" }
  }
}

export function getPublicUrlForFile(bucket: keyof typeof BUCKETS, path: string): string {
  return getPublicUrl(BUCKETS[bucket], path)
}
