"use client";

import { useState } from "react";

interface Asset {
  id: string;
  type: string;
  label: string;
  resultImage: string | null;
  prompt: string;
  createdAt: Date;
  creditCost: number;
  status: string;
}

interface CollectionsGalleryProps {
  assets: Asset[];
}

export function CollectionsGallery({ assets }: CollectionsGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Set<string>>(new Set());
  const [filteredAssets, setFilteredAssets] = useState<Asset[]>(assets);

  async function handleDownload(imageUrl: string, filename: string) {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${filename}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed", err);
    }
  }

  async function handleDelete(assetId: string) {
    setRemoving((prev) => new Set(prev).add(assetId));
    try {
      const response = await fetch("/api/collections/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: assetId, type: "royal-portrait" }),
      });

      if (response.ok) {
        setFilteredAssets((prev) => prev.filter((a) => a.id !== assetId));
      }
    } catch (err) {
      console.error("Delete failed", err);
    } finally {
      setRemoving((prev) => {
        const next = new Set(prev);
        next.delete(assetId);
        return next;
      });
    }
  }

  function formatDate(date: Date) {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  const typeColors: Record<string, string> = {
    "royal-portrait": "bg-purple-500/20 text-purple-400",
    "magic-self": "bg-pink-500/20 text-pink-400",
    "wedding-photo": "bg-rose-500/20 text-rose-400",
    "kid-to-adult": "bg-green-500/20 text-green-400",
    "travel-studio": "bg-cyan-500/20 text-cyan-400",
    "fitness-simulation": "bg-orange-500/20 text-orange-400",
    "group-photo": "bg-blue-500/20 text-blue-400",
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredAssets.map((asset) => (
          <div
            key={asset.id}
            className={`group relative overflow-hidden rounded-xl border border-gray-800 bg-gray-900 transition hover:border-gray-700 ${
              removing.has(asset.id) ? "opacity-50" : ""
            }`}
          >
            <div
              className="relative aspect-square cursor-pointer overflow-hidden"
              onClick={() => setSelectedImage(asset.resultImage)}
            >
              {asset.resultImage ? (
                <img
                  src={asset.resultImage}
                  alt={asset.prompt || "Generated image"}
                  className="h-full w-full object-cover transition group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-gray-800">
                  <span className="text-gray-500">No image</span>
                </div>
              )}

              {asset.status !== "completed" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                  <span className="rounded-full bg-yellow-500/20 px-3 py-1 text-sm text-yellow-400">
                    {asset.status}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2 p-3">
              <div className="flex items-center justify-between">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    typeColors[asset.type] || "bg-gray-500/20 text-gray-400"
                  }`}
                >
                  {asset.label}
                </span>
                <span className="text-xs text-gray-500">{formatDate(asset.createdAt)}</span>
              </div>

              {asset.prompt && (
                <p className="line-clamp-2 text-xs text-gray-400">{asset.prompt}</p>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-gray-600">{asset.creditCost} credit</span>

                <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                  {asset.resultImage && (
                    <button
                      onClick={() => handleDownload(asset.resultImage!, `selfio-${asset.id}`)}
                      className="rounded-md bg-gray-800 p-1.5 text-gray-400 transition hover:bg-gray-700 hover:text-white"
                      title="Download"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(asset.id)}
                    className="rounded-md bg-gray-800 p-1.5 text-gray-400 transition hover:bg-red-700 hover:text-red-300"
                    title="Delete"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute right-4 top-4 rounded-full bg-gray-800 p-2 text-white transition hover:bg-gray-700"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={selectedImage}
            alt="Full size preview"
            className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}