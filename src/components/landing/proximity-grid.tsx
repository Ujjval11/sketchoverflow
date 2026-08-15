"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence, useMotionValue } from "framer-motion"

export interface ProximityItem {
  name: string
  slug: string
  icon: string
  color?: string
  href?: string
  available?: boolean
}

interface ProximityGridProps {
  items: ProximityItem[]
  className?: string
}

export function ProximityGrid({ items, className = "" }: ProximityGridProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const [comingSoon, setComingSoon] = useState<ProximityItem | null>(null)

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
            onUnavailableClick={() => setComingSoon(item)}
          />
        ))}
      </div>

      <AnimatePresence>
        {comingSoon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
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
                <span className="capitalize font-medium text-foreground">
                  {comingSoon.name}
                </span>{" "}
                category is not available yet.
                <br />
                We're curating the best reference images for this category.
              </p>
              <div className="flex gap-2 justify-center pt-2">
                <Link href="/#categories">
                  <button
                    onClick={() => setComingSoon(null)}
                    className="inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 bg-primary text-white hover:bg-primary/90 hover:scale-[1.03] active:scale-[0.97] h-10 px-4 text-sm"
                  >
                    Browse Available
                  </button>
                </Link>
                <button
                  onClick={() => setComingSoon(null)}
                  className="inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 border border-border bg-transparent hover:bg-muted hover:scale-[1.03] active:scale-[0.97] h-10 px-4 text-sm"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ProximityCard({
  item,
  mx,
  my,
  containerRef,
  onUnavailableClick,
}: {
  item: ProximityItem
  mx: ReturnType<typeof useMotionValue<number>>
  my: ReturnType<typeof useMotionValue<number>>
  containerRef: React.RefObject<HTMLDivElement | null>
  onUnavailableClick: () => void
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const scaleMV = useMotionValue(1)
  const liftMV = useMotionValue(0)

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
      scaleMV.set(1 + eased * 0.18)
      liftMV.set(eased * -8)
      raf = requestAnimationFrame(update)
    }
    raf = requestAnimationFrame(update)
    return () => cancelAnimationFrame(raf)
  }, [cardRef, containerRef, mx, my, scaleMV, liftMV])

  const inner = (
    <motion.div style={{ scale: scaleMV, y: liftMV }} className="origin-center">
      <div className="block relative overflow-hidden rounded-xl border border-border bg-card p-5 sm:p-6 hover:border-primary/60 transition-colors duration-200">
        <div className="flex flex-col items-start gap-3">
          <div className="text-4xl sm:text-5xl transition-transform duration-200 group-hover:rotate-12">
            {item.icon}
          </div>
          <div className="space-y-0.5 w-full">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-sm sm:text-base leading-tight">{item.name}</p>
              {item.available === false && (
                <span className="text-[10px] uppercase tracking-wider rounded-full bg-muted px-2 py-0.5 text-muted-foreground border border-border">
                  Soon
                </span>
              )}
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider">
              {item.slug}
            </p>
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>
    </motion.div>
  )

  if (item.available === false) {
    return (
      <div ref={cardRef} className="group cursor-not-allowed" onClick={onUnavailableClick}>
        {inner}
      </div>
    )
  }

  return (
    <Link
      ref={cardRef as any}
      href={item.href || `/category/${item.slug}`}
      className="group block"
    >
      {inner}
    </Link>
  )
}