# 🗺️ Roadmap: Living Wealth 365 Web Application

แผนการพัฒนาระบบเว็บไซต์และระบบจัดการหลังบ้าน (Admin Dashboard) สำหรับแบรนด์ Living Wealth 365 โดยใช้ React.js และสถาปัตยกรรมที่รองรับบนโฮสติ้งของ Atom

---

## Phase 1: Discovery & Planning (สัปดาห์ที่ 1)
**เป้าหมาย:** สรุปขอบเขตงานและเตรียมความพร้อมด้านโครงสร้างพื้นฐาน
- [x] สรุป Feature Requirement ทั้งหมดกับลูกค้า (หน้า Public, Customer และ Admin)
- [x] สรุป Tech Stack: React.js (Vite), Tailwind CSS, daisyUI, `react-router-dom` (Pure JavaScript, No TypeScript)
- [x] ตรวจสอบสภาพแวดล้อม Hosting ของ Atom (Shared Hosting หรือ VPS) เพื่อเลือกแนวทาง Backend (Express.js ES Modules + Prisma ORM)
- [x] ออกแบบ Data Schema เบื้องต้น (Prisma Schema: User, Lead, Post, Product, Wishlist)
- [x] สรุปช่องทางการแจ้งเตือน Lead Form (เช่น LINE Notify หรือ Email)

---

## Phase 2: UI/UX Design & Theming (สัปดาห์ที่ 2)
**เป้าหมาย:** ออกแบบหน้าจอให้ตรงกับ CI แบรนด์และคอนเซปต์ Minimal/Zen
- [x] สร้าง Wireframe สรุป User Journey ตั้งแต่หน้าแรกจนถึงการกรอกฟอร์ม และบันทึก Wishlist
- [x] กำหนด Color Palette ใน Tailwind Config ตาม CI แบรนด์:
  - Primary: `#023E8D`
  - Secondary: `#FFB53B`
  - Accent: `#B62B1C`
  - Background: `#F5F7FA`
- [x] ออกแบบ UI Mockup หน้าสำคัญ: Home, Insurance (Life & Non-Life), Mu-Tae-Lu, Blog
- [x] ออกแบบหน้า Admin Dashboard และตารางข้อมูล (Lead Management CRM Pipeline)
- [x] จัดทำ Logo โปร่งใส 2 เวอร์ชัน (Light & Dark Theme)

---

## Phase 3: Frontend Development (สัปดาห์ที่ 3-4)
**เป้าหมาย:** พัฒนาระบบส่วนหน้าทั้งหมดและวาง Routing
- [x] Project Setup: สร้างโปรเจกต์ React + ติดตั้ง Tailwind CSS & daisyUI (Zen Glass Theme)
- [x] วางโครงสร้าง Layout: `<AppShell />` (Public Navbar/Footer) และ `<DashboardLayout />` (CRM Collapsible Sidebar)
- [x] พัฒนา Public Pages:
  - [x] หน้า Home (Hero, 6 Core Values, 3 Pillars, Featured Mutelu, Featured Blog, Lead Form)
  - [x] หน้า Life / Non-life Insurance (ข้อมูลจุดเด่น + `<LeadCaptureForm />`)
  - [x] หน้า Mu-Tae-Lu (แคตตาล็อกสินค้า + เครื่องคำนวณหินตามวันเกิด + Wishlist ❤️)
  - [x] หน้า Blog & Blog Detail (Grid บทความ + ตัวกรอง + หน้าอ่าน + แชร์)
  - [x] หน้า Login & Register (พร้อม Confirm Password Validation)
  - [x] หน้า Thank You (Tracking Pixel Simulation)
- [x] พัฒนา Customer & Admin Pages:
  - [x] หน้า Dashboard สมาชิก (ข้อมูลส่วนตัว + ประวัติ Lead + Wishlist)
  - [x] หน้า Dashboard แอดมิน (KPI Stats, ตาราง Leads, Interactive Status Changer, Note Modal)
  - [x] หน้า CMS (จัดการบทความและสินค้ามงคล)
