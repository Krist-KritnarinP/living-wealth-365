import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Presentation, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { ROUTES } from '../../constants/routes';
import { resolveAssetUrl } from '../../api';
import EditableText from '../../components/common/EditableText';
import { SeasonalButtonCap } from '../../components/common/SeasonalAccents';
import HeroLightMeshStage from '../../components/home/HeroLightMeshStage';
import AdvisoryStepRows from '../../components/home/AdvisoryStepRows';
import HomeToolsStrip from '../../components/home/HomeToolsStrip';
import HomeEditorialOfferings from '../../components/home/HomeEditorialOfferings';
import HomeSoftConnect from '../../components/home/HomeSoftConnect';

export default function HomePage() {
  const { products, posts, insurancePlans = [] } = useAuth();
  const { content } = useSiteCustomizer();
  const [selectedItem, setSelectedItem] = useState(null);
  const [leadNotes, setLeadNotes] = useState('');

  const activePlans = useMemo(
    () => insurancePlans.filter((p) => p.isActive !== false),
    [insurancePlans]
  );

  const heroImageUrl = content?.hero?.imageUrl?.trim() || '';
  const showHeroImageCard =
    content?.hero?.rightCardMode === 'IMAGE' && Boolean(heroImageUrl);
  const hasHeroImageCaption = Boolean(
    content?.hero?.imageBadge?.trim() ||
      content?.hero?.imageTitle?.trim() ||
      content?.hero?.imageSubtitle?.trim()
  );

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
                  fallback="ดูแลสุขภาพ เวลาที่อยู่กับคนที่รัก และความสบายใจทางการเงินไปพร้อมกัน โดย Admin A & Admin B"
                />
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#lifemap"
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

                <Link
                  to={ROUTES.WORKSHOPS}
                  className="btn lw-glass-pill text-primary hover:bg-white/80 dark:hover:bg-white/10 btn-lg rounded-full font-bold px-7 gap-2 text-base sm:text-lg border"
                >
                  <Presentation className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>สำรวจเวิร์กชอป</span>
                </Link>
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

            {/* Right 5 Columns: Uploaded R2 Hero Image Card or 3-Step Advisory Rows */}
            <div className="lg:col-span-5 min-w-0">
              {showHeroImageCard ? (
                <div className="zen-surface liquid-glass-interactive rounded-[2rem] p-2.5 sm:p-3 overflow-hidden shadow-md">
                  <div className="relative overflow-hidden rounded-[1.5rem] bg-base-200/50">
                    <img
                      src={resolveAssetUrl(heroImageUrl)}
                      alt={content?.hero?.imageTitle?.trim() || 'Living Wealth 365 Hero'}
                      loading="eager"
                      fetchPriority="high"
                      className="w-full aspect-[4/3] sm:aspect-[16/11] object-cover block"
                    />
                  </div>
                  {hasHeroImageCaption && (
                    <div className="px-3.5 pt-3.5 pb-2 space-y-1">
                      {content?.hero?.imageBadge?.trim() && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary text-[11px] font-bold">
                          {content.hero.imageBadge}
                        </span>
                      )}
                      {content?.hero?.imageTitle?.trim() && (
                        <h2 className="text-base sm:text-lg font-extrabold text-primary leading-snug">
                          {content.hero.imageTitle}
                        </h2>
                      )}
                      {content?.hero?.imageSubtitle?.trim() && (
                        <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                          {content.hero.imageSubtitle}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <AdvisoryStepRows />
              )}
            </div>
          </div>
        </section>
      </HeroLightMeshStage>

      {/* 2. COMPACT QUICK TOOLS STRIP WITH SLIDING LIQUID GLASS SWITCHER */}
      <HomeToolsStrip plans={activePlans} />

      {/* 3. SOFT EDITORIAL FLOW: Stories First -> Organic Discovery of Workshops, Wealth & Minerals */}
      <HomeEditorialOfferings
        posts={posts}
        products={products}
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
            : `Let's Talk กับ ${content?.brand?.adminAName || 'Admin A'} & ${content?.brand?.adminBName || 'Admin B'}`
        }
        defaultNotes={leadNotes}
      />
    </div>
  );
}
