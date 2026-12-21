"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { useEffect, useState } from "react"

export function CategoriesSection() {
  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) =>
        setCategories(
          (d.categories || []).filter(
            (c: any) => (c.imageCount ?? 0) > 0 || c.available === true
          )
        )
      )
      .catch(() => setCategories([]))
  }, [])

  if (categories.length === 0) return null

  return (
    <section className="border-t border-border py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">Practice Categories</h2>
          <p className="text-muted-foreground mt-2">Live categories with published reference images</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {categories.map((cat, i) => (
            <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 10) * 0.05 }}>
              <Link
                href={`/practice?category=${cat.slug}`}
                className="block rounded-none border border-border bg-card p-4 text-center hover:border-foreground/30 transition-all"
              >
                <div className="text-3xl mb-2">{cat.icon || "🎨"}</div>
                <h3 className="font-medium text-sm">{cat.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {cat.imageCount != null && cat.imageCount > 0
                    ? `${cat.imageCount} images`
                    : "Live"}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
