import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { GUIDES, getGuide } from "@/lib/seo/guides"
import { SITE_NAME, SITE_URL } from "@/lib/utils/constants"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) return { title: "Guide" }
  return {
    title: guide.title,
    description: guide.description,
    keywords: guide.keywords,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      type: "article",
      title: guide.title,
      description: guide.description,
      url: `${SITE_URL}/guides/${guide.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.description,
    },
  }
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params
  const guide = getGuide(slug)
  if (!guide) notFound()

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    mainEntityOfPage: `${SITE_URL}/guides/${guide.slug}`,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
  }

  const sectionId = (heading: string) =>
    heading
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/guides" className="hover:text-foreground transition-colors">
          Guides
        </Link>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <span className="text-foreground">{guide.eyebrow}</span>
      </nav>

      <header className="space-y-3">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">
          {guide.eyebrow}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight">
          {guide.title}
        </h1>
        <p className="text-base text-muted-foreground border-l-2 border-primary/40 pl-4">
          {guide.intro}
        </p>
        <nav aria-label="In this guide" className="pt-1">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-muted-foreground mb-2">
            In this guide
          </p>
          <ul className="flex flex-wrap gap-2">
            {guide.sections.map((section, i) => (
              <li key={section.heading}>
                <a
                  href={`#${sectionId(section.heading)}`}
                  className="inline-block rounded-none border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:border-foreground/30 hover:text-foreground transition-colors"
                >
                  {i + 1}. {section.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="space-y-8">
        {guide.sections.map((section) => (
          <section
            key={section.heading}
            id={sectionId(section.heading)}
            className="space-y-3 scroll-mt-24"
          >
            <h2 className="text-2xl font-semibold">{section.heading}</h2>
            {section.paragraphs.map((p) => (
              <p key={p.slice(0, 40)} className="text-sm leading-relaxed text-muted-foreground">
                {p}
              </p>
            ))}
            {section.list && (
              <ul className="space-y-2 border border-border bg-card rounded-none p-4">
                {section.list.map((item) => (
                  <li
                    key={item}
                    className="text-sm text-muted-foreground flex gap-3 before:content-['—'] before:text-primary before:shrink-0"
                  >
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <section className="rounded-none border border-border bg-muted/30 p-6 space-y-4">
        <h2 className="text-xl font-semibold">Put it into practice</h2>
        <p className="text-sm text-muted-foreground">
          Read less, sketch more. Open a timed session and apply one idea from
          this guide immediately.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/practice"
            className="inline-flex items-center justify-center rounded-none border border-foreground bg-foreground text-background px-4 py-2 text-sm font-medium hover:bg-foreground/90 transition-colors"
          >
            Start timed practice
          </Link>
          <Link
            href="/guides"
            className="inline-flex items-center justify-center rounded-none border border-border bg-card px-4 py-2 text-sm font-medium hover:border-foreground/30 transition-colors"
          >
            All guides
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Related</h2>
        <div className="flex flex-wrap gap-3">
          {guide.related.map((r) => (
            <Link
              key={r.href + r.label}
              href={r.href}
              className="rounded-none border border-border bg-card px-4 py-2 text-sm text-muted-foreground hover:border-foreground/30 hover:text-foreground transition-colors"
            >
              {r.label}
            </Link>
          ))}
        </div>
      </section>
    </article>
  )
}
