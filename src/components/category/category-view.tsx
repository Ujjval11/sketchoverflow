"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { LandingEffects } from "@/components/landing/landing-effects"

export type CategorySummary = {
  id: string
  name: string
  slug: string
  description?: string | null
  imageCount?: number | null
}

type Props = {
  slug: string
  category: CategorySummary
  images?: string[]
}

export function CategoryView({ slug, category, images = [] }: Props) {
  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <LandingEffects />

      <section className="border-b border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <Link href="/#categories" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              ← All Categories
            </Link>
            <div className="flex items-center gap-4">
              <h1 className="text-4xl sm:text-5xl font-bold">{category.name}</h1>
            </div>
            {category.description && (
              <p className="text-lg text-muted-foreground max-w-2xl">{category.description}</p>
            )}
            <p className="text-sm text-muted-foreground max-w-2xl">
              Practice {category.name.toLowerCase()} with timed reference images. Pick a difficulty, set your timer, and sketch along.
            </p>
            <div className="text-sm text-muted-foreground">
              {typeof category.imageCount === "number" ? (
                <>
                  <span className="font-semibold text-foreground tabular-nums">
                    {category.imageCount.toLocaleString()}
                  </span>{" "}
                  reference images
                </>
              ) : (
                <span>Curated timed reference images</span>
              )}
            </div>
            <div className="flex flex-wrap gap-3 pt-4">
              <Link href={`/practice?category=${slug}`}>
                <Button size="lg" className="text-base">
                  Start Practicing
                  <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Button>
              </Link>
              <Link
                href={`/register?redirect=${encodeURIComponent(`/practice?category=${slug}`)}`}
                className="inline-flex items-center justify-center border border-border bg-card px-5 py-2.5 text-sm font-medium hover:border-foreground/30 transition-colors"
              >
                Create free account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {images.length > 0 && (
        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">Reference Preview</h2>
                <p className="text-sm text-muted-foreground mt-1">A glimpse of what you&apos;ll draw</p>
              </div>
              <Link href={`/practice?category=${slug}`}>
                <Button variant="outline" size="sm">
                  Start Drawing →
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {images.map((url, i) => (
                <div
                  key={url + i}
                  className="aspect-[3/4] rounded-none overflow-hidden bg-muted border border-border hover:border-foreground/30 transition-all duration-300"
                >
                  <img
                    src={url}
                    alt={`${category.name} drawing reference ${i + 1}`}
                    loading={i < 2 ? "eager" : "lazy"}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
