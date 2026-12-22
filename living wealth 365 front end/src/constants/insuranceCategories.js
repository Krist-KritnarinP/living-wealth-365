// Shared category definitions for Life (AIA) and Non-Life insurance plans.
// Used by WealthPage, NonLifeInsurancePage, AdminInsurancePage, and infographic builders.

export const LIFE_CATEGORIES = [
  {
    id: 'HEALTH',
    label: 'HEALTH — ประกันสุขภาพ',
    shortLabel: 'ประกันสุขภาพ',
    categoryName: 'ประกันสุขภาพ',
  },
  {
    id: 'CRITICAL_ILLNESS',
    label: 'CRITICAL_ILLNESS — โรคร้ายแรง',
    shortLabel: 'โรคร้ายแรง',
    categoryName: 'ประกันโรคร้ายแรง',
  },
  {
    id: 'ACCIDENT',
    label: 'ACCIDENT — อุบัติเหตุส่วนบุคคล (AIA PA)',
    shortLabel: 'อุบัติเหตุ (PA)',
    categoryName: 'ประกันอุบัติเหตุส่วนบุคคล (AIA PA)',
  },
  {
    id: 'WHOLE_LIFE',
    label: 'WHOLE_LIFE — ตลอดชีพ & มรดก',
    shortLabel: 'ตลอดชีพ & มรดก',
    categoryName: 'ประกันชีวิตตลอดชีพ & ส่งต่อมรดก',
  },
  {
    id: 'ENDOWMENT',
    label: 'ENDOWMENT — สะสมทรัพย์ & วางแผนการออม',
    shortLabel: 'สะสมทรัพย์',
    categoryName: 'ประกันสะสมทรัพย์และวางแผนการออม',
  },
  {
    id: 'RETIREMENT',
    label: 'RETIREMENT — เกษียณ & บำนาญ',
    shortLabel: 'เกษียณ & บำนาญ',
    categoryName: 'วางแผนเกษียณ & บำนาญ',
  },
  {
    id: 'INVESTMENT_LINKED',
    label: 'INVESTMENT_LINKED — ประกันควบการลงทุน (Unit Linked)',
    shortLabel: 'ประกันควบการลงทุน',
    categoryName: 'ประกันควบการลงทุน (Unit Linked)',
  },
];

export const NON_LIFE_CATEGORIES = [
  {
    id: 'MOTOR',
    label: 'MOTOR — ประกันภัยรถยนต์ (ชั้น 1 / 2+ / 3+ / พ.ร.บ.)',
    shortLabel: 'ประกันรถยนต์',
    categoryName: 'ประกันภัยรถยนต์',
  },
  {
    id: 'PROPERTY',
    label: 'PROPERTY — ประกันอัคคีภัย บ้าน & คอนโด',
    shortLabel: 'บ้าน & อัคคีภัย',
    categoryName: 'ประกันอัคคีภัย & ทรัพย์สิน',
  },
  {
    id: 'TRAVEL',
    label: 'TRAVEL — ประกันการเดินทางใน/ต่างประเทศ',
    shortLabel: 'ประกันเดินทาง',
    categoryName: 'ประกันภัยการเดินทาง',
  },
  {
    id: 'PA',
    label: 'PA — ประกันอุบัติเหตุส่วนบุคคล & ครอบครัว',
    shortLabel: 'อุบัติเหตุ (PA)',
    categoryName: 'ประกันอุบัติเหตุส่วนบุคคล (PA)',
  },
  {
    id: 'HEALTH_NON_LIFE',
    label: 'HEALTH_NON_LIFE — ประกันสุขภาพ & ออฟฟิศซินโดรม',
    shortLabel: 'สุขภาพวินาศภัย',
    categoryName: 'ประกันสุขภาพ (วินาศภัย)',
  },
  {
    id: 'BUSINESS',
    label: 'BUSINESS — ประกันธุรกิจ ร้านค้า & ความรับผิด',
    shortLabel: 'ธุรกิจ & ทรัพย์สินองค์กร',
    categoryName: 'ประกันภัยธุรกิจ & ความรับผิด',
  },
];

export function getCategoriesForType(type) {
  return type === 'NON_LIFE' ? NON_LIFE_CATEGORIES : LIFE_CATEGORIES;
}

export function getDefaultCategoryForType(type) {
  const list = getCategoriesForType(type);
  return list[0];
}
