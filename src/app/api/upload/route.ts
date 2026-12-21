import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth-helpers"
import { uploadToR2, getR2Env } from "@/lib/r2"
import { prisma } from "@/lib/prisma/db"

export async function POST(request: Request) {
  const session = await getSession(request)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const categoryId = formData.get("categoryId") as string
    if (!file || !categoryId) return NextResponse.json({ error: "Missing file or category" }, { status: 400 })

    const ext = file.name.split(".").pop() || "png"
    const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
    const r2Env = getR2Env()
    const { url, error: uploadError } = await uploadToR2(r2Env, "references", fileName, file, file.type)
    if (uploadError) return NextResponse.json({ error: uploadError }, { status: 500 })

    const image = await prisma.referenceImage.create({
      data: { url, categoryId, isPublished: true },
    })
    await prisma.category.update({ where: { id: categoryId }, data: { imageCount: { increment: 1 } } })

    return NextResponse.json({ image }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Upload failed" }, { status: 500 })
  }
}
