"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";

const aspectRatios = [
  { value: "square_1_1", label: "1:1 Square" },
  { value: "landscape_4_3", label: "4:3 Landscape" },
  { value: "landscape_16_9", label: "16:9 Landscape" },
  { value: "portrait_3_4", label: "3:4 Portrait" },
  { value: "portrait_9_16", label: "9:16 Portrait" },
];

export default function AIPage() {
  const { data: session } = useSession();
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState("landscape_4_3");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [credits, setCredits] = useState<{ freeTrialCredits: number; paidCredits: number } | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          aspectRatio,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Generation failed");
        if (data.freeTrialCredits !== undefined) {
          setCredits(data);
        }
        return;
      }

      setGeneratedImage(data.imageUrl);
      setCredits(data.credits);
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Studio</h1>
        <p className="mt-1 text-gray-400">
          Generate stunning AI images with your creative prompts
        </p>
      </div>

      {/* Generation Form */}
      <form onSubmit={handleGenerate} className="space-y-4 rounded-xl border border-gray-800 bg-gray-900 p-6">
        {/* Prompt Input */}
        <div>
          <label htmlFor="prompt" className="mb-2 block text-sm font-medium text-gray-400">
            Prompt
          </label>
          <textarea
            id="prompt"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the image you want to generate..."
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            required
          />
        </div>

        {/* Aspect Ratio */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-400">
            Aspect Ratio
          </label>
          <div className="flex flex-wrap gap-2">
            {aspectRatios.map((ratio) => (
              <button
                key={ratio.value}
                type="button"
                onClick={() => setAspectRatio(ratio.value)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  aspectRatio === ratio.value
                    ? "bg-blue-600 text-white"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                }`}
              >
                {ratio.label}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button
          type="submit"
          disabled={isGenerating || !prompt.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generating...
            </>
          ) : (
            <>
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Generate Image
            </>
          )}
        </button>
      </form>

      {/* Error Display */}
      {error && (
        <div className="rounded-lg border border-red-800 bg-red-900/20 p-4 text-sm text-red-400">
          <p className="font-medium">Error</p>
          <p>{error}</p>
          {credits && credits.freeTrialCredits === 0 && credits.paidCredits === 0 && (
            <p className="mt-2">
              You have no credits remaining.{' '}
              <a href="/dashboard/billing" className="text-blue-400 underline hover:text-blue-300">
                Purchase more credits
              </a>
            </p>
          )}
        </div>
      )}

      {/* Generated Image */}
      {generatedImage && (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <h3 className="mb-3 text-sm font-medium text-gray-400">Generated Image</h3>
          <div className="overflow-hidden rounded-lg">
            <img
              src={generatedImage}
              alt="Generated result"
              className="w-full object-contain"
            />
          </div>
        </div>
      )}

      {/* Loading State */}
      {isGenerating && (
        <div className="flex items-center justify-center rounded-xl border border-gray-800 bg-gray-900 p-12">
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 animate-spin text-blue-500" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="mt-4 text-sm text-gray-400">Creating your masterpiece...</p>
          </div>
        </div>
      )}
    </div>
  );
}