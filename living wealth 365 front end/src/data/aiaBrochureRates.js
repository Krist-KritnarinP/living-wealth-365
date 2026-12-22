// ============================================================================
// 📊 Living Wealth 365 — Verified AIA Thailand Brochure Rate Reference Tables
// Extracted directly from official AIA Thailand Product Brochures (20 active PDFs).
//
// Group 1 (12 plans): pricingMode = 'TABLE'
//   Exact standard annual premiums (THB/year) by gender, age band, and tier.
// Group 2 (8 plans): pricingMode = 'BESPOKE'
//   Unit Linked, Prestige (10M+ bespoke), Daily Hospital Benefit, and Add-on Rider.
//   Displays "ติดต่อทีมงาน Living Wealth 365 เพื่อประเมินเบี้ยจริง" instead of guessing.
// ============================================================================

/**
 * Age bands supported by the AIA Plan Finder.
 * Each band maps to actual AIA brochure underwriting brackets.
 */
export const BROCHURE_AGE_BANDS = [
  { id: '0_10', label: '0–10 ปี', sub: 'ทำให้ลูกน้อย', minAge: 0, maxAge: 10 },
  { id: '20_29', label: '20–29 ปี', sub: 'เริ่มทำงาน', minAge: 20, maxAge: 29 },
  { id: '30_39', label: '30–39 ปี', sub: 'สร้างครอบครัว', minAge: 30, maxAge: 39 },
  { id: '40_49', label: '40–49 ปี', sub: 'มั่นคง & ภาษี', minAge: 40, maxAge: 49 },
  { id: '50_59', label: '50–59 ปี', sub: 'เตรียมเกษียณ', minAge: 50, maxAge: 59 },
  { id: '60_PLUS', label: '61–65 ปี', sub: 'วัยเกษียณ', minAge: 61, maxAge: 65 },
];

/**
 * Helper to multiply per-1,000-sum-assured rates with volume discount.
 */
function fromRatePer1000(rateMin, rateMax, sumAssured, discountPer1000 = 0) {
  const units = sumAssured / 1000;
  const low = Math.round(Math.max(0.1, rateMin - discountPer1000) * units);
  const high = Math.round(Math.max(0.1, rateMax - discountPer1000) * units);
  return [Math.min(low, high), Math.max(low, high)];
}

/**
 * Builds [annualMin, annualMax] tables for per-1000 plans cleanly across genders and tiers.
 */
function buildPer1000Table(ratesByBand, tierSpecs) {
  const out = {};
  for (const [bandId, pair] of Object.entries(ratesByBand)) {
    out[bandId] = { MALE: {}, FEMALE: {} };
    for (const gender of ['MALE', 'FEMALE']) {
      const [rMin, rMax] = pair[gender];
      for (const [tierId, spec] of Object.entries(tierSpecs)) {
        out[bandId][gender][tierId] = {
          annualRange: fromRatePer1000(rMin, rMax, spec.sumAssured, spec.discount || 0),
          refLabel: spec.refLabel,
        };
      }
    }
  }
  return out;
}

