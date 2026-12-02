// ==========================================
// 🎓 Living Wealth 365 — Workshops & Presentation Catalog
// Synchronized with PostgreSQL seedWorkshops.js
// ==========================================

export const WORKSHOP_AUDIENCES = [
  { id: 'ALL', label: 'ทั้งหมด' },
  { id: 'CORPORATE', label: 'สำหรับองค์กร (Corporate)' },
  { id: 'SMALL_GROUP', label: 'กลุ่มเล็ก & ส่วนตัว' },
];

export const WORKSHOP_TRACKS = [
  { id: 'ALL', label: 'ทุกหลักสูตร' },
  { id: 'AROMA_WELLNESS', label: 'ปรุงน้ำหอม Essential Oil & พลังงาน' },
  { id: 'CRYSTAL', label: 'ทำหินมงคล & แร่ธาตุ' },
  { id: 'LIFE_WEALTH', label: 'ศาสตร์ชีวิต & การเงิน' },
  { id: 'WELLBEING_THERAPY', label: 'บำบัด สมาธิ & คำปรึกษา' },
];

export const WORKSHOP_OVERVIEW_JOURNEY = {
  painPoints: [
    'คนทำงานและผู้บริหารล้าสะสมจากงานและหน้าจอ ขาดพื้นที่พักใจและกิจกรรมที่ได้ลงมือทำจริง',
    'อยากมีกลิ่นประจำตัวที่สะท้อนบุคลิกและช่วยปรับอารมณ์ให้สงบ มั่นใจ หรือมีพลังในทุกวัน แต่ไม่รู้วิธีเลือกและจับคู่โน้ตกลิ่น',
    'กิจกรรมองค์กรแบบบรรยายทางเดียวไม่ช่วยให้คนในทีมเปิดใจคุยกัน หรือหยิบไปใช้ต่อในชีวิตประจำวันได้จริง',
  ],
  whatAndHow: [
    {
      step: '01',
      title: 'ออกแบบหลักสูตรตามโจทย์จริง',
      detail:
        'พูดคุยเก็บโจทย์ขององค์กรหรือกลุ่มผู้เข้าร่วมก่อนจัดจริง ปรับเนื้อหา โทนกลิ่น และรูปแบบกิจกรรมให้เหมาะกับช่วงวัยและเวลา',
    },
    {
      step: '02',
      title: 'ลงมือทำจริง (Hands-on & Guided Reflection)',
      detail:
        'เน้นกิจกรรมปฏิบัติจริง 70% ตั้งแต่การสำรวจบุคลิกภาพ-พลังงานจักระ เรียนรู้พีระมิดกลิ่น Top • Middle • Base Note จนถึงการเบลนน้ำหอมสูตรเฉพาะคุณ',
    },
    {
      step: '03',
      title: 'นำผลงานและสูตรเฉพาะตัวกลับไปใช้ต่อได้ทันที',
      detail:
        'ผู้เข้าร่วมได้รับน้ำหอม Essential Oil สูตร Signature ของตัวเองกลับบ้าน พร้อมการ์ดบันทึกสูตรกลิ่นและแนวทางดูแลอารมณ์ประจำวัน',
    },
  ],
  outcomes: [
    'ได้ผ่อนคลายความเครียดผ่านศาสตร์สุคนธบำบัด (Aromatherapy) และการลงมือเบลนกลิ่นด้วยตัวเอง',
    'ได้น้ำหอม Essential Oil สูตรเฉพาะบุคคลที่สอดคล้องกับบุคลิกภาพและพลังงานจักระของตัวเอง',
    'เสริมสร้างบรรยากาศที่อบอุ่นและบทสนทนาที่เป็นธรรมชาติภายในทีมหรือกลุ่มเพื่อน',
  ],
};

export const WORKSHOPS_CATALOG = [
  {
    id: 'ws-essential-oil-blend',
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
    feedbacks: [],
  },
];

