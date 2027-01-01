// Default Curated Content for Living Wealth 365
export const DEFAULT_SITE_CONTENT = {
  // 0. Seasonal Festive Theme ('NONE' | 'NEW_YEAR_2027' | 'CHRISTMAS' | 'CHINESE_NEW_YEAR' | 'HALLOWEEN' | 'SONGKRAN')
  seasonal: {
    theme: 'NONE',
    showParticles: true,
    showAccents: true,
  },

  // 0.5 Feature Visibility Flags (Hide/SOON for public users while Admin can still access)
  features: {
    // หมวดบทความ
    journalEnabled: true,
    lifeMapEnabled: false,
    wellbeingEnabled: true,
    // หมวดเครื่องมือ
    toolsEnabled: true,
    retirementToolEnabled: true,
    taxToolEnabled: true,
    personalityToolEnabled: true,
    // หมวดสินค้า & บริการ
    wealthEnabled: true,
    nonLifeEnabled: true,
    earthEnergyEnabled: true,
    // หมวดกิจกรรม & หน้าหลักอื่น ๆ
    workshopsEnabled: true,
    aboutEnabled: true,
  },

  // 1. Top Announcement Bar (Disabled by default for clean floating Liquid Glass header)
  announcement: {
    enabled: false,
    badge: 'ใหม่ 2026',
    text: 'ประเมินสมดุลชีวิต 6 มิติ (Life Map) และศึกษาข้อมูลแร่ธาตุธรรมชาติ พร้อมนัดหมายปรึกษา ทีมงาน Living Wealth 365',
    link: '#lifemap',
    linkText: 'สำรวจเพิ่มเติม',
  },

  // 2. Brand Identity & Team
  brand: {
    name: 'Living Wealth 365',
    slogan: 'A LIFE WELL PLANNED. A LIFE WELL LIVED.',
    teamName: 'ทีมงาน Living Wealth 365',
    teamRole: 'ทีมที่ปรึกษาวางแผนชีวิต การเงิน และสุขภาพ',
    adminAName: 'ทีมงาน Living Wealth 365',
    adminARole: 'ที่ปรึกษาวางแผนชีวิตและการเงิน',
    adminBName: 'ทีมงาน Living Wealth 365',
    adminBRole: 'ผู้คัดสรรแร่ธาตุธรรมชาติและสุขภาพ',
  },

  // 3. Hero Section (Homepage)
  hero: {
    badge: 'A LIFE WELL PLANNED. A LIFE WELL LIVED.',
    titleLine1: 'วันนี้... อะไรคือสิ่งที่คุณ',
    titleLine2: 'อยากรักษาไว้มากที่สุด?',
    description:
      'ดูแลสุขภาพ เวลาที่อยู่กับคนที่รัก และความสบายใจทางการเงินไปพร้อมกัน โดย ทีมงาน Living Wealth 365',
    primaryBtnText: 'อ่านเรื่องราว & ทดลองวางแผน',
    primaryBtnLink: '#lifemap',
    secondaryBtnText: 'รู้จัก ทีมงาน Living Wealth 365',
    secondaryBtnLink: '/about',
    trust1: 'วางแผนการเงิน & ประกัน AIA โดยที่ปรึกษาที่ได้รับอนุญาต',
    trust2: 'เวิร์กชอปองค์กร & กลุ่มเล็ก • วิทยาศาสตร์แร่ธาตุ SiO₂',
    rightCardMode: 'STEPS', // 'STEPS' | 'IMAGE'
    imageUrl: '',
    imageSize: '4:3', // '16:9' | '4:3' | '4:5'
    imageBadge: '',
    imageTitle: '',
    imageSubtitle: '',
  },

  // 4. Core Pathways
  gateways: {
    sectionBadge: '4 เส้นทางหลักของ Living Wealth 365',
    sectionTitle: 'เรื่องราว ความรู้ และสิ่งที่เราดูแล',
    sectionSubtitle: '',
    living: {
      badge: 'เส้นทางที่ 1',
      title: 'วิถีชีวิตและสุขภาพ',
      desc: 'การสร้างสมดุลชีวิต 6 มิติ (Life Map), วิทยาศาสตร์การชะลอวัยระดับเซลล์, และแร่ธาตุธรรมชาติคัดสรรตามหลักธรณีวิทยาและพลังจักระ',
      point1: 'ออกแบบชีวิต: การจัดสรรเวลาและเกษียณอย่างมั่นคง',
      point2: 'สุขภาพ: การจัดสภาพแวดล้อมบ้านเพื่อการพักผ่อน',
      point3: 'แร่ธาตุธรรมชาติ: โครงสร้างแร่ธาตุตามหลักธรณีวิทยา',
      btnText: 'สำรวจเส้นทางวิถีชีวิต',
      link: '/life',
    },
    learning: {
      badge: 'เส้นทางที่ 2',
      title: 'การเงินและการเรียนรู้',
      desc: 'โครงสร้างการเงิน 4 เสาหลัก การคำนวณและวางแผนภาษี และแนวทางการดูแลจิตใจอย่างเป็นระบบ',
      point1: 'การเงิน: แผนประกันสุขภาพและวางแผนภาษี',
      point2: 'โลกภายใน: การฝึกสติและความสงบภายใน',
      point3: 'วารสาร: บันทึกความคิดของ ทีมงาน Living Wealth 365',
      btnText: 'สำรวจเส้นทางความรู้',
      link: '/wealth',
    },
    connecting: {
      badge: 'เส้นทางที่ 3',
      title: 'เพื่อนร่วมทางและคำปรึกษา',
      desc: 'ทำความรู้จัก ทีมงาน Living Wealth 365 และนัดหมายสนทนาเพื่อแลกเปลี่ยนมุมมองและวางแผนชีวิตอย่างเป็นกลาง',
      point1: 'เกี่ยวกับเรา: จุดเริ่มต้นของ Living Wealth 365',
      point2: 'แนวทางการให้คำปรึกษาอย่างเป็นกลาง',
      point3: 'นัดหมายปรึกษาส่วนตัว 1 ต่อ 1',
      btnText: 'รู้จักเรา & นัดหมายสนทนา',
      link: '/about',
    },
  },

  // 5. Personal Brand Narrative (ทีมงาน Living Wealth 365)
  narrative: {
    badge: 'ทีมงาน Living Wealth 365 • เพื่อนร่วมทางของคุณ',
    titleLine1: 'เริ่มจากการรับฟังชีวิตที่คุณต้องการ',
    titleLine2: 'แล้วค่อยวางแผนการเงินไปพร้อมกัน',
    body: 'ทีมงาน Living Wealth 365 เชื่อว่าความมั่นคงทางการเงินกับสุขภาพกายใจต้องเดินไปด้วยกัน การมีแผนรับมือความเสี่ยงที่รัดกุมช่วยให้คุณมีพื้นที่และเวลาดูแลตัวเองกับคนที่รักได้อย่างเต็มที่',
    boxQuote:
      '"ทุกบทสนทนาเริ่มต้นจากการรับฟัง เพื่อให้คุณได้แผนที่เข้าใจง่ายและสบายใจที่จะตัดสินใจด้วยตัวเอง"',
    btnText: 'นัดหมายสนทนาส่วนตัว',
    btnLink: '/about#talk',
    adminAImage:
      'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/team/living-wealth-team-1.webp#lwframe=cover,50,42,1.15',
    adminBImage:
      'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/team/living-wealth-team-2.webp#lwframe=cover,44,14,1.65',
  },

  // 6. Curated Mineral Section Header
  minerals: {
    badge: 'คัดสรรแร่ธาตุธรรมชาติ',
    title: 'แร่ธาตุธรรมชาติ คัดสรรตามหลักวิทยาศาสตร์และจักระ',
    subtitle: 'ผลึกธรรมชาติแท้ โครงสร้าง SiO₂ และคุณสมบัติเพียโซอิเล็กทริกเพื่อความสงบมั่นคง',
    btnText: 'ชมคลังแร่ธาตุทั้งหมด',
    btnLink: '/earth-energy',
  },

  // 7. Journal Section Header
  journal: {
    badge: 'คลังความรู้และบทความ',
    title: "วารสารความคิดและ บันทึกความคิดทีมงาน Living Wealth 365",
    subtitle: 'บทความคัดสรรเพื่อช่วยให้คุณวางแผนชีวิต บริหารภาษี และดูแลสุขภาพ',
    btnText: 'อ่านวารสารทั้งหมด',
    btnLink: '/journal',
  },

  // 8. Lead Capture / Let's Talk Section
  leadForm: {
    badge: 'การให้คำปรึกษาแบบส่วนตัว',
    title: 'พร้อมเริ่มต้นวางแผนชีวิตและการเงินแล้วหรือยัง?',
    subtitle:
      'ทีมงาน Living Wealth 365 พร้อมรับฟังและร่วมออกแบบแนวทางชีวิตและการเงินที่เหมาะสมกับคุณโดยเฉพาะ',
    ctaButtonText: 'ส่งคำขอรับคำปรึกษา',
    successTitle: 'รับข้อมูลเรียบร้อยแล้ว',
    successMessage:
      'ขอบคุณที่ไว้วางใจ ทีมงาน Living Wealth 365 จะติดต่อกลับเพื่อนัดหมายเวลาที่สะดวกโดยเร็วที่สุดครับ',
  },

  // 9. Footer & Legal
  footer: {
    aboutText:
      'พื้นที่รวบรวมความรู้และเครื่องมือวางแผนชีวิต การเงิน สุขภาพ และแร่ธาตุธรรมชาติ โดย ทีมงาน Living Wealth 365',
    quote:
      '"เพื่อนร่วมทางที่พร้อมรับฟังและช่วยวางแผนชีวิตให้เหมาะกับคุณในทุกช่วงวัย"',
    phone: '081-234-5678',
    email: 'contact@livingwealth365.com',
    location: 'กรุงเทพมหานคร, ประเทศไทย',
    copyright: '© 2026 Living Wealth 365. All rights reserved.',
    disclaimer:
      'ข้อมูลและบทความในเว็บไซต์นี้จัดทำขึ้นเพื่อให้ความรู้และเป็นแนวทางในการวางแผนเบื้องต้นเท่านั้น ไม่ถือเป็นการให้คำปรึกษาทางกฎหมายหรือการลงทุนโดยตรง',
  },
};

