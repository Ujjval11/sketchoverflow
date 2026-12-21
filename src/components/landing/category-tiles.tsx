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
  imageCount?: number | null
  coverImage?: string | null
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
        const list = (d.categories || [])
          .filter((c: any) => (c.imageCount ?? 0) > 0 || c.available === true)
          .map((c: any) => ({
            ...c,
            available:
              typeof c.available === "boolean" ? c.available : (c.imageCount || 0) > 0,
          }))
        setCategories(list)
      })
      .catch(() => setCategories([]))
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
      <div className={`flex gap-5 overflow-hidden ${className}`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="min-w-[300px] h-[420px] rounded-none bg-muted border border-border animate-pulse"
          />
        ))}
      </div>
    )
  }

  if (categories.length === 0) {
    return (
      <div className={`rounded-none border border-dashed border-border bg-card p-10 text-center ${className}`}>
        <p className="text-sm text-muted-foreground">
          Live practice categories will appear here once reference images are published.
        </p>
      </div>
    )
  }

  return (
    <div className={`relative group ${className}`}>
      <button
        onClick={() => scroll("left")}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 -ml-3 lg:-ml-5 h-12 w-12 rounded-none bg-card border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:border-primary/60 hover:bg-primary/10"
        aria-label="Scroll left"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto pb-8 pt-2 px-1 snap-x snap-mandatory scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {categories.map((cat, i) => (
          <TileCard key={cat.id} cat={cat} index={i} onClick={() => handleClick(cat)} />
        ))}
      </div>

      <button
        onClick={() => scroll("right")}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-20 -mr-3 lg:-mr-5 h-12 w-12 rounded-none bg-card border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:border-primary/60 hover:bg-primary/10"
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={() => setComingSoon(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-md w-full rounded-none border border-border bg-card p-8 text-center space-y-4"
            >
              <div className="text-6xl">🚧</div>
              <h3 className="text-2xl font-bold">Coming Soon</h3>
              <p className="text-muted-foreground">
                <span className="capitalize font-medium text-foreground">{comingSoon.name}</span>{" "}
                category is not available yet. We're curating the best reference images.
              </p>
              <button
                onClick={() => setComingSoon(null)}
                className="inline-flex items-center justify-center font-medium rounded-none transition-all duration-200 bg-primary text-primary-foreground hover:bg-primary/90   h-10 px-6 text-sm"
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
  const [transform, setTransform] = useState("perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)")
  const [imageTransform, setImageTransform] = useState("scale(1) translate(0px, 0px)")
  const [isHovered, setIsHovered] = useState(false)
  const [shine, setShine] = useState({ x: 50, y: 50, opacity: 0 })
  const [imgLoaded, setImgLoaded] = useState(false)

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const card = cardRef.current
    if (!card) return
    const r = card.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    const cx = r.width / 2
    const cy = r.height / 2
    const pctX = x / r.width
    const pctY = y / r.height

    const rotateX = ((y - cy) / cy) * -10
    const rotateY = ((x - cx) / cx) * 10
    setTransform(`perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.04, 1.04, 1.04)`)

    // Subtle parallax on the contained image
    const imgX = (pctX - 0.5) * -12
    const imgY = (pctY - 0.5) * -12
    setImageTransform(`translate(${imgX}px, ${imgY}px)`)

    // Shine follows cursor
    setShine({ x: pctX * 100, y: pctY * 100, opacity: 1 })
  }

  function reset() {
    setTransform("perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)")
    setImageTransform("translate(0px, 0px)")
    setShine({ x: 50, y: 50, opacity: 0 })
    setIsHovered(false)
  }

  const hasImage = Boolean(cat.coverImage)

  const innerCard = (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={onMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={reset}
      style={{ transform, transformStyle: "preserve-3d" }}
      className={`relative min-w-[260px] sm:min-w-[300px] h-[380px] sm:h-[420px] rounded-none border overflow-hidden cursor-pointer snap-start transition-shadow duration-300 ${
        cat.available === false
          ? "border-dashed border-border opacity-70"
          : "border-border hover:border-foreground/30"
      }`}
    >
      {/* Full-bleed image covering the entire tile */}
      {hasImage ? (
        <motion.img
          src={cat.coverImage!}
          alt={cat.name}
          onLoad={() => setImgLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            imgLoaded ? "opacity-100" : "opacity-0"
          }`}
          style={{ transform: imageTransform }}
          animate={{ scale: isHovered ? 1.06 : 1 }}
          transition={{ duration: 0.4 }}
        />
      ) : (
        <div className="absolute inset-0 bg-muted flex items-center justify-center">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">No preview</span>
        </div>
      )}

      {/* Gradient overlays for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-transparent to-transparent pointer-events-none" />

      {/* Shine effect */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          opacity: shine.opacity,
          background: `radial-gradient(circle at ${shine.x}% ${shine.y}%, rgba(255,255,255,0.18) 0%, transparent 50%)`,
        }}
      />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-end p-6 text-[#faf9f7]" style={{ transform: "translateZ(50px)" }}>
        <div className="absolute top-6 right-6">
          {cat.available === false && (
            <span className="text-[10px] uppercase tracking-wider rounded-none bg-primary/10 px-2 py-1 text-primary border border-primary/20">
              Soon
            </span>
          )}
        </div>

        <div>
          <motion.h3
            className="text-2xl sm:text-3xl font-bold leading-tight"
            animate={{ y: isHovered ? -4 : 0 }}
            transition={{ duration: 0.3 }}
          >
            {cat.name}
          </motion.h3>
          {cat.description && (
            <p className="text-sm text-[#faf9f7]/80 mt-2 line-clamp-2">{cat.description}</p>
          )}
          <div className="flex items-center justify-end mt-5">
            <motion.span
              className="text-sm font-semibold text-[#faf9f7]"
              animate={{ x: isHovered ? 6 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {cat.available === false ? "—" : "Start →"}
            </motion.span>
          </div>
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
