import type { Metadata } from "next"
import { buildPageMetadata } from "@/lib/seo/metadata"

export const metadata: Metadata = buildPageMetadata({
  title: "Drawing Challenges & Daily Sketch Practice",
  description:
    "Join daily and weekly drawing challenges on SketchOverFlow. Practice sketching, earn XP, climb the leaderboard, and build a daily art habit.",
  path: "/challenges",
})

export default function ChallengesLayout({ children }: { children: React.ReactNode }) {
  return children
}
