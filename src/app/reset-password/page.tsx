"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { resetPasswordWithToken } from "@/lib/auth-actions"

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token") || ""
  const linkError = searchParams.get("error") || ""
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const invalidLink =
    !token || Boolean(linkError) || /invalid/i.test(linkError)

  async function handleSubmit(form: FormData) {
    setError("")
    setLoading(true)
    form.set("token", token)
    const res = await resetPasswordWithToken(form)
    setLoading(false)
    if (res?.error) {
      setError(res.error)
    } else if (res?.success) {
      setSuccess(true)
    }
  }

  if (success) {
    return (
      <Card className="w-full max-w-md text-center">
        <CardContent className="py-8 space-y-4">
          <div className="text-4xl">✅</div>
          <h2 className="text-xl font-bold">Password updated</h2>
          <p className="text-sm text-muted-foreground">
            You can now sign in with your new password.
          </p>
          <Link href="/login?reset=1"><Button>Sign In</Button></Link>
        </CardContent>
      </Card>
    )
  }

  if (invalidLink) {
    return (
      <Card className="w-full max-w-md text-center">
        <CardContent className="py-8 space-y-4">
          <div className="text-4xl">🔗</div>
          <h2 className="text-xl font-bold">Reset link invalid or expired</h2>
          <p className="text-sm text-muted-foreground">
            Reset links expire after 1 hour. Request a new one to set your password.
          </p>
          <Link href="/forgot-password"><Button>Request New Link</Button></Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle>Choose a New Password</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">Make it at least 6 characters</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && <p className="text-sm text-error bg-error/5 rounded-none p-3">{error}</p>}
        <form action={handleSubmit} className="space-y-4">
          <input type="hidden" name="token" value={token} />
          <div className="space-y-2">
            <Label htmlFor="password">New Password</Label>
            <Input id="password" name="password" type="password" autoComplete="new-password" placeholder="••••••••" required minLength={6} disabled={loading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" placeholder="••••••••" required minLength={6} disabled={loading} />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Updating Password..." : "Update Password"}
          </Button>
        </form>
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/login" className="text-primary hover:underline">Back to Sign In</Link>
        </p>
      </CardContent>
    </Card>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-8">
      <Suspense fallback={<div className="text-muted-foreground">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  )
}
