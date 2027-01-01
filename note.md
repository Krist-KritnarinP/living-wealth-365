# Agent Inter-Communication & Shared Project Notes (note.md)

## Project Overview
- **Project Name**: Living Wealth 365 | Life, Wealth & Wellbeing
- **Tagline**: มั่นคง • มั่งคั่ง • ยั่งยืน (Life, Wealth, Health, Freedom, Happiness, Forever)
- **Brand Palette (CI Reference)**:
  - Security / Professionalism: Deep Blue `#023E8D`
  - Wealth / Opportunity: Warm Gold `#FFB53B`
  - Passion / Protection: Crimson Red `#B62B1C`
  - Background / Canvas: Off-White `#F5F7FA`
- **Official Production Domain**: `https://www.livingwealth365.com` (Live on Vercel Edge with automated SSL, with 308 redirect from `https://livingwealth365.com`)
- **Official GitHub Repository**: `https://github.com/Krist-KritnarinP/living-wealth-365.git` (Remote: `origin`, Default Branch: `main`)
- **DNS & Email Infrastructure**: HostAtom Plesk Nameservers (`th43.hostatom.com`, `th44.hostatom.com`) with active corporate mail `Merp@livingwealth365.com`
- **Mandatory Git Push Rule**: ทุก Agent ต้อง push งานขึ้น `origin main` ทุกครั้งหลังจาก commit ไม่ทิ้งค้างไว้บน local เด็ดขาด

## UI / UX Design Mandate (Core Requirement)
- **Full Screen UI**: ออกแบบและจัดวาง Layout แบบเต็มหน้าจอ (Full Screen Experience 100% Edge-to-Edge) ไม่เหลือขอบว่างซ้าย-ขวา
- **Full Responsive**: รองรับการแสดงผลทุกหน้าจออย่างสมบูรณ์แบบ ทั้ง:
  - สมาร์ทโฟน (Smartphones ทุกขนาดหน้าจอ)
  - แท็บเล็ตและไอแพด (iPad / Tablets ทั้งแนวตั้งและแนวนอน)
  - แล็ปท็อปและคอมพิวเตอร์ตั้งโต๊ะ (Desktop Screens)
- **Typography & Accessibility for All Ages & Genders**:
  - ตัวอักษรขนาดพอดี สบายตา สมดุลย์ ชัดเจน (High Legibility & Comfort)
  - เหมาะสำหรับผู้ใช้งานทุกเพศ ทุกวัย (All genders, All age groups รวมถึงผู้สูงวัย)
  - รักษาระดับ Contrast ที่ชัดเจน ไม่ใช้ฟอนต์บางหรือเล็กเกินไป
- **Design System**: Zen Glass (Tailwind CSS 4 + daisyUI 5) พร้อมรองรับ `zen-light` และ `zen-dark`

## Stitch MCP Integration
- **Server Name**: `stitch` (MCP Server เชื่อมต่อพร้อมใช้งานใน Antigravity)
- **Connected Project**: **Living Wealth 365 Platform** (Project ID: `12978997839434193186`)
- **Design System in Stitch**: "Serene Prosperity" (Theme matching brand CI)
- **Screens Available in Stitch**:
  1. `b4852686845247e1bfce03b97551ebc4`: Admin Dashboard - จัดการ Leads & ลูกค้า
  2. `783b9a1f41484fc7853dec4f0360842a`: Living Wealth 365 - หน้าแรก (Home)
  3. `1f458d8adfaa47c4b984ef45d97b380d`: ประกันชีวิต & สุขภาพ AIA และวางแผนภาษี
  4. `a631268e4e574f628c966b1ad88c4571`: คลังความรู้การเงินและวางแผนภาษี (Knowledge Hub)
  5. `db380ae3a1324a90bff3bd85629c708f`: สรุปสิทธิลดหย่อนภาษี 2567-2568 ฉบับสมบูรณ์ (Single Article)
  6. `28838cf132844eb7b36f55a420edfc63`: แคตตาล็อกสายมู & หินมงคล (Mu-Tae-Lu)

## Project Structure & Architecture
- **Root Directory**: `/Users/kritnarinp/Desktop/living wealth 365/`
- **Frontend Directory**: `living wealth 365 front end/`
  - Tech Stack: Pure React.js (JavaScript, JSX, Vite, Tailwind CSS 4, daisyUI 5, Lucide React, Axios) — **Strictly NO TypeScript (.ts/.tsx)** per client instruction.
  - Port: 5173
- **Backend Directory**: `living wealth 365_backend/`
  - Tech Stack: Node.js, Express.js (ES Modules JavaScript) — **Strictly NO TypeScript (.ts)** per client instruction.
  - Database: **Supabase PostgreSQL** (Dual-URL: `DATABASE_URL` via PgBouncer 6543 for app query runtime, `DIRECT_URL` via Session 5432 for Prisma migrations).
  - Official Models: `User` (Customer & Admin), `Lead` (Capture & Optional User link), `Post` (Knowledge/Blog), `Product` (Mu-Tae-Lu), `Wishlist` (User-Product bookmark), `InsurancePlan` (Protection Catalog), and Enums: `Role`, `LeadStatus`, `ContentPillar`, `PostType`, `EarthAspect`.
  - Port: 5001

