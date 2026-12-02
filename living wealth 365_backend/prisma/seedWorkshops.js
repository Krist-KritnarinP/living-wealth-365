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
    facilitator: 'Admin B & ทีมผู้เชี่ยวชาญด้าน Essential Oil',
    imageUrl: '/images/workshops/essential-oil-iam.jpg',
    slides: [
      '/images/workshops/essential-oil-iam.jpg',
      '/images/workshops/essential-oil-joy-beyond.jpg',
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
