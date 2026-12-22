"use client"

import Link from "next/link"
import { useAuth } from "@/components/auth/auth-provider"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import { signOut } from "@/lib/auth-actions"
import { Logo } from "@/components/logo"
import { useState } from "react"

function ProfileIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.5 19.5c1.6-3.2 4-4.75 6.5-4.75s4.9 1.55 6.5 4.75" />
    </svg>
  )
}

function AdminIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3.5l7 3v5.2c0 4.2-2.8 7.2-7 8.8-4.2-1.6-7-4.6-7-8.8V6.5l7-3z" />
      <path d="M9.5 12l1.8 1.8L15 10" />
    </svg>
  )
}

function SignOutIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 5H6.5A1.5 1.5 0 005 6.5v11A1.5 1.5 0 006.5 19H10" />
      <path d="M14 8l4 4-4 4" />
      <path d="M18 12H10" />
    </svg>
  )
}

function MenuRow({ href, onClick, icon, label, hint, danger }: {
  href?: string
  onClick?: () => void
  icon: React.ReactNode
  label: string
  hint?: string
  danger?: boolean
}) {
  const className = `group flex items-center gap-3 px-3 py-2.5 text-sm transition-colors border-l-2 border-transparent ${
    danger
      ? "text-error hover:bg-error/5 hover:border-error"
      : "text-foreground hover:bg-muted/80 hover:border-primary"
  }`
  const inner = (
    <>
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center border transition-colors ${
        danger ? "border-error/25 text-error group-hover:bg-error/10" : "border-border text-muted-foreground group-hover:border-primary/40 group-hover:text-primary"
      }`}>
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium leading-tight">{label}</span>
        {hint && <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{hint}</span>}
      </span>
      <span className={`text-xs opacity-0 transition-opacity group-hover:opacity-100 ${danger ? "text-error" : "text-primary"}`}>→</span>
    </>
  )
  if (href) {
    return <Link href={href} onClick={onClick} className={className}>{inner}</Link>
  }
  return <button type="submit" className={`${className} w-full text-left`}>{inner}</button>
}

export function Navbar() {
  const { user, loading } = useAuth()
  const { theme, setTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center hover:opacity-90 transition-opacity">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/practice" className="text-sm text-muted-foreground hover:text-foreground transition-colors relative after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100">
            Practice
          </Link>
          <Link href="/challenges" className="text-sm text-muted-foreground hover:text-foreground transition-colors relative after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100">
            Challenges
          </Link>
          <Link href="/articles" className="text-sm text-muted-foreground hover:text-foreground transition-colors relative after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100">
            Articles
          </Link>
          <Link href="/guides" className="text-sm text-muted-foreground hover:text-foreground transition-colors relative after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100">
            Guides
          </Link>
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
          {user ? (
            <div className="relative">
              <button onClick={() => setDropdownOpen(!dropdownOpen)}
                className={`flex items-center gap-2 border transition-colors ${dropdownOpen ? "border-primary/50 bg-primary/5" : "border-border hover:border-foreground/30"}`}
                title="Account menu"
                aria-expanded={dropdownOpen}
              >
                <Avatar src={user.avatarUrl} name={user.name || user.email} size="sm" />
                <span className="hidden lg:block max-w-[7rem] truncate pr-1 text-xs font-medium text-muted-foreground">
                  {(user.name || user.email || "").split(" ")[0]}
                </span>
              </button>
              {dropdownOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-64 rounded-none border border-border bg-card z-20 shadow-[0_12px_40px_-12px_rgba(20,22,18,0.35)] overflow-hidden">
                    <div className="bg-primary text-primary-foreground px-3 py-3">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-70">Account</p>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="border border-primary-foreground/25 bg-primary-foreground/10">
                          <Avatar src={user.avatarUrl} name={user.name || user.email} size="sm" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold leading-tight">{user.name || "Artist"}</p>
                          <p className="truncate text-[11px] opacity-75">{user.email}</p>
                        </div>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-primary-foreground/15 pt-2">
                        <span className="text-[10px] uppercase tracking-[0.16em] opacity-70">Role</span>
                        <span className="border border-primary-foreground/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]">
                          {user.role === "admin" ? "Admin" : "Member"}
                        </span>
                      </div>
                    </div>

                    <div className="py-1">
                      <MenuRow
                        href="/profile"
                        onClick={() => setDropdownOpen(false)}
                        icon={<ProfileIcon />}
                        label="Profile"
                        hint="Stats & settings"
                      />
                      {user.role === "admin" && (
                        <MenuRow
                          href="/admin"
                          onClick={() => setDropdownOpen(false)}
                          icon={<AdminIcon />}
                          label="Admin"
                          hint="Manage site"
                        />
                      )}
                    </div>

                    <div className="border-t border-border bg-muted/40 p-1">
                      <form action={signOut}>
                        <MenuRow icon={<SignOutIcon />} label="Sign Out" hint="End session" danger />
                      </form>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            !loading && (
              <div className="flex items-center gap-4">
                <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Sign In
                </Link>
                <Link href="/register"><Button size="sm">Join Free</Button></Link>
              </div>
            )
          )}
        </nav>

        <button className="md:hidden text-muted-foreground" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background p-4 space-y-3">
          <Link href="/practice" className="block text-sm" onClick={() => setMobileOpen(false)}>Practice</Link>
          <Link href="/challenges" className="block text-sm" onClick={() => setMobileOpen(false)}>Challenges</Link>
          <Link href="/articles" className="block text-sm" onClick={() => setMobileOpen(false)}>Articles</Link>
          <Link href="/guides" className="block text-sm" onClick={() => setMobileOpen(false)}>Guides</Link>
          {user ? (
            <>
              <div className="border border-border bg-card">
                <div className="bg-primary text-primary-foreground px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-70">Account</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Avatar src={user.avatarUrl} name={user.name || user.email} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{user.name || "Artist"}</p>
                      <p className="truncate text-[11px] opacity-75">{user.email}</p>
                    </div>
                  </div>
                </div>
                <MenuRow
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  icon={<ProfileIcon />}
                  label="Profile"
                  hint="Stats & settings"
                />
                {user.role === "admin" && (
                  <MenuRow
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    icon={<AdminIcon />}
                    label="Admin"
                    hint="Manage site"
                  />
                )}
                <div className="border-t border-border bg-muted/40 p-1">
                  <form action={signOut}>
                    <MenuRow icon={<SignOutIcon />} label="Sign Out" hint="End session" danger />
                  </form>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3 pt-1">
              <Link href="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">Sign In</Button>
              </Link>
              <Link href="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                <Button size="sm" className="w-full">Join Free</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
