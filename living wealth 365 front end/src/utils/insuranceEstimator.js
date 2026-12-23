// ==========================================
// 🎯 Living Wealth 365 — AIA Plan Finder & Verified Brochure Premium Estimator
// Pure JavaScript logic powered by official AIA Thailand brochure rate tables
// (13 table-backed plans + 8 bespoke advisor-quoted plans).
// ==========================================
import { BROCHURE_AGE_BANDS, AIA_PLAN_RATE_SPECS } from '../data/aiaBrochureRates.js';

export const GENDER_OPTIONS = [
  { id: 'FEMALE', label: 'หญิง', shortLabel: 'หญิง' },
  { id: 'MALE', label: 'ชาย', shortLabel: 'ชาย' },
];

export const AGE_BANDS = BROCHURE_AGE_BANDS;

export const AGE_PRESETS = [
  { age: 5, label: '5 ปี' },
  { age: 25, label: '25 ปี' },
  { age: 35, label: '35 ปี' },
  { age: 45, label: '45 ปี' },
  { age: 55, label: '55 ปี' },
  { age: 65, label: '65 ปี' },
  { age: 78, label: '78 ปี' },
];

export const CONTRACT_FILTERS = [
  { id: 'ALL', label: 'ทั้งหมด' },
  { id: 'MAIN', label: 'สัญญาหลัก' },
  { id: 'RIDER', label: 'สัญญาเพิ่มเติม' },
];

export function ageToAgeBand(age) {
  const clamped = Math.max(0, Math.min(99, Math.round(Number(age) || 0)));
  const found = AGE_BANDS.find((b) => clamped >= b.minAge && clamped <= b.maxAge);
  return found ? found.id : '30_39';
}

export function getLifeStageLabel(age) {
  const n = Math.max(0, Math.min(99, Math.round(Number(age) || 0)));
  if (n <= 10) return 'เด็กเล็ก (แผนเด็ก)';
  if (n <= 19) return 'วัยเรียน & เยาวชน';
  if (n <= 29) return 'เริ่มทำงาน';
  if (n <= 39) return 'สร้างครอบครัว';
  if (n <= 49) return 'มั่นคง & วางแผนภาษี';
  if (n <= 59) return 'เตรียมเกษียณ';
  if (n <= 75) return 'วัยเกษียณ';
  return 'ผู้สูงวัย / ปีต่ออายุ';
}

export const INCOME_BANDS = [
  {
    id: 'UNDER_30K',
    label: 'ต่ำกว่า 30,000',
    sub: 'บ./เดือน',
    midpoint: 24000,
    suggestedBudgetMin: 2400,
    suggestedBudgetMax: 4800,
    taxBracketLabel: '0% – 5%',
  },
  {
    id: '30K_60K',
    label: '30,000 – 60,000',
    sub: 'บ./เดือน',
    midpoint: 45000,
    suggestedBudgetMin: 4500,
    suggestedBudgetMax: 9000,
    taxBracketLabel: '10% – 15%',
  },
  {
    id: '60K_120K',
    label: '60,000 – 120,000',
    sub: 'บ./เดือน',
    midpoint: 85000,
    suggestedBudgetMin: 8500,
    suggestedBudgetMax: 17000,
    taxBracketLabel: '20% – 25%',
  },
  {
    id: 'OVER_120K',
    label: '120,000 ขึ้นไป',
    sub: 'บ./เดือน',
    midpoint: 160000,
    suggestedBudgetMin: 16000,
    suggestedBudgetMax: 32000,
    taxBracketLabel: '25% – 35%',
  },
];

export const BUDGET_CAPS = [
  { id: 'AUTO', label: 'ตามงบแนะนำจากรายได้', maxMonthly: null },
  { id: '1500', label: 'ไม่เกิน 1,500 บ./ด.', maxMonthly: 1500 },
  { id: '3000', label: 'ไม่เกิน 3,000 บ./ด.', maxMonthly: 3000 },
  { id: '6000', label: 'ไม่เกิน 6,000 บ./ด.', maxMonthly: 6000 },
  { id: '12000', label: 'ไม่เกิน 12,000 บ./ด.', maxMonthly: 12000 },
  { id: 'UNLIMITED', label: 'ไม่จำกัดงบ', maxMonthly: Infinity },
];