- [x] ทำให้รองรับ Mobile Responsive (Mobile-first + Tablet/iPad + Desktop 100% Full Screen)
- [x] ระบบสลับ 2 ภาษา (🇹🇭 TH / 🇬🇧 EN) และ daisyUI Toast/Modal

---

## Phase 4: Backend & API Integration (สัปดาห์ที่ 5)
**เป้าหมาย:** เชื่อมต่อข้อมูลส่วนหน้ากับฐานข้อมูลและระบบแจ้งเตือน
- [ ] Setup Database (PostgreSQL / MySQL บนโฮสต์ Atom ด้วย Prisma ORM)
- [ ] สร้างระบบ Authentication (JWT + Password Hashing) สำหรับ Customer และ Admin Login
- [ ] พัฒนาและเชื่อมต่อ API สำหรับส่งข้อมูลจาก `<LeadCaptureForm />` เข้า Database
- [ ] เชื่อมต่อ API สำหรับดึงข้อมูลบล็อกและสินค้ามาแสดงผล
- [ ] ติดตั้งสคริปต์แจ้งเตือน (Webhook) ส่งเข้า LINE Notify / Email ทันทีเมื่อมี Lead ใหม่

---

## Phase 5: Testing & Quality Assurance (สัปดาห์ที่ 6)
**เป้าหมาย:** ทดสอบระบบให้ไร้ข้อผิดพลาดและพร้อมใช้งาน
- [ ] Cross-browser & Device Testing (ทดสอบบน Chrome, Safari, iOS, Android)
- [ ] ทดสอบการทำงานของฟอร์ม (Form Validation & Error Handling)
- [ ] ทดสอบระบบ Backend: การอัปเดตสถานะ Lead, การอัปโหลดภาพ
- [ ] ตรวจสอบ Performance และ SEO พื้นฐาน (Meta tags, รูปภาพที่ถูกบีบอัด)
- [ ] UAT (User Acceptance Testing) ให้ลูกค้าทดลองใช้งานและ Feedback

---

## Phase 6: Deployment & Launch (สัปดาห์ที่ 7)
**เป้าหมาย:** นำระบบขึ้นใช้งานจริงและส่งมอบ
- [x] Build React Application (`npm run build`)
- [x] ตั้งค่า Server/Hosting (Vercel Edge + Render Express + Supabase PostgreSQL + Cloudflare R2)
- [x] เชื่อมต่อ Domain Name (`https://www.livingwealth365.com`) และติดตั้ง SSL Certificate (HTTPS + HSTS อัตโนมัติ)
- [ ] ตรวจสอบระบบ Production และติดตั้งแจ้งเตือน Lead/Order (Email / LINE Messaging API)
- [ ] ติดตั้งเครื่องมือ Tracking (เช่น Google Analytics, Facebook Pixel — แบบเคารพ Cookie Consent PDPA)
- [ ] ส่งมอบงาน (Go-Live) พร้อมคู่มือการใช้งานระบบ Admin

---

## Phase 7: Commercial Launch Readiness Roadmap (ผลตรวจ 5-Agent Audit — 1 ม.ค. 2027)

