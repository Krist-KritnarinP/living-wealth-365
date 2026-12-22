// ==========================================
// 📊 Living Wealth 365 - Insurance Plan Infographic Builder
// Maps AIA Thailand plans (and dynamic Admin plans) into structured infographic visuals.
// ==========================================

export const CATEGORY_GROUPS = [
  {
    id: 'HEALTH',
    title: 'ประกันสุขภาพ (Health Insurance)',
    subtitle: 'โอนย้ายค่ารักษาพยาบาลโรงพยาบาลเอกชน รองรับทั้งเหตุฉุกเฉิน การรักษาต่อเนื่อง และชดเชยรายได้',
    badge: 'HEALTH',
  },
  {
    id: 'CRITICAL_ILLNESS',
    title: 'ประกันโรคร้ายแรง (Critical Illness)',
    subtitle: 'เงินก้อนพร้อมใช้และดูแลต่อเนื่องเมื่อตรวจพบโรคร้ายแรง ไม่ต้องขายสินทรัพย์เพื่อรักษาตัว',
    badge: 'CRITICAL ILLNESS',
  },
  {
    id: 'ACCIDENT',
    title: 'ประกันอุบัติเหตุส่วนบุคคล (AIA PA & Accident Protection)',
    subtitle: 'คุ้มครองอุบัติเหตุ 24 ชม. ทั่วโลก ค่ารักษาไม่ต้องสำรองจ่าย พร้อมชดเชยรายได้เมื่อบาดเจ็บ',
    badge: 'ACCIDENT & PA',
  },
  {
    id: 'WHOLE_LIFE',
    title: 'ประกันชีวิตตลอดชีพ & ส่งต่อมรดก (Whole Life & Legacy)',
    subtitle: 'สร้างหลักประกันความมั่นคงให้ครอบครัวและส่งมอบความมั่งคั่งสู่ทายาทอย่างชัดเจน',
    badge: 'WHOLE LIFE & LEGACY',
  },
  {
    id: 'ENDOWMENT',
    title: 'ประกันสะสมทรัพย์และวางแผนการออม (Endowment & Savings)',
    subtitle: 'สร้างวินัยการออมระยะยาวพร้อมความคุ้มครองชีวิต รับเงินคืนตามเงื่อนไขกรมธรรม์และเตรียมเงินก้อนเพื่อเป้าหมายในอนาคต',
    badge: 'ENDOWMENT & SAVINGS',
  },
  {
    id: 'RETIREMENT',
    title: 'วางแผนเกษียณ & บำนาญ (Retirement & Annuity)',
    subtitle: 'สร้างกระแสเงินสดประจำทุกปีหลังเกษียณ ต่อเนื่องตั้งแต่อายุ 60 ถึง 90 ปี',
    badge: 'RETIREMENT & ANNUITY',
  },
  {
    id: 'INVESTMENT_LINKED',
    title: 'ประกันควบการลงทุน (Unit Linked)',
    subtitle: 'ผสานความคุ้มครองชีวิตเข้ากับโอกาสสร้างผลตอบแทนในพอร์ตกองทุนที่ปรับได้ตามช่วงชีวิต',
    badge: 'UNIT LINKED',
  },
];

