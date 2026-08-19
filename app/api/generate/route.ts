import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateWithFal } from "@/lib/fal";
import { checkRateLimit } from "@/lib/ratelimit";

export const runtime = "nodejs";

/**
 * POST /api/generate
 *
 * AI image generation endpoint with three-layer protection:
 * 1. Auth check (session required)
 * 2. Rate limit check (Upstash Redis sliding window, 5 req/min per user)
 * 3. Credit deduction (atomic DB update)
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

    // ── Layer 2: Rate limit ────────────────────────────────────────────
    const rateLimitResult = await checkRateLimit(`generate:${userId}`);
    if (!rateLimitResult.success) {
      return NextResponse.json(
        {
          error: "Too many requests. Please wait before generating again.",
          remaining: rateLimitResult.remaining,
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Remaining": String(rateLimitResult.remaining),
          },
        }
      );
    }

    // ── Parse request body ─────────────────────────────────────────────
    const body = await request.json();
    const { prompt, image_size, aspectRatio, model } = body;

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    // ── Layer 3: Credit check ──────────────────────────────────────────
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

    const totalCredits = (profile.freeTrialCredits ?? 0) + (profile.paidCredits ?? 0);
    if (totalCredits <= 0) {
      return NextResponse.json(
        {
          error: "No credits remaining. Please purchase more credits.",
          freeTrialCredits: profile.freeTrialCredits,
          paidCredits: profile.paidCredits,
        },
        { status: 402 }
      );
    }

    // ── Execute Fal.ai generation ──────────────────────────────────────
    const generationResult = await generateWithFal({
      prompt: prompt.trim(),
      image_size: image_size || aspectRatio || "landscape_4_3",
    });

    if (generationResult.status === "error" || !generationResult.imageUrl) {
      return NextResponse.json(
        { error: generationResult.error || "Generation failed" },
        { status: 500 }
      );
    }

    // ── Atomic credit deduction ────────────────────────────────────────
    // Deduct from freeTrialCredits first, then paidCredits
    const deduction = await prisma.profile.update({
      where: { id: profile.id },
      data: {
        freeTrialCredits:
          profile.freeTrialCredits > 0
            ? { decrement: 1 }
            : undefined,
        paidCredits:
          profile.freeTrialCredits <= 0 && profile.paidCredits > 0
            ? { decrement: 1 }
            : undefined,
      },
      select: {
        freeTrialCredits: true,
        paidCredits: true,
      },
    });

    // ── Log generation ─────────────────────────────────────────────────
    // Determine the model name from the request or default
    const modelName = model || "fal-ai/flux/schnell";

    // Log to the appropriate generation log model based on the model name
    // For now, we use a generic logging approach
    await prisma.royalPortrait.create({
      data: {
        profileId: profile.id,
        inputImage: "",
        resultImage: generationResult.imageUrl,
        styleName: modelName,
        aspectRatio: image_size || aspectRatio || "landscape_4_3",
        prompt: prompt.trim(),
        status: "completed",
        creditCost: 1,
      },
    });

    console.info(
      `[generate] Success userId=${userId} credits=${deduction.freeTrialCredits} free + ${deduction.paidCredits} paid`
    );

    return NextResponse.json({
      imageUrl: generationResult.imageUrl,
      credits: {
        freeTrialCredits: deduction.freeTrialCredits,
        paidCredits: deduction.paidCredits,
      },
    });
  } catch (error) {
    console.error("[generate] Unexpected error", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}