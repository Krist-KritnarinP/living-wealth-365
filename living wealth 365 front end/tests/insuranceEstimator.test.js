import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseBaseMonthlyPremium,
  isPlanEligibleForAge,
  estimatePlanPremium,
  evaluateAndFilterPlans,
  buildProfileLeadNotes,
} from '../src/utils/insuranceEstimator.js';

const SAMPLE_PLANS = [
  {
    id: '1',
    slug: 'aia-health-starter',
    category: 'HEALTH',
    categoryName: 'ประกันสุขภาพเหมาจ่าย',
    name: 'AIA Health Starter',
    startingPrice: 'สอบถามเบี้ยประกันตามอายุ เพศ และรูปแบบแผน',
    isActive: true,
  },
  {
    id: '2',
    slug: 'aia-health-happy-kids',
    category: 'HEALTH',
    categoryName: 'ประกันสุขภาพเหมาจ่าย',
    name: 'AIA Health Happy Kids',
    startingPrice: 'สอบถามเบี้ยประกันตามอายุเด็กและแผนที่เลือก',
    isActive: true,
  },
  {
    id: '3',
    slug: 'aia-pa-personal-accident',
    category: 'ACCIDENT',
    categoryName: 'ประกันอุบัติเหตุส่วนบุคคล (AIA PA)',
    name: 'AIA PA ประกันอุบัติเหตุส่วนบุคคล',
    startingPrice: 'เริ่มต้น 3,300 บ./ปี',
    isActive: true,
  },
  {
    id: '4',
    slug: 'aia-ci-plus',
    category: 'CRITICAL_ILLNESS',
    categoryName: 'ประกันโรคร้ายแรง',
    name: 'AIA CI Plus',
    startingPrice: 'สอบถามเบี้ยประกันตามอายุและทุนประกันภัย',
    isActive: true,
  },
  {
    id: '5',
    slug: 'aia-ci-procare',
    category: 'CRITICAL_ILLNESS',
    categoryName: 'ประกันโรคร้ายแรง',
    name: 'AIA CI ProCare',
    startingPrice: 'สอบถามเบี้ยประกันตามอายุและทุนประกันภัย',
    isActive: true,
  },
  {
    id: '6',
    slug: 'aia-endowment-15-25',
    category: 'ENDOWMENT',
    categoryName: 'ประกันสะสมทรัพย์และวางแผนการออม',
    name: 'AIA Endowment 15/25 (Non Par)',
    startingPrice: 'สอบถามเบี้ยประกันตามอายุและจำนวนเงินเอาประกันภัย',
    isActive: true,
  },
  {
    id: '7',
    slug: 'aia-issara-plus',
    category: 'INVESTMENT_LINKED',
    categoryName: 'ประกันชีวิตควบการลงทุน (Unit Linked)',
    name: 'AIA Issara Plus (Unit Linked)',
    startingPrice: 'ออกแบบตามงบประมาณและเป้าหมาย',
    isActive: true,
  },
  {
    id: '8',
    slug: 'aia-legacy-prestige',
    category: 'WHOLE_LIFE',
    categoryName: 'ประกันชีวิตตลอดชีพ & ส่งต่อมรดก',
    name: 'AIA Legacy Prestige Plus',
    startingPrice: 'ออกแบบตามกระแสเงินสด',
    isActive: true,
  },
  {
    id: '9',
    slug: 'aia-ci-topup',
    category: 'CRITICAL_ILLNESS',
    categoryName: 'ประกันโรคร้ายแรง',
    name: 'AIA CI Topup (แนบท้าย AIA CI Plus)',
    startingPrice: 'เบี้ยเริ่มต้น 66 บ./ปี',
    isActive: true,
  },
];

test('parseBaseMonthlyPremium handles monthly, yearly, and table-backed text pricing cleanly', () => {
  assert.equal(parseBaseMonthlyPremium({ startingPrice: 'เริ่มต้น 1,850 บ./เดือน' }), 1850);
  assert.equal(parseBaseMonthlyPremium({ startingPrice: 'เริ่มต้น 2,500 บ./ปี (ประมาณ 210 บ./เดือน)' }), 210);
  assert.equal(parseBaseMonthlyPremium({ startingPrice: 'เริ่มต้น 12,000 บ./ปี' }), 1000);
  assert.equal(parseBaseMonthlyPremium(SAMPLE_PLANS[0]), Math.round(10000 / 12));
});

