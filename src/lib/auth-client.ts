"use client"

import { sanitizeRedirect } from "@/lib/utils/redirect"

function addAuthParam(path: string, value: string): string {
  const [beforeHash, hash] = path.split("#")
  const separator = beforeHash.includes("?") ? "&" : "?"
  return `${beforeHash}${separator}auth=${value}${hash ? `#${hash}` : ""}`
}

/**
 * Start Google OAuth and return the user to the intended page afterwards.
 * Adds auth=google / auth=google_new so the landing page can log the conversion.
 */
export async function startGoogleSignIn(opts: {
  redirect?: string | null
  defaultRedirect?: string
} = {}): Promise<void> {
  const defaultRedirect = opts.defaultRedirect || "/"
  const callbackURL = sanitizeRedirect(opts.redirect, defaultRedirect)
  const newUserRedirect = sanitizeRedirect(opts.redirect, "/practice")

  const res = await fetch("/api/auth/sign-in/social", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      provider: "google",
      callbackURL: addAuthParam(callbackURL, "google"),
      newUserCallbackURL: addAuthParam(newUserRedirect, "google_new"),
    }),
  })

  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.url) {
    throw new Error(
      data?.message || data?.error || "Could not start Google sign-in. Please try again."
    )
  }

  window.location.href = data.url
}