// Grouped metadata for Admin Feature Visibility toggles (matching Navbar menu structure)
export const FEATURE_VISIBILITY_GROUPS = [
  {
    id: 'articles',
    title: 'หมวดบทความ',
    subtitle: 'เมนู "บทความ" และหน้าเนื้อหาที่เกี่ยวข้อง',
    iconName: 'BookOpen',
    items: [
      {
        key: 'journalEnabled',
        label: 'บทความ & วารสารความคิด',
        pathHint: '/journal',
        mode: 'hide',
        description: 'ซ่อนเมนูบทความ, หน้าวารสาร และส่วนบทความบนหน้าแรกจากผู้ใช้ทั่วไป',
      },
      {
        key: 'lifeMapEnabled',
        label: 'สมดุลชีวิต 6 มิติ (Life Map)',
        pathHint: '/life',
        mode: 'hide',
        description: 'ซ่อนเมนู การ์ด และหน้าสมดุลชีวิต 6 มิติ (Life Map) จากผู้ใช้ทั่วไป',
      },
      {
        key: 'wellbeingEnabled',
        label: 'สุขภาพ & โลกภายใน',
        pathHint: '/wellbeing, /inner-life',
        mode: 'hide',
        description: 'ซ่อนเมนูและหน้าสุขภาพระดับเซลล์ / ความสงบภายในจากผู้ใช้ทั่วไป',
      },
    ],
  },
  {
    id: 'tools',
    title: 'หมวดเครื่องมือ',
    subtitle: 'เมนู "เครื่องมือ" และเครื่องคำนวณการเงิน-ภาษี',
    iconName: 'Calculator',
    items: [
      {
        key: 'toolsEnabled',
        label: 'ศูนย์รวมเครื่องมือทั้งหมด',
        pathHint: '/tools',
        mode: 'hide',
        description: 'ซ่อนหน้าศูนย์รวมเครื่องมือและแถบทดลองคำนวณหน้าแรกจากผู้ใช้ทั่วไป',
      },
      {
        key: 'retirementToolEnabled',
        label: 'คำนวณงบและแผนเกษียณ',
        pathHint: '/tools/retirement-budget',
        mode: 'hide',
        description: 'ซ่อนเมนู การ์ด และหน้าคำนวณงบหลังเกษียณจากผู้ใช้ทั่วไป',
      },
      {
        key: 'taxToolEnabled',
        label: 'คำนวณภาษี',
        pathHint: '/tax',
        mode: 'hide',
        description: 'ซ่อนเมนู การ์ด และหน้าคำนวณภาษี จากผู้ใช้ทั่วไป',
      },
      {
        key: 'personalityToolEnabled',
        label: 'แบบประเมินบุคลิกภาพเชิงจิตวิทยา (Big Five)',
        pathHint: '/wellbeing#personality',
        mode: 'hide',
        description: 'ซ่อนหรือเปิดส่วนแบบประเมินบุคลิกภาพบนหน้าสุขภาพและอายุวัฒนะอิสระจากเนื้อหาอื่น',
      },
    ],
  },
  {
    id: 'products-services',
    title: 'หมวดสินค้า & บริการ',
    subtitle: 'เมนู "สินค้า & บริการ", ประกัน และตะกร้าสินค้า',
    iconName: 'Sparkles',
    items: [
      {
        key: 'wealthEnabled',
        label: 'ประกันชีวิต & สุขภาพ AIA',
        pathHint: '/wealth',
        mode: 'hide',
        description: 'ซ่อนเมนูและหน้าแผนประกันชีวิต/สุขภาพ AIA จากผู้ใช้ทั่วไป',
      },
      {
        key: 'nonLifeEnabled',
        label: 'ประกันวินาศภัย & ทรัพย์สิน',
        pathHint: '/non-life',
        mode: 'hide',
        description: 'ซ่อนเมนู ลิงก์หน้าแรก และหน้าประกันวินาศภัยจากผู้ใช้ทั่วไป',
      },
      {
        key: 'earthEnergyEnabled',
        label: 'แร่ธาตุธรรมชาติ, รายการโปรด & ตะกร้าสินค้า',
        pathHint: '/earth-energy, /account/cart',
        mode: 'hide',
        description: 'ซ่อนเมนูแร่ธาตุ ไอคอนตะกร้า/หัวใจ และหน้าสินค้าจากผู้ใช้ทั่วไป',
      },
    ],
  },
  {
    id: 'main-pages',
    title: 'หมวดกิจกรรม & หน้าหลักอื่น ๆ',
    subtitle: 'เมนูเดี่ยวบนแถบนำทางหลัก (เวิร์กชอป และ เกี่ยวกับเรา)',
    iconName: 'Presentation',
    items: [
      {
        key: 'workshopsEnabled',
        label: 'เวิร์กชอป & กิจกรรม',
        pathHint: '/workshops',
        mode: 'hide',
        description: 'ซ่อนเมนู ปุ่ม Hero และส่วนเวิร์กชอปบนหน้าแรกจากผู้ใช้ทั่วไป',
      },
      {
        key: 'aboutEnabled',
        label: 'เกี่ยวกับเรา & นัดหมายสนทนา',
        pathHint: '/about',
        mode: 'hide',
        description: 'ซ่อนเมนูและหน้าเกี่ยวกับเราจากผู้ใช้ทั่วไป',
      },
    ],
  },
];