export const FOCUS_GOALS = [
  {
    id: 'HEALTH',
    label: 'ประกันสุขภาพ',
    desc: 'ค่ารักษา รพ.เอกชน และชดเชยรายได้เมื่อนอน รพ.',
    taxNote: 'ลดหย่อนสูงสุด 25,000 บ./ปี',
  },
  {
    id: 'CRITICAL_ILLNESS',
    label: 'โรคร้ายแรง',
    desc: 'เงินก้อนเมื่อพบมะเร็ง หัวใจ สมอง',
    taxNote: 'ลดหย่อนหมวดสุขภาพ/ชีวิต',
  },
  {
    id: 'ACCIDENT',
    label: 'อุบัติเหตุ 24 ชม. (PA)',
    desc: 'รักษาอุบัติเหตุไม่สำรองจ่าย + ทุนชีวิต',
    taxNote: 'สมัครง่าย เบี้ยคงที่คุ้มค่า',
  },
  {
    id: 'WHOLE_LIFE',
    label: 'คุ้มครองชีวิต & มรดก',
    desc: 'ส่งต่อเงินสดให้ครอบครัว ปลอดภาษีมรดก',
    taxNote: 'ลดหย่อนสูงสุด 100,000 บ./ปี',
  },
  {
    id: 'ENDOWMENT',
    label: 'สะสมทรัพย์ & ออมเงิน',
    desc: 'สร้างวินัยการออมพร้อมความคุ้มครองชีวิต',
    taxNote: 'ลดหย่อนสูงสุด 100,000 บ./ปี',
  },
  {
    id: 'RETIREMENT',
    label: 'เกษียณ & บำนาญ',
    desc: 'สร้างรายได้ประจำหลังเกษียณ ต่อเนื่องตั้งแต่อายุ 60 ถึง 90 ปี',
    taxNote: 'รับเงินบำนาญต่อเนื่องทุกปีตามเงื่อนไขกรมธรรม์',
  },
  {
    id: 'INVESTMENT_LINKED',
    label: 'ประกันควบการลงทุน',
    desc: 'Unit Linked ยืดหยุ่น ปรับทุนและพอร์ตได้',
    taxNote: 'ปรับเบี้ยและกองทุนได้ทุกช่วงชีวิต',
  },
  {
    id: 'PRESTIGE',
    label: 'ตระกูล Prestige',
    desc: 'ทุนประกันสูง 10 ล้าน+ สำหรับผู้มีสินทรัพย์สูง',
    taxNote: 'ออกแบบพอร์ตมรดกและสุขภาพระดับ VIP',
  },
];

export const PRESTIGE_SLUGS = new Set([
  'aia-ci-supercare-prestige',
  'aia-legacy-prestige',
  'aia-issara-prestige-plus',
  'aia-wealth-max-prestige',
  'aia-infinite-wealth-prestige',
]);

export function isPrestigePlan(plan) {
  const slug = String(plan?.slug || '').toLowerCase();
  const name = String(plan?.name || '').toLowerCase();
  return PRESTIGE_SLUGS.has(slug) || slug.includes('prestige') || name.includes('prestige');
}

/**
 * Returns all filter category tags a plan matches across /wealth tabs and Plan Finder.
 * - AIA Health CI Hero covers both HEALTH and CRITICAL_ILLNESS.
 * - Prestige plans also match the dedicated PRESTIGE filter.
 */
export function getPlanFilterTags(plan) {
  const primary = normalizeCategory(plan);
  const tags = [primary];
  const slug = String(plan?.slug || '').toLowerCase();
  if (slug === 'aia-health-ci-hero' && !tags.includes('HEALTH')) {
    tags.push('HEALTH');
  }
  if (isPrestigePlan(plan)) {
    tags.push('PRESTIGE');
  }
  return tags;
}

