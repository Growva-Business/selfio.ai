/**
 * Fal.ai client wrapper for AI image generation.
 * Uses the `@fal-ai/serverless-client` SDK or fallback HTTP API.
 */

const FAL_API_BASE = "https://fal.run";

interface FalInput {
  prompt: string;
  image_size?: string;
  num_inference_steps?: number;
  guidance_scale?: number;
  seed?: number;
  [key: string]: unknown;
}

interface FalOutput {
  images?: Array<{ url: string; content_type?: string; width?: number; height?: number }>;
  detail?: string;
  [key: string]: unknown;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FalLog = any;

/**
 * Generate an image using Fal.ai's FLUX model.
 * Falls back to HTTP API if the SDK is unavailable.
 */
export async function generateWithFal(input: FalInput): Promise<{
  status: "success" | "error";
  imageUrl?: string;
  error?: string;
}> {
  const modelId = process.env.FAL_MODEL_ID || "fal-ai/flux/schnell";
  const apiKey = process.env.FAL_KEY;

  if (!apiKey) {
    console.warn("[fal] FAL_KEY not configured — returning placeholder");
    return {
      status: "error",
      error: "Fal.ai API key not configured",
    };
  }

  const payload = {
    prompt: input.prompt,
    image_size: input.image_size || "landscape_4_3",
    num_inference_steps: input.num_inference_steps ?? 4,
    guidance_scale: input.guidance_scale ?? 3.5,
    seed: input.seed ?? Math.floor(Math.random() * 100000),
  };

  try {
    // Try serverless client SDK first
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fal = await import("@fal-ai/serverless-client");
    fal.config({ credentials: apiKey });

    const result = (await fal.subscribe(modelId, {
      input: payload,
      logs: true,
      onQueueUpdate: (update: { status?: string; logs?: FalLog[] }) => {
        if (update.status === "IN_PROGRESS") {
          update.logs?.forEach((log: FalLog) => console.log("[fal]", log.message));
        }
      },
    })) as FalOutput;

    if (result.images && result.images.length > 0) {
      return {
        status: "success",
        imageUrl: result.images[0].url,
      };
    }

    return {
      status: "error",
      error: "No images returned from Fal.ai",
    };
  } catch (sdkError) {
    // Fallback: direct HTTP API call
    console.warn("[fal] SDK failed, falling back to HTTP API", sdkError);

    try {
      const response = await fetch(`${FAL_API_BASE}/${modelId}`, {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        return {
          status: "error",
          error: `Fal.ai HTTP ${response.status}: ${errorBody}`,
        };
      }

      const result = (await response.json()) as FalOutput;

      if (result.images && result.images.length > 0) {
        return {
          status: "success",
          imageUrl: result.images[0].url,
        };
      }

      return {
        status: "error",
        error: "No images returned from Fal.ai HTTP API",
      };
    } catch (httpError) {
      return {
        status: "error",
        error: httpError instanceof Error ? httpError.message : "Unknown Fal.ai error",
      };
    }
  }
}