export const AIA_PLAN_RATE_SPECS = {
  // ==========================================================================
  // GROUP 1: 12 PLANS WITH OFFICIAL AIA BROCHURE RATE TABLES
  // ==========================================================================

  'aia-health-starter': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาเพิ่มเติมสุขภาพ',
    planTier: 'ESSENTIAL',
    taxCap: 25000,
    minAge: 0,
    maxAge: 75,
    ageNote: 'รับประกันอายุ 15 วัน – 75 ปี (แบบ Balanced 11–75 ปี)',
    sourceNote: 'ตารางเบี้ยโบรชัวร์ AIA Health Starter (หน้า 8–9)',
    rates: {
      // 0–10 ปี: แบบ Begin (6–10 ปี ถึง 15 วัน–5 ปี)
      '0_10': {
        MALE: {
          ESSENTIAL: { annualRange: [17200, 32700], refLabel: 'แบบ Begin แผน 1500' },
          BALANCED: { annualRange: [28900, 55600], refLabel: 'แบบ Begin แผน 2500' },
          PREMIUM: { annualRange: [43700, 86700], refLabel: 'แบบ Begin แผน 4500' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [16200, 32600], refLabel: 'แบบ Begin แผน 1500' },
          BALANCED: { annualRange: [27400, 53600], refLabel: 'แบบ Begin แผน 2500' },
          PREMIUM: { annualRange: [41300, 83700], refLabel: 'แบบ Begin แผน 4500' },
        },
      },
      // 20–65 ปี: แบบ Balanced (ไม่มี Co-pay ใน รพ.ในสิทธิ)
      '20_29': {
        MALE: {
          ESSENTIAL: { annualRange: [4200, 4500], refLabel: 'แบบ Balanced แผน 1500' },
          BALANCED: { annualRange: [8600, 9500], refLabel: 'แบบ Balanced แผน 2500' },
          PREMIUM: { annualRange: [13000, 14500], refLabel: 'แบบ Balanced แผน 4500' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [4600, 4700], refLabel: 'แบบ Balanced แผน 1500' },
          BALANCED: { annualRange: [10000, 10400], refLabel: 'แบบ Balanced แผน 2500' },
          PREMIUM: { annualRange: [16100, 16600], refLabel: 'แบบ Balanced แผน 4500' },
        },
      },
      '30_39': {
        MALE: {
          ESSENTIAL: { annualRange: [4700, 5000], refLabel: 'แบบ Balanced แผน 1500' },
          BALANCED: { annualRange: [10000, 10400], refLabel: 'แบบ Balanced แผน 2500' },
          PREMIUM: { annualRange: [15200, 15800], refLabel: 'แบบ Balanced แผน 4500' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [5300, 5600], refLabel: 'แบบ Balanced แผน 1500' },
          BALANCED: { annualRange: [11200, 11600], refLabel: 'แบบ Balanced แผน 2500' },
          PREMIUM: { annualRange: [17400, 18000], refLabel: 'แบบ Balanced แผน 4500' },
        },
      },
      '40_49': {
        MALE: {
          ESSENTIAL: { annualRange: [5400, 5600], refLabel: 'แบบ Balanced แผน 1500' },
          BALANCED: { annualRange: [11200, 11600], refLabel: 'แบบ Balanced แผน 2500' },
          PREMIUM: { annualRange: [17000, 17600], refLabel: 'แบบ Balanced แผน 4500' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [6100, 6200], refLabel: 'แบบ Balanced แผน 1500' },
          BALANCED: { annualRange: [12600, 13600], refLabel: 'แบบ Balanced แผน 2500' },
          PREMIUM: { annualRange: [19500, 21800], refLabel: 'แบบ Balanced แผน 4500' },
        },
      },
      '50_59': {
        MALE: {
          ESSENTIAL: { annualRange: [7800, 10500], refLabel: 'แบบ Balanced แผน 1500' },
          BALANCED: { annualRange: [16100, 21100], refLabel: 'แบบ Balanced แผน 2500' },
          PREMIUM: { annualRange: [24400, 32100], refLabel: 'แบบ Balanced แผน 4500' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [8500, 11500], refLabel: 'แบบ Balanced แผน 1500' },
          BALANCED: { annualRange: [17700, 22700], refLabel: 'แบบ Balanced แผน 2500' },
          PREMIUM: { annualRange: [27200, 35100], refLabel: 'แบบ Balanced แผน 4500' },
        },
      },
      '60_PLUS': {
        MALE: {
          ESSENTIAL: { annualRange: [15200, 15200], refLabel: 'แบบ Balanced แผน 1500 (61–65 ปี)' },
          BALANCED: { annualRange: [28400, 28400], refLabel: 'แบบ Balanced แผน 2500 (61–65 ปี)' },
          PREMIUM: { annualRange: [43300, 43300], refLabel: 'แบบ Balanced แผน 4500 (61–65 ปี)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [16600, 16600], refLabel: 'แบบ Balanced แผน 1500 (61–65 ปี)' },
          BALANCED: { annualRange: [30700, 30700], refLabel: 'แบบ Balanced แผน 2500 (61–65 ปี)' },
          PREMIUM: { annualRange: [47600, 47600], refLabel: 'แบบ Balanced แผน 4500 (61–65 ปี)' },
        },
      },
    },
  },

  'aia-health-happy-kids': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาเพิ่มเติมสุขภาพ (เฉพาะเด็ก)',
    planTier: 'BALANCED',
    taxCap: 0,
    minAge: 0,
    maxAge: 10,
    ageNote: 'รับประกันเฉพาะเด็กอายุ 15 วัน – 10 ปีเท่านั้น',
    sourceNote: 'ตารางเบี้ยโบรชัวร์ AIA Health Happy Kids (หน้า 11, ความรับผิดส่วนแรก 10,000 บ.)',
    rates: {
      '0_10': {
        MALE: {
          ESSENTIAL: { annualRange: [28600, 53500], refLabel: 'แผน 1 ล้านบาท (Deduct 10,000 บ.)' },
          BALANCED: { annualRange: [39400, 73900], refLabel: 'แผน 5 ล้านบาท (Deduct 10,000 บ.)' },
          PREMIUM: { annualRange: [58500, 104700], refLabel: 'แผน 15 ล้านบาท (Deduct 10,000 บ.)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [24600, 47600], refLabel: 'แผน 1 ล้านบาท (Deduct 10,000 บ.)' },
          BALANCED: { annualRange: [34500, 64400], refLabel: 'แผน 5 ล้านบาท (Deduct 10,000 บ.)' },
          PREMIUM: { annualRange: [47700, 88500], refLabel: 'แผน 15 ล้านบาท (Deduct 10,000 บ.)' },
        },
      },
    },
  },

  'aia-health-ci-hero': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาเพิ่มเติมสุขภาพโรคร้ายแรง',
    planTier: 'BALANCED',
    taxCap: 25000,
    minAge: 0,
    maxAge: 65,
    ageNote: 'รับประกันอายุ 15 วัน – 65 ปี (คุ้มครองถึงอายุ 99 ปี)',
    sourceNote: 'ตารางเบี้ยโบรชัวร์ AIA Health CI Hero (หน้า 11, แบบ Balanced)',
    rates: {
      '0_10': {
        MALE: {
          ESSENTIAL: { annualRange: [6600, 17400], refLabel: 'แบบ Balanced แผน 2 ล้านบาท' },
          BALANCED: { annualRange: [7800, 21000], refLabel: 'แบบ Balanced แผน 6 ล้านบาท' },
          PREMIUM: { annualRange: [9000, 24300], refLabel: 'แบบ Balanced แผน 12 ล้านบาท' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [6000, 14400], refLabel: 'แบบ Balanced แผน 2 ล้านบาท' },
          BALANCED: { annualRange: [6900, 17100], refLabel: 'แบบ Balanced แผน 6 ล้านบาท' },
          PREMIUM: { annualRange: [7500, 19200], refLabel: 'แบบ Balanced แผน 12 ล้านบาท' },
        },
      },
      '20_29': {
        MALE: {
          ESSENTIAL: { annualRange: [4800, 6600], refLabel: 'แบบ Balanced แผน 2 ล้านบาท' },
          BALANCED: { annualRange: [6000, 8400], refLabel: 'แบบ Balanced แผน 6 ล้านบาท' },
          PREMIUM: { annualRange: [7200, 9900], refLabel: 'แบบ Balanced แผน 12 ล้านบาท' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [5400, 7800], refLabel: 'แบบ Balanced แผน 2 ล้านบาท' },
          BALANCED: { annualRange: [6600, 9600], refLabel: 'แบบ Balanced แผน 6 ล้านบาท' },
          PREMIUM: { annualRange: [8100, 12000], refLabel: 'แบบ Balanced แผน 12 ล้านบาท' },
        },
      },
      '30_39': {
        MALE: {
          ESSENTIAL: { annualRange: [8100, 11100], refLabel: 'แบบ Balanced แผน 2 ล้านบาท' },
          BALANCED: { annualRange: [10200, 14700], refLabel: 'แบบ Balanced แผน 6 ล้านบาท' },
          PREMIUM: { annualRange: [11700, 17100], refLabel: 'แบบ Balanced แผน 12 ล้านบาท' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [9000, 12600], refLabel: 'แบบ Balanced แผน 2 ล้านบาท' },
          BALANCED: { annualRange: [11100, 16200], refLabel: 'แบบ Balanced แผน 6 ล้านบาท' },
          PREMIUM: { annualRange: [14100, 19500], refLabel: 'แบบ Balanced แผน 12 ล้านบาท' },
        },
      },
      '40_49': {
        MALE: {
          ESSENTIAL: { annualRange: [14400, 20100], refLabel: 'แบบ Balanced แผน 2 ล้านบาท' },
          BALANCED: { annualRange: [17100, 25500], refLabel: 'แบบ Balanced แผน 6 ล้านบาท' },
          PREMIUM: { annualRange: [20400, 30900], refLabel: 'แบบ Balanced แผน 12 ล้านบาท' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [15600, 21900], refLabel: 'แบบ Balanced แผน 2 ล้านบาท' },
          BALANCED: { annualRange: [20100, 27000], refLabel: 'แบบ Balanced แผน 6 ล้านบาท' },
          PREMIUM: { annualRange: [24600, 33900], refLabel: 'แบบ Balanced แผน 12 ล้านบาท' },
        },
      },
      '50_59': {
        MALE: {
          ESSENTIAL: { annualRange: [25200, 34200], refLabel: 'แบบ Balanced แผน 2 ล้านบาท' },
          BALANCED: { annualRange: [33000, 43500], refLabel: 'แบบ Balanced แผน 6 ล้านบาท' },
          PREMIUM: { annualRange: [38400, 53700], refLabel: 'แบบ Balanced แผน 12 ล้านบาท' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [26400, 36000], refLabel: 'แบบ Balanced แผน 2 ล้านบาท' },
          BALANCED: { annualRange: [34500, 44400], refLabel: 'แบบ Balanced แผน 6 ล้านบาท' },
          PREMIUM: { annualRange: [38700, 54900], refLabel: 'แบบ Balanced แผน 12 ล้านบาท' },
        },
      },
      '60_PLUS': {
        MALE: {
          ESSENTIAL: { annualRange: [48000, 48000], refLabel: 'แบบ Balanced แผน 2 ล้านบาท (61–65 ปี)' },
          BALANCED: { annualRange: [58500, 58500], refLabel: 'แบบ Balanced แผน 6 ล้านบาท (61–65 ปี)' },
          PREMIUM: { annualRange: [65700, 65700], refLabel: 'แบบ Balanced แผน 12 ล้านบาท (61–65 ปี)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [48300, 48300], refLabel: 'แบบ Balanced แผน 2 ล้านบาท (61–65 ปี)' },
          BALANCED: { annualRange: [60600, 60600], refLabel: 'แบบ Balanced แผน 6 ล้านบาท (61–65 ปี)' },
          PREMIUM: { annualRange: [69000, 69000], refLabel: 'แบบ Balanced แผน 12 ล้านบาท (61–65 ปี)' },
        },
      },
    },
  },

  'aia-ci-plus': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาเพิ่มเติมโรคร้ายแรง',
    planTier: 'ESSENTIAL',
    taxCap: 25000,
    minAge: 0,
    maxAge: 75,
    ageNote: 'รับประกันอายุ 15 วัน – 75 ปี (คุ้มครองถึงอายุ 99 ปี)',
    sourceNote: 'ตารางอัตราเบี้ยมาตรฐาน AIA CI Plus (หน้า 5)',
    rates: buildPer1000Table(
      {
        '0_10': { MALE: [2.62, 2.62], FEMALE: [2.27, 2.27] },
        '20_29': { MALE: [2.89, 3.16], FEMALE: [2.15, 2.55] },
        '30_39': { MALE: [3.84, 5.23], FEMALE: [3.53, 4.60] },
        '40_49': { MALE: [10.19, 15.92], FEMALE: [6.38, 10.17] },
        '50_59': { MALE: [25.38, 42.31], FEMALE: [15.92, 26.09] },
        '60_PLUS': { MALE: [61.04, 61.04], FEMALE: [35.81, 35.81] },
      },
      {
        ESSENTIAL: { sumAssured: 500000, refLabel: 'อ้างอิงทุน 500,000 บ.' },
        BALANCED: { sumAssured: 1000000, refLabel: 'อ้างอิงทุน 1,000,000 บ.' },
        PREMIUM: { sumAssured: 2000000, refLabel: 'อ้างอิงทุน 2,000,000 บ.' },
      }
    ),
  },

  'aia-multi-pay-ci-plus': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาเพิ่มเติมโรคร้ายแรง (เคลมหลายครั้ง)',
    planTier: 'BALANCED',
    taxCap: 25000,
    minAge: 0,
    maxAge: 75,
    ageNote: 'รับประกันอายุ 15 วัน – 75 ปี (รวมสัญญาเพิ่มเติม Total Care)',
    sourceNote: 'ตารางอัตราเบี้ยมาตรฐาน AIA Multi-Pay CI Plus (หน้า 11–12)',
    rates: buildPer1000Table(
      {
        '0_10': { MALE: [4.61, 6.31], FEMALE: [3.83, 5.13] },
        '20_29': { MALE: [5.05, 5.56], FEMALE: [4.18, 4.73] },
        '30_39': { MALE: [6.61, 8.75], FEMALE: [6.23, 7.35] },
        '40_49': { MALE: [16.87, 27.70], FEMALE: [10.04, 16.31] },
        '50_59': { MALE: [49.73, 83.62], FEMALE: [29.16, 45.37] },
        '60_PLUS': { MALE: [130.07, 130.07], FEMALE: [69.55, 69.55] },
      },
      {
        ESSENTIAL: { sumAssured: 500000, refLabel: 'อ้างอิงทุน 500,000 บ.' },
        BALANCED: { sumAssured: 1000000, refLabel: 'อ้างอิงทุน 1,000,000 บ.' },
        PREMIUM: { sumAssured: 2000000, refLabel: 'อ้างอิงทุน 2,000,000 บ.' },
      }
    ),
  },

  'aia-ci-procare': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาหลักชีวิต + โรคร้ายแรง (เบี้ยคงที่ 20 ปี)',
    planTier: 'BALANCED',
    taxCap: 100000,
    minAge: 0,
    maxAge: 60,
    ageNote: 'รับประกันอายุ 15 วัน – 60 ปี (ชำระเบี้ยคงที่ 20 ปี)',
    sourceNote: 'ตารางเบี้ยมาตรฐาน AIA CI ProCare (หน้า 18, หักส่วนลดทุนแล้ว)',
    rates: {
      '0_10': {
        MALE: {
          ESSENTIAL: { annualRange: [17385, 22815], refLabel: 'ทุน 500,000 บ. (ชำระเบี้ย 20 ปี)' },
          BALANCED: { annualRange: [33270, 44130], refLabel: 'ทุน 1,000,000 บ. (ชำระเบี้ย 20 ปี)' },
          PREMIUM: { annualRange: [66540, 88260], refLabel: 'ทุน 2,000,000 บ. (ชำระเบี้ย 20 ปี)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [14940, 18715], refLabel: 'ทุน 500,000 บ. (ชำระเบี้ย 20 ปี)' },
          BALANCED: { annualRange: [28380, 35930], refLabel: 'ทุน 1,000,000 บ. (ชำระเบี้ย 20 ปี)' },
          PREMIUM: { annualRange: [56760, 71860], refLabel: 'ทุน 2,000,000 บ. (ชำระเบี้ย 20 ปี)' },
        },
      },
      '20_29': {
        MALE: {
          ESSENTIAL: { annualRange: [30290, 39790], refLabel: 'ทุน 500,000 บ. (ชำระเบี้ย 20 ปี)' },
          BALANCED: { annualRange: [59080, 78080], refLabel: 'ทุน 1,000,000 บ. (ชำระเบี้ย 20 ปี)' },
          PREMIUM: { annualRange: [118160, 156160], refLabel: 'ทุน 2,000,000 บ. (ชำระเบี้ย 20 ปี)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [24755, 31755], refLabel: 'ทุน 500,000 บ. (ชำระเบี้ย 20 ปี)' },
          BALANCED: { annualRange: [48010, 62010], refLabel: 'ทุน 1,000,000 บ. (ชำระเบี้ย 20 ปี)' },
          PREMIUM: { annualRange: [96020, 124020], refLabel: 'ทุน 2,000,000 บ. (ชำระเบี้ย 20 ปี)' },
        },
      },
      '30_39': {
        MALE: {
          ESSENTIAL: { annualRange: [41080, 54430], refLabel: 'ทุน 500,000 บ. (ชำระเบี้ย 20 ปี)' },
          BALANCED: { annualRange: [80660, 107360], refLabel: 'ทุน 1,000,000 บ. (ชำระเบี้ย 20 ปี)' },
          PREMIUM: { annualRange: [161320, 214720], refLabel: 'ทุน 2,000,000 บ. (ชำระเบี้ย 20 ปี)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [32685, 42900], refLabel: 'ทุน 500,000 บ. (ชำระเบี้ย 20 ปี)' },
          BALANCED: { annualRange: [63870, 84300], refLabel: 'ทุน 1,000,000 บ. (ชำระเบี้ย 20 ปี)' },
          PREMIUM: { annualRange: [127740, 168600], refLabel: 'ทุน 2,000,000 บ. (ชำระเบี้ย 20 ปี)' },
        },
      },
      '40_49': {
        MALE: {
          ESSENTIAL: { annualRange: [56155, 80200], refLabel: 'ทุน 500,000 บ. (ชำระเบี้ย 20 ปี)' },
          BALANCED: { annualRange: [110810, 158900], refLabel: 'ทุน 1,000,000 บ. (ชำระเบี้ย 20 ปี)' },
          PREMIUM: { annualRange: [221620, 317800], refLabel: 'ทุน 2,000,000 บ. (ชำระเบี้ย 20 ปี)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [44200, 60885], refLabel: 'ทุน 500,000 บ. (ชำระเบี้ย 20 ปี)' },
          BALANCED: { annualRange: [86900, 120270], refLabel: 'ทุน 1,000,000 บ. (ชำระเบี้ย 20 ปี)' },
          PREMIUM: { annualRange: [173800, 240540], refLabel: 'ทุน 2,000,000 บ. (ชำระเบี้ย 20 ปี)' },
        },
      },
      '50_59': {
        MALE: {
          ESSENTIAL: { annualRange: [84565, 144615], refLabel: 'ทุน 500,000 บ. (ชำระเบี้ย 20 ปี)' },
          BALANCED: { annualRange: [167630, 287730], refLabel: 'ทุน 1,000,000 บ. (ชำระเบี้ย 20 ปี)' },
          PREMIUM: { annualRange: [335260, 575460], refLabel: 'ทุน 2,000,000 บ. (ชำระเบี้ย 20 ปี)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [63425, 98185], refLabel: 'ทุน 500,000 บ. (ชำระเบี้ย 20 ปี)' },
          BALANCED: { annualRange: [125350, 194870], refLabel: 'ทุน 1,000,000 บ. (ชำระเบี้ย 20 ปี)' },
          PREMIUM: { annualRange: [250700, 389740], refLabel: 'ทุน 2,000,000 บ. (ชำระเบี้ย 20 ปี)' },
        },
      },
    },
  },

  'aia-ci-supercare': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาหลักชีวิต + โรคร้ายแรง (20/99)',
    planTier: 'BALANCED',
    taxCap: 100000,
    minAge: 0,
    maxAge: 70,
    ageNote: 'รับประกันอายุ 15 วัน – 70 ปี (เลือกชำระเบี้ย 10 หรือ 20 ปี)',
    sourceNote: 'ตารางเบี้ยมาตรฐาน AIA CI SuperCare 20/99 (หน้า 5–6, หักส่วนลดทุนแล้ว)',
    rates: buildPer1000Table(
      {
        '0_10': { MALE: [22.20, 25.53], FEMALE: [20.42, 23.14] },
        '20_29': { MALE: [30.16, 36.05], FEMALE: [27.92, 33.21] },
        '30_39': { MALE: [36.85, 45.68], FEMALE: [33.91, 42.45] },
        '40_49': { MALE: [45.68, 62.92], FEMALE: [42.45, 56.71] },
        '50_59': { MALE: [62.92, 100.65], FEMALE: [56.71, 79.47] },
        '60_PLUS': { MALE: [100.65, 128.52], FEMALE: [79.47, 96.58] },
      },
      {
        ESSENTIAL: { sumAssured: 500000, discount: 0.5, refLabel: 'แบบ 20/99 ทุน 500,000 บ.' },
        BALANCED: { sumAssured: 1000000, discount: 1.5, refLabel: 'แบบ 20/99 ทุน 1,000,000 บ.' },
        PREMIUM: { sumAssured: 2000000, discount: 1.5, refLabel: 'แบบ 20/99 ทุน 2,000,000 บ.' },
      }
    ),
  },

  'aia-ci-supercare-prestige': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาหลักชีวิต + โรคร้ายแรง (Prestige 5M+)',
    planTier: 'PREMIUM',
    taxCap: 100000,
    minAge: 0,
    maxAge: 70,
    ageNote: 'รับประกันอายุ 15 วัน – 70 ปี (ทุนประกันตั้งแต่ 5 ล้านบาทขึ้นไป)',
    sourceNote: 'ตารางเบี้ยมาตรฐาน AIA CI SuperCare 20/99 ระดับ Prestige (หักส่วนลด 2 บ./1,000)',
    rates: buildPer1000Table(
      {
        '0_10': { MALE: [22.20, 25.53], FEMALE: [20.42, 23.14] },
        '20_29': { MALE: [30.16, 36.05], FEMALE: [27.92, 33.21] },
        '30_39': { MALE: [36.85, 45.68], FEMALE: [33.91, 42.45] },
        '40_49': { MALE: [45.68, 62.92], FEMALE: [42.45, 56.71] },
        '50_59': { MALE: [62.92, 100.65], FEMALE: [56.71, 79.47] },
        '60_PLUS': { MALE: [100.65, 128.52], FEMALE: [79.47, 96.58] },
      },
      {
        ESSENTIAL: { sumAssured: 5000000, discount: 2.0, refLabel: 'แบบ 20/99 ทุน 5,000,000 บ.' },
        BALANCED: { sumAssured: 5000000, discount: 2.0, refLabel: 'แบบ 20/99 ทุน 5,000,000 บ.' },
        PREMIUM: { sumAssured: 10000000, discount: 2.0, refLabel: 'แบบ 20/99 ทุน 10,000,000 บ.' },
      }
    ),
  },

  'aia-20-pay-life': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาหลักตลอดชีพ (ชำระเบี้ย 20 ปี)',
    planTier: 'ESSENTIAL',
    taxCap: 100000,
    minAge: 0,
    maxAge: 70,
    ageNote: 'รับประกันอายุ 1 เดือน – 70 ปี (คุ้มครองตลอดชีพถึงอายุ 99 ปี)',
    sourceNote: 'ตารางเบี้ยมาตรฐาน AIA 20Pay Life (หน้า 5, หักส่วนลดทุนแล้ว)',
    rates: buildPer1000Table(
      {
        '0_10': { MALE: [12.76, 14.68], FEMALE: [11.47, 12.66] },
        '20_29': { MALE: [17.58, 21.02], FEMALE: [14.90, 17.72] },
        '30_39': { MALE: [21.50, 27.04], FEMALE: [18.11, 22.67] },
        '40_49': { MALE: [27.80, 36.57], FEMALE: [23.30, 30.59] },
        '50_59': { MALE: [37.81, 53.33], FEMALE: [31.62, 44.44] },
        '60_PLUS': { MALE: [58.42, 69.89], FEMALE: [48.59, 59.32] },
      },
      {
        ESSENTIAL: { sumAssured: 300000, discount: 1.0, refLabel: 'อ้างอิงทุน 300,000 บ.' },
        BALANCED: { sumAssured: 500000, discount: 1.0, refLabel: 'อ้างอิงทุน 500,000 บ.' },
        PREMIUM: { sumAssured: 1000000, discount: 2.0, refLabel: 'อ้างอิงทุน 1,000,000 บ.' },
      }
    ),
  },

  'aia-endowment-15-25': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาหลักสะสมทรัพย์ (15/25)',
    planTier: 'BALANCED',
    taxCap: 100000,
    minAge: 0,
    maxAge: 70,
    ageNote: 'รับประกันอายุ 15 วัน – 70 ปี (ชาย/หญิงอัตราเบี้ยเท่ากัน)',
    sourceNote: 'ตารางเบี้ยมาตรฐาน AIA Endowment 15/25 (หน้า 5, หักส่วนลดทุนแล้ว)',
    rates: buildPer1000Table(
      {
        '0_10': { MALE: [82, 82], FEMALE: [82, 82] },
        '20_29': { MALE: [82, 82], FEMALE: [82, 82] },
        '30_39': { MALE: [82, 83], FEMALE: [82, 83] },
        '40_49': { MALE: [84, 86], FEMALE: [84, 86] },
        '50_59': { MALE: [88, 90], FEMALE: [88, 90] },
        '60_PLUS': { MALE: [90, 90], FEMALE: [90, 90] },
      },
      {
        ESSENTIAL: { sumAssured: 100000, discount: 0, refLabel: 'อ้างอิงทุนขั้นต่ำ 100,000 บ.' },
        BALANCED: { sumAssured: 300000, discount: 1.0, refLabel: 'อ้างอิงทุน 300,000 บ.' },
        PREMIUM: { sumAssured: 600000, discount: 1.5, refLabel: 'อ้างอิงทุน 600,000 บ.' },
      }
    ),
  },

  'aia-excellent': {
    pricingMode: 'TABLE',
    planKind: 'สัญญาหลักสะสมทรัพย์ (20/20)',
    planTier: 'BALANCED',
    taxCap: 100000,
    minAge: 0,
    maxAge: 75,
    ageNote: 'รับประกันอายุ 1 เดือน – 75 ปี (ชาย/หญิงอัตราเบี้ยเท่ากัน)',
    sourceNote: 'ตารางเบี้ยมาตรฐาน AIA Excellent (หน้า 5, หักส่วนลดทุนแล้ว)',
    rates: buildPer1000Table(
      {
        '0_10': { MALE: [152.9, 152.9], FEMALE: [152.9, 152.9] },
        '20_29': { MALE: [152.9, 152.9], FEMALE: [152.9, 152.9] },
        '30_39': { MALE: [152.9, 153.6], FEMALE: [152.9, 153.6] },
        '40_49': { MALE: [154.9, 156.5], FEMALE: [154.9, 156.5] },
        '50_59': { MALE: [158.2, 160.6], FEMALE: [158.2, 160.6] },
        '60_PLUS': { MALE: [161.7, 164.1], FEMALE: [161.7, 164.1] },
      },
      {
        ESSENTIAL: { sumAssured: 100000, discount: 0, refLabel: 'อ้างอิงทุนขั้นต่ำ 100,000 บ.' },
        BALANCED: { sumAssured: 250000, discount: 1.0, refLabel: 'อ้างอิงทุน 250,000 บ.' },
        PREMIUM: { sumAssured: 500000, discount: 1.0, refLabel: 'อ้างอิงทุน 500,000 บ.' },
      }
    ),
  },

  'aia-pa-personal-accident': {
    pricingMode: 'TABLE',
    planKind: 'ประกันอุบัติเหตุส่วนบุคคล (รายปี)',
    planTier: 'ESSENTIAL',
    taxCap: 0,
    minAge: 0,
    maxAge: 74,
    ageNote: 'รับประกันอายุ 15 วัน – 74 ปี (ขึ้นอยู่กับแพ็กเกจและขั้นอาชีพ)',
    sourceNote: 'ตารางเบี้ยโบรชัวร์ AIA PA 2023 (หน้า 4–5, ขั้นอาชีพ 1)',
    rates: {
      '0_10': {
        MALE: {
          ESSENTIAL: { annualRange: [3900, 3900], refLabel: 'แผน AIANPA3900 (ขั้นอาชีพ 1)' },
          BALANCED: { annualRange: [4600, 5500], refLabel: 'แผน AIANPA4600 – 5500' },
          PREMIUM: { annualRange: [5500, 5500], refLabel: 'แผน AIANPA5500 (ค่ารักษา 1 แสน)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [3900, 3900], refLabel: 'แผน AIANPA3900 (ขั้นอาชีพ 1)' },
          BALANCED: { annualRange: [4600, 5500], refLabel: 'แผน AIANPA4600 – 5500' },
          PREMIUM: { annualRange: [5500, 5500], refLabel: 'แผน AIANPA5500 (ค่ารักษา 1 แสน)' },
        },
      },
      '20_29': {
        MALE: {
          ESSENTIAL: { annualRange: [3300, 3900], refLabel: 'แผน AIANPA3300 – 3900 (อาชีพ 1)' },
          BALANCED: { annualRange: [4600, 5500], refLabel: 'แผน AIANPA4600 – 5500 (อาชีพ 1)' },
          PREMIUM: { annualRange: [7900, 32000], refLabel: 'แผน AIANPA7900 – 32K (อาชีพ 1)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [3300, 3900], refLabel: 'แผน AIANPA3300 – 3900 (อาชีพ 1)' },
          BALANCED: { annualRange: [4600, 5500], refLabel: 'แผน AIANPA4600 – 5500 (อาชีพ 1)' },
          PREMIUM: { annualRange: [7900, 32000], refLabel: 'แผน AIANPA7900 – 32K (อาชีพ 1)' },
        },
      },
      '30_39': {
        MALE: {
          ESSENTIAL: { annualRange: [3300, 3900], refLabel: 'แผน AIANPA3300 – 3900 (อาชีพ 1)' },
          BALANCED: { annualRange: [4600, 5500], refLabel: 'แผน AIANPA4600 – 5500 (อาชีพ 1)' },
          PREMIUM: { annualRange: [7900, 32000], refLabel: 'แผน AIANPA7900 – 32K (อาชีพ 1)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [3300, 3900], refLabel: 'แผน AIANPA3300 – 3900 (อาชีพ 1)' },
          BALANCED: { annualRange: [4600, 5500], refLabel: 'แผน AIANPA4600 – 5500 (อาชีพ 1)' },
          PREMIUM: { annualRange: [7900, 32000], refLabel: 'แผน AIANPA7900 – 32K (อาชีพ 1)' },
        },
      },
      '40_49': {
        MALE: {
          ESSENTIAL: { annualRange: [3300, 3900], refLabel: 'แผน AIANPA3300 – 3900 (อาชีพ 1)' },
          BALANCED: { annualRange: [4600, 5500], refLabel: 'แผน AIANPA4600 – 5500 (อาชีพ 1)' },
          PREMIUM: { annualRange: [7900, 32000], refLabel: 'แผน AIANPA7900 – 32K (อาชีพ 1)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [3300, 3900], refLabel: 'แผน AIANPA3300 – 3900 (อาชีพ 1)' },
          BALANCED: { annualRange: [4600, 5500], refLabel: 'แผน AIANPA4600 – 5500 (อาชีพ 1)' },
          PREMIUM: { annualRange: [7900, 32000], refLabel: 'แผน AIANPA7900 – 32K (อาชีพ 1)' },
        },
      },
      '50_59': {
        MALE: {
          ESSENTIAL: { annualRange: [3300, 3900], refLabel: 'แผน AIANPA3300 – 3900 (อาชีพ 1)' },
          BALANCED: { annualRange: [4600, 5500], refLabel: 'แผน AIANPA4600 – 5500 (อาชีพ 1)' },
          PREMIUM: { annualRange: [7900, 32000], refLabel: 'แผน AIANPA7900 – 32K (อาชีพ 1)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [3300, 3900], refLabel: 'แผน AIANPA3300 – 3900 (อาชีพ 1)' },
          BALANCED: { annualRange: [4600, 5500], refLabel: 'แผน AIANPA4600 – 5500 (อาชีพ 1)' },
          PREMIUM: { annualRange: [7900, 32000], refLabel: 'แผน AIANPA7900 – 32K (อาชีพ 1)' },
        },
      },
      '60_PLUS': {
        MALE: {
          ESSENTIAL: { annualRange: [3900, 4700], refLabel: 'แผน AIANPA3300 – 3900 (61–65 ปี)' },
          BALANCED: { annualRange: [5000, 6000], refLabel: 'แผน AIANPA4600 – 5500 (61–65 ปี)' },
          PREMIUM: { annualRange: [8650, 38400], refLabel: 'แผน AIANPA7900 – 32K (61–65 ปี)' },
        },
        FEMALE: {
          ESSENTIAL: { annualRange: [3900, 4700], refLabel: 'แผน AIANPA3300 – 3900 (61–65 ปี)' },
          BALANCED: { annualRange: [5000, 6000], refLabel: 'แผน AIANPA4600 – 5500 (61–65 ปี)' },
          PREMIUM: { annualRange: [8650, 38400], refLabel: 'แผน AIANPA7900 – 32K (61–65 ปี)' },
        },
      },
    },
  },

  // ==========================================================================
  // GROUP 2: 8 BESPOKE / UNIT LINKED / PRESTIGE / RIDER PLANS
  // (No guessed premium math — refer directly to Living Wealth 365 advisors)
  // ==========================================================================

  'aia-issara-plus': {
    pricingMode: 'BESPOKE',
    planKind: 'Unit Linked (กำหนดงบเบี้ยเองได้)',
    planTier: 'BALANCED',
    taxCap: 100000,
    minAge: 0,
    maxAge: 70,
    ageNote: 'รับประกันอายุ 15 วัน – 70 ปี',
    bespokeHeadline: 'ติดต่อทีมงาน Living Wealth 365 เพื่อประเมินเบี้ยและจัดพอร์ต',
    bespokeSubtext: 'แผน Unit Linked กำหนดงบเบี้ยประกัน สัดส่วนกองทุน และทุนชีวิตได้ตามเป้าหมายเฉพาะบุคคล',
  },
  'aia-issara-prestige-plus': {
    pricingMode: 'BESPOKE',
    planKind: 'Unit Linked • Prestige (ทุน 10M+)',
    planTier: 'PREMIUM',
    taxCap: 100000,
    minAge: 0,
    maxAge: 70,
    ageNote: 'รับประกันอายุ 15 วัน – 70 ปี (ทุนประกันตั้งแต่ 10 ล้านบาทขึ้นไป)',
    bespokeHeadline: 'ติดต่อทีมงาน Living Wealth 365 เพื่อประเมินเบี้ยและจัดพอร์ต',
    bespokeSubtext: 'แผน Prestige ทุนประกันขั้นต่ำ 10 ล้านบาท พร้อมส่วนลด COI คำนวณตามอายุ สุขภาพ และพอร์ตลงทุนจริง',
  },
  'aia-wealth-max': {
    pricingMode: 'BESPOKE',
    planKind: 'Unit Linked (สะสมความมั่งคั่งระยะยาว)',
    planTier: 'BALANCED',
    taxCap: 100000,
    minAge: 0,
    maxAge: 60,
    ageNote: 'รับประกันอายุ 15 วัน – 60 ปี',
    bespokeHeadline: 'ติดต่อทีมงาน Living Wealth 365 เพื่อประเมินเบี้ยและจัดพอร์ต',
    bespokeSubtext: 'กำหนดเบี้ยประกันหลักและแผนการลงทุนระยะยาวเฉพาะบุคคล พร้อมจำลองโบนัสพาวเวอร์อัพตามเงื่อนไข',
  },
  'aia-wealth-max-prestige': {
    pricingMode: 'BESPOKE',
    planKind: 'Unit Linked • Prestige (ทุน 10M+)',
    planTier: 'PREMIUM',
    taxCap: 100000,
    minAge: 0,
    maxAge: 60,
    ageNote: 'รับประกันอายุ 15 วัน – 60 ปี (ทุนประกันตั้งแต่ 10 ล้านบาทขึ้นไป)',
    bespokeHeadline: 'ติดต่อทีมงาน Living Wealth 365 เพื่อประเมินเบี้ยและจัดพอร์ต',
    bespokeSubtext: 'แผน Prestige ทุนขั้นต่ำ 10 ล้านบาท ประเมินเบี้ยและแบบจำลองพอร์ตเฉพาะบุคคลโดยที่ปรึกษา',
  },
  'aia-infinite-wealth-prestige': {
    pricingMode: 'BESPOKE',
    planKind: 'Unit Linked • Prestige (ส่งต่อความมั่งคั่ง)',
    planTier: 'PREMIUM',
    taxCap: 100000,
    minAge: 0,
    maxAge: 70,
    ageNote: 'รับประกันอายุ 15 วัน – 70 ปี (กลุ่มสินทรัพย์สูง)',
    bespokeHeadline: 'ติดต่อทีมงาน Living Wealth 365 เพื่อประเมินเบี้ยและจัดพอร์ต',
    bespokeSubtext: 'ออกแบบทุนส่งต่อความมั่งคั่งและพอร์ตการลงทุนระดับสากลเฉพาะบุคคล',
  },
  'aia-legacy-prestige': {
    pricingMode: 'BESPOKE',
    planKind: 'ตลอดชีพ • Prestige (ทุน 10M+)',
    planTier: 'PREMIUM',
    taxCap: 100000,
    minAge: 0,
    maxAge: 75,
    ageNote: 'รับประกันอายุ 1 เดือน – 75 ปี (ทุนประกันระดับ Prestige)',
    bespokeHeadline: 'ติดต่อทีมงาน Living Wealth 365 เพื่อตรวจสอบราคาประเมิน',
    bespokeSubtext: 'คำนวณเบี้ยประกันจริงตามอายุ เพศ ระยะชำระเบี้ย (5/10/15/20 ปี) และเกณฑ์สุขภาพ Preferred Rate',
  },
  'aia-hb-extra': {
    pricingMode: 'BESPOKE',
    planKind: 'สัญญาเพิ่มเติมชดเชยรายได้รายวัน',
    planTier: 'ESSENTIAL',
    taxCap: 25000,
    minAge: 0,
    maxAge: 70,
    ageNote: 'รับประกันอายุ 1 เดือน – 70 ปี (แนบท้ายสัญญาหลัก)',
    bespokeHeadline: 'ติดต่อทีมงาน Living Wealth 365 เพื่อตรวจสอบราคาประเมิน',
    bespokeSubtext: 'คำนวณเบี้ยประกันจริงตามอายุ เพศ และวงเงินชดเชยรายวันที่ต้องการ (เช่น 1,000–5,000 บ./วัน)',
  },
  'aia-ci-topup': {
    pricingMode: 'BESPOKE',
    planKind: 'บันทึกสลักหลัง (แนบท้าย AIA CI Plus เท่านั้น)',
    planTier: 'ESSENTIAL',
    taxCap: 25000,
    minAge: 0,
    maxAge: 75,
    ageNote: 'รับประกันอายุ 15 วัน – 75 ปี (ซื้อแนบท้าย AIA CI Plus เท่านั้น)',
    bespokeHeadline: 'ติดต่อทีมงาน Living Wealth 365 เพื่อตรวจสอบราคาประเมิน',
    bespokeSubtext: 'บันทึกสลักหลังวงเงิน 40% ของทุน AIA CI Plus คำนวณเบี้ยคู่กับสัญญาหลักและ AIA CI Plus ที่เลือก',
  },
};