test('estimatePlanPremium matches exact AIA brochure rate tables across gender, age, and tier', () => {
  // AIA Health Starter Balanced 2500: Male 31-40 = 10,000–10,400/yr; Female 31-40 = 11,200–11,600/yr
  const hsMale = estimatePlanPremium(SAMPLE_PLANS[0], { gender: 'MALE', ageBand: '30_39', coverageTier: 'BALANCED' });
  const hsFemale = estimatePlanPremium(SAMPLE_PLANS[0], { gender: 'FEMALE', ageBand: '30_39', coverageTier: 'BALANCED' });
  assert.equal(hsMale.pricingMode, 'TABLE');
  assert.equal(hsMale.yearlyMin, 10000);
  assert.equal(hsMale.yearlyMax, 10400);
  assert.equal(hsFemale.yearlyMin, 11200);

  // AIA CI Plus 1M: Male 61-65 = 61,040/yr, Female 61-65 = 35,810/yr (female significantly lower than male)
  const ciMale60 = estimatePlanPremium(SAMPLE_PLANS[3], { gender: 'MALE', ageBand: '60_PLUS', coverageTier: 'BALANCED' });
  const ciFemale60 = estimatePlanPremium(SAMPLE_PLANS[3], { gender: 'FEMALE', ageBand: '60_PLUS', coverageTier: 'BALANCED' });
  assert.equal(ciMale60.yearlyMin, 61040);
  assert.equal(ciFemale60.yearlyMin, 35810);
  assert.ok(ciFemale60.yearlyMin < ciMale60.yearlyMin);

  // AIA Endowment 15/25: Male == Female; 300k sum assured (discount 1.00) at 30_39 = 81*300 to 82*300
  const endMale = estimatePlanPremium(SAMPLE_PLANS[5], { gender: 'MALE', ageBand: '30_39', coverageTier: 'BALANCED' });
  const endFemale = estimatePlanPremium(SAMPLE_PLANS[5], { gender: 'FEMALE', ageBand: '30_39', coverageTier: 'BALANCED' });
  assert.equal(endMale.yearlyMin, 24300);
  assert.equal(endMale.yearlyMax, 24600);
  assert.equal(endMale.yearlyMin, endFemale.yearlyMin);

  // AIA PA 2023 Essential (AIANPA3300-3900) stays flat from 20_29 to 50_59
  const paYoung = estimatePlanPremium(SAMPLE_PLANS[2], { gender: 'MALE', ageBand: '20_29', coverageTier: 'ESSENTIAL' });
  const paMid = estimatePlanPremium(SAMPLE_PLANS[2], { gender: 'MALE', ageBand: '40_49', coverageTier: 'ESSENTIAL' });
  assert.equal(paYoung.yearlyMin, 3300);
  assert.equal(paYoung.yearlyMin, paMid.yearlyMin);
});

test('Group 2 bespoke plans (Unit Linked, Legacy Prestige, CI Topup) return BESPOKE mode with no guessed price', () => {
  for (const slug of ['aia-issara-plus', 'aia-legacy-prestige', 'aia-ci-topup']) {
    const plan = SAMPLE_PLANS.find((p) => p.slug === slug);
    const est = estimatePlanPremium(plan, { gender: 'FEMALE', ageBand: '30_39', coverageTier: 'BALANCED' });
    assert.equal(est.pricingMode, 'BESPOKE');
    assert.equal(est.monthlyMin, null);
    assert.equal(est.yearlyMin, null);
    assert.ok(est.bespokeHeadline.includes('Living Wealth 365'));
  }
});

test('isPlanEligibleForAge enforces official brochure age bands (Health Happy Kids 0-10 only, CI ProCare max 60)', () => {
  const kidsPlan = SAMPLE_PLANS[1];
  const proCarePlan = SAMPLE_PLANS[4];
  assert.equal(isPlanEligibleForAge(kidsPlan, '0_10'), true);
  assert.equal(isPlanEligibleForAge(kidsPlan, '30_39'), false);
  assert.equal(isPlanEligibleForAge(proCarePlan, '50_59'), true);
  assert.equal(isPlanEligibleForAge(proCarePlan, '60_PLUS'), false);
});

test('evaluateAndFilterPlans excludes age-ineligible plans and enforces budget ceiling for TABLE plans', () => {
  const adultHealth = evaluateAndFilterPlans(SAMPLE_PLANS, {
    gender: 'FEMALE',
    ageBand: '30_39',
    incomeBand: '30K_60K',
    budgetCap: '3000',
    goals: ['HEALTH', 'ACCIDENT'],
    coverageTier: 'BALANCED',
    onlyInBudget: true,
  });

  assert.ok(adultHealth.recommendedPlans.length >= 2);
  assert.ok(adultHealth.recommendedPlans.every((r) => r.plan.slug !== 'aia-health-happy-kids'));
  assert.ok(adultHealth.recommendedPlans.every((r) => r.budgetFit === 'IN_BUDGET'));

  const childHealth = evaluateAndFilterPlans(SAMPLE_PLANS, {
    gender: 'FEMALE',
    ageBand: '0_10',
    incomeBand: '60K_120K',
    budgetCap: 'UNLIMITED',
    goals: ['HEALTH'],
    coverageTier: 'BALANCED',
    onlyInBudget: false,
  });
  assert.ok(childHealth.recommendedPlans.some((r) => r.plan.slug === 'aia-health-happy-kids'));
});

test('buildProfileLeadNotes formats both TABLE and BESPOKE handoff notes cleanly', () => {
  const profile = {
    gender: 'MALE',
    ageBand: '40_49',
    incomeBand: '60K_120K',
    budgetCap: '6000',
    goals: ['HEALTH', 'ENDOWMENT'],
    coverageTier: 'BALANCED',
  };

  const tableNotes = buildProfileLeadNotes(profile, {
    plan: SAMPLE_PLANS[0],
    estimate: estimatePlanPremium(SAMPLE_PLANS[0], profile),
  });
  assert.ok(tableNotes.includes('เพศ: ชาย'));
  assert.ok(tableNotes.includes('40–49 ปี'));
  assert.ok(tableNotes.includes('AIA Health Starter'));
  assert.ok(tableNotes.includes('แบบ Balanced แผน 2500'));

  const bespokeNotes = buildProfileLeadNotes(profile, {
    plan: SAMPLE_PLANS[6],
    estimate: estimatePlanPremium(SAMPLE_PLANS[6], profile),
  });
  assert.ok(bespokeNotes.includes('AIA Issara Plus'));
  assert.ok(bespokeNotes.includes('ประเมินเบี้ยจริงเฉพาะบุคคล'));
});
