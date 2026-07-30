import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma/db"

const CATEGORY_ICONS: Record<string, string> = {
  "object-drawing": "📦",
  "human-figure": "🧍",
  "portrait": "🖼️",
  "hands": "🤚",
  "feet": "🦶",
  "animals": "🐾",
  "birds": "🐦",
  "architecture": "🏛️",
  "perspective": "📐",
  "still-life": "🍎",
  "vehicles": "🚗",
  "clothing-folds": "👔",
  "nature": "🌿",
  "environment": "🌄",
  "character-poses": "💃",
  "gesture-drawing": "✍️",
  "fashion-illustration": "👗",
  "product-sketching": "💡",
  "perspective": "📐",
  "memory-drawing": "🧠",
}

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    })
    const result = await Promise.all(categories.map(async (c: any) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: CATEGORY_ICONS[c.slug] || "🎨",
      description: c.description,
      imageCount: await prisma.referenceImage.count({ where: { categoryId: c.id, isPublished: true } }),
      sortOrder: c.sortOrder,
      timerPreset: c.timerPreset || "standard",
    })))
    return NextResponse.json({ categories: result })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed" }, { status: 500 })
  }
}
