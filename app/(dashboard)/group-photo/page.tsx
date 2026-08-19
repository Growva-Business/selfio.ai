"use client";

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import FaceDropzone from "@/components/ui/FaceDropzone";
import InsufficientCreditModal from "@/components/modals/InsufficientCreditModal";

export default function GroupPhotoPage() {
  const { data: session } = useSession();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
  }, []);

  const hasPaidCredits = (session?.user?.paidCredits ?? 0) > 0;

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;

    // Client-side Pro Tier check
    if (!hasPaidCredits) {
      setShowUpgradeModal(true);
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const response = await fetch("/api/group-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          image_size: "landscape_4_3",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 403) {
          setShowUpgradeModal(true);
        } else if (response.status === 402) {
          setShowCreditModal(true);
        }
        setError(data.error || "Generation failed");
        return;
      }

      setGeneratedImage(data.imageUrl);
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  const totalCredits =
    (session?.user?.freeTrialCredits ?? 0) + (session?.user?.paidCredits ?? 0);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Group Photo</h1>
        <p className="mt-1 text-gray-400">
          Create stunning group photos with everyone together
        </p>
        <div className="mt-2 flex items-center gap-2">
          <span className="rounded-full bg-purple-900/40 px-3 py-1 text-xs font-medium text-purple-400">
            10 Credits · PRO TIER
          </span>
          <span className="text-sm text-gray-500">
            Balance: {totalCredits} credits
          </span>
        </div>
      </div>

      {/* Pro Tier Lock Overlay */}
      {!hasPaidCredits && (
        <div className="relative rounded-xl border border-purple-800 bg-purple-900/20 p-6">
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-gray-950/60 backdrop-blur-sm">
            <div className="text-center">
              <svg
                className="mx-auto h-12 w-12 text-purple-400"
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
              <h3 className="mt-4 text-lg font-semibold text-white">PRO TIER FEATURE</h3>
              <p className="mt-2 text-sm text-gray-400">
                Upgrade to Pro to unlock the Group Photo generator
              </p>
              <button
                type="button"
                onClick={() => setShowUpgradeModal(true)}
                className="mt-4 rounded-lg bg-purple-600 px-6 py-2 font-medium text-white transition hover:bg-purple-700"
              >
                Upgrade Now
              </button>
            </div>
          </div>

          {/* Blurred preview of the form */}
          <div className="pointer-events-none select-none space-y-4 opacity-30">
            <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
              <p className="text-sm text-gray-400">Your Photo</p>
              <div className="mt-2 h-20 rounded-lg border border-dashed border-gray-600" />
            </div>
            <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
              <p className="text-sm text-gray-400">Scene Description</p>
              <div className="mt-2 h-16 rounded-lg bg-gray-700" />
            </div>
            <div className="rounded-lg bg-gray-700 p-3 text-center text-sm text-gray-500">
              Generate Group Photo
            </div>
          </div>
        </div>
      )}

      {/* Generation Form (visible only for paid users) */}
      {hasPaidCredits && (
        <form
          onSubmit={handleGenerate}
          className="space-y-4 rounded-xl border border-gray-800 bg-gray-900 p-6"
        >
          {/* Face Upload */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-400">
              Your Photo (optional)
            </label>
            <FaceDropzone onFileSelect={handleFileSelect} />
          </div>

          {/* Prompt Input */}
          <div>
            <label
              htmlFor="prompt"
              className="mb-2 block text-sm font-medium text-gray-400"
            >
              Group Photo Description
            </label>
            <textarea
              id="prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the group photo — e.g., 'A family of four standing in front of the Eiffel Tower, smiling, sunny day...'"
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              required
            />
          </div>

          {/* Generate Button */}
          <button
            type="submit"
            disabled={isGenerating || !prompt.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 px-6 py-3 font-medium text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <svg
                  className="h-5 w-5 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Generating...
              </>
            ) : (
              <>
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                Generate Group Photo
              </>
            )}
          </button>
        </form>
      )}

      {/* Error Display */}
      {error && (
        <div className="rounded-lg border border-red-800 bg-red-900/20 p-4 text-sm text-red-400">
          <p className="font-medium">Error</p>
          <p>{error}</p>
        </div>
      )}

      {/* Generated Image */}
      {generatedImage && (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <h3 className="mb-3 text-sm font-medium text-gray-400">
            Your Group Photo
          </h3>
          <div className="overflow-hidden rounded-lg">
            <img
              src={generatedImage}
              alt="Generated group photo"
              className="w-full object-contain"
            />
          </div>
        </div>
      )}

      {/* Loading State */}
      {isGenerating && (
        <div className="flex items-center justify-center rounded-xl border border-gray-800 bg-gray-900 p-12">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 animate-spin text-purple-500"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <p className="mt-4 text-sm text-gray-400">
              Creating your group photo...
            </p>
          </div>
        </div>
      )}

      {/* Insufficient Credit Modal */}
      <InsufficientCreditModal
        open={showCreditModal}
        onClose={() => setShowCreditModal(false)}
      />

      {/* Upgrade Modal (Pro Tier overlay) */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="mx-4 w-full max-w-md rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-2xl">
            <div className="text-center">
              <svg
                className="mx-auto h-16 w-16 text-purple-400"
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
                👑 Unlock Pro Tier
              </h2>
              <p className="mt-2 text-sm text-gray-400">
                Group Photo is a premium feature. Upgrade to Pro for just
                {" "}
                <span className="font-semibold text-white">340 PKR</span> and
                get 100 credits plus access to all Pro tools.
              </p>
              <div className="mt-4 space-y-2 text-left text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 flex-shrink-0 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Group Photo Generator
                </div>
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 flex-shrink-0 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  100 Credits
                </div>
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 flex-shrink-0 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  All Pro Tools Unlocked
                </div>
              </div>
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
                  className="flex-1 rounded-lg bg-purple-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-purple-700"
                >
                  Upgrade Now
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}