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
  if (typeof ws.coverImageUrl === 'string' && ws.coverImageUrl.trim()) {
    return ws.coverImageUrl.trim();
  }
  if (Array.isArray(ws.galleryImages) && ws.galleryImages.length > 0) {
    const first = ws.galleryImages.find((u) => typeof u === 'string' && u.trim());
    if (first) return first.trim();
  }
  return FALLBACK_COVER;
}

export default function HomeWorkshopsSpotlight({ workshopsEnabled, isAdmin }) {
  const [workshops, setWorkshops] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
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
      }
    };
    loadWorkshops();
    return () => {
      active = false;
    };
  }, []);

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
      aria-labelledby="home-workshops-spotlight"
      className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24"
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
          <div className="relative rounded-2xl overflow-hidden aspect-16/10 bg-base-200/70 shadow-sm border border-base-300/50 group">
            <Link
              to={detailPath}
              className="block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={
                activeWs
                  ? `ดูรายละเอียดเวิร์กชอป: ${activeWs.title}`
                  : 'ดูหลักสูตรเวิร์กชอปทั้งหมด'
              }
            >
              <FramedImage
                key={activeWs?.id || activeWs?.slug || safeIndex}
                src={coverUrl}
                alt={activeWs?.title || 'บรรยากาศเวิร์กชอป Living Wealth 365'}
                className="w-full h-full transition-transform duration-500 group-hover:scale-103 animate-fade-in"
              />

              {/* Subtle bottom scrim for readable workshop title & detail CTA */}
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/45 to-transparent p-4 pt-10 text-white">
                {activeWs && (
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                      {activeWs.trackLabel && (
                        <span className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white">
                          {activeWs.trackLabel}
                        </span>
                      )}
                      {activeWs.duration && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 backdrop-blur-md text-white/90">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {activeWs.duration}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold leading-snug line-clamp-2 text-white">
                      {activeWs.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 group-hover:translate-x-0.5 transition-transform">
                      <span>คลิกดูรายละเอียด</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                )}
              </div>
            </Link>

            {/* Prev / Next Controls */}
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="เวิร์กชอปก่อนหน้า"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-base-100/85 hover:bg-base-100 text-primary shadow-md flex items-center justify-center transition-colors cursor-pointer z-10"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="เวิร์กชอปถัดไป"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-base-100/85 hover:bg-base-100 text-primary shadow-md flex items-center justify-center transition-colors cursor-pointer z-10"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-white text-[11px] font-bold pointer-events-none">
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
