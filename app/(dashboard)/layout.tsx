import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  let credits = { freeTrialCredits: 0, paidCredits: 0 };
  if (session?.user?.id) {
    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      select: { freeTrialCredits: true, paidCredits: true },
    });
    if (profile) {
      credits = {
        freeTrialCredits: profile.freeTrialCredits,
        paidCredits: profile.paidCredits,
      };
    }
  }

  const totalCredits = (credits.freeTrialCredits ?? 0) + (credits.paidCredits ?? 0);

  return (
    <div className="flex min-h-screen bg-gray-950 text-gray-100">
      <DashboardSidebar />
      <div className="flex flex-1 flex-col">
        <DashboardHeader
          user={session?.user ?? null}
          totalCredits={totalCredits}
        />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}