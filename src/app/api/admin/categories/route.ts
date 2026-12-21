import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth-helpers"
import { prisma, sqlAll } from "@/lib/prisma/db"
import { kvGet, kvSet, publicJsonHeaders } from "@/lib/edge-cache"

const CACHE_KEY = "cache:admin-categories:v1"
const CACHE_TTL = 60

async function invalidateCategoryCaches() {
  await kvSet(CACHE_KEY, { categories: [] }, 1)
  await kvSet("cache:categories:v1", { categories: [] }, 1)
  await kvSet("cache:categories:live-v2", { categories: [] }, 1)
}

export async function GET(request: Request) {
  try {
    const admin = await checkAdmin(request)
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const cached = await kvGet<{ categories: any[] }>(CACHE_KEY)
    if (cached?.categories?.length) {
      return NextResponse.json(cached, { headers: publicJsonHeaders(CACHE_TTL) })
    }

    const categories = (await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    })) as any[]

    const counts = await sqlAll(
      `SELECT "categoryId", COUNT(DISTINCT "url") as count FROM "ReferenceImage" GROUP BY "categoryId"`
    )
    const countMap = new Map<string, number>(
      counts.map((r: any) => [r.categoryId, Number(r.count) || 0])
    )

    const result = categories.map((c: any) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      imageCount: countMap.get(c.id) || 0,
      sortOrder: c.sortOrder,
      timerPreset: c.timerPreset || "standard",
    }))

    const payload = { categories: result }
    await kvSet(CACHE_KEY, payload, CACHE_TTL)
    return NextResponse.json(payload, { headers: publicJsonHeaders(CACHE_TTL) })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const admin = await checkAdmin(request)
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  try {
    const { name, description, sortOrder, timerPreset } = await request.json()
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    const cat = await prisma.category.create({ data: { name, slug, description, sortOrder: sortOrder || 0, timerPreset: timerPreset || "standard" } })
    await invalidateCategoryCaches()
    return NextResponse.json({ category: cat }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 400 })
  }
}

export async function PUT(request: Request) {
  const admin = await checkAdmin(request)
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  try {
    const { id, name, description, sortOrder, timerPreset } = await request.json()
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    const cat = await prisma.category.update({ where: { id }, data: { name, slug, description, sortOrder, timerPreset: timerPreset || "standard" } })
    await invalidateCategoryCaches()
    return NextResponse.json({ category: cat })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 400 })
  }
}

export async function DELETE(request: Request) {
  const admin = await checkAdmin(request)
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
  await prisma.category.delete({ where: { id } })
  await invalidateCategoryCaches()
  return NextResponse.json({ success: true })
}
