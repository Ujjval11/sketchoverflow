"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { motion, useMotionValue } from "framer-motion"

export interface ProximityItem {
  name: string
  slug: string
  icon: string
  color?: string
  href?: string
}

interface ProximityGridProps {
  items: ProximityItem[]
  className?: string
}

export function ProximityGrid({ items, className = "" }: ProximityGridProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)

  function onMove(e: React.MouseEvent) {
    const r = containerRef.current?.getBoundingClientRect()
    if (!r) return
    mx.set(e.clientX - r.left)
    my.set(e.clientY - r.top)
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={onMove}
      onMouseLeave={() => {
        mx.set(-9999)
        my.set(-9999)
      }}
      className={`relative ${className}`}
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {items.map((item) => (
          <ProximityCard
            key={item.slug}
            item={item}
            mx={mx}
            my={my}
            containerRef={containerRef}
          />
        ))}
      </div>
    </div>
  )
}

function ProximityCard({
  item,
  mx,
  my,
  containerRef,
}: {
  item: ProximityItem
  mx: ReturnType<typeof useMotionValue<number>>
  my: ReturnType<typeof useMotionValue<number>>
  containerRef: React.RefObject<HTMLDivElement | null>
}) {
  const ref = useRef<HTMLDivElement>(null)

  return (
    <motion.div
      ref={ref}
      style={{ scale: 1 }}
      className="group relative"
    >
      <CardInner item={item} mx={mx} my={my} cardRef={ref} containerRef={containerRef} />
    </motion.div>
  )
}

function CardInner({
  item,
  mx,
  my,
  cardRef,
  containerRef,
}: {
  item: ProximityItem
  mx: ReturnType<typeof useMotionValue<number>>
  my: ReturnType<typeof useMotionValue<number>>
  cardRef: React.RefObject<HTMLDivElement | null>
  containerRef: React.RefObject<HTMLDivElement | null>
}) {
  const scaleMV = useMotionValue(1)
  const liftMV = useMotionValue(0)

  // proximity logic: compute distance from cursor to card center
  // for performance, compute via DOM measurement on mousemove instead of useTransform (which would re-render)
  useEffect(() => {
    let raf = 0
    function update() {
      const card = cardRef.current
      const container = containerRef.current
      if (!card || !container) {
        raf = requestAnimationFrame(update)
        return
      }
      const cr = card.getBoundingClientRect()
      const nr = container.getBoundingClientRect()
      const cx = cr.left + cr.width / 2 - nr.left
      const cy = cr.top + cr.height / 2 - nr.top
      const cmx = mx.get()
      const cmy = my.get()
      if (cmx < -1000) {
        scaleMV.set(1)
        liftMV.set(0)
        raf = requestAnimationFrame(update)
        return
      }
      const dx = cmx - cx
      const dy = cmy - cy
      const dist = Math.sqrt(dx * dx + dy * dy)
      const maxDist = 180
      const proximity = Math.max(0, 1 - dist / maxDist)
      const eased = Math.pow(proximity, 1.6)
      const targetScale = 1 + eased * 0.18
      const targetLift = eased * -8
      scaleMV.set(targetScale)
      liftMV.set(targetLift)
      raf = requestAnimationFrame(update)
    }
    raf = requestAnimationFrame(update)
    return () => cancelAnimationFrame(raf)
  }, [cardRef, containerRef, mx, my, scaleMV, liftMV])

  return (
    <motion.div style={{ scale: scaleMV, y: liftMV }} className="origin-center">
      <Link
        href={item.href || `/practice?category=${item.slug}`}
        className="block relative overflow-hidden rounded-xl border border-border bg-card p-5 sm:p-6 hover:border-primary/60 transition-colors duration-200"
      >
        <div className="flex flex-col items-start gap-3">
          <div className="text-4xl sm:text-5xl transition-transform duration-200 group-hover:rotate-12">
            {item.icon}
          </div>
          <div className="space-y-0.5">
            <p className="font-semibold text-sm sm:text-base leading-tight">{item.name}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider">
              {item.slug}
            </p>
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </Link>
    </motion.div>
  )
}