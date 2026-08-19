"use client";

import { useState, useEffect, useCallback } from "react";
import WatermarkedImage from "@/components/ui/WatermarkedImage";

type GalleryItem = {
  id: string;
  resultImage: string | null;
  prompt: string | null;
  createdAt: string;
  tool: string;
};

type PublicGalleryProps = {
  /** Optional filter by tool name */
  tool?: string;
  /** Max items to display */
  limit?: number;
};

/**
 * PublicGallery — displays community sample outputs in a responsive grid.
 *
 * For non-paying users, images are rendered with a WatermarkedImage preview
 * that launches UpgradeModal on click or download attempt.
 */
export default function PublicGallery({ tool, limit = 12 }: PublicGalleryProps) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const fetchGallery = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (tool) params.set("tool", tool);
      params.set("limit", String(limit));
      params.set("public", "true");

      const response = await fetch(`/api/gallery?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setItems(data.items ?? []);
      } else {
        // Fallback to sample data if API not yet implemented
        setItems([]);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [tool, limit]);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  const handleImageClick = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setShowUpgradeModal(true);
  };

  const handleDownload = (e: React.MouseEvent, imageUrl: string) => {
    e.preventDefault();
    setSelectedImage(imageUrl);
    setShowUpgradeModal(true);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square animate-pulse rounded-lg bg-gray-800"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-8 text-center">
        <svg
          className="mx-auto h-12 w-12 text-gray-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <p className="mt-4 text-sm text-gray-400">
          No community samples yet. Be the first to share your creation!
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative overflow-hidden rounded-lg border border-gray-800 bg-gray-900 transition hover:border-gray-700"
          >
            {item.resultImage ? (
              <button
                type="button"
                onClick={() => handleImageClick(item.resultImage!)}
                className="w-full text-left"
              >
                <WatermarkedImage
                  src={item.resultImage}
                  alt={item.prompt ?? "Community sample"}
                  className="aspect-square"
                />
              </button>
            ) : (
              <div className="flex aspect-square items-center justify-center bg-gray-800">
                <span className="text-xs text-gray-600">No preview</span>
              </div>
            )}

            {/* Overlay on hover */}
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/60 via-transparent to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
              {item.prompt && (
                <p className="line-clamp-2 text-xs text-white/90">
                  {item.prompt}
                </p>
              )}
              <div className="mt-1 flex items-center justify-between">
                <span className="text-[10px] text-gray-400">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={(e) =>
                    item.resultImage && handleDownload(e, item.resultImage)
                  }
                  className="rounded bg-white/20 px-2 py-0.5 text-[10px] text-white backdrop-blur-sm transition hover:bg-white/30"
                >
                  Download
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-2xl">
            <div className="text-center">
              <svg
                className="mx-auto h-12 w-12 text-yellow-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              <h2 className="mt-4 text-xl font-bold text-white">
                🔒 Unlock Full Access
              </h2>
              <p className="mt-2 text-sm text-gray-400">
                Upgrade to Pro to view and download high-resolution images from
                the community gallery.
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(false)}
                  className="flex-1 rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-gray-800"
                >
                  Maybe Later
                </button>
                <a
                  href="/pricing"
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  Upgrade Now
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}