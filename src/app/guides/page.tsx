import type { Metadata } from "next"
import Link from "next/link"
import { GUIDES } from "@/lib/seo/guides"
import { SITE_NAME } from "@/lib/utils/constants"

export const metadata: Metadata = {
  title: "Sketching Guides",
    description:
      "Guides on pencil sketch practice, human anatomy drawing, object sketching, gesture drawing, and timed drawing exercises.",
  alternates: { canonical: "/guides" },
}

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-10">
      <div className="text-center space-y-4">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">
          Learn
        </p>
        <h1 className="text-4xl font-bold">Sketching Guides</h1>
        <p className="text-sm text-muted-foreground border-l-2 border-primary/40 pl-4 mx-auto max-w-2xl">
          Practical routines for pencil sketching, human anatomy drawing, object
          sketching, and timed practice — built for artists who want structure.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        {GUIDES.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group rounded-none border border-border bg-card p-6 hover:border-foreground/30 transition-all duration-300 block h-full"
          >
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary mb-3">
              {guide.eyebrow}
            </p>
            <h2 className="text-xl font-bold group-hover:text-primary transition-colors mb-2">
              {guide.title}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {guide.description}
            </p>
            <span className="inline-flex items-center mt-4 text-sm text-primary">
              Read guide
              <span aria-hidden="true" className="ml-2">
                →
              </span>
            </span>
          </Link>
        ))}
      </div>

      <div className="rounded-none border border-border bg-muted/30 p-6 text-center space-y-3">
        <p className="text-sm text-muted-foreground">
          Theory sticks when you put it on the page. Run a timed session after
          any guide.
        </p>
        <Link
          href="/practice"
          className="inline-flex items-center justify-center rounded-none border border-foreground bg-foreground text-background px-5 py-2.5 text-sm font-medium hover:bg-foreground/90 transition-colors"
        >
          Start practice · {SITE_NAME}
        </Link>
      </div>
    </div>
  )
}
