"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { startGoogleSignIn } from "@/lib/auth-client"

function shuffle<T>(arr: T[]): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*"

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
          className="inline-block cursor-default transition-transform duration-200 hover:text-primary"
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  )
}

export function Hero() {
  const { user, loading: authLoading } = useAuth()
  const [images, setImages] = useState<string[]>([])
  const [showIdx, setShowIdx] = useState(0)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [authError, setAuthError] = useState("")

  async function handleGoogle() {
    setAuthError("")
    setGoogleLoading(true)
    try {
      await startGoogleSignIn({
        redirect: "/practice",
        defaultRedirect: "/practice",
      })
    } catch (e: any) {
      setAuthError(e?.message || "Could not start Google sign-in. Please try again.")
      setGoogleLoading(false)
    }
  }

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

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">
                Daily sketching & drawing practice
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight">
                <ScrambleHeading text="Draw Every Day." className="block" />
                <span className="text-primary block italic">
                  <ScrambleHeading text="Master Every Line." />
                </span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg border-l-2 border-primary/40 pl-4">
                Improve your observation, anatomy, gesture, perspective, and creativity using thousands of timed references for sketching and drawing.
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="text-base">
                  <Link href="/practice" className="flex items-center">
                    Start Practicing
                    <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>
                </Button>
                {!authLoading && !user && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="text-base"
                    disabled={googleLoading}
                    onClick={handleGoogle}
                  >
                    {googleLoading ? "Connecting to Google..." : "Start free with Google"}
                  </Button>
                )}
                {!authLoading && user && (
                  <Button variant="outline" size="lg" className="text-base">
                    <Link href="/challenges" className="flex items-center">
                      Take Challenge
                    </Link>
                  </Button>
                )}
              </div>
              <p className="text-sm text-muted-foreground max-w-lg">
                {!authLoading && !user ? (
                  <>
                    Free forever · One tap to save sessions, streaks, and XP.{" "}
                    <Link href="/register?redirect=/practice" className="text-primary hover:underline">
                      Sign up with email
                    </Link>{" "}
                    or{" "}
                    <Link href="/challenges" className="hover:underline">
                      take a challenge
                    </Link>
                    .
                  </>
                ) : !authLoading && user ? (
                  <>
                    Welcome back{user.name ? `, ${user.name.split(" ")[0]}` : ""}! Your progress is saved —{" "}
                    <Link href="/profile" className="text-primary hover:underline">
                      view your profile
                    </Link>
                    .
                  </>
                ) : null}
              </p>
              {authError && <p className="text-xs text-error">{authError}</p>}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative border border-border bg-muted/40"
          >
            <div className="aspect-[4/3] overflow-hidden bg-muted relative">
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
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}