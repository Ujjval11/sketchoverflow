"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { updateProfile, uploadAvatar, updateTheme } from "@/lib/supabase/actions"
import { useTheme } from "@/components/theme-provider"
import { useEffect, useState } from "react"

export default function ProfilePage() {
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  const [profile, setProfile] = useState<any>(null)
  const [stats, setStats] = useState<any>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [message, setMessage] = useState("")
  const [tab, setTab] = useState<"overview" | "settings">("overview")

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

  async function handleAvatar(form: FormData) {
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

  const diffColors: Record<string, string> = { Starter: "bg-green-500", Intermediate: "bg-amber-500", Pro: "bg-red-500" }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="flex gap-2">
        <button onClick={() => setTab("overview")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === "overview" ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted hover:bg-muted/80"}`}>Overview</button>
        <button onClick={() => setTab("settings")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === "settings" ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted hover:bg-muted/80"}`}>Settings</button>
      </div>

      {tab === "overview" && (
        <div className="space-y-6">
          <Card className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
            <CardContent className="relative p-6 flex flex-col sm:flex-row items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full ring-4 ring-background overflow-hidden shadow-md">
                  <Avatar src={avatarUrl} name={userData.name || userData.email} size="lg" />
                </div>
              </div>
              <div className="text-center sm:text-left flex-1">
                <h1 className="text-2xl font-bold">{userData.name || "Artist"}</h1>
                <p className="text-muted-foreground">{userData.email}</p>
                {profileData?.bio && <p className="text-sm mt-2 italic text-muted-foreground">&ldquo;{profileData.bio}&rdquo;</p>}
                <p className="text-xs text-muted-foreground mt-1">Joined {fmtDate(s.user?.joinedAt)}</p>
              </div>
              <div className="flex gap-4 text-center">
                <div className="rounded-xl bg-gradient-to-b from-primary/10 to-primary/5 p-3 min-w-[72px]">
                  <p className="text-xl font-bold">{s.level ?? 1}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Level</p>
                </div>
                <div className="rounded-xl bg-gradient-to-b from-amber-500/10 to-amber-500/5 p-3 min-w-[72px]">
                  <p className="text-xl font-bold">{s.streak ?? 0}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Streak</p>
                </div>
                <div className="rounded-xl bg-gradient-to-b from-green-500/10 to-green-500/5 p-3 min-w-[72px]">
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
                <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all" style={{ width: `${s.xpProgress.progress * 100}%` }} />
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <Card><CardContent className="p-4 text-center">
              <p className="text-xl font-bold">{s.totalSessions ?? 0}</p>
              <p className="text-xs text-muted-foreground">Sessions</p>
            </CardContent></Card>
            <Card><CardContent className="p-4 text-center">
              <p className="text-xl font-bold">{s.completedSessions ?? 0}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent></Card>
            <Card><CardContent className="p-4 text-center">
              <p className="text-xl font-bold">{fmtDuration(s.totalTimeSpent)}</p>
              <p className="text-xs text-muted-foreground">Time</p>
            </CardContent></Card>
            <Card><CardContent className="p-4 text-center">
              <p className="text-xl font-bold">{s.drawingsCount ?? 0}</p>
              <p className="text-xs text-muted-foreground">Drawings</p>
            </CardContent></Card>
            <Card><CardContent className="p-4 text-center">
              <p className="text-xl font-bold">{s.categoriesAccessed ?? 0}</p>
              <p className="text-xs text-muted-foreground">Categories</p>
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
                        <span className="text-[10px] text-muted-foreground font-mono">{count}</span>
                        <div className="w-full bg-primary/20 rounded-t" style={{ height: `${Math.max(pct, 1)}%` }}>
                          <div className="h-full w-full bg-primary/60 rounded-t" style={{ height: `${pct}%` }} />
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
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary" style={{ width: `${Math.min((c.sessions / Math.max(s.totalSessions, 1)) * 100, 100)}%` }} />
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
                      <div key={d.difficulty} className="text-center rounded-lg bg-muted/30 p-4">
                        <div className={`h-1.5 rounded-full mb-3 ${diffColors[d.difficulty] || "bg-gray-400"}`} style={{ opacity: 0.5 }} />
                        <p className="text-xl font-bold">{d.count}</p>
                        <p className="text-xs text-muted-foreground">{d.difficulty}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div>
            <h2 className="text-lg font-bold mb-3">Recent Sessions</h2>
            <div className="space-y-2">
              {s.recentSessions?.length > 0 ? s.recentSessions.map((sess: any) => (
                <Card key={sess.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{sess.category}</p>
                      <p className="text-sm text-muted-foreground">
                        {sess.duration}s · {new Date(sess.completedAt).toLocaleDateString()}
                        {sess.difficulty && <span className={`ml-2 text-xs px-1.5 py-0.5 rounded ${sess.difficulty === "BEGINNER" ? "bg-green-500/10 text-green-600" : sess.difficulty === "INTERMEDIATE" ? "bg-amber-500/10 text-amber-600" : "bg-red-500/10 text-red-600"}`}>{sess.difficulty === "BEGINNER" ? "Starter" : sess.difficulty === "INTERMEDIATE" ? "Intermediate" : "Pro"}</span>}
                      </p>
                    </div>
                    <span className={`text-sm font-medium ${sess.isSkipped ? "text-muted-foreground" : "text-green-600"}`}>{sess.isSkipped ? "Skipped" : "Done"}</span>
                  </CardContent>
                </Card>
              )) : <p className="text-sm text-muted-foreground">No sessions yet</p>}
            </div>
          </div>

          {s.achievements?.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-3">Achievements</h2>
              <div className="flex flex-wrap gap-3">
                {s.achievements.map((a: any) => (
                  <div key={a.id} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500/10 to-yellow-500/10 px-4 py-2">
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
          {message && <p className="text-sm bg-gradient-to-r from-primary/10 to-secondary/10 text-primary rounded-lg p-3">{message}</p>}

          <Card>
            <CardHeader><CardTitle>Avatar</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="ring-2 ring-primary/20 rounded-full">
                  <Avatar src={avatarUrl} name={user.name || user.email} size="lg" />
                </div>
                <form action={handleAvatar} className="flex items-center gap-3">
                  <input type="file" name="avatar" accept="image/*" className="text-sm" />
                  <Button type="submit" size="sm">Upload</Button>
                </form>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Profile Information</CardTitle></CardHeader>
            <CardContent>
              <form action={handleProfile} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input name="name" defaultValue={user.name || ""} />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input value={user.email} disabled />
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
                  <textarea name="bio" defaultValue={profileData?.bio || ""} className="flex h-20 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none" />
                </div>
                <div className="border-t border-border pt-4">
                  <p className="text-sm font-semibold mb-3">Art & Education</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Skill Level</Label>
                      <select name="educationLevel" defaultValue={profileData?.educationLevel || ""}
                        className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm">
                        <option value="">Select</option>
                        {["Beginner", "Intermediate", "Advanced", "Professional"].map(o => <option key={o} value={o.toLowerCase()}>{o}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Institution</Label>
                      <Input name="institution" defaultValue={profileData?.institution || ""} />
                    </div>
                    <div className="space-y-2">
                      <Label>Study Mode</Label>
                      <select name="studyMode" defaultValue={profileData?.studyMode || ""}
                        className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm">
                        <option value="">Select</option>
                        <option value="self-taught">Self-taught</option>
                        <option value="online">Online Courses</option>
                        <option value="formal">Formal Education</option>
                        <option value="mentorship">Mentorship</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Exam Prep</Label>
                      <Input name="exam" defaultValue={profileData?.exam || ""} />
                    </div>
                    <div className="space-y-2">
                      <Label>Art Style</Label>
                      <select name="interests" defaultValue={profileData?.interests || ""}
                        className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm">
                        <option value="">Select</option>
                        {["Realism", "Anime/Manga", "Cartoon", "Abstract", "Portrait", "Fantasy", "Sketching", "Digital Art"].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Goals</Label>
                      <select name="goals" defaultValue={profileData?.goals || ""}
                        className="w-full h-10 rounded-lg border border-border bg-background px-3 text-sm">
                        <option value="">Select</option>
                        <option value="practice">Daily Practice</option>
                        <option value="hobby">Hobby / Fun</option>
                        <option value="professional">Professional Growth</option>
                        <option value="exam">Exam / Portfolio Prep</option>
                      </select>
                    </div>
                  </div>
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">Save Changes</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-3">
                {(["light", "dark", "system"] as const).map(t => (
                  <button key={t} onClick={() => { setTheme(t); updateTheme(t) }}
                    className={`flex-1 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${theme === t ? "border-primary bg-gradient-to-r from-primary/10 to-secondary/10 text-primary shadow-sm" : "border-border hover:bg-muted"}`}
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
