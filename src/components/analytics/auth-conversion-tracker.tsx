"use client"

import { useEffect } from "react"
import { trackEvent } from "@/lib/analytics"

/**
 * Google OAuth returns users to the callback URL with auth=google[_new].
 * Log the conversion once, then remove the marker from the URL.
 */
export function AuthConversionTracker() {
  useEffect(() => {
    const url = new URL(window.location.href)
    const auth = url.searchParams.get("auth")
    if (auth !== "google" && auth !== "google_new") return

    if (auth === "google_new") {
      trackEvent("sign_up", { method: "google" })
    } else {
      trackEvent("login", { method: "google" })
    }

    url.searchParams.delete("auth")
    window.history.replaceState({}, "", url.pathname + url.search + url.hash)
  }, [])

  return null
}
