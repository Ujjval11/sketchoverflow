"use client"

import { useEffect, useState } from "react"
import Lenis from "lenis"

export function LandingEffects() {
  const [isTouch, setIsTouch] = useState(true)
  const [isCoarse, setIsCoarse] = useState(true)

  useEffect(() => {
    setIsTouch(
      typeof window !== "undefined" && ("ontouchstart" in window || navigator.maxTouchPoints > 0)
    )
    setIsCoarse(
      typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches
    )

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

  if (isTouch || isCoarse) {
    return null
  }

  return <CustomCursor />
}

function CustomCursor() {
  useEffect(() => {
    const dot = document.createElement("div")
    dot.setAttribute("data-custom-cursor", "")
    dot.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 10px;
      height: 10px;
      background: hsl(var(--primary));
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      transform: translate3d(-100px, -100px, 0);
      transition: width 200ms ease, height 200ms ease, opacity 200ms ease;
      mix-blend-mode: difference;
      opacity: 0;
      will-change: transform;
    `
    document.body.appendChild(dot)

    let mx = window.innerWidth / 2
    let my = window.innerHeight / 2
    let cx = mx
    let cy = my
    let raf = 0
    let hovering = false

    function onMove(e: MouseEvent) {
      mx = e.clientX
      my = e.clientY
      if (!hovering) dot.style.opacity = "1"
    }
    function tick() {
      cx += (mx - cx) * 0.22
      cy += (my - cy) * 0.22
      dot.style.transform = `translate3d(${cx - 5}px, ${cy - 5}px, 0)`
      raf = requestAnimationFrame(tick)
    }
    function onOver(e: MouseEvent) {
      const target = e.target as HTMLElement
      if (target.closest("a, button, [role='button'], input, textarea, select, label")) {
        hovering = true
        dot.style.width = "36px"
        dot.style.height = "36px"
        dot.style.transform = `translate3d(${cx - 18}px, ${cy - 18}px, 0)`
      }
    }
    function onOut(e: MouseEvent) {
      const target = e.target as HTMLElement
      if (target.closest("a, button, [role='button'], input, textarea, select, label")) {
        hovering = false
        dot.style.width = "10px"
        dot.style.height = "10px"
      }
    }
    function onLeave() {
      dot.style.opacity = "0"
    }

    window.addEventListener("mousemove", onMove, { passive: true })
    window.addEventListener("mouseover", onOver, { passive: true })
    window.addEventListener("mouseout", onOut, { passive: true })
    window.addEventListener("mouseleave", onLeave, { passive: true })

    raf = requestAnimationFrame(tick)

    document.documentElement.classList.add("has-custom-cursor")

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseover", onOver)
      window.removeEventListener("mouseout", onOut)
      window.removeEventListener("mouseleave", onLeave)
      document.documentElement.classList.remove("has-custom-cursor")
      dot.remove()
    }
  }, [])

  return null
}