# Consolidated Master Execution Roadmap (TASKS.md)

### [TASK 1] Root Architecture, Dual-Region Auth Engine & Database Schema
- **Objective:** Initialize Next.js 15 workspace, Supabase Postgres/Auth, Prisma ORM, and regional authentication routes.
- **Backend & Regional Auth Setup:**
  1. Initialize Prisma with table `profiles`: fields `id`, `username`, `email`, `mobile_number`, `is_whatsapp_verified` (boolean), `credits` (default 4 lifetime), `shares_count` (0 to 3), `hardware_device_id`.
  2. Create `/app/(auth)/login/page.tsx` with IP-based auto-detection:
     - **For Pakistan / GCC:** Render `Username + Email + Mobile Number` form.
     - **For Europe / USA / Global:** Render `Google OAuth` 1-click button.
  3. **Hardware Device Fingerprint Lock:** Integrate `@fingerprintjs/fingerprintjs` + Upstash Redis in auth API callback. If `hardware_device_id` has already claimed free trial credits on this device, set `credits = 0` for the new account and display: *"Trial already used on this device."*
- **Prompt:**
  > [Paste Master Prompt]
  > "Set up base Next.js 15 App Router workspace with Prisma ORM and Supabase Auth. Build `/app/(auth)/login/page.tsx` featuring IP-based dual authentication: Google OAuth for European/Global traffic, and Username/Mobile/Email for Pakistani traffic. Configure `schema.prisma` with profiles table holding default 4 lifetime credits and `hardware_device_id`. Enforce 1-trial-per-device hardware fingerprint locks via Upstash Redis."

---

### [TASK 2] Zero-Cost WhatsApp Verification Redirect & Header UX
- **Objective:** Build 1-click WhatsApp redirect verification for Pakistani users, header credit counter, and currency toggle.
- **Zero-Cost WhatsApp Verification Loop:**
  1. Create API route `/api/auth/verify-whatsapp-redirect` generating a random secret code (e.g., `8492`) linked to the user's mobile number.
  2. Build front-end modal prompting Pakistani signups: `[ 💬 Verify via WhatsApp to Unlock 4 Free Credits ]`.
  3. Clicking button triggers deep-link `wa.me/YOUR_NUMBER?text=Verify%20my%20account:%208492`.
  4. Create Meta WhatsApp incoming webhook handler at `/api/webhooks/whatsapp` (or Admin manual approval trigger) that matches sender phone number + code, sets `is_whatsapp_verified = true`, and releases the 4 free trial credits.
- **Header & Layout UX:**
  1. Build `/app/(dashboard)/layout.tsx` featuring 7-tool sidebar, credit counter badge (`profiles.credits`), and dynamic PKR/USD header currency flag toggle.
- **Prompt:**
  > [Paste Master Prompt]
  > "Build the Zero-Cost WhatsApp Verification system. Create `/api/auth/verify-whatsapp-redirect` to generate pre-filled WhatsApp verification links (`wa.me/...?text=Verify...`) and build webhook handler `/api/webhooks/whatsapp` to verify Pakistani phone numbers and release 4 trial credits. Build master layout `/app/(dashboard)/layout.tsx` with tool sidebar, credit counter badge, and PKR/USD currency flag toggle."

---

### [TASK 3] Shared UI Components — Face Dropzone & Low-Credit Modal Engine
- **Objective:** Build reusable frontend UI components and the conditional sharing/upgrade modal engine.
- **Reusable UI Components:**
  1. **Smart Face Dropzone (`@components/ui/FaceDropzone.tsx`):** Uploader with instant frontend quality checks (Green check for clear front face; Yellow warning for blurriness/multiple faces).
  2. **Watermark Engine (`@components/ui/WatermarkedImage.tsx`):** Overlay diagonal 'PREVIEW' SVG on unpaid outputs with social share buttons (`[ WhatsApp ]`, `[ Copy Link ]`).
  3. **Generation Skeletons:** Animated skeleton loaders during AI processing.
- **Conditional Low-Credit Modal Engine (`@components/modals/InsufficientCreditModal.tsx`):**
  - IF `shares_count < 3`: Show **Viral Share Popup**: *"Credits low! Share your AI transformation on WhatsApp to get +2 FREE CREDITS immediately (1 of 3 used)."*
  - IF `shares_count >= 3`: Show **Pro Upgrade Popup**: *"Trial over. Upgrade to Pro for just 340 Pakistani Rupees and get 100 CREDITS instantly to unlock all features."*
- **Prompt:**
  > [Paste Master Prompt]
  > "Build shared UI components: `@components/ui/FaceDropzone.tsx` with face checks; basic image skeleton loader; and conditional modal `@components/modals/InsufficientCreditModal.tsx`. This modal displays the 'Share for +2 Credits' popup if `shares_count < 3`, otherwise shows the '340 PKR Pro Upgrade' popup."

---

### [TASK 4] Subfolder Migration — Low-Cost Tools (Tools 1 & 2) & Viral Credit Injector
- **Objective:** Extract Tool 1 & Tool 2 (Royal Portrait & MagicSelf), configure FLUX Schnell, and build viral credit injection logic.
- **Backend & Credit Guardrails:**
  1. Create `/app/(dashboard)/royal-portrait/page.tsx` and `/app/(dashboard)/magic-self/page.tsx`.
  2. **Shared Viral Share Reward API (`/api/reward/share`):** Endpoint listening to share callback. If `shares_count < 3`, increment count and inject +2 lifetime credits.
  3. **Prisma Credit Locking:** Deduct credits inside `prisma.$transaction` BEFORE calling Fal.ai (`fal-ai/flux/schnell` @ 2 credits). Perform automatic credit rollback in `catch {}` if inference fails.
