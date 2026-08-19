// Client-side device fingerprinting (anti-abuse: lets guest users retain a
// stable identity across sessions for free-trial-credit tracking, and helps
// detect trial-credit farming via repeated resets/incognito windows).

let cachedFingerprintPromise: Promise<string | null> | null = null;

export async function getVisitorFingerprint(): Promise<string | null> {
  // FingerprintJS relies on browser APIs; never run on the server.
  if (typeof window === "undefined") {
    return null;
  }

  if (!cachedFingerprintPromise) {
    cachedFingerprintPromise = (async () => {
      try {
        const FingerprintJS = (await import("@fingerprintjs/fingerprintjs"))
          .default;
        const agent = await FingerprintJS.load();
        const result = await agent.get();
        return result.visitorId;
      } catch (err) {
        console.error(
          "[fingerprint] Failed to compute visitor fingerprint",
          err
        );
        return null;
      }
    })();
  }

  return cachedFingerprintPromise;
}
