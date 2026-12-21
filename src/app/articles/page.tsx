"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { LandingEffects } from "@/components/landing/landing-effects"

export default function ArticlesPage() {
  const [articles, setArticles] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/articles")
      .then((r) => r.json())
      .then((d) => setArticles(d.articles || []))
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <LandingEffects />
      <div className="text-center space-y-4">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">Learning</p>
        <h1 className="text-4xl font-bold">Articles</h1>
        <p className="text-sm text-muted-foreground border-l-2 border-primary/40 pl-4 mx-auto max-w-xl">
          Tips, tutorials, and insights to improve your drawing practice.
        </p>
        <p className="text-sm">
          <Link href="/guides" className="text-primary hover:underline">
            Browse sketching guides →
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
          <CardContent className="p-12 text-center space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">Empty</p>
            <p className="text-lg font-medium">No Articles Yet</p>
            <p className="text-sm text-muted-foreground">Check back soon for new content!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-6">
          {articles.map((article) => (
            <Link key={article.id} href={`/articles/${article.slug}`} className="group">
              <Card className="overflow-hidden hover:border-foreground/30 transition-all duration-300 h-full">
                {article.imageUrl && (
                  <div className="bg-muted overflow-hidden">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-full h-auto object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <CardContent className="p-5 space-y-2">
                  <h2 className="text-lg font-bold group-hover:text-primary transition-colors line-clamp-2">
                    {article.title}
                  </h2>
                  {article.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-3">{article.excerpt}</p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                    <time dateTime={article.createdAt}>
                      {new Date(article.createdAt).toLocaleDateString("en-US", {
                        year: "numeric", month: "long", day: "numeric",
                      })}
                    </time>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
      </div>
    </div>
  )
}
