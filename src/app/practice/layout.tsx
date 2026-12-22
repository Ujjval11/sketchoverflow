import type { Metadata } from "next"
import { buildPageMetadata } from "@/lib/seo/metadata"

export const metadata: Metadata = buildPageMetadata({
  title: "Online Pencil Sketch & Drawing Practice",
  description:
    "Practice pencil sketching and timed drawing online with curated reference images. Choose a subject, set a timer, and build a daily drawing habit.",
  path: "/practice",
})

export default function PracticeLayout({ children }: { children: React.ReactNode }) {
  return children
}
