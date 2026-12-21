// Better Auth handles the OAuth callback automatically
// This route is now handled by /api/auth/[[...all]]/route.ts
// Keep this as a fallback redirect

import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const next = searchParams.get("next") || "/"
  return NextResponse.redirect(new URL(next, request.url))
}
