"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { signInWithEmail } from "@/lib/auth-actions"
import { startGoogleSignIn } from "@/lib/auth-client"
import { sanitizeRedirect, withRedirect } from "@/lib/utils/redirect"
import { trackEvent } from "@/lib/analytics"

const OAUTH_ERRORS: Record<string, string> = {
  account_not_linked:
    "This Google email is already registered. Sign in with Google again, or use your email and password.",
  state_mismatch:
    "Sign-in session expired or was interrupted. Please try again.",
  invalid_code:
    "Google sign-in failed (invalid code). Please try again.",
  no_code: "Google sign-in was cancelled or incomplete. Please try again.",
  email_not_found:
    "Your Google account did not return an email address. Check your Google account settings.",
  email_not_verified: "Please verify your Google email, then try again.",
  unable_to_get_user_info: "Could not read your Google profile. Please try again.",
  unable_to_create_user: "Could not create your account. Please try again.",
  unable_to_link_account: "Could not link your Google account. Try email login or contact support.",
  email_does_not_match: "Google email does not match your existing account.",
  signup_disabled: "Sign-ups are currently disabled.",
  internal_server_error: "Something went wrong signing you in. Please try again.",
  provider_not_found: "Google sign-in is not available right now.",
  oauth_provider_not_found: "Google sign-in is not available right now.",
}

function friendlyOAuthError(code: string): string {
  return (
    OAUTH_ERRORS[code] ||
    `Sign-in failed (${code}). Please try again or use email login.`
  )
}

function LoginForm() {
  const searchParams = useSearchParams()
  const redirectParam = searchParams.get("redirect") || ""
  const redirect = sanitizeRedirect(redirectParam, "")
  const oauthError = searchParams.get("error") || ""
  const resetSuccess = searchParams.get("reset") === "1"
  const [error, setError] = useState(() =>
    oauthError ? friendlyOAuthError(oauthError) : ""
  )
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (oauthError) setError(friendlyOAuthError(oauthError))
  }, [oauthError])

  async function handleEmail(form: FormData) {
    setError("")
    setLoading(true)
    if (redirect) form.set("redirect", redirect)
    const res = await signInWithEmail(form)
    setLoading(false)
    if (res?.error) {
      setError(res.error)
    } else if (res?.success) {
      trackEvent("login", { method: "email" })
      window.location.href = res.redirectTo || "/"
    }
  }

  async function handleGoogle() {
    setLoading(true)
    setError("")
    try {
      await startGoogleSignIn({
        redirect: redirectParam,
        defaultRedirect: "/",
      })
    } catch (e: any) {
      setError(e?.message || "Failed to connect to Google")
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle>Sign In</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">Welcome back to SketchOverFlow</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {resetSuccess && !error && (
          <p className="text-sm text-success bg-success/5 p-3">
            Your password has been updated. Sign in with your new password.
          </p>
        )}
        {error && <p className="text-sm text-error bg-error/5 rounded-none p-3">{error}</p>}
        <form action={handleEmail} className="space-y-4">
          <input type="hidden" name="redirect" value={redirect} />
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="you@example.com" required disabled={loading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" placeholder="••••••••" required disabled={loading} />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">Or continue with</span></div>
        </div>

        <Button type="button" variant="outline" className="w-full" disabled={loading} onClick={handleGoogle}>
          {loading ? "Connecting to Google..." : "Continue with Google"}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href={withRedirect("/register", redirect)} className="text-primary hover:underline">
            Create a free account
          </Link>
        </p>
        <p className="text-center text-xs text-muted-foreground">
          <Link href="/forgot-password" className="hover:underline">Forgot password?</Link>
        </p>
      </CardContent>
    </Card>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <Suspense fallback={<div className="text-muted-foreground">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
