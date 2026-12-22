import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-6">
      <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary">404</p>
      <h1 className="text-3xl sm:text-4xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">
        This page doesn&apos;t exist or has moved. Pick a subject and start sketching instead.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/practice">
          <Button>Start Practicing</Button>
        </Link>
        <Link href="/guides">
          <Button variant="outline">Browse Guides</Button>
        </Link>
        <Link href="/">
          <Button variant="ghost">Home</Button>
        </Link>
      </div>
    </div>
  )
}
