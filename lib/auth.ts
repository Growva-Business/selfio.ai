import type { AuthOptions } from "next-auth";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import { headers } from "next/headers";

import { prisma } from "./prisma";
import { getClientCountry, getClientIp, isDisposableEmail } from "./security";
import { authConfig } from "./auth.config";

/**
 * Best-effort request metadata (IP + country) for anti-abuse logging.
 * `headers()` is only available within an active request's async context;
 * outside of that (e.g. tests) it safely resolves to nulls.
 */
async function getRequestMeta() {
  try {
    const headersList = await headers();
    return {
      ip: getClientIp(headersList),
      country: getClientCountry(headersList),
    };
  } catch {
    return { ip: null, country: null };
  }
}

export const authOptions: AuthOptions = {
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  callbacks: {
    // Anti-abuse gate: block disposable email domains at sign-in time,
    // and log the originating IP/country for every sign-in attempt.
    async signIn({ user, profile }) {
      const email = user?.email ?? profile?.email ?? null;

      if (isDisposableEmail(email)) {
        console.warn(
          `[auth] Blocked sign-in from disposable email domain: ${email}`
        );
        return false;
      }

      const { ip, country } = await getRequestMeta();
      console.info(
        `[auth] Sign-in attempt email=${email ?? "unknown"} ip=${
          ip ?? "unknown"
        } country=${country ?? "unknown"}`
      );

      return true;
    },

    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
      }

      const userId = token.id;
      if (userId) {
        const profile = await prisma.profile.findUnique({
          where: { userId },
          select: { freeTrialCredits: true, paidCredits: true },
        });
        if (profile) {
          token.freeTrialCredits = profile.freeTrialCredits;
          token.paidCredits = profile.paidCredits;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? session.user.id;
        session.user.freeTrialCredits = token.freeTrialCredits;
        session.user.paidCredits = token.paidCredits;
      }
      return session;
    },
  },
  events: {
    // Auto-provisioning: every newly created `User` (first-ever OAuth
    // sign-in) automatically gets a linked `Profile` with the default
    // freemium allowance (2 free trial credits, 0 paid credits).
    async createUser({ user }) {
      try {
        const { ip, country } = await getRequestMeta();

        await prisma.profile.upsert({
          where: { userId: user.id },
          update: {},
          create: {
            userId: user.id,
            freeTrialCredits: 2,
            paidCredits: 0,
            ipAddress: ip ?? undefined,
            countryCode: country ?? undefined,
          },
        });

        console.info(
          `[auth] Profile auto-provisioned for new user id=${user.id} email=${
            user.email ?? "unknown"
          } ip=${ip ?? "unknown"} country=${country ?? "unknown"}`
        );
      } catch (err) {
        console.error(
          "[auth] Failed to auto-provision Profile for new user",
          err
        );
      }
    },
  },
};
