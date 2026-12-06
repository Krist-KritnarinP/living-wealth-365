import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  Home,
  Plane,
  Briefcase,
  Shield,
  Umbrella,
  ArrowRight,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';
import { NON_LIFE_CATEGORIES } from '../../constants/insuranceCategories';
import PlanCard from '../../components/insurance/PlanCard';
import LeadCaptureForm from '../../components/forms/LeadCaptureForm';

const COVERAGE_PILLARS = [
  {
    id: 'MOTOR',
    icon: Car,
    title: 'ประกันภัยรถยนต์ & พ.ร.บ.',
    desc: 'ชั้น 1 ซ่อมห้าง/ซ่อมอู่, ชั้น 2+, 3+ คุ้มครองชน สูญหาย ไฟไหม้ น้ำท่วม พร้อมรถใช้ระหว่างซ่อม',
  },
  {
    id: 'PROPERTY',
    icon: Home,
    title: 'ประกันบ้าน คอนโด & อัคคีภัย',
    desc: 'ปกป้องโครงสร้างบ้าน ทรัพย์สินภายใน ภัยธรรมชาติ และชดเชยค่าที่พักชั่วคราวเมื่อเกิดเหตุ',
  },
  {
    id: 'TRAVEL',
    icon: Plane,
    title: 'ประกันการเดินทาง & อุบัติเหตุ',
    desc: 'คุ้มครองทั้งเดินทางในและต่างประเทศ ค่ารักษาพยาบาลฉุกเฉิน เที่ยวบินล่าช้า และกระเป๋าสูญหาย',
  },
  {
    id: 'BUSINESS',
    icon: Briefcase,
    title: 'ประกันธุรกิจ & ความรับผิด',
    desc: 'ประกันทรัพย์สินสำนักงาน ร้านค้า คลังสินค้า และความรับผิดต่อบุคคลภายนอกสำหรับผู้ประกอบการ',
  },
];

