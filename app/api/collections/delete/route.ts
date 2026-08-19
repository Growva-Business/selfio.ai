import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/collections/delete
 *
 * Delete a generation log entry.
 * Body: { id: string, type: "royal-portrait" | "magic-self" | ... }
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const { id, type } = body as { id: string; type: string };

    if (!id || !type) {
      return NextResponse.json({ error: "Missing id or type" }, { status: 400 });
    }

    // Verify the asset belongs to the current user
    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Delete from the appropriate model
    const modelMap: Record<string, () => Promise<unknown>> = {
      "royal-portrait": () =>
        prisma.royalPortrait.deleteMany({ where: { id, profileId: profile.id } }),
      "magic-self": () =>
        prisma.magicSelfArt.deleteMany({ where: { id, profileId: profile.id } }),
      "wedding-photo": () =>
        prisma.weddingPhoto.deleteMany({ where: { id, profileId: profile.id } }),
      "kid-to-adult": () =>
        prisma.kidToAdult.deleteMany({ where: { id, profileId: profile.id } }),
      "travel-studio": () =>
        prisma.travelStudio.deleteMany({ where: { id, profileId: profile.id } }),
      "fitness-simulation": () =>
        prisma.fitnessSimulation.deleteMany({ where: { id, profileId: profile.id } }),
      "group-photo": () =>
        prisma.groupPhoto.deleteMany({ where: { id, profileId: profile.id } }),
    };

    const deleter = modelMap[type];
    if (!deleter) {
      return NextResponse.json({ error: "Invalid asset type" }, { status: 400 });
    }

    const result = await deleter();

    return NextResponse.json({ success: true, deleted: result });
  } catch (error) {
    console.error("[collections/delete] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}