export const COVERAGE_TIERS = [
  {
    id: 'ESSENTIAL',
    label: 'คุ้มค่าเริ่มต้น',
    desc: 'ทุนเริ่มต้น • เบี้ยประหยัด',
    multiplier: 0.9,
  },
  {
    id: 'BALANCED',
    label: 'มาตรฐานยอดนิยม',
    desc: 'ทุนมาตรฐาน • สมดุลวงเงินและเบี้ย',
    multiplier: 1.15,
  },
  {
    id: 'PREMIUM',
    label: 'พรีเมียม / วงเงินสูง',
    desc: 'ทุนสูงสุด • รวมตระกูล Prestige',
    multiplier: 1.55,
  },
];

// Fallback actuarial multipliers ONLY for legacy/custom plans not in AIA_PLAN_RATE_SPECS
const AGE_MULTIPLIERS = {
  HEALTH: { '0_19': 1.25, '20_29': 0.8, '30_39': 1.0, '40_49': 1.38, '50_59': 2.05, '60_75': 3.35, '76_99': 6.5 },
  CRITICAL_ILLNESS: { '0_19': 0.7, '20_29': 0.72, '30_39': 1.0, '40_49': 1.55, '50_59': 2.45, '60_75': 3.9, '76_99': 7.5 },
  ACCIDENT: { '0_19': 1.0, '20_29': 1.0, '30_39': 1.0, '40_49': 1.0, '50_59': 1.05, '60_75': 1.3, '76_99': 1.6 },
  WHOLE_LIFE: { '0_19': 0.65, '20_29': 0.85, '30_39': 1.0, '40_49': 1.28, '50_59': 1.65, '60_75': 2.3, '76_99': 3.0 },
  ENDOWMENT: { '0_19': 0.98, '20_29': 0.98, '30_39': 1.0, '40_49': 1.04, '50_59': 1.08, '60_75': 1.12, '76_99': 1.2 },
  RETIREMENT: { '0_19': 0.8, '20_29': 0.88, '30_39': 1.0, '40_49': 1.25, '50_59': 1.55, '60_75': 1.75, '76_99': 2.0 },
  INVESTMENT_LINKED: { '0_19': 0.9, '20_29': 0.9, '30_39': 1.0, '40_49': 1.15, '50_59': 1.35, '60_75': 1.65, '76_99': 2.0 },
};

const GENDER_MULTIPLIERS = {
  HEALTH: { FEMALE: 1.06, MALE: 1.0 },
  CRITICAL_ILLNESS: { FEMALE: 0.88, MALE: 1.0 },
  ACCIDENT: { FEMALE: 1.0, MALE: 1.0 },
  WHOLE_LIFE: { FEMALE: 0.88, MALE: 1.0 },
  ENDOWMENT: { FEMALE: 1.0, MALE: 1.0 },
  RETIREMENT: { FEMALE: 1.02, MALE: 1.0 },
  INVESTMENT_LINKED: { FEMALE: 0.96, MALE: 1.0 },
};

const CATEGORY_FALLBACK_MONTHLY = {
  HEALTH: 1800,
  CRITICAL_ILLNESS: 1500,
  ACCIDENT: 250,
  WHOLE_LIFE: 1500,
  ENDOWMENT: 1800,
  RETIREMENT: 2500,
  INVESTMENT_LINKED: 2500,
};

const CATEGORY_TAX_CAP = {
  HEALTH: 25000,
  CRITICAL_ILLNESS: 25000,
  ACCIDENT: 0,
  WHOLE_LIFE: 100000,
  ENDOWMENT: 100000,
  RETIREMENT: 200000,
  INVESTMENT_LINKED: 100000,
};

function normalizeCategory(plan) {
  const cat = String(plan?.category || '').toUpperCase();
  if (cat === 'PA') return 'ACCIDENT';
  if (AGE_MULTIPLIERS[cat]) return cat;
  return 'HEALTH';
}

function roundNice(amount) {
  if (amount < 500) return Math.max(100, Math.round(amount / 10) * 10);
  if (amount < 2000) return Math.round(amount / 50) * 50;
  return Math.round(amount / 100) * 100;
}

