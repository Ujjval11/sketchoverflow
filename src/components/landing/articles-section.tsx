"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import { GUIDES } from "@/lib/seo/guides"
import { cleanTitle } from "@/lib/seo/text"

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

const FEATURED_GUIDE = GUIDES[0]
const MORE_GUIDES = GUIDES.slice(1, 4)

function estimateReadTime(content: string): string {
  const wpm = 200
  const words = content?.split(/\s+/).length || 0
  const min = Math.max(1, Math.ceil(words / wpm))
  return `${min} min read`
}

export function ArticlesSection() {
  const [articles, setArticles] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/articles")
      .then((r) => r.json())
      .then((d) => setArticles((d.articles || []).slice(0, 4)))
      .catch(() => {})
  }, [])

  return (
    <section className="border-t border-border py-20 bg-gradient-to-b from-background to-muted/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="inline-block text-xs font-semibold tracking-widest uppercase text-primary bg-primary/5 px-3 py-1 rounded-none mb-4">
            Learning Lab
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold">Guides & Articles</h2>
          <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
            Start with a featured guide, then dive into fresh practice notes from the blog.
          </p>
        </motion.div>

        {FEATURED_GUIDE && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <Link href={`/guides/${FEATURED_GUIDE.slug}`} className="group block">
              <Card className="overflow-hidden hover:border-foreground/30 transition-all duration-300 p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <div className="space-y-3 max-w-3xl">
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">
                      Featured · {FEATURED_GUIDE.eyebrow}
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-bold group-hover:text-primary transition-colors">
                      {FEATURED_GUIDE.title}
                    </h3>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                      {FEATURED_GUIDE.description}
                    </p>
                  </div>
                  <span className="text-sm text-primary inline-flex items-center gap-2 shrink-0 sm:self-end">
                    Read guide
                    <span aria-hidden="true">→</span>
                  </span>
                </div>
              </Card>
            </Link>
          </motion.div>
        )}

        <div className="space-y-6 mb-12">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold">From the Blog</h3>
            <Link href="/articles" className="text-sm text-primary hover:underline shrink-0">
              Read more →
            </Link>
          </div>
          {articles.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-sm text-muted-foreground">New articles coming soon.</p>
              <Link href="/guides" className="text-sm text-primary hover:underline mt-2 inline-block">
                Browse guides instead →
              </Link>
            </Card>
          ) : (
            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {articles.map((article: any) => (
                <motion.div key={article.id} variants={item}>
                  <Link href={`/articles/${article.slug}`} className="group block h-full">
                    <Card className="overflow-hidden hover:border-foreground/30 transition-all duration-300 h-full flex flex-col">
                      {article.imageUrl ? (
                        <div className="bg-muted overflow-hidden">
                          <img
                            src={article.imageUrl}
                            alt={cleanTitle(article.title)}
                            className="w-full h-auto object-contain group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      ) : (
                        <div className="aspect-[16/9] bg-muted flex items-center justify-center">
                          <svg viewBox="0 0 64 64" className="w-10 h-10 opacity-30" fill="none" aria-hidden>
                            <path d="M46 18c-6-8-18-10-26-4S10 32 16 42s22 12 30 4 8-22 0-28" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                            <path d="M44 40l14-14 6 6-14 14-7 1z" fill="currentColor" />
                          </svg>
                        </div>
                      )}
                      <div className="p-4 space-y-2 flex flex-col flex-1">
                        <h4 className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-2">
                          {cleanTitle(article.title)}
                        </h4>
                        {article.excerpt && (
                          <p className="text-xs text-muted-foreground line-clamp-2 flex-1">
                            {cleanTitle(article.excerpt)}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border">
                          <time dateTime={article.createdAt}>
                            {new Date(article.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </time>
                          <span aria-hidden="true">·</span>
                          <span>{estimateReadTime(article.content)}</span>
                        </div>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
          <div>
            <Link href="/articles" className="inline-block">
              <Button variant="outline" size="sm">
                Read more articles
              </Button>
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold">More Guides</h3>
            <Link href="/guides" className="text-sm text-primary hover:underline shrink-0">
              Read more →
            </Link>
          </div>
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {MORE_GUIDES.map((guide) => (
              <motion.div key={guide.slug} variants={item}>
                <Link href={`/guides/${guide.slug}`} className="group block h-full">
                  <Card className="overflow-hidden hover:border-foreground/30 transition-all duration-300 h-full flex flex-col p-5">
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary mb-2">
                      {guide.eyebrow}
                    </p>
                    <h4 className="font-bold text-base group-hover:text-primary transition-colors mb-2">
                      {guide.title}
                    </h4>
                    <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
                      {guide.description}
                    </p>
                    <span className="text-sm text-primary mt-3 inline-flex items-center gap-2">
                      Read guide
                      <span aria-hidden="true">→</span>
                    </span>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
          <div>
            <Link href="/guides" className="inline-block">
              <Button variant="outline" size="sm">
                Read more guides
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