### ✅ P0 ที่แก้ไขเสร็จและยืนยันผลแล้ว (Jan 1, 2027)
- [x] **P0 #1 — Backend Stability:** แก้บั๊ก `unhandledRejection` ใน `src/lib/dailySummaryQueue.js` (`.then(clear, clear)`) + เพิ่ม Unit Test
- [x] **P0 #2 — Production Admin Hygiene:** โอน `Post.authorId` ของ 36 บทความมาที่ `admin1` และลบ 4 บัญชี `ADMIN` จาก `seed.js` ที่ไม่ได้ใช้งาน (`admin_lw`, `joy_curator`, `top_curator`, `dr_kanokwan`) ออกจาก Supabase Production แล้ว
- [x] **P0 #3 — Orders Security & Checkout Integrity:** ล็อก `POST /api/orders` ด้วย `authenticateUser` (กัน Guest ยิง API ล็อกสต็อก), เปลี่ยน `orderCode` เป็นเวลาไทย (`getBangkokDateKey`), เรียงลำดับ `productId` กัน Deadlock, บังคับ `isActive: true` + ห้ามราคา `<= 0` และย้าย `dailyAnalyticsSummary.upsert` ออกนอก `$transaction`
- [x] **P0 #4 — Security CVEs:** รัน `npm audit fix` ทั้ง Frontend (`axios`, `react-router-dom`, `vite 8.4.6`) และ Backend (`semver`) เหลือ **0 vulnerabilities**
- [x] **P0 #5 — Render 512 MB RAM & Blueprint Safety:** คิวบีบ PDF ทีละ 1 ไฟล์ + ข้าม `pdf-lib` เมื่อไฟล์ > 8 MB, ลดเพดานอัปโหลดเป็น `15 MB`, บังคับไม่เขียน Ephemeral Disk บน Production, เติม `R2_*` และ `LEGACY_ENCRYPTION_KEY` ใน `render.yaml` & `.env.example`
- [x] **P0 #6 — Frontend Auth, Upload, Cart & Admin Safety:** เพิ่ม `lw365:session-expired` event ใน `api.js` + รองรับ Cookie-only session + ล้าง stale Bearer, ล้าง auth ทันทีตอน Logout + หุ้ม `localStorage` ด้วย safe helper ใน `AuthContext.jsx`, เพิ่ม `sessionChecked` ใน `ProtectedRoute.jsx`, แก้ Cart logout race ใน `CartContext.jsx`, ลบ `demoSession('ADMIN')` ใน `FileUploadZone.jsx` & แบนเนอร์หลอกใน `AdminSiteCustomizerPage.jsx`, ใส่ null-guard ใน `AdminDashboardPage.jsx` และ `AdminActivityLogPage.jsx`

### 🔴 P0 ที่ติดไว้รอทำต่อ (จำเป็นก่อนเปิดรับลูกค้าเชิงพาณิชย์เต็มรูปแบบ)
- [x] **P0 #5 (Render Dashboard + Local `.env`):** สลับ `DATABASE_URL` จาก Session Pooler (`:5432`) เป็น **Transaction Pooler (`:6543?sslmode=require&pgbouncer=true&connection_limit=5&pool_timeout=20`)** และคง `DIRECT_URL` ไว้ที่ `:5432` เรียบร้อยแล้ว (ยืนยันใช้งานจริงทั้ง Render Production และ Local Prisma)
- [ ] **P0 #7 — Contrast สี Light Mode & ลิงก์ LINE OA หน้าแรก:**
  - แก้กฎ unlayered CSS Light-Mode (`src/index.css:889-961`) ไม่ให้บังคับสีแดงทับบนการ์ด/ปุ่มกรมท่า (`1.72:1`) และเปลี่ยน `.btn-secondary:hover` จากสีแดง error เป็นสีทองเข้ม
  - แก้ปุ่ม `btn-secondary text-white` ทั้ง 16 จุด (`1.84:1`) เป็น `text-secondary-content` (`#332100`, `9.1:1`)
  - เพิ่มปุ่มเปิดแชท LINE OA `@livingwealth365` พร้อมแสดง ID/QR ใน `HomeSoftConnect.jsx` และรวมลิงก์ LINE ใน `CartDrawer` / `AccountCartPage` / `ProductDetailPage` ให้ชี้ตรง `@livingwealth365` เหมือนกันทั้งหมด
- [ ] **P0 #8 — ความน่าเชื่อถือด้านกฎหมาย คปภ. & PDPA:**
  - [x] สร้างหน้า `/privacy` (นโยบายความเป็นส่วนตัว PDPA ฉบับเต็ม) และ `/terms` (ข้อกำหนดการใช้งาน) พร้อมลิงก์จาก Footer, Cookie Banner และหน้าสมัครสมาชิก
  - [ ] แสดงชื่อ-นามสกุลและ **เลขใบอนุญาต คปภ. 10 หลัก** (ประกันชีวิต/วินาศภัย) บนหน้า `/about` และ Footer + แสดง `content.footer.disclaimer` ใน `Footer.jsx` และทำให้เบอร์โทร/อีเมลคลิก `tel:`/`mailto:` ได้
