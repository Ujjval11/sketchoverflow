import type { Metadata } from "next"
import { SITE_NAME, SITE_URL } from "@/lib/utils/constants"

export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} — Pencil Sketch & Drawing Practice Online`,
}

export const SITE_OG_ALT = OG_IMAGE.alt

type PageMetadataOptions = {
  /** Page title without the site suffix — rendered as "<title> · SketchOverFlow". */
  title: string
  description: string
  path: string
  type?: "website" | "article"
  noindex?: boolean
}

export function buildPageMetadata({
  title,
  description,
  path,
  type = "website",
  noindex = false,
}: PageMetadataOptions): Metadata {
  const fullTitle = `${title} · ${SITE_NAME}`
  const url = `${SITE_URL}${path === "/" ? "" : path}`

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url,
      locale: "en_US",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}