- **Prompt:**
  > [Paste Master Prompt]
  > "Extract logic from `@temp-repos/ai-royal-portrait` and `@temp-repos/magicself-ai`. Create `/app/(dashboard)/royal-portrait/page.tsx` and `/app/(dashboard)/magic-self/page.tsx`. Build `/api/reward/share` to track the 3 viral shares and inject +2 credits dynamically. Implement `prisma.$transaction` credit locking and connect generate buttons to InsufficientCreditModal."

---

### [TASK 5] Subfolder Migration — Pro Tier Lockout Tools (Tools 3 & 4)
- **Objective:** Extract Premium Tools 3 & 4 (AI Wedding & Kid-to-Adult) with strict Pro-tier backend lockouts.
- **Security & Lockout Integration:**
  1. Create routes for `wedding-photo` and `kid-to-adult`.
  2. **Paid-Only Lockout:** Tools using `fal-ai/flux/dev` (8 credits) must reject accounts where `has_purchased_credits == false` with a `403 Forbidden` status.
  3. Display 'PRO TIER FEATURE' lock overlay prompting paid upgrades.
  4. Apply `prisma.$transaction` credit locking and stream outputs to Supabase Storage.
- **Prompt:**
  > [Paste Master Prompt]
  > "Extract logic from `@temp-repos/ai-wedding-photo` and `@temp-repos/ai-kid-to-adult-prediction`. Create `/app/(dashboard)/wedding-photo/page.tsx` and `/(dashboard)/kid-to-adult/page.tsx`. Enforce backend 403 status lockouts on high-cost models for unpaid users, alongside lock overlays prompting paid upgrades."

---

### [TASK 6] Subfolder Migration — Tools 5, 6, 7 & Public Community Gallery
- **Objective:** Migrate remaining tools (Travel Studio, Fitness, Group Photo) and build public gallery grid.
- **Backend & Migration:**
  1. Migrate Travel Studio (`/travel-studio` - 3 Credits Schnell) and Fitness (`/fitness` - 3 Credits Schnell).
  2. Migrate Group Photo (`/group-photo` - 10 Credits Dev - Pro Tier Locked).
- **Public Community Gallery UX:**
  1. Build `@components/gallery/PublicGallery.tsx` displaying community outputs with watermarked previews that launch `UpgradeModal`.
- **Prompt:**
  > [Paste Master Prompt]
  > "Migrate final 3 tools (`travel-studio`, `fitness`, `group-photo`) into App Router paths. Build `@components/gallery/PublicGallery.tsx` showcasing community output samples with watermarked previews that launch `UpgradeModal`."

---

### [TASK 7] Multi-Region Payment Engine & Webhook HMAC Verification
- **Objective:** Build localized pricing UI, automated Safepay PKR (Pakistan) and 2Checkout USD (Global) webhooks.
- **Webhook Security & HMAC:**
  1. **Safepay Webhook (PKR):** Build `/app/api/webhooks/safepay/route.ts`. Parse raw request body bytes (`await req.text()`) and verify `X-SFPY-SIGNATURE` using HMAC-SHA256 with `SAFEPAY_WEBHOOK_SECRET`.
  2. **2Checkout IPN Webhook (USD):** Build `/app/api/webhooks/2checkout/route.ts` with SHA256 signature verification.
- **Checkout UI:**
  1. Build `@app/(dashboard)/pricing/page.tsx` and `@components/checkout/UpgradeModal.tsx`.
  2. Feature **340 PKR / $4.99 USD Trial Pack $\rightarrow$ 100 Credits + PRO Tool Unlock**.
  3. Connect pricing card displays dynamically to header flag toggle (`PKR` vs `USD`).
- **Prompt:**
  > [Paste Master Prompt]
  > "Build `@app/(dashboard)/pricing/page.tsx` and `@components/checkout/UpgradeModal.tsx`. Build automated webhook handlers for Safepay (`/api/webhooks/safepay/route.ts`) and 2Checkout (`/api/webhooks/2checkout/route.ts`) with raw-body HMAC-SHA256 signature verification. Ensure pricing responds dynamically to header PKR/USD currency toggle and features the 340 PKR / 100 Credit Pro Upgrade offer."

---

### [TASK 8] Manual Payoneer Uploads & Admin Approval Queue
- **Objective:** Build manual bank uploader and admin review dashboard for direct transfer receipts.
- **Manual Payment Flow:**
  1. Build screenshot upload component on `/pricing` saving bank transfer receipts to Supabase Storage bucket and creating `payment_receipts` record with status `PENDING`.
  2. Build Admin Receipt Approval Queue at `/app/(dashboard)/admin/receipts/page.tsx` (restricted to admin email role).
  3. Display pending receipt screenshots with 'Approve' and 'Reject' buttons. Clicking 'Approve' flips `has_purchased_credits = true`, adds credits to user profile, and updates receipt status to `APPROVED`.
- **Prompt:**
  > [Paste Master Prompt]
  > "Build manual Payoneer/bank transfer uploader saving receipt screenshots to Supabase Storage. Build Admin approval queue at `/app/(dashboard)/admin/receipts/page.tsx`. Add approval handler that sets `has_purchased_credits = true`, injects credits into user profile, and marks receipt as APPROVED."