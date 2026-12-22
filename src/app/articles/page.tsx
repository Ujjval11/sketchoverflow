import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LandingEffects } from "@/components/landing/landing-effects"
import { GUIDES } from "@/lib/seo/guides"
import { cleanTitle } from "@/lib/seo/text"
import { prisma } from "@/lib/prisma/db"
import { buildPageMetadata } from "@/lib/seo/metadata"

export const dynamic = "force-dynamic"

export const metadata = buildPageMetadata({
  title: "Drawing Articles & Sketching Tips for Artists",
  description:
    "Read drawing practice articles and sketching tips — pencil sketch technique, human anatomy drawing, gesture, perspective, and timed practice ideas.",
  path: "/articles",
})

type ArticleListItem = {
  id: string
  title: string
  slug: string
  excerpt?: string | null
  imageUrl?: string | null
  createdAt?: string | Date | null
}

export default async function ArticlesPage() {
  let articles: ArticleListItem[] = []
  try {
    articles = await prisma.article.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        imageUrl: true,
        createdAt: true,
      },
    })
  } catch {
    // DB unavailable — still show static guides below
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-10">
      <LandingEffects />
      <div className="text-center space-y-4">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">Learning</p>
        <h1 className="text-4xl font-bold">Drawing Articles &amp; Sketching Tips</h1>
        <p className="text-sm text-muted-foreground border-l-2 border-primary/40 pl-4 mx-auto max-w-xl">
          Tips, tutorials, and practice ideas to improve your drawing — pencil sketch technique,
          human anatomy, gesture, and timed practice.
        </p>
        <p className="text-sm">
          <Link href="/guides" className="text-primary hover:underline">
            Browse all sketching guides →
          </Link>
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">From the blog</h2>
          <Link href="/guides" className="text-sm text-primary hover:underline">
            All guides
          </Link>
        </div>

        {articles.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">Guides</p>
              <p className="text-lg font-medium">Start with our sketching guides</p>
              <p className="text-sm text-muted-foreground">
                New articles are on the way. In the meantime, these in-depth guides cover the
                fundamentals you need for daily practice.
              </p>
              <Link href="/guides" className="inline-block pt-1">
                <Button variant="outline" size="sm">Browse Guides</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-6">
            {articles.map((article) => {
              const title = cleanTitle(article.title)
              return (
                <Link key={article.id} href={`/articles/${article.slug}`} className="group">
                  <Card className="overflow-hidden hover:border-foreground/30 transition-all duration-300 h-full">
                    {article.imageUrl && (
                      <div className="bg-muted overflow-hidden">
                        <img
                          src={article.imageUrl}
                          alt={title}
                          loading="lazy"
                          className="w-full h-auto object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <CardContent className="p-5 space-y-2">
                      <h2 className="text-lg font-bold group-hover:text-primary transition-colors line-clamp-2">
                        {title}
                      </h2>
                      {article.excerpt && (
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {cleanTitle(article.excerpt)}
                        </p>
                      )}
                      {article.createdAt && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                          <time dateTime={String(article.createdAt)}>
                            {new Date(article.createdAt).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </time>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold">Sketching Guides</h2>
          <Link href="/guides" className="text-sm text-primary hover:underline shrink-0">
            View all →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {GUIDES.slice(0, 6).map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group block h-full border border-border bg-card p-5 hover:border-foreground/30 transition-colors"
            >
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary mb-2">
                {guide.eyebrow}
              </p>
              <h3 className="font-bold text-base group-hover:text-primary transition-colors mb-2">
                {guide.title}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2">{guide.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="rounded-none border border-border bg-muted/30 p-6 text-center space-y-3">
        <p className="text-sm text-muted-foreground">
          Put the tips to work — start a timed sketching session and track your progress for free.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/practice">
            <Button>Start Timed Practice</Button>
          </Link>
          <Link href="/register?redirect=/practice">
            <Button variant="outline">Create Free Account</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