const PLAN_INFOGRAPHICS = {
  'aia-health-happy': {
    planBadge: 'AIA HEALTH • เหมาเบิ้ลคุ้ม',
    taxDeductionMax: '25,000 บ./ปี',
    entryAge: '15 วัน – 75 ปี',
    coverageDuration: 'คุ้มครองถึงอายุ 99 ปี',
    keyMechanism: 'เบิ้ลวงเงิน 2 เท่า นาน 4 ปี เมื่อพบ 6 โรคร้ายแรง',
    kpis: [
      { label: 'เหมาจ่ายต่อรอบปี', value: '1 – 25 ล้านบาท', hint: 'เลือกได้ตามไลฟ์สไตล์ รพ.' },
      { label: 'เบิ้ลความคุ้มครอง', value: 'x2 เท่า (4 ปี)', hint: 'เมื่อพบ 6 โรคร้ายแรงครั้งแรก' },
      { label: 'ค่าห้องผู้ป่วยใน', value: 'สูงสุด 365 วัน', hint: 'รวมค่าอาหารและค่าพยาบาล' },
      { label: 'ลดหย่อนภาษีสุขภาพ', value: 'สูงสุด 25,000 บ.', hint: 'รวมเบี้ยชีวิตไม่เกิน 100,000 บ.' },
    ],
    flowSteps: [
      { step: '01', title: 'เข้ารักษา รพ. เอกชน', desc: 'ใช้บัตร Care Card / เคลมสะดวกในเครือ รพ. ชั้นนำทั่วไทย' },
      { step: '02', title: 'เหมาจ่าย IPD ตามจริง', desc: 'คุ้มครองค่าผ่าตัด ค่ายา ค่าหมอ และล้างไตภายในวงเงินรายปี' },
      { step: '03', title: 'พบ 6 โรคร้ายแรงครั้งแรก', desc: 'ปลดล็อกสิทธิ์เพิ่มวงเงินความคุ้มครองเป็น 2 เท่าทันที' },
      { step: '04', title: 'ดูแลต่อเนื่อง 4 ปีรวด', desc: 'รับวงเงิน x2 ต่อเนื่อง 4 ปีกรมธรรม์ ลดภาระค่ารักษาระยะยาว' },
    ],
    scores: { medicalShield: 95, criticalIllness: 80, legacyProtection: 45, wealthTaxReturn: 60 },
    personaTags: ['คนวัยทำงาน', 'เสาหลักครอบครัว', 'ผู้ที่ต้องการ รพ. เอกชนชั้นนำ', 'วางแผนภาษีประจำปี'],
  },
  'aia-infinite-care': {
    planBadge: 'AIA ULTRA HEALTH • คุ้มครองทั่วโลก',
    taxDeductionMax: '25,000 บ./ปี',
    entryAge: '15 วัน – 75 ปี',
    coverageDuration: 'คุ้มครองถึงอายุ 85 ปี',
    keyMechanism: 'คุ้มครอง 60–120 ล้านบาท ทั่วโลก พร้อม OPD และ PMCM',
    kpis: [
      { label: 'วงเงินเหมาจ่ายสูงสุด', value: '60 / 120 ล้านบาท', hint: 'ต่อรอบปีกรมธรรม์' },
      { label: 'อาณาเขตความคุ้มครอง', value: 'ทั่วโลก (Global)', hint: 'เลือกได้รวม/ยกเว้นสหรัฐฯ' },
      { label: 'ครอบคลุม OPD & มะเร็ง', value: 'Targeted Therapy', hint: 'รวมตรวจเช็ค ป้องกัน และฟื้นฟู' },
      { label: 'บริการพิเศษระดับโลก', value: 'PMCM & Passport', hint: 'แพทย์ผู้เชี่ยวชาญให้ความเห็นที่ 2' },
    ],
    flowSteps: [
      { step: '01', title: 'ป้องกัน & ตรวจสุขภาพ', desc: 'ดูแลตั้งแต่ตรวจเช็คสุขภาพ ฉีดวัคซีน และทันตกรรมตามแผน' },
      { step: '02', title: 'PMCM ประสานแพทย์โลก', desc: 'รับความเห็นที่ 2 จากผู้เชี่ยวชาญระดับสากลเมื่อวินิจฉัยโรคซับซ้อน' },
      { step: '03', title: 'รักษาไร้พรมแดน', desc: 'รักษาได้ทั้งในไทยและต่างประเทศ ครอบคลุมยารักษามะเร็งมุ่งเป้า' },
      { step: '04', title: 'ฟื้นฟูครบวงจร', desc: 'ครอบคลุมค่าล้างไต เวชศาสตร์ฟื้นฟู และผู้ป่วยนอก (OPD) ตามจริง' },
    ],
    scores: { medicalShield: 100, criticalIllness: 92, legacyProtection: 50, wealthTaxReturn: 55 },
    personaTags: ['ผู้บริหาร & เจ้าของธุรกิจ', 'ผู้เดินทางต่างประเทศบ่อย', 'ครอบครัวมั่งคั่ง', 'ต้องการมาตรฐานแพทย์ระดับโลก'],
  },
  'aia-health-saver': {
    planBadge: 'AIA SMART HEALTH • เข้าถึงง่าย',
    taxDeductionMax: '25,000 บ./ปี',
    entryAge: '15 วัน – 75 ปี',
    coverageDuration: 'คุ้มครองถึงอายุ 99 ปี',
    keyMechanism: 'เหมาจ่ายต่อครั้งในเบี้ยประหยัด พร้อมเพิ่มวงเงิน x2 สำหรับ 6 โรคร้าย',
    kpis: [
      { label: 'เหมาจ่ายต่อการเข้าพัก', value: '200K – 500K บ.', hint: 'คุ้มครองค่ารักษา IPD/ครั้ง' },
      { label: 'เบิ้ล 2 เท่าโรคร้าย', value: 'สูงสุด 1 ล้านบาท', hint: 'เมื่อพบ 6 โรคร้ายแรงต่อเนื่อง 4 ปี' },
      { label: 'ค่าห้องพักเริ่มต้น', value: '1,500 – 3,000 บ.', hint: 'เลือกปรับให้เหมาะกับ รพ. ประจำ' },
      { label: 'ความคุ้มค่าของเบี้ย', value: 'เบี้ยเริ่มต้นเบาที่สุด', hint: 'เหมาะเสริมสวัสดิการบริษัท' },
    ],
    flowSteps: [
      { step: '01', title: 'เสริมสวัสดิการที่มีอยู่', desc: 'อุดช่องว่างประกันกลุ่มบริษัทหรือสิทธิ์ประกันสังคม' },
      { step: '02', title: 'เบิกจ่ายตามจริง IPD', desc: 'ค่ายา ค่าผ่าตัด และค่าแพทย์เหมาจ่ายภายในวงเงินต่อครั้ง' },
      { step: '03', title: 'เพิ่มวงเงิน 2 เท่าอัตโนมัติ', desc: 'หากตรวจพบ 6 โรคร้ายแรง วงเงินขยาย x2 ทันทีนาน 4 ปี' },
      { step: '04', title: 'ลดหย่อนภาษีสุขภาพ', desc: 'นำเบี้ยสุขภาพไปลดหย่อนภาษีเงินได้บุคคลธรรมดาได้เต็มสิทธิ์' },
    ],
    scores: { medicalShield: 78, criticalIllness: 68, legacyProtection: 40, wealthTaxReturn: 65 },
    personaTags: ['คนเริ่มทำงาน (First Jobber)', 'เสริมประกันกลุ่มบริษัท', 'ผู้มองหาเบี้ยคุ้มค่า', 'วัยสร้างเนื้อสร้างตัว'],
  },
  'aia-multi-pay-ci-plus': {
    planBadge: 'AIA MULTI-PAY CI • เคลมซ้ำได้',
    taxDeductionMax: '25,000 บ./ปี',
    entryAge: '1 เดือน – 65 ปี',
    coverageDuration: 'คุ้มครองถึงอายุ 80 ปี',
    keyMechanism: 'เจอ จ่าย หลายจบ ครบถึงการดูแล รับผลประโยชน์รวมสูงสุด 1,000%',
    kpis: [
      { label: 'ผลประโยชน์รวมสูงสุด', value: '1,000% ทุนประกัน', hint: 'Multi-Pay CI + Total Care' },
      { label: 'เคลมโรคร้ายได้หลายครั้ง', value: 'ทุกระยะ & เกิดซ้ำ', hint: 'ระดับต้น ปานกลาง รุนแรง และเป็นซ้ำ' },
      { label: 'คุ้มครองภาวะวิกฤต', value: 'รวม MIB & CCB', hint: 'ดูแลต่อเนื่องหลังรักษาตัวใน ICU' },
      { label: 'หยุดชำระเบี้ยเมื่อพบโรค', value: 'Waiver Benefit', hint: 'คุ้มครองต่อเนื่องไม่ต้องส่งเบี้ยเพิ่ม' },
    ],
    flowSteps: [
      { step: '01', title: 'พบระยะเริ่มต้น / ปานกลาง', desc: 'รับเงินก้อนตั้งแต่ระยะต้น เพื่อรีบรักษาและหยุดโรคได้ทันท่วงที' },
      { step: '02', title: 'พบโรคร้ายระดับรุนแรง', desc: 'รับเงินก้อน 100% ของทุนประกันเพื่อปกป้องรายได้ครอบครัว' },
      { step: '03', title: 'กลับมาเป็นซ้ำ / อวัยวะใหม่', desc: 'ยังเบิกเคลมซ้ำได้อีกในกลุ่มโรคร้ายแรงและการกลับมาเป็นซ้ำ' },
      { step: '04', title: 'ดูแลต่อเนื่องระยะยาว', desc: 'AIA Total Care ดูแลภาวะวิกฤตที่กระทบการใช้ชีวิตประจำวัน' },
    ],
    scores: { medicalShield: 65, criticalIllness: 100, legacyProtection: 55, wealthTaxReturn: 60 },
    personaTags: ['ผู้กังวลโรคร้ายเกิดซ้ำ', 'หัวหน้าครอบครัว', 'ผู้มีประวัติครอบครัวเป็นมะเร็ง/หัวใจ', 'เสริมแผนสุขภาพเหมาจ่าย'],
  },
  'aia-ci-supercare': {
    planBadge: 'AIA CI SUPERCARE • ตลอดชีพเบี้ยคงที่',
    taxDeductionMax: '100,000 บ./ปี',
    entryAge: '1 เดือน – 65 ปี',
    coverageDuration: 'คุ้มครองชีวิต & CI ถึง 99 ปี',
    keyMechanism: 'สัญญาหลักคุ้มครองชีวิตและโรคร้ายแรง เบี้ยคงที่ ไม่ปรับขึ้นตามอายุ',
    kpis: [
      { label: 'เบี้ยประกันภัย', value: 'คงที่ตลอดสัญญา', hint: 'เลือกชำระสั้น 10 ปี หรือ 20 ปี' },
      { label: 'คุ้มครองโรคร้ายทุกระยะ', value: 'ถึงอายุ 99 ปี', hint: 'ทั้งระยะเริ่มต้นและระยะรุนแรง' },
      { label: 'ไม่มีการจ่ายทิ้ง', value: 'มรดก / เงินครบกำหนด', hint: 'หากไม่เคลมครบรับ 100% ที่อายุ 99' },
      { label: 'สิทธิ์ลดหย่อนภาษี', value: 'สูงสุด 100,000 บ.', hint: 'ใช้สิทธิ์ประกันชีวิตหมวดหลักได้เต็ม' },
    ],
    flowSteps: [
      { step: '01', title: 'ล็อกอัตราเบี้ยตั้งแต่วันนี้', desc: 'เลือกส่งเบี้ยสั้น 10 ปี หรือ 20 ปี โดยค่าเบี้ยไม่ขึ้นตามวัยที่สูงขึ้น' },
      { step: '02', title: 'คุ้มครองคู่ชีวิต & โรคร้าย', desc: 'หากตรวจพบโรคร้ายระยะต้นรับ 40% หรือระยะรุนแรงรับ 100%' },
      { step: '03', title: 'ปกป้องทุนประกันชีวิต', desc: 'ความคุ้มครองชีวิตเดินต่อควบคู่ไปจนถึงอายุ 99 ปีอย่างมั่นคง' },
      { step: '04', title: 'เงินก้อนหรือส่งต่อมรดก', desc: 'สร้างกองทุนสำรองระยะยาวที่ใช้ลดหย่อนภาษีได้ทุกปีที่ส่งเบี้ย' },
    ],
    scores: { medicalShield: 55, criticalIllness: 95, legacyProtection: 88, wealthTaxReturn: 78 },
    personaTags: ['ผู้ไม่ชอบเบี้ยปรับขึ้นตามอายุ', 'วางแผนภาษี 100,000 แรก', 'เตรียมกองทุนสุขภาพวัยเกษียณ', 'ผู้วางรากฐานชีวิตระยะยาว'],
  },
  'aia-20-pay-life': {
    planBadge: 'AIA WHOLE LIFE • ตลอดชีพ 20 ปี',
    taxDeductionMax: '100,000 บ./ปี',
    entryAge: '1 เดือน – 70 ปี',
    coverageDuration: 'คุ้มครองตลอดชีพถึง 99 ปี',
    keyMechanism: 'ชำระเบี้ยเพียง 20 ปี การันตีคุ้มครองชีวิตสูงถึงอายุ 99 ปี พร้อมเป็นฐานแนบสุขภาพ',
    kpis: [
      { label: 'ระยะเวลาชำระเบี้ย', value: 'คงที่ 20 ปี', hint: 'จบภาระเบี้ยไวในวัยทำงาน' },
      { label: 'ระยะเวลาคุ้มครอง', value: 'ถึงอายุ 99 ปี', hint: 'การันตีมูลค่าเงินสดแน่นอน' },
      { label: 'เหมาะเป็นเล่มหลัก', value: 'แนบประกันสุขภาพได้', hint: 'รองรับ AIA Health Happy / Infinite' },
      { label: 'ลดหย่อนภาษีชีวิต', value: 'สูงสุด 100,000 บ.', hint: 'เข้าเกณฑ์ 10 ปีขึ้นไปเต็มสิทธิ์' },
    ],
    flowSteps: [
      { step: '01', title: 'วางฐานสัญญาหลักมั่นคง', desc: 'ใช้เป็นกรมธรรม์หลักที่มั่นคงสำหรับแนบสัญญาเพิ่มเติมสุขภาพระยะยาว' },
      { step: '02', title: 'ส่งเบี้ยคงที่ครบ 20 ปี', desc: 'สามารถนำเบี้ยประกันชีวิตไปลดหย่อนภาษีได้ทุกปีตลอดระยะเวลาชำระ' },
      { step: '03', title: 'หยุดส่งเบี้ยแต่ยังคุ้มครอง', desc: 'หลังปีที่ 20 ไม่ต้องจ่ายเบี้ยหลักอีก แต่ทุนประกันชีวิตคุ้มครองถึง 99 ปี' },
      { step: '04', title: 'ส่งต่อเงินสดให้ครอบครัว', desc: 'เป็นหลักประกันมูลค่าเงินสดปลอดภาษีสำหรับทายาทที่ระบุชื่อไว้' },
    ],
    scores: { medicalShield: 35, criticalIllness: 30, legacyProtection: 95, wealthTaxReturn: 82 },
    personaTags: ['เสาหลักครอบครัวที่มีบุตร', 'ผู้เริ่มทำสัญญาหลักเพื่อแนบสุขภาพ', 'ผู้ต้องการประกันคุ้มครองสูง', 'วางแผนภาษี 100,000 แรก'],
  },
  'aia-legacy-prestige': {
    planBadge: 'AIA PRESTIGE • มรดกเศรษฐี',
    taxDeductionMax: '100,000 บ./ปี',
    entryAge: '15 วัน – 70 ปี',
    coverageDuration: 'คุ้มครองถึงอายุ 99 ปี',
    keyMechanism: 'แปลงเงินก้อนเล็กเป็นทุนมรดกหลัก 10–100+ ล้านบาท ส่งมอบตรงสู่ทายาท',
    kpis: [
      { label: 'ทุนประกันเริ่มต้น', value: '10 ล้านบาทขึ้นไป', hint: 'รองรับการวางแผนมรดกระดับสูง' },
      { label: 'ระยะเวลาส่งเบี้ย', value: '10 / 15 / 20 ปี', hint: 'ยืดหยุ่นตามกระแสเงินสดธุรกิจ' },
      { label: 'สภาพคล่องส่งต่อ', value: 'เงินสด 100% ทันที', hint: 'ช่วยลดภาระภาษีมรดกและพินัยกรรม' },
      { label: 'เอกสิทธิ์ AIA Prestige', value: 'สิทธิประโยชน์เฉพาะบุคคล', hint: 'บริการตรวจสุขภาพและผู้ช่วยส่วนตัว' },
    ],
    flowSteps: [
      { step: '01', title: 'กำหนดมูลค่ามรดกเป้าหมาย', desc: 'คำนวณสัดส่วนสินทรัพย์และทุนประกันที่ต้องการแบ่งปันให้ทายาทแต่ละคน' },
      { step: '02', title: 'เลือกระยะชำระเบี้ยสั้น', desc: 'เลือกส่ง 10, 15 หรือ 20 ปี โดยทุนคุ้มครองทำงานเต็ม 100% ตั้งแต่วันแรก' },
      { step: '03', title: 'ปกป้องทรัพย์สินธุรกิจ', desc: 'ผลประโยชน์ตามกรมธรรม์ไม่ต้องผ่านขั้นตอนชำระหนี้หรือแบ่งทรัพย์ยุ่งยาก' },
      { step: '04', title: 'ส่งต่อมรดกอย่างเป็นธรรม', desc: 'เปลี่ยนสินทรัพย์สภาพคล่องต่ำให้กลายเป็นเงินสดส่งต่อได้ทันที' },
    ],
    scores: { medicalShield: 30, criticalIllness: 30, legacyProtection: 100, wealthTaxReturn: 85 },
    personaTags: ['เจ้าของกิจการ & ผู้ถือหุ้น', 'การบริหารภาษีมรดก', 'ครอบครัวที่มีทายาทหลายคน', 'ผู้บริหารระดับสูง (Prestige)'],
  },
  'aia-annuity-sure': {
    planBadge: 'AIA ANNUITY SURE • บำนาญ ได้ชัวร์',
    taxDeductionMax: 'สูงสุด 200,000 บ./ปี',
    entryAge: '20 – 55 ปี (9 ปี: 20–50 ปี)',
    coverageDuration: 'รับบำนาญตั้งแต่อายุ 60 – 90 ปี',
    keyMechanism: 'รับเงินบำนาญปีละ 15% ของทุนประกัน ต่อเนื่องสูงสุด 31 งวด (465%) พร้อมการันตี 15 งวด',
    kpis: [
      { label: 'เงินบำนาญรายปี', value: '15% ของทุนประกัน', hint: 'ตั้งแต่อายุ 60 ถึง 90 ปี (สูงสุด 31 งวด)' },
      { label: 'ระยะเวลาชำระเบี้ย', value: '9 ปี หรือ ถึงอายุ 60 ปี', hint: 'เลือกได้ตามช่วงอายุและกระแสเงินสด' },
      { label: 'การันตีรับบำนาญขั้นต่ำ', value: '15 ปี (15 งวด)', hint: 'หากเสียชีวิตก่อนครบ จ่ายส่วนที่เหลือให้ทายาท' },
      { label: 'คุ้มครองก่อนรับบำนาญ', value: '110% ของเบี้ยหลัก', hint: 'หรือมูลค่าเวนคืน แล้วแต่จำนวนใดสูงกว่า' },
    ],
    flowSteps: [
      { step: '01', title: 'เลือกระยะชำระเบี้ยที่เหมาะกับแผน', desc: 'ส่งสั้น 9 ปี (อายุ 20–50 ปี) หรือทยอยส่งถึงอายุ 60 ปี (อายุ 20–55 ปี)' },
      { step: '02', title: 'คุ้มครองชีวิตระหว่างสะสม', desc: 'ก่อนอายุ 60 ปี รับความคุ้มครอง 110% ของเบี้ยหลักที่ชำระแล้ว หรือมูลค่าเวนคืน' },
      { step: '03', title: 'รับบำนาญปีละ 15% ตั้งแต่อายุ 60–90 ปี', desc: 'รับเงินบำนาญแน่นอนทุกปี รวมสูงสุด 31 งวด คิดเป็น 465% ของจำนวนเงินเอาประกันภัย' },
      { step: '04', title: 'การันตีจ่ายขั้นต่ำ 15 งวด', desc: 'หากเสียชีวิตระหว่างรับบำนาญก่อนครบ 15 ปี ผู้รับผลประโยชน์ได้รับมูลค่าปัจจุบันของงวดที่เหลือ' },
    ],
    scores: { medicalShield: 20, criticalIllness: 20, legacyProtection: 75, wealthTaxReturn: 100 },
    personaTags: ['วางแผนรายได้ประจำหลังเกษียณ', 'ผู้ที่ต้องการความแน่นอนอายุ 60–90 ปี', 'เจ้าของธุรกิจและมนุษย์เงินเดือน', 'เสริมกระแสเงินสดคู่กองทุนเกษียณ'],
  },
  'aia-annuity-fix': {
    planBadge: 'AIA ANNUITY • บำนาญลดหย่อนภาษี',
    taxDeductionMax: 'สูงสุด 200,000 บ./ปี',
    entryAge: '20 – 55 ปี',
    coverageDuration: 'รับบำนาญถึงอายุ 85/90 ปี',
    keyMechanism: 'การันตีรับเงินบำนาญทุกปีหลังเกษียณ ลดหย่อนภาษีหมวดบำนาญสูงสุด 200,000 บ.',
    kpis: [
      { label: 'ลดหย่อนภาษีหมวดบำนาญ', value: 'สูงสุด 200,000 บ.', hint: '15% ของเงินได้ (รวม RMF ไม่เกิน 5 แสน)' },
      { label: 'การันตีจำนวนงวดรับเงิน', value: 'ไม่น้อยกว่า 26 งวด', hint: 'รับเงินคืนสม่ำเสมอเป็นประจำทุกปี' },
      { label: 'อายุเริ่มรับเงินบำนาญ', value: 'เลือกได้ 55 – 60 ปี', hint: 'ตามแผนเวลาเกษียณของคุณ' },
      { label: 'ความเสี่ยงเงินต้น', value: 'การันตีผลประโยชน์ 100%', hint: 'ไม่ผันผวนตามภาวะตลาดหุ้น' },
    ],
    flowSteps: [
      { step: '01', title: 'สะสมเงินและลดหย่อนภาษี', desc: 'ส่งเบี้ยช่วงทำงานพร้อมรับเงินภาษีคืนทันทีตามฐานภาษี (5% – 35%)' },
      { step: '02', title: 'เข้าสู่วัยเกษียณ (55–60 ปี)', desc: 'เริ่มเปลี่ยนเงินออมเป็นรายได้ประจำรายปีแบบไร้ความเสี่ยงตลาด' },
      { step: '03', title: 'รับเงินบำนาญการันตีทุกปี', desc: 'รับเงินโอนตรงเข้าบัญชีสม่ำเสมอ การันตีไม่น้อยกว่า 26 งวด' },
      { step: '04', title: 'ปกป้องคนข้างหลัง', desc: 'กรณีจากไปก่อนครบงวดการันตี ทายาทยังได้รับส่วนต่างที่เหลือทั้งหมด' },
    ],
    scores: { medicalShield: 20, criticalIllness: 20, legacyProtection: 75, wealthTaxReturn: 100 },
    personaTags: ['ผู้มีฐานภาษี 15% – 35%', 'เตรียมรายได้คงที่หลังเกษียณ', 'ผู้ไม่ชอบความเสี่ยงตลาดหุ้น', 'เจ้าของธุรกิจวางแผนเงินบำนาญ'],
  },
  'aia-issara-plus': {
    planBadge: 'AIA UNIT LINKED • อิสระพลัส',
    taxDeductionMax: 'ลดหย่อนส่วนประกันชีวิต/สุขภาพ',
    entryAge: '1 เดือน – 70 ปี',
    coverageDuration: 'คุ้มครองสูงสุดถึงอายุ 99 ปี',
    keyMechanism: 'ปรับเพิ่ม/ลดทุนประกัน ปรับเบี้ย และลงทุนกองทุนรวมคุณภาพได้ในกรมธรรม์เดียว',
    kpis: [
      { label: 'ความยืดหยุ่นกรมธรรม์', value: 'ปรับได้ทุกช่วงชีวิต', hint: 'เพิ่ม/ลดความคุ้มครอง & พักชำระเบี้ย' },
      { label: 'โอกาสรับผลตอบแทน', value: 'กองทุนรวมคัดสรร', hint: 'สับเปลี่ยนกองทุนฟรีไม่มีค่าธรรมเนียม' },
      { label: 'แนบสัญญาสุขภาพ UDR', value: 'คงที่ต้นทุนสุขภาพ', hint: 'ใช้มูลค่าการลงทุนจ่ายค่าการประกันภัย' },
      { label: 'โบนัส AIA Vitality', value: 'เงินคืนค่า COI สูงสุด 15%', hint: 'ดูแลสุขภาพยิ่งดี ยิ่งได้ส่วนลดค่าประกัน' },
    ],
    flowSteps: [
      { step: '01', title: 'ออกแบบสัดส่วนคุ้มครอง & ลงทุน', desc: 'กำหนดทุนประกันชีวิตและเลือกพอร์ตกองทุนตามระดับความเสี่ยงที่รับได้' },
      { step: '02', title: 'ลงทุนผ่านพอร์ตอัตโนมัติ', desc: 'ทีมผู้เชี่ยวชาญช่วยบริหารสมดุลพอร์ตพร้อมสิทธิ์สับเปลี่ยนกองทุนฟรี' },
      { step: '03', title: 'รับสิทธิ์ AIA Vitality', desc: 'ออกกำลังกายและตรวจสุขภาพเพื่อรับเงินคืนค่าการประกันภัยทุกปี' },
      { step: '04', title: 'ปรับเปลี่ยนได้ตามเป้าหมาย', desc: 'ถอนเงินลงทุนบางส่วนใช้ยามฉุกเฉิน หรือเปลี่ยนเป็นทุนเกษียณได้' },
    ],
    scores: { medicalShield: 75, criticalIllness: 65, legacyProtection: 85, wealthTaxReturn: 92 },
    personaTags: ['คนรุ่นใหม่เข้าใจการลงทุน', 'ผู้ต้องการเบี้ยยืดหยุ่น', 'วางแผนทุนการศึกษาบุตร', 'สมาชิก AIA Vitality รักสุขภาพ'],
  },
  'aia-infinite-wealth-prestige': {
    planBadge: 'AIA GLOBAL LINKED • บริหารความมั่งคั่งโลก',
    taxDeductionMax: 'ลดหย่อนส่วนการคุ้มครองตามสิทธิ์',
    entryAge: '1 เดือน – 70 ปี',
    coverageDuration: 'คุ้มครองถึงอายุ 99 ปี',
    keyMechanism: 'เข้าถึงพอร์ตระดับโลก AIA Global Allocation Funds พร้อมส่วนลด COI และโบนัสเกษียณ',
    kpis: [
      { label: 'พอร์ตลงทุนระดับสากล', value: 'Global Funds', hint: 'บริหารโดยสถาบันการเงินชั้นนำโลก' },
      { label: 'โบนัสพิเศษระยะยาว', value: 'COI Discount + Bonus', hint: 'ส่วนลดค่าประกันและโบนัสเงินลงทุน' },
      { label: 'ทุนประกันชีวิตระดับสูง', value: 'หลายสิบถึงร้อยล้าน', hint: 'บริหารมรดกพร้อมเติบโตสินทรัพย์' },
      { label: 'บริการ AIA Prestige', value: 'Global Wealth Advisory', hint: 'เอกสิทธิ์ดูแลสุขภาพและการลงทุนพิเศษ' },
    ],
    flowSteps: [
      { step: '01', title: 'จัดสรรพอร์ตระดับโลก', desc: 'กระจายการลงทุนในหุ้นและตราสารหนี้สากลผ่าน AIA Global Allocation' },
      { step: '02', title: 'ลดต้นทุนระยะยาวด้วยส่วนลด COI', desc: 'ได้รับอัตราค่าการประกันภัยพิเศษสำหรับวงเงินคุ้มครองขนาดใหญ่' },
      { step: '03', title: 'รับโบนัสส่งเสริมความมั่งคั่ง', desc: 'เพิ่มพลังทบต้นให้พอร์ตในระยะยาวเพื่อเป้าหมายวัยเกษียณระดับพรีเมียม' },
      { step: '04', title: 'ส่งต่อมูลค่าพอร์ต + ทุนชีวิต', desc: 'ส่งต่อความมั่งคั่งทั้งหมดให้ทายาทเมื่อครบสัญญาหรือเกิดเหตุไม่คาดคิด' },
    ],
    scores: { medicalShield: 65, criticalIllness: 60, legacyProtection: 95, wealthTaxReturn: 98 },
    personaTags: ['นักลงทุนสินทรัพย์สูง (HNW)', 'กระจายความเสี่ยงสกุลเงิน/ตลาดโลก', 'วางแผนส่งต่อธุรกิจ & มรดก', 'ต้องการเอกสิทธิ์ AIA Prestige'],
  },
  'aia-pa-personal-accident': {
    planBadge: 'AIA PA • อุบัติเหตุ 24 ชม. ทั่วโลก',
    taxDeductionMax: 'ตามเกณฑ์กรมสรรพากร (สัญญาเพิ่มเติม)',
    entryAge: '15 วัน – 70 ปี (ต่ออายุได้ถึง 75 ปี)',
    coverageDuration: 'คุ้มครองรายปี ต่ออายุได้ต่อเนื่อง',
    keyMechanism: 'คุ้มครองอุบัติเหตุ 24 ชม. ค่ารักษาสูงสุด 100,000 บ./ครั้ง ไม่ต้องสำรองจ่าย',
    kpis: [
      { label: 'ทุนประกันอุบัติเหตุ', value: '500K – 10 ล้านบาท', hint: 'เลือกแผน PA 2,500 ถึง VIP 32K' },
      { label: 'ค่ารักษาพยาบาล/ครั้ง', value: 'สูงสุด 100,000 บ.', hint: 'ไม่ต้องสำรองจ่ายด้วย AIA Care Card' },
      { label: 'ความคุ้มครองพิเศษ', value: 'วันหยุด 2x & มอเตอร์ไซค์', hint: 'พร้อมบริการฉุกเฉิน AIA MediVac' },
      { label: 'เงื่อนไขการสมัคร', value: 'ไม่ต้องตรวจสุขภาพ', hint: 'รองรับขั้นอาชีพ 1–2 สมัครง่าย' },
    ],
    flowSteps: [
      { step: '01', title: 'เลือกแผนตามไลฟ์สไตล์และงบ', desc: 'ตั้งแต่ PA 2,500 (พื้นฐาน), PA 4,600 (รักษาแสน), PA 7,900 (ทุน 2.2M) จนถึง VIP 32K' },
      { step: '02', title: 'รับความคุ้มครอง 24 ชม. ทั่วโลก', desc: 'ครอบคลุมทั้งอุบัติเหตุทั่วไป การเดินทาง และขับขี่/โดยสารรถจักรยานยนต์' },
      { step: '03', title: 'เข้ารักษาไม่ต้องสำรองจ่าย', desc: 'ยื่นบัตรประชาชนคู่กับสิทธิ์ AIA Privilege Care Card ที่ รพ.คู่สัญญาได้ทันที' },
      { step: '04', title: 'อุ่นใจด้วยบริการฉุกเฉิน', desc: 'มีบริการเคลื่อนย้ายผู้ป่วยฉุกเฉิน AIA MediVac และชดเชยรายวันตามเงื่อนไขแผน' },
    ],
    scores: { medicalShield: 86, criticalIllness: 30, legacyProtection: 72, wealthTaxReturn: 45 },
    personaTags: ['คนวัยทำงาน & เดินทางบ่อย', 'ผู้ขับขี่รถยนต์/รถจักรยานยนต์', 'เสริมค่ารักษา OPD อุบัติเหตุ', 'เริ่มต้นง่ายเบี้ยประหยัด'],
  },
  'aia-accident-rider-ai-rcc': {
    planBadge: 'AIA ACCIDENT RIDER • ชดเชยรายได้อุบัติเหตุ',
    taxDeductionMax: 'ลดหย่อนหมวดอุบัติเหตุตามสิทธิ์',
    entryAge: '1 เดือน – 65 ปี',
    coverageDuration: 'คุ้มครองยาวตามสัญญาหลัก (ถึง 70–80 ปี)',
    keyMechanism: 'แนบกรมธรรม์หลัก เสริมทุนอุบัติเหตุสูง + เงินชดเชยรายได้รายสัปดาห์',
    kpis: [
      { label: 'ทุนคุ้มครองอุบัติเหตุ', value: 'สูงสุด 10 ล้านบาท', hint: 'เสียชีวิต สูญเสียอวัยวะ ทุพพลภาพ' },
      { label: 'ชดเชยรายได้รายสัปดาห์', value: 'คุ้มครองขณะพักฟื้น', hint: 'เมื่อบาดเจ็บทำงานไม่ได้ชั่วคราว' },
      { label: 'ขยายความคุ้มครอง RCC', value: 'ฆาตกรรม & จลาจล', hint: 'รวมขับขี่/โดยสารรถจักรยานยนต์' },
      { label: 'สิทธิ์ลดหย่อนภาษี', value: 'หักลดหย่อนได้', hint: 'ตามหลักเกณฑ์กรมสรรพากร' },
    ],
    flowSteps: [
      { step: '01', title: 'แนบเสริมกับกรมธรรม์หลัก AIA', desc: 'เพิ่มความคุ้มครองอุบัติเหตุวงเงินสูงในอัตราเบี้ยที่คุ้มค่ากว่า' },
      { step: '02', title: 'คุ้มครองทุพพลภาพและกระดูกแตกหัก', desc: 'ช่วยรับมือเหตุไม่คาดฝันที่กระทบความสามารถในการหารายได้ระยะยาว' },
      { step: '03', title: 'รับเงินชดเชยรายได้ระหว่างพักฟื้น', desc: 'มีกระแสเงินสดรายสัปดาห์ช่วยพยุงค่าใช้จ่ายครอบครัวระหว่างหยุดงาน' },
      { step: '04', title: 'คุ้มครองต่อเนื่องระยะยาว', desc: 'ดูแลควบคู่ไปกับสัญญาหลักและสัญญาเพิ่มเติมสุขภาพในเล่มเดียว' },
    ],
    scores: { medicalShield: 75, criticalIllness: 35, legacyProtection: 82, wealthTaxReturn: 65 },
    personaTags: ['เสาหลักครอบครัว', 'ผู้มีกรมธรรม์หลัก AIA อยู่แล้ว', 'อาชีพอิสระ/เจ้าของกิจการ', 'ต้องการชดเชยรายได้ยามบาดเจ็บ'],
  },
};

