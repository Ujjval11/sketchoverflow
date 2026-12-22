"use client"

import { Suspense } from "react"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useSearchParams, useRouter } from "next/navigation"
import { CategoryTiles } from "@/components/landing/category-tiles"
import { useEffect, useRef, useState, useCallback } from "react"
import { TIMER_OPTIONS, DIFFICULTY_OPTIONS } from "@/lib/utils/constants"
import { trackEvent } from "@/lib/analytics"

type Step = "category" | "difficulty" | "time" | "active" | "complete"

function PracticeContent() {
  const { user, loading } = useAuth()
  const searchParams = useSearchParams()
  const router = useRouter()
  const userRef = useRef(user)
  userRef.current = user

  const [step, setStep] = useState<Step>("category")
  const [categories, setCategories] = useState<any[]>([])
  const [selectedCat, setSelectedCat] = useState<any>(null)
  const [selectedDifficulty, setSelectedDifficulty] = useState("BEGINNER")
  const [selectedTime, setSelectedTime] = useState(60)
  const [images, setImages] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState(60)
  const [isPaused, setIsPaused] = useState(false)
  const [sessionStats, setSessionStats] = useState({ completed: 0, skipped: 0 })
  const imagesRef = useRef<any[]>([])
  const currentIndexRef = useRef(0)
  const selectedTimeRef = useRef(60)
  const completedRef = useRef(false)
  const completeTrackedRef = useRef(false)
  const savingRef = useRef(false)
  const groupRef = useRef("")

  useEffect(() => {
    fetch("/api/categories")
      .then(r => r.json())
      .then(d => setCategories((d.categories || []).filter((c: any) => (c.imageCount ?? 0) > 0 || c.available)))
      .catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    const catSlug = searchParams.get("category")
    if (!catSlug || loading || categories.length === 0) return
    if (!userRef.current) {
      router.push(`/login?redirect=/practice?category=${catSlug}`)
      return
    }
    const match = categories.find((c: any) => c.slug === catSlug)
    if (match && (!selectedCat || selectedCat.slug !== match.slug)) {
      setSelectedCat(match)
      setStep("difficulty")
    }
  }, [searchParams, loading, router, categories, selectedCat])

  function selectCategory(cat: any) {
    if (!userRef.current) {
      router.push(`/login?redirect=/practice?category=${cat.slug}`)
      return
    }
    setSelectedCat(cat)
    setStep("difficulty")
  }

  function selectDifficulty(diff: string) {
    setSelectedDifficulty(diff)
    setStep("time")
  }

  async function saveImage(referenceId: string, duration: number, isSkipped: boolean) {
    if (savingRef.current) return
    savingRef.current = true
    try {
      await fetch("/api/sessions/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referenceId, duration, isSkipped, sessionGroup: groupRef.current }),
      })
    } catch {}
    savingRef.current = false
  }

  async function completeSession() {
    if (completedRef.current) return
    completedRef.current = true
    try {
      await fetch("/api/sessions/complete", { method: "POST" })
    } catch {}
  }

  function resetAll() {
    completeSession()
    setStep("category")
    setSelectedCat(null)
    setSelectedDifficulty("BEGINNER")
    completedRef.current = false
    if (searchParams.get("category")) {
      router.replace("/practice")
    }
  }

  async function startPractice(duration: number) {
    setSelectedTime(duration)
    selectedTimeRef.current = duration
    completedRef.current = false
    completeTrackedRef.current = false
    groupRef.current = crypto.randomUUID()
    const r = await fetch(`/api/references?category=${selectedCat.slug}&duration=${duration}&difficulty=${selectedDifficulty}&limit=50`)
    const d = await r.json()
    const shuffled = shuffle(d.images || [])
    if (shuffled.length === 0) {
      setStep("time")
      return
    }
    setImages(shuffled)
    imagesRef.current = shuffled
    setCurrentIndex(0)
    currentIndexRef.current = 0
    setTimeLeft(duration)
    setSessionStats({ completed: 0, skipped: 0 })
    setStep("active")
    trackEvent("start_practice", {
      category: selectedCat?.slug,
      duration,
      difficulty: selectedDifficulty,
    })
  }

  const advanceImage = useCallback(() => {
    const idx = currentIndexRef.current
    const img = imagesRef.current[idx]
    if (img) saveImage(img.id, selectedTimeRef.current, false)
    setCurrentIndex(prev => {
      const next = prev + 1
      if (next >= imagesRef.current.length) {
        setStep("complete")
        return prev
      }
      currentIndexRef.current = next
      return next
    })
    setSessionStats(s => ({ ...s, completed: s.completed + 1 }))
  }, [])

  useEffect(() => {
    if (step !== "active" || isPaused) return
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          advanceImage()
          return selectedTime
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [step, isPaused, selectedTime, advanceImage])

  useEffect(() => {
    if (step !== "complete" || completeTrackedRef.current) return
    completeTrackedRef.current = true
    trackEvent("complete_session", {
      category: selectedCat?.slug,
      duration: selectedTimeRef.current,
      completed: sessionStats.completed,
      skipped: sessionStats.skipped,
    })
  }, [step, selectedCat, sessionStats.completed, sessionStats.skipped])

  function skipImage() {
    const idx = currentIndexRef.current
    const img = imagesRef.current[idx]
    if (img) saveImage(img.id, selectedTimeRef.current, true)
    setCurrentIndex(prev => {
      const next = prev + 1
      if (next >= imagesRef.current.length) {
        setStep("complete")
        return prev
      }
      currentIndexRef.current = next
      return next
    })
    setTimeLeft(selectedTime)
    setSessionStats(s => ({ ...s, skipped: s.skipped + 1 }))
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>

  if (step === "category") {
    return (
      <div className="min-h-screen px-4 py-8 bg-background">
        <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">Choose a Category</h1>
        <p className="text-muted-foreground mb-8">Pick a subject and start your daily timed practice.</p>
          <CategoryTiles items={categories.map((c: any) => ({ ...c, available: true }))} onSelect={(cat) => selectCategory(cat)} />
        </div>
      </div>
    )
  }

  if (step === "difficulty") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 text-center">
        <button onClick={() => setStep("category")} className="text-sm text-muted-foreground hover:text-foreground mb-6 block">
          ← Back to categories
        </button>
        <h2 className="text-2xl font-bold mb-2">{selectedCat?.name}</h2>
        <p className="text-muted-foreground mb-8">Select difficulty level</p>
        <div className="grid grid-cols-3 gap-4">
          {DIFFICULTY_OPTIONS.map((d) => (
            <button key={d.value} onClick={() => selectDifficulty(d.value)}
              className={`rounded-none border p-8 text-center hover:border-foreground/30 transition-all duration-300 ${
                selectedDifficulty === d.value ? "border-primary bg-primary/5" : "border-border bg-card"
              }`}
            >
              <div className="text-2xl font-bold">{d.label}</div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (step === "time") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 text-center">
        <button onClick={() => setStep("difficulty")} className="text-sm text-muted-foreground hover:text-foreground mb-6 block">
          ← Back to difficulty
        </button>
        <h2 className="text-2xl font-bold mb-2">{selectedCat?.name} · {DIFFICULTY_OPTIONS.find(d => d.value === selectedDifficulty)?.label}</h2>
        <p className="text-muted-foreground mb-8">Select time per image</p>
        <div className="grid grid-cols-4 gap-3">
          {(() => {
            const preset = selectedCat?.timerPreset === "long"
              ? [300, 600, 1200, 1800]
              : [30, 60, 120, 300]
            return TIMER_OPTIONS.filter(t => preset.includes(t.value))
          })().map(t => (
            <button key={t.value} onClick={() => startPractice(t.value)}
              className="rounded-none border border-border bg-card p-6 hover:border-foreground/30 hover:bg-primary/5 transition-all duration-300"
            >
              <div className="text-lg font-bold">{t.label}</div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (step === "active" && images.length > 0) {
    const img = images[currentIndex]
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">{currentIndex + 1} / {images.length}</p>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={resetAll}>Exit</Button>
            <div className="text-2xl font-semibold tabular-nums text-primary">{timeLeft}s</div>
            <Button variant="outline" size="sm" onClick={() => setIsPaused(!isPaused)}>
              {isPaused ? "Resume" : "Pause"}
            </Button>
            <Button variant="ghost" size="sm" onClick={skipImage}>Skip</Button>
          </div>
        </div>
        <Card>
          <CardContent className="p-0">
            <div className="aspect-[4/3] bg-muted flex items-center justify-center">
              <img src={img.url} alt="" className="w-full h-full object-contain" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (step === "complete") {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-6">
        <div className="text-6xl text-primary" aria-hidden>
          <svg viewBox="0 0 64 64" className="w-16 h-16 mx-auto" fill="none">
            <path d="M46 18c-6-8-18-10-26-4S10 32 16 42s22 12 30 4 8-22 0-28" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <path d="M44 40l14-14 6 6-14 14-7 1z" fill="currentColor" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold">Session Complete!</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-none bg-card border border-border p-4">
            <div className="text-2xl font-bold">{sessionStats.completed}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </div>
          <div className="rounded-none bg-card border border-border p-4">
            <div className="text-2xl font-bold">{sessionStats.skipped}</div>
            <div className="text-sm text-muted-foreground">Skipped</div>
          </div>
        </div>
        <Button size="lg" className="w-full" onClick={resetAll}>Practice Again</Button>
        <Button variant="outline" className="w-full" onClick={() => { setStep("category"); setSelectedCat(null); completedRef.current = false }}>Pick New Category</Button>
      </div>
    )
  }

  return null
}

export default function PracticePage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>}>
    <PracticeContent />
  </Suspense>
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
