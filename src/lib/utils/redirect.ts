/**
 * Only allow same-site relative paths as redirect targets.
 * Prevents open redirects via ?redirect=//evil.com or absolute URLs.
 */
export function sanitizeRedirect(
  value: string | null | undefined,
  fallback = "/"
): string {
  if (!value || typeof value !== "string") return fallback
  const trimmed = value.trim()
  if (!trimmed.startsWith("/")) return fallback
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return fallback
  return trimmed
}

/** Build /login or /register links that preserve a safe redirect target. */
export function withRedirect(
  path: "/login" | "/register",
  redirect: string | null | undefined
): string {
  const safe = sanitizeRedirect(redirect, "")
  if (!safe) return path
  return `${path}?redirect=${encodeURIComponent(safe)}`
}