## Multi-Agent Collaboration Protocol
1. **Rule Enforcement**: All agents must strictly read and observe `note/guidelines.md` (located in root, backend, and frontend).
2. **Handover Protocol**: Every agent must read `handover.md` upon taking over the workspace, and update it upon milestone completion.
3. **Language Boundary**: Both backend and frontend must stay in JavaScript (`.js` and `.jsx`). Do not convert to TypeScript unless explicitly authorized by the user.
4. **Scope Discipline**: Do NOT create unrequested tables or speculative UI pages unless explicitly instructed by the user. Always keep implementations minimal, cohesive, and directly aligned with the user's prompt.
5. **Mandatory Git Commit & Push Discipline**: นอกจากอัปเดต `handover.md` แล้ว **ต้องทำ `git commit` และ `git push origin main` ทุกครั้ง** หลังเสร็จสิ้นแต่ละขั้นตอนหรือ Milestone โดยใช้ Commit message ที่ชัดเจนและอธิบายงานที่เปลี่ยน ห้ามละเลยเด็ดขาด เพื่อให้โค้ดบน GitHub Repository ซิงค์กันตลอดเวลาเมื่อมี Agent ตัวอื่นเข้ามาทำงานร่วมต่อ และห้ามทำงานค้างไว้เพียง local เท่านั้น
6. **Clean Code & Component Refactoring Mandate**: ทุก Agent ต้องเขียนโค้ดตามมาตรฐาน Professional Programmer แยก Component เป็นระเบียบ (Single Responsibility), ห้ามเขียน Monolithic Giant Component ไฟล์เดียวยาวหลายร้อยบรรทัด, แยกโครงสร้างโฟลเดอร์เป็นระบบ (`components/`, `constants/`, `services/`, `hooks/`), และหมั่น Refactor โค้ดให้อ่านง่าย กระชับ ปราศจากโค้ดขยะก่อนส่งมอบงานเสมอ
7. **Mandatory 5-Step Pre-Execution Workflow (กติกา 5 ขั้นตอนก่อนลงมือเสมอ)**: ทุกงานต้องทำตามลำดับ: (1) ถามคำถามจัดแนวทางในจุดที่ยังไม่ชัด (2) แนะนำแนวทางพร้อมค้นหา Skill (Installed/Marketplace/GitHub) และ Tech Stack ที่เหมาะสม โดยแจกแจงความสามารถ ข้อดี และข้อเสีย (3) ทวน Task และสรุปแผนงาน (4) ค่อยลงมือทำหลังตกลงแนวทาง และ (5) สรุปผลพร้อมอัปเดตเอกสาร/Git (*หมายเหตุ: หากเป็นงานเล็กมาก เช่น แก้คำผิด 1 บรรทัด หรือแก้สีปุ่ม ให้ย่อ/ข้ามขั้นตอนค้นหา Skill & Tech Stack เพื่อความรวดเร็วได้*)

## Technical & Content Conventions (Updated Nov 23, 2026)
- **DaisyUI v5 Cascade Layer Override Rule**: DaisyUI v5 emits `.badge`, `.btn`, `.tab`, `.input`, `.select` inside `@layer utilities { @layer daisyui.l1.l2.l3 }`. Always place global overrides inside `@layer utilities { @layer daisyui { ... } }` in `src/index.css` so they override fixed heights without blocking Tailwind utilities (`h-*`, `p-*`, `whitespace-nowrap`).
- **AIA Insurance Catalog**: 21 active official plans across 7 categories (`HEALTH`, `CRITICAL_ILLNESS`, `ACCIDENT`, `WHOLE_LIFE`, `ENDOWMENT`, `RETIREMENT`, `INVESTMENT_LINKED`) + multi-tag `PRESTIGE` (5 plans) & `AIA Health CI Hero` (`HEALTH` + `CRITICAL_ILLNESS`) in Supabase PostgreSQL, paired with `InsurancePlanFinder.jsx` (`/wealth?tab=finder`), `src/data/aiaBrochureRates.js` (13 TABLE + 8 BESPOKE), and `src/utils/insuranceEstimator.js` (0–99 exact-age slider & contract-type filter).
- **Frontend LocalStorage Cache Keys**: Plans cache `lw365_plans_v3`, Site Customizer cache `lw365_site_customizer_v7`. Bump version keys whenever default catalog or site copy changes significantly.
- **Brand Voice & Copy Standard**: Strictly use `ทีมงาน Living Wealth 365` (unified brand team — never `Admin A`, `Admin B`, or real names) and **avoid naming specific insurer brands (`AIA`) in generic UI copy** (keep official product names in Supabase DB intact). Follow `copy-editing` + `humanizer` (no *"ไม่ใช่แค่... แต่คือ..."* reveals, no negation lists, no inflated puffery) and `better-writing` + `ux-writing` (verb-first buttons, actionable non-blaming errors, non-dead-end empty states, no `!` in routine toasts).
- **Supabase RLS Mandate**: Every `public` table on Supabase PostgreSQL MUST have `ALTER TABLE public."<table>" ENABLE ROW LEVEL SECURITY;` enabled (no public `anon` policies needed because Express + Prisma connects as `postgres` role directly). Whenever adding new Prisma models via `prisma db push`, run `ENABLE ROW LEVEL SECURITY` on the new table immediately.

## QA, Race-Condition Testing & Quota-Saving Strategy (Added Dec 4, 2026)
- **Default Verification (No Browser Subagent)**: ใช้ `npm test` + `npm run build` + `node --check` เป็นหลัก ห้ามเปิด Browser subagent ไปไล่คลิกเองโดยอัตโนมัติ (ประหยัด token/quota) ยกเว้นผู้ใช้สั่งทำ UAT บนเบราว์เซอร์โดยตรง
- **Workflow Before Push**: หลังแก้โค้ดให้รายงานจุดที่ต้องทดสอบ + `git commit` ไว้บน local ก่อน (**ไม่ `git push`** จนกว่าผู้ใช้จะทดสอบเองใน `npm run dev` แล้วสั่ง push)
- **วิธีตรวจจับบั๊ก Race Condition / Timing โดยไม่เปลืองโควตา**:
  1. **Automated Unit/Integration Test (`npm test`)**: เขียนเทสต์จำลองเน็ตช้า + กดซ้ำติดกัน (เช่น ยิง `delete(1)` แบบหน่วงเวลาพร้อม `delete(2)`) เพื่อยืนยันว่าข้อมูลที่ลบไปแล้วไม่เด้งกลับมา (รันฟรี ~0.2 วิ)
  2. **Code Pattern Guardrail**: ห้ามเรียกฟังก์ชัน `async` (เช่น `addPost`, `updatePost`, `deletePost`) โดยไม่ใส่ `await` + `try/catch` และห้ามใช้ `setState(previousArraySnapshot)` ทับทั้งก้อนตอน Rollback
  3. **Playwright Script via Terminal (เมื่อต้องการ E2E จริง)**: รันสคริปต์ Playwright จำลองคนคลิกลบติดกัน + Slow 3G ผ่าน Terminal แทนการใช้ Browser Subagent เพื่อไม่ต้องส่ง Screenshot เข้า AI ทุกรอบ

