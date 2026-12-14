/**
 * 🧮 Personal Income Tax Calculation Engine (ภาษีเงินได้บุคคลธรรมดา ภ.ง.ด. 90/91)
 * According to Thai Revenue Department (กรมสรรพากร) rules (Tax Year 2569–2570 / 2026–2027).
 */

// เพดานลดหย่อนตามกฎหมาย (ปีภาษี 2569–2571)
export const TAX_LIMITS = {
  EXPENSE_RATE: 0.5,
  EXPENSE_CAP: 100000,
  PERSONAL: 60000,
  SPOUSE: 60000,
  CHILD_STANDARD: 30000,
  CHILD_SECOND_2018_PLUS: 60000,
  PARENT: 30000,
  PARENT_MAX_COUNT: 4,
  SOCIAL_SECURITY_CAP: 10500, // เพดานค่าจ้างใหม่ 17,500 บ. x 5% x 12 เดือน (ปี 2569–2571)
  LIFE_AND_HEALTH_CAP: 100000,
  ANNUITY_RATE: 0.15,
  ANNUITY_CAP: 200000,
  RETIREMENT_FUNDS_RATE: 0.3,
  RETIREMENT_COMBINED_CAP: 500000, // เพดานรวมกลุ่มเกษียณ (บำนาญ + PVD/กบข./RMF)
  THAI_ESG_RATE: 0.3,
  THAI_ESG_CAP: 300000, // Thai ESG แยกเพดานอิสระจากกลุ่มเกษียณ 500,000 บ.
  HOME_LOAN_INTEREST_CAP: 100000,
};

// อัตราภาษีเงินได้บุคคลธรรมดาแบบขั้นบันได
export const TAX_BRACKETS = [
  { min: 0, max: 150000, rate: 0, title: '0 - 150,000 บาท', rateLabel: '0% (ยกเว้น)' },
  { min: 150000, max: 300000, rate: 0.05, title: '150,001 - 300,000 บาท', rateLabel: '5%' },
  { min: 300000, max: 500000, rate: 0.10, title: '300,001 - 500,000 บาท', rateLabel: '10%' },
  { min: 500000, max: 750000, rate: 0.15, title: '500,001 - 750,000 บาท', rateLabel: '15%' },
  { min: 750000, max: 1000000, rate: 0.20, title: '750,001 - 1,000,000 บาท', rateLabel: '20%' },
  { min: 1000000, max: 2000000, rate: 0.25, title: '1,000,001 - 2,000,000 บาท', rateLabel: '25%' },
  { min: 2000000, max: 5000000, rate: 0.30, title: '2,000,001 - 5,000,000 บาท', rateLabel: '30%' },
  { min: 5000000, max: Infinity, rate: 0.35, title: 'มากกว่า 5,000,000 บาท', rateLabel: '35%' },
];

/**
 * คำนวณภาษีแบบขั้นบันไดจากเงินได้สุทธิ (Progressive Tax)
 * @param {number} netTaxableIncome
 * @returns {{ taxPayable: number, marginalTaxRate: number, bracketBreakdown: Array }}
 */
export function computeProgressiveTax(netTaxableIncome) {
  const taxable = Math.max(0, Number(netTaxableIncome) || 0);
  let taxPayable = 0;
  let marginalTaxRate = 0;
  const bracketBreakdown = [];

  for (const bracket of TAX_BRACKETS) {
    if (taxable > bracket.min) {
      const taxableAmountInBracket = Math.min(
        taxable - bracket.min,
        bracket.max - bracket.min
      );
      const taxInBracket = taxableAmountInBracket * bracket.rate;
      taxPayable += taxInBracket;

      if (taxInBracket > 0 || (bracket.rate === 0 && taxableAmountInBracket > 0)) {
        marginalTaxRate = bracket.rate;
      }

      bracketBreakdown.push({
        title: bracket.title,
        rate: bracket.rate,
        rateLabel: bracket.rateLabel,
        taxableAmount: taxableAmountInBracket,
        taxInBracket,
        isActive: true,
      });
    } else {
      bracketBreakdown.push({
        title: bracket.title,
        rate: bracket.rate,
        rateLabel: bracket.rateLabel,
        taxableAmount: 0,
        taxInBracket: 0,
        isActive: false,
      });
    }
  }

  return { taxPayable, marginalTaxRate, bracketBreakdown };
}

/**
 * คำนวณภาษีเงินได้บุคคลธรรมดา (ฐานเงินได้ 40(1)–40(2))
 * @param {Object} params
 * @returns {Object} ผลลัพธ์การคำนวณและคำแนะนำการลดหย่อน
 */
