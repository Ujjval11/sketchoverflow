// Better Auth API Handler
// Catches all /api/auth/* requests
import { NextResponse } from "next/server"

function authErrorResponse(err: any) {
  const msg = String(err?.message || "Auth handler failed")
  if (/free tier daily row read|row read limit|code: 7500|exceeded D1/i.test(msg)) {
    return NextResponse.json(
      {
        error:
          "Sign-in is temporarily unavailable (database daily limit). Please try again after midnight UTC.",
        limited: true,
      },
      { status: 503 }
    )
  }
  return NextResponse.json({ error: msg }, { status: 500 })
}

export async function GET(request: Request) {
  try {
    const { getAuth } = await import("@/lib/auth")
    const auth = await getAuth()
    const res = await auth.handler(request)
    if (res instanceof Response && res.status >= 500) {
      const body = await res.clone().text().catch(() => "")
      if (/free tier daily row read|row read limit|code: 7500|exceeded D1/i.test(body)) {
        return authErrorResponse(new Error(body))
      }
      return res
    }
    return res
  } catch (err: any) {
    console.error("[Auth GET Error]", err?.message, err?.stack)
    return authErrorResponse(err)
  }
}

export async function POST(request: Request) {
  try {
    const { getAuth } = await import("@/lib/auth")
    const auth = await getAuth()
    const res = await auth.handler(request)
    if (res instanceof Response && res.status >= 500) {
      const body = await res.clone().text().catch(() => "")
      if (/free tier daily row read|row read limit|code: 7500|exceeded D1/i.test(body)) {
        return authErrorResponse(new Error(body))
      }
      return res
    }
    return res
  } catch (err: any) {
    console.error("[Auth POST Error]", err?.message, err?.stack)
    return authErrorResponse(err)
  }
}