## Apple Liquid Glass UX/UI Redesign (Added Dec 5, 2026 — Local Commit, Pending User Review)
- **Installed & Synthesized 4 Design Skills**: `apple-design` (emilkowalski), `landing-page-design` (elayadesign), `frontend-design` (anthropics), `build-awwwards-quality-sites` (MengTo — performance-filtered, no heavy Three.js/scroll-jacking) + existing `anti-slop-craft`, `uxui-pro-2027`, `interface-design`.
- **Core Visual Principles (Ages 30–70)**:
  - Preserved exact Brand CI hex palette (`#EFEDE9`, `#023E8D`, `#FFB53B`, `#B62B1C`, `#18283B` in Light Mode; `#101820`, `#8AB8FF`, `#FFB53B`, `#FF9184` in Dark Mode).
  - Upgraded `.zen-surface`, `.liquid-glass-solid`, `.lw-glass-pill` and GPU-composited `AmbientBokeh.jsx` for crisp 60fps Apple Liquid Glass depth without lag.
  - Added `text-wrap: balance` (headings), `text-wrap: pretty` (paragraphs), `tabular-nums` (metrics/tables), and instant tactile `:active` press response (`100ms ease-out`).
- **Sidebar & Chrome Fixes**:
  - `DashboardLayout.jsx`: Fixed truncated Admin sidebar labels (removed parenthetical suffixes and decorative `New`/`Live`/`Audit` pill tags), added full collapse/expand toggle in both sidebar header & topbar (`⌘B` / `Ctrl+B`), widened expanded rail (`272px–288px`) with zero `truncate` clipping, and replaced noisy `CRM ADVISOR` topbar badge with clean page breadcrumb.
  - `Navbar.jsx`, `Footer.jsx`, `StatusBadge.jsx`, `HomePage.jsx`, `HomeToolsStrip.jsx`, `HomeEditorialOfferings.jsx`, `HomeSoftConnect.jsx`, `PlanCard.jsx`, `ProductCard.jsx`, and Admin CMS / Member Portal headers polished for high contrast, generous touch targets (`min-h-[44px]`), and zero visual clutter.

## Planned Backlog: Authentication & Identity Upgrades (Added Dec 5, 2026 — Pending Research & Design)
รายการที่ต้องศึกษาข้อจำกัด วิธีทำ และวางแผนก่อนลงมือพัฒนา:
1. **Reset Password via Email**: ระบบลืมรหัสผ่านและส่งลิงก์/โทเค็นรีเซ็ตผ่านอีเมล (ต้องศึกษาผู้ให้บริการส่งอีเมลที่รองรับโดเมน `livingwealth365.com` เช่น Resend / SMTP `Merp@livingwealth365.com`, การตั้งค่า SPF/DKIM/DMARC, Token expiry & rate-limit)
2. **Social Login (Google / Gmail & Facebook OAuth)**:
   - **Google OAuth 2.0**: การตั้งค่า Google Cloud Console, OAuth Consent Screen, Authorized Redirect URIs (`livingwealth365.com`), และ Account Linking กับบัญชีที่สมัครด้วยอีเมลเดิม
   - **Facebook Login**: ข้อจำกัดของ Meta App Review / Business Verification, Privacy Policy URL & Data Deletion Callback URL (บังคับโดย Meta), และกรณีผู้ใช้ Facebook ไม่มีอีเมลผูกไว้
3. **Account Verification (การยืนยันตัวตน)**: ยืนยันอีเมลตอนสมัครสมาชิก (Email Verification) หรือ OTP/2FA ตามระดับความจำเป็นและประสบการณ์ใช้งานของกลุ่มเป้าหมายวัย 30–70 ปี
4. **HttpOnly Secure Cookie Auth** *(✅ Completed Dec 14, 2026)*: ยกระดับการเก็บ JWT เป็น `HttpOnly Secure Cookie` (`lw365_access` 1 ชม. + Rotating `lw365_refresh` 7 วันเก็บ SHA-256 hash ใน `refresh_tokens`) พร้อม Fallback Bearer สำหรับ Safari ITP และ Token Reuse Detection
5. **Automated Order & Lead Notifications**: แจ้งเตือนอัตโนมัติเข้าอีเมล Admin (Resend ฟรี 3,000 ฉบับ/เดือน หรือ SMTP `Merp@livingwealth365.com`) และ/หรือ LINE Official Account ทันทีเมื่อมีลูกค้ากดจองสินค้า (`POST /api/orders`) หรือส่ง Lead (`POST /api/leads`)


---

