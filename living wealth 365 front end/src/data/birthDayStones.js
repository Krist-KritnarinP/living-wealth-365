import { Flame, Droplets, Wind, Crown, Gem, Coins } from 'lucide-react';

// ข้อมูลมงคล 7 วัน พร้อมชุดสีออร่า, เอฟเฟกต์แสง, และคริสตัลอัญมณีคู่บารมี
export const DAYS_DATA = [
  {
    day: 'วันอาทิตย์',
    shortName: 'อาทิตย์',
    solarSymbol: '☀️',
    color: 'สีแดงทับทิม / สีทองคำ',
    colorDots: ['#EF4444', '#F59E0B'],
    element: 'ธาตุไฟ & ธาตุทอง',
    elementIcon: Flame,
    recommendedStone: 'หินไหมทอง & ทับทิม (Golden Rutilated Quartz)',
    stoneSubtitle: 'ราชาแห่งความมั่งคั่ง & สุริยะบารมี',
    stoneId: 'prod-4',
    power: 'เสริมอำนาจวาสนา ดึงดูดกระแสโชคลาภเงินทองไหลมาเทมาตลอด 365 วัน เหมาะกับเจ้าของกิจการและผู้นำ',
    auraTheme: {
      name: 'ruby-gold',
      primaryGlow: 'rgba(239, 68, 68, 0.4)',
      backdropGradient: 'from-red-500/25 via-amber-500/20 to-transparent',
      cardBgGradient:
        'bg-linear-to-br from-red-500/15 via-amber-500/10 to-rose-950/10 dark:from-red-950/50 dark:via-amber-950/30 dark:to-stone-950',
      btnActive:
        'bg-linear-to-r from-red-600 via-rose-500 to-amber-500 text-white shadow-lg shadow-red-500/40 ring-2 ring-amber-300 scale-105',
      btnInactive: 'hover:border-red-400 hover:text-red-500 hover:shadow-md hover:shadow-red-500/20',
      cardBorder: 'border-red-500/40 shadow-2xl shadow-red-500/20',
      badgeClass:
        'bg-linear-to-r from-red-500/20 to-amber-500/20 text-red-600 dark:text-red-300 border-red-500/30',
      gemOrbGradient:
        'radial-gradient(circle at 35% 35%, #FEF08A 0%, #F59E0B 35%, #DC2626 75%, #7F1D1D 100%)',
      gemInnerLight: '#FEF08A',
      ctaGradient:
        'bg-linear-to-r from-red-600 via-amber-500 to-rose-600 shadow-xl shadow-red-500/40 text-white hover:shadow-red-500/60',
      textAccent: 'text-red-500',
      haloRing: 'border-amber-400/50',
    },
  },
  {
    day: 'วันจันทร์',
    shortName: 'จันทร์',
    solarSymbol: '🌙',
    color: 'สีเหลืองนวลมุก / สีแชมเปญโกลด์',
    colorDots: ['#FDE047', '#D97706'],
    element: 'ธาตุดิน & ธาตุทองอ่อน',
    elementIcon: Coins,
    recommendedStone: 'หินไทเกอร์อาย (Tiger Eye) & ซิทริน',
    stoneSubtitle: 'หินแห่งความกล้าหาญ & ความมั่นคงทางการเงิน',
    stoneId: 'prod-1',
    power: 'เสริมความมั่นคงทางใจ การตัดสินใจทางการเงินแม่นยำเด็ดขาด การงานราบรื่น และขจัดความลังเลสงสัย',
    auraTheme: {
      name: 'moon-amber',
      primaryGlow: 'rgba(245, 158, 11, 0.4)',
      backdropGradient: 'from-amber-400/25 via-yellow-300/20 to-transparent',
      cardBgGradient:
        'bg-linear-to-br from-amber-400/15 via-yellow-300/10 to-amber-950/10 dark:from-amber-950/50 dark:via-yellow-950/30 dark:to-stone-950',
      btnActive:
        'bg-linear-to-r from-amber-500 via-yellow-400 to-amber-600 text-stone-900 font-black shadow-lg shadow-amber-500/40 ring-2 ring-yellow-300 scale-105',
      btnInactive: 'hover:border-amber-400 hover:text-amber-600 hover:shadow-md hover:shadow-amber-500/20',
      cardBorder: 'border-amber-500/40 shadow-2xl shadow-amber-500/20',
      badgeClass:
        'bg-linear-to-r from-amber-500/20 to-yellow-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30',
      gemOrbGradient:
        'radial-gradient(circle at 35% 35%, #FFFBEB 0%, #F59E0B 40%, #B45309 75%, #451A03 100%)',
      gemInnerLight: '#FFFBEB',
      ctaGradient:
        'bg-linear-to-r from-amber-500 via-yellow-400 to-amber-600 shadow-xl shadow-amber-500/40 text-stone-950 font-black hover:shadow-amber-500/60',
      textAccent: 'text-amber-500',
      haloRing: 'border-yellow-300/60',
    },
  },
  {
    day: 'วันอังคาร',
    shortName: 'อังคาร',
    solarSymbol: '🌸',
    color: 'สีชมพูกุหลาบ / สีบานเย็นประกายเพชร',
    colorDots: ['#EC4899', '#DB2777'],
    element: 'ธาตุน้ำ & ธาตุทอง',
    elementIcon: Droplets,
    recommendedStone: 'หินโรสควอตซ์ (Rose Quartz) & มอร์แกไนต์',
    stoneSubtitle: 'อัญมณีแห่งเมตตามหานิยม & เสน่ห์เจรจาค้าขาย',
    stoneId: 'prod-2',
    power: 'เสริมเสน่ห์เมตตามหานิยม ผู้ใหญ่และลูกค้าเอ็นดู เจรจาปิดดีลธุรกิจราบรื่น ความสัมพันธ์มั่นคงเปี่ยมสุข',
    auraTheme: {
      name: 'rose-quartz',
      primaryGlow: 'rgba(236, 72, 153, 0.4)',
      backdropGradient: 'from-pink-500/25 via-rose-400/20 to-transparent',
      cardBgGradient:
        'bg-linear-to-br from-pink-500/15 via-rose-400/10 to-fuchsia-950/10 dark:from-pink-950/50 dark:via-rose-950/30 dark:to-stone-950',
      btnActive:
        'bg-linear-to-r from-pink-600 via-rose-500 to-fuchsia-600 text-white shadow-lg shadow-pink-500/40 ring-2 ring-pink-300 scale-105',
      btnInactive: 'hover:border-pink-400 hover:text-pink-500 hover:shadow-md hover:shadow-pink-500/20',
      cardBorder: 'border-pink-500/40 shadow-2xl shadow-pink-500/20',
      badgeClass:
        'bg-linear-to-r from-pink-500/20 to-rose-500/20 text-pink-700 dark:text-pink-300 border-pink-500/30',
      gemOrbGradient:
        'radial-gradient(circle at 35% 35%, #FDF2F8 0%, #F472B6 40%, #DB2777 75%, #831843 100%)',
      gemInnerLight: '#FDF2F8',
      ctaGradient:
        'bg-linear-to-r from-pink-600 via-rose-500 to-fuchsia-600 shadow-xl shadow-pink-500/40 text-white hover:shadow-pink-500/60',
      textAccent: 'text-pink-500',
      haloRing: 'border-pink-300/60',
    },
  },
  {
    day: 'วันพุธ (กลางวัน/กลางคืน)',
    shortName: 'พุธ',
    solarSymbol: '🌿',
    color: 'สีเขียวมรกตเหนี่ยวทรัพย์ / สีน้ำเงินหยก',
    colorDots: ['#10B981', '#059669'],
    element: 'ธาตุลม & ธาตุดิน',
    elementIcon: Wind,
    recommendedStone: 'หินมาลาไคต์ (Malachite) ลายมรกต',
    stoneSubtitle: 'หินคุ้มครองพ่อค้าแม่ค้า & ปิดการขายมหาศาล',
    stoneId: 'prod-6',
    power: 'เสริมการเจรจาค้าขาย ปิดการขายสำเร็จ ป้องกันการถูกเอารัดเอาเปรียบ ขจัดอุปสรรคและดูดทรัพย์สินไม่ขาดสาย',
    auraTheme: {
      name: 'emerald-jade',
      primaryGlow: 'rgba(16, 185, 129, 0.4)',
      backdropGradient: 'from-emerald-500/25 via-teal-400/20 to-transparent',
      cardBgGradient:
        'bg-linear-to-br from-emerald-500/15 via-teal-400/10 to-emerald-950/10 dark:from-emerald-950/50 dark:via-teal-950/30 dark:to-stone-950',
      btnActive:
        'bg-linear-to-r from-emerald-600 via-teal-500 to-green-600 text-white shadow-lg shadow-emerald-500/40 ring-2 ring-emerald-300 scale-105',
      btnInactive: 'hover:border-emerald-400 hover:text-emerald-500 hover:shadow-md hover:shadow-emerald-500/20',
      cardBorder: 'border-emerald-500/40 shadow-2xl shadow-emerald-500/20',
      badgeClass:
        'bg-linear-to-r from-emerald-500/20 to-teal-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      gemOrbGradient:
        'radial-gradient(circle at 35% 35%, #ECFDF5 0%, #10B981 40%, #065F46 75%, #022C22 100%)',
      gemInnerLight: '#ECFDF5',
      ctaGradient:
        'bg-linear-to-r from-emerald-600 via-teal-500 to-emerald-700 shadow-xl shadow-emerald-500/40 text-white hover:shadow-emerald-500/60',
      textAccent: 'text-emerald-500',
      haloRing: 'border-emerald-300/60',
    },
  },
  {
    day: 'วันพฤหัสบดี',
    shortName: 'พฤหัสบดี',
    solarSymbol: '👑',
    color: 'สีส้มแสดทองอำพัน / สีบุษราคัม',
    colorDots: ['#F97316', '#F59E0B'],
    element: 'ธาตุดิน & ธาตุทอง',
    elementIcon: Crown,
    recommendedStone: 'หินไหมทองจักรพรรดิ (Imperial Golden Quartz)',
    stoneSubtitle: 'ราชาโชค & สติปัญญาบารมีครูบาอาจารย์',
    stoneId: 'prod-4',
    power: 'เสริมสติปัญญา บารมีครูบาอาจารย์ ความมั่งคั่งยั่งยืน การเงินมั่นคง และความเจริญรุ่งเรืองในหน้าที่การงาน',
    auraTheme: {
      name: 'amber-imperial',
      primaryGlow: 'rgba(249, 115, 22, 0.4)',
      backdropGradient: 'from-orange-500/25 via-amber-400/20 to-transparent',
      cardBgGradient:
        'bg-linear-to-br from-orange-500/15 via-amber-400/10 to-amber-950/10 dark:from-orange-950/50 dark:via-amber-950/30 dark:to-stone-950',
      btnActive:
        'bg-linear-to-r from-orange-500 via-amber-500 to-yellow-500 text-white shadow-lg shadow-orange-500/40 ring-2 ring-orange-300 scale-105',
      btnInactive: 'hover:border-orange-400 hover:text-orange-500 hover:shadow-md hover:shadow-orange-500/20',
      cardBorder: 'border-orange-500/40 shadow-2xl shadow-orange-500/20',
      badgeClass:
        'bg-linear-to-r from-orange-500/20 to-amber-500/20 text-orange-700 dark:text-orange-300 border-orange-500/30',
      gemOrbGradient:
        'radial-gradient(circle at 35% 35%, #FFF7ED 0%, #F97316 40%, #C2410C 75%, #7C2D12 100%)',
      gemInnerLight: '#FFF7ED',
      ctaGradient:
        'bg-linear-to-r from-orange-500 via-amber-500 to-orange-600 shadow-xl shadow-orange-500/40 text-white hover:shadow-orange-500/60',
      textAccent: 'text-orange-500',
      haloRing: 'border-orange-300/60',
    },
  },
  {
    day: 'วันศุกร์',
    shortName: 'ศุกร์',
    solarSymbol: '💎',
    color: 'สีฟ้าครามไพลิน / สีน้ำทะเลสดใส',
    colorDots: ['#0EA5E9', '#3B82F6'],
    element: 'ธาตุน้ำบริสุทธิ์',
    elementIcon: Droplets,
    recommendedStone: 'หินลาพิส ลาซูลี & อความารีน (Lapis & Aquamarine)',
    stoneSubtitle: 'ไพลินเรียกทรัพย์ & จินตนาการสร้างความรวย',
    stoneId: 'prod-3',
    power: 'เสริมความคิดสร้างสรรค์ ความสุข ความรัก ทรัพย์สินงอกเงย ดึงดูดมิตรสหายที่ดีและโอกาสทางธุรกิจใหม่ๆ',
    auraTheme: {
      name: 'sapphire-ocean',
      primaryGlow: 'rgba(14, 165, 233, 0.4)',
      backdropGradient: 'from-sky-400/25 via-blue-500/20 to-transparent',
      cardBgGradient:
        'bg-linear-to-br from-sky-500/15 via-blue-400/10 to-indigo-950/10 dark:from-sky-950/50 dark:via-blue-950/30 dark:to-stone-950',
      btnActive:
        'bg-linear-to-r from-sky-500 via-blue-600 to-indigo-600 text-white shadow-lg shadow-sky-500/40 ring-2 ring-sky-300 scale-105',
      btnInactive: 'hover:border-sky-400 hover:text-sky-500 hover:shadow-md hover:shadow-sky-500/20',
      cardBorder: 'border-sky-500/40 shadow-2xl shadow-sky-500/20',
      badgeClass:
        'bg-linear-to-r from-sky-500/20 to-blue-500/20 text-sky-700 dark:text-sky-300 border-sky-500/30',
      gemOrbGradient:
        'radial-gradient(circle at 35% 35%, #F0F9FF 0%, #0284C7 40%, #1E40AF 75%, #0F172A 100%)',
      gemInnerLight: '#F0F9FF',
      ctaGradient:
        'bg-linear-to-r from-sky-500 via-blue-600 to-indigo-600 shadow-xl shadow-sky-500/40 text-white hover:shadow-sky-500/60',
      textAccent: 'text-sky-500',
      haloRing: 'border-sky-300/60',
    },
  },
  {
    day: 'วันเสาร์',
    shortName: 'เสาร์',
    solarSymbol: '🪐',
    color: 'สีม่วงอเมทิสต์ราชวงศ์ / สีดำประกายดาว',
    colorDots: ['#9333EA', '#6B21A8'],
    element: 'ธาตุไฟ & ธาตุลม',
    elementIcon: Gem,
    recommendedStone: 'หินอเมทิสต์ (Royal Amethyst Geode)',
    stoneSubtitle: 'พลังปกป้องคุ้มภัย & จิตวิญญาณแห่งความสงบสุข',
    stoneId: 'prod-5',
    power: 'เสริมพลังปกป้องคุ้มครอง จิตใจสงบนิ่ง ปัดเป่าอุปสรรค พลังลบ และโรคภัย เสริมสมาธิในการบริหารทรัพย์สินก้อนใหญ่',
    auraTheme: {
      name: 'amethyst-cosmic',
      primaryGlow: 'rgba(147, 51, 234, 0.4)',
      backdropGradient: 'from-purple-600/25 via-violet-500/20 to-transparent',
      cardBgGradient:
        'bg-linear-to-br from-purple-600/15 via-violet-500/10 to-indigo-950/10 dark:from-purple-950/50 dark:via-violet-950/30 dark:to-stone-950',
      btnActive:
        'bg-linear-to-r from-purple-600 via-violet-600 to-indigo-700 text-white shadow-lg shadow-purple-500/40 ring-2 ring-purple-300 scale-105',
      btnInactive: 'hover:border-purple-400 hover:text-purple-500 hover:shadow-md hover:shadow-purple-500/20',
      cardBorder: 'border-purple-500/40 shadow-2xl shadow-purple-500/20',
      badgeClass:
        'bg-linear-to-r from-purple-500/20 to-violet-500/20 text-purple-700 dark:text-purple-300 border-purple-500/30',
      gemOrbGradient:
        'radial-gradient(circle at 35% 35%, #FAF5FF 0%, #9333EA 40%, #581C87 75%, #2E1065 100%)',
      gemInnerLight: '#FAF5FF',
      ctaGradient:
        'bg-linear-to-r from-purple-600 via-violet-600 to-indigo-700 shadow-xl shadow-purple-500/40 text-white hover:shadow-purple-500/60',
      textAccent: 'text-purple-500',
      haloRing: 'border-purple-300/60',
    },
  },
];

export const DAY_NAMES_BY_INDEX = [
  'วันอาทิตย์',
  'วันจันทร์',
  'วันอังคาร',
  'วันพุธ (กลางวัน/กลางคืน)',
  'วันพฤหัสบดี',
  'วันศุกร์',
  'วันเสาร์',
];

export function getBirthDayName(birthDate) {
  if (!birthDate) return null;
  const date = new Date(birthDate);
  if (Number.isNaN(date.getTime())) return null;
  return DAY_NAMES_BY_INDEX[date.getDay()] || null;
}
