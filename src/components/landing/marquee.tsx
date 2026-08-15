"use client"

import { motion } from "framer-motion"

interface MarqueeProps {
  items: string[]
  className?: string
  speed?: number
}

export function Marquee({ items, className = "", speed = 30 }: MarqueeProps) {
  const doubled = [...items, ...items]
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent z-10" />
      <motion.div
        className="flex gap-12 whitespace-nowrap will-change-transform"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: speed, ease: "linear", repeat: Infinity }}
      >
        {doubled.map((it, i) => (
          <span key={i} className="text-2xl sm:text-3xl font-semibold text-muted-foreground/70 flex items-center gap-12">
            {it}
            <span className="text-primary text-3xl">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  )
}