// Flat list derived from groups for FeatureGate lookups
export const FEATURE_VISIBILITY_ITEMS = FEATURE_VISIBILITY_GROUPS.flatMap((g) => g.items);

// Single source of truth for reading feature visibility flags with safe default fallback
export function isFeatureEnabled(content, key) {
  const val = content?.features?.[key];
  if (typeof val === 'boolean') return val;
  return DEFAULT_SITE_CONTENT.features[key] !== false;
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// Deep merge helper (prototype-pollution safe)
export function deepMerge(target, source) {
  const output = { ...target };
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach((key) => {
      if (UNSAFE_KEYS.has(key)) return;
      if (isObject(source[key])) {
        if (!Object.prototype.hasOwnProperty.call(target, key)) {
          output[key] = deepMerge({}, source[key]);
        } else {
          output[key] = deepMerge(target[key], source[key]);
        }
      } else {
        output[key] = source[key];
      }
    });
  }
  return output;
}

export function isObject(item) {
  return item && typeof item === 'object' && !Array.isArray(item);
}

// Deep get helper with dot-notation
export function getByPath(obj, path, fallback = '') {
  if (!obj || !path) return fallback;
  const parts = path.split('.');
  let curr = obj;
  for (const part of parts) {
    if (curr === undefined || curr === null) return fallback;
    curr = curr[part];
  }
  return curr !== undefined && curr !== null ? curr : fallback;
}