## Planned Milestone: Rev1 (Recorded Dec 10, 2026 — ✅ All 3 Items Completed Dec 14, 2026)
1. **Admin Member & Insight Dashboard (PDPA-Compliant + Lean Supabase + Max Security)** *(✅ Completed Dec 14, 2026)*:
   - **Lean DB Architecture (<10 MB/ปี บน Supabase Free 500 MB)**: เพิ่ม 4 ตารางจิ๋ว (`auth_event_logs` เก็บ 90 วัน, `daily_analytics_summaries` 1 แถว/วัน, `member_visit_logs` 60 วัน/สูงสุด 50 แถว/คน, `refresh_tokens`) + เปิด Supabase RLS ครบ **18/18 ตาราง** (ตัด Active Now ออกตามคำสั่งเจ้าของเว็บ)
   - **Admin Insight Hub (`/admin/insights`)**: 3 แท็บ (`ภาพรวม & กราฟ` Recharts + Funnel + Top Pages + Board-Safe Anonymized CSV Export, `ทำเนียบสมาชิก` พร้อม Server-Side PII Masking + Step-Up Password Reveal + Audit Log + Suspend/Unlock, `ความปลอดภัย & Audit` Auth Logs + Brute-Force Lockout + PII Access Trail) + สวิตช์ **โหมดปิดบังข้อมูลส่วนตัว (Privacy Mode)** + Slide-over **User Log Analysis Drawer** (Engagement Score + Interest Signals + Unified Timeline)
   - **PDPA & Maximum Security**: Cookie Consent Banner (Opt-in, ตั้งค่าใหม่ได้จาก Footer/Account), AES-256-GCM เข้ารหัสเบอร์โทร/โน้ต, Daily Salted IP Hash, Brute-Force Lockout (5 ครั้ง/15 นาที), Auto-Retention Prune (60/90 วัน), และสิทธิ์ PDPA ฝั่งลูกค้าใน `/account` (ดาวน์โหลดข้อมูล ม.31 + ขอลบบัญชี Anonymize ม.33)
2. **Thai-First Base Copy Standardization** *(✅ Completed Dec 14, 2026)*:
   - ปรับภาษา Base หลักทั้งเว็บให้เป็น **ภาษาไทยที่อ่านง่ายเป็นธรรมชาติ** (เหมาะกับกลุ่มวัย 30–70 ปี) ครบทุกหน้าสาธารณะ, Navbar (`เกี่ยวกับเรา`), Footer, `blogMeta.js`, และ `siteCustomizerDefaults.js`
   - คงภาษาอังกฤษเฉพาะคำที่ควรเป็นภาษาอังกฤษ (`Living Wealth 365`, `AIA`, `Healthspan`, `Lifespan`, `Unit Linked`, `Workshops`, `Life Map`, `PDPA`, `SiO₂`)
3. **Admin Feature Visibility Controls (Hide from Users, Visible to Admin)** *(✅ Completed Dec 14, 2026)*:
   - ครบทั้ง 6 ฟีเจอร์ใน **Admin → ปรับแต่งหน้าเว็บ (`SiteConfig`)**: `lifeMapEnabled` (SOON), `earthEnergyEnabled` (แร่ธาตุ/รายการโปรด/ตะกร้า), `workshopsEnabled`, `toolsEnabled`, `nonLifeEnabled`, `journalEnabled`
   - เมื่อปิด: ซ่อนจาก Navbar, Footer, หน้าแรก และบล็อกเข้า URL ตรงด้วย `<FeatureGate>` สำหรับ Guest/Customer แต่ **Admin ที่ล็อกอินยังเห็นและเข้าจัดการ/พรีวิวได้ปกติ** พร้อมป้าย `[ซ่อนจาก User]` และแถบแจ้งเตือนด้านบน


---

## Milestone Update (Dec 14–18, 2026)
- **Big Five (OCEAN) Personality Assessment on `/wellbeing`**:
  - Added dual-mode scientific assessment (10-item Fast Screen TIPI + 50-item Deep Insight IPIP-50) with Recharts RadarChart, explicit Non-Clinical Disclaimer, `personality_assessments` Supabase table (RLS **19/19 tables**), Admin Insights overview & User Timeline integration, and independent `personalityToolEnabled` visibility toggle.
- **Thai Personal Income Tax Calculator Audit & 2569–2570 Update (`9ce34cc`)**:
  - Updated Social Security Section 33 deduction cap to **10,500 THB/year** (2026–2028 / พ.ศ. 2569–2571 ceiling 17,500 THB × 5%).
  - Fixed progressive bracket `potentialSavings`, enforced 500,000 THB combined retirement cap + unused annuity-to-life transfer, separated Thai ESG (`30%` max 300k), added 2nd+ child born 2018+ deduction (`60,000 THB`), and fixed `TaxCalculator.jsx` / `TaxTeaser.jsx`.
- **Home Page Editorial UX, Live DB Workshops Slideshow & Scroll Choreography (Dec 18, 2026)**:
  - Removed cursor-tracking shine & silk light-mesh lines from `HeroLightMeshStage.jsx` and `AdvisoryStepRows.jsx` (cleaner calm Hero).
  - Updated Home Journal (`HomeEditorialOfferings.jsx`): slot 1 pinned to **latest uploaded article** (`createdAt desc`), slots 2–3 randomly suggested without duplicates.
  - Swapped **Workshops Spotlight** (`HomeWorkshopsSpotlight.jsx`) into the first section below Hero with a live DB slideshow (`imageUrl` / `slides`), fit-to-frame poster display (`object-contain` + blurred backdrop), and click-to-detail navigation (`/workshops/:slug`); moved `HomeToolsStrip` into Offerings.
  - Added desktop left-edge **Icon Scroll Chapter Rail** (`HomeScrollRail.jsx` + `src/utils/homeChapters.js`, flush-docked `left-0` Apple Liquid Glass pill, auto-synced with Admin visibility toggles, GPU `scaleY` progress spine) and site-wide **Editorial Warp-Dissolve** (`.public-warp-flow` + `useScrollWarpFallback.js` across all public pages with sticky/modal & reduced-motion guards).
  - Added unit tests (`tests/homeChapters.test.js` — **57/57 frontend tests passing**).
