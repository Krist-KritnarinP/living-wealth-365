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
 * Edge-to-edge horizontal Card Carousel for Workshop cover & poster gallery images.
 * Supports prev/next buttons, indicator dots, optional thumbnail strip, touch swipe, and mouse drag.
 */
export default function WorkshopImageCarousel({
  images = [],
  alt = 'Workshop preview',
  heightClass = 'aspect-[9/10]',
  fit = 'cover',
  showThumbnails = false,
  onImageClick,
  topLeftBadge = null,
  bottomLeftBadges = null,
}) {
  const validImages = Array.isArray(images) ? images.filter(Boolean) : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [landscapeMap, setLandscapeMap] = useState({});
  const dragStartX = useRef(null);
  const didDrag = useRef(false);

  const handleImageLoad = (idx, e) => {
    const img = e.currentTarget;
    if (!img?.naturalWidth || !img?.naturalHeight) return;
    const isLandscape = img.naturalWidth / img.naturalHeight > 1.18;
    setLandscapeMap((prev) =>
      prev[idx] === isLandscape ? prev : { ...prev, [idx]: isLandscape }
    );
  };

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

  const startDrag = (clientX) => {
    if (count <= 1) return;
    dragStartX.current = clientX;
    didDrag.current = false;
  };

  const endDrag = (clientX) => {
    if (count <= 1 || dragStartX.current === null) return;
    const delta = dragStartX.current - clientX;
    dragStartX.current = null;
    if (Math.abs(delta) > 35) {
      didDrag.current = true;
      if (delta > 0) {
        setActiveIndex((prev) => (prev + 1) % count);
      } else {
        setActiveIndex((prev) => (prev - 1 + count) % count);
      }
    }
  };

  const handleSlideClick = (e, idx, src) => {
    if (didDrag.current) {
      e.preventDefault();
      e.stopPropagation();
      didDrag.current = false;
      return;
    }
    if (onImageClick) {
      e.stopPropagation();
      onImageClick(idx, src);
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
    <div className="w-full flex flex-col">
      <div
        className={`relative w-full ${heightClass} overflow-hidden bg-base-200 select-none group`}
        onTouchStart={(e) => startDrag(e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => endDrag(e.changedTouches[0]?.clientX ?? 0)}
        onMouseDown={(e) => startDrag(e.clientX)}
        onMouseUp={(e) => endDrag(e.clientX)}
        onMouseLeave={() => {
          dragStartX.current = null;
        }}
      >
        {/* Sliding Track */}
        <div
          className="flex w-full h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {validImages.map((src, idx) => {
            const useContain = fit === 'contain' || landscapeMap[idx];
            return (
              <div
                key={`${src}-${idx}`}
                className="relative w-full h-full shrink-0 overflow-hidden cursor-pointer flex items-center justify-center"
                onClick={(e) => handleSlideClick(e, idx, src)}
              >
                {useContain ? (
                  <>
                    <img
                      src={src}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45 pointer-events-none"
                    />
                    <img
                      src={src}
                      alt={`${alt} (${idx + 1}/${count})`}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      draggable={false}
                      onLoad={(e) => handleImageLoad(idx, e)}
                      className="relative z-10 w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </>
                ) : (
                  <img
                    src={src}
                    alt={`${alt} (${idx + 1}/${count})`}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    draggable={false}
                    onLoad={(e) => handleImageLoad(idx, e)}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
              </div>
            );
          })}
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
          <div className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-xs font-bold shadow-sm pointer-events-none">
            <Images className="w-3.5 h-3.5 shrink-0" />
            <span>
              {safeIndex + 1} / {count}
            </span>
          </div>
        )}

        {/* Prev / Next Navigation Buttons (larger & high-contrast for easy sliding) */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="ภาพก่อนหน้า"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-base-100/90 hover:bg-base-100 text-primary border border-base-300/80 backdrop-blur-md flex items-center justify-center shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="ภาพถัดไป"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-base-100/90 hover:bg-base-100 text-primary border border-base-300/80 backdrop-blur-md flex items-center justify-center shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Bottom Bar: Badges + Indicator Dots */}
        <div className="absolute bottom-3.5 inset-x-3.5 z-20 flex items-end justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 pointer-events-none">{bottomLeftBadges}</div>

          {count > 1 && (
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md"
              role="tablist"
              aria-label="เลือกดูภาพ"
              onClick={(e) => e.stopPropagation()}
            >
              {validImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIndex}
                  aria-label={`ภาพที่ ${idx + 1}`}
                  onClick={(e) => goTo(idx, e)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex
                      ? 'w-6 bg-white'
                      : 'w-2.5 bg-white/55 hover:bg-white/90'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Optional Thumbnail Strip for instant switching on Detail Page */}
      {showThumbnails && count > 1 && (
        <div
          className="flex items-center gap-2.5 p-3 bg-base-200/60 border-t border-base-300/60 overflow-x-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {validImages.map((src, idx) => (
            <button
              key={`thumb-${src}-${idx}`}
              type="button"
              onClick={(e) => goTo(idx, e)}
              aria-label={`ดูภาพที่ ${idx + 1}`}
              className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                idx === safeIndex
                  ? 'border-primary ring-2 ring-primary/30 scale-[1.03]'
                  : 'border-transparent opacity-65 hover:opacity-100'
              }`}
            >
              <img
                src={src}
                alt={`${alt} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
