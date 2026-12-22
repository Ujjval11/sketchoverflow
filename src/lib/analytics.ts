type EventParams = Record<string, string | number | boolean | undefined>

/** Fire a GA4 event when analytics is configured; no-op otherwise. */
export function trackEvent(name: string, params: EventParams = {}): void {
  if (typeof window === "undefined") return
  const w = window as unknown as { gtag?: (...args: unknown[]) => void }
  if (typeof w.gtag !== "function") return
  w.gtag("event", name, params)
}
