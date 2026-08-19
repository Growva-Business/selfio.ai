import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BillingPlans } from "@/components/billing/BillingPlans";
import { ReceiptUpload } from "@/components/billing/ReceiptUpload";
import { ReceiptHistory } from "@/components/billing/ReceiptHistory";
import { WhatsAppShare } from "@/components/rewards/WhatsAppShare";

export default async function BillingPage() {
  const session = await getServerSession(authOptions);

  let profileId = "";
  let receipts: Array<{
    id: string;
    method: string;
    amount: number;
    currency: string;
    reference: string | null;
    status: string;
    creditsAwarded: number | null;
    createdAt: Date;
  }> = [];

  if (session?.user?.id) {
    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      select: { id: true, freeTrialCredits: true, paidCredits: true, whatsappShareRewards: true },
    });

    if (profile) {
      profileId = profile.id;
      const receiptRecords = await prisma.paymentReceipt.findMany({
        where: { profileId: profile.id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          method: true,
          amount: true,
          currency: true,
          reference: true,
          status: true,
          creditsAwarded: true,
          createdAt: true,
        },
      });
      receipts = receiptRecords;
    }
  }

  const totalCredits = session?.user?.id
    ? await prisma.profile.findUnique({
        where: { userId: session.user.id },
        select: { freeTrialCredits: true, paidCredits: true },
      }).then((p) => (p?.freeTrialCredits ?? 0) + (p?.paidCredits ?? 0))
    : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Billing</h1>
        <p className="mt-1 text-gray-400">
          Manage your credits and payment history
        </p>
      </div>

      {/* Current Balance */}
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">Available Credits</p>
            <p className="text-3xl font-bold text-amber-400">
              ⚡ {totalCredits}
            </p>
          </div>
          <WhatsAppShare />
        </div>
      </div>

      {/* Pricing Plans */}
      <BillingPlans />

      {/* Receipt Upload */}
      {session?.user?.id && <ReceiptUpload profileId={profileId} />}

      {/* Receipt History */}
      {receipts.length > 0 && <ReceiptHistory receipts={receipts} />}
    </div>
  );
}