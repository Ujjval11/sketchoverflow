import { SITE_NAME } from "@/lib/utils/constants"

export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label={`${SITE_NAME} logo`}
    >
      <defs>
        <linearGradient
          id="so-gradient"
          x1="8"
          y1="56"
          x2="56"
          y2="8"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#c5c9a8" />
          <stop offset="0.55" stopColor="#7d8f5a" />
          <stop offset="1" stopColor="#3d4a22" />
        </linearGradient>
      </defs>
      {/* hand-drawn circle — open, imperfect */}
      <path
        d="M46 18c-6-8-18-10-26-4S10 32 16 42s22 12 30 4 8-22 0-28"
        stroke="url(#so-gradient)"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M48 22c-4-6-14-9-21-5"
        stroke="url(#so-gradient)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
      />
      {/* pencil finishing the stroke */}
      <path d="M44 40l14-14 6 6-14 14-7 1z" fill="url(#so-gradient)" />
      <path d="M42 47l1-7 6 6z" fill="#0c0d0b" />
    </svg>
  )
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 font-semibold text-xl tracking-tight ${className}`}>
      <LogoMark className="h-7 w-7" />
      <span>
        <span className="text-foreground">Sketch</span>
        <span className="text-primary">OverFlow</span>
      </span>
    </span>
  )
}
