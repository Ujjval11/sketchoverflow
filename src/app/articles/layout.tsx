import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Articles",
  description:
    "Pencil sketch tutorials, human anatomy drawing guides, object sketching tips, and practice techniques for artists. Browse sketching guides.",
  alternates: { canonical: "/articles" },
}

export default function ArticlesLayout({ children }: { children: React.ReactNode }) {
  return children
}
