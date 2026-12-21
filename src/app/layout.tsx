import type { Metadata } from "next"
import { Fraunces } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/components/auth/auth-provider"
import { Navbar } from "@/components/layout/navbar"
import { SITE_NAME, SITE_URL } from "@/lib/utils/constants"
import "./globals.css"

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Pencil Sketch & Drawing Practice Online`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Sketching and drawing practice for artists — human anatomy, pencil sketch, object sketching, and figure references, every day.",
  applicationName: SITE_NAME,
  keywords: [
    "pencil sketch",
    "sketching practice",
    "drawing practice",
    "sketch practice",
    "practice sketching online",
    "human anatomy",
    "anatomy drawing",
    "anatomy for artists",
    "figure drawing",
    "figure references",
    "gesture drawing",
    "object sketching",
    "object drawing",
    "still life drawing",
    "perspective drawing",
    "drawing references",
    "timed drawing practice",
    "learn to sketch",
    "SketchOverFlow",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Pencil Sketch & Drawing Practice Online`,
    description:
      "Sketching and drawing practice for artists — human anatomy, pencil sketch, object sketching, and figure references, every day.",
    url: SITE_URL,
    locale: "en_US",
    images: [{ url: "/opengraph-image" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Pencil Sketch & Drawing Practice Online`,
    description:
      "Sketching and drawing practice for artists — human anatomy, pencil sketch, object sketching, and figure references, every day.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/icon.svg",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={fraunces.variable}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
            <main>{children}</main>
          </AuthProvider>
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE_NAME,
              url: SITE_URL,
              description:
                "Sketching and drawing practice for artists — human anatomy, pencil sketch, object sketching, and figure references, every day.",
            }),
          }}
        />
      </body>
    </html>
  )
}
