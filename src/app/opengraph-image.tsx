import { ImageResponse } from "next/og"
import { SITE_NAME } from "@/lib/utils/constants"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const alt = `${SITE_NAME} — Pencil Sketch & Drawing Practice Online`

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0c0d0b",
          color: "#faf9f7",
          padding: "64px",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              marginRight: "16px",
              backgroundColor: "#7d8f5a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0c0d0b",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            S
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "28px",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              opacity: 0.85,
            }}
          >
            {SITE_NAME}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: "64px",
              lineHeight: 1.1,
              fontWeight: 700,
              marginBottom: "20px",
            }}
          >
            Pencil Sketch &amp; Drawing Practice Online
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "28px",
              color: "#c5c9a8",
              lineHeight: 1.4,
            }}
          >
            Human anatomy, object sketching, figure references, and timed practice for artists.
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "row" }}>
          {["Pencil sketch", "Anatomy", "Object drawing", "Gesture"].map((tag) => (
            <div
              key={tag}
              style={{
                display: "flex",
                border: "1px solid #3d4a22",
                padding: "8px 16px",
                marginRight: "12px",
                fontSize: "20px",
                color: "#c5c9a8",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  )
}