- **SEO Metadata Refresh & Full Ponytail Cleanup / Performance Optimization (Dec 18, 2026)**:
  - **SEO & Social Metadata (`index.html`)**: Updated `<title>`, `<meta name="description">`, Open Graph (`og:*`), and Twitter Card to `Living Wealth 365 | Life, Wealth & Wellbeing` + Thai description (`พื้นที่แห่งการเรียนรู้ วางแผน และสำรวจชีวิตในหลากหลายมิติ ทั้งการเงิน สุขภาพ ปัญญา และการใช้ชีวิตอย่างมีความหมาย`), 100% CSP-compliant with `vercel.json`.
  - **Dead-Code Purge (-1,761 lines)**: Removed 17 unreachable legacy frontend files (`ContactSection`, `CoreValues`, `Footer`, `HeroSection`, `Navbar`, `PillarsSection`, `AnnouncementBar`, `CopyToLineSection`, `HandDrawnUnderline`, `HeroInteractiveFocus`, `HeroStatTiles`, `RevealOnScroll`, `TaxTeaser`, `content.js`, `BlogPage`, `LifeInsurancePage`, `MuteluPage`).
  - **Security & Lint Fixes**: Wired `safeRedirect()` in `LoginPage.jsx` (closes open-redirect risk), removed dead quick-login handlers, added crash-safe `readStorage()` JSON guard in `AuthContext.jsx`, eliminated all `no-unused-vars` (`97 → 0`), `exhaustive-deps` (`4 → 0`), `react(purity)` (`3 → 0`), `react(refs)` (`1 → 0`), and `no-useless-catch` (`2 → 0`) warnings.
  - **Bundle & Performance Optimization**: Converted 70 kB `constants/mockData.js` in `AuthContext.jsx` to lazy offline-only `import()`, and added Rolldown `manualChunks` (`vendor-react`, `vendor-router`, `vendor-http`) in `vite.config.js` — dropping initial `index.js` from **483.2 kB → 272.9 kB** (gzip `136.3 kB → 70.6 kB`) with **0 build warnings**.
  - **Monolith Refactor (By Job)**: Split `AdminBlogPage.jsx` (767 → ~509L + `src/components/admin/blog/BlogFormModal.jsx`), `AdminDashboardPage.jsx` (627 → ~424L + `src/components/admin/leads/LeadModals.jsx`), and backend `src/routes/adminInsights.js` (863 → 14L index + `adminInsights/{helpers,overviewRoutes,membersRoutes,securityRoutes}.js`).
- **Website Publishing Guide V1.0 Compliance & 36-Episode Retirement Planning Series Sync (Dec 18, 2026)**:
  - **Backend `Post` Schema & API (`prisma/schema.prisma`, `src/routes/posts.js`)**: Added `seriesName`, `chapter`, `episodeCode`, `episodeOrder`, `seoTitle`, `metaDescription`, `imageAlt` to Supabase `posts` (RLS active 19/19 tables) with Zod validation and `seriesName` query filter.
  - **Frontend Reader, CMS & SEO (`src/utils/blogSeries.js`, `BlogDetailPage.jsx`, `BlogLivePreview.jsx`, `BlogFormModal.jsx`, `AdminBlogPage.jsx`, `JournalPage.jsx`)**: Added `## ` (`<h2>`) heading rendering, Series + `EP` + Chapter header above `<h1>`, per-article dynamic `<title>` & `<meta name="description">`, closing tagline `A Life Well Planned. A Life Well Lived.`, ← Previous / Next → episode navigation + Series Hub `?series=` filter/sort, metadata-only hashtags (removed raw hashtag wall from public view), real 404 on unknown slugs, and one-click URL copy in Admin table. Added `tests/blogSeries.test.js` (**60/60 tests passing**).
  - **Infographic QA, WebP Optimization & 36-EP DB Sync**: Verified all 40 PNGs against 36 episodes from `LW365_Website_Content_Master_V1.3_A4.pages`, surgically fixed Thai typos in 4 PNGs (`EP15`, `EP23`, `EP24`, `EP27_2` — original PNGs preserved untouched, fixed copies in `Infographic/fixed_png/`), converted all 40 to WebP in `Infographic/webp/` (`97.74 MB → 12.40 MB`, `-87.3%`), uploaded all 40 WebP files to Cloudflare R2 (`retirement-series/`), published all **36/36 episodes** live in Supabase (`WEALTH`: 28, `WELLBEING`: 3, `LIFE`: 5), and exported `Infographic/LW365_Publishing_Register_V1.csv`.
- **Image Upload & Compression Hardening + R2 Media Cleanup (Dec 20, 2026)**:
  - Fixed Safari/WebKit `canvas.toBlob('image/webp')` silent PNG fallback in `src/utils/imageCompressor.js` (verifies genuine `blob.type`, falls back to white-filled JPEG, never spoofs `.webp` on PNG bytes) + added 6 unit tests in `tests/imageCompressor.test.js` (**66/66 tests passing**).
  - Fixed `FileUploadZone.jsx` so unsaved Replace/Clear actions never delete live DB images on R2 before saving (session-scoped temp cleanup only), stripped `#lwframe` from display filenames/WebP badges, removed `image/svg+xml` from picker to match Backend XSS block, and updated `api.js`, `r2.js` (`extractR2Key`), and `upload.js` to preserve R2 subfolder keys cleanly.
  - Re-encoded Hero daisy photo on R2 (`still-life-daisy-flowers-1796900660057-905572.webp`) from fake-WebP PNG **3.80 MB → genuine WebP 114.8 KB** (`1371×1920` unchanged) and removed 6 unused legacy `EP01–EP06` `.jpg` covers from R2.
