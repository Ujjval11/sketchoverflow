import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Community",
  description:
    "Share your sketches, get feedback, and connect with other artists practicing every day.",
  alternates: { canonical: "/community" },
  robots: { index: false, follow: true },
}

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return children
}
