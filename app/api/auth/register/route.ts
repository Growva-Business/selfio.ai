import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/ratelimit";
import { getClientCountry, getClientIp, isDisposableEmail } from "@/lib/security";

/**
 * Guest / anonymous registration endpoint.
 *
 * Called from the client (after computing a device fingerprint via
 * `getVisitorFingerprint()`) to provision a `Profile` for users who have
 * not signed in yet, so they can redeem their 2 free trial credits.
 *
 * Anti-abuse checks:
 *  - IP-based rate limiting (prevents scripted trial-credit farming).
 *  - Disposable email domain blocking (if an email is supplied).
 *  - IP + country + fingerprint are logged/persisted for auditing.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { fingerprint, email } = body as {
      fingerprint?: string;
      email?: string;
    };

    if (!fingerprint || typeof fingerprint !== "string") {
      return NextResponse.json(
        { error: "Missing device fingerprint" },
        { status: 400 }
      );
    }

    const ip = getClientIp(request.headers) ?? "unknown";
    const country = getClientCountry(request.headers);

    // Anti-abuse: rate-limit registrations per IP.
    const rate = await checkRateLimit(`register:${ip}`);
    if (!rate.success) {
      console.warn(`[register] Rate limit exceeded for ip=${ip}`);
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429 }
      );
    }

    // Anti-abuse: block disposable email domains.
    if (email && isDisposableEmail(email)) {
      console.warn(
        `[register] Blocked disposable email during registration: ${email} ip=${ip}`
      );
      return NextResponse.json(
        { error: "Disposable email addresses are not allowed." },
        { status: 400 }
      );
    }

    // Upsert by device fingerprint so returning guests keep their existing
    // credit balance instead of being re-granted free trial credits.
    const profile = await prisma.profile.upsert({
      where: { deviceFingerprint: fingerprint },
      update: {
        ipAddress: ip,
        countryCode: country ?? undefined,
      },
      create: {
        deviceFingerprint: fingerprint,
        ipAddress: ip,
        countryCode: country ?? undefined,
        freeTrialCredits: 2,
        paidCredits: 0,
      },
    });

    console.info(
      `[register] Guest profile provisioned id=${profile.id} fingerprint=${fingerprint} ip=${ip} country=${
        country ?? "unknown"
      }`
    );

    return NextResponse.json({
      profileId: profile.id,
      freeTrialCredits: profile.freeTrialCredits,
      paidCredits: profile.paidCredits,
    });
  } catch (err) {
    console.error("[register] Failed to provision guest profile", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
