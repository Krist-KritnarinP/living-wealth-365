import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, Link } from 'react-router-dom';
import {
  Coins,
  ShieldCheck,
  Calculator,
  ArrowRight,
  PieChart,
  Umbrella,
  Landmark,
  Layers,
  SlidersHorizontal,
  ChevronDown,
  Info,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';
import EditableText from '../../components/common/EditableText';
import PageHeroSection from '../../components/common/PageHeroSection';
import PlanCard from '../../components/insurance/PlanCard';
import InsurancePlanFinder from '../../components/insurance/InsurancePlanFinder';
import LeadCaptureForm from '../../components/forms/LeadCaptureForm';
import { CATEGORY_GROUPS } from '../../utils/insuranceInfographic';
import { getPlanFilterTags } from '../../utils/insuranceEstimator';
import FramedImage from '../../components/common/FramedImage';
import SlidingGlassTabs from '../../components/common/SlidingGlassTabs';

const DISCLAIMER_SESSION_KEY = 'lw365_aia_disclaimer_ack';

export default function WealthPage() {
  const location = useLocation();
  const { posts, insurancePlans } = useAuth();

  // Query parameter tab support (?tab=finder | ?tab=protection | ?tab=architecture)
  const tabParam = new URLSearchParams(location.search).get('tab');
  const defaultTabForSearch = tabParam === 'architecture' ? 'architecture' : 'protection';
  const defaultFinderForSearch = tabParam === 'finder' || tabParam === 'protection' || !tabParam;

  const [tabOverride, setTabOverride] = useState({ search: location.search, tab: defaultTabForSearch });
  const [finderOverride, setFinderOverride] = useState({
    search: location.search,
    expanded: defaultFinderForSearch,
  });

  const activeTab = tabOverride.search === location.search ? tabOverride.tab : defaultTabForSearch;
  const setActiveTab = (tab) => setTabOverride({ search: location.search, tab });

  const isFinderExpanded =
    finderOverride.search === location.search ? finderOverride.expanded : defaultFinderForSearch;
  const setIsFinderExpanded = (next) =>
    setFinderOverride((prev) => {
      const current = prev.search === location.search ? prev.expanded : defaultFinderForSearch;
      return {
        search: location.search,
        expanded: typeof next === 'function' ? next(current) : next,
      };
    });

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedPlanForModal, setSelectedPlanForModal] = useState(null);
  const [showDisclaimerModal, setShowDisclaimerModal] = useState(() => {
    try {
      return sessionStorage.getItem(DISCLAIMER_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const handleAcknowledgeDisclaimer = () => {
    try {
      sessionStorage.setItem(DISCLAIMER_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setShowDisclaimerModal(false);
  };

  useEffect(() => {
    if (tabParam === 'finder') {
      const el = document.getElementById('aia-finder-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [tabParam]);

  // Filter strictly Life / AIA plans on WealthPage (Non-Life has its own dedicated page at /non-life)
  const lifePlans = insurancePlans.filter(
    (plan) => plan.type !== 'NON_LIFE' && plan.isActive !== false
  );

  // Filter plans cleanly by AIA categories (supports multi-tag Health CI Hero & Prestige)
  const filteredPlans = lifePlans.filter((plan) => {
    if (categoryFilter === 'ALL') return true;
    return getPlanFilterTags(plan).includes(categoryFilter);
  });

  const knownCategories = [...CATEGORY_GROUPS.map((g) => g.id), 'PA'];
  const uncategorizedPlans = lifePlans.filter((plan) => !knownCategories.includes(plan.category));

  const countByTag = (tag) => lifePlans.filter((p) => getPlanFilterTags(p).includes(tag)).length;

  const filterTabs = [
    { id: 'ALL', label: 'ทั้งหมด', count: lifePlans.length },
    { id: 'HEALTH', label: 'ประกันสุขภาพ', count: countByTag('HEALTH') },
    { id: 'CRITICAL_ILLNESS', label: 'โรคร้ายแรง', count: countByTag('CRITICAL_ILLNESS') },
    { id: 'ACCIDENT', label: 'อุบัติเหตุ (PA)', count: countByTag('ACCIDENT') },
    { id: 'WHOLE_LIFE', label: 'ตลอดชีพ & มรดก', count: countByTag('WHOLE_LIFE') },
    { id: 'ENDOWMENT', label: 'สะสมทรัพย์', count: countByTag('ENDOWMENT') },
    { id: 'RETIREMENT', label: 'เกษียณ & บำนาญ', count: countByTag('RETIREMENT') },
    { id: 'INVESTMENT_LINKED', label: 'ประกันควบการลงทุน', count: countByTag('INVESTMENT_LINKED') },
    { id: 'PRESTIGE', label: 'ตระกูล Prestige', count: countByTag('PRESTIGE') },
  ].filter((tab) => tab.id === 'ALL' || tab.count > 0);

  const wealthPosts = posts.filter(
    (p) => p.published && (p.pillar === 'WEALTH' || p.category?.includes('การเงิน') || p.category?.includes('ภาษี'))
  );

  return (
    <div className="w-full space-y-16 lg:space-y-24 py-8">
      {/* 1. HERO SECTION */}
      <PageHeroSection pageKey="wealth" alt="Wealth Architecture & AIA">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs sm:text-sm font-black tracking-wide shadow-xs">
              <Coins className="w-4 h-4 text-secondary shrink-0" />
              <EditableText
                fieldKey="pages.wealth.badge"
                label="ป้ายหัวข้อหน้า Wealth"
                fallback="เสาหลักที่ 2 • สถาปัตยกรรมการเงิน & ประกัน AIA"
              />
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-primary leading-[1.15] tracking-tight">
              <EditableText
                fieldKey="pages.wealth.titleLine1"
                label="หัวข้อหน้า Wealth บรรทัด 1"
                fallback="สร้างรากฐานความมั่งคั่ง"
              />{' '}
              <br />
              <EditableText
                fieldKey="pages.wealth.titleLine2"
                label="หัวข้อหน้า Wealth บรรทัด 2"
                fallback="ปกป้อง เติบโต และส่งต่อ"
                className="text-secondary"
              />
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-base-content/80 leading-relaxed">
              <EditableText
                fieldKey="pages.wealth.desc"
                label="คำอธิบายหน้า Wealth"
                multiline
                fallback="วางโครงสร้างการเงินให้มั่นคงด้วยการโอนย้ายความเสี่ยงค่ารักษาพยาบาลผ่านประกันสุขภาพเหมาจ่าย วางแผนลดหย่อนภาษีประจำปี และเตรียมเงินบำนาญไว้ใช้หลังเกษียณอย่างมั่นใจ"
              />
            </p>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                onClick={() => setActiveTab('protection')}
                className={`btn btn-md rounded-2xl font-bold px-5 gap-2 transition-all ${
                  activeTab === 'protection'
                    ? 'btn-primary shadow-xs'
                    : 'btn-outline border-base-300'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>แผนประกันชีวิต AIA & คัดกรองประมาณการเบี้ย</span>
              </button>

              <button
                onClick={() => setActiveTab('architecture')}
                className={`btn btn-md rounded-2xl font-bold px-5 gap-2 transition-all ${
                  activeTab === 'architecture'
                    ? 'btn-primary shadow-xs'
                    : 'btn-outline border-base-300'
                }`}
              >
                <Layers className="w-4 h-4 shrink-0" />
                <span>สถาปัตยกรรม 4 เสาหลัก</span>
              </button>

              <Link
                to={ROUTES.TAX}
                className="btn btn-md btn-outline border-base-300 rounded-2xl font-bold px-5 gap-2 text-base-content/80 hover:text-primary hover:border-primary transition-all"
              >
                <Calculator className="w-4 h-4 shrink-0 text-secondary" />
                <span>คำนวณภาษี</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
              </Link>

              <Link
                to={ROUTES.NON_LIFE}
                className="btn btn-md btn-outline border-base-300 rounded-2xl font-bold px-5 gap-2 text-base-content/80 hover:text-primary hover:border-primary transition-all"
              >
                <Umbrella className="w-4 h-4 shrink-0 text-secondary" />
                <span>ประกันวินาศภัย (รถ/บ้าน/เดินทาง)</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
              </Link>
            </div>
      </PageHeroSection>

      {/* 2. TAB CONTENT */}
      {/* --- TAB A: PROTECTION & SOLUTIONS + FINDER (TOGETHER) --- */}
      {activeTab === 'protection' && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-10 animate-fade-in">
          {/* 🔍 Smart AIA Plan Finder & Premium Estimator — อยู่ร่วมกับแผนประกันที่นี่ */}
          <div id="aia-finder-section" className="space-y-4 scroll-mt-24">
            <div className="zen-surface rounded-3xl p-4 sm:p-5 border border-secondary/40 bg-secondary/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-secondary text-secondary-content flex items-center justify-center shrink-0 shadow-xs">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-black text-primary leading-snug">
                    ระบบคัดกรอง & ประมาณการเบี้ยแผนประกัน AIA
                  </div>
                  <p className="text-xs sm:text-sm text-base-content/75 leading-snug mt-0.5">
                    เลือกช่วงอายุ เพศ และเป้าหมายความคุ้มครอง เพื่อดูช่วงเบี้ยประมาณการและแผนที่ตรงโจทย์ได้ทันที
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFinderExpanded((prev) => !prev)}
                className="btn btn-secondary text-secondary-content btn-sm sm:btn-md rounded-2xl font-black px-5 gap-1.5 shrink-0 shadow-xs"
              >
                <span>{isFinderExpanded ? 'ย่อตัวคัดกรอง' : 'เปิดตัวคัดกรอง & ประมาณการเบี้ย'}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isFinderExpanded ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {isFinderExpanded && (
              <div className="animate-fade-in pt-1">
                <InsurancePlanFinder
                  plans={lifePlans}
                  onOpenDisclaimer={() => setShowDisclaimerModal(true)}
                  onRequestQuote={({ plan, interest, notes }) =>
                    setSelectedPlanForModal({
                      name: interest || plan?.name || 'แผนประกัน AIA',
                      prefillNotes: notes || '',
                    })
                  }
                />
              </div>
            )}
          </div>

          {/* Important Notice Box — shown only when Finder (which has its own notice) is collapsed */}
          {!isFinderExpanded && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/35 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs sm:text-sm text-base-content/85 leading-relaxed">
              <div className="flex items-start gap-2.5 min-w-0">
                <Info className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 [[data-theme=zen-dark]_&]:text-amber-400 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-primary">หมายเหตุ:</strong> ตัวเลขค่าเบี้ยที่แสดงเป็นการประมาณการเบื้องต้นตามช่วงอายุ เพศ และระดับความคุ้มครองเพื่อช่วยวางแผนงบประมาณเท่านั้น
                  เบี้ยประกันภัยจริงของ AIA ขึ้นอยู่กับอายุจริงรายปี ทุนประกันที่เลือก ประวัติสุขภาพ และขั้นอาชีพ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDisclaimerModal(true)}
                className="btn btn-ghost btn-xs rounded-xl text-primary font-bold shrink-0 self-end sm:self-center"
              >
                อ่านรายละเอียด
              </button>
            </div>
          )}

          {/* Filter Pills — Full-width single-row scrollable Liquid Glass rail */}
          <div className="flex flex-col gap-4 pb-5 border-b border-base-300/60">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-primary">
                  แผนประกัน AIA แยกตามหมวดหมู่ (Protection & Wealth Solutions)
                </h2>
                <p className="text-sm zen-muted mt-0.5">
                  คลิกที่แผนประกันแต่ละใบเพื่อดูสรุปความคุ้มครองแบบเข้าใจง่าย พร้อมโบรชัวร์ AIA (PDF)
                </p>
              </div>
              {categoryFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setCategoryFilter('ALL')}
                  className="btn btn-outline btn-sm rounded-xl border-base-300 font-bold gap-1.5 self-start sm:self-auto shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>ล้างตัวกรอง (ดูทั้งหมด)</span>
                </button>
              )}
            </div>

            <SlidingGlassTabs
              tabs={filterTabs}
              activeId={categoryFilter}
              onChange={setCategoryFilter}
              ariaLabel="กรองแผนประกัน AIA ตามหมวดหมู่"
            />
          </div>

          {/* Categorized Plan Groups when ALL, or filtered flat grid */}
          {categoryFilter === 'ALL' ? (
            <div className="space-y-12">
              {CATEGORY_GROUPS.map((group) => {
                const groupPlans = lifePlans.filter((p) =>
                  group.id === 'ACCIDENT'
                    ? p.category === 'ACCIDENT' || p.category === 'PA'
                    : p.category === group.id
                );
                if (groupPlans.length === 0) return null;
                return (
                  <div key={group.id} className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-base-300/50">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-secondary block">
                          {group.badge}
                        </span>
                        <h3 className="editorial-display text-xl sm:text-2xl font-black text-primary">
                          {group.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-base-content/70">
                          {group.subtitle}
                        </p>
                      </div>
                      <span className="badge badge-outline font-bold text-xs px-3 py-2 shrink-0">
                        {groupPlans.length} แผนแนะนำ
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                      {groupPlans.map((plan) => (
                        <PlanCard
                          key={plan.id || plan.slug}
                          plan={plan}
                          onSelectPlan={(p) => setSelectedPlanForModal(p)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}

              {uncategorizedPlans.length > 0 && (
                <div className="space-y-5">
                  <div className="flex items-end justify-between pb-2 border-b border-base-300/50">
                    <h3 className="editorial-display text-xl sm:text-2xl font-black text-primary">
                      แผนความคุ้มครองเพิ่มเติม (Other Solutions)
                    </h3>
                    <span className="badge badge-outline font-bold text-xs px-3 py-2">
                      {uncategorizedPlans.length} แผน
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                    {uncategorizedPlans.map((plan) => (
                      <PlanCard
                        key={plan.id || plan.slug}
                        plan={plan}
                        onSelectPlan={(p) => setSelectedPlanForModal(p)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredPlans.map((plan) => (
                <PlanCard
                  key={plan.id || plan.slug}
                  plan={plan}
                  onSelectPlan={(p) => setSelectedPlanForModal(p)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* --- TAB B: 4 PILLARS OF WEALTH ARCHITECTURE --- */}
      {activeTab === 'architecture' && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-12 animate-fade-in">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-black text-primary">
              สถาปัตยกรรมการเงิน 4 เสาหลัก (Financial Architecture)
            </h2>
            <p className="text-sm sm:text-base zen-muted">
              สร้างความมั่นคงที่แท้จริง ไม่ให้พายุเศรษฐกิจหรือปัญหาสุขภาพมาสั่นคลอนครอบครัวของคุณ
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center">
                <Umbrella className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-primary">1. การปกป้องความเสี่ยง</h3>
              <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                เกราะป้องกันแรก โอนย้ายค่ารักษาพยาบาลหลักล้าน และคุ้มครองรายได้ของครอบครัวด้วยประกันสุขภาพเหมาจ่ายและโรคร้ายแรง
              </p>
            </div>

            <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-warning/15 text-warning flex items-center justify-center">
                <Coins className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-primary">2. สภาพคล่องฉุกเฉิน</h3>
              <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                สำรองเงินสด 6-12 เดือนของค่าใช้จ่ายในสินทรัพย์ความเสี่ยงต่ำ เพื่อความอุ่นใจเมื่อเกิดเหตุไม่คาดคิด
              </p>
            </div>

            <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-success/15 text-success flex items-center justify-center">
                <PieChart className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-primary">3. การสะสม & เติบโต</h3>
              <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                กระจายการลงทุนระยะยาวในสินทรัพย์คุณภาพ พร้อมบริหารสิทธิประโยชน์ภาษีผ่าน Thai ESG และประกันบำนาญ
              </p>
            </div>

            <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
                <Landmark className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-primary">4. การส่งต่อมรดก</h3>
              <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                วางแผนส่งต่อสินทรัพย์ให้ทายาทอย่างชัดเจน ลดโอกาสเกิดข้อพิพาท และใช้สิทธิประโยชน์ทางภาษีมรดกตามกฎหมาย
              </p>
            </div>
          </div>
        </section>
      )}

      {/* 3. CURATED WEALTH ARTICLES */}
      {wealthPosts.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-primary">
              บทวิเคราะห์และการวางแผนการเงิน
            </h2>
            <p className="text-sm zen-muted mt-1">
              เจาะลึกกลยุทธ์ภาษี การคุ้มครอง และความมั่งคั่งระยะยาว
            </p>
          </div>
          <Link
            to={ROUTES.JOURNAL}
            className="btn btn-ghost btn-sm rounded-xl font-bold gap-1 self-start sm:self-auto text-secondary hover:text-primary"
          >
            <span>ดูบทความทั้งหมด</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wealthPosts.slice(0, 3).map((post) => (
            <Link
              key={post.id || post.slug}
              to={`/journal/${post.slug}`}
              className="p-5 rounded-3xl zen-surface border border-base-300/60 shadow-xs flex flex-col justify-between group hover:border-secondary transition-all"
            >
              <div className="space-y-3">
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-base-200">
                  <FramedImage
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="badge badge-sm badge-primary font-bold">
                    {post.category || 'การวางแผนภาษี'}
                  </span>
                  <span className="zen-muted">• {post.readTime || '6 นาที'}</span>
                </div>
                <h3 className="text-lg font-bold text-primary group-hover:text-secondary transition-colors line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-xs sm:text-sm text-base-content/75 line-clamp-3 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-base-300/40 flex items-center justify-between text-xs font-semibold text-secondary">
                <span>โดย {post.authorName || post.author}</span>
                <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  อ่านต่อ <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        </section>
      )}

      {/* 4. PLAN SELECTION MODAL */}
      {selectedPlanForModal && (
        <div className="modal modal-open z-50">
          <div className="modal-box rounded-3xl liquid-glass-solid max-w-lg p-6 sm:p-8">
            <h3 className="font-black text-xl text-primary">
              สนใจปรึกษาแผน {selectedPlanForModal.name}
            </h3>
            <p className="py-2 text-sm text-base-content/80">
              กรอกข้อมูลเพื่อให้ ทีมงาน Living Wealth 365 หรือทีมที่ปรึกษาติดต่อกลับเพื่อวางแผนเฉพาะบุคคลอย่างเป็นกลาง
            </p>

            <div className="mt-4">
              <LeadCaptureForm
                defaultInterest={selectedPlanForModal.name}
                defaultNotes={selectedPlanForModal.prefillNotes || ''}
                onSuccess={() => setSelectedPlanForModal(null)}
              />
            </div>

            <div className="modal-action">
              <button
                onClick={() => setSelectedPlanForModal(null)}
                className="btn btn-ghost btn-sm rounded-xl"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
          <div className="modal-backdrop bg-black/40" onClick={() => setSelectedPlanForModal(null)}></div>
        </div>
      )}

      {/* Viewport-Centered Disclaimer Modal Popup (Portaled to document.body so it always appears immediately on top of screen) */}
      {showDisclaimerModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="aia-disclaimer-title"
          >
            <div className="relative w-full max-w-lg liquid-glass-solid rounded-3xl border border-amber-500/40 shadow-2xl p-6 sm:p-8 space-y-5 animate-pop-in">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 [[data-theme=zen-dark]_&]:text-amber-400 flex items-center justify-center shrink-0">
                  <Info className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                    ข้อควรทราบก่อนดูประมาณการเบี้ย
                  </span>
                  <h3
                    id="aia-disclaimer-title"
                    className="text-lg sm:text-xl font-black text-primary leading-snug"
                  >
                    หมายเหตุการประมาณการเบี้ยประกันภัย AIA
                  </h3>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-base-200/70 border border-base-300/60 text-sm text-base-content/85 leading-relaxed space-y-2.5">
                <p>
                  <strong>หมายเหตุ:</strong> ตัวเลขค่าเบี้ยที่แสดงเป็นการประมาณการเบื้องต้นตามช่วงอายุ เพศ และระดับความคุ้มครองเพื่อช่วยวางแผนงบประมาณเท่านั้น
                </p>
                <p>
                  เบี้ยประกันภัยจริงของ AIA ขึ้นอยู่กับ{' '}
                  <strong>อายุจริงรายปี, ทุนประกันที่เลือก, ประวัติสุขภาพ และขั้นอาชีพ</strong>{' '}
                  (โดยเฉพาะประกันอุบัติเหตุ AIA PA)
                </p>
              </div>

              <div className="flex justify-end pt-2 border-t border-base-300/60">
                <button
                  type="button"
                  onClick={handleAcknowledgeDisclaimer}
                  className="btn btn-primary btn-md rounded-2xl font-bold px-6 gap-2 shadow-sm w-full sm:w-auto"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>รับทราบและตกลง</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
