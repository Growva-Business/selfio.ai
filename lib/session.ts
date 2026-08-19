import { authOptions } from "./auth";
import { getServerSession } from "next-auth";
import { prisma } from "./prisma";
import type { Profile } from "@prisma/client";

/**
 * Server-side session utility
 * Fetches the current user's session for server-side rendering
 */
export async function getSession() {
  return await getServerSession(authOptions);
}

/**
 * Get the current authenticated user from the server session.
 * Returns null if not authenticated.
 */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user ?? null;
}

/**
 * Get the current user's Profile record.
 * Returns null if not authenticated or profile not found.
 */
export async function getCurrentProfile(): Promise<Pick<Profile, "id" | "freeTrialCredits" | "paidCredits"> | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: { id: true, freeTrialCredits: true, paidCredits: true },
  });

  return profile;
}

/**
 * Require an authenticated user. Throws if not authenticated.
 * Useful for protecting API routes.
 */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHENTICATED");
  }
  return user;
}