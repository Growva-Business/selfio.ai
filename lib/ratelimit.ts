// Anti-abuse IP rate limiting via Upstash Redis. Falls back to an
// always-allow no-op when Upstash env vars are not configured (e.g. local
// dev without a Redis instance), so the rest of the app keeps working.

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

let ratelimit: Ratelimit | null | undefined;

function getRatelimit(): Ratelimit | null {
  if (ratelimit !== undefined) return ratelimit;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token || url.includes("your-upstash")) {
    ratelimit = null;
    return ratelimit;
  }

  try {
    const redis = new Redis({ url, token });
    ratelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "60 s"),
      prefix: "selfio:ratelimit",
    });
  } catch (err) {
    console.error("[ratelimit] Failed to initialize Upstash client", err);
    ratelimit = null;
  }

  return ratelimit;
}

export async function checkRateLimit(key: string) {
  const limiter = getRatelimit();

  if (!limiter) {
    // Upstash not configured — allow all requests (dev-friendly default).
    return { success: true, remaining: 999 };
  }

  try {
    const result = await limiter.limit(key);
    return { success: result.success, remaining: result.remaining };
  } catch (err) {
    console.error(
      "[ratelimit] Upstash rate limit check failed, allowing request",
      err
    );
    return { success: true, remaining: 999 };
  }
}
