import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePersonalTax, TAX_BRACKETS } from '../src/utils/taxCalculator.js';

test('Tax calculation for income within 0% tax-free threshold (<= 310,000 THB/year)', () => {
  // Monthly salary 25,000 THB * 12 = 300,000 THB
  // Expenses 50% max 100,000 -> 100,000
  // Personal deduction -> 60,000
  // Net Taxable = 300,000 - 100,000 - 60,000 = 140,000 THB (<= 150,000 THB)
  const result = calculatePersonalTax({ monthlySalary: 25000 });

  assert.equal(result.annualIncome, 300000);
  assert.equal(result.expenses, 100000);
  assert.equal(result.personalDeduction, 60000);
  assert.equal(result.netTaxableIncome, 140000);
  assert.equal(result.taxPayable, 0);
  assert.equal(result.marginalTaxRate, 0);
  assert.equal(result.effectiveTaxRate, 0);
});

test('Tax calculation across progressive brackets (5% and 10%)', () => {
  // Monthly salary 50,000 THB * 12 = 600,000 THB
  // Expenses = 100,000 THB
  // Personal deduction = 60,000 THB
  // Social security = 9,000 THB
  // Net Taxable = 600,000 - 100,000 - 60,000 - 9,000 = 431,000 THB
  // Bracket 0-150,000 (150,000) @ 0% = 0
  // Bracket 150,001-300,000 (150,000) @ 5% = 7,500
  // Bracket 300,001-431,000 (131,000) @ 10% = 13,100
  // Total Tax = 7,500 + 13,100 = 20,600 THB
  const result = calculatePersonalTax({
    monthlySalary: 50000,
    socialSecurity: 9000,
  });

  assert.equal(result.annualIncome, 600000);
  assert.equal(result.expenses, 100000);
  assert.equal(result.totalDeductions, 69000); // 60,000 + 9,000
  assert.equal(result.netTaxableIncome, 431000);
  assert.equal(result.taxPayable, 20600);
  assert.equal(result.marginalTaxRate, 10);
});

test('Insurance tax deduction reduces net tax and computes potential savings', () => {
  // Salary 80,000 THB/mo * 12 = 960,000 THB
  // Base calculation without life insurance
  const baseResult = calculatePersonalTax({
    monthlySalary: 80000,
    socialSecurity: 9000,
    lifeInsurance: 0,
  });

  // Calculation with 100,000 THB life insurance deduction
  const withInsuranceResult = calculatePersonalTax({
    monthlySalary: 80000,
    socialSecurity: 9000,
    lifeInsurance: 100000,
  });

  // Net taxable should be reduced by exactly 100,000 THB
  assert.equal(baseResult.netTaxableIncome - withInsuranceResult.netTaxableIncome, 100000);
  // Tax savings should be positive
  assert.ok(baseResult.taxPayable > withInsuranceResult.taxPayable);

  // Remaining room should be 0 when 100,000 is used
  assert.equal(withInsuranceResult.taxSavingsOpportunity.lifeInsuranceRoom, 0);
});

test('Zero and negative inputs are safely handled', () => {
  const result = calculatePersonalTax({ monthlySalary: -5000, bonus: 0 });
  assert.equal(result.annualIncome, 0);
  assert.equal(result.taxPayable, 0);
  assert.equal(result.effectiveTaxRate, 0);
});

test('Progressive potentialSavings crosses brackets accurately and never exceeds taxPayable', () => {
  // Default calculator scenario: 45k/mo + 90k bonus = 630k, sso 9k, life 30k
  // Net taxable = 630k - 100k - 60k - 9k - 30k = 431,000 -> Tax = 20,600 (10% marginal)
  // Room = 70,000 life + 94,500 annuity (15% of 630k) = 164,500
  // New net taxable = 431,000 - 164,500 = 266,500 -> New tax = 116,500 * 5% = 5,825
  // True savings = 20,600 - 5,825 = 14,775 (NOT 164,500 * 10% = 16,450)
  const result = calculatePersonalTax({
    monthlySalary: 45000,
    bonus: 90000,
    socialSecurity: 9000,
    lifeInsurance: 30000,
  });

  assert.equal(result.taxPayable, 20600);
  assert.equal(result.taxSavingsOpportunity.totalInsuranceRoom, 164500);
  assert.equal(result.taxSavingsOpportunity.potentialSavings, 14775);
  assert.ok(result.taxSavingsOpportunity.potentialSavings <= result.taxPayable);
});

test('Combined retirement cap enforces 500,000 THB across annuity + PVD/RMF while Thai ESG is separate', () => {
  // Annual income 2,400,000 -> 15% annuity cap = 200k, 30% funds cap = 500k, 30% Thai ESG cap = 300k
  // Life insurance already full at 100k
  // Annuity 200k + PVD/RMF 450k -> Combined retirement must cap at 500k (annuity 200k + funds 300k)
  // Thai ESG 300k is separate and allowed in full
  const result = calculatePersonalTax({
    monthlySalary: 200000,
    lifeInsurance: 100000,
    annuityInsurance: 200000,
    providentFundAndRmf: 450000,
    thaiEsg: 300000,
    socialSecurity: 10500,
  });

  assert.equal(result.socialSecurity, 10500);
  assert.equal(result.annuityInsurance, 200000);
  assert.equal(result.providentFundAndRmf, 300000);
  assert.equal(result.thaiEsg, 300000);
  assert.equal(result.isRetirementCapReached, true);
  assert.equal(result.taxSavingsOpportunity.annuityRoom, 0);
});

test('Annuity transfers to fill unused 100k life insurance cap + 2018+ child deduction + annualIncome fallback', () => {
  // Life 40k + Annuity 260k on 2M income:
  // 60k of annuity fills life cap to 100k, remaining 200k uses annuity cap -> total annuity = 260k
  const result = calculatePersonalTax({
    annualIncome: 2000000,
    lifeInsurance: 40000,
    annuityInsurance: 260000,
    childrenCount: 1,
    childrenBorn2018Count: 1,
  });

  assert.equal(result.annualIncome, 2000000);
  assert.equal(result.annuityTransferredToLife, 60000);
  assert.equal(result.annuityInsurance, 260000);
  assert.equal(result.childrenDeduction, 90000); // 30k + 60k
  assert.equal(result.taxSavingsOpportunity.lifeInsuranceRoom, 0);
  assert.equal(result.taxSavingsOpportunity.annuityRoom, 0);
});
