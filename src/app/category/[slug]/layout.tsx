import type { Metadata } from "next"
import { prisma } from "@/lib/prisma/db"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  try {
    const category = await prisma.category.findUnique({
      where: { slug },
      select: { name: true, description: true },
    })
    if (category) {
      return {
        title: `${category.name} Drawing References`,
        description:
          category.description ||
          `Practice ${category.name.toLowerCase()} with pencil sketch and drawing references — timed sketching sessions on SketchOverFlow.`,
        alternates: { canonical: `/category/${slug}` },
      }
    }
  } catch {
    // fall through to default
  }
  return {
    title: "Drawing References",
    description:
      "Pencil sketch and drawing references for timed practice — anatomy, object sketching, figure, and more.",
    alternates: { canonical: `/category/${slug}` },
  }
}

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return children
}
