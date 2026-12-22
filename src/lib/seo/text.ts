const SMALL_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "but",
  "by",
  "for",
  "from",
  "in",
  "into",
  "of",
  "on",
  "or",
  "the",
  "to",
  "with",
])

/** Normalize legacy ALL-CAPS titles (and trim stray whitespace) for display + metadata. */
export function cleanTitle(raw: string): string {
  const trimmed = (raw || "").trim().replace(/\s+/g, " ")
  if (!trimmed) return ""
  if (trimmed !== trimmed.toUpperCase()) return trimmed
  return trimmed
    .toLowerCase()
    .split(" ")
    .map((word, i) => {
      if (i > 0 && SMALL_WORDS.has(word)) return word
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(" ")
}
