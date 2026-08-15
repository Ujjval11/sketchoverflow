"use client"

import { useEffect } from "react"
import Lenis from "lenis"

export function LandingEffects() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    let raf = 0
    function rafFn(time: number) {
      lenis.raf(time)
      raf = requestAnimationFrame(rafFn)
    }
    raf = requestAnimationFrame(rafFn)

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [])

  return null
}