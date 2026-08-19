import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CollectionsGallery } from "@/components/collections/CollectionsGallery";

export default async function CollectionsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-400">Sign in to view your saved assets.</p>
      </div>
    );
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!profile) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-400">No profile found.</p>
      </div>
    );
  }

  // Fetch all generation logs from all 7 models
  const [royalPortraits, magicSelfArts, weddingPhotos, kidToAdults, travelStudios, fitnessSimulations, groupPhotos] =
    await Promise.all([
      prisma.royalPortrait.findMany({
        where: { profileId: profile.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.magicSelfArt.findMany({
        where: { profileId: profile.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.weddingPhoto.findMany({
        where: { profileId: profile.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.kidToAdult.findMany({
        where: { profileId: profile.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.travelStudio.findMany({
        where: { profileId: profile.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.fitnessSimulation.findMany({
        where: { profileId: profile.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.groupPhoto.findMany({
        where: { profileId: profile.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

  // Map all generation logs to a unified format
  const assets = [
    ...royalPortraits.map((r) => ({
      id: r.id,
      type: "royal-portrait" as const,
      label: "Royal Portrait",
      resultImage: r.resultImage,
      prompt: r.prompt || "",
      createdAt: r.createdAt,
      creditCost: r.creditCost,
      status: r.status,
    })),
    ...magicSelfArts.map((m) => ({
      id: m.id,
      type: "magic-self" as const,
      label: "Magic Self Art",
      resultImage: m.resultImage,
      prompt: m.prompt || "",
      createdAt: m.createdAt,
      creditCost: m.creditCost,
      status: m.status,
    })),
    ...weddingPhotos.map((w) => ({
      id: w.id,
      type: "wedding-photo" as const,
      label: "Wedding Photo",
      resultImage: w.resultImage,
      prompt: w.prompt || "",
      createdAt: w.createdAt,
      creditCost: w.creditCost,
      status: w.status,
    })),
    ...kidToAdults.map((k) => ({
      id: k.id,
      type: "kid-to-adult" as const,
      label: "Kid to Adult",
      resultImage: k.resultImage,
      prompt: k.prompt || "",
      createdAt: k.createdAt,
      creditCost: k.creditCost,
      status: k.status,
    })),
    ...travelStudios.map((t) => ({
      id: t.id,
      type: "travel-studio" as const,
      label: "Travel Studio",
      resultImage: t.resultImage,
      prompt: t.prompt || "",
      createdAt: t.createdAt,
      creditCost: t.creditCost,
      status: t.status,
    })),
    ...fitnessSimulations.map((f) => ({
      id: f.id,
      type: "fitness-simulation" as const,
      label: "Fitness Simulation",
      resultImage: f.resultImage,
      prompt: f.prompt || "",
      createdAt: f.createdAt,
      creditCost: f.creditCost,
      status: f.status,
    })),
    ...groupPhotos.map((g) => ({
      id: g.id,
      type: "group-photo" as const,
      label: "Group Photo",
      resultImage: g.resultImage,
      prompt: g.prompt || "",
      createdAt: g.createdAt,
      creditCost: g.creditCost,
      status: g.status,
    })),
  ]
    .filter((a) => a.resultImage)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Saved Assets</h1>
        <p className="mt-1 text-gray-400">
          {assets.length} generated asset{assets.length !== 1 ? "s" : ""}
        </p>
      </div>

      {assets.length === 0 ? (
        <div className="flex min-h-[40vh] items-center justify-center rounded-xl border border-gray-800 bg-gray-900">
          <div className="text-center">
            <p className="text-4xl">🎨</p>
            <p className="mt-4 text-lg font-medium text-gray-300">No generations yet</p>
            <p className="mt-1 text-sm text-gray-500">
              Head to the{" "}
              <a href="/dashboard" className="text-blue-500 hover:text-blue-400">
                AI Studio
              </a>{" "}
              to create your first image.
            </p>
          </div>
        </div>
      ) : (
        <CollectionsGallery assets={assets} />
      )}
    </div>
  );
}