import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma/db"
import { uploadToR2, deleteFromR2, getR2Env } from "@/lib/r2"

export async function GET(request: Request) {
  try {
    const admin = await checkAdmin(request)
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get("categoryId")
    const where = categoryId ? { categoryId } : {}
    const BATCH = 1000
    const allImages: any[] = []
    let page = 0
    let batch: any[]
    do {
      batch = await prisma.referenceImage.findMany({ where, orderBy: { uploadedAt: "desc" }, skip: page * BATCH, take: BATCH })
      allImages.push(...batch)
      page++
    } while (batch.length === BATCH)
    const category = categoryId ? await prisma.category.findUnique({ where: { id: categoryId } }) : null
    const enriched = (allImages as any[]).map((img) => ({ ...img, category }))
    return NextResponse.json({ images: enriched })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const admin = await checkAdmin(request)
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const contentType = request.headers.get("content-type") || ""

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData()
      const file = formData.get("file") as File
      const categoryId = formData.get("categoryId") as string
      const isPublished = formData.get("isPublished") === "true"
      const duration = formData.get("duration") ? Number(formData.get("duration")) : null
      const difficulty = formData.get("difficulty") as string | null

      if (!file || !categoryId) return NextResponse.json({ error: "File and category required" }, { status: 400 })

      const ext = file.name.split(".").pop() || "png"
      const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      const r2Env = getR2Env()
      const { url, error: uploadError } = await uploadToR2(r2Env, "references", fileName, file, file.type)
      if (uploadError) return NextResponse.json({ error: uploadError }, { status: 500 })

      const image = await prisma.referenceImage.create({
        data: { url, categoryId, isPublished, duration, difficulty },
      })
      await prisma.category.update({ where: { id: categoryId }, data: { imageCount: { increment: 1 } } })

      return NextResponse.json({ image }, { status: 201 })
    }

    const { url, categoryId, difficulty, duration, isPublished } = await request.json()
    if (!url || !categoryId || !duration) {
      return NextResponse.json({ error: "url, categoryId, and duration required" }, { status: 400 })
    }
    const image = await prisma.referenceImage.create({
      data: { url, categoryId, difficulty, duration, isPublished: isPublished ?? true },
    })
    await prisma.category.update({ where: { id: categoryId }, data: { imageCount: { increment: 1 } } })
    return NextResponse.json({ image }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Upload failed" }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  const admin = await checkAdmin(request)
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  try {
    const { id, isPublished, duration } = await request.json()
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })
    const data: Record<string, any> = {}
    if (isPublished !== undefined) data.isPublished = isPublished
    if (duration !== undefined) data.duration = duration
    const image = await prisma.referenceImage.update({ where: { id }, data })
    return NextResponse.json({ image })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const admin = await checkAdmin(request)
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  try {
    const image = await prisma.referenceImage.findUnique({ where: { id } })
    if (!image) return NextResponse.json({ error: "Not found" }, { status: 404 })

    await prisma.$transaction([
      prisma.practiceSession.deleteMany({ where: { referenceId: id } }),
      prisma.drawingSubmission.deleteMany({ where: { referenceId: id } }),
      prisma.bookmark.deleteMany({ where: { referenceId: id } }),
      prisma.challenge.deleteMany({ where: { referenceId: id } }),
      prisma.referenceImage.delete({ where: { id } }),
      prisma.category.update({ where: { id: image.categoryId }, data: { imageCount: { decrement: 1 } } }),
    ])

    const pathMatch = image.url.match(/\/references\/(.+)$/)
    if (pathMatch) {
      const r2Env = getR2Env()
      await deleteFromR2(r2Env, "references", pathMatch[1]).catch(() => {})
    }

    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Delete failed" }, { status: 500 })
  }
}
