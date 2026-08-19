"use client";

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import FaceDropzone from "@/components/ui/FaceDropzone";
import InsufficientCreditModal from "@/components/modals/InsufficientCreditModal";

const fitnessGoals = [
  { value: "muscle_gain", label: "Muscle Gain" },
  { value: "weight_loss", label: "Weight Loss" },
  { value: "toned", label: "Toned / Athletic" },
  { value: "bodybuilding", label: "Bodybuilding" },
  { value: "yoga", label: "Yoga / Flexibility" },
  { value: "general_fitness", label: "General Fitness" },
];

export default function FitnessPage() {
  const { data: session } = useSession();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState("");
  const [goal, setGoal] = useState("general_fitness");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCreditModal, setShowCreditModal] = useState(false);

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
  }, []);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const response = await fetch("/api/fitness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          goal,
          image_size: "portrait_3_4",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 402) {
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
        <h1 className="text-2xl font-bold">Fitness Transformation</h1>
        <p className="mt-1 text-gray-400">
          Visualize your fitness journey with AI-powered body simulations
        </p>
        <div className="mt-2 flex items-center gap-2">
          <span className="rounded-full bg-blue-900/40 px-3 py-1 text-xs font-medium text-blue-400">
            3 Credits
          </span>
          <span className="text-sm text-gray-500">
            Balance: {totalCredits} credits
          </span>
        </div>
      </div>

      {/* Generation Form */}
      <form onSubmit={handleGenerate} className="space-y-4 rounded-xl border border-gray-800 bg-gray-900 p-6">
        {/* Face Upload */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-400">
            Your Photo (optional)
          </label>
          <FaceDropzone onFileSelect={handleFileSelect} />
        </div>

        {/* Fitness Goal Select */}
        <div>
          <label htmlFor="goal" className="mb-2 block text-sm font-medium text-gray-400">
            Fitness Goal
          </label>
          <select
            id="goal"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {fitnessGoals.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        {/* Prompt Input */}
        <div>
          <label htmlFor="prompt" className="mb-2 block text-sm font-medium text-gray-400">
            Transformation Description
          </label>
          <textarea
            id="prompt"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your transformation goal — e.g., 'A muscular athletic build with visible abs, broad shoulders, and a confident posture...'"
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            required
          />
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
              Generate Fitness Image
            </>
          )}
        </button>
      </form>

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
          <h3 className="mb-3 text-sm font-medium text-gray-400">Your Transformation</h3>
          <div className="overflow-hidden rounded-lg">
            <img
              src={generatedImage}
              alt="Generated fitness transformation"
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
            <p className="mt-4 text-sm text-gray-400">Creating your fitness transformation...</p>
          </div>
        </div>
      )}

      {/* Insufficient Credit Modal */}
      <InsufficientCreditModal
        open={showCreditModal}
        onClose={() => setShowCreditModal(false)}
      />
    </div>
  );
}