- **Full Commercial-Launch Hardening Sprint — Security, PDPA, QAQC & Performance (Dec 20, 2026)**:
  - **Backend Security, PDPA & DB Performance**:
    - Hardened `render.yaml` (`JWT_EXPIRES_IN=1h`, `ENCRYPTION_KEY`, `IP_HASH_SECRET`) and scrubbed live secrets from `.env.example`; added `LEGACY_ENCRYPTION_KEY` rotation fallback + fail-closed `encrypt()` in `crypto.js`; encrypted all **25 legacy plaintext PII rows** in Supabase (`11` users, `12` leads, `2` retirement plans) with zero downtime; verified Supabase RLS **19/19 tables** enabled.
    - Closed CSRF on cookie-authenticated writes (`Origin`/`Sec-Fetch-Site` check in `src/index.js`), removed `localhost` from production CORS, added global `/api` baseline rate limiter + `leadLimiter` on `POST /api/orders`, enforced `HS256` in `jwt.js`, neutralized CSV formula injection (`escapeCsvCell`), added upload magic-byte verification (`detectMagicMime`) + strict MIME allowlist + proxy-safe `DELETE /api/upload?key=...`, protected immutable PII audit logs (`VIEW_PII`, `EXPORT_DATA`, `SUSPEND_USER`) from bulk clear, removed PII substring search oracle in `membersRoutes.js`, and fixed Zod v4 error handling (`errorHandler.js`, `retirementPlans.js`, `personality.js`, `leads.js`).
    - Fixed atomic refresh token claim (`auth.js`), atomic `failedLoginCount`, full PDPA Sec. 33 erasure (`leads`, `orders`, `authEventLog`, `retirementPlanSubmission`), optimistic order status lock (`orders.js`), Bangkok midnight & double-count fix (`overviewRoutes.js`), and added composite Prisma DB indexes across 12 tables (`prisma db push`).
    - Reduced `GET /api/posts` list payload by **−71.5%** (omits `content` unless `?includeContent=true`), added 60s `siteConfig` TTL cache + `Cache-Control` on public catalog GETs, and backfilled **`53/53` R2 assets** with `Cache-Control: public, max-age=31536000, immutable`.
    - Added backend automated test suite (`tests/securityAndLogic.test.js` — **12/12 backend tests passing**).
  - **Frontend Runtime Bugs, Workflows & Performance**:
    - Fixed Admin Leads phone-click crash (`setCopiedPhone`), `LeadCaptureForm` async/PDPA consent/PII-free router state navigation & `ThankYouPage` dev-tag removal, `PersonalityAssessmentSection` retake loop & double-tap guard, `JournalPage` triple Series rail duplicate, `InnerLifePage` broken filter URL & timer interval, `BlogDetailPage` + `AdminBlogPage` single-post content fetch, `ProductDetailPage` / `InsurancePlanDetailPage` deep-link fetch & safe PDF preview, `AuthContext` token-refresh-first boot & draft-clearing logout, `AdminProductsPage` / `AdminWorkshopsPage` / `AdminInsurancePage` / `AccountDashboardPage` / `AccountCartPage` / `CartContext` / `TaxCalculator` / `PdpaConsentGate` / `LoadingPreviewPage` / `siteCustomizerDefaults` (prototype-pollution guard + `2569` tax copy) / `mockData.js` stale `.jpg` URLs.
    - Converted 4 PNG logos (`1.28 MB` → `42.1 KB` WebP, **−96.7%**), switched `index.html` splash to single active-theme WebP icon, lazy-loaded Google Translate only on `EN` toggle, trimmed Google Fonts weights (`11 → 4`), added HSTS + static asset caching in `vercel.json`, removed per-frame `filter: blur()` from scroll-warp animations, eliminated layout thrashing in `HomeScrollRail.jsx`, added skeleton & removed blurred duplicate image in `HomeWorkshopsSpotlight.jsx`, and lazy-loaded `SeasonalOverlay`, `CartDrawer`, `VisualEditBar`, `VisualEditModal` in `App.jsx` — cutting main `index.js` **237 kB → 203.2 kB** (`52.3 kB` gz).
    - **Verification**: Backend **12/12 tests passed** · Frontend `oxlint` 0 errors · **66/66 tests passed** · `vite build` 0 warnings.
- **Enterprise Scalability & Frontend Lean Architecture Refactor — Phase A & Phase B (Dec 20, 2026)**:
  - **Hotfix Guardrails (`6478743`, `16aec56`)**: Removed `manualChunks` from `vite.config.js` (prevents Vite 8 Rolldown circular chunk crashes; verified `102` chunks, `0` circular imports), fixed `resolveAssetUrl` import in `InsurancePlanFinder.jsx`, removed dead `setUpdateTick` in `StorageUsageCard.jsx`, and verified `0` undefined symbols across all files via strict `oxlint -D no-undef`.
  - **Phase A — Backend Scale, Cache & Modular Layering (`living wealth 365_backend/`)**:
    - Added shared `src/lib/validators.js` (`isValidMediaUrl`, `toSlug`, `sanitizeMediaUrlList`), `src/lib/userCache.js` (30s TTL in-memory user auth cache capped at 500 entries + immediate `invalidateUserCache` on login/logout/profile/consent/suspend/delete), and `src/lib/dailySummaryQueue.js` (`withDateLock` serializing concurrent JSON counter updates in `analytics.js` & `personality.js`).
    - Migrated `GET /api/admin/insights/members` to DB-level pagination (`skip`/`take` + SQL `where` filters in `src/routes/adminInsights/membersListRoute.js`), replaced unbounded `orderItem.findMany` in `products.js` with 4 parallel `orderItem.groupBy` aggregations, added `take: 500` caps on Admin list queries (`leads.js`, `orders.js`, `retirementPlans.js`), and split `auth.js` (`622L → ~270L` + `auth/{helpers,profilePdpaRoutes}.js`) & `workshops.js` (`399L → ~240L` + `workshops/feedbackRoutes.js`).
    - Added 3 backend unit tests (`userCache`, `validators`, `dailySummaryQueue`) — **15/15 backend tests passing**.
  - **Phase B — Frontend Lean Component Splits, Zero `oxlint` Warnings & Polish (`living wealth 365 front end/`)**:
    - Split 4 large components by responsibility while preserving 100% of props/behavior: `TaxCalculator.jsx` (`715L → ~165L` + `TaxInputSections.jsx`, `TaxSummaryPanel.jsx`), `PersonalityAssessmentSection.jsx` (`654L → ~230L` + `PersonalityIntroView.jsx`, `PersonalityQuizViews.jsx`), `Navbar.jsx` (`614L → ~440L` + `navbar/MobileNavDrawer.jsx`), and `InsurancePlanFinder.jsx` (`647L → ~490L` + `PlanFinderResultCard.jsx`).
    - Extracted shared constants/helpers (`src/constants/orderStatusMeta.js`, `src/constants/heroSlots.js`, `src/utils/workshopMedia.js`), eliminated all **41 → 0** `oxlint` warnings (`set-state-in-effect` refactored to React 19 derived/keyed state + `useAutoSaveDraft` review fix), fixed dark-navy button/banner icon contrast (`text-amber-300` in `PdpaConsentGate.jsx`, `TaxSummaryPanel.jsx`, `InsurancePlanFinder.jsx`), and updated `activityLogger.js` to persist admin logs over HttpOnly Cookie without requiring `localStorage` token.
    - **Verification**: Backend `node --check` + `npm test` **15/15 passed** · Frontend `oxlint` **0 warnings / 0 errors** (158 files) · strict `no-undef` **0 real undefined symbols** · `npm test` **66/66 passed** · `vite build` **102 chunks, 0 circular imports**.
