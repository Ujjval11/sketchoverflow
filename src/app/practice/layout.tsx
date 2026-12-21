import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Pencil Sketch & Drawing Practice",
  description:
    "Pencil sketch and timed drawing practice with curated references. Choose a category, set a timer, and practice sketching online.",
  alternates: { canonical: "/practice" },
}

export default function PracticeLayout({ children }: { children: React.ReactNode }) {
  return children
}
