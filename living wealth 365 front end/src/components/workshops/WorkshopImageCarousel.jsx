import { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';
import FramedImage from '../common/FramedImage';

/**
 * Helper: build deduplicated gallery list from workshop.imageUrl + workshop.slides
 */
export function getWorkshopImages(workshop) {
  if (!workshop) return [];
  const raw = [];
  if (workshop.imageUrl && typeof workshop.imageUrl === 'string' && workshop.imageUrl.trim()) {
    raw.push(workshop.imageUrl.trim());
  }
  if (Array.isArray(workshop.slides)) {
    for (const item of workshop.slides) {
      const url = typeof item === 'string' ? item.trim() : item?.url?.trim();
      if (url && !raw.includes(url)) {
        raw.push(url);
      }
    }
  }
  return raw;
}

/**
 * Smooth horizontal Card Carousel for Workshop cover & poster gallery images.
 * Supports prev/next buttons, indicator dots, mobile touch swipe, and full-poster framing.
 */
export default function WorkshopImageCarousel({
  images = [],
  alt = 'Workshop preview',
  heightClass = 'aspect-[4/4.4] sm:aspect-[4/4.2]',
  fit = 'contain',
  onImageClick,
  topLeftBadge = null,
  bottomLeftBadges = null,
}) {
  const validImages = Array.isArray(images) ? images.filter(Boolean) : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef(null);

  const count = validImages.length;
  const safeIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;

  const goPrev = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const goTo = (idx, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setActiveIndex(idx);
  };

  const handleTouchStart = (e) => {
    if (count <= 1) return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (count <= 1 || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta > 0) {
        setActiveIndex((prev) => (prev + 1) % count);
      } else {
        setActiveIndex((prev) => (prev - 1 + count) % count);
      }
    }
  };

  if (count === 0) {
    return (
      <div
        className={`relative w-full ${heightClass} bg-base-200 flex items-center justify-center text-base-content/40 text-sm font-semibold`}
      >
        ยังไม่มีรูปภาพหลักสูตร
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden bg-base-200/80 select-none group`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Sliding Track */}
      <div
        className="flex w-full h-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${safeIndex * 100}%)` }}
      >
        {validImages.map((src, idx) => (
          <div
            key={`${src}-${idx}`}
            className="relative w-full h-full shrink-0 overflow-hidden flex items-center justify-center cursor-pointer"
            onClick={() => onImageClick?.(idx, src)}
          >
            {fit === 'contain' ? (
              <>
                {/* Soft ambient blurred backdrop so portrait posters fill the frame luxuriously */}
                <img
                  src={src}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35 pointer-events-none"
                />
                <img
                  src={src}
                  alt={`${alt} (${idx + 1}/${count})`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="relative z-10 w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </>
            ) : (
              <FramedImage
                src={src}
                alt={`${alt} (${idx + 1}/${count})`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
          </div>
        ))}
      </div>

      {/* Subtle gradient for overlay badge legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-black/45 to-transparent z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black/55 to-transparent z-10" />

      {/* Top-Left Badge Slot */}
      {topLeftBadge && (
        <div className="absolute top-3.5 left-3.5 z-20 flex flex-wrap gap-2 pointer-events-none">
          {topLeftBadge}
        </div>
      )}

      {/* Top-Right Image Counter Pill */}
      {count > 1 && (
        <div className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-bold shadow-xs pointer-events-none">
          <Images className="w-3.5 h-3.5 shrink-0" />
          <span>
            {safeIndex + 1} / {count}
          </span>
        </div>
      )}

      {/* Prev / Next Navigation Buttons */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="ภาพก่อนหน้า"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center shadow-md transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="ภาพถัดไป"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center shadow-md transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Bottom Bar: Badges + Indicator Dots */}
      <div className="absolute bottom-3.5 inset-x-3.5 z-20 flex items-end justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 pointer-events-none">{bottomLeftBadges}</div>

        {count > 1 && (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md"
            role="tablist"
            aria-label="เลือกดูภาพ"
          >
            {validImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                aria-label={`ภาพที่ ${idx + 1}`}
                onClick={(e) => goTo(idx, e)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex
                    ? 'w-5 bg-white'
                    : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
