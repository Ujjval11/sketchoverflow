import type { Metadata } from "next"
import { cache } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GUIDES } from "@/lib/seo/guides"
import { cleanTitle } from "@/lib/seo/text"
import { OG_IMAGE } from "@/lib/seo/metadata"
import { SITE_NAME, SITE_URL } from "@/lib/utils/constants"
import { prisma } from "@/lib/prisma/db"

type Props = { params: Promise<{ slug: string }> }

const getArticle = cache(async (slug: string) => {
  try {
    const article = await prisma.article.findUnique({
      where: { slug },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        content: true,
        imageUrl: true,
        isPublished: true,
        createdAt: true,
        updatedAt: true,
      },
    })
    return { article: article?.isPublished ? article : null, failed: false as const }
  } catch {
    return { article: null, failed: true as const }
  }
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { article, failed } = await getArticle(slug)

  if (!article) {
    return {
      title: failed ? "Article" : "Article Not Found",
      alternates: { canonical: `/articles/${slug}` },
      robots: { index: false, follow: true },
    }
  }

  const title = cleanTitle(article.title)
  const description =
    cleanTitle(article.excerpt || "") ||
    `Read ${title} — a sketching and drawing practice guide from ${SITE_NAME}.`
  const url = `${SITE_URL}/articles/${article.slug}`
  const image = article.imageUrl || "/opengraph-image"
  const published = article.createdAt ? new Date(article.createdAt).toISOString() : undefined
  const modified = article.updatedAt ? new Date(article.updatedAt).toISOString() : published

  return {
    title,
    description,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      title: `${title} · ${SITE_NAME}`,
      description,
      url,
      locale: "en_US",
      publishedTime: published,
      modifiedTime: modified,
      images: [
        article.imageUrl
          ? { url: article.imageUrl, alt: title }
          : OG_IMAGE,
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${SITE_NAME}`,
      description,
      images: [image],
    },
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const { article } = await getArticle(slug)
  if (!article) notFound()

  const title = cleanTitle(article.title)
  const description = cleanTitle(article.excerpt || "")
  const url = `${SITE_URL}/articles/${article.slug}`
  const published = article.createdAt ? new Date(article.createdAt).toISOString() : undefined
  const modified = article.updatedAt ? new Date(article.updatedAt).toISOString() : published

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: title,
        description: description || undefined,
        inLanguage: "en",
        url,
        mainEntityOfPage: url,
        image: [article.imageUrl || `${SITE_URL}/opengraph-image`],
        datePublished: published,
        dateModified: modified,
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
          logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.svg` },
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Articles", item: `${SITE_URL}/articles` },
          { "@type": "ListItem", position: 3, name: title, item: url },
        ],
      },
    ],
  }

  const relatedGuides = GUIDES.filter((g) =>
    /hands|feet|gesture|anatomy|object|pencil|habit|still|figure|perspective/i.test(
      `${article.slug} ${article.title} ${g.keywords.join(" ")}`
    )
  ).slice(0, 3)
  const guidesToShow = relatedGuides.length > 0 ? relatedGuides : GUIDES.slice(0, 3)

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="text-sm text-muted-foreground flex flex-wrap items-center" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <span aria-hidden="true" className="mx-2">/</span>
        <Link href="/articles" className="hover:text-foreground transition-colors">Articles</Link>
        <span aria-hidden="true" className="mx-2">/</span>
        <span className="text-foreground" aria-current="page">{title}</span>
      </nav>

      <header className="space-y-4">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">
          Drawing Article
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold">{title}</h1>
        {article.createdAt && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <time dateTime={published}>
              {new Date(article.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          </div>
        )}
      </header>

      {article.imageUrl && (
        <div className="bg-muted rounded-none">
          <img
            src={article.imageUrl}
            alt={title}
            className="w-full h-auto object-contain rounded-none"
          />
        </div>
      )}

      <Card>
        <CardContent className="p-6 sm:p-8">
          {description && (
            <p className="text-muted-foreground italic mb-6 text-base border-l-2 border-primary/40 pl-4">
              {description}
            </p>
          )}
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
            {article.content}
          </div>
        </CardContent>
      </Card>

      <section className="rounded-none border border-border bg-muted/30 p-6 space-y-4">
        <h2 className="text-xl font-semibold">Practice what you read</h2>
        <p className="text-sm text-muted-foreground">
          Turn the tips into skill with a timed sketching session. A free account saves your
          sessions, streaks, and XP — sign up with Google in one tap.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/practice">
            <Button>Start Timed Practice</Button>
          </Link>
          <Link href="/register?redirect=/practice">
            <Button variant="outline">Create Free Account</Button>
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Related guides</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {guidesToShow.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group border border-border bg-card p-4 hover:border-foreground/30 transition-colors"
            >
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-primary mb-2">
                {guide.eyebrow}
              </p>
              <p className="text-sm font-semibold group-hover:text-primary transition-colors">
                {guide.title}
              </p>
            </Link>
          ))}
        </div>
        <p className="text-sm">
          <Link href="/articles" className="text-primary hover:underline">
            ← Back to Articles
          </Link>
        </p>
      </section>
    </article>
  )
}