- [ ] **P0 #9 — ข้อมูลจริงในฐานข้อมูลก่อนรับลูกค้าจริง (ทำใน Admin CMS):**
  - แทนที่คำอธิบาย `"อยู่ระหว่างการทดสอบระบบครับ"` และรูป Unsplash ในสินค้าแร่ธาตุ 7 ชิ้น (`/admin/cms/products`)
  - ถอดป้าย `"!!! coming soon !!!"` / `"*** จะเปิดเร็วๆนี้***"` ออกจากเวิร์กชอป 3 หลักสูตรเมื่อพร้อมเปิดรับจอง (`/admin/cms/workshops`)
  - เปลี่ยนรูปปกชั่วคราวของ `/wellbeing` และ `/workshops` เป็นภาพจริง (หากต้องการปรับ)
  - ลบบัญชีลูกค้าทดสอบ 11 บัญชี (`demo_*`, `test_agent_debug`, `@example.com`) + 11 Leads / 3 Orders ทดสอบ

### 🟡 P1 — ความเสถียรใต้โหลด, การแจ้งเตือน, PDPA เต็มขั้น, SEO & Accessibility
- [ ] **P1 #10 — แจ้งเตือน Lead / Retirement / Order อัตโนมัติ + หมดอายุสต็อก `RESERVED`:** ส่งแจ้งเตือน Email (Resend/SMTP `Merp@livingwealth365.com`) และ/หรือ LINE Messaging API ทันทีเมื่อมีคำขอใหม่ + ระบบคืนสต็อกอัตโนมัติสำหรับออเดอร์ `RESERVED` ที่ค้างเกิน 48–72 ชม.
- [ ] **P1 #11 — PDPA & Audit Trail ระดับตรวจประเมิน:**
  - บังคับ `consentAccepted: true` + เก็บ `consentAt`/`consentVersion` ฝั่ง Server บน `POST /api/leads`
  - เติม `memberVisitLogs`, `cartItems`, และฟิลด์ที่ถอดรหัสแล้วใน `GET /api/auth/export-my-data` (ม.31)
  - ล้างชื่อผู้ใช้ใน `activity_logs.targetTitle` ตอน `DELETE /api/auth/me` (ม.33)
  - ทำให้ `activity_logs` เป็น append-only (ลบ `DELETE /api/activity-logs` และบันทึกจากฝั่ง Backend)
  - รันสคริปต์ Re-encrypt PII บน Render 1 ครั้งเพื่อย้ายทุกแถวมาอยู่บน `ENCRYPTION_KEY` ใหม่ + เพิ่ม `User.tokenVersion` ยกเลิก JWT ทันทีเมื่อ Logout
- [ ] **P1 #12 — ปิดช่องโหว่ย่อยฝั่ง API & รองรับ Corporate Workshop:**
  - [x] เปลี่ยนรีวิวเวิร์กชอป (`POST /api/workshops/feedbacks`) เป็น `isApproved: false` รอ Admin อนุมัติ + เพิ่ม Honeypot ใน `leads.js` และ `feedbackRoutes.js` (+ `workshopId` check, `P2003/P2025`, Zod `PATCH`)
  - [ ] เพิ่ม `take` limit บน `GET /api/posts?includeContent=true` และ route รายการที่ยังไม่มี cap
  - [ ] ปักหมุด R2 origin เฉพาะ `pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev` ใน `vercel.json` CSP, `BlogDetailPage`, `InsurancePlanDetailPage`, `r2.js`
  - [x] เพิ่ม Zod validation บน `feedbackRoutes`, `products` (`price` Decimal(10,2)/`aspect` enum/R2 `PATCH` cleanup/`P2025 → 404`), `posts` (`pillar`/`postType` enum + published empty-content guard), `birthDate` (ISO calendar validation), และ `server.closeIdleConnections()` + trailing-slash rate-limiter skip
  - [ ] เพิ่ม Zod validation บน `PUT /api/site-config`, `workshops`, ปิดช่อง CSRF เมื่อขาด `Origin`+`Sec-Fetch-Site`, และ map `P2025` → `404` ใน `workshops.js`
  - [x] แก้ Zod v4 `.partial()` + `.default()` ใน `products.js`, `insurancePlans.js`, `posts.js` + บล็อก `PATCH` เผยแพร่ร่างว่าง
  - [x] ปรับ Rate-Limit รองรับกลุ่มอบรม Corporate Workshop 50–100 คนบน Wi-Fi ออฟฟิศเดียวกัน (`GET=1,200/15m`, `Mutation=300/15m` ข้าม analytics endpoints, `auth=100/15m`, `lead=60/15m`, `analytics=180/1m`) + เพิ่ม `SIGTERM`/`SIGINT` graceful shutdown & `GET /api/health/ready` DB liveness probe (3s timeout)
  - [ ] เพิ่ม DB Index (`users` active/login/locked/suspended + `insurance_plans`) และ `prisma/migrations` history
