"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { LandingEffects } from "@/components/landing/landing-effects"

export default function CategoryPage() {
  const params = useParams()
  const slug = params?.slug as string
  const [category, setCategory] = useState<any>(null)
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([
      fetch(`/api/categories`).then((r) => r.json()).catch(() => ({ categories: [] })),
      fetch(`/api/references?category=${slug}&limit=4`).then((r) => r.json()).catch(() => ({ images: [] })),
    ]).then(([catData, refData]) => {
      if (cancelled) return
      const found = (catData.categories || []).find((c: any) => c.slug === slug)
      setCategory(found || null)
      setImages((refData.images || []).slice(0, 4).map((i: any) => i.url))
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [slug])

  useEffect(() => {
    if (!loading && !category) {
      const t = setTimeout(() => setShowModal(true), 400)
      return () => clearTimeout(t)
    }
  }, [loading, category])

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <LandingEffects />

      <section className="border-b border-border bg-gradient-to-b from-muted/30 to-background">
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
            {loading ? (
              <h1 className="text-4xl sm:text-5xl font-bold text-muted-foreground">Loading…</h1>
            ) : category ? (
              <>
                <div className="flex items-center gap-4">
                  <span className="text-5xl">{category.icon || "🎨"}</span>
                  <h1 className="text-4xl sm:text-5xl font-bold">{category.name}</h1>
                </div>
                {category.description && (
                  <p className="text-lg text-muted-foreground max-w-2xl">{category.description}</p>
                )}
                <div className="flex items-center gap-4 pt-2">
                  <div className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground tabular-nums">{category.imageCount?.toLocaleString() || 0}</span> reference images
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <Link href={`/practice?category=${slug}`}>
                    <Button size="lg" className="text-base">
                      Start Practicing
                      <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </Button>
                  </Link>
                </div>
              </>
            ) : null}
          </motion.div>
        </div>
      </section>

      {!loading && category && (
        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">Reference Preview</h2>
                <p className="text-sm text-muted-foreground mt-1">A glimpse of what you'll draw</p>
              </div>
              <Link href={`/practice?category=${slug}`}>
                <Button variant="outline" size="sm">
                  Start Drawing →
                </Button>
              </Link>
            </div>
            {images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {images.map((url, i) => (
                  <motion.div
                    key={url + i}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.4, delay: i * 0.04 }}
                    className="aspect-[3/4] rounded-lg overflow-hidden bg-muted border border-border hover:border-primary/40 hover:shadow-lg transition-all duration-300 relative group"
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 pointer-events-none" />
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No preview images yet.</p>
            )}
          </div>
        </section>
      )}

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Card className="max-w-md w-full">
                <CardContent className="p-8 text-center space-y-4">
                  <div className="text-6xl">🚧</div>
                  <h3 className="text-2xl font-bold">Coming Soon</h3>
                  <p className="text-muted-foreground">
                    <span className="capitalize font-medium text-foreground">{slug?.replace(/-/g, " ")}</span> category is not available yet.
                    <br />
                    We're curating the best reference images for this category.
                  </p>
                  <div className="flex gap-2 justify-center pt-2">
                    <Link href="/#categories">
                      <Button>Browse Available</Button>
                    </Link>
                    <Button variant="outline" onClick={() => setShowModal(false)}>Close</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}