import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Challenges",
  description:
    "Daily and weekly sketching and drawing challenges with XP rewards. Test your skills and climb the leaderboard.",
  alternates: { canonical: "/challenges" },
}

export default function ChallengesLayout({ children }: { children: React.ReactNode }) {
  return children
}
