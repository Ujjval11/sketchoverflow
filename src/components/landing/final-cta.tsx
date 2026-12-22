"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { startGoogleSignIn } from "@/lib/auth-client"

export function FinalCta() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleGoogle() {
    setError("")
    setLoading(true)
    try {
      await startGoogleSignIn({
        redirect: "/practice",
        defaultRedirect: "/practice",
      })
    } catch (e: any) {
      setError(e?.message || "Could not start Google sign-in. Please try again.")
      setLoading(false)
    }
  }

  return (
    <section className="border-t border-border py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center space-y-5">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">
          Start Today
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold">
          Your daily sketch habit starts with one timed session.
        </h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Free forever. Save your sessions, build streaks, and earn XP as you
          practice human anatomy, gesture, objects, and more.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button size="lg" disabled={loading} onClick={handleGoogle}>
            {loading ? "Connecting to Google..." : "Start free with Google"}
          </Button>
          <Link href="/register?redirect=/practice">
            <Button size="lg" variant="outline">
              Sign up with email
            </Button>
          </Link>
          <Link href="/practice">
            <Button size="lg" variant="ghost">
              Try a session first
            </Button>
          </Link>
        </div>
        {error && <p className="text-sm text-error">{error}</p>}
      </div>
    </section>
  )
}
