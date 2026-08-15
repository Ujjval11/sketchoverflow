"use client"

import { useEffect } from "react"
import { Hero } from "@/components/landing/hero"
import { ArticlesSection } from "@/components/landing/articles-section"
import { Marquee } from "@/components/landing/marquee"
import { Counter } from "@/components/landing/counter"
import { LandingEffects } from "@/components/landing/landing-effects"
import { LiveCounter } from "@/components/landing/live-counter"
import { ProximityGrid } from "@/components/landing/proximity-grid"
import { motion } from "framer-motion"

const testimonials = [
  { name: "Arya Sharma", role: "Art Student, NID", quote: "SketchOverFlow transformed my daily practice. The timed references pushed me to draw faster and more confidently." },
  { name: "Rahul Verma", role: "Freelance Illustrator", quote: "The variety of categories and timed sessions helped me improve my gesture drawing significantly in just weeks." },
  { name: "Priya Patel", role: "Design Intern", quote: "I love the challenges and community aspect. Getting feedback from other artists keeps me motivated." },
]

const faqs = [
  { q: "Is SketchOverFlow free?", a: "Yes! SketchOverFlow is completely free to use with unlimited practice sessions." },
  { q: "How does the timed practice work?", a: "Choose a category and time duration. Images are shown one at a time with an auto-advancing timer. You can sketch along or just observe." },
  { q: "Can I upload my own reference images?", a: "Reference images are curated and provided by our team to ensure quality across all categories." },
  { q: "How is XP calculated?", a: "You earn XP for completing sessions, maintaining streaks, and rating your practice. Leveling up unlocks new features." },
]

const categoryNames = [
    "Object Drawing", "Human Figure", "Cartoon Character", "Perspective",
    "Hands", "Feet", "Animals", "Birds",
    "Architecture", "Still Life", "Vehicles", "Nature",
    "Character Poses", "Gesture Drawing", "Fashion Illustration",
  ]

  const categoryGridItems = [
    { name: "Object Drawing", slug: "object-drawing", icon: "📦", href: "/practice?category=object-drawing" },
    { name: "Human Figure", slug: "human-figure", icon: "🧍", href: "/practice?category=human-figure" },
    { name: "Cartoon", slug: "cartoon-character", icon: "🦸", href: "/practice?category=cartoon-character" },
    { name: "Perspective", slug: "perspective", icon: "📐", href: "/practice?category=perspective" },
    { name: "Hands", slug: "hands", icon: "🤚", href: "/practice?category=hands" },
    { name: "Animals", slug: "animals", icon: "🐾", href: "/practice?category=animals" },
    { name: "Vehicles", slug: "vehicles", icon: "🚗", href: "/practice?category=vehicles" },
    { name: "Nature", slug: "nature", icon: "🌿", href: "/practice?category=nature" },
    { name: "Birds", slug: "birds", icon: "🐦", href: "/practice?category=birds" },
    { name: "Gesture", slug: "gesture-drawing", icon: "✍️", href: "/practice?category=gesture-drawing" },
  ]

export default function HomePage() {
  useEffect(() => {
    const hash = window.location.hash
    if (hash.includes("access_token=") && hash.includes("type=")) {
      const type = new URLSearchParams(hash.substring(1)).get("type")
      if (type === "signup" || type === "recovery" || type === "email_change") {
        window.location.href = "/auth/confirm" + hash
      }
    }
  }, [])

  return (
    <div>
      <LandingEffects />
      <Hero />

      <div className="border-y border-border bg-background py-6 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-center">
          <LiveCounter base={247} range={18} interval={2200} />
        </div>
      </div>

      <section className="border-y border-border bg-background py-8 overflow-hidden">
        <Marquee items={categoryNames} />
      </section>

      <section className="border-t border-border py-20 bg-gradient-to-b from-background to-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold">
              Thousands of artists are leveling up every day.
            </h2>
            <p className="text-muted-foreground mt-2">Numbers that keep growing</p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { value: 12500, suffix: "+", label: "Reference Images" },
              { value: 18, label: "Categories" },
              { value: 4200, suffix: "+", label: "Practice Sessions" },
              { value: 850, suffix: "+", label: "Active Artists" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-xl border border-border bg-card p-6 text-center hover:border-primary/40 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <div className="text-3xl sm:text-4xl font-bold text-primary">
                  <Counter end={stat.value} suffix={stat.suffix} />
                </div>
                <p className="text-sm text-muted-foreground mt-2">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border py-20 bg-gradient-to-b from-muted/30 to-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold">
              Pick a category. <span className="text-primary">Move your cursor.</span>
            </h2>
            <p className="text-muted-foreground mt-2">
              Cards scale toward you — GSAP.com style proximity interaction.
            </p>
          </motion.div>
          <ProximityGrid items={categoryGridItems} />
        </div>
      </section>

      <ArticlesSection />

      <section className="border-t border-border py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold">What Artists Say</h2>
            <p className="text-muted-foreground mt-2">Join thousands of artists improving every day</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-xl border border-border bg-card p-6 hover:border-primary/40 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <p className="text-muted-foreground italic">"{t.quote}"</p>
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="font-medium">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border py-20 bg-muted/20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
          </motion.div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <details className="rounded-xl border border-border bg-card p-4 group hover:border-primary/40 hover:shadow-md transition-all duration-300">
                  <summary className="font-medium cursor-pointer list-none flex items-center justify-between">
                    {faq.q}
                    <svg className="h-4 w-4 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <p className="mt-3 text-muted-foreground text-sm">{faq.a}</p>
                </details>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}