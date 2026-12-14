export const BLOG_PILLARS = [
  { id: 'LIFE', label: '1. สมดุลชีวิต', adminLabel: '1. สมดุลชีวิต (Life)' },
  { id: 'WEALTH', label: '2. การเงินและภาษี', adminLabel: '2. การเงินและภาษี (Wealth)' },
  { id: 'WELLBEING', label: '3. สุขภาพและอายุวัฒนะ', adminLabel: '3. สุขภาพและอายุวัฒนะ (Wellbeing)' },
  { id: 'EARTH_ENERGY', label: '4. แร่ธาตุธรรมชาติ', adminLabel: '4. แร่ธาตุธรรมชาติ (Earth & Energy)' },
  { id: 'ABOUT', label: '5. แนวคิดและปรัชญา', adminLabel: '5. แนวคิดและปรัชญา (Philosophy)' },
];

export const BLOG_MOOD_TYPES = [
  {
    id: 'ARTICLE',
    label: 'สาระ & คู่มือลงมือทำ',
    desc: 'ความรู้เชิงลึก วางแผนการเงิน ภาษี สุขภาพ ใช้ได้จริง',
  },
  {
    id: 'TOPS_NOTES',
    label: 'ชวนคิด & ตกผลึกมุมมอง',
    desc: 'อ่านสบาย เปิดมุมมองชีวิตและการเงิน ปลุกไอเดียใหม่ๆ',
  },
  {
    id: 'JOURNEY',
    label: 'เรื่องเล่า & แรงบันดาลใจ',
    desc: 'ประสบการณ์จริง เคสตัวอย่าง เรื่องราวผู้คนและการเดินทาง',
  },
  {
    id: 'EXPLORING',
    label: 'ฮีลใจ & พักผ่อนสมอง',
    desc: 'เนื้อหาผ่อนคลาย ดูแลใจ พลังงานธรรมชาติ อ่านแล้วสบายใจ',
  },
];

const MOOD_LABEL_MAP = Object.fromEntries(BLOG_MOOD_TYPES.map((m) => [m.id, m.label]));
const VALID_PILLAR_IDS = new Set(BLOG_PILLARS.map((p) => p.id));

export function getPostTypeLabel(postType) {
  return MOOD_LABEL_MAP[postType] || MOOD_LABEL_MAP.ARTICLE;
}

export function normalizeBlogPillar(pillar) {
  return VALID_PILLAR_IDS.has(pillar) ? pillar : 'WEALTH';
}
