import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/providers/SessionProvider";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Selfio.ai",
  description: "Unified AI photo studio platform",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();

  return (
    <html lang="en">
      <body>
        <AuthProvider session={session}>{children}</AuthProvider>
      </body>
    </html>
  );
}