export function getDefaultPlanInfographic(plan) {
  if (!plan) return null;
  if (PLAN_INFOGRAPHICS[plan.slug]) {
    return PLAN_INFOGRAPHICS[plan.slug];
  }

  // Fallback builder for custom plans added via Admin CMS
  const isHealth = plan.category === 'HEALTH';
  const isCI = plan.category === 'CRITICAL_ILLNESS';
  const isAccident = plan.category === 'ACCIDENT' || plan.category === 'PA';
  const isRetirement = plan.category === 'RETIREMENT';
  const isUnitLinked = plan.category === 'INVESTMENT_LINKED';

  const featuresList = (() => {
    if (!plan.features) return [];
    try {
      const parsed = JSON.parse(plan.features);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // plain lines
    }
    return String(plan.features).split('\n').filter(Boolean);
  })();

  if (plan.type === 'NON_LIFE') {
    const isMotor = plan.category === 'MOTOR';
    const isProperty = plan.category === 'PROPERTY';
    const isTravel = plan.category === 'TRAVEL';
    const isBusiness = plan.category === 'BUSINESS';

    return {
      planBadge: `NON-LIFE • ${plan.categoryName || plan.category || 'ASSET PROTECTION'}`,
      entryAge: isMotor ? 'ต่ออายุได้ตามเงื่อนไขรถ' : 'คุ้มครองรายปี / รายเที่ยว',
      coverageDuration: isTravel ? 'คุ้มครองตามระยะเวลาเดินทาง' : 'คุ้มครองรายปี ต่ออายุได้ต่อเนื่อง',
      keyMechanism: plan.tagline || 'คุ้มครองทรัพย์สินและบุคคลภายนอกอย่างรอบด้าน',
      kpis: [
        {
          label: 'วงเงินความคุ้มครอง',
          value: plan.coverageAmount || 'ตามทุนประกันที่เลือก',
          hint: plan.categoryName || 'ประกันวินาศภัย',
        },
        {
          label: 'เบี้ยประกันเริ่มต้น',
          value: plan.startingPrice || 'เทียบเบี้ยหลายบริษัท',
          hint: 'เลือกปรับทุนและค่าเสียหายส่วนแรกได้',
        },
        {
          label: 'ขอบเขตการดูแล',
          value: isMotor ? 'รถเรา + บุคคลภายนอก' : isProperty ? 'โครงสร้าง + ทรัพย์สิน' : isBusiness ? 'กิจการ + ความรับผิด' : 'ค่ารักษา + เหตุฉุกเฉิน',
          hint: 'ครอบคลุมความเสี่ยงหลักตามกรมธรรม์',
        },
        {
          label: 'สิทธิประโยชน์หลัก',
          value: `${Math.max(featuresList.length, 3)} รายการคุ้มครอง`,
          hint: 'พร้อมบริการประสานงานเคลม',
        },
      ],
      flowSteps: [
        {
          step: '01',
          title: 'สำรวจทรัพย์สินและความเสี่ยง',
          desc: isMotor
            ? 'ประเมินรุ่นรถ ปีรถ พฤติกรรมการขับขี่ และอู่/ศูนย์ซ่อมที่สะดวก'
            : isProperty
            ? 'ประเมินมูลค่าสิ่งปลูกสร้าง ทรัพย์สินภายใน และความเสี่ยงภัยธรรมชาติ'
            : 'ระบุรายละเอียดทรัพย์สิน ระยะเวลาคุ้มครอง และวงเงินที่ต้องการ',
        },
        {
          step: '02',
          title: 'เปรียบเทียบเบี้ยและเงื่อนไข',
          desc: plan.tagline || 'คัดสรรข้อเสนอที่คุ้มค่าจากบริษัทประกันวินาศภัยชั้นนำ',
        },
        {
          step: '03',
          title: 'คุ้มครองต่อเนื่องและดูแลการเคลม',
          desc: 'ออกกรมธรรม์รวดเร็ว พร้อมทีมช่วยประสานงานเคลมและเตือนต่ออายุทุกปี',
        },
      ],
      scores: {
        medicalShield: isTravel ? 90 : isMotor ? 75 : isProperty ? 55 : 70,
        criticalIllness: isMotor ? 92 : isProperty ? 95 : isBusiness ? 90 : 82,
        legacyProtection: isProperty ? 90 : isBusiness ? 92 : isMotor ? 85 : 75,
        wealthTaxReturn: 88,
      },
      personaTags: plan.recommendedFor
        ? plan.recommendedFor.split(',').map((s) => s.trim()).filter(Boolean)
        : ['เจ้าของรถยนต์ & บ้าน', 'ผู้ประกอบการและผู้เดินทาง'],
    };
  }

  return {
    planBadge: `AIA • ${plan.categoryName || plan.category || 'INSURANCE'}`,
    taxDeductionMax: isRetirement ? 'สูงสุด 200,000 บ./ปี' : isHealth ? 'สูงสุด 25,000 บ./ปี' : 'สูงสุด 100,000 บ./ปี',
    entryAge: 'ขึ้นอยู่กับแบบประกัน',
    coverageDuration: 'คุ้มครองระยะยาวตามเงื่อนไขกรมธรรม์',
    keyMechanism: plan.tagline || 'คุ้มครองครบถ้วนและออกแบบได้เฉพาะบุคคล',
    kpis: [
      { label: 'วงเงินความคุ้มครอง', value: plan.coverageAmount || 'ตามแผนที่เลือก', hint: plan.categoryName || 'AIA Thailand' },
      { label: 'เบี้ยประกันประมาณการ', value: plan.startingPrice || 'คำนวณเฉพาะบุคคล', hint: 'ปรับตามช่วงอายุและทุนประกัน' },
      { label: 'สิทธิ์ลดหย่อนภาษี', value: isRetirement ? '200,000 บ.' : isHealth ? '25,000 บ.' : '100,000 บ.', hint: 'ตามหลักเกณฑ์กรมสรรพากร' },
      { label: 'ความคุ้มครองหลัก', value: `${Math.max(featuresList.length, 3)} สิทธิประโยชน์`, hint: 'ออกแบบร่วมกับที่ปรึกษา ทีมงาน Living Wealth 365' },
    ],
    flowSteps: [
      { step: '01', title: 'ประเมินเป้าหมายและความเสี่ยง', desc: 'วิเคราะห์ช่วงอายุ งบประมาณ และภาระครอบครัวร่วมกับ ทีมงาน Living Wealth 365' },
      { step: '02', title: 'ปรับแต่งความคุ้มครอง', desc: plan.tagline || 'กำหนดวงเงินและสัญญาเพิ่มเติมให้ตรงความต้องการจริง' },
      { step: '03', title: 'คุ้มครองต่อเนื่องและลดหย่อนภาษี', desc: 'รับความคุ้มครองตั้งแต่วันอนุมัติพร้อมสิทธิประโยชน์ทางภาษีประจำปี' },
    ],
    scores: {
      medicalShield: isHealth ? 95 : isAccident ? 84 : isCI ? 70 : 45,
      criticalIllness: isCI ? 95 : isHealth ? 75 : isAccident ? 30 : 40,
      legacyProtection: isRetirement ? 75 : isUnitLinked ? 85 : isAccident ? 72 : plan.category === 'ENDOWMENT' ? 78 : 90,
      wealthTaxReturn: isRetirement || isUnitLinked ? 95 : plan.category === 'ENDOWMENT' ? 90 : isAccident ? 50 : 70,
    },
    personaTags: plan.recommendedFor
      ? plan.recommendedFor.split(',').map((s) => s.trim()).filter(Boolean)
      : ['วางแผนความมั่นคงครอบครัว', 'ผู้ที่ต้องการคำปรึกษาเฉพาะบุคคล'],
  };
}