/**
 * Evaluates exact-age (0–99) or legacy ageBand eligibility against official AIA brochure limits.
 * Distinguishes new-applicant eligibility ('NEW') from existing-policyholder renewal ('RENEWAL').
 */
export function getPlanAgeEligibility(plan, ageOrBand = 35) {
  const spec = AIA_PLAN_RATE_SPECS[plan?.slug];
  if (!spec) return { eligible: true, status: 'NEW' };

  if (typeof ageOrBand === 'number' && Number.isFinite(ageOrBand)) {
    const age = Math.max(0, Math.min(99, Math.round(ageOrBand)));
    if (age >= spec.minAge && age <= spec.maxAge) {
      return { eligible: true, status: 'NEW' };
    }
    if (spec.renewalMaxAge && age > spec.maxAge && age <= spec.renewalMaxAge) {
      return { eligible: true, status: 'RENEWAL' };
    }
    return { eligible: false, status: 'INELIGIBLE' };
  }

  // Legacy string ageBand path (backward compatibility)
  const bandObj = AGE_BANDS.find((b) => b.id === ageOrBand);
  if (!bandObj) return { eligible: true, status: 'NEW' };

  if (spec.pricingMode === 'TABLE' && spec.rates) {
    if (!spec.rates[ageOrBand]) return { eligible: false, status: 'INELIGIBLE' };
    const isRenewalOnly = bandObj.minAge > spec.maxAge;
    return { eligible: true, status: isRenewalOnly ? 'RENEWAL' : 'NEW' };
  }

  const upperLimit = spec.renewalMaxAge || spec.maxAge;
  const overlaps = bandObj.minAge <= upperLimit && bandObj.maxAge >= spec.minAge;
  if (!overlaps) return { eligible: false, status: 'INELIGIBLE' };
  return { eligible: true, status: bandObj.minAge > spec.maxAge ? 'RENEWAL' : 'NEW' };
}

/**
 * Checks if a plan is eligible (new applicant or official brochure renewal) at the chosen age or band.
 */
export function isPlanEligibleForAge(plan, ageOrBand = '30_39') {
  return getPlanAgeEligibility(plan, ageOrBand).eligible;
}

/**
 * Extracts a numeric monthly baseline from plan.startingPrice (used for legacy/custom plans).
 */
