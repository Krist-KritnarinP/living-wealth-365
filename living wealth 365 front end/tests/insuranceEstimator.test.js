import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AGE_BANDS,
  INCOME_BANDS,
  FOCUS_GOALS,
  parseBaseMonthlyPremium,
  isPlanEligibleForAge,
  estimatePlanPremium,
  evaluateAndFilterPlans,
  buildProfileLeadNotes,
  getPlanFilterTags,
  isPrestigePlan,
  ageToAgeBand,
  getPlanAgeEligibility,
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
  {
    id: '10',
    slug: 'aia-annuity-sure',
    category: 'RETIREMENT',
    categoryName: 'วางแผนเกษียณ & บำนาญ',
    name: 'AIA Annuity Sure',
    startingPrice: 'สอบถามเบี้ยประกันตามอายุ เพศ และระยะเวลาชำระเบี้ย',
    isActive: true,
  },
];

test('AGE_BANDS, INCOME_BANDS (10%-20%), and FOCUS_GOALS match updated business specs', () => {
  const ageIds = AGE_BANDS.map((b) => b.id);
  assert.deepEqual(ageIds, ['0_19', '20_29', '30_39', '40_49', '50_59', '60_75', '76_99']);

  for (const band of INCOME_BANDS) {
    assert.equal(band.suggestedBudgetMin, Math.round(band.midpoint * 0.1));
    assert.equal(band.suggestedBudgetMax, Math.round(band.midpoint * 0.2));
  }

  const unitLinkedGoal = FOCUS_GOALS.find((g) => g.id === 'INVESTMENT_LINKED');
  assert.equal(unitLinkedGoal?.label, 'ประกันควบการลงทุน');

  const retirementGoal = FOCUS_GOALS.find((g) => g.id === 'RETIREMENT');
  assert.ok(retirementGoal, 'RETIREMENT goal must exist');
  assert.ok(!retirementGoal.label.includes('ลดหย่อนภาษี'));
  assert.ok(!retirementGoal.desc.includes('ลดหย่อนภาษี'));
});

test('parseBaseMonthlyPremium handles monthly, yearly, and table-backed text pricing cleanly', () => {
  assert.equal(parseBaseMonthlyPremium({ startingPrice: 'เริ่มต้น 1,850 บ./เดือน' }), 1850);
  assert.equal(parseBaseMonthlyPremium({ startingPrice: 'เริ่มต้น 2,500 บ./ปี (ประมาณ 210 บ./เดือน)' }), 210);
  assert.equal(parseBaseMonthlyPremium({ startingPrice: 'เริ่มต้น 12,000 บ./ปี' }), 1000);
  assert.equal(parseBaseMonthlyPremium(SAMPLE_PLANS[0]), Math.round(10000 / 12));
});

