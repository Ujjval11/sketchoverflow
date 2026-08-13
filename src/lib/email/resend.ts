const RESEND_API_URL = "https://api.resend.com/emails"
const FROM_EMAIL = "SketchOverFlow <noreply@sketchoverflow.com>"

export async function sendEmail(to: string, subject: string, html: string): Promise<{ success: boolean; error?: string }> {
  const key = process.env.RESEND_API_KEY
  if (!key) return { success: false, error: "RESEND_API_KEY not configured" }
  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
    })
    const data = await res.json()
    if (!res.ok) return { success: false, error: data?.message || "Failed to send email" }
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message || "Failed to send email" }
  }
}
