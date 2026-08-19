# Selfio.ai — Project Tree & Status Audit

> Generated: 2026-08-19 · Scope: `app/`, `components/`, `lib/`, `prisma/`, `temp-repos/`
> Excluded: `node_modules`, `.next`, `.git`, `legacy-src/`, `.cursor/`

---

## 1. Project Directory Tree

### Root (`e:\selfio.ai_project`)

```
selfio.ai_project/
├── .clinerules
├── .env.local                      # only env file present (no .env / .env.example)
├── .gitignore
├── AGENTS.md
├── CLAUDE.md
├── PROJECT_TREE_AUDIT.md           # this file
├── app/                            # active Next.js App Router
├── components/
├── lib/
├── prisma/
├── public/
├── temp-repos/                     # 6 cloned template subrepos (reference only)
├── types/
├── middleware.ts                   # pass-through stub
├── prisma.config.ts
├── package.json
├── package-lock.json
├── next.config.mjs
├── postcss.config.mjs
├── eslint.config.mjs
├── tailwind.config.js
├── tsconfig.json
├── next-env.d.ts
├── jsconfig.json
├── README.md
├── progress.md
├── TASKS.md
└── legacy-src/                     # archived legacy code (reference only)
```

### `app/` — Routes & Root Layout

```
app/
├── layout.tsx                       # root layout (server-hydrated AuthProvider)
├── page.tsx                         # landing page
├── globals.css
├── favicon.ico
├── (auth)/
│   ├── login/page.tsx               # /login
│   └── signup/page.tsx              # /signup
├── (dashboard)/
│   ├── layout.tsx                   # dashboard shell (session + credit fetch)
│   ├── page.tsx                     # /dashboard — AI Studio (implemented)
│   ├── royal-portrait/page.tsx      # /dashboard/royal-portrait — PLACEHOLDER
│   ├── magic-self/page.tsx          # /dashboard/magic-self — PLACEHOLDER
│   ├── wedding-photo/page.tsx       # /dashboard/wedding-photo — PLACEHOLDER
│   ├── kid-to-adult/page.tsx        # /dashboard/kid-to-adult — PLACEHOLDER
│   ├── travel-studio/page.tsx       # /dashboard/travel-studio — implemented
│   ├── fitness/page.tsx             # /dashboard/fitness — implemented
│   ├── group-photo/page.tsx         # /dashboard/group-photo — implemented (Pro tier lock)
│   ├── collections/page.tsx         # /dashboard/collections — implemented
│   ├── billing/page.tsx             # /dashboard/billing — implemented
│   ├── pricing/page.tsx             # /dashboard/pricing — PLACEHOLDER
│   └── admin/receipts/page.tsx      # /dashboard/admin/receipts — PLACEHOLDER
└── api/
    ├── auth/
    │   ├── [...nextauth]/route.ts       # NextAuth handler
    │   ├── register/route.ts            # guest/anonymous registration (implemented)
    │   └── verify-whatsapp-redirect/route.ts  # PLACEHOLDER
    ├── billing/receipt/route.ts         # manual receipt submission (implemented)
    ├── collections/delete/route.ts      # asset delete (implemented)
    ├── fitness/route.ts                 # fitness generation (implemented)
    ├── gallery/route.ts                 # public gallery feed (implemented)
    ├── generate/route.ts                # AI Studio generation (implemented)
    ├── group-photo/route.ts             # group photo generation (implemented)
    ├── kid-to-adult/route.ts            # PLACEHOLDER
    ├── magic-self/route.ts              # PLACEHOLDER
    ├── receipts/upload/route.ts         # PLACEHOLDER
    ├── reward/share/route.ts            # PLACEHOLDER
    ├── rewards/whatsapp/route.ts        # WhatsApp share reward (implemented)
    ├── royal-portrait/route.ts          # PLACEHOLDER
    ├── travel-studio/route.ts           # travel generation (implemented)
    ├── wedding-photo/route.ts           # PLACEHOLDER
    └── webhooks/
        ├── 2checkout/route.ts           # PLACEHOLDER
        ├── safepay/route.ts             # PLACEHOLDER
        └── whatsapp/route.ts            # PLACEHOLDER
```