- **AIA Brochure 21-Plan Catalog, Verified Rate Engine & Plan Finder Updates (Dec 21–22, 2026)**:
  - **21 Active AIA Plans Synced in Supabase**: Synced 20 official AIA Thailand brochures (PDF + WebP covers on R2) + added `AIA Annuity Sure` (`aia-annuity-sure`, `RETIREMENT`) with verified `SU0215451` benefits; deactivated 5 legacy plans (`aia-health-happy`, `aia-health-saver`, `aia-infinite-care`, `aia-annuity-fix`, `aia-accident-rider-ai-rcc`).
  - **Plan Finder Updates (`6060e8b`, `5fe45da`)**: Added age bands `0–19`, `60–75`, `76–99` (with official AIA renewal rates for `76–98/90`), updated recommended budget to `10%–20%`, renamed `ลงทุนควบประกัน` → `ประกันควบการลงทุน`, added `เกษียณ & บำนาญ` (no "ลดหย่อนภาษี" copy), and added rider-only disclaimer (`ยังไม่รวมเบี้ยประกันภัยสัญญาหลัก`) on all 7 rider plans (`isRider: true`).
  - **AIA Annuity Sure PDF, Cover & Rate Table Completed (Dec 22, 2026)**: Uploaded official `AIA_Annuity_Sure.pdf` (`SU0215451 - 26/10/2023`, 6.1 MB) and page-1 WebP cover (`137 KB`) to Cloudflare R2 (`brochures/aia/aia-annuity-sure.pdf`, `brochures/aia/covers/aia-annuity-sure.webp`), linked in Supabase DB, and upgraded `aia-annuity-sure` in `aiaBrochureRates.js` to official `TABLE` mode using page-8 pay-to-60 annual rates (13 TABLE + 8 BESPOKE active AIA plans).
- **3-Agent Full QAQC, Prestige Filter, PDF Compression & Exact-Age Slider (`021d102` → `a2e80b3`, Dec 22–23, 2026)**:
  - **Full QAQC & Hardening (`021d102`)**: Verified live production (0 console errors, 0 4xx/5xx, 0 mobile overflow, 19/19 RLS, 21/21 R2 covers & PDFs). Fixed `Prisma.DbNull` for `infographicJson: null`, R2 orphan cleanup on `PATCH` (`extractR2Key` preserves `#lwframe`), hardened `isValidMediaUrl`, fixed `InsuranceInfographicEditor` typing/clearing bugs, CSP-safe inline PDF guards (`BlogDetailPage` & `InsurancePlanDetailPage`), `BlogFormModal` stale closure, `InsurancePlanFinder` KPI strip & `zen-dark` WCAG contrast.
  - **Prestige Filter, Infographic Limit Fix, UI/Microcopy Cleanup & 18 R2 PDFs Compressed (`a3ac572`)**: Expanded Zod limits in `insurancePlans.js` (`personaTags` 400 chars × 16, `kpis`/`flowSteps`/`recommendedFor`), added multi-tag **`ตระกูล Prestige`** (5 plans) + dual-tag **`AIA Health CI Hero`** (`HEALTH` + `CRITICAL_ILLNESS`), guarded Prestige 10M+ from `ESSENTIAL`/low-budget results, fixed mobile tab clipping (`SlidingGlassTabs.jsx`) & 2-column balance (`InsurancePlanDetailPage.jsx`), removed duplicate/verbose microcopy across 7 public pages, and compressed 18/21 AIA PDFs on R2 (`80.50 MB → 64.40 MB`, −20.0%, vector text intact).
  - **Automatic Lossless PDF Upload Compression (`6ace6cc`)**: Added `pdf-lib` + `src/lib/pdfOptimizer.js` into backend `src/routes/upload.js` (object streams, zero quality loss, fail-safe fallback) with `tests/pdfOptimizer.test.js` (**17/17 backend tests passing**).
  - **Step 4 Coverage Tier Priority & Exact-Age Slider 0–99 (`41ac6f9`, `a2e80b3`)**: Strengthened Step 4 tier ranking (`PREMIUM` prioritizes Prestige/high-tier plans + gold `Prestige • วงเงินสูง` badge); audited all 21 plans against official AIA PDFs (fixed `aia-infinite-wealth-prestige` `18–75`, `aia-ci-plus` renewal `98`, `renewalMaxAge` across 6 renewable riders, and remaining 7 DB `categoryName` values); replaced coarse age-band buttons with continuous **0–99 exact-age slider** (`−`/`+`/input/presets), per-plan `NEW` vs `RENEWAL` badges, and `ทั้งหมด / สัญญาหลัก / สัญญาเพิ่มเติม` contract filter (**73/73 frontend tests passing**, `oxlint` 0 warnings/errors, `vite build` 1.84s).
  - **Remaining Planned Backlog**: Click-to-play YouTube embeds (held pending placement confirmation), demo content cleanup before launch (products/workshops coming-soon text, subpage hero images, 5 `demo_*` accounts), and Auth/Notification backlog (Automated Lead/Order Email/LINE alerts, Reset Password via Email, Social Login, Account Verification).
