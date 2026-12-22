"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { signUp } from "@/lib/auth-actions"
import { startGoogleSignIn } from "@/lib/auth-client"
import { sanitizeRedirect, withRedirect } from "@/lib/utils/redirect"
import { trackEvent } from "@/lib/analytics"

function RegisterForm() {
  const searchParams = useSearchParams()
  const redirectParam = searchParams.get("redirect") || ""
  const defaultAfter = sanitizeRedirect(redirectParam, "/practice")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  async function handleSubmit(form: FormData) {
    setError("")
    setLoading(true)
    form.set("redirect", defaultAfter)
    const res = await signUp(form)
    if (res?.error) {
      setError(res.error)
      setLoading(false)
    } else if (res?.success) {
      trackEvent("sign_up", { method: "email" })
      window.location.href = res.redirectTo || defaultAfter
    }
  }

  async function handleGoogle() {
    setError("")
    setGoogleLoading(true)
    try {
      await startGoogleSignIn({
        redirect: redirectParam,
        defaultRedirect: "/practice",
      })
    } catch (e: any) {
      setError(e?.message || "Could not start Google sign-up. Please try again.")
      setGoogleLoading(false)
    }
  }

  const busy = loading || googleLoading

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Create Free Account</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Save sessions, track streaks, and earn XP as you practice
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <p className="text-sm text-error bg-error/5 rounded-none p-3">{error}</p>}

          <Button
            type="button"
            className="w-full h-11"
            disabled={busy}
            onClick={handleGoogle}
          >
            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
          </Button>
          <p className="text-center text-xs text-muted-foreground -mt-2">
            Fastest sign-up — no password needed
          </p>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or sign up with email</span>
            </div>
          </div>

          <form action={handleSubmit} className="space-y-4">
            <input type="hidden" name="redirect" value={defaultAfter} />
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" placeholder="Your name" autoComplete="name" required disabled={busy} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required disabled={busy} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" placeholder="At least 6 characters" autoComplete="new-password" required minLength={6} disabled={busy} />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              {loading ? "Creating Account..." : "Create Free Account"}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            Free forever · No credit card · Your progress is saved automatically
          </p>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href={withRedirect("/login", redirectParam)} className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-4rem)] flex items-center justify-center text-muted-foreground">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  )
}
