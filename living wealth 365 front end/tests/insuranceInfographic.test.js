import assert from 'node:assert/strict';
import test from 'node:test';
import { CATEGORY_GROUPS, getPlanInfographic } from '../src/utils/insuranceInfographic.js';
import {
  LIFE_CATEGORIES,
  NON_LIFE_CATEGORIES,
  getCategoriesForType,
  getDefaultCategoryForType,
} from '../src/constants/insuranceCategories.js';

test('CATEGORY_GROUPS defines all 7 AIA Thailand insurance categories including ENDOWMENT & ACCIDENT', () => {
  const ids = CATEGORY_GROUPS.map((g) => g.id);
  assert.deepEqual(ids, [
    'HEALTH',
    'CRITICAL_ILLNESS',
    'ACCIDENT',
    'WHOLE_LIFE',
    'ENDOWMENT',
    'RETIREMENT',
    'INVESTMENT_LINKED',
  ]);
});

test('getPlanInfographic returns structured KPI & flow steps for official AIA PA Accident plan', () => {
  const paInfo = getPlanInfographic({
    slug: 'aia-pa-personal-accident',
    category: 'ACCIDENT',
    name: 'AIA PA ประกันอุบัติเหตุส่วนบุคคล',
  });
  assert.ok(paInfo);
  assert.equal(paInfo.kpis.length, 4);
  assert.equal(paInfo.flowSteps.length, 4);
  assert.ok(paInfo.planBadge.includes('AIA PA'));
});

test('getPlanInfographic returns structured KPI & flow steps for official AIA slugs', () => {
  const info = getPlanInfographic({
    slug: 'aia-health-happy',
    category: 'HEALTH',
    name: 'AIA Health Happy เหมาเบิ้ลคุ้ม',
  });
  assert.ok(info);
  assert.equal(info.kpis.length, 4);
  assert.ok(info.flowSteps.length >= 3);
  assert.equal(info.scores.medicalShield, 95);
});

test('getPlanInfographic falls back cleanly for custom Admin-created plans', () => {
  const custom = getPlanInfographic({
    slug: 'custom-aia-plan-2026',
    category: 'RETIREMENT',
    categoryName: 'วางแผนบำนาญพิเศษ',
    coverageAmount: '5,000,000 บาท',
    startingPrice: '3,000 บ./เดือน',
    features: JSON.stringify(['การันตีเงินคืน', 'ลดหย่อนภาษี', 'คุ้มครองชีวิต']),
    recommendedFor: 'คนวัยเกษียณ, พนักงานบริษัท',
  });
  assert.ok(custom);
  assert.equal(custom.kpis.length, 4);
  assert.equal(custom.scores.wealthTaxReturn, 95);
  assert.deepEqual(custom.personaTags, ['คนวัยเกษียณ', 'พนักงานบริษัท']);
});

test('insuranceCategories provides dedicated categories for LIFE and NON_LIFE types', () => {
  assert.equal(getCategoriesForType('LIFE').length, LIFE_CATEGORIES.length);
  assert.equal(getCategoriesForType('NON_LIFE').length, NON_LIFE_CATEGORIES.length);
  assert.equal(getDefaultCategoryForType('LIFE').id, 'HEALTH');
  assert.equal(getDefaultCategoryForType('NON_LIFE').id, 'MOTOR');
  assert.ok(NON_LIFE_CATEGORIES.some((c) => c.id === 'PROPERTY'));
  assert.ok(NON_LIFE_CATEGORIES.some((c) => c.id === 'TRAVEL'));
});

test('getPlanInfographic returns Non-Life tailored KPIs & flow steps for NON_LIFE plans', () => {
  const motorInfo = getPlanInfographic({
    type: 'NON_LIFE',
    slug: 'motor-class-1-test',
    category: 'MOTOR',
    categoryName: 'ประกันภัยรถยนต์',
    name: 'ประกันรถยนต์ชั้น 1 ซ่อมห้าง',
    coverageAmount: 'ทุนตามมูลค่ารถ',
    startingPrice: '15,900 บ./ปี',
    features: JSON.stringify(['ซ่อมห้างอะไหล่แท้', 'รถใช้ระหว่างซ่อม', 'ช่วยเหลือ 24 ชม.']),
  });
  assert.ok(motorInfo);
  assert.ok(motorInfo.planBadge.startsWith('NON-LIFE'));
  assert.equal(motorInfo.kpis.length, 4);
  assert.equal(motorInfo.flowSteps.length, 3);
  assert.equal(motorInfo.kpis[2].value, 'รถเรา + บุคคลภายนอก');
});

test('getPlanInfographic merges Admin-saved infographicJson from DB cleanly over defaults', () => {
  const overridden = getPlanInfographic({
    slug: 'aia-annuity-sure',
    category: 'RETIREMENT',
    name: 'AIA Annuity Sure',
    infographicJson: {
      planBadge: 'AIA ANNUITY SURE • อัปเดตจากแอดมิน',
      keyMechanism: 'รับบำนาญ 15% ต่อปี ตั้งแต่อายุ 60–90 ปี',
      kpis: [
        { label: 'บำนาญต่อปี', value: '15% ของทุน', hint: 'อัปเดตโดยแอดมิน' },
        { label: 'ระยะรับเงิน', value: 'อายุ 60–90 ปี', hint: 'รวม 31 งวด' },
      ],
      flowSteps: [
        { step: '01', title: 'ชำระเบี้ยตามแผน', desc: 'เลือก 9 ปี หรือถึงอายุ 60 ปี' },
      ],
    },
  });

  assert.equal(overridden.planBadge, 'AIA ANNUITY SURE • อัปเดตจากแอดมิน');
  assert.equal(overridden.keyMechanism, 'รับบำนาญ 15% ต่อปี ตั้งแต่อายุ 60–90 ปี');
  assert.equal(overridden.kpis.length, 2);
  assert.equal(overridden.kpis[0].value, '15% ของทุน');
  assert.equal(overridden.flowSteps.length, 1);
  // Untouched default fields remain intact
  assert.equal(overridden.entryAge, '20 – 55 ปี (9 ปี: 20–50 ปี)');
  assert.equal(overridden.scores.wealthTaxReturn, 100);
});
