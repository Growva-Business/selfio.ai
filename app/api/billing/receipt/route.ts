import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/billing/receipt
 *
 * Submit a manual payment receipt for admin approval.
 * Body: { profileId, method, amount, currency, reference?, receiptUrl }
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const { profileId, method, amount, currency, reference, receiptUrl } = body;

    // Validate required fields
    if (!profileId || !method || !amount || !receiptUrl) {
      return NextResponse.json(
        { error: "Missing required fields: profileId, method, amount, receiptUrl" },
        { status: 400 }
      );
    }

    if (!["bank_transfer", "payoneer"].includes(method)) {
      return NextResponse.json(
        { error: "Invalid payment method. Must be 'bank_transfer' or 'payoneer'" },
        { status: 400 }
      );
    }

    // Verify the profile belongs to the current user
    const profile = await prisma.profile.findUnique({
      where: { id: profileId },
      select: { userId: true },
    });

    if (!profile || profile.userId !== session.user.id) {
      return NextResponse.json({ error: "Profile not found or access denied" }, { status: 403 });
    }

    // Create the receipt record
    const receipt = await prisma.paymentReceipt.create({
      data: {
        profileId,
        method,
        amount: parseFloat(amount),
        currency: currency || "PKR",
        receiptUrl,
        reference: reference || null,
        status: "pending",
      },
      select: {
        id: true,
        method: true,
        amount: true,
        currency: true,
        status: true,
        reference: true,
        createdAt: true,
      },
    });

    console.info(
      `[billing/receipt] Created receipt id=${receipt.id} userId=${session.user.id} method=${method} amount=${amount}`
    );

    return NextResponse.json({ success: true, receipt }, { status: 201 });
  } catch (error) {
    console.error("[billing/receipt] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}