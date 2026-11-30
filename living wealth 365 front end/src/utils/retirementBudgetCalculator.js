import { RETIREMENT_EXPENSE_FIELDS } from '../constants/financialTools.js';

export const DEFAULT_BASIC_INPUTS = {
  essential: 0,
  lifestyle: 0,
  health: 0,
  housing: 0,
  debt: 0,
  annualIrregular: 0,
  monthlyIncome: 0,
};

export const DEFAULT_ADVANCED_INPUTS = {
  currentAge: 35,
  retirementAge: 60,
  lifeExpectancy: 85,
  inflationRate: 3,
  currentSavings: 500000,
  monthlySavings: 15000,
  preRetirementReturn: 6,
  postRetirementReturn: 4,
};

/**
 * แปลงค่าที่กรอกเป็นตัวเลขไม่ติดลบอย่างปลอดภัย
 */
export function parseMoneyInput(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  }
  const cleaned = String(raw ?? '').replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

export function formatInputDisplay(val) {
  const num = parseMoneyInput(val);
  return num > 0 ? Math.round(num).toLocaleString('th-TH') : '';
}

export function formatBaht(amount, { showSign = false } = {}) {
  const rounded = Math.round(Number(amount) || 0);
  const absFormatted = Math.abs(rounded).toLocaleString('th-TH');
  if (rounded < 0) return `-฿${absFormatted}`;
  if (showSign && rounded > 0) return `+฿${absFormatted}`;
  return `฿${absFormatted}`;
}