### `components/`

```
components/
├── billing/
│   ├── BillingPlans.tsx
│   ├── ReceiptHistory.tsx
│   └── ReceiptUpload.tsx
├── checkout/
│   └── UpgradeModal.tsx
├── collections/
│   └── CollectionsGallery.tsx
├── dashboard/
│   ├── DashboardHeader.tsx
│   └── DashboardSidebar.tsx
├── gallery/
│   └── PublicGallery.tsx
├── modals/
│   └── InsufficientCreditModal.tsx
├── providers/
│   └── SessionProvider.tsx
├── rewards/
│   └── WhatsAppShare.tsx
└── ui/
    ├── BeforeAfterSlider.tsx
    ├── FaceDropzone.tsx
    ├── HeaderCurrencyToggle.tsx
    ├── Sidebar.tsx
    └── WatermarkedImage.tsx
```

### `lib/`

```
lib/
├── auth.config.ts      # edge-compatible AuthOptions (Google provider, jwt strategy)
├── auth.ts             # full AuthOptions: PrismaAdapter + anti-abuse callbacks
├── fal.ts              # Fal.ai client wrapper (SDK-first, HTTP fallback)
├── fingerprint.ts      # device fingerprint helper
├── prisma.ts           # PrismaClient + PrismaPg adapter singleton
├── ratelimit.ts        # Upstash Redis sliding-window rate limiter
├── security.ts         # isDisposableEmail, getClientIp, getClientCountry
├── session.ts          # getSession / getCurrentUser / getCurrentProfile / requireUser
└── supabase.ts         # Supabase client (receipt storage)
```

### `prisma/`

```
prisma/
└── schema.prisma       # PostgreSQL schema (7 tool models + Profile + PaymentReceipt + NextAuth)
```

### `temp-repos/` (cloned template subrepos — reference only, do not modify)

```
temp-repos/
├── magicself-ai/                    # MagicSelf AI
├── ai-wedding-photo/                # AI Wedding Photo
├── ai-kid-to-adult-prediction/      # AI Kid-to-Adult
├── ai-travel-studio/                # AI Travel Studio
├── ai-fitness-body-simulator/       # AI Fitness
└── ai-group-photo/                  # AI Group Photo
```

Each subrepo follows the same structure: `src/app/`, `src/components/`, `src/lib/`, `prisma/`, `public/`.
> ⚠️ **`ai-royal-portrait` is NOT in `temp-repos/`** — the root project itself is the Royal Portrait / AI Studio app (`package.json` → `"name": "ai-royal-portrait"`).

---

## 2. File & Route Checklist Verification

### Core Files

| Core file | Exists? | Status |
|---|---|---|
| `prisma/schema.prisma` | Yes | Postgres schema: User/Account/Session/VerificationToken, Profile (credits), PaymentReceipt, + 7 tool models |
| `lib/auth.ts` | Yes | PrismaAdapter + GoogleProvider, JWT strategy, anti-abuse signIn callback, createUser auto-provisions Profile (2 free credits) |
| `lib/prisma.ts` | Yes | PrismaClient + @prisma/adapter-pg Pool singleton |
| `lib/fal.ts` | Yes | generateWithFal() — SDK-first (@fal-ai/serverless-client), HTTP fallback, default fal-ai/flux/schnell |
| `lib/ratelimit.ts` | Yes | Upstash sliding window (5 req/60s), no-op fallback when Redis unconfigured |
| `lib/session.ts` | Yes | getSession, getCurrentUser, getCurrentProfile, requireUser |

### Dashboard Routes under `app/(dashboard)/`

| Route | Page | Status |
|---|---|---|
| `/dashboard` | `page.tsx` | AI Studio — implemented |
| `/dashboard/royal-portrait` | `royal-portrait/page.tsx` | Placeholder |
| `/dashboard/magic-self` | `magic-self/page.tsx` | Placeholder |
| `/dashboard/wedding-photo` | `wedding-photo/page.tsx` | Placeholder |
| `/dashboard/kid-to-adult` | `kid-to-adult/page.tsx` | Placeholder |
| `/dashboard/travel-studio` | `travel-studio/page.tsx` | Implemented |
| `/dashboard/fitness` | `fitness/page.tsx` | Implemented |
| `/dashboard/group-photo` | `group-photo/page.tsx` | Implemented |
| `/dashboard/collections` | `collections/page.tsx` | Implemented |
| `/dashboard/billing` | `billing/page.tsx` | Implemented |
| `/dashboard/pricing` | `pricing/page.tsx` | Placeholder |
| `/dashboard/admin/receipts` | `admin/receipts/page.tsx` | Placeholder |
| (layout) | `layout.tsx` | Server component |

### API Routes under `app/api/`

| Endpoint | Status |
|---|---|
| `POST /api/auth/[...nextauth]` | NextAuth handler |
| `POST /api/auth/register` | Implemented — guest profile provisioning |
| `GET/POST /api/auth/verify-whatsapp-redirect` | Placeholder |
| `POST /api/billing/receipt` | Implemented — manual receipt creation |
| `POST /api/collections/delete` | Implemented — ownership-checked delete |
| `POST /api/fitness` | Implemented — Auth + tx deduction (3) + Fal.ai + rollback |
| `GET /api/gallery` | Implemented — union feed across 7 tool models |
| `POST /api/generate` | Implemented — Auth + Rate limit + credit check + Fal.ai |
| `POST /api/group-photo` | Implemented — Pro-tier 403 lockout + tx deduction (10) |
| `POST /api/kid-to-adult` | Placeholder |
| `POST /api/magic-self` | Placeholder |
| `POST /api/receipts/upload` | Placeholder |
| `POST /api/reward/share` | Placeholder |
| `POST /api/rewards/whatsapp` | Implemented — daily reward +1 credit |
| `POST /api/royal-portrait` | Placeholder |
| `POST /api/travel-studio` | Implemented — tx deduction (3) + rollback + log |
| `POST /api/wedding-photo` | Placeholder |
| `POST /api/webhooks/2checkout` | Placeholder |
| `POST /api/webhooks/safepay` | Placeholder |
| `POST /api/webhooks/whatsapp` | Placeholder |

---

## 3. Sub-Tool Migration Audit

| # | Sub-Tool | Temp-repo cloned? | Dashboard Page | API Endpoint | Migration State |
|---|---|---|---|---|---|
| 1 | **Royal Portrait** (Main / AI Studio) | N/A - root app itself | page.tsx (implemented) + royal-portrait/page.tsx (placeholder) | api/generate/route.ts (implemented) + api/royal-portrait/route.ts (placeholder) | Partial - main /dashboard works; dedicated route is stub |
| 2 | **MagicSelf AI** | temp-repos/magicself-ai | app/(dashboard)/magic-self/page.tsx | app/api/magic-self/route.ts | Scaffolded only - both placeholders |
| 3 | **AI Wedding Photo** | temp-repos/ai-wedding-photo | app/(dashboard)/wedding-photo/page.tsx | app/api/wedding-photo/route.ts | Scaffolded only - both placeholders |
| 4 | **AI Kid-to-Adult** | temp-repos/ai-kid-to-adult-prediction | app/(dashboard)/kid-to-adult/page.tsx | app/api/kid-to-adult/route.ts | Scaffolded only - both placeholders |
| 5 | **AI Travel Studio** | temp-repos/ai-travel-studio | app/(dashboard)/travel-studio/page.tsx | app/api/travel-studio/route.ts | Migrated and working - real UI + full API |
| 6 | **AI Fitness** | temp-repos/ai-fitness-body-simulator | app/(dashboard)/fitness/page.tsx | app/api/fitness/route.ts | Migrated and working - real UI + full API |
| 7 | **AI Group Photo** | temp-repos/ai-group-photo | app/(dashboard)/group-photo/page.tsx | app/api/group-photo/route.ts | Migrated and working - real UI (Pro lock) + full API |

### Summary

| Status | Count | Tools |
|---|---|---|
| Migrated and functional (page + API) | 3 | Travel Studio, Fitness, Group Photo |
| Partial (main flow works, dedicated tool is stub) | 1 | Royal Portrait / AI Studio |
| Scaffolded only (page + API placeholders) | 3 | MagicSelf, Wedding Photo, Kid-to-Adult |

Note: all 6 sub-tools exist as temp-repos. The 7th (Royal Portrait) is the root app. Remaining work: implement UI + real API handlers for 3-4 tools, plus shared placeholders (pricing, admin receipts, webhooks, receipt upload, reward/share, WhatsApp verification).

---

## 4. Environment Variables Audit

| Env file | Exists? |
|---|---|
| `.env` | Yes (created 2026-08-19 with NEXTAUTH_SECRET) |
| `.env.example` | No |
| `.env.local` | Yes (all real config lives here) |

### Required keys - presence check

| Key | Present? | Notes |
|---|---|---|
| `DATABASE_URL` | Yes | Supabase Postgres pooler URL (note: surrounding spaces present, trim recommended) |
| `NEXTAUTH_SECRET` | **MISSING** | Referenced by lib/auth.config.ts - NextAuth will fail without it |
| `GOOGLE_CLIENT_ID` | Yes | |
| `GOOGLE_CLIENT_SECRET` | Yes | (not in the requested list, but required for OAuth) |
| `UPSTASH_REDIS_REST_URL` | Yes | |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | |
| `FAL_KEY` | Yes | |
| `SAFEPAY_API_KEY` | Yes - PLACEHOLDER value (sec_your_safepay_key) | Must be replaced |
| `SAFEPAY_WEBHOOK_SECRET` | Yes - PLACEHOLDER value (whsec_your_safepay_secret) | Must be replaced |
| `2CHECKOUT_MERCHANT_CODE` | Yes - PLACEHOLDER value (your_seller_id) | Must be replaced |
| `2CHECKOUT_SECRET_KEY` | Yes - PLACEHOLDER value (your_secret_key) | Must be replaced |
| `2CHECKOUT_SECRET_WORD` | Yes - PLACEHOLDER value (your_secret_word) | Must be replaced |

### Other keys present in .env.local

NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_APP_NAME, DIRECT_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SAFEPAY_ENVIRONMENT, NEXT_PUBLIC_2CHECKOUT_ENV, WHATSAPP_PHONE_NUMBER_ID (placeholder), WHATSAPP_ACCESS_TOKEN (placeholder), WHATSAPP_WEBHOOK_VERIFY_TOKEN (placeholder).

### Env audit conclusion

- Critical: NEXTAUTH_SECRET is missing entirely - auth will not work correctly in production.
- Placeholders: All payment keys (Safepay + 2Checkout) and WhatsApp keys are dummy values and must be set to real credentials before go-live.
- Formatting: DATABASE_URL and DIRECT_URL contain stray spaces around the value (= " ... ") which can break connection-string parsing - trim them.
- Good: Database, Google OAuth, Upstash Redis, and Fal.ai keys are all populated.
- Hygiene: .env.example does not exist - recommended to add a template listing all required keys.

---

## Appendix - Quick Facts

- Framework: Next.js 16.2.6 (App Router), React 19.2.4, TypeScript 5.8.3
- Database: Prisma 7.8.0 + @prisma/adapter-pg, PostgreSQL (Supabase)
- Auth: NextAuth 4.24.14 (Google OAuth, JWT strategy, Prisma adapter)
- AI: Fal.ai via @fal-ai/serverless-client (lib/fal.ts), default fal-ai/flux/schnell; group-photo uses flux/dev
- Rate limiting: Upstash Redis (@upstash/ratelimit), sliding window 5 req/60s, no-op fallback
- Middleware: pass-through stub only - no route protection at the edge yet
- Root package name: ai-royal-portrait (project currently unrenamed at root level)