export function calculatePersonalTax(params = {}) {
  // 1. รายได้รวมทั้งปี (รองรับทั้งส่งแยกและส่ง annualIncome โดยตรง)
  const monthlySalary = Math.max(0, parseFloat(params.monthlySalary) || 0);
  const bonus = Math.max(0, parseFloat(params.bonus) || 0);
  const otherIncome = Math.max(0, parseFloat(params.otherIncome) || 0);
  const computedIncome = (monthlySalary * 12) + bonus + otherIncome;
  const annualIncome = computedIncome > 0
    ? computedIncome
    : Math.max(0, parseFloat(params.annualIncome) || 0);

  if (annualIncome <= 0) {
    return {
      annualIncome: 0,
      expenses: 0,
      totalDeductions: 0,
      netTaxableIncome: 0,
      taxPayable: 0,
      effectiveTaxRate: 0,
      marginalTaxRate: 0,
      bracketBreakdown: [],
      isRetirementCapReached: false,
      taxSavingsOpportunity: {
        lifeInsuranceRoom: TAX_LIMITS.LIFE_AND_HEALTH_CAP,
        annuityRoom: 0,
        totalInsuranceRoom: TAX_LIMITS.LIFE_AND_HEALTH_CAP,
        potentialSavings: 0,
        marginalTaxRate: 0,
      },
    };
  }

  // 2. หักค่าใช้จ่ายตามกฎหมาย 40(1)–(2) (50% ของเงินได้ แต่ไม่เกิน 100,000 บาท)
  const expenses = Math.min(TAX_LIMITS.EXPENSE_CAP, annualIncome * TAX_LIMITS.EXPENSE_RATE);

  // 3. ค่าลดหย่อนส่วนตัว & ครอบครัว
  const personalDeduction = TAX_LIMITS.PERSONAL;
  const hasSpouse = Boolean(params.hasSpouse);
  const spouseDeduction = hasSpouse ? TAX_LIMITS.SPOUSE : 0;

  const childrenCount = Math.max(0, parseInt(params.childrenCount, 10) || 0);
  const childrenBorn2018Count = Math.max(0, parseInt(params.childrenBorn2018Count, 10) || 0);
  const childrenDeduction =
    (childrenCount * TAX_LIMITS.CHILD_STANDARD) +
    (childrenBorn2018Count * TAX_LIMITS.CHILD_SECOND_2018_PLUS);

  const parentsCount = Math.min(
    TAX_LIMITS.PARENT_MAX_COUNT,
    Math.max(0, parseInt(params.parentsCount, 10) || 0)
  );
  const parentsDeduction = parentsCount * TAX_LIMITS.PARENT;

  // 4. ค่าลดหย่อนประกันและการออม
  const socialSecurity = Math.min(
    TAX_LIMITS.SOCIAL_SECURITY_CAP,
    Math.max(0, parseFloat(params.socialSecurity) || 0)
  );

  // ประกันชีวิตและประกันสุขภาพทั่วไป (รวมกันสูงสุดไม่เกิน 100,000 บาท)
  const lifeInsurance = Math.min(
    TAX_LIMITS.LIFE_AND_HEALTH_CAP,
    Math.max(0, parseFloat(params.lifeInsurance) || 0)
  );

  // ประกันบำนาญ: หากประกันชีวิตยังไม่เต็ม 100,000 บ. สามารถโอนส่วนบำนาญไปเติมให้ครบ 100,000 บ.แรกได้
  const rawAnnuity = Math.max(0, parseFloat(params.annuityInsurance) || 0);
  const lifeRoomBeforeAnnuity = Math.max(0, TAX_LIMITS.LIFE_AND_HEALTH_CAP - lifeInsurance);
  const annuityTransferredToLife = Math.min(rawAnnuity, lifeRoomBeforeAnnuity);
  const remainingAnnuityInput = rawAnnuity - annuityTransferredToLife;

  // ส่วนบำนาญที่เข้าเพดานเกษียณ (สูงสุด 15% ของเงินได้ แต่ไม่เกิน 200,000 บ.)
  const maxAnnuityAllowed = Math.min(TAX_LIMITS.ANNUITY_CAP, annualIncome * TAX_LIMITS.ANNUITY_RATE);
  const annuityInRetirementCap = Math.min(maxAnnuityAllowed, remainingAnnuityInput);
  const annuityInsurance = annuityTransferredToLife + annuityInRetirementCap;

  // กองทุนสำรองเลี้ยงชีพ (PVD) / กบข. / RMF — รวมกับบำนาญในเพดานเกษียณไม่เกิน 500,000 บ.
  const rawRetirementFunds = Math.max(0, parseFloat(params.providentFundAndRmf) || 0);
  const maxFundsByIncome = Math.min(
    TAX_LIMITS.RETIREMENT_COMBINED_CAP,
    annualIncome * TAX_LIMITS.RETIREMENT_FUNDS_RATE
  );
  const remainingRetirementCap = Math.max(
    0,
    TAX_LIMITS.RETIREMENT_COMBINED_CAP - annuityInRetirementCap
  );
  const providentFundAndRmf = Math.min(rawRetirementFunds, maxFundsByIncome, remainingRetirementCap);
  const retirementUsedTotal = annuityInRetirementCap + providentFundAndRmf;
  const isRetirementCapReached =
    (annuityInRetirementCap + Math.min(rawRetirementFunds, maxFundsByIncome)) >
    TAX_LIMITS.RETIREMENT_COMBINED_CAP;

  // กองทุน Thai ESG (แยกเพดานอิสระ: 30% ของเงินได้ สูงสุด 300,000 บ.)
  const maxThaiEsgAllowed = Math.min(TAX_LIMITS.THAI_ESG_CAP, annualIncome * TAX_LIMITS.THAI_ESG_RATE);
  const thaiEsg = Math.min(maxThaiEsgAllowed, Math.max(0, parseFloat(params.thaiEsg) || 0));

  // ดอกเบี้ยเงินกู้ยืมเพื่อซื้อที่อยู่อาศัย (สูงสุด 100,000 บาท)
  const homeLoanInterest = Math.min(
    TAX_LIMITS.HOME_LOAN_INTEREST_CAP,
    Math.max(0, parseFloat(params.homeLoanInterest) || 0)
  );

  // รวมค่าลดหย่อนทั้งหมด
  const totalDeductions =
    personalDeduction +
    spouseDeduction +
    childrenDeduction +
    parentsDeduction +
    socialSecurity +
    lifeInsurance +
    annuityInsurance +
    providentFundAndRmf +
    thaiEsg +
    homeLoanInterest;

  // 5. เงินได้สุทธิ (Net Taxable Income)
  const netTaxableIncome = Math.max(0, annualIncome - expenses - totalDeductions);

  // 6. คำนวณภาษีแบบขั้นบันได (Progressive Tax Brackets)
  const { taxPayable, marginalTaxRate, bracketBreakdown } = computeProgressiveTax(netTaxableIncome);

  // 7. สัดส่วนภาษีที่แท้จริง (Effective Tax Rate)
  const effectiveTaxRate = annualIncome > 0 ? (taxPayable / annualIncome) * 100 : 0;

  // 8. โอกาสประหยัดภาษีเพิ่มจากประกันชีวิต/สุขภาพ + บำนาญ (คิดข้ามขั้นบันไดจริง ไม่เกินภาษีที่จ่ายจริง)
  const lifeInsuranceRoom = Math.max(
    0,
    TAX_LIMITS.LIFE_AND_HEALTH_CAP - (lifeInsurance + annuityTransferredToLife)
  );
  const annuityRoomByRule = Math.max(0, maxAnnuityAllowed - annuityInRetirementCap);
  const annuityRoomByRetirementCap = Math.max(
    0,
    TAX_LIMITS.RETIREMENT_COMBINED_CAP - retirementUsedTotal
  );
  const annuityRoom = Math.min(annuityRoomByRule, annuityRoomByRetirementCap);
  const totalInsuranceRoom = lifeInsuranceRoom + annuityRoom;

  const taxAfterUsingFullRoom = computeProgressiveTax(
    Math.max(0, netTaxableIncome - totalInsuranceRoom)
  ).taxPayable;
  const potentialSavings = Math.max(0, taxPayable - taxAfterUsingFullRoom);

  return {
    annualIncome,
    expenses,
    personalDeduction,
    spouseDeduction,
    childrenDeduction,
    parentsDeduction,
    socialSecurity,
    lifeInsurance,
    annuityInsurance,
    annuityTransferredToLife,
    providentFundAndRmf,
    thaiEsg,
    homeLoanInterest,
    totalDeductions,
    netTaxableIncome,
    taxPayable,
    effectiveTaxRate: parseFloat(effectiveTaxRate.toFixed(2)),
    marginalTaxRate: Math.round(marginalTaxRate * 100),
    bracketBreakdown,
    isRetirementCapReached,
    taxSavingsOpportunity: {
      lifeInsuranceRoom,
      annuityRoom,
      totalInsuranceRoom,
      potentialSavings,
      marginalTaxRate: Math.round(marginalTaxRate * 100),
    },
  };
}
