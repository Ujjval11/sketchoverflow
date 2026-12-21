// Better Auth Client — runs in the browser
import { createAuthClient } from "better-auth/client"

export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? window.location.origin : "https://sketchoverflow.com",
})

export const { signIn, signUp, signOut, useSession } = authClient