- [ ] **P1 #13 — โครงสร้าง SEO Commercial & bfcache:** เพิ่ม `public/robots.txt`, `public/sitemap.xml`, หน้า 404 จริง, `<link rel="canonical">`, OG image `1200×630` + favicon ขนาดเล็ก, `<title>` & `<meta name="description">` ครบทุกหน้าสาธารณะ, ซ่อน `/preview/loading` ใน production, เปลี่ยน `vercel.json` เป็น `no-cache, must-revalidate` (เปิด bfcache)
- [ ] **P1 #14 — Accessibility, วัย 30–70 ปี & Live Visual Polish:**
  - ย้ายปุ่มลอย `"พักพลุ"` ไม่ให้ทับข้อความ Hero บน Desktop และการ์ดบน Mobile (และไม่ให้โดน `CookieConsentBanner` บัง)
  - ซิงก์ข้อความ Hero default ใน `siteCustomizerDefaults.js` ให้ตรงกับ Live DB (แก้กระพริบก่อน hydrate)
  - แก้ `ScrollToTop` ไม่ให้ขัดกับลิงก์ `/about#talk` และ `/wellbeing#personality`
  - [x] แก้ `<main>` ซ้อน 2 ชั้นบน Dashboard (`App.jsx` ใช้ `div` เมื่อ `isDashboard`) — ยืนยันด้วย Playwright `<main>=1` ทุกหน้า
  - [ ] เพิ่ม Skip Link + ขยายปุ่มสัมผัส (`Navbar`, `−`/`+`) `>=44px` + ขยายฟอนต์ error/disclaimer `>=13px` & inputs/selects `>=16px` + เชื่อม `htmlFor`/`id`/`autocomplete` + ซิงก์ `<html lang>` + ปิด `[class*="backdrop-blur"]` ใน `prefers-reduced-transparency` + body scroll lock ใน modal div
  - [ ] ลบคำว่า `ดูแผนประกัน AIA` จุดสุดท้ายใน `AccountHistoryPage.jsx:204` และแก้ลิงก์ `Footer.jsx:305`
- [ ] **P1 #15 — แก้ Race Condition & UX หน้าเครื่องมือ/CMS:**
  - ปิด `autoPromptPdpa` หน้าเกษียณ (เริ่มคำนวณบนเครื่องก่อน ขอ PDPA ตอนกดปรึกษา)
  - ซ่อนป้าย `5.0 (0 รีวิว)` เมื่อมี 0 รีวิว, ใส่ `if (saving) return;` ใน CMS, `AbortController` ใน `AdminInsightsPage`, แก้ `฿undefined` ใน `StoneCalculator`, เพิ่มปุ่ม Pause บนสไลด์เวิร์กชอปหน้าแรก, ซ่อนลิงก์ `/account/cart` & `/account/wishlist` สำหรับ Admin *(ล็อกการกด `+`/`-` รัวใน `CartContext` และ `authSeqRef` ใน `AuthContext` เสร็จแล้ว)*

