import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/auth-helpers"
import { prisma } from "@/lib/prisma/db"
import { uploadToR2, deleteFromR2, listR2Files, getPublicUrlForFile, getR2Env } from "@/lib/r2"

export async function GET(request: Request) {
  try {
    const admin = await checkAdmin(request)
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (id) {
      const challenge = await prisma.challenge.findUnique({
        where: { id },
      })
      if (!challenge) return NextResponse.json({ error: "Not found" }, { status: 404 })

      const participants = await prisma.challengeParticipant.findMany({
        where: { challengeId: id },
        orderBy: { score: "desc" },
      })
      const participantsWithUser = await Promise.all((participants as any[]).map(async (p) => {
        const user = await prisma.user.findUnique({ where: { id: p.userId }, select: "name, email, avatarUrl" })
        return { ...p, user }
      }))

      let reference = null
      if ((challenge as any).referenceId) {
        reference = await prisma.referenceImage.findUnique({ where: { id: (challenge as any).referenceId } })
      }

      return NextResponse.json({ challenge: { ...challenge, participants: participantsWithUser, reference } })
    }

    const challenges = await prisma.challenge.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    })
    const enriched = await Promise.all((challenges as any[]).map(async (c) => ({
      ...c,
      _count: { participants: await prisma.challengeParticipant.count({ where: { challengeId: c.id } }) },
    })))
    return NextResponse.json({ challenges: enriched })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Internal error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const admin = await checkAdmin(request)
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File | null
    const title = formData.get("title") as string
    const type = formData.get("type") as string
    const description = formData.get("description") as string
    const difficulty = formData.get("difficulty") as string | null
    const duration = formData.get("duration") ? Number(formData.get("duration")) : null
    const rewardTitle = formData.get("rewardTitle") as string | null
    const rewardXP = formData.get("rewardXP") ? Number(formData.get("rewardXP")) : 50
    const rewardCoins = formData.get("rewardCoins") ? Number(formData.get("rewardCoins")) : 10
    const isActive = formData.get("isActive") !== "false"
    const sortOrder = formData.get("sortOrder") ? Number(formData.get("sortOrder")) : 0
    const startDate = formData.get("startDate") ? new Date(formData.get("startDate") as string) : new Date()
    const endDate = formData.get("endDate") ? new Date(formData.get("endDate") as string) : new Date(Date.now() + 7 * 86400000)

    if (!title || !type) return NextResponse.json({ error: "Title and type required" }, { status: 400 })

    let imageUrl: string | null = null
    if (file) {
      const r2Env = getR2Env()
      const ext = file.name.split(".").pop() || "png"
      const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      const { url, error: uploadError } = await uploadToR2(r2Env, "challenges", fileName, file, file.type)
      if (uploadError) return NextResponse.json({ error: uploadError }, { status: 500 })
      imageUrl = url
    }

    const challenge = await prisma.challenge.create({
      data: { title, type, description, imageUrl, difficulty, duration, rewardTitle, rewardXP, rewardCoins, isActive, sortOrder, startDate, endDate },
    })
    return NextResponse.json({ challenge }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const admin = await checkAdmin(request)
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  try {
    const formData = await request.formData()
    const id = formData.get("id") as string
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

    const file = formData.get("file") as File | null
    const data: Record<string, any> = {
      title: formData.get("title") as string,
      type: formData.get("type") as string,
      description: formData.get("description") as string,
      difficulty: formData.get("difficulty") as string || null,
      duration: formData.get("duration") ? Number(formData.get("duration")) : null,
      rewardTitle: formData.get("rewardTitle") as string || null,
      rewardXP: formData.get("rewardXP") ? Number(formData.get("rewardXP")) : 50,
      rewardCoins: formData.get("rewardCoins") ? Number(formData.get("rewardCoins")) : 10,
      isActive: formData.get("isActive") !== "false",
      sortOrder: formData.get("sortOrder") ? Number(formData.get("sortOrder")) : 0,
      startDate: formData.get("startDate") ? new Date(formData.get("startDate") as string) : undefined,
      endDate: formData.get("endDate") ? new Date(formData.get("endDate") as string) : undefined,
    }

    if (file) {
      const r2Env = getR2Env()
      const ext = file.name.split(".").pop() || "png"
      const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      const { url, error: uploadError } = await uploadToR2(r2Env, "challenges", fileName, file, file.type)
      if (uploadError) return NextResponse.json({ error: uploadError }, { status: 500 })
      data.imageUrl = url
    }

    const challenge = await prisma.challenge.update({ where: { id }, data })
    return NextResponse.json({ challenge })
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
  await prisma.challenge.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
