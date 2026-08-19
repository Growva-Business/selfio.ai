import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/rewards/whatsapp
 *
 * WhatsApp share reward endpoint.
 * Increments `whatsappShareRewards` and `freeTrialCredits` on the user's Profile.
 * Rate-limited to once per day per user.
 */
export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        whatsappShareRewards: true,
        freeTrialCredits: true,
        updatedAt: true,
      },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Rate limit: once per 24 hours
    const lastShareTime = profile.updatedAt;
    const now = new Date();
    const hoursSinceLastShare = (now.getTime() - lastShareTime.getTime()) / (1000 * 60 * 60);

    if (hoursSinceLastShare < 24 && profile.whatsappShareRewards > 0) {
      return NextResponse.json(
        {
          error: "Daily reward already claimed. Come back tomorrow!",
          nextEligible: new Date(lastShareTime.getTime() + 24 * 60 * 60 * 1000),
        },
        { status: 429 }
      );
    }

    // Atomic increment: +1 to both whatsappShareRewards and freeTrialCredits
    const updated = await prisma.profile.update({
      where: { id: profile.id },
      data: {
        whatsappShareRewards: { increment: 1 },
        freeTrialCredits: { increment: 1 },
      },
      select: {
        freeTrialCredits: true,
        paidCredits: true,
        whatsappShareRewards: true,
      },
    });

    console.info(
      `[rewards/whatsapp] Success userId=${session.user.id} totalShares=${updated.whatsappShareRewards} credits=${updated.freeTrialCredits}`
    );

    return NextResponse.json({
      success: true,
      credits: {
        freeTrialCredits: updated.freeTrialCredits,
        paidCredits: updated.paidCredits,
      },
      totalShares: updated.whatsappShareRewards,
    });
  } catch (error) {
    console.error("[rewards/whatsapp] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}