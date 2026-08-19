import type { AuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

// Edge-compatible auth configuration
// Note: Cannot include Prisma adapter or database operations here

export const authConfig: AuthOptions = {
  session: {
    strategy: "jwt",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
