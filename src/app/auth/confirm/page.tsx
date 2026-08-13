"use client"

import { createClient } from "@/lib/supabase/client"
import { provisionUser } from "@/lib/supabase/actions"
import { useEffect, useState } from "react"
import Link from "next/link"

export default function ConfirmPage() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [errorMsg, setErrorMsg] = useState("")

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.substring(1))
    const accessToken = params.get("access_token")
    const refreshToken = params.get("refresh_token")

    if (!accessToken || !refreshToken) {
      setStatus("error")
      setErrorMsg("Invalid or missing confirmation link.")
      return
    }

    ;(async () => {
      try {
        const supabase = createClient()
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        })
        if (error) {
          setStatus("error")
          setErrorMsg(error.message)
          return
        }
        await provisionUser()
        setStatus("success")
        setTimeout(() => { window.location.href = "/" }, 2000)
      } catch (e: any) {
        setStatus("error")
        setErrorMsg(e.message || "Failed to verify email.")
      }
    })()
  }, [])

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-8">
      <div className="text-center space-y-4 max-w-md">
        {status === "loading" && (
          <>
            <div className="text-5xl">⏳</div>
            <h2 className="text-2xl font-bold">Verifying your email...</h2>
            <p className="text-muted-foreground">Hang tight, setting up your account.</p>
          </>
        )}
        {status === "success" && (
          <>
            <div className="text-5xl">✅</div>
            <h2 className="text-2xl font-bold">Email Verified!</h2>
            <p className="text-muted-foreground">Your account is now active. Redirecting to the home page...</p>
            <p className="text-sm text-muted-foreground">
              Already there? <Link href="/" className="text-primary hover:underline">Go to Home</Link>
            </p>
          </>
        )}
        {status === "error" && (
          <>
            <div className="text-5xl">❌</div>
            <h2 className="text-2xl font-bold">Verification Failed</h2>
            <p className="text-muted-foreground">{errorMsg}</p>
            <div className="pt-4 space-y-2">
              <Link href="/register" className="text-sm text-primary hover:underline">Try signing up again</Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
