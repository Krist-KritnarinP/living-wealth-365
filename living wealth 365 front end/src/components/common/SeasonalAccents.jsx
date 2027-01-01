import { useSiteCustomizer } from '../../context/SiteCustomizerContext';

/**
 * SeasonalLogoBadge — Tiny festive accent perched cleanly on the brand logo corner.
 */
export function SeasonalLogoBadge() {
  const { content } = useSiteCustomizer();
  const theme = content?.seasonal?.theme || 'NONE';
  const showAccents = content?.seasonal?.showAccents !== false;
  if (!showAccents || theme === 'NONE') return null;

  if (theme === 'CHRISTMAS') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 36 32"
        className="w-6 h-6 sm:w-7 sm:h-7 absolute -top-2.5 -left-2 pointer-events-none drop-shadow-xs -rotate-12"
      >
        <path d="M6 23 C8 10, 19 4, 30 9 C24 12, 22 18, 22 23 Z" fill="#B62B1C" />
        <rect x="4" y="21" width="20" height="5.5" rx="2.75" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
        <circle cx="30.5" cy="9.5" r="3.4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
      </svg>
    );
  }

  if (theme === 'CHINESE_NEW_YEAR') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 28 36"
        className="w-5 h-6 sm:w-6 sm:h-7 absolute -top-2 -left-2 pointer-events-none drop-shadow-xs"
      >
        <line x1="14" y1="1" x2="14" y2="6" stroke="#FFB53B" strokeWidth="1.6" />
        <rect x="10" y="6" width="8" height="2.6" rx="1" fill="#FFB53B" />
        <ellipse cx="14" cy="16" rx="9" ry="8" fill="#B62B1C" />
        <ellipse cx="14" cy="16" rx="4.5" ry="7.8" fill="none" stroke="#FFB53B" strokeWidth="1" opacity="0.8" />
        <rect x="10" y="23.5" width="8" height="2.5" rx="1" fill="#FFB53B" />
        <line x1="14" y1="26" x2="14" y2="33" stroke="#FFB53B" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (theme === 'HALLOWEEN') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 36 32"
        className="w-6 h-6 sm:w-7 sm:h-7 absolute -top-2.5 -left-2 pointer-events-none drop-shadow-xs -rotate-12"
      >
        {/* Cozy Navy & Gold Witch Hat */}
        <path d="M9 22 L17 4 L25 22 Z" fill="#023E8D" />
        <ellipse cx="17" cy="22.5" rx="13" ry="3.5" fill="#023E8D" />
        <path d="M11.5 18.5 L22.5 18.5" stroke="#FFB53B" strokeWidth="2.8" strokeLinecap="round" />
        <rect x="15.2" y="16.8" width="3.6" height="3.4" rx="0.6" fill="#EA580C" />
      </svg>
    );
  }

  if (theme === 'SONGKRAN') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="w-6 h-6 sm:w-7 sm:h-7 absolute -top-2 -left-2 pointer-events-none drop-shadow-xs"
      >
        {/* Thai Jasmine Blossom & Sparkling Water Drop */}
        <circle cx="15" cy="9" r="3.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6" />
        <circle cx="20" cy="13" r="3.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6" />
        <circle cx="18" cy="19" r="3.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6" />
        <circle cx="12" cy="19" r="3.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6" />
        <circle cx="10" cy="13" r="3.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6" />
        <circle cx="15" cy="14.5" r="2.6" fill="#FFB53B" />
        <path d="M26 5 Q29 10 26 12 Q23 10 26 5 Z" fill="#38BDF8" />
      </svg>
    );
  }

  if (theme === 'NEW_YEAR_2027') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 32 32"
        className="w-6 h-6 sm:w-7 sm:h-7 absolute -top-2.5 -left-2 pointer-events-none drop-shadow-xs"
      >
        {/* Champagne Gold & Crimson Firework Burst */}
        <g strokeLinecap="round" strokeWidth="1.9">
          <line x1="16" y1="3" x2="16" y2="9" stroke="#FFB53B" />
          <line x1="16" y1="23" x2="16" y2="29" stroke="#FFB53B" />
          <line x1="3" y1="16" x2="9" y2="16" stroke="#FFB53B" />
          <line x1="23" y1="16" x2="29" y2="16" stroke="#FFB53B" />
          <line x1="7" y1="7" x2="11.5" y2="11.5" stroke="#B62B1C" />
          <line x1="25" y1="7" x2="20.5" y2="11.5" stroke="#023E8D" />
          <line x1="7" y1="25" x2="11.5" y2="20.5" stroke="#023E8D" />
          <line x1="25" y1="25" x2="20.5" y2="20.5" stroke="#B62B1C" />
        </g>
        <circle cx="16" cy="16" r="3" fill="#FFB53B" stroke="#FFFFFF" strokeWidth="1" />
        <circle cx="25.5" cy="6.5" r="1.5" fill="#FFB53B" />
      </svg>
    );
  }

  return null;
}

/**
 * SeasonalButtonCap — Delicate festive cap resting on the primary Hero CTA button.
 */
