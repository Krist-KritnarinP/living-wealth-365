import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseMoneyInput,
  formatInputDisplay,
  formatBaht,
  calculateBasicRetirementBudget,
  calculateAdvancedRetirementPlan,
  buildRetirementBudgetSummary,
} from '../src/utils/retirementBudgetCalculator.js';

test('parseMoneyInput parses formatted numbers and clamps invalid/negative inputs to 0', () => {
  assert.equal(parseMoneyInput('25,000'), 25000);
  assert.equal(parseMoneyInput(' 12000.50 '), 12000.5);
  assert.equal(parseMoneyInput(-500), 0);
  assert.equal(parseMoneyInput(''), 0);
  assert.equal(parseMoneyInput('abc'), 0);
  assert.equal(formatInputDisplay(15000), '15,000');
  assert.equal(formatInputDisplay(0), '');
});

test('calculateBasicRetirementBudget sums monthly items and divides annual irregular by 12', () => {
  const result = calculateBasicRetirementBudget({
    essential: 15000,
    lifestyle: 8000,
    health: 5000,
    housing: 4000,
    debt: 0,
    annualIrregular: 36000, // 3,000 / month
    monthlyIncome: 25000,
  });

  assert.equal(result.monthlyIrregular, 3000);
  assert.equal(result.totalMonthlyExpense, 35000);
  assert.equal(result.totalYearlyExpense, 420000);
  assert.equal(result.monthlyIncome, 25000);
  assert.equal(result.monthlyGap, -10000);
  assert.equal(result.yearlyGap, -120000);
  assert.equal(result.status, 'DEFICIT');
  assert.equal(result.breakdown.length, 5);
});

test('calculateBasicRetirementBudget detects SURPLUS, BALANCED, and EMPTY cleanly', () => {
  const empty = calculateBasicRetirementBudget({});
  assert.equal(empty.status, 'EMPTY');
  assert.equal(empty.totalMonthlyExpense, 0);

  const surplus = calculateBasicRetirementBudget({ essential: 20000, monthlyIncome: 30000 });
  assert.equal(surplus.status, 'SURPLUS');
  assert.equal(surplus.monthlyGap, 10000);

  const balanced = calculateBasicRetirementBudget({ essential: 20000, monthlyIncome: 20000 });
  assert.equal(balanced.status, 'BALANCED');
  assert.equal(balanced.monthlyGap, 0);
});

test('calculateAdvancedRetirementPlan projects inflation, required fund, and timeline accurately', () => {
  const plan = calculateAdvancedRetirementPlan(
    {
      essential: 25000,
      lifestyle: 10000,
      health: 5000,
      monthlyIncome: 10000,
    },
    {
      currentAge: 35,
      retirementAge: 60,
      lifeExpectancy: 85,
      inflationRate: 3,
      currentSavings: 500000,
      monthlySavings: 15000,
      preRetirementReturn: 6,
      postRetirementReturn: 4,
    }
  );

  assert.equal(plan.yearsToRetirement, 25);
  assert.equal(plan.yearsInRetirement, 25);
  assert.ok(plan.inflatedMonthlyExpenseAtRetirement > 40000);
  assert.ok(plan.requiredFund > 0);
  assert.ok(plan.projectedFund > 500000);
  assert.equal(plan.timeline.length, 51); // age 35..85 inclusive
  assert.equal(plan.timeline[0].age, 35);
  assert.equal(plan.timeline[plan.timeline.length - 1].age, 85);

  if (plan.fundGap < 0) {
    assert.ok(plan.additionalMonthlySavingsNeeded > 0);
  }
});

test('calculateAdvancedRetirementPlan reports on-track when savings exceed required fund', () => {
  const plan = calculateAdvancedRetirementPlan(
    { essential: 20000, monthlyIncome: 15000 },
    {
      currentAge: 40,
      retirementAge: 60,
      lifeExpectancy: 85,
      inflationRate: 2,
      currentSavings: 5000000,
      monthlySavings: 20000,
      preRetirementReturn: 5,
      postRetirementReturn: 4,
    }
  );

  assert.equal(plan.isOnTrack, true);
  assert.equal(plan.depletionAge, null);
  assert.equal(plan.additionalMonthlySavingsNeeded, 0);
  assert.ok(plan.finalBalance > 0);
});

test('buildRetirementBudgetSummary generates formal Thai copy for both BASIC and ADVANCED modes', () => {
  const plan = calculateAdvancedRetirementPlan(
    { essential: 20000, health: 5000, monthlyIncome: 15000 },
    { currentAge: 35, retirementAge: 60, lifeExpectancy: 85 }
  );

  const summary = buildRetirementBudgetSummary({
    mode: 'ADVANCED',
    basicResult: plan.basic,
    advancedResult: plan,
  });

  assert.match(summary, /Living Wealth 365/);
  assert.match(summary, /รายจ่ายหลังเกษียณรวม/);
  assert.match(summary, /สรุปแผนเกษียณเชิงลึก/);
  assert.equal(formatBaht(-12500), '-฿12,500');
  assert.equal(formatBaht(12500, { showSign: true }), '+฿12,500');
});
