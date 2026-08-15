"use client"

import { motion } from "framer-motion"

interface MarqueeProps {
  items: string[]
  className?: string
  speed?: number
}

function RibbonDivider() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 80 24"
      className="h-6 w-12 text-primary/70 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <motion.path
        d="M2 12 Q10 4 18 12 T34 12 T50 12 T66 12 T78 12"
        strokeDasharray="0 0"
        animate={{ strokeDashoffset: [0, -40] }}
        transition={{ duration: 3, ease: "linear", repeat: Infinity }}
      />
    </svg>
  )
}

function FlowerOrnament() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      className="h-7 w-7 text-primary/60 shrink-0"
      fill="currentColor"
    >
      <motion.g
        animate={{ rotate: 360 }}
        transition={{ duration: 18, ease: "linear", repeat: Infinity }}
        style={{ transformOrigin: "16px 16px" }}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="16"
            cy="9"
            rx="2.2"
            ry="5"
            transform={`rotate(${deg} 16 16)`}
            opacity="0.85"
          />
        ))}
      </motion.g>
      <circle cx="16" cy="16" r="2.5" fill="hsl(var(--primary))" opacity="0.95" />
    </svg>
  )
}

function AsteriskBurst() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 28 28"
      className="h-5 w-5 text-foreground/40 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    >
      <path d="M14 3 L14 25" />
      <path d="M3 14 L25 14" />
      <path d="M5.5 5.5 L22.5 22.5" />
      <path d="M22.5 5.5 L5.5 22.5" />
    </svg>
  )
}

function SwirlOrnament() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 36 24"
      className="h-6 w-9 text-secondary-foreground/50 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <motion.path
        d="M2 12 C8 4, 14 20, 22 12 C26 8, 30 16, 34 12"
        animate={{ y: [-2, 2, -2] }}
        transition={{ duration: 4, ease: "easeInOut", repeat: Infinity }}
      />
      <path d="M6 12 C10 8, 14 16, 18 12" opacity="0.5" />
      <path d="M22 12 C26 8, 30 16, 34 12" opacity="0.5" />
    </svg>
  )
}

function StarBurst() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="h-5 w-5 text-primary shrink-0"
      fill="currentColor"
    >
      <motion.path
        d="M12 2 L13.5 9 L22 9 L15 13.5 L17 22 L12 16.5 L7 22 L9 13.5 L2 9 L10.5 9 Z"
        animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2.5, ease: "easeInOut", repeat: Infinity }}
        style={{ transformOrigin: "12px 12px" }}
      />
    </svg>
  )
}

const ornaments = [RibbonDivider, FlowerOrnament, AsteriskBurst, SwirlOrnament, StarBurst]

export function Marquee({ items, className = "", speed = 30 }: MarqueeProps) {
  const doubled = [...items, ...items]
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent z-10" />
      <motion.div
        className="flex gap-10 whitespace-nowrap will-change-transform items-center py-2"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: speed, ease: "linear", repeat: Infinity }}
      >
        {doubled.map((it, i) => {
          const Ornament = ornaments[i % ornaments.length]
          return (
            <span
              key={i}
              className="flex items-center gap-10 shrink-0"
            >
              <span className="text-xl sm:text-2xl font-semibold text-muted-foreground/80">
                {it}
              </span>
              <Ornament />
            </span>
          )
        })}
      </motion.div>
    </div>
  )
}