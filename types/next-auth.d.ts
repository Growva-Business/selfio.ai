import type { DefaultSession } from "next-auth";

// Module augmentation so `session.user.id` / trial-credit fields are
// available and type-safe everywhere `useSession()` / `getServerSession()`
// are used across the app.

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      freeTrialCredits?: number;
      paidCredits?: number;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    freeTrialCredits?: number;
    paidCredits?: number;
  }
}
