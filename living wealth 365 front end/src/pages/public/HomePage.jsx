import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Presentation, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { ROUTES } from '../../constants/routes';
import EditableText from '../../components/common/EditableText';
import HandDrawnUnderline from '../../components/common/HandDrawnUnderline';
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

  const handleSelectProduct = (prod) => {
    setSelectedItem(prod);
    setLeadNotes(`สนใจสอบถามข้อมูลแร่ธาตุ: ${prod.name}`);
    document.getElementById('talk-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full space-y-16 sm:space-y-20 lg:space-y-24 py-6 sm:py-10">
      {/* 1. AIRY EDITORIAL HERO */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-4 sm:pt-8">
        <div className="w-full text-center space-y-6">
          <p className="text-xs sm:text-sm font-bold tracking-wider uppercase text-secondary">
            <EditableText
              fieldKey="hero.badge"
              label="Hero คำโปรยสั้น"
              fallback="A LIFE WELL PLANNED. A LIFE WELL LIVED."
            />
          </p>

          <h1 className="editorial-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-primary leading-[1.15] min-w-0">
            <EditableText
              fieldKey="hero.titleLine1"
              label="Hero หัวข้อ บรรทัด 1"
              fallback="วันนี้... อะไรคือสิ่งที่คุณ"
            />{' '}
            <br />
            <HandDrawnUnderline color="var(--color-base-content)">
              <EditableText
                fieldKey="hero.titleLine2"
                label="Hero หัวข้อ บรรทัด 2 (เน้นสีทอง)"
                fallback="อยากรักษาไว้มากที่สุด?"
                className="text-secondary"
              />
            </HandDrawnUnderline>
          </h1>

          <p className="text-base sm:text-xl text-base-content/80 leading-relaxed max-w-2xl mx-auto font-normal">
            <EditableText
              fieldKey="hero.description"
              label="Hero คำบรรยายหลัก"
              multiline
              fallback="ดูแลสุขภาพ เวลาที่อยู่กับคนที่รัก และความสบายใจทางการเงินไปพร้อมกัน โดย Admin A & Admin B"
            />
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <a
              href="#explore"
              className="btn btn-primary btn-lg rounded-full font-bold px-8 gap-2 text-base sm:text-lg"
            >
              <Compass className="w-5 h-5 shrink-0" aria-hidden="true" />
              <EditableText
                fieldKey="hero.primaryBtnText"
                label="ข้อความปุ่มหลัก Hero"
                fallback="อ่านเรื่องราว & ทดลองวางแผน"
              />
            </a>

            <Link
              to={ROUTES.WORKSHOPS}
              className="btn lw-glass-pill text-primary hover:bg-white/75 dark:hover:bg-white/10 btn-lg rounded-full font-bold px-7 gap-2 text-base sm:text-lg border"
            >
              <Presentation className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>สำรวจเวิร์กชอป</span>
            </Link>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm font-medium text-base-content/75">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
              <EditableText
                fieldKey="hero.trust1"
                label="ข้อความความน่าเชื่อถือ 1"
                fallback="วางแผนการเงิน & ประกัน AIA โดยที่ปรึกษาที่ได้รับอนุญาต"
              />
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
              <EditableText
                fieldKey="hero.trust2"
                label="ข้อความความน่าเชื่อถือ 2"
                fallback="เวิร์กชอปองค์กร & กลุ่มเล็ก • วิทยาศาสตร์แร่ธาตุ SiO₂"
              />
            </span>
          </div>
        </div>
      </section>

      {/* 2. COMPACT QUICK TOOLS STRIP (Option B) */}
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