export default function NonLifeInsurancePage() {
  const { insurancePlans, currentUser } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedPlan, setSelectedPlan] = useState(null);

  const nonLifePlans = useMemo(
    () => insurancePlans.filter((p) => p.type === 'NON_LIFE' && p.isActive !== false),
    [insurancePlans]
  );

  const filterTabs = useMemo(() => {
    const baseTabs = [
      { id: 'ALL', label: 'ทั้งหมด', count: nonLifePlans.length },
      ...NON_LIFE_CATEGORIES.map((cat) => ({
        id: cat.id,
        label: cat.shortLabel,
        count: nonLifePlans.filter((p) => p.category === cat.id).length,
      })),
    ];

    // Preserve any custom category added via Admin CMS outside preset keys
    const knownIds = new Set(NON_LIFE_CATEGORIES.map((c) => c.id));
    const customPlans = nonLifePlans.filter((p) => !knownIds.has(p.category));
    if (customPlans.length > 0) {
      baseTabs.push({
        id: 'OTHER',
        label: 'แผนอื่นๆ',
        count: customPlans.length,
      });
    }

    return baseTabs;
  }, [nonLifePlans]);

  const filteredPlans = useMemo(() => {
    if (selectedCategory === 'ALL') return nonLifePlans;
    if (selectedCategory === 'OTHER') {
      const knownIds = new Set(NON_LIFE_CATEGORIES.map((c) => c.id));
      return nonLifePlans.filter((p) => !knownIds.has(p.category));
    }
    return nonLifePlans.filter((p) => p.category === selectedCategory);
  }, [nonLifePlans, selectedCategory]);

  const scrollToFormWithInterest = (interestName, prefillNotes = '') => {
    setSelectedPlan({ name: interestName, prefillNotes });
    const formEl = document.getElementById('consult-form');
    if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectPlan = (plan) => {
    scrollToFormWithInterest(
      `${plan.name} (${plan.coverageAmount || 'คุ้มครองมาตรฐาน'})`,
      plan.startingPrice ? `สนใจขอใบเสนอราคาแผน ${plan.name} (${plan.startingPrice})` : ''
    );
  };

  const handleSelectPillar = (pillar) => {
    setSelectedCategory(pillar.id);
    const sectionEl = document.getElementById('non-life-plans-section');
    if (sectionEl) sectionEl.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full space-y-14 lg:space-y-20 py-8">
      {/* 1. HERO BANNER (100% Full-Screen Edge-to-Edge) */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="w-full rounded-3xl zen-surface border border-base-300/60 p-6 sm:p-10 lg:p-16 relative overflow-hidden shadow-xs">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs sm:text-sm font-black tracking-wide shadow-xs">
              <Umbrella className="w-4 h-4 text-secondary shrink-0" />
              <span>NON-LIFE INSURANCE &amp; ASSET PROTECTION</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-primary leading-[1.15] tracking-tight">
              ประกันวินาศภัย <br />
              <span className="text-secondary">ปกป้องรถยนต์ บ้าน และทรัพย์สินสำคัญ</span>
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-base-content/80 leading-relaxed">
              เทียบเบี้ยและเงื่อนไขความคุ้มครองจากบริษัทประกันวินาศภัยชั้นนำ ทั้งประกันรถยนต์ บ้าน อัคคีภัย
              การเดินทาง อุบัติเหตุ และทรัพย์สินธุรกิจ พร้อมทีมช่วยดูแลประสานงานเคลม
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#consult-form"
                className="btn btn-primary btn-md rounded-2xl font-bold px-6 gap-2 shadow-xs"
              >
                <Shield className="w-4 h-4 shrink-0" />
                <span>ขอเช็กเบี้ย &amp; เทียบข้อเสนอฟรี</span>
              </a>

              <Link
                to={ROUTES.WEALTH}
                className="btn btn-outline border-base-300 btn-md rounded-2xl font-bold px-5 gap-2 text-base-content/80 hover:text-primary hover:border-primary"
              >
                <span>ดูประกันชีวิต &amp; สุขภาพ AIA</span>
                <ArrowRight className="w-4 h-4 shrink-0 opacity-70" />
              </Link>

              {currentUser?.role === 'ADMIN' && (
                <Link
                  to={`${ROUTES.ADMIN_INSURANCE}?type=NON_LIFE`}
                  className="btn btn-secondary btn-md rounded-2xl font-bold px-5 gap-2 text-secondary-content shadow-xs"
                >
                  <PlusCircle className="w-4 h-4 shrink-0" />
                  <span>จัดการแผนวินาศภัย (Admin)</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4 CORE NON-LIFE PROTECTION PILLARS */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary block">
            ASSET &amp; LIABILITY COVERAGE
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-primary">
            กลุ่มความคุ้มครองวินาศภัยที่ให้บริการ
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {COVERAGE_PILLARS.map((item) => {
            const Icon = item.icon;
            const isSelected = selectedCategory === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPillar(item)}
                className={`text-left p-6 rounded-3xl zen-surface border transition-all flex flex-col justify-between gap-4 cursor-pointer ${
                  isSelected
                    ? 'border-primary ring-2 ring-primary/20 shadow-md'
                    : 'border-base-300/60 hover:border-primary/50 shadow-xs'
                }`}
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                    <Icon className="w-6 h-6 text-secondary" />
                  </div>
                  <h3 className="text-lg font-black text-primary leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-secondary">
                  <span>ดูแผนในหมวดนี้</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. PLANS CATALOG & CATEGORY FILTER */}
      <section id="non-life-plans-section" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-8 scroll-mt-24">
        <div className="flex flex-col gap-4 border-b border-base-300/60 pb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-secondary">
              COMPARE NON-LIFE PLANS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-primary mt-1">
              แผนประกันวินาศภัยแนะนำ ({filteredPlans.length})
            </h2>
            <p className="text-sm text-base-content/70 mt-1">
              เลือกหมวดหมู่ที่ต้องการดูรายละเอียด วงเงินคุ้มครอง โบรชัวร์ PDF หรือขอเทียบเบี้ยจากหลายบริษัท
            </p>
          </div>

          {/* Single-Row Scrollable Category Filter Rail */}
          <div className="w-full overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            <div className="inline-flex flex-nowrap items-center gap-1.5 p-1.5 rounded-full bg-base-200/70 border border-white/75 dark:border-white/15 shadow-xs">
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 cursor-pointer active:scale-[0.97] ${
                    selectedCategory === tab.id
                      ? 'bg-primary text-primary-content shadow-xs'
                      : 'text-base-content/80 hover:bg-base-100/80 hover:text-primary'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] tabular-nums ${
                      selectedCategory === tab.id
                        ? 'bg-primary-content/20 text-primary-content'
                        : 'bg-base-300/70 text-primary'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Plans Grid OR Helpful Empty State */}
        {filteredPlans.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredPlans.map((plan) => (
              <PlanCard
                key={plan.id || plan.slug}
                plan={plan}
                onSelectPlan={handleSelectPlan}
              />
            ))}
          </div>
        ) : (
          <div className="zen-surface rounded-3xl border border-base-300/60 p-8 sm:p-12 text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <Umbrella className="w-7 h-7 text-secondary" />
            </div>
            <div className="max-w-xl mx-auto space-y-2">
              <h3 className="text-xl sm:text-2xl font-black text-primary">
                {nonLifePlans.length === 0
                  ? 'พร้อมให้บริการเช็กเบี้ยประกันวินาศภัยทุกประเภท'
                  : 'ยังไม่มีแผนประกันที่เปิดแสดงในหมวดนี้'}
              </h3>
              <p className="text-sm sm:text-base text-base-content/75 leading-relaxed">
                {nonLifePlans.length === 0
                  ? 'ทีมที่ปรึกษาสามารถเทียบเบี้ยรถยนต์ บ้าน อัคคีภัย เดินทาง และประกันธุรกิจจากบริษัทชั้นนำให้ตรงกับงบประมาณของคุณได้ทันที กรอกรายละเอียดด้านล่างเพื่อรับใบเสนอราคาครับ'
                  : 'ลองเลือกดูหมวดอื่น หรือแจ้งรายละเอียดเพื่อให้ทีมงานช่วยเทียบข้อเสนอเฉพาะสำหรับคุณได้เลยครับ'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {selectedCategory !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('ALL')}
                  className="btn btn-outline btn-sm rounded-full font-bold px-5"
                >
                  ดูทุกหมวด ({nonLifePlans.length})
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  scrollToFormWithInterest(
                    selectedCategory === 'ALL'
                      ? 'ประกันวินาศภัย (รถยนต์/บ้าน/เดินทาง/ธุรกิจ)'
                      : `ประกันวินาศภัย: ${filterTabs.find((t) => t.id === selectedCategory)?.label || selectedCategory}`
                  )
                }
                className="btn btn-primary btn-sm rounded-full font-bold px-6 gap-1.5"
              >
                <span>กรอกข้อมูลขอเช็กเบี้ยเลย</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {currentUser?.role === 'ADMIN' && (
                <Link
                  to={`${ROUTES.ADMIN_INSURANCE}?type=NON_LIFE`}
                  className="btn btn-secondary btn-sm rounded-full font-bold px-5 gap-1.5 text-secondary-content"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>เพิ่มแผนวินาศภัยใน Admin CMS</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 4. CONSULTATION & QUOTE REQUEST FORM */}
      <section id="consult-form" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24">
        <div className="zen-surface rounded-3xl p-6 sm:p-10 lg:p-12 border border-primary/20 shadow-xs space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-black shadow-xs">
              <Shield className="w-3.5 h-3.5 text-secondary shrink-0" />
              <span>NON-LIFE QUOTE &amp; COMPARISON</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-primary">
              ขอคำปรึกษา &amp; ประเมินเบี้ยประกันวินาศภัย
            </h2>
            <p className="text-sm sm:text-base text-base-content/75 leading-relaxed">
              แจ้งข้อมูลเบื้องต้น (เช่น รุ่นรถ/ปีรถ มูลค่าบ้าน หรือประเทศที่เดินทาง)
              ที่ปรึกษาจะช่วยเทียบข้อเสนอและเงื่อนไขการเคลมให้อย่างเป็นกลางครับ
            </p>
          </div>

          <LeadCaptureForm
            defaultInterest={
              selectedPlan?.name || 'ประกันวินาศภัย (รถยนต์/อัคคีภัย)'
            }
            defaultNotes={selectedPlan?.prefillNotes || ''}
            onSuccess={() => setSelectedPlan(null)}
          />
        </div>
      </section>
    </div>
  );
}
