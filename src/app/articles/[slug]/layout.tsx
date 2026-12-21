import type { Metadata } from "next"
import { prisma } from "@/lib/prisma/db"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  try {
    const article = await prisma.article.findUnique({
      where: { slug },
      select: { title: true, excerpt: true, isPublished: true },
    })
    if (article?.isPublished) {
      return {
        title: article.title,
        description: article.excerpt || undefined,
        alternates: { canonical: `/articles/${slug}` },
        openGraph: {
          type: "article",
          title: article.title,
          description: article.excerpt || undefined,
        },
      }
    }
  } catch {
    // fall through to default
  }
  return {
    title: "Article",
    alternates: { canonical: `/articles/${slug}` },
    robots: { index: false, follow: true },
  }
}

export default function ArticleLayout({ children }: { children: React.ReactNode }) {
  return children
}