/**
 * Resolves the effective infographic for a plan:
 * Admin-customized `plan.infographicJson` (from Supabase DB) overrides defaults cleanly.
 */
export function getPlanInfographic(plan) {
  const base = getDefaultPlanInfographic(plan);
  if (!base) return null;

  const custom = plan?.infographicJson;
  if (!custom || typeof custom !== 'object' || Array.isArray(custom)) {
    return base;
  }

  return {
    ...base,
    ...(custom.planBadge !== undefined && custom.planBadge !== '' ? { planBadge: custom.planBadge } : {}),
    ...(custom.taxDeductionMax !== undefined && custom.taxDeductionMax !== ''
      ? { taxDeductionMax: custom.taxDeductionMax }
      : {}),
    ...(custom.entryAge !== undefined && custom.entryAge !== '' ? { entryAge: custom.entryAge } : {}),
    ...(custom.coverageDuration !== undefined && custom.coverageDuration !== ''
      ? { coverageDuration: custom.coverageDuration }
      : {}),
    ...(custom.keyMechanism !== undefined && custom.keyMechanism !== ''
      ? { keyMechanism: custom.keyMechanism }
      : {}),
    ...(Array.isArray(custom.kpis) && custom.kpis.length > 0 ? { kpis: custom.kpis } : {}),
    ...(Array.isArray(custom.flowSteps) && custom.flowSteps.length > 0
      ? { flowSteps: custom.flowSteps }
      : {}),
    ...(custom.scores && typeof custom.scores === 'object'
      ? { scores: { ...base.scores, ...custom.scores } }
      : {}),
    ...(Array.isArray(custom.personaTags) && custom.personaTags.length > 0
      ? { personaTags: custom.personaTags }
      : {}),
  };
}
