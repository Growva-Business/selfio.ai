import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// Must use Node.js runtime—Prisma adapter + pg driver are not edge-compatible.
export const runtime = "nodejs";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };