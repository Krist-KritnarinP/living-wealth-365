import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Presentation,
  Clock,
} from 'lucide-react';
import { workshopsApi } from '../../api';
import { ROUTES } from '../../constants/routes';
import FramedImage from '../common/FramedImage';
import EditableText from '../common/EditableText';

const AUTO_PLAY_MS = 5000;
const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1552664730-d307ca884978?w=900&auto=format&fit=crop&q=80';

function getWorkshopCover(ws) {
  if (!ws) return FALLBACK_COVER;
  if (typeof ws.imageUrl === 'string' && ws.imageUrl.trim()) {
    return ws.imageUrl.trim();
  }
  if (Array.isArray(ws.slides) && ws.slides.length > 0) {
    for (const item of ws.slides) {
      const url = typeof item === 'string' ? item.trim() : item?.url?.trim();
      if (url) return url;
    }
  }
  return FALLBACK_COVER;
}

export default function HomeWorkshopsSpotlight({ workshopsEnabled, isAdmin }) {
  const canShowWorkshops = Boolean(workshopsEnabled || isAdmin);
  const [workshops, setWorkshops] = useState([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const loadingWorkshops = canShowWorkshops && !hasLoaded;

  useEffect(() => {
    if (!canShowWorkshops) return undefined;
    let active = true;
    const loadWorkshops = async () => {
      try {
        const data = await workshopsApi.getAll();
        if (!active) return;
        const list = Array.isArray(data)
          ? data.filter((ws) => ws.isActive !== false)
          : [];
        setWorkshops(list);
      } catch {
        if (active) setWorkshops([]);
      } finally {
        if (active) setHasLoaded(true);
      }
    };
    loadWorkshops();
    return () => {
      active = false;
    };
  }, [canShowWorkshops]);

  const total = workshops.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;

  useEffect(() => {
    if (total <= 1 || isPaused) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_PLAY_MS);
    return () => clearInterval(timer);
  }, [total, isPaused]);

  if (!workshopsEnabled && !isAdmin) return null;

  const activeWs = workshops[safeIndex];
  const coverUrl = getWorkshopCover(activeWs);
  const detailPath = activeWs
    ? ROUTES.WORKSHOP_DETAIL(activeWs.slug || activeWs.id)
    : ROUTES.WORKSHOPS;

  const goPrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section
      id="home-workshops"
      aria-labelledby="home-workshops-spotlight"
      className="home-scroll-stage w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24"
    >
      <div className="w-full rounded-3xl zen-surface p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left 7 Cols: Editorial Copy */}
        <div className="lg:col-span-7 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-secondary">
            <Presentation className="w-4 h-4" aria-hidden="true" />
            <EditableText
              fieldKey="home.offerings.workshops.badge"
              label="ป้ายหมวดเวิร์กชอป"
              fallback="เวิร์กชอปองค์กร & กลุ่มเล็ก"
            />
            {!workshopsEnabled && isAdmin && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[10px] font-black">
                ซ่อนจาก User
              </span>
            )}
          </div>
          <h2
            id="home-workshops-spotlight"
            className="editorial-display text-2xl sm:text-3xl font-bold text-primary"
          >
            <EditableText
              fieldKey="home.offerings.workshops.title"
              label="หัวข้อหมวดเวิร์กชอป"
              fallback="เวิร์กชอป & ประสบการณ์ลงมือทำจริง"
            />
          </h2>
          <p className="text-sm sm:text-base text-base-content/80 leading-relaxed max-w-2xl">
            <EditableText
              fieldKey="home.offerings.workshops.desc"
              label="คำอธิบายหมวดเวิร์กชอป"
              multiline
              fallback="กิจกรรมเชิงปฏิบัติการที่ผสานการออกแบบหินมงคล การดูแลสุขภาพใจ และการวางแผนชีวิต-การเงิน มีทั้งรูปแบบองค์กรและกลุ่มเล็ก พร้อมดูรายละเอียดกระบวนการและเสียงตอบรับจากผู้เข้าร่วมจริง"
            />
          </p>
          <Link
            to={ROUTES.WORKSHOPS}
            className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-primary hover:text-secondary transition-colors pt-1"
          >
            <EditableText
              fieldKey="home.offerings.workshops.cta"
              label="ปุ่มดูเวิร์กชอป"
              fallback="ดูหลักสูตรเวิร์กชอปและรีวิว"
              maxLengthHint={30}
            />
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Right 5 Cols: Live Database Workshop Slideshow */}
        <div
          className="lg:col-span-5 space-y-3 min-w-0"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <div className="relative rounded-2xl overflow-hidden bg-base-100/80 shadow-sm border border-base-300/60 group">
            <Link
              to={detailPath}
              className="block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={
                activeWs
                  ? `ดูรายละเอียดเวิร์กชอป: ${activeWs.title}`
                  : 'ดูหลักสูตรเวิร์กชอปทั้งหมด'
              }
            >
              {/* Image viewport: fixed aspect-4/3 skeleton while loading to eliminate CLS & Unsplash flash */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-linear-to-br from-primary/6 via-base-200/70 to-secondary/8 flex items-center justify-center">
                {loadingWorkshops ? (
                  <div className="w-full h-full lw-skel" aria-hidden="true" />
                ) : (
                  <FramedImage
                    key={activeWs?.id || activeWs?.slug || safeIndex}
                    src={coverUrl}
                    alt={activeWs?.title || 'บรรยากาศเวิร์กชอป Living Wealth 365'}
                    className="relative z-10 max-w-full max-h-full w-full h-full p-2 animate-fade-in"
                    style={{ objectFit: 'contain', transform: 'none' }}
                  />
                )}
              </div>

              {/* Clean info footer below image (never covers poster text) */}
              {loadingWorkshops ? (
                <div className="p-3.5 sm:p-4 bg-base-100/95 border-t border-base-300/50 space-y-2">
                  <div className="h-4 w-1/3 rounded-full lw-skel" />
                  <div className="h-5 w-3/4 rounded-lg lw-skel" />
                </div>
              ) : activeWs ? (
                <div className="p-3.5 sm:p-4 bg-base-100/95 border-t border-base-300/50 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                    {activeWs.trackLabel && (
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        {activeWs.trackLabel}
                      </span>
                    )}
                    {activeWs.duration && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-base-200 text-base-content/75">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {activeWs.duration}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm sm:text-base font-bold leading-snug line-clamp-1 text-primary group-hover:text-secondary transition-colors">
                      {activeWs.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-secondary shrink-0 group-hover:translate-x-0.5 transition-transform">
                      <span>ดูรายละเอียด</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              ) : null}
            </Link>

            {/* Prev / Next Controls */}
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="เวิร์กชอปก่อนหน้า"
                  className="absolute left-2.5 top-[40%] -translate-y-1/2 w-8 h-8 rounded-full bg-base-100/90 hover:bg-base-100 text-primary shadow-md flex items-center justify-center transition-colors cursor-pointer z-20"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="เวิร์กชอปถัดไป"
                  className="absolute right-2.5 top-[40%] -translate-y-1/2 w-8 h-8 rounded-full bg-base-100/90 hover:bg-base-100 text-primary shadow-md flex items-center justify-center transition-colors cursor-pointer z-20"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-white text-[11px] font-bold pointer-events-none z-20">
                  {safeIndex + 1} / {total}
                </span>
              </>
            )}
          </div>

          {/* Slide Dots */}
          {total > 1 && (
            <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="เลือกเวิร์กชอป">
              {workshops.map((ws, idx) => (
                <button
                  key={ws.id || ws.slug || idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeIndex}
                  aria-label={ws.title || `เวิร์กชอปที่ ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex
                      ? 'w-6 bg-primary'
                      : 'w-2 bg-base-content/25 hover:bg-base-content/45'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
