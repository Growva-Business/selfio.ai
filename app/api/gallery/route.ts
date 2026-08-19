import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type ToolMapping = {
  model: string;
  items: unknown[];
};

const TOOL_MODELS = [
  "royalPortrait",
  "magicSelfArt",
  "weddingPhoto",
  "kidToAdult",
  "travelStudio",
  "fitnessSimulation",
  "groupPhoto",
] as const;

/**
 * GET /api/gallery
 *
 * Returns community sample outputs across all tools for the public gallery.
 * Query params:
 *   - tool: filter by specific tool name (e.g. "travel-studio")
 *   - limit: max items to return (default 12)
 *   - public: if "true", returns only completed items
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const toolFilter = searchParams.get("tool");
    const limit = Math.min(Number(searchParams.get("limit")) || 12, 50);

    // Build a union of all completed generation records across tools
    const items: Array<{
      id: string;
      resultImage: string | null;
      prompt: string | null;
      createdAt: Date;
      tool: string;
    }> = [];

    const modelsToQuery = toolFilter
      ? TOOL_MODELS.filter((m) => m.toLowerCase().includes(toolFilter.replace("-", "").toLowerCase()))
      : [...TOOL_MODELS];

    // If specific tool filter didn't match any model, default to all
    if (modelsToQuery.length === 0) {
      modelsToQuery.push(...TOOL_MODELS);
    }

    for (const model of modelsToQuery) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const records = await (prisma as any)[model].findMany({
          where: {
            resultImage: { not: null },
            status: "completed",
          },
          orderBy: { createdAt: "desc" },
          take: limit,
          select: {
            id: true,
            resultImage: true,
            prompt: true,
            createdAt: true,
          },
        });

        for (const record of records) {
          items.push({
            ...record,
            tool: model,
            createdAt: record.createdAt,
          });
        }
      } catch {
        // Skip models that don't exist or have errors
        continue;
      }
    }

    // Sort by newest first and limit
    items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const sliced = items.slice(0, limit);

    return NextResponse.json({
      items: sliced.map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
      })),
      total: sliced.length,
    });
  } catch (error) {
    console.error("[gallery] Error fetching gallery items", error);
    return NextResponse.json(
      { error: "Failed to fetch gallery items" },
      { status: 500 }
    );
  }
}