"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"

type Status = "active" | "idle" | "new" | "banned"

const STATUS_META: Record<Status, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-success/10 text-success border-success/30" },
  idle: { label: "Idle", className: "bg-muted text-muted-foreground border-border" },
  new: { label: "Never signed in", className: "bg-primary/10 text-primary border-primary/30" },
  banned: { label: "Disabled", className: "bg-error/10 text-error border-error/30" },
}

function fmtDate(iso?: string | null) {
  if (!iso) return "—"
  return new Date(iso).toLocaleString(undefined, {
    month: "short", day: "numeric", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  })
}

function fmtDuration(seconds: number) {
  if (!seconds) return "0m"
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

function StatPill({ label, value, tone = "default" }: { label: string; value: string | number; tone?: "default" | "primary" | "error" | "success" }) {
  const tones = {
    default: "bg-muted/40 text-foreground",
    primary: "bg-primary/10 text-primary border-primary/25",
    error: "bg-error/10 text-error border-error/25",
    success: "bg-success/10 text-success border-success/25",
  }
  return (
    <div className={`border border-border px-3 py-2 ${tones[tone]}`}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-70">{label}</p>
      <p className="mt-0.5 text-lg font-bold leading-none">{value}</p>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === null || value === undefined || value === "" || value === "—") return null
  return (
    <div className="flex gap-2 text-xs border-b border-border/40 py-1.5 last:border-0">
      <span className="text-muted-foreground min-w-[7rem] shrink-0">{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  )
}

export function UserDirectory({ compact = false }: { compact?: boolean }) {
  const [users, setUsers] = useState<any[]>([])
  const [summary, setSummary] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "user">("all")
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all")
  const [sortBy, setSortBy] = useState<"newest" | "sessions" | "lastLogin" | "level">("newest")
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [busyId, setBusyId] = useState<string | null>(null)
  const [notice, setNotice] = useState("")
  const [limit, setLimit] = useState(20)

  const loadUsers = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch("/api/admin/users")
      const d = await r.json()
      if (d.error) setNotice(d.error)
      setUsers(d.users || [])
      setSummary(d.summary || {})
    } catch {
      setNotice("Failed to load users")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadUsers() }, [loadUsers])

  async function toggleRole(user: any) {
    const newRole = user.role === "admin" ? "user" : "admin"
    const ok = confirm(
      newRole === "admin"
        ? `Grant admin to ${user.email}? They will manage the whole site.`
        : `Remove admin from ${user.email}?`
    )
    if (!ok) return
    setBusyId(user.id)
    try {
      const r = await fetch("/api/admin/set-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, role: newRole }),
      })
      const d = await r.json()
      if (d.error) setNotice(d.error)
      else {
        setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: newRole } : u))
        setNotice(newRole === "admin" ? `Promoted ${user.email} to admin` : `Demoted ${user.email} to user`)
      }
    } finally {
      setBusyId(null)
    }
  }

  async function userAction(user: any, action: "ban" | "unban" | "delete") {
    if (action === "delete") {
      const ok = confirm(`Delete ${user.email} permanently?\n\nThis removes their profile, sessions, drawings, and bookmarks. This cannot be undone.`)
      if (!ok) return
    } else if (action === "ban") {
      const ok = confirm(`Disable ${user.email}? They will not be able to sign in until re-enabled.`)
      if (!ok) return
    }

    setBusyId(user.id)
    try {
      const r = await fetch("/api/admin/user-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, action }),
      })
      const d = await r.json()
      if (d.error) setNotice(d.error)
      else {
        if (action === "delete") {
          setUsers(prev => prev.filter(u => u.id !== user.id))
          setNotice(`Deleted ${user.email}`)
        } else if (action === "ban") {
          setUsers(prev => prev.map(u => u.id === user.id ? { ...u, banned: true, status: "banned" } : u))
          setNotice(`Disabled ${user.email}`)
        } else {
          setUsers(prev => prev.map(u => u.id === user.id ? { ...u, banned: false, status: u.lastLogin ? "idle" : "new" } : u))
          setNotice(`Enabled ${user.email}`)
        }
        loadUsers()
      }
    } finally {
      setBusyId(null)
    }
  }

  function toggleExpand(id: string) {
    setExpanded(prev => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }

  const filtered = useMemo(() => {
    let list = [...users]
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter(u =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.profile?.city || "").toLowerCase().includes(q) ||
        (u.profile?.institution || "").toLowerCase().includes(q)
      )
    }
    if (roleFilter !== "all") list = list.filter(u => u.role === roleFilter)
    if (statusFilter !== "all") list = list.filter(u => u.status === statusFilter)

    if (sortBy === "sessions") list.sort((a, b) => (b.totalSessions || 0) - (a.totalSessions || 0))
    else if (sortBy === "level") list.sort((a, b) => (b.xp || 0) - (a.xp || 0))
    else if (sortBy === "lastLogin") list.sort((a, b) => {
      const av = a.lastLogin ? new Date(a.lastLogin).getTime() : 0
      const bv = b.lastLogin ? new Date(b.lastLogin).getTime() : 0
      return bv - av
    })
    else list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())

    return list
  }, [users, search, roleFilter, statusFilter, sortBy])

  const visible = filtered.slice(0, limit)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {!compact && (
        <div className="border border-border bg-card">
          <div className="border-b border-border bg-primary px-5 py-4 text-primary-foreground">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-70">Directory</p>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-2xl font-bold leading-none">User Management</h2>
              <p className="text-sm text-primary-foreground/80">
                {summary.total ?? users.length} accounts · {summary.withPractice ?? 0} have practiced
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 p-4">
            <StatPill label="Total" value={summary.total ?? users.length} />
            <StatPill label="Active 7d" value={summary.active7d ?? 0} tone="success" />
            <StatPill label="Admins" value={summary.admins ?? 0} tone="primary" />
            <StatPill label="Never signed in" value={summary.neverSignedIn ?? 0} />
            <StatPill label="Disabled" value={summary.banned ?? 0} tone="error" />
          </div>
        </div>
      )}

      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <Input
              placeholder="Search name, email, city, institution…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setLimit(20) }}
              className="md:flex-1"
            />
            <div className="flex flex-wrap gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as any)}
                className="h-10 rounded-none border border-border bg-background px-3 text-sm"
              >
                <option value="all">All roles</option>
                <option value="admin">Admins</option>
                <option value="user">Users</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="h-10 rounded-none border border-border bg-background px-3 text-sm"
              >
                <option value="all">All status</option>
                <option value="active">Active</option>
                <option value="idle">Idle</option>
                <option value="new">Never signed in</option>
                <option value="banned">Disabled</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="h-10 rounded-none border border-border bg-background px-3 text-sm"
              >
                <option value="newest">Newest first</option>
                <option value="lastLogin">Last login</option>
                <option value="sessions">Most sessions</option>
                <option value="level">Highest XP</option>
              </select>
              <Button variant="outline" size="sm" className="h-10" onClick={loadUsers}>Refresh</Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Showing {Math.min(limit, filtered.length)} of {filtered.length}
              {filtered.length !== users.length ? ` (filtered from ${users.length})` : ""}
            </span>
            {(search || roleFilter !== "all" || statusFilter !== "all") && (
              <button
                className="text-primary hover:underline"
                onClick={() => { setSearch(""); setRoleFilter("all"); setStatusFilter("all") }}
              >
                Clear filters
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      {notice && (
        <div className="flex items-center justify-between border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-primary">
          <span>{notice}</span>
          <button onClick={() => setNotice("")} className="opacity-60 hover:opacity-100">✕</button>
        </div>
      )}

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Empty</p>
            <p className="text-lg font-medium">No users match</p>
            <p className="text-sm text-muted-foreground">Try a different search or clear filters.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {visible.map((user: any) => {
            const isOpen = expanded.has(user.id)
            const status = (user.status || "idle") as Status
            const meta = STATUS_META[status] || STATUS_META.idle
            const busy = busyId === user.id
            const p = user.profile || {}

            return (
              <Card key={user.id} className={user.banned ? "opacity-80" : ""}>
                <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <button
                    type="button"
                    onClick={() => toggleExpand(user.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="text-muted-foreground transition-transform">
                      <svg className={`h-4 w-4 transition-transform ${isOpen ? "rotate-90" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                    <Avatar src={user.avatarUrl} name={user.name || user.email || "?"} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-semibold">{user.name || "Unnamed"}</span>
                        <span className={`border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${meta.className}`}>
                          {meta.label}
                        </span>
                        {user.role === "admin" && (
                          <span className="border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                            Admin
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
                    </span>
                    <span className="hidden shrink-0 gap-6 text-right text-xs text-muted-foreground lg:flex">
                      <span>
                        <span className="block font-medium text-foreground">{user.totalSessions ?? 0}</span>
                        sessions
                      </span>
                      <span>
                        <span className="block font-medium text-foreground">L{user.level ?? 1}</span>
                        level
                      </span>
                      <span>
                        <span className="block font-medium text-foreground">{fmtDuration(user.totalTimeSpent || 0)}</span>
                        practice
                      </span>
                      <span>
                        <span className="block font-medium text-foreground">{fmtDate(user.lastLogin)}</span>
                        last login
                      </span>
                    </span>
                  </button>

                  <div className="flex shrink-0 flex-wrap gap-2 pl-11 sm:pl-0">
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => toggleRole(user)}>
                      {user.role === "admin" ? "Demote" : "Make Admin"}
                    </Button>
                    {!user.banned ? (
                      <Button size="sm" variant="outline" className="text-error border-error/30 hover:bg-error/5" disabled={busy} onClick={() => userAction(user, "ban")}>
                        Disable
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => userAction(user, "unban")}>
                        Enable
                      </Button>
                    )}
                    <Button size="sm" variant="error" disabled={busy} onClick={() => userAction(user, "delete")}>
                      Delete
                    </Button>
                  </div>
                </div>

                {isOpen && (
                  <CardContent className="border-t border-border pt-4">
                    <div className="grid gap-4 lg:grid-cols-3">
                      <div className="space-y-1 border border-border bg-muted/30 p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Progress</p>
                        <DetailRow label="Level" value={user.level ?? 0} />
                        <DetailRow label="XP" value={user.xp ?? 0} />
                        <DetailRow label="Coins" value={user.coins ?? 0} />
                        <DetailRow label="Streak" value={`${user.streak ?? 0} days`} />
                        <DetailRow label="Sessions" value={user.totalSessions ?? 0} />
                        <DetailRow label="Practice time" value={fmtDuration(user.totalTimeSpent || 0)} />
                        <DetailRow label="Images worked" value={user.imagesWorked ?? 0} />
                        <DetailRow label="Skipped" value={user.skipped ?? 0} />
                        <DetailRow label="Categories" value={user.categoriesPracticed || "—"} />
                      </div>

                      <div className="space-y-1 border border-border bg-muted/30 p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Account</p>
                        <DetailRow label="Joined" value={fmtDate(user.createdAt)} />
                        <DetailRow label="Last login" value={fmtDate(user.lastLogin)} />
                        <DetailRow label="Last practice" value={fmtDate(user.lastPracticeAt)} />
                        <DetailRow label="Role" value={user.role} />
                        <DetailRow label="ID" value={<span className="break-all">{user.id}</span>} />
                      </div>

                      <div className="space-y-1 border border-border bg-muted/30 p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">Profile</p>
                        <DetailRow label="Bio" value={p.bio} />
                        <DetailRow label="Age" value={p.age} />
                        <DetailRow label="Location" value={[p.city, p.country].filter(Boolean).join(", ")} />
                        <DetailRow label="Phone" value={p.phone} />
                        <DetailRow label="Education" value={p.educationLevel} />
                        <DetailRow label="Institution" value={p.institution} />
                        <DetailRow label="Exam" value={p.exam} />
                        <DetailRow label="Study mode" value={p.studyMode} />
                        <DetailRow label="Goals" value={p.goals} />
                        <DetailRow label="Interests" value={p.interests} />
                        {!p.bio && !p.age && !p.city && !p.institution && (
                          <p className="text-xs text-muted-foreground">No profile details provided</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            )
          })}

          {filtered.length > limit && (
            <div className="flex justify-center pt-2">
              <Button variant="outline" onClick={() => setLimit(l => l + 20)}>
                Load 20 more ({filtered.length - limit} remaining)
              </Button>
            </div>
          )}
        </div>
      )}

      {!compact && (
        <div className="flex justify-between text-sm">
          <Link href="/admin" className="text-primary hover:underline">← Back to Admin Panel</Link>
          <Link href="/admin?tab=analytics" className="text-primary hover:underline">Open Analytics →</Link>
        </div>
      )}
    </div>
  )
}
