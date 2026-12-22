import type { Metadata } from "next"
import { Fraunces } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/components/auth/auth-provider"
import { Navbar } from "@/components/layout/navbar"
import { SITE_NAME, SITE_URL } from "@/lib/utils/constants"
import { Analytics } from "@/components/analytics/analytics"
import { AuthConversionTracker } from "@/components/analytics/auth-conversion-tracker"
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
    "Online pencil sketch and drawing practice for artists — timed human anatomy, gesture, object sketching, and figure drawing references you can practice every day.",
  applicationName: SITE_NAME,
  keywords: [
    "pencil sketch",
    "pencil sketch practice",
    "pencil sketch practice online",
    "practice pencil online",
    "sketching practice",
    "drawing practice",
    "drawing practice online",
    "sketch practice",
    "practice sketching online",
    "human anatomy",
    "anatomy drawing",
    "human anatomy drawing practice",
    "anatomy for artists",
    "figure drawing",
    "figure references",
    "gesture drawing",
    "gesture drawing practice",
    "object sketching",
    "object drawing",
    "still life drawing",
    "perspective drawing",
    "perspective drawing practice",
    "drawing references",
    "timed drawing practice",
    "drawing challenges",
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
      "Online pencil sketch and drawing practice for artists — timed human anatomy, gesture, object sketching, and figure drawing references you can practice every day.",
    url: SITE_URL,
    locale: "en_US",
    images: [{ url: "/opengraph-image" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Pencil Sketch & Drawing Practice Online`,
    description:
      "Online pencil sketch and drawing practice for artists — timed human anatomy, gesture, object sketching, and figure drawing references you can practice every day.",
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
            <AuthConversionTracker />
          </AuthProvider>
        </ThemeProvider>
        <Analytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  name: SITE_NAME,
                  url: SITE_URL,
                  description:
                    "Online pencil sketch and drawing practice for artists — timed human anatomy, gesture, object sketching, and figure drawing references you can practice every day.",
                  publisher: { "@id": `${SITE_URL}/#organization` },
                },
                {
                  "@type": "Organization",
                  "@id": `${SITE_URL}/#organization`,
                  name: SITE_NAME,
                  url: SITE_URL,
                  logo: {
                    "@type": "ImageObject",
                    url: `${SITE_URL}/icon.svg`,
                  },
                },
              ],
            }),
          }}
        />
      </body>
    </html>
  )
}