- **New Year 2027 Theme, Liquid-Glass Welcome Splash, Key Rotation & Full Anti-AI-Slop Copy Overhaul (Jan 1, 2027)**:
  - **New Year 2027 Seasonal Theme (`3a380ab`, `4e75ac6`)**: Added `NEW_YEAR_2027` (Year of the Goat) theme with 60fps 2D Canvas fireworks (`fireworksCanvas.js`), peeking baby goat (`perch-goat-2027.png`), Admin 2×3 switcher, and a 2.0s frameless Liquid-Glass Home splash (`NewYearWelcomeSplash.jsx`, `seasonalSplashGate.js`, `splash-goat-2027.webp` 28 KB, Method 1 page-load gate, compositor-only reduced-motion CSS, 4 QAQC fixes). Activated live in Supabase `SiteConfig`.
  - **Production Key Rotation Verified (`760060f`)**: Added read-only `JWT_SECRET` decryption fallback in `src/lib/crypto.js` (+ unit test, **18/18 backend tests passing**). Rotated `ENCRYPTION_KEY`, `LEGACY_ENCRYPTION_KEY`, and `IP_HASH_SECRET` on both Render Production and local `.env`; verified `0` decryption artifacts in live `/admin/dashboard`.
  - **Full Site-Wide Anti-AI-Slop & Human-Write Copy Overhaul (`a54d685`, All 53 Audit Items)**: Cleaned all public pages, components, defaults, live Supabase `SiteConfig`, and live `workshops` DB rows — eliminated `Admin A & Admin B`, `PILLAR 7`, dev/Cloudflare R2 instructions, broken Hero multi-spaces, Hero CTA mismatch (`/workshops`), AI contrasts (`ไม่ใช่แค่... แต่คือ...`, `ไม่ได้เริ่มจาก...`), AI buzzwords (`สถาปัตยกรรมการเงิน`, `เพื่อนร่วมทาง`, `ผสาน`, `ปลดล็อก`, `ยกระดับ`), duplicate Tax/Wealth/Non-Life banners & auto-popup, redundant English parentheticals, and removed generic `AIA` brand mentions from UI copy (keeping official product names in DB intact). Bumped `lw365_site_customizer_v7`.
  - **5-Agent Commercial Readiness Audit & P0 Hardening Sprint (#1–#6, Jan 1, 2027)**:
    - **Completed P0 #1–#6**: Fixed `unhandledRejection` crash in `src/lib/dailySummaryQueue.js` (+ unit test); reassigned 36 `Post.authorId` rows to `admin1` and deleted all 4 unused `seed.js` `ADMIN` accounts (`admin_lw`, `joy_curator`, `top_curator`, `dr_kanokwan`) in live Supabase; locked `POST /api/orders` to `authenticateUser` + Bangkok `orderCode` + sorted product locking (deadlock-safe) + `isActive: true` + reject `price <= 0` + moved analytics upsert out of `$transaction`; ran `npm audit fix` on both repos (**0 vulnerabilities**, upgraded `axios`, `react-router-dom`, `vite 8.4.6`, `semver`); added 1-at-a-time 8 MB RAM-safe PDF optimizer guard + 15 MB upload cap + production R2 fail-fast + `R2_*`/`LEGACY_ENCRYPTION_KEY` in `render.yaml`/`.env.example`; fixed Frontend `api.js` 401 refresh expiry event & stale Bearer cleanup, `AuthContext.jsx` `safeStorage` + instant logout + `sessionChecked` + cookie-only session hydration, `ProtectedRoute.jsx` pre-verify spinner, `CartContext.jsx` logout leak fix, removed `FileUploadZone.jsx` prod `demoSession('ADMIN')` call & `AdminSiteCustomizerPage.jsx` false warning, and added null-guards in `AdminDashboardPage.jsx` & `AdminActivityLogPage.jsx`.
    - **Verification**: Backend `npm audit` **0 vulns** · `npm test` **21/21 passed** · Frontend `npm audit` **0 vulns** · `oxlint src` **0 warnings / 0 errors** (163 files) · `npm test` **77/77 passed** · `vite build` **95 chunks, 0 circular imports**.
    - **Remaining Commercial Backlog (Tracked in `roadmap.md` Phase 7)**: Render Dashboard `DATABASE_URL` `:6543` Transaction Pooler switch; **Held P0 #7** (Light-mode contrast & 16 `btn-secondary text-white` + LINE OA link), **Held P0 #8** (OIC license 10-digit + `/privacy` & `/terms` + `footer.disclaimer`), **P0 #9** (replace test products/workshops copy & 11 demo customer accounts), **P1 #10–#15** (Lead/Order notifications, PDPA Sec. 19/31/33 & append-only audit logs + Render PII re-wrap, Workshop review moderation, SEO `robots.txt`/`sitemap.xml`/404/bfcache, Accessibility & `"พักพลุ"` overlap, CMS race guards), and **P2 #16–#18** (Pure SVG Radar `-417 kB`, `-1.3 MB` legacy PNG purge, Native `<dialog>`, Enterprise Write/Integration/Load/iOS Safari testing).
