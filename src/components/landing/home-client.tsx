"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Hero } from "@/components/landing/hero"
import { FinalCta } from "@/components/landing/final-cta"
import { ArticlesSection } from "@/components/landing/articles-section"
import { Marquee } from "@/components/landing/marquee"
import { Counter } from "@/components/landing/counter"
import { LandingEffects } from "@/components/landing/landing-effects"
import { LiveCounter } from "@/components/landing/live-counter"
import { CategoryTiles } from "@/components/landing/category-tiles"
import { motion } from "framer-motion"
import Link from "next/link"
import { HOME_FAQS } from "@/lib/utils/home-faqs"

const testimonials = [
  { name: "Arya Sharma", role: "Art Student, NID", quote: "SketchOverFlow transformed my daily practice. The timed references pushed me to draw faster and more confidently." },
  { name: "Rahul Verma", role: "Freelance Illustrator", quote: "The variety of categories and timed sessions helped me improve my gesture drawing significantly in just weeks." },
  { name: "Priya Patel", role: "Design Intern", quote: "I love the challenges and community aspect. Getting feedback from other artists keeps me motivated." },
]

const categoryNames = [
  "Object Drawing", "Human Figure", "Cartoon Character", "Perspective",
  "Hands", "Feet", "Animals", "Birds",
  "Architecture", "Still Life", "Vehicles", "Nature",
  "Character Poses", "Gesture Drawing", "Fashion Illustration",
]

const OAUTH_HOME_ERRORS: Record<string, string> = {
  account_not_linked: "That Google account couldn't be linked. Try signing in with Google again from the login page.",
  state_mismatch: "Google sign-in session expired. Please try again.",
  invalid_code: "Google sign-in failed. Please try again.",
}

export function HomeClient() {
  const router = useRouter()
  const [oauthError, setOauthError] = useState("")
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const err = new URLSearchParams(window.location.search).get("error") || ""
    if (err) setOauthError(err)

    const hash = window.location.hash
    if (hash.includes("access_token=") && hash.includes("type=")) {
      const type = new URLSearchParams(hash.substring(1)).get("type")
      if (type === "signup" || type === "recovery" || type === "email_change") {
        window.location.href = "/auth/confirm" + hash
      }
    }
  }, [])

  const errorBanner =
    !dismissed && oauthError ? (
      <div className="border-b border-error/30 bg-error/10">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-start justify-between gap-4">
          <p className="text-sm text-error">
            {OAUTH_HOME_ERRORS[oauthError] ||
              `Sign-in failed (${oauthError}). Please try again.`}{" "}
            <Link href="/login" className="underline font-medium">
              Go to sign in
            </Link>
          </p>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="text-error/70 hover:text-error text-lg leading-none"
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      </div>
    ) : null

  return (
    <div>
      {errorBanner}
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

      <section id="categories" className="border-t border-border py-20 bg-muted/30 scroll-mt-20 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold">
              Pick a category.
            </h2>
            <p className="text-muted-foreground mt-2">
              Every sketching session starts with the right subject. Find yours.
            </p>
          </motion.div>
          <CategoryTiles
            apiUrl="/api/categories"
            onSelect={(cat) => router.push(`/practice?category=${cat.slug}`)}
          />
        </div>
      </section>

      <section className="border-t border-border py-20 bg-muted/30">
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
                className="rounded-none border border-border bg-card p-6 text-center hover:border-foreground/30 transition-all duration-300"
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
                className="rounded-none border border-border bg-card p-6 hover:border-foreground/30 transition-all duration-300"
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
            {HOME_FAQS.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <details className="rounded-none border border-border bg-card p-4 group hover:border-foreground/30 transition-all duration-300">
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

      <FinalCta />
    </div>
  )
}
