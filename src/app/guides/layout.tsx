import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sketching Guides",
  description:
    "Guides for pencil sketch practice, human anatomy drawing, object sketching, gesture drawing, and timed drawing exercises.",
  alternates: { canonical: "/guides" },
}

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return children
}
