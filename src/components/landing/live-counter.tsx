"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

interface LiveCounterProps {
  base?: number
  range?: number
  interval?: number
  label?: string
  prefix?: string
  suffix?: string
}

export function LiveCounter({
  base = 247,
  range = 18,
  interval = 2400,
  label = "Artists practicing right now",
  prefix = "",
  suffix = "",
}: LiveCounterProps) {
  const [target, setTarget] = useState(base)
  const mv = useMotionValue(base)
  const spring = useSpring(mv, { stiffness: 60, damping: 22, mass: 0.6 })
  const [display, setDisplay] = useState(base)
  const dirRef = useRef(1)

  useEffect(() => {
    const id = setInterval(() => {
      const delta = Math.floor(Math.random() * range) + 4
      const next = base + Math.floor(Math.sin(Date.now() / 8000) * (range * 1.5)) + (Math.random() < 0.5 ? -delta : delta)
      const clamped = Math.max(base - range, Math.min(base + range, next))
      setTarget(clamped)
      mv.set(clamped)
    }, interval)
    return () => clearInterval(id)
  }, [base, range, interval, mv])

  useEffect(() => {
    const unsub = spring.on("change", (v) => setDisplay(Math.round(v)))
    return () => unsub()
  }, [spring])

  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-border bg-card/80 backdrop-blur px-5 py-2.5 shadow-sm">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-75 animate-ping" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
      </span>
      <motion.span
        key={display}
        initial={{ y: -6, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="text-lg font-bold tabular-nums text-foreground"
      >
        {prefix}
        {display.toLocaleString()}
        {suffix}
      </motion.span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  )
}