// Deep set helper returning a cloned updated object
export function setByPath(obj, path, value) {
  const parts = path.split('.');
  if (parts.some((p) => UNSAFE_KEYS.has(p))) return obj || {};
  const clone = JSON.parse(JSON.stringify(obj || {}));
  let curr = clone;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!curr[part] || typeof curr[part] !== 'object') {
      curr[part] = {};
    }
    curr = curr[part];
  }
  curr[parts[parts.length - 1]] = value;
  return clone;
}

// Deep delete helper returning a cloned object without the specified dot-path
export function deleteByPath(obj, path) {
  if (!obj || !path) return obj || {};
  const parts = path.split('.');
  if (parts.some((p) => UNSAFE_KEYS.has(p))) return obj;
  const clone = JSON.parse(JSON.stringify(obj));
  let curr = clone;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!curr[part] || typeof curr[part] !== 'object') return clone;
    curr = curr[part];
  }
  delete curr[parts[parts.length - 1]];
  return clone;
}

// Extract only keys that differ from DEFAULT_SITE_CONTENT (sparse override JSON for DB)
export function extractOverrides(current, defaults = DEFAULT_SITE_CONTENT) {
  if (!isObject(current)) return {};
  const diff = {};
  for (const key of Object.keys(current)) {
    const curVal = current[key];
    const defVal = isObject(defaults) ? defaults[key] : undefined;
    if (isObject(curVal)) {
      const nested = extractOverrides(curVal, isObject(defVal) ? defVal : {});
      if (Object.keys(nested).length > 0) {
        diff[key] = nested;
      }
    } else if (curVal !== defVal && curVal !== undefined) {
      diff[key] = curVal;
    }
  }
  return diff;
}
