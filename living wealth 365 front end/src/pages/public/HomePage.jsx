import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Presentation, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { isFeatureEnabled } from '../../constants/siteCustomizerDefaults';
import { ROUTES } from '../../constants/routes';
import EditableText from '../../components/common/EditableText';
import FramedImage from '../../components/common/FramedImage';
import { SeasonalButtonCap } from '../../components/common/SeasonalAccents';
import HeroLightMeshStage from '../../components/home/HeroLightMeshStage';
import AdvisoryStepRows from '../../components/home/AdvisoryStepRows';
import HomeEditorialOfferings from '../../components/home/HomeEditorialOfferings';
import HomeSoftConnect from '../../components/home/HomeSoftConnect';

export default function HomePage() {
  const { products, posts, insurancePlans = [], currentUser } = useAuth();
  const { content } = useSiteCustomizer();
  const isAdmin = currentUser?.role === 'ADMIN';
  const workshopsEnabled = isFeatureEnabled(content, 'workshopsEnabled');
  const toolsEnabled = isFeatureEnabled(content, 'toolsEnabled');
  const [selectedItem, setSelectedItem] = useState(null);
  const [leadNotes, setLeadNotes] = useState('');

  const activePlans = useMemo(
    () => insurancePlans.filter((p) => p.isActive !== false),
    [insurancePlans]
  );

  const heroImageUrl = content?.hero?.imageUrl?.trim() || '';
  const showHeroImageCard =
    content?.hero?.rightCardMode === 'IMAGE' && Boolean(heroImageUrl);
  const heroImageAspectClass =
    content?.hero?.imageSize === '16:9'
      ? 'aspect-[16/9]'
      : content?.hero?.imageSize === '4:5'
        ? 'aspect-[4/5]'
        : 'aspect-[4/3]';

  const handleSelectProduct = (prod) => {
    setSelectedItem(prod);
    setLeadNotes(`สนใจสอบถามข้อมูลแร่ธาตุ: ${prod.name}`);
    document.getElementById('talk-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full space-y-16 sm:space-y-20 lg:space-y-24 pb-8">
      {/* 1. OPEN FULL-BLEED INTERACTIVE REFRACTIVE LIGHT MESH HERO */}
      <HeroLightMeshStage className="pt-8 sm:pt-12 lg:pt-16 pb-10 sm:pb-14">
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
            {/* Left 7 Columns: Airy High-Contrast Editorial Headline & Single Clear Primary CTA */}
            <div className="lg:col-span-7 space-y-6 text-left min-w-0">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full lw-glass-pill text-xs sm:text-sm font-bold text-primary">
                <span className="w-2 h-2 rounded-full bg-secondary shrink-0" aria-hidden="true" />
                <EditableText
                  fieldKey="hero.badge"
                  label="Hero คำโปรยสั้น"
                  fallback="A Life Well Planned. A Life Well Lived."
                />
              </div>

              <h1 className="editorial-display text-4xl sm:text-5xl xl:text-6xl font-extrabold text-primary leading-[1.16] tracking-tight min-w-0">
                <EditableText
                  fieldKey="hero.titleLine1"
                  label="Hero หัวข้อ บรรทัด 1"
                  fallback="วันนี้... อะไรคือสิ่งที่คุณ"
                />{' '}
                <br className="hidden sm:inline" />
                <EditableText
                  fieldKey="hero.titleLine2"
                  label="Hero หัวข้อ บรรทัด 2 (เน้นสีทอง)"
                  fallback="อยากรักษาไว้มากที่สุด?"
                  className="text-secondary"
                />
              </h1>

              <p className="text-base sm:text-xl text-base-content/85 leading-relaxed max-w-2xl font-normal">
                <EditableText
                  fieldKey="hero.description"
                  label="Hero คำบรรยายหลัก"
                  multiline
                  fallback="ดูแลสุขภาพ เวลาที่อยู่กับคนที่รัก และความสบายใจทางการเงินไปพร้อมกัน โดย ทีมงาน Living Wealth 365"
                />
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href={toolsEnabled || isAdmin ? '#lifemap' : '#explore'}
                  className="relative btn btn-primary btn-lg rounded-full font-bold px-8 gap-2 text-base sm:text-lg shadow-sm overflow-visible"
                >
                  <SeasonalButtonCap />
                  <Compass className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <EditableText
                    fieldKey="hero.primaryBtnText"
                    label="ข้อความปุ่มหลัก Hero"
                    fallback="อ่านเรื่องราว & ทดลองวางแผน"
                  />
                </a>

                {(workshopsEnabled || isAdmin) && (
                  <Link
                    to={ROUTES.WORKSHOPS}
                    className="btn lw-glass-pill text-primary hover:bg-white/80 dark:hover:bg-white/10 btn-lg rounded-full font-bold px-7 gap-2 text-base sm:text-lg border"
                  >
                    <Presentation className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <EditableText
                      fieldKey="hero.secondaryBtnText"
                      label="ข้อความปุ่มรอง Hero"
                      fallback="สำรวจเวิร์กชอป"
                      maxLengthHint={24}
                    />
                  </Link>
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-6 text-sm font-medium text-base-content/80">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                  <EditableText
                    fieldKey="hero.trust1"
                    label="ข้อความความน่าเชื่อถือ 1"
                    fallback="วางแผนการเงิน & ประกัน AIA โดยที่ปรึกษาที่ได้รับอนุญาต"
                  />
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                  <EditableText
                    fieldKey="hero.trust2"
                    label="ข้อความความน่าเชื่อถือ 2"
                    fallback="เวิร์กชอปองค์กร & กลุ่มเล็ก • วิทยาศาสตร์แร่ธาตุ SiO₂"
                  />
                </span>
              </div>
            </div>

            {/* Right 5 Columns: Full-Bleed R2 Hero Image Card or 3-Step Advisory Rows */}
            <div className="lg:col-span-5 min-w-0">
              {showHeroImageCard ? (
                <div
                  className={`relative w-full ${heroImageAspectClass} rounded-[2rem] overflow-hidden shadow-lg border border-white/60 [[data-theme=zen-dark]_&]:border-white/10 bg-base-200/40`}
                >
                  <FramedImage
                    src={heroImageUrl}
                    alt="Living Wealth 365"
                    className="w-full h-full block"
                  />
                </div>
              ) : (
                <AdvisoryStepRows />
              )}
            </div>
          </div>
        </section>
      </HeroLightMeshStage>

      {/* 2. WORKSHOPS SPOTLIGHT (Swapped to first section below Hero) */}
      {(workshopsEnabled || isAdmin) && (
        <section
          aria-labelledby="home-workshops-spotlight"
          className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24"
        >
          <div className="w-full rounded-3xl zen-surface p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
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

            <div className="lg:col-span-5 rounded-2xl overflow-hidden aspect-16/10 bg-base-200/70">
              <img
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=900&auto=format&fit=crop&q=80"
                alt="บรรยากาศเวิร์กชอป Living Wealth 365"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* 3. SOFT EDITORIAL FLOW: Stories First -> Organic Discovery of Tools, Wealth & Minerals */}
      <HomeEditorialOfferings
        posts={posts}
        products={products}
        plans={activePlans}
        content={content}
        onSelectProduct={handleSelectProduct}
      />

      {/* 4. HUMAN CONNECTION & SOFT INVITATION */}
      <HomeSoftConnect
        content={content}
        selection={selectedItem}
        defaultInterest={
          selectedItem
            ? selectedItem.name
            : `Let's Talk กับ ${content?.brand?.teamName || 'ทีมงาน Living Wealth 365'}`
        }
        defaultNotes={leadNotes}
      />
    </div>
  );
}
