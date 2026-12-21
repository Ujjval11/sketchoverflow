"use client"

import { UserDirectory } from "@/components/admin/user-directory"

export default function AdminUsersPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <UserDirectory />
    </div>
  )
}