### 🟢 P2 — Performance, UX ชั้นสูง & มาตรฐานทดสอบระดับองค์กร
- [ ] **P2 #16 — ลดขนาด Bundle, Chrome 60fps & Asset:**
  - [x] ปรับจูนความลื่น Chrome 60fps (`.zen-surface` `blur(6px)`, entry-only scroll reveals, `SeasonalOverlay` desktop DPR=1 + scroll-yield pause), แทนที่กราฟ Radar Recharts (`-411 kB`) ใน `PersonalityReport.jsx` ด้วย Pure SVG (`BigFiveRadarSvg.jsx`), แยก `RoleSwitcher` เฉพาะ DEV, ลบไฟล์ PNG/template ไม่ได้ใช้ 7 ไฟล์ (`~580 KB`) และแยก 5 ไฟล์ใหญ่เป็นหมวด Component ชัดเจน (`insurance/`, `mutelu/`, `life/`, `data/`)
  - [ ] ย้าย 16+ div modal มาใช้ Native `<dialog>` (และลบ `logo-light.png` / `logo-icon-light.png` เพิ่มเมื่อยกเลิก PNG fallback)
- [ ] **P2 #17 — ปิดการขาย & เนื้อหาสมบูรณ์:** เพิ่ม `embedded` prop บน `LeadCaptureForm` ลดการ์ดซ้อนการ์ดใน Modal, ปรับโทน `StoneCalculator` ให้สงบเข้าแบรนด์, แปลงป้าย `WEALTH`/`WELLBEING`/`LIFE`/`INNER_LIFE` เป็นภาษาไทย, เพิ่ม FAQ, เติมแผน `NON_LIFE` + `infographicJson`, คลิป YouTube แบบ Click-to-Play (รอยืนยันจุดวาง), Auth Backlog:
  - [x] Change Password + Forgot/Reset Password + Soft Email Verification ผ่าน Resend (`admin.register@livingwealth365.com` Verified + ทดสอบส่ง/รีเซ็ตจริงแล้ว) + First-Party API `https://api.livingwealth365.com` (Render SSL + Vercel `VITE_API_URL` Live & Verified!)
  - [ ] Social Login (Google OAuth 2.0 + LINE Login + Facebook Login)
- [ ] **P2 #18 — Enterprise Pre-Production Testing & In-App Browser Hardening:**
  - [x] Automated Write Integration Tests บน Docker Postgres 16 แยก (18/18 ผ่าน — Auth, Lockout, CSRF, Stock Race 2 คน, Double-Cancel Optimistic Lock, Partial PATCH 3 routes, PDPA ม.31/33)
  - [x] Staging Environment + Playwright Full Write E2E (9/9 ผ่าน, 0 console/page/5xx errors, `<main>=1`)
  - [x] Load/Stress Test (1,581/1,581 requests ผ่าน 100%, Peak RSS `213.9 / 512 MB`, PG Conns `6`, 100-user Corporate Wi-Fi Burst ผ่าน 100%)
  - [x] Docker DR Backup & Restore Drill (`pg_dump` → `pg_restore` → row count ตรงเป๊ะ 100% + ถอดรหัส AES-256-GCM ผ่าน)
  - [x] Thai Mobile & In-App Browser Code Hardening (แก้ sync `window.open` LINE share + fallback ใน `CartDrawer`/`AccountCartPage`, หุ้ม Web Storage ผ่าน `safeStorage.js`, ใส่ `copyText.js` fallback ครบ 8 จุด, `downloadBlob.js` หน่วง `revokeObjectURL` 10 วิ ครบ 4 จุด, `viewport-fit=cover`, อัปเกรด input อายุหน้า `/wealth` เป็น `16px`, First-Party `api.livingwealth365.com` แก้ iOS ITP — ยืนยันด้วย Playwright Matrix 0 crash บน Restricted WebView, 0px overflow, `Inputs < 16px: NONE`) — *เหลือเพียงทดสอบกดจริงบนเครื่อง iPhone Safari / LINE OA / Facebook Ads*
  - [ ] Production Monitoring Setup (สมัคร UptimeRobot ฟรีชี้ `/api/health/ready`, ติดตั้ง `@sentry/node` + PII scrubbing, และตั้ง GitHub Actions `pg_dump` รายวันเข้า Private R2)
