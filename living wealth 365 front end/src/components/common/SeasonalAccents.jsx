import { useSiteCustomizer } from '../../context/SiteCustomizerContext';

/**
 * SeasonalLogoBadge — Tiny festive accent perched cleanly on the brand logo corner.
 * - CHRISTMAS: Mini Santa hat tilted on the logo corner
 * - CHINESE_NEW_YEAR: Mini red & gold auspicious lantern beside the logo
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
        {/* Hat body */}
        <path d="M6 23 C8 10, 19 4, 30 9 C24 12, 22 18, 22 23 Z" fill="#B62B1C" />
        {/* White fur brim */}
        <rect x="4" y="21" width="20" height="5.5" rx="2.75" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.8" />
        {/* Pom-pom */}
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
        {/* Gold string & cap */}
        <line x1="14" y1="1" x2="14" y2="6" stroke="#FFB53B" strokeWidth="1.6" />
        <rect x="10" y="6" width="8" height="2.6" rx="1" fill="#FFB53B" />
        {/* Crimson lantern body */}
        <ellipse cx="14" cy="16" rx="9" ry="8" fill="#B62B1C" />
        <ellipse cx="14" cy="16" rx="4.5" ry="7.8" fill="none" stroke="#FFB53B" strokeWidth="1" opacity="0.8" />
        {/* Bottom gold cap & tassel */}
        <rect x="10" y="23.5" width="8" height="2.5" rx="1" fill="#FFB53B" />
        <line x1="14" y1="26" x2="14" y2="33" stroke="#FFB53B" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  return null;
}

/**
 * SeasonalButtonCap — Delicate festive cap resting on the primary Hero CTA button.
 * - CHRISTMAS: Soft curved snow cap perched along the top edge
 * - CHINESE_NEW_YEAR: Subtle warm gold auspicious sparkle accent on the button corner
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

  return null;
}

/**
 * SeasonalFooterBanner — Charming, non-intrusive festive greeting & mini character
 * sitting cleanly at the top of the Footer (never blocks mobile content or buttons).
 */
export function SeasonalFooterBanner() {
  const { content } = useSiteCustomizer();
  const theme = content?.seasonal?.theme || 'NONE';
  const showAccents = content?.seasonal?.showAccents !== false;
  if (!showAccents || theme === 'NONE') return null;

  if (theme === 'CHRISTMAS') {
    return (
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-6">
        <div className="rounded-2xl bg-[#B62B1C]/8 border border-[#B62B1C]/20 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* Cute Mini Santa Character SVG */}
            <svg aria-hidden="true" viewBox="0 0 44 44" className="w-10 h-10 shrink-0">
              {/* Hat */}
              <path d="M10 17 C13 6, 27 4, 34 12 C28 13, 27 16, 28 18 Z" fill="#B62B1C" />
              <circle cx="35" cy="12" r="3.2" fill="#FFFFFF" />
              <rect x="9" y="15.5" width="22" height="4.5" rx="2.2" fill="#FFFFFF" />
              {/* Face */}
              <circle cx="20" cy="24" r="8.5" fill="#FDE2C8" />
              {/* Eyes */}
              <circle cx="17" cy="22.5" r="1.2" fill="#18283B" />
              <circle cx="23" cy="22.5" r="1.2" fill="#18283B" />
              {/* Rosy nose */}
              <circle cx="20" cy="24.8" r="1.8" fill="#B62B1C" />
              {/* Fluffy Beard */}
              <path d="M11 26 C11 35, 16 39, 20 39 C24 39, 29 35, 29 26 C26 28, 23 27, 20 27.5 C17 27, 14 28, 11 26 Z" fill="#FFFFFF" />
            </svg>
            <div className="min-w-0">
              <div className="text-sm font-bold text-primary leading-snug">
                Merry Christmas &amp; Happy Holidays
              </div>
              <p className="text-xs sm:text-sm text-base-content/75 leading-snug">
                ขอให้เทศกาลแห่งความสุขนี้เต็มไปด้วยสุขภาพที่ดี ความอบอุ่น และความมั่นคงทางการเงินจาก Admin A &amp; Admin B
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (theme === 'CHINESE_NEW_YEAR') {
    return (
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-6">
        <div className="rounded-2xl bg-[#B62B1C]/8 border border-[#FFB53B]/45 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* Auspicious Red Lantern & Gold Ingot SVG */}
            <svg aria-hidden="true" viewBox="0 0 44 44" className="w-10 h-10 shrink-0">
              <line x1="22" y1="3" x2="22" y2="9" stroke="#FFB53B" strokeWidth="2" />
              <rect x="16" y="9" width="12" height="3" rx="1.5" fill="#FFB53B" />
              <ellipse cx="22" cy="21" rx="12" ry="10" fill="#B62B1C" />
              <ellipse cx="22" cy="21" rx="6" ry="9.8" fill="none" stroke="#FFB53B" strokeWidth="1.2" opacity="0.85" />
              <text x="22" y="25" textAnchor="middle" fill="#FFB53B" fontSize="11" fontWeight="bold">福</text>
              <rect x="16" y="30.5" width="12" height="3" rx="1.5" fill="#FFB53B" />
              <line x1="22" y1="33.5" x2="22" y2="41" stroke="#FFB53B" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div className="min-w-0">
              <div className="text-sm font-bold text-primary leading-snug">
                ซินเจียยู่อี่ ซินนี้ฮวดไช้ • Happy Chinese New Year
              </div>
              <p className="text-xs sm:text-sm text-base-content/75 leading-snug">
                ขอให้ปีใหม่จีนนี้มั่งคั่ง ร่ำรวย สุขภาพแข็งแรง และสมปรารถนาทุกประการจาก Admin A &amp; Admin B
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
