import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { sanitizeRedirect } from "@/lib/utils/redirect"

const protectedRoutes = ["/dashboard", "/progress", "/settings", "/admin", "/profile"]
const authRoutes = ["/login", "/register"]

// Better Auth session cookie name
const SESSION_COOKIE = "__Secure-better-auth.session_token"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Canonical host: www → apex (avoids duplicate content for crawlers)
  const host = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    ""
  )
    .split(",")[0]
    .trim()

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
  const isHttp =
    forwardedProto === "http" || request.nextUrl.protocol === "http:"
  const hostname = request.nextUrl.hostname
  const isLocal =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname === "[::1]"

  if (!isLocal && (host.startsWith("www.") || isHttp)) {
    const url = request.nextUrl.clone()
    if (host.startsWith("www.")) url.host = host.replace(/^www\./, "")
    url.protocol = "https:"
    return NextResponse.redirect(url, 308)
  }

  // Check for Better Auth session cookie
  const sessionCookie = request.cookies.get(SESSION_COOKIE)
  const isAuthenticated = !!sessionCookie?.value

  const isProtected = protectedRoutes.some((r) => pathname.startsWith(r))
  const isAuth = authRoutes.some((r) => pathname.startsWith(r))

  const redirectParam = sanitizeRedirect(
    request.nextUrl.searchParams.get("redirect"),
    ""
  )

  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url)
    if (pathname !== "/login" && pathname !== "/register") {
      const redirectTarget = pathname === "/dashboard" ? "/profile" : pathname
      loginUrl.searchParams.set("redirect", redirectTarget)
    }
    return NextResponse.redirect(loginUrl)
  }

  if (isAuth && isAuthenticated) {
    return NextResponse.redirect(
      new URL(redirectParam || "/profile", request.url)
    )
  }

  const response = NextResponse.next()
  // HTML must revalidate so deploys (hero copy, fonts) show immediately
  if (!pathname.startsWith("/_next") && !pathname.startsWith("/api")) {
    response.headers.set("Cache-Control", "public, max-age=0, must-revalidate")
  }
  return response
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
