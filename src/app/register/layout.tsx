import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Join SketchOverFlow free — track streaks, earn XP, and improve your drawing with daily practice.",
  alternates: { canonical: "/register" },
  robots: { index: false, follow: true },
}

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children
}