test('estimatePlanPremium matches exact AIA brochure rate tables across gender, age (0-19, 60-75, 76-99), and tier', () => {
  // AIA Health Starter Balanced 2500: Male 30_39 = 10,000–10,400/yr; Female 30_39 = 11,200–11,600/yr
  const hsMale = estimatePlanPremium(SAMPLE_PLANS[0], { gender: 'MALE', ageBand: '30_39', coverageTier: 'BALANCED' });
  const hsFemale = estimatePlanPremium(SAMPLE_PLANS[0], { gender: 'FEMALE', ageBand: '30_39', coverageTier: 'BALANCED' });
  assert.equal(hsMale.pricingMode, 'TABLE');
  assert.equal(hsMale.isRider, true);
  assert.equal(hsMale.yearlyMin, 10000);
  assert.equal(hsMale.yearlyMax, 10400);
  assert.equal(hsFemale.yearlyMin, 11200);

  // AIA Health Starter 76_99 official renewal bracket (Balanced 1500: Male 49,500–98,800/yr)
  const hsRenewal = estimatePlanPremium(SAMPLE_PLANS[0], { gender: 'MALE', ageBand: '76_99', coverageTier: 'ESSENTIAL' });
  assert.equal(hsRenewal.pricingMode, 'TABLE');
  assert.equal(hsRenewal.yearlyMin, 49500);
  assert.equal(hsRenewal.yearlyMax, 98800);

  // AIA CI Plus 1M: Male 60_75 = 42,310–112,640/yr, Female 60_75 = 26,090–73,520/yr
  const ciMale60 = estimatePlanPremium(SAMPLE_PLANS[3], { gender: 'MALE', ageBand: '60_75', coverageTier: 'BALANCED' });
  const ciFemale60 = estimatePlanPremium(SAMPLE_PLANS[3], { gender: 'FEMALE', ageBand: '60_75', coverageTier: 'BALANCED' });
  assert.equal(ciMale60.yearlyMin, 42310);
  assert.equal(ciMale60.yearlyMax, 112640);
  assert.equal(ciFemale60.yearlyMin, 26090);
  assert.ok(ciFemale60.yearlyMax < ciMale60.yearlyMax);

  // AIA Endowment 15/25: Male == Female; 300k sum assured (discount 1.00) at 30_39 = 81*300 to 82*300
  const endMale = estimatePlanPremium(SAMPLE_PLANS[5], { gender: 'MALE', ageBand: '30_39', coverageTier: 'BALANCED' });
  const endFemale = estimatePlanPremium(SAMPLE_PLANS[5], { gender: 'FEMALE', ageBand: '30_39', coverageTier: 'BALANCED' });
  assert.equal(endMale.yearlyMin, 24300);
  assert.equal(endMale.isRider, false);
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

test('isPlanEligibleForAge enforces official brochure age bands including 0_19, 60_75, 76_99 and Annuity Sure 20-55', () => {
  const kidsPlan = SAMPLE_PLANS[1];
  const proCarePlan = SAMPLE_PLANS[4];
  const annuitySure = SAMPLE_PLANS[9];
  const healthStarter = SAMPLE_PLANS[0];

  assert.equal(isPlanEligibleForAge(kidsPlan, '0_19'), true);
  assert.equal(isPlanEligibleForAge(kidsPlan, '30_39'), false);

  assert.equal(isPlanEligibleForAge(proCarePlan, '60_75'), true);
  assert.equal(isPlanEligibleForAge(proCarePlan, '76_99'), false);

  assert.equal(isPlanEligibleForAge(annuitySure, '0_19'), false);
  assert.equal(isPlanEligibleForAge(annuitySure, '30_39'), true);
  assert.equal(isPlanEligibleForAge(annuitySure, '50_59'), true);
  assert.equal(isPlanEligibleForAge(annuitySure, '60_75'), false);

  assert.equal(isPlanEligibleForAge(healthStarter, '76_99'), true);
});

test('Selecting RETIREMENT goal displays AIA Annuity Sure for 20-59 and returns NO_AGE_MATCH for 60-75 instead of unrelated plans', () => {
  const res = evaluateAndFilterPlans(SAMPLE_PLANS, {
    gender: 'FEMALE',
    ageBand: '30_39',
    incomeBand: '30K_60K',
    budgetCap: 'AUTO',
    goals: ['RETIREMENT'],
    coverageTier: 'BALANCED',
    onlyInBudget: false,
  });

  assert.equal(res.recommendedPlans.length, 1);
  assert.equal(res.recommendedPlans[0].plan.slug, 'aia-annuity-sure');
  assert.equal(res.recommendedPlans[0].estimate.pricingMode, 'TABLE');
  // Official SU0215451 page 8: Female 30-39 pay-to-60 = 73..119 per 1,000; BALANCED = 200k => 14,600..23,800/yr
  assert.equal(res.recommendedPlans[0].estimate.yearlyMin, 14600);
  assert.equal(res.recommendedPlans[0].estimate.yearlyMax, 23800);
  assert.equal(res.recommendedPlans[0].estimate.isRider, false);
  assert.equal(res.emptyReason, null);

  // Age 60-75 + RETIREMENT should NOT silently dump Health/CI/PA plans
  const seniorRetirement = evaluateAndFilterPlans(SAMPLE_PLANS, {
    gender: 'FEMALE',
    ageBand: '60_75',
    incomeBand: '60K_120K',
    budgetCap: 'UNLIMITED',
    goals: ['RETIREMENT'],
    coverageTier: 'BALANCED',
    onlyInBudget: false,
  });
  assert.equal(seniorRetirement.recommendedPlans.length, 0);
  assert.equal(seniorRetirement.emptyReason, 'NO_AGE_MATCH');

  // Clearing goals ([]) shows all age-eligible plans across categories
  const clearedGoals = evaluateAndFilterPlans(SAMPLE_PLANS, {
    gender: 'FEMALE',
    ageBand: '30_39',
    incomeBand: '30K_60K',
    budgetCap: 'UNLIMITED',
    goals: [],
    coverageTier: 'BALANCED',
    onlyInBudget: false,
  });
  assert.ok(clearedGoals.recommendedPlans.length >= 8);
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
    ageBand: '0_19',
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
  assert.ok(tableNotes.includes('ยังไม่รวมสัญญาหลัก'));

  const bespokeNotes = buildProfileLeadNotes(profile, {
    plan: SAMPLE_PLANS[6],
    estimate: estimatePlanPremium(SAMPLE_PLANS[6], profile),
  });
  assert.ok(bespokeNotes.includes('AIA Issara Plus'));
  assert.ok(bespokeNotes.includes('ประเมินเบี้ยจริงเฉพาะบุคคล'));
});

test('PRESTIGE multi-tag filter, Health CI Hero dual-tag, and entry-level Prestige guard', () => {
  const hero = {
    id: '11',
    slug: 'aia-health-ci-hero',
    category: 'CRITICAL_ILLNESS',
    name: 'AIA Health CI Hero',
    isActive: true,
  };
  const prestige = SAMPLE_PLANS.find((p) => p.slug === 'aia-legacy-prestige');

  assert.equal(isPrestigePlan(prestige), true);
  assert.deepEqual(getPlanFilterTags(hero).sort(), ['CRITICAL_ILLNESS', 'HEALTH']);
  assert.deepEqual(getPlanFilterTags(prestige).sort(), ['PRESTIGE', 'WHOLE_LIFE']);

  const withHero = [...SAMPLE_PLANS, hero];

  // Health CI Hero appears under HEALTH filter
  const healthRes = evaluateAndFilterPlans(withHero, {
    gender: 'FEMALE',
    ageBand: '30_39',
    incomeBand: '60K_120K',
    budgetCap: 'UNLIMITED',
    goals: ['HEALTH'],
    coverageTier: 'BALANCED',
  });
  assert.ok(healthRes.recommendedPlans.some((r) => r.plan.slug === 'aia-health-ci-hero'));

  // Prestige 10M+ is excluded from ESSENTIAL low-budget search unless PRESTIGE or PREMIUM is chosen
  const essentialRes = evaluateAndFilterPlans(withHero, {
    gender: 'MALE',
    ageBand: '30_39',
    incomeBand: 'UNDER_30K',
    budgetCap: 'AUTO',
    goals: ['WHOLE_LIFE'],
    coverageTier: 'ESSENTIAL',
  });
  assert.ok(essentialRes.recommendedPlans.every((r) => r.plan.slug !== 'aia-legacy-prestige'));

  // Choosing PRESTIGE explicitly returns Prestige plans
  const prestigeRes = evaluateAndFilterPlans(withHero, {
    gender: 'MALE',
    ageBand: '40_49',
    incomeBand: 'OVER_120K',
    budgetCap: 'UNLIMITED',
    goals: ['PRESTIGE'],
    coverageTier: 'PREMIUM',
  });
  assert.ok(prestigeRes.recommendedPlans.some((r) => r.plan.slug === 'aia-legacy-prestige'));

  // Choosing PREMIUM ranks Prestige/PREMIUM plans above ESSENTIAL plans within the same category
  const premiumWholeLife = evaluateAndFilterPlans(
    [
      ...SAMPLE_PLANS,
      {
        id: '12',
        slug: 'aia-20-pay-life',
        category: 'WHOLE_LIFE',
        name: 'AIA 20 Pay Life',
        isActive: true,
      },
    ],
    {
      gender: 'MALE',
      ageBand: '40_49',
      incomeBand: 'OVER_120K',
      budgetCap: 'UNLIMITED',
      goals: ['WHOLE_LIFE'],
      coverageTier: 'PREMIUM',
    }
  );
  assert.equal(premiumWholeLife.recommendedPlans[0]?.plan.slug, 'aia-legacy-prestige');
});

test('Exact-age slider enforces precise brochure boundaries, renewal status, and contractType filter', () => {
  assert.equal(ageToAgeBand(5), '0_19');
  assert.equal(ageToAgeBand(35), '30_39');
  assert.equal(ageToAgeBand(75), '60_75');
  assert.equal(ageToAgeBand(76), '76_99');

  // Health Happy Kids: 0-10 only (excluded at age 11)
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-health-happy-kids' }, 10), { eligible: true, status: 'NEW' });
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-health-happy-kids' }, 11), { eligible: false, status: 'INELIGIBLE' });

  // Infinite Wealth Prestige: 18-75 only (excluded at age 17, eligible at 18 and 75)
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-infinite-wealth-prestige' }, 17), { eligible: false, status: 'INELIGIBLE' });
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-infinite-wealth-prestige' }, 18), { eligible: true, status: 'NEW' });
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-infinite-wealth-prestige' }, 75), { eligible: true, status: 'NEW' });

  // Annuity Sure: 20-55 only (excluded at age 56)
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-annuity-sure' }, 55), { eligible: true, status: 'NEW' });
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-annuity-sure' }, 56), { eligible: false, status: 'INELIGIBLE' });

  // Health CI Hero: 0-65 NEW, 66-98 RENEWAL, 99 INELIGIBLE
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-health-ci-hero' }, 65), { eligible: true, status: 'NEW' });
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-health-ci-hero' }, 66), { eligible: true, status: 'RENEWAL' });
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-health-ci-hero' }, 98), { eligible: true, status: 'RENEWAL' });
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-health-ci-hero' }, 99), { eligible: false, status: 'INELIGIBLE' });

  // HB Extra: 0-70 NEW, 71-79 RENEWAL, 80 INELIGIBLE
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-hb-extra' }, 70), { eligible: true, status: 'NEW' });
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-hb-extra' }, 75), { eligible: true, status: 'RENEWAL' });
  assert.deepEqual(getPlanAgeEligibility({ slug: 'aia-hb-extra' }, 80), { eligible: false, status: 'INELIGIBLE' });

  // contractType MAIN vs RIDER filter
  const mainOnly = evaluateAndFilterPlans(SAMPLE_PLANS, {
    gender: 'FEMALE',
    age: 35,
    incomeBand: '60K_120K',
    budgetCap: 'UNLIMITED',
    goals: [],
    coverageTier: 'BALANCED',
    contractType: 'MAIN',
  });
  assert.ok(mainOnly.recommendedPlans.length > 0);
  assert.ok(mainOnly.recommendedPlans.every((r) => !r.estimate.isRider));

  const riderOnly = evaluateAndFilterPlans(SAMPLE_PLANS, {
    gender: 'FEMALE',
    age: 35,
    incomeBand: '60K_120K',
    budgetCap: 'UNLIMITED',
    goals: [],
    coverageTier: 'BALANCED',
    contractType: 'RIDER',
  });
  assert.ok(riderOnly.recommendedPlans.length > 0);
  assert.ok(riderOnly.recommendedPlans.every((r) => r.estimate.isRider));
});
