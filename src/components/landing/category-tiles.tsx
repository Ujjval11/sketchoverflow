"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight } from "lucide-react"

export interface CategoryTile {
  id: string
  name: string
  slug: string
  icon?: string
  description?: string | null
  imageCount?: number
  available?: boolean
}

interface CategoryTilesProps {
  items?: CategoryTile[]
  apiUrl?: string
  onSelect?: (cat: CategoryTile) => void
  className?: string
}

export function CategoryTiles({ items, apiUrl, onSelect, className = "" }: CategoryTilesProps) {
  const [categories, setCategories] = useState<CategoryTile[]>(items || [])
  const [loading, setLoading] = useState(!items && !!apiUrl)
  const [comingSoon, setComingSoon] = useState<CategoryTile | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (items) {
      setCategories(items)
      return
    }
    if (!apiUrl) return
    fetch(apiUrl)
      .then((r) => r.json())
      .then((d) => {
        const list = (d.categories || []).map((c: any) => ({
          ...c,
          available: (c.imageCount || 0) > 0,
        }))
        setCategories(list)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [items, apiUrl])

  function scroll(dir: "left" | "right") {
    const el = scrollRef.current
    if (!el) return
    const amount = el.clientWidth * 0.75
    el.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" })
  }

  function handleClick(cat: CategoryTile) {
    if (cat.available === false) {
      setComingSoon(cat)
      return
    }
    onSelect?.(cat)
  }

  if (loading) {
    return (
      <div className={`flex gap-4 overflow-hidden ${className}`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="min-w-[260px] h-[320px] rounded-2xl bg-muted border border-border animate-pulse"
          />
        ))}
      </div>
    )
  }

  return (
    <div className={`relative group ${className}`}>
      <button
        onClick={() => scroll("left")}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 -ml-3 lg:-ml-5 h-12 w-12 rounded-full bg-card border border-border shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:border-primary/60 hover:bg-primary/5"
        aria-label="Scroll left"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto pb-6 pt-2 px-1 snap-x snap-mandatory scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {categories.map((cat, i) => (
          <TileCard key={cat.id} cat={cat} index={i} onClick={() => handleClick(cat)} />
        ))}
      </div>

      <button
        onClick={() => scroll("right")}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 -mr-3 lg:-mr-5 h-12 w-12 rounded-full bg-card border border-border shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:border-primary/60 hover:bg-primary/5"
        aria-label="Scroll right"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <AnimatePresence>
        {comingSoon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setComingSoon(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-md w-full rounded-xl border border-border bg-card p-8 text-center space-y-4 shadow-2xl"
            >
              <div className="text-6xl">🚧</div>
              <h3 className="text-2xl font-bold">Coming Soon</h3>
              <p className="text-muted-foreground">
                <span className="capitalize font-medium text-foreground">{comingSoon.name}</span>{" "}
                category is not available yet. We're curating the best reference images.
              </p>
              <button
                onClick={() => setComingSoon(null)}
                className="inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 bg-primary text-white hover:bg-primary/90 hover:scale-[1.03] active:scale-[0.97] h-10 px-6 text-sm"
              >
                Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function TileCard({
  cat,
  index,
  onClick,
}: {
  cat: CategoryTile
  index: number
  onClick: () => void
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState("perspective(1000px) rotateX(0deg) rotateY(0deg)")
  const [isHovered, setIsHovered] = useState(false)

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const card = cardRef.current
    if (!card) return
    const r = card.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    const cx = r.width / 2
    const cy = r.height / 2
    const rotateX = ((y - cy) / cy) * -8
    const rotateY = ((x - cx) / cx) * 8
    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`)
  }

  function reset() {
    setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)")
    setIsHovered(false)
  }

  const innerCard = (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      onMouseMove={onMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={reset}
      style={{ transform, transformStyle: "preserve-3d" }}
      className={`min-w-[260px] sm:min-w-[300px] h-[320px] rounded-2xl border bg-card p-6 flex flex-col justify-between cursor-pointer transition-shadow duration-300 snap-start ${
        cat.available === false
          ? "border-dashed border-border opacity-70"
          : "border-border hover:border-primary/60 hover:shadow-2xl"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="text-5xl" style={{ transform: "translateZ(40px)" }}>
          {cat.icon || "🎨"}
        </div>
        {cat.available === false && (
          <span className="text-[10px] uppercase tracking-wider rounded-full bg-muted px-2 py-1 text-muted-foreground border border-border">
            Soon
          </span>
        )}
      </div>

      <div style={{ transform: "translateZ(30px)" }}>
        <h3 className="text-xl font-bold leading-tight">{cat.name}</h3>
        {cat.description && (
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{cat.description}</p>
        )}
        <div className="flex items-center justify-between mt-5">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">
            {cat.imageCount ? `${cat.imageCount} images` : "No images yet"}
          </span>
          <span
            className={`text-xs font-medium transition-transform duration-300 ${
              isHovered ? "translate-x-1" : ""
            }`}
          >
            {cat.available === false ? "—" : "Start →"}
          </span>
        </div>
      </div>
    </motion.div>
  )

  if (onClick) {
    return <div onClick={onClick}>{innerCard}</div>
  }

  return (
    <Link href={`/category/${cat.slug}`} className="block">
      {innerCard}
    </Link>
  )
}
