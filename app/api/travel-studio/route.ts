import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateWithFal } from "@/lib/fal";

export const runtime = "nodejs";

const CREDIT_COST = 3;
const MODEL_ID = "fal-ai/flux/schnell";

/**
 * POST /api/travel-studio
 *
 * Generates a travel-studio image using Fal.ai FLUX Schnell.
 * Deducts 3 credits inside a prisma.$transaction (atomic rollback on failure).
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
    const { prompt, destination, image_size } = body;

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    // ── Layer 2: Credit check inside transaction ───────────────────────
    const result = await prisma.$transaction(async (tx) => {
      const profile = await tx.profile.findUnique({
        where: { userId },
        select: { id: true, freeTrialCredits: true, paidCredits: true },
      });

      if (!profile) {
        throw new Error("PROFILE_NOT_FOUND");
      }

      const totalCredits =
        (profile.freeTrialCredits ?? 0) + (profile.paidCredits ?? 0);

      if (totalCredits < CREDIT_COST) {
        throw new Error("INSUFFICIENT_CREDITS");
      }

      // ── Deduct credits (freeTrialCredits first, then paidCredits) ──
      let remainingToDeduct = CREDIT_COST;
      let freeDeduct = 0;
      let paidDeduct = 0;

      if (profile.freeTrialCredits >= remainingToDeduct) {
        freeDeduct = remainingToDeduct;
      } else {
        freeDeduct = profile.freeTrialCredits;
        remainingToDeduct -= profile.freeTrialCredits;
        paidDeduct = remainingToDeduct;
      }

      await tx.profile.update({
        where: { id: profile.id },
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
          where: { id: profile.id },
          data: {
            freeTrialCredits: { increment: freeDeduct },
            paidCredits: { increment: paidDeduct },
          },
        });

        throw new Error(generationResult.error || "Generation failed");
      }

      // ── Log generation ─────────────────────────────────────────────
      const travelStudio = await tx.travelStudio.create({
        data: {
          profileId: profile.id,
          inputImage: "",
          resultImage: generationResult.imageUrl,
          prompt: prompt.trim(),
          destination: destination || "custom",
          modelName: MODEL_ID,
          status: "completed",
          creditCost: CREDIT_COST,
        },
      });

      const updatedProfile = await tx.profile.findUnique({
        where: { id: profile.id },
        select: { freeTrialCredits: true, paidCredits: true },
      });

      return {
        imageUrl: generationResult.imageUrl,
        id: travelStudio.id,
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
        { error: "Insufficient credits. Please purchase more credits." },
        { status: 402 }
      );
    }

    console.error("[travel-studio] Unexpected error", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}