export const PRESENTATION_OVERVIEW_SLIDES = [
  {
    id: 'slide-cover',
    kicker: 'LIVING WEALTH 365 • WORKSHOPS & EXPERIENCES',
    title: 'เวิร์กชอปปรุงน้ำหอม Essential Oil ตามบุคลิก & พลังงานจักระ',
    subtitle: 'สำหรับองค์กร (Corporate Wellbeing) และกลุ่มเล็ก (Private & Small Group)',
    points: [
      'เบลนน้ำมันหอมระเหยแท้ (Essential Oil) เฉพาะบุคคลตามบุคลิกภาพและศูนย์พลังงานจักระ',
      'เรียนรู้โครงสร้างพีระมิดกลิ่น Top 30% • Middle 50% • Base 20% พร้อมลงมือปรุงจริงทุกขั้นตอน',
      'นำกระบวนการโดย Admin B และทีมงาน พร้อมปรับรูปแบบให้เหมาะกับโจทย์ของแต่ละองค์กรและกลุ่มเล็ก',
    ],
    highlight: 'พร้อมปรับรูปแบบกิจกรรมให้เหมาะกับองค์กร 20–50 ท่าน หรือกลุ่มเล็ก 6–15 ท่าน',
  },
  {
    id: 'slide-signatures',
    kicker: 'SIGNATURE BLEND INSPIRATIONS',
    title: 'ตัวอย่างสูตรกลิ่นตามบุคลิกภาพและจักระ',
    subtitle: 'ออกแบบกลิ่นที่สื่อถึงตัวตนและเติมพลังใจในทุกวัน',
    points: [
      'I’am — Root & Throat Chakra: Wild Orange, Holiday Joy, Spearmint • Lavender, Cypress, Cananga • Cedarwood, Copaiba (มั่นคงในตัวตน กล้าเอ่ยในสิ่งที่เชื่อ)',
      'Joy Beyond — Crown Chakra: Grapefruit, Orange Bliss (30%) • Geranium, Lavender (50%) • Myrrh, Frankincense, Copaiba (20%) (สงบ สมาธิ เปิดรับพลังบวก)',
      'Your Signature Blend — ปรับสูตรเฉพาะตัวให้ตรงกับบุคลิกและอารมณ์ที่คุณต้องการเติมเต็ม',
    ],
  },
  {
    id: 'slide-formats',
    kicker: 'FLEXIBLE DELIVERY FORMATS',
    title: 'รูปแบบการจัดเวิร์กชอปที่ยืดหยุ่นตามพื้นที่',
    subtitle: 'พร้อมชุดน้ำมันหอมระเหยแท้ อุปกรณ์เบลนครบชุด และขวดแก้วพรีเมียม',
    points: [
      'Corporate On-site (20–50 ท่าน): จัดที่ออฟฟิศลูกค้า ห้องประชุม หรือกิจกรรม Wellness Day / Outing',
      'Small Group / Private Studio (6–15 ท่าน): บรรยากาศอบอุ่น เป็นส่วนตัว ดูแลใกล้ชิดรายบุคคล',
      'Custom Team Package: สามารถจัดร่วมกับกิจกรรมออกแบบชีวิตและการเงินของ Living Wealth 365 ได้',
    ],
  },
  {
    id: 'slide-next',
    kicker: 'ขั้นตอนถัดไป • ออกแบบหลักสูตรเฉพาะกลุ่ม',
    title: 'ขั้นตอนการจองและออกแบบเวิร์กชอป',
    subtitle: 'นัดหมายพูดคุยโจทย์เบื้องต้น เพื่อจัดเตรียมชุดกลิ่นและอุปกรณ์ให้ครบถ้วน',
    points: [
      '1. แจ้งโจทย์ของทีม/กลุ่ม จำนวนผู้เข้าร่วม และช่วงเวลาที่สะดวก',
      '2. ทีมงานเสนอโครงสร้างหลักสูตร กำหนดการ และงบประมาณที่เหมาะสม',
      '3. จัดเตรียมชุดน้ำมันหอมระเหยแท้ อุปกรณ์เบลน และขวดบรรจุพร้อมดำเนินกิจกรรม',
    ],
  },
];

export const WORKSHOP_DECK_SLIDES = PRESENTATION_OVERVIEW_SLIDES;

export const CUSTOM_DECK_CONFIG = {
  title: 'ชุดสไลด์พรีเซ้นต์ (Canva / PowerPoint)',
  subtitle:
    'อัปโหลดภาพสไลด์ 16:9 (JPG / WebP) จาก Canva หรือ PowerPoint ในหน้า Admin Workshops CMS เพื่อแสดงแบบคมชัดฟอนต์ไม่เพี้ยน',
  slides: [],
  pdfUrl: '',
};
