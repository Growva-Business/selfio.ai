"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";
import type { Session } from "next-auth";

interface AuthProviderProps {
  children: ReactNode;
  session?: Session | null;
}

/**
 * Client-side wrapper around NextAuth's `SessionProvider`, required so
 * `useSession()` / `signIn()` / `signOut()` work anywhere in the tree.
 * Accepts an initial session prop to prevent client-side flicker.
 */
export function AuthProvider({ children, session }: AuthProviderProps) {
  return <SessionProvider session={session}>{children}</SessionProvider>;
}
