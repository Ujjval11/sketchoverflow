"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { updateProfile, uploadAvatar, updateTheme } from "@/lib/auth-actions"
import { useTheme } from "@/components/theme-provider"
import { useEffect, useState, useRef } from "react"

export default function ProfilePage() {
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  const [profile, setProfile] = useState<any>(null)
  const [stats, setStats] = useState<any>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const [tab, setTab] = useState<"overview" | "settings">("overview")
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then(r => r.json()).catch(() => ({})),
      fetch("/api/practice-stats").then(r => r.json()).catch(() => ({})),
    ]).then(([p, s]) => { setProfile(p); setStats(s); setAvatarUrl(p?.user?.avatarUrl) })
  }, [])

  if (!user) return null

  const userData = profile?.user || user
  const profileData = profile?.profile
  const s = stats || {}

  function fmtDate(iso?: string) {
    if (!iso) return "—"
    return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
  }

  function fmtDuration(seconds: number) {
    if (!seconds) return "0m"
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    if (h > 0) return `${h}h ${m}m`
    return `${m}m`
  }

  async function handleProfile(form: FormData) {
    setMessage("")
    const res = await updateProfile(form)
    if (res?.success) setMessage("Saved!")
    else if (res?.error) setMessage(res.error)
  }

  async function handleAvatar(file: File) {
    if (!file) return
    setMessage("")
    const form = new FormData()
    form.append("avatar", file)
    const res = await uploadAvatar(form)
    if (res?.avatarUrl) setAvatarUrl(res.avatarUrl)
    else setMessage(res?.error || "Upload failed")
  }

  const maxSessions = Math.max(...(s.sessionsPerDay || []).map((d: any) => d.count), 1)
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const today = new Date().getDay()
  const weekDays = days.map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (today - i + 7) % 7)
    return d.toISOString().slice(0, 10)
  })

  const diffColors: Record<string, string> = { Starter: "bg-primary", Intermediate: "bg-primary/70", Pro: "bg-error" }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="border border-border bg-card">
        <div className="flex flex-col gap-4 border-b border-border bg-primary px-5 py-4 text-primary-foreground sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-70">Artist File</p>
            <h1 className="mt-1 text-3xl font-bold leading-none">{userData.name || "Artist"}</h1>
            <p className="mt-1 truncate text-sm text-primary-foreground/80">{userData.email}</p>
          </div>
          <div className="flex gap-6 text-left">
            <div>
              <p className="text-xl font-bold leading-none">{s.level ?? 1}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] opacity-70">Level</p>
            </div>
            <div className="border-l border-primary-foreground/20 pl-6">
              <p className="text-xl font-bold leading-none">{s.streak ?? 0}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] opacity-70">Streak</p>
            </div>
            <div className="border-l border-primary-foreground/20 pl-6">
              <p className="text-xl font-bold leading-none">{s.coins ?? 0}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] opacity-70">Coins</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-0">
          {([["overview", "Stats"], ["settings", "Edit Profile"]] as const).map(([key, label], i) => (
            <button key={key} onClick={() => setTab(key)}
              className={`border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
                i > 0 ? "border-l border-border" : ""
              } ${
                tab === key
                  ? "border-b-primary bg-primary/5 text-primary"
                  : "border-b-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}>
              <span className="mr-2 text-[10px] uppercase tracking-[0.16em] opacity-60">
                {String(i + 1).padStart(2, "0")}
              </span>
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "overview" && (
        <div className="space-y-6">
          <Card className="relative overflow-hidden">
            <div className="absolute inset-0 bg-muted/40" />
            <CardContent className="relative p-6 flex flex-col sm:flex-row items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-none ring-4 ring-background overflow-hidden">
                  <Avatar src={avatarUrl} name={userData.name || userData.email} size="lg" />
                </div>
              </div>
              <div className="text-center sm:text-left flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Profile</p>
                <h2 className="mt-1 text-2xl font-bold">{userData.name || "Artist"}</h2>
                <p className="text-muted-foreground">{userData.email}</p>
                {profileData?.bio && <p className="text-sm mt-2 italic text-muted-foreground">&ldquo;{profileData.bio}&rdquo;</p>}
                <p className="text-xs text-muted-foreground mt-1">Joined {fmtDate(s.user?.joinedAt)}</p>
              </div>
              <div className="flex gap-4 text-center">
                <div className="rounded-none border border-border bg-muted p-3 min-w-[72px]">
                  <p className="text-xl font-bold">{s.level ?? 1}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Level</p>
                </div>
                <div className="rounded-none border border-border bg-muted p-3 min-w-[72px]">
                  <p className="text-xl font-bold">{s.streak ?? 0}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Streak</p>
                </div>
                <div className="rounded-none border border-border bg-muted p-3 min-w-[72px]">
                  <p className="text-xl font-bold">{s.coins ?? 0}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Coins</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {s.xpProgress && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Level {s.level} Progress</span>
                  <span className="text-xs text-muted-foreground">{s.xpProgress.current} / {s.xpProgress.needed} XP</span>
                </div>
                <div className="h-2.5 rounded-none bg-muted overflow-hidden">
                  <div className="h-full rounded-none bg-primary text-primary-foreground" style={{ width: `${s.xpProgress.progress * 100}%` }} />
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="hover:border-foreground/30 transition-all duration-300"><CardContent className="p-4 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Sessions</p>
              <p className="text-2xl font-bold mt-1">{s.totalSessions ?? 0}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent></Card>
            <Card className="hover:border-foreground/30 transition-all duration-300"><CardContent className="p-4 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Accessed</p>
              <p className="text-2xl font-bold mt-1">{s.imagesPracticed ?? 0}</p>
              <p className="text-xs text-muted-foreground">References</p>
            </CardContent></Card>
            <Card className="hover:border-foreground/30 transition-all duration-300"><CardContent className="p-4 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Time</p>
              <p className="text-2xl font-bold mt-1">{fmtDuration(s.totalTimeSpent)}</p>
              <p className="text-xs text-muted-foreground">On the page</p>
            </CardContent></Card>
            <Card className="hover:border-foreground/30 transition-all duration-300"><CardContent className="p-4 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Categories</p>
              <p className="text-2xl font-bold mt-1">{s.categoriesAccessed ?? 0}</p>
              <p className="text-xs text-muted-foreground">Explored</p>
            </CardContent></Card>
          </div>

          {s.sessionsPerDay?.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Weekly Activity</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-end gap-2 h-24">
                  {weekDays.map((day) => {
                    const count = s.sessionsPerDay.find((d: any) => d.date === day)?.count || 0
                    const pct = (count / maxSessions) * 100
                    return (
                      <div key={day} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <span className="text-[10px] text-muted-foreground tabular-nums">{count}</span>
                        <div className="w-full bg-primary/20 rounded-t-none" style={{ height: `${Math.max(pct, 1)}%` }}>
                          <div className="h-full w-full bg-primary/60 rounded-t-none" style={{ height: `${pct}%` }} />
                        </div>
                        <span className="text-[10px] text-muted-foreground">{days[new Date(day).getDay()]}</span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Categories</CardTitle></CardHeader>
              <CardContent>
                {s.categoryBreakdown?.length > 0 ? (
                  <div className="space-y-3">
                    {s.categoryBreakdown.map((c: any) => (
                      <div key={c.category} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{c.category}</span>
                          <span className="text-muted-foreground">{c.sessions}</span>
                        </div>
                        <div className="h-2 rounded-none bg-muted overflow-hidden">
                          <div className="h-full rounded-none bg-primary" style={{ width: `${Math.min((c.sessions / Math.max(s.totalSessions, 1)) * 100, 100)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-muted-foreground">No data</p>}
              </CardContent>
            </Card>

            {s.difficultyBreakdown?.length > 0 && (
              <Card>
                <CardHeader><CardTitle className="text-base">Difficulty</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-3">
                    {s.difficultyBreakdown.map((d: any) => (
                      <div key={d.difficulty} className="text-center rounded-none bg-muted/30 p-4">
                        <div className={`h-1.5 rounded-none mb-3 ${diffColors[d.difficulty] || "bg-primary"}`} style={{ opacity: 0.5 }} />
                        <p className="text-xl font-bold">{d.count}</p>
                        <p className="text-xs text-muted-foreground">{d.difficulty}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {s.achievements?.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-3">Achievements</h2>
              <div className="flex flex-wrap gap-3">
                {s.achievements.map((a: any) => (
                  <div key={a.id} className="flex items-center gap-2 rounded-none border border-primary/30 bg-primary/5 px-4 py-2">
                    <span className="text-lg">{a.icon}</span>
                    <div>
                      <p className="text-sm font-medium">{a.name}</p>
                      <p className="text-[10px] text-muted-foreground">{a.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "settings" && (
        <div className="space-y-6">
          {message && <p className="text-sm border border-primary/30 bg-primary/5 text-primary rounded-none p-3">{message}</p>}

          <Card>
            <CardHeader><CardTitle>Profile Picture</CardTitle></CardHeader>
            <CardContent className="flex items-center gap-6">
              <div className="ring-2 ring-primary/20 rounded-none shrink-0">
                <Avatar src={avatarUrl} name={user.name || user.email} size="lg" />
              </div>
              <div className="space-y-2">
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleAvatar(f) }} />
                <Button type="button" onClick={() => fileRef.current?.click()}>Choose Photo</Button>
                <p className="text-xs text-muted-foreground">JPG, PNG or GIF. 1MB max.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Personal Info</CardTitle></CardHeader>
            <CardContent>
              <form action={handleProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input name="name" defaultValue={user.name || ""} />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input value={user.email} disabled className="opacity-60" />
                  </div>
                  <div className="space-y-2">
                    <Label>Age</Label>
                    <Input name="age" type="number" defaultValue={profileData?.age || ""} />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input name="phone" defaultValue={profileData?.phone || ""} />
                  </div>
                  <div className="space-y-2">
                    <Label>City</Label>
                    <Input name="city" defaultValue={profileData?.city || ""} />
                  </div>
                  <div className="space-y-2">
                    <Label>Country</Label>
                    <Input name="country" defaultValue={profileData?.country || ""} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Bio</Label>
                  <textarea name="bio" defaultValue={profileData?.bio || ""} className="flex h-20 w-full rounded-none border border-border bg-background px-3 py-2 text-sm resize-none" />
                </div>
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">Save</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Art Profile</CardTitle></CardHeader>
            <CardContent>
              <form action={handleProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Skill Level</Label>
                    <select name="educationLevel" defaultValue={profileData?.educationLevel || ""}
                      className="w-full h-10 rounded-none border border-border bg-background px-3 text-sm">
                      <option value="">Select</option>
                      {["beginner", "intermediate", "advanced", "professional"].map(o => (
                        <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Primary Style</Label>
                    <select name="interests" defaultValue={profileData?.interests || ""}
                      className="w-full h-10 rounded-none border border-border bg-background px-3 text-sm">
                      <option value="">Select</option>
                      {["Realism", "Anime/Manga", "Cartoon", "Abstract", "Portrait", "Fantasy", "Sketching", "Digital Art"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Study Mode</Label>
                    <select name="studyMode" defaultValue={profileData?.studyMode || ""}
                      className="w-full h-10 rounded-none border border-border bg-background px-3 text-sm">
                      <option value="">Select</option>
                      <option value="self-taught">Self-taught</option>
                      <option value="online">Online Courses</option>
                      <option value="formal">Formal Education</option>
                      <option value="mentorship">Mentorship</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Goals</Label>
                    <select name="goals" defaultValue={profileData?.goals || ""}
                      className="w-full h-10 rounded-none border border-border bg-background px-3 text-sm">
                      <option value="">Select</option>
                      <option value="practice">Daily Practice</option>
                      <option value="hobby">Hobby / Fun</option>
                      <option value="professional">Professional Growth</option>
                      <option value="exam">Portfolio Prep</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Institution</Label>
                    <Input name="institution" defaultValue={profileData?.institution || ""} />
                  </div>
                </div>
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">Save</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-3">
                {(["light", "dark", "system"] as const).map(t => (
                  <button key={t} onClick={() => { setTheme(t); updateTheme(t) }}
                    className={`flex-1 px-4 py-3 rounded-none border text-sm font-medium transition-colors ${theme === t ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-muted"}`}
                  >
                    {t === "light" ? "☀️" : t === "dark" ? "🌙" : "💻"} {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