export function formatCompactBaht(amount) {
  const num = Number(amount) || 0;
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}฿${(abs / 1_000_000).toFixed(2).replace(/\.00$/, '')} ล้าน`;
  }
  if (abs >= 1_000) {
    return `${sign}฿${Math.round(abs / 1_000).toLocaleString('th-TH')} พัน`;
  }
  return `${sign}฿${Math.round(abs).toLocaleString('th-TH')}`;
}

/**
 * Phase 1: คำนวณงบประมาณหลังเกษียณเบื้องต้น (รายเดือน / รายปี / ส่วนต่าง)
 */
export function calculateBasicRetirementBudget(rawInputs = {}) {
  const essential = parseMoneyInput(rawInputs.essential);
  const lifestyle = parseMoneyInput(rawInputs.lifestyle);
  const health = parseMoneyInput(rawInputs.health);
  const housing = parseMoneyInput(rawInputs.housing);
  const debt = parseMoneyInput(rawInputs.debt);
  const annualIrregular = parseMoneyInput(rawInputs.annualIrregular);
  const monthlyIncome = parseMoneyInput(rawInputs.monthlyIncome);

  const monthlyIrregular = annualIrregular / 12;
  const totalMonthlyExpense =
    essential + lifestyle + health + housing + debt + monthlyIrregular;
  const totalYearlyExpense = totalMonthlyExpense * 12;
  const yearlyIncome = monthlyIncome * 12;
  const monthlyGap = monthlyIncome - totalMonthlyExpense;
  const yearlyGap = monthlyGap * 12;

  const maxBar = Math.max(totalMonthlyExpense, monthlyIncome, 1);
  const expenseBarPercent =
    totalMonthlyExpense > 0 ? Math.min(100, (totalMonthlyExpense / maxBar) * 100) : 0;
  const incomeBarPercent =
    monthlyIncome > 0 ? Math.min(100, (monthlyIncome / maxBar) * 100) : 0;

  let status = 'EMPTY';
  if (totalMonthlyExpense > 0 || monthlyIncome > 0) {
    if (Math.round(monthlyGap) > 0) status = 'SURPLUS';
    else if (Math.round(monthlyGap) < 0) status = 'DEFICIT';
    else status = 'BALANCED';
  }

  const normalizedMap = {
    essential,
    lifestyle,
    health,
    housing,
    debt,
    annualIrregular: monthlyIrregular,
  };

  const breakdown = RETIREMENT_EXPENSE_FIELDS.map((field) => {
    const monthlyValue = normalizedMap[field.key] || 0;
    const sharePercent =
      totalMonthlyExpense > 0 ? (monthlyValue / totalMonthlyExpense) * 100 : 0;
    return {
      key: field.key,
      label: field.label,
      color: field.color,
      monthlyValue: Math.round(monthlyValue),
      sharePercent: Number(sharePercent.toFixed(1)),
    };
  }).filter((item) => item.monthlyValue > 0);

  return {
    inputs: {
      essential,
      lifestyle,
      health,
      housing,
      debt,
      annualIrregular,
      monthlyIncome,
    },
    monthlyIrregular: Math.round(monthlyIrregular),
    totalMonthlyExpense: Math.round(totalMonthlyExpense),
    totalYearlyExpense: Math.round(totalYearlyExpense),
    monthlyIncome: Math.round(monthlyIncome),
    yearlyIncome: Math.round(yearlyIncome),
    monthlyGap: Math.round(monthlyGap),
    yearlyGap: Math.round(yearlyGap),
    expenseBarPercent: Number(expenseBarPercent.toFixed(1)),
    incomeBarPercent: Number(incomeBarPercent.toFixed(1)),
    status,
    breakdown,
  };
}

/**
 * Phase 2: คำนวณแผนเกษียณเชิงลึก (อายุ, เงินเฟ้อ, อายุขัย, เงินสะสม, ผลตอบแทน และกราฟรายปี)
 * - รายจ่ายปรับเพิ่มตามอัตราเงินเฟ้อทุกปี
 * - รายได้หลังเกษียณคำนวณแบบคงที่ (Conservative) เพื่อความปลอดภัยของแผน
 */
export function calculateAdvancedRetirementPlan(basicInputs = {}, rawAdvanced = {}) {
  const basic = calculateBasicRetirementBudget(basicInputs);

  const currentAge = Math.min(80, Math.max(18, Math.round(Number(rawAdvanced.currentAge ?? DEFAULT_ADVANCED_INPUTS.currentAge) || 35)));
  const retirementAge = Math.min(85, Math.max(currentAge + 1, Math.round(Number(rawAdvanced.retirementAge ?? DEFAULT_ADVANCED_INPUTS.retirementAge) || 60)));
  const lifeExpectancy = Math.min(105, Math.max(retirementAge + 1, Math.round(Number(rawAdvanced.lifeExpectancy ?? DEFAULT_ADVANCED_INPUTS.lifeExpectancy) || 85)));

  const inflationRate = Math.min(15, Math.max(0, Number(rawAdvanced.inflationRate ?? DEFAULT_ADVANCED_INPUTS.inflationRate) || 0));
  const preRetirementReturn = Math.min(20, Math.max(0, Number(rawAdvanced.preRetirementReturn ?? DEFAULT_ADVANCED_INPUTS.preRetirementReturn) || 0));
  const postRetirementReturn = Math.min(15, Math.max(0, Number(rawAdvanced.postRetirementReturn ?? DEFAULT_ADVANCED_INPUTS.postRetirementReturn) || 0));

  const currentSavings = parseMoneyInput(rawAdvanced.currentSavings ?? DEFAULT_ADVANCED_INPUTS.currentSavings);
  const monthlySavings = parseMoneyInput(rawAdvanced.monthlySavings ?? DEFAULT_ADVANCED_INPUTS.monthlySavings);

  const yearsToRetirement = retirementAge - currentAge;
  const yearsInRetirement = lifeExpectancy - retirementAge;

  const inf = inflationRate / 100;
  const rPre = preRetirementReturn / 100;
  const rPost = postRetirementReturn / 100;

  const baseYearlyExpense = basic.totalMonthlyExpense * 12;
  const yearlyRetirementIncome = basic.monthlyIncome * 12;

  const inflatedMonthlyExpenseAtRetirement =
    basic.totalMonthlyExpense * Math.pow(1 + inf, yearsToRetirement);

  // คำนวณเงินก้อนที่ต้องมี ณ วันเกษียณ (PV ของส่วนต่างรายจ่ายหลังเงินเฟ้อตลอดช่วงเกษียณ)
  let requiredFund = 0;
  for (let k = 0; k < yearsInRetirement; k += 1) {
    const annualExp = baseYearlyExpense * Math.pow(1 + inf, yearsToRetirement + k);
    const annualDeficit = Math.max(0, annualExp - yearlyRetirementIncome);
    requiredFund += annualDeficit / Math.pow(1 + rPost, k);
  }

  // จำลองเส้นทางเงินสะสมรายปี (Accumulation -> Decumulation)
  const timeline = [];
  let balance = currentSavings;

  timeline.push({
    age: currentAge,
    phase: 'ACCUMULATION',
    balance: Math.round(balance),
    annualExpense: Math.round(baseYearlyExpense),
    annualIncome: 0,
  });

  // ช่วงสะสมก่อนเกษียณ
  for (let y = 1; y <= yearsToRetirement; y += 1) {
    const annualContribution = monthlySavings * 12;
    balance = balance * (1 + rPre) + annualContribution * (1 + rPre / 2);
    timeline.push({
      age: currentAge + y,
      phase: y === yearsToRetirement ? 'RETIREMENT_START' : 'ACCUMULATION',
      balance: Math.round(balance),
      annualExpense: Math.round(baseYearlyExpense * Math.pow(1 + inf, y)),
      annualIncome: y === yearsToRetirement ? Math.round(yearlyRetirementIncome) : 0,
    });
  }

  const projectedFund = balance;
  let depletionAge = null;

  // ช่วงใช้เงินหลังเกษียณ
  for (let k = 0; k < yearsInRetirement; k += 1) {
    const ageAfterYear = retirementAge + k + 1;
    const annualExp = baseYearlyExpense * Math.pow(1 + inf, yearsToRetirement + k);
    const netWithdrawal = annualExp - yearlyRetirementIncome;

    if (balance >= netWithdrawal) {
      balance = (balance - netWithdrawal) * (1 + rPost);
    } else {
      if (depletionAge === null) {
        depletionAge = retirementAge + k;
      }
      balance = balance - netWithdrawal;
    }

    timeline.push({
      age: ageAfterYear,
      phase: 'RETIREMENT',
      balance: Math.round(balance),
      annualExpense: Math.round(annualExp),
      annualIncome: Math.round(yearlyRetirementIncome),
    });
  }

  const fundGap = projectedFund - requiredFund;
  const readinessPercent =
    requiredFund <= 0
      ? 100
      : Math.max(0, Math.min(200, Math.round((projectedFund / requiredFund) * 100)));

  // คำนวณเงินออมเพิ่มต่อเดือนที่แนะนำกรณีเงินก้อนยังไม่พอ
  let additionalMonthlySavingsNeeded = 0;
  if (fundGap < 0 && yearsToRetirement > 0) {
    const fvFactor =
      rPre === 0
        ? yearsToRetirement * 12
        : ((Math.pow(1 + rPre, yearsToRetirement) - 1) / rPre) * 12 * (1 + rPre / 2);
    additionalMonthlySavingsNeeded = Math.ceil(Math.abs(fundGap) / fvFactor);
  }

  const finalBalance = timeline[timeline.length - 1]?.balance ?? 0;

  return {
    basic,
    advancedInputs: {
      currentAge,
      retirementAge,
      lifeExpectancy,
      inflationRate,
      currentSavings,
      monthlySavings,
      preRetirementReturn,
      postRetirementReturn,
    },
    yearsToRetirement,
    yearsInRetirement,
    inflatedMonthlyExpenseAtRetirement: Math.round(inflatedMonthlyExpenseAtRetirement),
    requiredFund: Math.round(requiredFund),
    projectedFund: Math.round(projectedFund),
    fundGap: Math.round(fundGap),
    readinessPercent,
    depletionAge,
    additionalMonthlySavingsNeeded,
    finalBalance,
    isOnTrack: fundGap >= 0 && depletionAge === null,
    timeline,
  };
}

/**
 * สร้างข้อความสรุปผลการวางแผนสำหรับคัดลอกไปวางใน LINE หรือบันทึกส่วนตัว
 */
export function buildRetirementBudgetSummary({ mode = 'BASIC', basicResult, advancedResult }) {
  const lines = [
    'สรุปผลการวางแผนงบประมาณหลังเกษียณ — Living Wealth 365',
    '----------------------------------------',
    `รายจ่ายหลังเกษียณรวม: ${formatBaht(basicResult.totalMonthlyExpense)} / เดือน (${formatBaht(basicResult.totalYearlyExpense)} / ปี)`,
    `รายได้หลังเกษียณคาดการณ์: ${formatBaht(basicResult.monthlyIncome)} / เดือน (${formatBaht(basicResult.yearlyIncome)} / ปี)`,
    `ส่วนต่างรายรับ-รายจ่าย: ${formatBaht(basicResult.monthlyGap, { showSign: true })} / เดือน (${formatBaht(basicResult.yearlyGap, { showSign: true })} / ปี)`,
  ];

  if (basicResult.breakdown.length > 0) {
    lines.push('', 'รายละเอียดค่าใช้จ่ายเฉลี่ยต่อเดือน:');
    for (const item of basicResult.breakdown) {
      lines.push(`- ${item.label}: ${formatBaht(item.monthlyValue)} (${item.sharePercent}%)`);
    }
  }

  if (mode === 'ADVANCED' && advancedResult) {
    const adv = advancedResult.advancedInputs;
    lines.push(
      '',
      'สรุปแผนเกษียณเชิงลึก:',
      `- อายุปัจจุบัน ${adv.currentAge} ปี | เกษียณอายุ ${adv.retirementAge} ปี | อายุขัย ${adv.lifeExpectancy} ปี`,
      `- เงินเฟ้อเฉลี่ย ${adv.inflationRate}% ต่อปี | ค่าใช้จ่าย ณ วันเกษียณประมาณ ${formatBaht(advancedResult.inflatedMonthlyExpenseAtRetirement)} / เดือน`,
      `- เงินก้อนที่ควรมี ณ วันเกษียณ: ${formatBaht(advancedResult.requiredFund)}`,
      `- เงินสะสมคาดการณ์ ณ วันเกษียณ: ${formatBaht(advancedResult.projectedFund)} (ความพร้อม ${advancedResult.readinessPercent}%)`
    );

    if (advancedResult.fundGap < 0) {
      lines.push(
        `- ช่องว่างเงินเกษียณที่ต้องเตรียมเพิ่ม: ${formatBaht(Math.abs(advancedResult.fundGap))}`,
        `- แนะนำออมเพิ่มประมาณ: ${formatBaht(advancedResult.additionalMonthlySavingsNeeded)} / เดือน`
      );
    } else {
      lines.push(`- สถานะแผน: เพียงพอตามเป้าหมาย (เงินคงเหลือคาดการณ์ ณ อายุ ${adv.lifeExpectancy} ปี ประมาณ ${formatBaht(advancedResult.finalBalance)})`);
    }
  }

  lines.push('', 'A Life Well Planned. A Life Well Lived. | livingwealth365.com/tools/retirement-budget');
  return lines.join('\n');
}
