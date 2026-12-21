import { NextResponse } from "next/server"
import { uploadToR2, deleteFromR2, listR2Files, getPublicUrlForFile, getR2Env } from "@/lib/r2"
import { checkAdmin } from "@/lib/auth-helpers"

export async function GET() {
  try {
    const r2Env = getR2Env()
    if (!r2Env.IMAGES) {
      return NextResponse.json({ images: [] })
    }
    const { keys, error } = await listR2Files(r2Env, "references", "showcase")
    if (error) return NextResponse.json({ error }, { status: 500 })

    const images = keys
      .filter((key) => !key.endsWith(".keep"))
      .map((key) => {
        const url = getPublicUrlForFile("references", key)
        return { url, name: key.split("/").pop() || key }
      })

    return NextResponse.json({ images })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const admin = await checkAdmin(request)
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const formData = await request.formData()
    const file = formData.get("file") as File
    if (!file) return NextResponse.json({ error: "File required" }, { status: 400 })

    const ext = file.name.split(".").pop() || "png"
    const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
    const r2Env = getR2Env()
    const { url, error: uploadError } = await uploadToR2(r2Env, "references", `showcase/${fileName}`, file, file.type)
    if (uploadError) return NextResponse.json({ error: uploadError }, { status: 500 })

    return NextResponse.json({ url }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Upload failed" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await checkAdmin(request)
    if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    const { name } = await request.json()
    if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 })
    const r2Env = getR2Env()
    const { error } = await deleteFromR2(r2Env, "references", `showcase/${name}`)
    if (error) return NextResponse.json({ error }, { status: 500 })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}
