import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateWithFal } from "@/lib/fal";

export const runtime = "nodejs";

const CREDIT_COST = 10;
const MODEL_ID = "fal-ai/flux/dev";

/**
 * POST /api/group-photo
 *
 * Generates a group photo using Fal.ai FLUX Dev (high-quality model).
 * - 10 Credits per generation.
 * - PRO TIER LOCKOUT: Returns 403 Forbidden if user has never purchased
 *   credits (paidCredits == 0), regardless of free trial balance.
 * - Deducts credits inside a prisma.$transaction (atomic rollback on failure).
 */
export async function POST(request: Request) {
  try {
    // ── Layer 1: Auth ──────────────────────────────────────────────────
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // ── Parse request body ─────────────────────────────────────────────
    const body = await request.json();
    const { prompt, image_size } = body;

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    // ── Layer 2: Pro Tier Lockout ──────────────────────────────────────
    // This is a premium tool. Users must have purchased credits at least
    // once (paidCredits > 0) to access it. Free trial credits alone are
    // insufficient.
    const profile = await prisma.profile.findUnique({
      where: { userId },
      select: { id: true, freeTrialCredits: true, paidCredits: true },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404 }
      );
    }

    if ((profile.paidCredits ?? 0) <= 0) {
      return NextResponse.json(
        {
          error:
            "Pro Tier feature. Please purchase credits to unlock Group Photo.",
          code: "PRO_TIER_REQUIRED",
        },
        { status: 403 }
      );
    }

    // ── Layer 3: Credit check inside transaction ───────────────────────
    const result = await prisma.$transaction(async (tx) => {
      const freshProfile = await tx.profile.findUnique({
        where: { userId },
        select: { id: true, freeTrialCredits: true, paidCredits: true },
      });

      if (!freshProfile) {
        throw new Error("PROFILE_NOT_FOUND");
      }

      const totalCredits =
        (freshProfile.freeTrialCredits ?? 0) + (freshProfile.paidCredits ?? 0);

      if (totalCredits < CREDIT_COST) {
        throw new Error("INSUFFICIENT_CREDITS");
      }

      // ── Deduct credits (freeTrialCredits first, then paidCredits) ──
      let remainingToDeduct = CREDIT_COST;
      let freeDeduct = 0;
      let paidDeduct = 0;

      if (freshProfile.freeTrialCredits >= remainingToDeduct) {
        freeDeduct = remainingToDeduct;
      } else {
        freeDeduct = freshProfile.freeTrialCredits;
        remainingToDeduct -= freshProfile.freeTrialCredits;
        paidDeduct = remainingToDeduct;
      }

      await tx.profile.update({
        where: { id: freshProfile.id },
        data: {
          freeTrialCredits: { decrement: freeDeduct },
          paidCredits: { decrement: paidDeduct },
        },
      });

      // ── Execute Fal.ai generation ──────────────────────────────────
      const generationResult = await generateWithFal({
        prompt: prompt.trim(),
        image_size: image_size || "landscape_4_3",
      });

      if (generationResult.status === "error" || !generationResult.imageUrl) {
        // Rollback: restore deducted credits
        await tx.profile.update({
          where: { id: freshProfile.id },
          data: {
            freeTrialCredits: { increment: freeDeduct },
            paidCredits: { increment: paidDeduct },
          },
        });

        throw new Error(generationResult.error || "Generation failed");
      }

      // ── Log generation ─────────────────────────────────────────────
      const groupPhoto = await tx.groupPhoto.create({
        data: {
          profileId: freshProfile.id,
          inputImage: "",
          resultImage: generationResult.imageUrl,
          prompt: prompt.trim(),
          status: "completed",
          creditCost: CREDIT_COST,
        },
      });

      const updatedProfile = await tx.profile.findUnique({
        where: { id: freshProfile.id },
        select: { freeTrialCredits: true, paidCredits: true },
      });

      return {
        imageUrl: generationResult.imageUrl,
        id: groupPhoto.id,
        credits: {
          freeTrialCredits: updatedProfile?.freeTrialCredits ?? 0,
          paidCredits: updatedProfile?.paidCredits ?? 0,
        },
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";

    if (message === "PROFILE_NOT_FOUND") {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404 }
      );
    }

    if (message === "INSUFFICIENT_CREDITS") {
      return NextResponse.json(
        {
          error: "Insufficient credits. Please purchase more credits.",
          code: "INSUFFICIENT_CREDITS",
        },
        { status: 402 }
      );
    }

    console.error("[group-photo] Unexpected error", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}