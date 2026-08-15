"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { useEffect, useRef, useState } from "react"

function shuffle<T>(arr: T[]): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*"

function MagneticButton({ children, className = "", ...props }: React.ComponentProps<typeof Button>) {
  const ref = useRef<HTMLButtonElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 18, mass: 0.5 })
  const sy = useSpring(y, { stiffness: 200, damping: 18, mass: 0.5 })

  function onMove(e: React.MouseEvent) {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    x.set((e.clientX - cx) * 0.25)
    y.set((e.clientY - cy) * 0.25)
  }
  function onLeave() {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.span style={{ x: sx, y: sy, display: "inline-block" }} className="inline-block">
      <Button ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className={className} {...props}>
        {children}
      </Button>
    </motion.span>
  )
}

function ScrambleHeading({ text, className = "" }: { text: string; className?: string }) {
  const chars = useRef<(HTMLSpanElement | null)[]>([])
  const orig = text.split("")

  function scramble(idx: number) {
    const el = chars.current[idx]
    if (!el) return
    let frame = 0
    const total = 10
    const target = orig[idx]
    const iv = setInterval(() => {
      el.textContent = frame < total ? CHARS[Math.floor(Math.random() * CHARS.length)] : target
      frame++
      if (frame > total + 2) clearInterval(iv)
    }, 28)
  }

  return (
    <span className={className}>
      {text.split("").map((ch, i) => (
        <span
          key={i}
          ref={(el) => { chars.current[i] = el }}
          onMouseEnter={() => scramble(i)}
          className="inline-block cursor-default transition-transform duration-200 hover:-translate-y-1 hover:text-primary"
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  )
}

export function Hero() {
  const [images, setImages] = useState<string[]>([])
  const [showIdx, setShowIdx] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const spotlightRef = useRef<HTMLDivElement>(null)
  const sx = useMotionValue(0)
  const sy = useMotionValue(0)
  const cSoft = useSpring(sx, { stiffness: 60, damping: 20 })
  const cSoftY = useSpring(sy, { stiffness: 60, damping: 20 })

  useEffect(() => {
    fetch("/api/showcase")
      .then((r) => r.json())
      .then((d) => {
        const urls = (d.images || []).map((img: any) => img.url)
        shuffle(urls)
        setImages(urls)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (images.length === 0) return
    const timer = setInterval(() => {
      setShowIdx((prev) => (prev + 1) % images.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [images])

  function onSectionMove(e: React.MouseEvent) {
    const r = sectionRef.current?.getBoundingClientRect()
    if (!r) return
    sx.set(e.clientX - r.left)
    sy.set(e.clientY - r.top)
  }

  return (
    <section
      ref={sectionRef}
      onMouseMove={onSectionMove}
      className="relative overflow-hidden"
    >
      <motion.div
        ref={spotlightRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: useTransform(
            [cSoft, cSoftY],
            ([x, y]) => `radial-gradient(420px circle at ${x}px ${y}px, hsl(var(--primary) / 0.18), transparent 65%)`
          ),
        }}
      />

      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-10 left-12 text-5xl opacity-60"
        animate={{ y: [0, -14, 0], rotate: [-6, 6, -6] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        ✏️
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-1/3 right-10 text-4xl opacity-50 hidden md:block"
        animate={{ y: [0, 12, 0], rotate: [4, -4, 4] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        🎨
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute bottom-16 left-1/4 text-3xl opacity-50 hidden md:block"
        animate={{ y: [0, -10, 0], rotate: [-3, 8, -3] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      >
        📐
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute bottom-32 right-1/3 text-3xl opacity-40 hidden lg:block"
        animate={{ y: [0, 14, 0], rotate: [6, -6, 6] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      >
        🖌️
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
                <ScrambleHeading text="Practice Every Day." className="block" />
                <span className="text-primary block">
                  <ScrambleHeading text="Draw Like a Professional." />
                </span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg">
                Improve your observation, anatomy, gesture, perspective, and creativity using thousands of timed references.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <MagneticButton size="lg" className="text-base">
                <Link href="/practice" className="flex items-center">
                  Start Practicing
                  <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </MagneticButton>
              <MagneticButton variant="outline" size="lg" className="text-base">
                <Link href="/challenges" className="flex items-center">
                  Take Challenge
                </Link>
              </MagneticButton>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
            style={{ transformPerspective: 1000 }}
          >
            <motion.div
              onMouseMove={(e) => {
                const el = e.currentTarget as HTMLDivElement
                const r = el.getBoundingClientRect()
                const cx = (e.clientX - (r.left + r.width / 2)) / r.width
                const cy = (e.clientY - (r.top + r.height / 2)) / r.height
                el.style.transform = `perspective(1000px) rotateY(${cx * 8}deg) rotateX(${-cy * 8}deg)`
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLDivElement).style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg)"
              }}
              className="aspect-[4/3] rounded-2xl overflow-hidden bg-muted relative transition-transform duration-200 ease-out"
            >
              {images.length > 0 ? (
                <div className="relative h-full w-full">
                  {images.slice(0, 10).map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt=""
                      className={`absolute inset-0 w-full h-full object-contain bg-muted/30 transition-opacity duration-700 ${i === showIdx ? "opacity-100" : "opacity-0"}`}
                    />
                  ))}
                </div>
              ) : null}
            </motion.div>
            <div className="absolute -bottom-4 -right-4 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -top-4 -left-4 -z-10 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}