export function parseBaseMonthlyPremium(plan) {
  const raw = String(plan?.startingPrice || '').trim();

  const explicitMonthly = raw.match(/(\d[\d,]*)\s*บ\.?\/เดือน/);
  if (explicitMonthly) {
    const val = Number(explicitMonthly[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 0) return val;
  }

  const explicitYearly = raw.match(/(\d[\d,]*)\s*บ\.?\/ปี/);
  if (explicitYearly) {
    const val = Number(explicitYearly[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 0) return Math.round(val / 12);
  }

  const anyNum = raw.match(/(\d[\d,]*)/);
  if (anyNum) {
    const val = Number(anyNum[1].replace(/,/g, ''));
    if (Number.isFinite(val) && val > 0) {
      return raw.includes('ปี') ? Math.round(val / 12) : val;
    }
  }

  // If brochure table exists for default adult band, derive baseline from 30_39 BALANCED
  const spec = AIA_PLAN_RATE_SPECS[plan?.slug];
  if (spec?.pricingMode === 'TABLE') {
    const entry =
      spec.rates?.['30_39']?.MALE?.BALANCED ||
      spec.rates?.['0_19']?.MALE?.BALANCED;
    if (entry?.annualRange) {
      return Math.round(entry.annualRange[0] / 12);
    }
  }

  return CATEGORY_FALLBACK_MONTHLY[normalizeCategory(plan)] || 1800;
}

/**
 * Computes premium display info for one AIA plan:
 * - Official brochure TABLE plans -> exact annual & monthly range from PDF rate table
 * - BESPOKE plans (Unit Linked / Prestige 10M+ / HB Extra / CI Topup) -> no guessed numbers, advisor quote mode
 * - Unlisted custom/legacy plans -> safe fallback from startingPrice
 */
export function estimatePlanPremium(plan, profile = {}) {
  const category = normalizeCategory(plan);
  const hasExactAge = typeof profile.age === 'number' && Number.isFinite(profile.age);
  const ageBand = hasExactAge ? ageToAgeBand(profile.age) : (profile.ageBand || '30_39');
  const eligibility = getPlanAgeEligibility(plan, hasExactAge ? profile.age : ageBand);
  const gender = profile.gender === 'MALE' ? 'MALE' : 'FEMALE';
  const tier = profile.coverageTier || 'BALANCED';
  const spec = AIA_PLAN_RATE_SPECS[plan?.slug];

  // 1. Official AIA Brochure Rate Table (13 plans)
  if (spec?.pricingMode === 'TABLE') {
    const bandRates = spec.rates[ageBand] || spec.rates['30_39'] || spec.rates['0_19'];
    const genderRates = bandRates?.[gender] || bandRates?.MALE;
    const tierEntry = genderRates?.[tier] || genderRates?.BALANCED || genderRates?.ESSENTIAL;

    if (tierEntry?.annualRange) {
      const [yearlyMin, yearlyMax] = tierEntry.annualRange;
      const monthlyMin = Math.round(yearlyMin / 12);
      const monthlyMax = Math.round(yearlyMax / 12);
      return {
        pricingMode: 'TABLE',
        isRider: Boolean(spec.isRider),
        eligibilityStatus: eligibility.status,
        minAge: spec.minAge,
        maxAge: spec.maxAge,
        renewalMaxAge: spec.renewalMaxAge || null,
        category,
        baseMonthly: monthlyMin,
        monthlyMin,
        monthlyMax,
        yearlyMin,
        yearlyMax,
        taxCap: spec.taxCap ?? CATEGORY_TAX_CAP[category] ?? 25000,
        planTier: spec.planTier || 'BALANCED',
        planKind: spec.planKind,
        ageNote: spec.ageNote,
        refLabel: tierEntry.refLabel,
        sourceNote: spec.sourceNote,
      };
    }
  }

  // 2. Bespoke Advisor-Quoted Plans (8 plans: Unit Linked, Prestige 10M+, HB Extra, CI Topup)
  if (spec?.pricingMode === 'BESPOKE') {
    return {
      pricingMode: 'BESPOKE',
      isRider: Boolean(spec.isRider),
      eligibilityStatus: eligibility.status,
      minAge: spec.minAge,
      maxAge: spec.maxAge,
      renewalMaxAge: spec.renewalMaxAge || null,
      category,
      baseMonthly: null,
      monthlyMin: null,
      monthlyMax: null,
      yearlyMin: null,
      yearlyMax: null,
      taxCap: spec.taxCap ?? CATEGORY_TAX_CAP[category] ?? 25000,
      planTier: spec.planTier || 'BALANCED',
      planKind: spec.planKind,
      ageNote: spec.ageNote,
      bespokeHeadline:
        spec.bespokeHeadline || 'ติดต่อทีมงาน Living Wealth 365 เพื่อตรวจสอบราคาประเมิน',
      bespokeSubtext:
        spec.bespokeSubtext || 'คำนวณเบี้ยประกันจริงตามอายุ เพศ ทุนประกัน และแผนเฉพาะบุคคล',
    };
  }

  // 3. Fallback for custom Admin-created or legacy plans with numeric startingPrice
  const baseMonthly = parseBaseMonthlyPremium(plan);
  const ageFactor = AGE_MULTIPLIERS[category]?.[ageBand] ?? 1.0;
  const genderFactor = GENDER_MULTIPLIERS[category]?.[gender] ?? 1.0;
  const tierObj = COVERAGE_TIERS.find((t) => t.id === tier) || COVERAGE_TIERS[1];

  let tierFactor = tierObj.multiplier;
  if (category === 'ACCIDENT') {
    tierFactor = tier === 'ESSENTIAL' ? 1.0 : tier === 'BALANCED' ? 1.75 : 3.0;
  }

  const centerMonthly = baseMonthly * ageFactor * genderFactor * tierFactor;
  const monthlyMin = roundNice(centerMonthly * 0.88);
  const monthlyMax = Math.max(monthlyMin + (monthlyMin < 500 ? 50 : 200), roundNice(centerMonthly * 1.18));

  return {
    pricingMode: 'TABLE',
    isRider: false,
    eligibilityStatus: 'NEW',
    minAge: 0,
    maxAge: 75,
    renewalMaxAge: null,
    category,
    baseMonthly,
    monthlyMin,
    monthlyMax,
    yearlyMin: monthlyMin * 12,
    yearlyMax: monthlyMax * 12,
    taxCap: CATEGORY_TAX_CAP[category] ?? 25000,
    planTier: baseMonthly < 1300 ? 'ESSENTIAL' : baseMonthly >= 4000 ? 'PREMIUM' : 'BALANCED',
    planKind: plan?.categoryName || 'แผนประกัน AIA',
    ageNote: null,
    refLabel: 'ประมาณการเบื้องต้น',
    sourceNote: null,
  };
}

/**
 * Evaluates, filters (including official brochure age eligibility), and ranks active AIA plans.
 */
export function evaluateAndFilterPlans(plans = [], profile = {}) {
  const hasExactAge = typeof profile.age === 'number' && Number.isFinite(profile.age);
  const ageInput = hasExactAge ? profile.age : (profile.ageBand || '30_39');
  const activePlans = plans.filter(
    (p) => p && p.isActive !== false && isPlanEligibleForAge(p, ageInput)
  );
  const incomeObj = INCOME_BANDS.find((b) => b.id === profile.incomeBand) || INCOME_BANDS[1];
  const budgetCapObj = BUDGET_CAPS.find((b) => b.id === profile.budgetCap) || BUDGET_CAPS[0];
  const selectedGoals = Array.isArray(profile.goals) ? profile.goals : [];
  const hasGoalFilter = selectedGoals.length > 0;
  const coverageTier = profile.coverageTier || 'BALANCED';
  const contractType = profile.contractType || 'ALL';
  const onlyInBudget = Boolean(profile.onlyInBudget);

  const effectiveBudgetMax =
    budgetCapObj.id === 'AUTO' ? incomeObj.suggestedBudgetMax : budgetCapObj.maxMonthly;

  const evaluated = activePlans.map((plan) => {
    const est = estimatePlanPremium(plan, profile);
    const planTags = getPlanFilterTags(plan);
    const prestige = isPrestigePlan(plan);
    const goalMatched = hasGoalFilter
      ? selectedGoals.some((g) => planTags.includes(g))
      : true;

    let score = 45;
    const reasons = [];

    // 1. Goal alignment (heaviest weight)
    if (hasGoalFilter && goalMatched) {
      score += 35;
      const matchedGoalId = selectedGoals.find((g) => planTags.includes(g)) || est.category;
      const goalInfo = FOCUS_GOALS.find((g) => g.id === matchedGoalId);
      if (goalInfo) reasons.push(`ตรงโจทย์${goalInfo.label}`);
    }

    // 2. Budget fit (only scored numerically for TABLE plans; BESPOKE plans are custom-quoted)
    let budgetFit = 'BESPOKE';
    if (est.pricingMode === 'TABLE' && est.monthlyMin !== null) {
      if (effectiveBudgetMax === Infinity || est.monthlyMin <= effectiveBudgetMax) {
        score += 14;
        budgetFit = 'IN_BUDGET';
        reasons.push('อยู่ในงบประมาณที่เลือก');
      } else if (est.monthlyMin <= effectiveBudgetMax * 1.35) {
        score += 6;
        budgetFit = 'STRETCH';
        reasons.push('สูงกว่างบเล็กน้อยแต่คุ้มครองเพิ่ม');
      } else {
        score -= 8;
        budgetFit = 'PREMIUM';
      }
    } else {
      score += 6;
      reasons.push('ประเมินเบี้ยตามทุนและพอร์ตจริง');
    }

    // 3. Tier alignment — strongly prioritize plans built for the chosen coverage level
    const tierInfo = COVERAGE_TIERS.find((t) => t.id === coverageTier);
    if (est.planTier === coverageTier) {
      const tierBonus = coverageTier === 'PREMIUM' ? 22 : coverageTier === 'ESSENTIAL' ? 16 : 14;
      score += tierBonus;
      if (tierInfo) reasons.push(`ตรงระดับ${tierInfo.label}`);
    } else if (coverageTier === 'PREMIUM' && est.planTier === 'ESSENTIAL') {
      score -= 8;
    } else if (coverageTier === 'ESSENTIAL' && est.planTier === 'PREMIUM') {
      score -= 10;
    }

    // 4. Tax bonus for higher income bands
    if (
      (incomeObj.id === '60K_120K' || incomeObj.id === 'OVER_120K') &&
      est.taxCap >= 100000
    ) {
      score += 4;
      reasons.push(`ลดหย่อนภาษีสูงสุด ${est.taxCap.toLocaleString()} บ.`);
    } else if (est.taxCap > 0 && reasons.length < 3) {
      reasons.push(`ลดหย่อนภาษีได้สูงสุด ${est.taxCap.toLocaleString()} บ.`);
    }

    const matchScore = Math.max(40, Math.min(99, Math.round(score)));
    const incomeSharePct =
      est.pricingMode === 'TABLE' && est.monthlyMin !== null
        ? Math.max(0.5, Math.round((est.monthlyMin / incomeObj.midpoint) * 100 * 10) / 10)
        : null;

    return {
      plan,
      estimate: est,
      isPrestige: prestige,
      goalMatched,
      budgetFit,
      matchScore,
      incomeSharePct,
      reasons: reasons.slice(0, 3),
    };
  });

  // Strictly honor selected goals — never silently dump unrelated categories
  let filtered = hasGoalFilter ? evaluated.filter((item) => item.goalMatched) : evaluated;

  // Keep 10M+ Prestige plans out of entry-level/essential results unless explicitly requested
  const wantsPrestige = selectedGoals.includes('PRESTIGE') || coverageTier === 'PREMIUM';
  if (!wantsPrestige) {
    filtered = filtered.filter((item) => {
      if (!item.isPrestige) return true;
      if (coverageTier === 'ESSENTIAL') return false;
      if (effectiveBudgetMax !== Infinity && effectiveBudgetMax < 12000) return false;
      return true;
    });
  }

  // Optional contract type filter (Main plan vs Rider add-on)
  if (contractType === 'MAIN') {
    filtered = filtered.filter((item) => !item.estimate.isRider);
  } else if (contractType === 'RIDER') {
    filtered = filtered.filter((item) => item.estimate.isRider);
  }

  const goalMatchedBeforeBudget = filtered.length;

  if (onlyInBudget && effectiveBudgetMax !== Infinity) {
    filtered = filtered.filter(
      (item) => item.budgetFit === 'IN_BUDGET' || item.budgetFit === 'BESPOKE'
    );
  }

  let emptyReason = null;
  if (filtered.length === 0) {
    emptyReason = goalMatchedBeforeBudget > 0 ? 'OVER_BUDGET' : 'NO_AGE_MATCH';
  }

  filtered.sort((a, b) => {
    // New-applicant eligible plans rank ahead of renewal-only plans at the same age
    const aNew = a.estimate.eligibilityStatus === 'RENEWAL' ? 0 : 1;
    const bNew = b.estimate.eligibilityStatus === 'RENEWAL' ? 0 : 1;
    if (bNew !== aNew) return bNew - aNew;

    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    if (coverageTier === 'PREMIUM') {
      const aPrem = a.isPrestige || a.estimate.planTier === 'PREMIUM' ? 1 : 0;
      const bPrem = b.isPrestige || b.estimate.planTier === 'PREMIUM' ? 1 : 0;
      if (bPrem !== aPrem) return bPrem - aPrem;
    }
    const aMin = a.estimate.monthlyMin ?? Number.MAX_SAFE_INTEGER;
    const bMin = b.estimate.monthlyMin ?? Number.MAX_SAFE_INTEGER;
    return aMin - bMin;
  });

  const topTablePlan = filtered.find((item) => item.estimate.pricingMode === 'TABLE') || null;
  const maxTaxPotential = filtered.reduce(
    (acc, item) => Math.max(acc, item.estimate.taxCap || 0),
    0
  );
  const hasRenewalPlans = filtered.some(
    (item) => item.estimate.eligibilityStatus === 'RENEWAL'
  );

  return {
    recommendedPlans: filtered,
    allGoalMatchesCount: goalMatchedBeforeBudget,
    eligibleTotalAtAge: activePlans.length,
    hasRenewalPlans,
    emptyReason,
    summary: {
      incomeLabel: `${incomeObj.label} ${incomeObj.sub}`,
      taxBracketLabel: incomeObj.taxBracketLabel,
      suggestedBudgetMin: incomeObj.suggestedBudgetMin,
      suggestedBudgetMax: incomeObj.suggestedBudgetMax,
      effectiveBudgetMax,
      topMonthlyMin: topTablePlan?.estimate.monthlyMin ?? null,
      topMonthlyMax: topTablePlan?.estimate.monthlyMax ?? null,
      maxTaxPotential,
    },
  };
}

/**
 * Formats tapped profile into a readable Thai summary string for LeadCaptureForm notes.
 */
export function buildProfileLeadNotes(profile, planItem = null) {
  const genderLabel = GENDER_OPTIONS.find((g) => g.id === profile.gender)?.label || '-';
  const hasExactAge = typeof profile.age === 'number' && Number.isFinite(profile.age);
  const ageLabel = hasExactAge
    ? `${Math.round(profile.age)} ปี`
    : AGE_BANDS.find((a) => a.id === profile.ageBand)?.label || '-';
  const incomeObj = INCOME_BANDS.find((i) => i.id === profile.incomeBand);
  const budgetObj = BUDGET_CAPS.find((b) => b.id === profile.budgetCap);
  const tierLabel = COVERAGE_TIERS.find((t) => t.id === profile.coverageTier)?.label || '-';
  const goalsText = (profile.goals || [])
    .map((id) => FOCUS_GOALS.find((g) => g.id === id)?.label)
    .filter(Boolean)
    .join(', ');

  const lines = [
    `[ผลคัดกรองแผน AIA เบื้องต้น]`,
    `• เพศ: ${genderLabel} | ${hasExactAge ? 'อายุ' : 'ช่วงอายุ'}: ${ageLabel}`,
    `• ช่วงรายได้: ${incomeObj ? `${incomeObj.label} ${incomeObj.sub}` : '-'} | งบเบี้ย: ${budgetObj?.label || 'ตามงบแนะนำ'}`,
    `• เป้าหมายความคุ้มครอง: ${goalsText || 'ทุกหมวด'} | ระดับแผน: ${tierLabel}`,
  ];

  if (planItem?.plan) {
    if (planItem.estimate?.pricingMode === 'TABLE' && planItem.estimate.yearlyMin) {
      const ref = planItem.estimate.refLabel ? ` • ${planItem.estimate.refLabel}` : '';
      const riderTag = planItem.estimate.isRider ? ' • ยังไม่รวมสัญญาหลัก' : '';
      lines.push(
        `• แผนที่สนใจ: ${planItem.plan.name} (อ้างอิงโบรชัวร์ ฿${planItem.estimate.monthlyMin.toLocaleString()}–฿${planItem.estimate.monthlyMax.toLocaleString()}/เดือน${ref}${riderTag})`
      );
    } else {
      const riderSuffix = planItem.estimate?.isRider ? ' • สัญญาเพิ่มเติม (ต้องแนบสัญญาหลัก)' : '';
      lines.push(
        `• แผนที่สนใจ: ${planItem.plan.name} (ขอให้ทีมงาน Living Wealth 365 ประเมินเบี้ยจริงเฉพาะบุคคล${riderSuffix})`
      );
    }
  }

  return lines.join('\n');
}
