import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const SEED_WORKSHOPS = [
  {
    slug: 'personalized-essential-oil-perfume-blend',
    track: 'AROMA_WELLNESS',
    trackLabel: 'ปรุงน้ำหอม Essential Oil & พลังงาน',
    audiences: ['CORPORATE', 'SMALL_GROUP'],
    title: 'Personalized Essential Oil Perfume Blend — ปรุงกลิ่นเฉพาะตัวตามบุคลิกและพลังงานจักระ',
    subtitle:
      'เวิร์กชอปเบลนน้ำหอมจากน้ำมันหอมระเหยแท้ (Essential Oil) ออกแบบโครงสร้างกลิ่น Top • Middle • Base Note ให้สะท้อนบุคลิกภาพและเติมสมดุลพลังงานเฉพาะคุณ เช่น แนวคิดสูตร I’am (Root & Throat Chakra) และ Joy Beyond (Crown Chakra)',
    duration: '2.5 – 3 ชั่วโมง',
    groupSize: '6–15 คน (กลุ่มเล็ก & ส่วนตัว) / 20–50 คน (องค์กร)',
    format: 'On-site / Private Studio / ออฟฟิศองค์กร',
    facilitator: 'ทีมงาน Living Wealth 365 & ทีมผู้เชี่ยวชาญด้าน Essential Oil',
    imageUrl: 'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/essential-oil-iam-1796283468174-726416.jpg',
    slides: [
      'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/essential-oil-iam-1796283468174-726416.jpg',
      'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/essential-oil-joy-beyond-1796283469092-118094.jpg',
    ],
    painPoints: [
      'อยากมีกลิ่นประจำตัวที่เป็นเอกลักษณ์และสะท้อนบุคลิกจริง แต่ไม่รู้จะเลือกกลิ่นหรือจับคู่โน้ตน้ำหอมอย่างไรให้ลงตัว',
      'ความเครียดสะสมจากการทำงานทำให้จิตใจไม่สงบ ขาดความมั่นใจ หรือพลังงานตก ต้องการตัวช่วยผ่อนคลายจากธรรมชาติที่พกพาใช้ได้ทุกวัน',
      'องค์กรหรือกลุ่มเพื่อนมองหากิจกรรม Wellness เชิงปฏิบัติการที่สนุก ผ่อนคลาย ได้ลงมือสร้างผลงานจริง และนำกลับไปใช้ได้ทุกวัน',
    ],
    whatAndHow: [
      {
        step: '01',
        title: 'สำรวจบุคลิกภาพและพลังงานจักระ (Personality & Chakra Mapping)',
        detail:
          'วิเคราะห์บุคลิก จังหวะชีวิต และศูนย์พลังงานที่อยากเติมเต็ม เช่น ความมั่นคงในตัวตนและกล้าเอ่ยในสิ่งที่เชื่อ (Root & Throat Chakra แบบสูตร I’am) หรือความสงบ เปิดรับพลังบวกและความสุข (Crown Chakra แบบสูตร Joy Beyond)',
      },
      {
        step: '02',
        title: 'เรียนรู้โครงสร้างพีระมิดกลิ่น (Fragrance Pyramid)',
        detail:
          'เข้าใจสัดส่วนการเบลน Top Note 30% (กลิ่นเปิด เช่น Wild Orange, Grapefruit, Spearmint), Middle Note 50% (กลิ่นหัวใจ เช่น Lavender, Geranium, Cypress, Cananga) และ Base Note 20% (กลิ่นฐานติดทนนาน เช่น Cedarwood, Frankincense, Myrrh, Copaiba)',
      },
      {
        step: '03',
        title: 'ลงมือเบลนและปรุงน้ำหอมสูตรเฉพาะคุณ (Hands-on Blending)',
        detail:
          'ทดลองดมและปรับสมดุลหยดน้ำมันหอมระเหยแท้ทีละโน้ตจนได้กลิ่นที่ใช่สำหรับบุคลิกคุณ บรรจุลงขวดแก้วพรีเมียม พร้อมตั้งชื่อ Signature Scent ของตัวเองกลับบ้าน',
      },
    ],
    outcomes: [
      'ได้น้ำหอม Essential Oil สูตรเฉพาะตัว (Signature Blend) ที่สะท้อนบุคลิกภาพและช่วยปรับอารมณ์ได้จริงในชีวิตประจำวัน',
      'เข้าใจหลักการเบลนกลิ่น 3 ระดับ (Top / Middle / Base Note) และคุณสมบัติของน้ำมันหอมระเหยแท้แต่ละชนิดในการดูแลอารมณ์และความเครียด',
      'ได้พักใจจากหน้าจอ ผ่อนคลายผ่านศาสตร์สุคนธบำบัด (Aromatherapy) และเกิดบทสนทนาอบอุ่นร่วมกันในกลุ่มหรือองค์กร',
    ],
    highlights: [
      'เบลนน้ำมันหอมระเหยแท้ 100% ตามบุคลิกภาพและศูนย์พลังงานจักระเฉพาะบุคคล (เช่น ซีรีส์ I’am และ Joy Beyond)',
      'เจาะลึกโครงสร้างพีระมิดกลิ่น Top 30% • Middle 50% • Base 20% ให้กลิ่นมีมิติและติดทนนาน',
      'รับน้ำหอมขวดแก้วสูตร Signature ของตัวเอง พร้อมการ์ดบันทึกสูตรกลิ่นกลับบ้าน',
    ],
    agenda: [
      { time: '00:00 – 00:30', topic: 'เปิดโลก Essential Oil และศาสตร์สุคนธบำบัดกับอารมณ์' },
      {
        time: '00:30 – 01:10',
        topic: 'สำรวจบุคลิกภาพ & จักระที่ต้องการเติมเต็ม พร้อมทดลองดมกลิ่นตัวอย่าง (I’am / Joy Beyond)',
      },
      {
        time: '01:10 – 02:20',
        topic: 'ลงมือออกแบบสัดส่วน Top • Middle • Base Note และเบลนน้ำหอมสูตรเฉพาะคุณ',
      },
      {
        time: '02:20 – 02:50',
        topic: 'บรรจุขวด ตั้งชื่อกลิ่นประจำตัว และแชร์ความหมายของกลิ่นในวงสนทนา',
      },
    ],
    takeaways:
      'น้ำหอม Essential Oil สูตรเฉพาะบุคคล 1 ขวด พร้อมการ์ดบันทึกสูตร Top / Middle / Base Note และคู่มือการใช้งานประจำวัน',
    credits: [],
    isActive: true,
    sortOrder: 1,
    seedFeedbacks: [],
  },
  {
    slug: 'miracle-harmony-corporate-sq-leadership',
    track: 'CORPORATE_SQ',
    trackLabel: 'Corporate Wellbeing & ภาวะผู้นำ (SQ)',
    audiences: ['CORPORATE'],
    title: 'Miracle Harmony — Corporate Workshop (Spiritual Quotient & พลังภาวะผู้นำ)',
    subtitle:
      'เวิร์กชอปสร้างภาวะผู้นำและการทำงานอย่างมีความสุข (Spiritual Quotient) ผสานประสบการณ์ครบทั้ง 5 ประสาทสัมผัสกับศาสตร์องค์รวม — Chakra Healing, Vibration จาก Essential Oils และ Light from Crystal เพื่อปรับสมดุล ปลดล็อกพลังผู้นำ และยกระดับศักยภาพทีมอย่างยั่งยืน',
    duration: 'ครึ่งวัน (3 ชม.) หรือ เต็มวัน (6 ชม.)',
    groupSize: '20–100+ ท่าน (สำหรับองค์กร / ผู้บริหาร / ทีมงาน)',
    format: 'On-site / ออฟฟิศองค์กร / Outing & Retreat',
    facilitator: 'ทีมงาน Living Wealth 365 พร้อมทีมผู้เชี่ยวชาญศาสตร์องค์รวม',
    imageUrl: 'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/miracle-harmony-corporate-1796283469527-272334.jpg',
    slides: ['https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/miracle-harmony-corporate-1796283469527-272334.jpg'],
    painPoints: [
      'ผู้นำและทีมงานเผชิญความเครียดสะสมจากการทำงานและการเปลี่ยนแปลงอย่างรวดเร็ว ส่งผลต่อสมาธิ วิสัยทัศน์ และพลังใจในการขับเคลื่อนองค์กร',
      'การสื่อสารภายในทีมขาดความเชื่อมโยงและความเข้าใจลึกซึ้ง ทำให้เกิดช่องว่างความสัมพันธ์และความเหนื่อยล้าทางอารมณ์',
      'องค์กรต้องการเวิร์กชอปด้าน Corporate Wellbeing ที่ยกระดับทั้งภาวะผู้นำ (SQ) ความสุข และฐานรากการเติบโตอย่างยั่งยืน ไม่ใช่แค่กิจกรรมสันทนาการชั่วคราว',
    ],
    whatAndHow: [
      {
        step: '01',
        title: 'ปรับสมดุลพลังงานและประสาทสัมผัสทั้ง 5 (5 Senses & Chakra Healing)',
        detail:
          'ฟื้นฟูความล้าของกาย ใจ และอารมณ์ผ่านประสบการณ์ครบทั้ง 5 ประสาทสัมผัส ผสาน Chakra Healing, Vibration จาก Essential Oils และ Light from Crystal เพื่อสร้างความสงบและสมาธิจากภายใน',
      },
      {
        step: '02',
        title: 'ปลดล็อกภาวะผู้นำ (SQ) — วิสัยทัศน์ & การสื่อสารที่ทรงพลัง',
        detail:
          'เชื่อมโยงปัญญาทางจิตวิญญาณ (Spiritual Quotient) สู่การมองเห็นวิสัยทัศน์ที่คมชัด การรับฟังอย่างลึกซึ้ง และการสื่อสารที่ทรงพลังซึ่งสร้างความไว้วางใจในทีม',
      },
      {
        step: '03',
        title: 'สานความสัมพันธ์กับทีม & วางฐานรากการเติบโตอย่างยั่งยืน',
        detail:
          'ออกแบบกิจกรรมกลุ่มที่สร้างความผูกพัน ความสุขในการทำงานร่วมกัน และสรุปแนวทางดูแลสมดุลพลังชีวิตที่นำไปใช้ได้จริงในวัฒนธรรมองค์กร',
      },
    ],
    outcomes: [
      'ลดความเครียด เพิ่มสมาธิ และสร้างสมดุลกาย ใจ อารมณ์ ให้พร้อมรับมือความท้าทายของงาน',
      'ยกระดับภาวะผู้นำ (Spiritual Quotient) ทั้งด้านวิสัยทัศน์และการสื่อสารที่ทรงพลัง',
      'เสริมความสัมพันธ์ ความสุข และความผูกพันในองค์กร เพื่อเป็นฐานรากการเติบโตอย่างยั่งยืน',
    ],
    highlights: [
      'ผสาน 3 ศาสตร์องค์รวม: Chakra Healing • Vibration จาก Essential Oils • Light from Crystal ผ่าน 5 Senses',
      'พัฒนา 4 แกนหลักผู้นำ SQ: วิสัยทัศน์ • การสื่อสารที่ทรงพลัง • ความสัมพันธ์กับทีม • ฐานรากการเติบโตอย่างยั่งยืน',
      'ลดความเครียด เพิ่มสมาธิ ยกระดับพลังทีม และเสริมความสุขและความผูกพันในองค์กรอย่างเป็นรูปธรรม',
    ],
    agenda: [
      { time: 'ช่วงที่ 1', topic: '5 Senses Immersion — ปรับสมดุลกาย ใจ อารมณ์ ด้วย Essential Oils & Light from Crystal' },
      { time: 'ช่วงที่ 2', topic: 'Chakra Healing & Spiritual Quotient — ปลดล็อกวิสัยทัศน์และพลังภาวะผู้นำจากภายใน' },
      { time: 'ช่วงที่ 3', topic: 'Powerful Communication & Team Harmony — กิจกรรมเชื่อมโยงการสื่อสารและความสัมพันธ์ในทีม' },
      { time: 'ช่วงที่ 4', topic: 'Sustainable Growth Blueprint — สรุปฐานรากการทำงานอย่างมีความสุขและการเติบโตอย่างยั่งยืน' },
    ],
    takeaways:
      'คู่มือฝึกสมดุลพลังชีวิตและภาวะผู้นำ SQ สำหรับองค์กร พร้อมชุดประสบการณ์ Essential Oil & Crystal Energy',
    credits: [],
    isActive: true,
    sortOrder: 2,
    seedFeedbacks: [],
  },
  {
    slug: 'crystal-gridwork-workshop',
    track: 'CRYSTAL',
    trackLabel: 'ทำหินมงคล & แร่ธาตุ',
    audiences: ['SMALL_GROUP', 'CORPORATE'],
    title: 'Crystal Gridwork Workshop — จัดระเบียบความคิดและสนามพลังงานด้วยคริสตัล',
    subtitle:
      'Crystal Gridwork ไม่ใช่แค่วางหินสวยๆ บนแผ่นไม้ แต่คือกระบวนการ "จัดระเบียบความคิดและสนามพลังงาน" ให้กลับมารวมเป็นหนึ่งเดียว ปล่อยความเหนื่อยล้า ปรับสมาธิกลับสู่ปัจจุบัน และสร้างโครงสร้างพลังงานประจำตัว',
    duration: '2.5 – 3 ชั่วโมง',
    groupSize: '6–15 คน (กลุ่มเล็ก & ส่วนตัว) / 20–40 คน (องค์กร)',
    format: 'On-site / Private Studio / ออฟฟิศองค์กร',
    facilitator: 'นักส่งเสริมสุขภาพแบบองค์รวม และนักรัตนชาติบำบัด',
    imageUrl: 'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/crystal-gridwork-workshop-1796283469916-12241.jpg',
    slides: ['https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/crystal-gridwork-workshop-1796283469916-12241.jpg'],
    painPoints: [
      'ความคิดฟุ้งซ่าน เหนื่อยล้าสะสม และรู้สึกว่าพลังงานกระจัดกระจายจนโฟกัสเป้าหมายชีวิตได้ยาก',
      'สนใจคริสตัลและแผ่นไม้ Sacred Geometry แต่อยากเข้าใจหลักการจัดวางและการเชื่อมต่อพลังงานอย่างเป็นระบบ',
      'ต้องการพื้นที่พักใจที่ได้ลงมือปฏิบัติจริง เพื่อปรับสมาธิกลับสู่ปัจจุบันและเติมพลังบวกให้ตัวเอง',
    ],
    whatAndHow: [
      {
        step: '01',
        title: 'Find Your Intention — ค้นหาความตั้งใจและ Master ที่ชัดเจน',
        detail:
          'สำรวจและค้นหาความตั้งใจที่แท้จริงในใจคุณ ปักหมุดเป้าหมายที่ต้องการโฟกัส พร้อมเลือก Master Crystal เป็นศูนย์กลางของโครงสร้างพลังงาน',
      },
      {
        step: '02',
        title: 'Layout & Creation — เลือกคริสตัลและจัดวางบน Sacred Geometry',
        detail:
          'คัดเลือกคริสตัลและแผ่นไม้ Sacred Geometry ที่สอดคล้องกับเป้าหมาย แล้วถ่ายทอดความตั้งใจลงสู่การจัดวางด้วยมือคุณเองอย่างมีสมาธิ',
      },
      {
        step: '03',
        title: 'Activation — เปิดใช้งานและเชื่อมต่อสนามพลังงาน',
        detail:
          'เรียนรู้ขั้นตอนการ Activate เพื่อเชื่อมโยงพลังงานคริสตัลทุกก้อนบนแผ่นไม้ให้ส่งเสริมเป้าหมายนั้นอย่างทรงพลังและเป็นหนึ่งเดียว',
      },
    ],
    outcomes: [
      'ปล่อยความเหนื่อยล้า ปรับสมาธิกลับสู่ปัจจุบัน และจัดระเบียบความคิดให้ชัดเจนขึ้น',
      'ได้โครงสร้าง Crystal Grid ประจำตัวที่ออกแบบและ Activate ด้วยมือคุณเอง',
      'เข้าใจหลักการเลือกคริสตัล แผ่นไม้ Sacred Geometry และวิธีดูแลใช้งานต่อในชีวิตประจำวัน',
    ],
    highlights: [
      'Find Your Intention: ค้นหาความตั้งใจที่แท้จริงในใจคุณ ปักหมุดเป้าหมายและ Master ให้ชัดเจน',
      'Layout & Creation: เลือกคริสตัลและแผ่นไม้ Sacred Geometry ถ่ายทอดความตั้งใจลงสู่การจัดวาง',
      'Activation: เชื่อมต่อพลังงาน (Activate) ให้คริสตัลทุกก้อนส่งเสริมเป้าหมายอย่างทรงพลัง โดยนักส่งเสริมสุขภาพแบบองค์รวมและนักรัตนชาติบำบัด',
    ],
    agenda: [
      { time: '00:00 – 00:35', topic: 'ทำความรู้จัก Crystal Gridwork และศาสตร์เรขาคณิตศักดิ์สิทธิ์ (Sacred Geometry)' },
      { time: '00:35 – 01:15', topic: 'Find Your Intention — ปักหมุดความตั้งใจและเลือก Master Crystal' },
      { time: '01:15 – 02:15', topic: 'Layout & Creation — คัดเลือกคริสตัลและจัดวางโครงสร้างพลังงานด้วยมือคุณเอง' },
      { time: '02:15 – 02:45', topic: 'Activation — เปิดใช้งานสนามพลังงานและวิธีดูแลรักษาต่อที่บ้าน' },
    ],
    takeaways:
      'ชุดแผ่นไม้ Sacred Geometry พร้อมคริสตัลที่ออกแบบจัดวางด้วยตัวเอง และคู่มือการ Activate พลังงาน',
    credits: [],
    isActive: true,
    sortOrder: 3,
    seedFeedbacks: [],
  },
];

async function main() {
  console.log('🌱 Syncing Workshops to PostgreSQL (removing mockups & seeding Essential Oil Blend)...');

  // Remove old mockup workshops (cascade deletes their mockup feedbacks)
  const mockupSlugs = [
    'crystal-mineral-crafting',
    'life-map-retirement-readiness',
    'burnout-recovery-deep-sleep',
    'inner-stillness-consultation-circle',
    'stillness-circle-private-advisory',
  ];
  const deleted = await prisma.workshop.deleteMany({
    where: { slug: { in: mockupSlugs } },
  });
  console.log(`🧹 Removed ${deleted.count} mockup workshop(s).`);

  for (const item of SEED_WORKSHOPS) {
    const { seedFeedbacks, ...workshopData } = item;

    const saved = await prisma.workshop.upsert({
      where: { slug: workshopData.slug },
      update: workshopData,
      create: workshopData,
    });

    console.log(`✅ Upserted workshop: ${saved.title} (${saved.slug})`);
  }

  console.log('🎉 Workshops sync complete!');
}

main()
  .catch((err) => {
    console.error('❌ Seed workshops failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
