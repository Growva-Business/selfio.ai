// Anti-abuse helpers: disposable email domain blocking + IP/country extraction
// from request headers, used during registration / sign-up flows.

import disposableDomains from "disposable-email-domains";
import wildcardDomains from "disposable-email-domains/wildcard.json";

const disposableDomainSet = new Set<string>(disposableDomains as string[]);
const wildcardDomainList: string[] = wildcardDomains as string[];

/**
 * Returns true if the given email address belongs to a known disposable /
 * temporary email provider (e.g. mailinator.com, 10mail.org, *.33mail.com).
 */
export function isDisposableEmail(email?: string | null): boolean {
  if (!email) return false;

  const domain = email.split("@")[1]?.toLowerCase().trim();
  if (!domain) return false;

  if (disposableDomainSet.has(domain)) return true;

  return wildcardDomainList.some(
    (wildcard) => domain === wildcard || domain.endsWith(`.${wildcard}`)
  );
}

/**
 * Extracts the originating client IP address from standard proxy headers.
 * Works with both the Web `Headers` API (App Router) and plain header maps.
 */
export function getClientIp(headersList: Headers): string | null {
  const forwardedFor = headersList.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || null;
  }

  const realIp = headersList.get("x-real-ip");
  if (realIp) return realIp.trim();

  const cfConnectingIp = headersList.get("cf-connecting-ip");
  if (cfConnectingIp) return cfConnectingIp.trim();

  return null;
}

/**
 * Best-effort country code lookup from CDN/proxy-provided geo headers
 * (Vercel, Cloudflare). Returns null if unavailable.
 */
export function getClientCountry(headersList: Headers): string | null {
  return (
    headersList.get("x-vercel-ip-country") ||
    headersList.get("cf-ipcountry") ||
    null
  );
}