export function SeasonalButtonCap() {
  const { content } = useSiteCustomizer();
  const theme = content?.seasonal?.theme || 'NONE';
  const showAccents = content?.seasonal?.showAccents !== false;
  if (!showAccents || theme === 'NONE') return null;

  if (theme === 'CHRISTMAS') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 120 18"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -top-1.5 left-4 right-4 h-3.5 w-[calc(100%-2rem)] drop-shadow-xs"
      >
        <path
          d="M2 10 C12 2, 26 2, 36 8 C46 13, 56 3, 68 7 C80 11, 92 2, 104 7 C110 10, 115 9, 118 10 C116 14, 108 15, 102 12 C94 9, 86 15, 76 13 C66 11, 56 16, 44 12 C34 9, 24 15, 14 13 C8 12, 4 12, 2 10 Z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
      </svg>
    );
  }

  if (theme === 'CHINESE_NEW_YEAR') {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#FFB53B] border-2 border-[#B62B1C] flex items-center justify-center text-[10px] font-black text-[#B62B1C] shadow-xs"
      >
        福
      </span>
    );
  }

  if (theme === 'HALLOWEEN') {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#EA580C] border-2 border-[#FFB53B] flex items-center justify-center text-[10px] font-black text-white shadow-xs"
      >
        ★
      </span>
    );
  }

  if (theme === 'SONGKRAN') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="pointer-events-none absolute -top-2 -right-1.5 w-5 h-5 drop-shadow-xs"
      >
        <path d="M12 2 Q20 12 12 20 Q4 12 12 2 Z" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }

  if (theme === 'NEW_YEAR_2027') {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-[#023E8D] border border-[#FFB53B] text-[9px] font-black tracking-wider text-[#FFB53B] shadow-xs leading-none"
      >
        2027
      </span>
    );
  }

  return null;
}

const FOOTER_BANNERS = {
  CHRISTMAS: {
    img: '/seasonal/perch-santa.png',
    boxClass: 'bg-[#B62B1C]/8 border-[#B62B1C]/20',
    title: 'Merry Christmas & Happy Holidays',
    body: 'ขอให้เทศกาลแห่งความสุขนี้เต็มไปด้วยสุขภาพที่ดี ความอบอุ่น และความมั่นคงทางการเงินจาก ทีมงาน Living Wealth 365',
  },
  CHINESE_NEW_YEAR: {
    img: '/seasonal/perch-dragon.png',
    boxClass: 'bg-[#B62B1C]/8 border-[#FFB53B]/45',
    title: 'ซินเจียยู่อี่ ซินนี้ฮวดไช้ • Happy Chinese New Year',
    body: 'ขอให้ปีใหม่จีนนี้มั่งคั่ง ร่ำรวย สุขภาพแข็งแรง และสมปรารถนาทุกประการจาก ทีมงาน Living Wealth 365',
  },
  HALLOWEEN: {
    img: '/seasonal/perch-pumpkin.png',
    boxClass: 'bg-[#EA580C]/8 border-[#FFB53B]/40',
    title: 'Happy Halloween • อุ่นใจไร้เรื่องน่ากังวล',
    body: 'เตรียมแผนความคุ้มครองและการเงินไว้ล่วงหน้า เพื่อให้ทุกวันของคุณและครอบครัวสบายใจไร้กังวล จาก ทีมงาน Living Wealth 365',
  },
  SONGKRAN: {
    img: '/seasonal/perch-songkran.png',
    boxClass: 'bg-[#38BDF8]/10 border-[#023E8D]/20',
    title: 'สุขสันต์วันสงกรานต์ • สวัสดีปีใหม่ไทย',
    body: 'ขอให้เย็นกาย สบายใจ สุขภาพแข็งแรง และมั่งคั่งยั่งยืนตลอดปีใหม่ไทยนี้ จาก ทีมงาน Living Wealth 365',
  },
  NEW_YEAR_2027: {
    img: '/seasonal/perch-goat-2027.png',
    boxClass: 'bg-[#FFB53B]/12 border-[#FFB53B]/45',
    title: 'สวัสดีปีใหม่ 2027 • ปีมะแมแห่งความมั่งคั่งและสมดุล',
    body: 'ขอให้ปี 2570 นี้เป็นปีที่สุขภาพแข็งแรง การเงินมั่นคง และมีความสุขกับทุกช่วงเวลาสำคัญของชีวิต จาก ทีมงาน Living Wealth 365',
  },
};

/**
 * SeasonalFooterBanner — Charming, non-intrusive festive greeting & studio illustration
 * sitting cleanly at the top of the Footer.
 */
export function SeasonalFooterBanner() {
  const { content } = useSiteCustomizer();
  const theme = content?.seasonal?.theme || 'NONE';
  const showAccents = content?.seasonal?.showAccents !== false;
  if (!showAccents || !FOOTER_BANNERS[theme]) return null;

  const banner = FOOTER_BANNERS[theme];

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-6">
      <div className={`rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 ${banner.boxClass}`}>
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={banner.img}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-12 h-auto shrink-0 drop-shadow-xs select-none"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold text-primary leading-snug">{banner.title}</div>
            <p className="text-xs sm:text-sm text-base-content/75 leading-snug">{banner.body}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
