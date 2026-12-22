import type { Metadata } from "next"
import { cache } from "react"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma/db"
import { CategoryView } from "@/components/category/category-view"
import { buildPageMetadata } from "@/lib/seo/metadata"
import { cleanTitle } from "@/lib/seo/text"

type Props = { params: Promise<{ slug: string }> }

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "hands-and-feet":
    "Practice drawing hands and feet with timed reference images. Build knuckle, arch, and finger structure with quick pencil sketch drills.",
  "object-drawing":
    "Practice object drawing and still life sketching with timed references. Break everyday objects into simple shapes, then add light, shadow, and form.",
  "human-figure":
    "Practice figure drawing with timed human reference images. Study gesture, proportion, and anatomy in short sessions that build real skill.",
  "cartoon-character":
    "Practice cartoon character drawing with expressive reference images. Explore faces, poses, and stylization with timed sketching drills.",
}

const getCategory = cache(async (slug: string) => {
  try {
    const category = await prisma.category.findUnique({
      where: { slug },
      select: { id: true, name: true, slug: true, description: true },
    })
    if (!category) return null

    // Only expose categories that actually have published references —
    // empty categories are thin pages and should 404.
    const [imageCount, previews] = await Promise.all([
      prisma.referenceImage.count({
        where: { categoryId: category.id, isPublished: 1 },
      }),
      prisma.referenceImage.findMany({
        where: { categoryId: category.id, isPublished: 1 },
        select: { url: true },
        orderBy: { id: "asc" },
        take: 4,
      }),
    ])

    if (!imageCount) return null

    return {
      category: {
        ...category,
        name: cleanTitle(category.name),
        description: category.description?.trim()
          ? cleanTitle(category.description)
          : category.description,
        imageCount,
      },
      images: (previews || [])
        .map((p: { url?: string }) => p.url)
        .filter((url: string | undefined): url is string => Boolean(url)),
    }
  } catch {
    return null
  }
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await getCategory(slug)
  if (!data) {
    return {
      title: "Category Not Found",
      robots: { index: false, follow: true },
    }
  }

  const name = data.category.name
  const title = /\bdrawing\b/i.test(name)
    ? `${name} References`
    : `${name} Drawing References`
  const description =
    CATEGORY_DESCRIPTIONS[data.category.slug] ||
    data.category.description?.trim() ||
    `Practice ${name.toLowerCase()} drawing with timed reference images, pencil sketch drills, and guided sessions on SketchOverFlow.`

  return buildPageMetadata({
    title,
    description,
    path: `/category/${data.category.slug}`,
  })
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params
  const data = await getCategory(slug)
  if (!data) notFound()

  return (
    <CategoryView
      slug={data.category.slug}
      category={data.category}
      images={data.images}
    />
  )
}
