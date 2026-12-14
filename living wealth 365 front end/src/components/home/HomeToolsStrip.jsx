import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, Calculator, Compass, ShieldCheck, ArrowRight } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { calculateBasicRetirementBudget, formatBaht } from '../../utils/retirementBudgetCalculator';
import { calculatePersonalTax } from '../../utils/taxCalculator';
import { parseBaseMonthlyPremium } from '../../utils/insuranceEstimator';
import SlidingGlassTabs from '../common/SlidingGlassTabs';
import EditableText from '../common/EditableText';
import { useAuth } from '../../context/AuthContext';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';

const TABS = [
  { id: 'retirement', label: 'งบหลังเกษียณ', icon: Wallet },
  { id: 'tax', label: 'คำนวณภาษี 2568', icon: Calculator },
  { id: 'lifemap', label: 'สมดุลชีวิต 6 มิติ', icon: Compass },
  { id: 'finder', label: 'คัดกรองแผน AIA', icon: ShieldCheck },
];

const BUDGET_OPTIONS = [
  { id: 'LOW', label: 'ไม่เกิน ฿1,500/ด.', max: 1500 },
  { id: 'MID', label: '฿1,500 – ฿3,500/ด.', min: 1500, max: 3500 },
  { id: 'HIGH', label: 'มากกว่า ฿3,500/ด.', min: 3500 },
];

export default function HomeToolsStrip({ plans = [] }) {
  const { currentUser } = useAuth();
  const { content } = useSiteCustomizer();
  const isAdmin = currentUser?.role === 'ADMIN';
  const lifeMapEnabled = Boolean(content?.features?.lifeMapEnabled);
  const toolsEnabled = content?.features?.toolsEnabled !== false;
  const retirementToolEnabled = content?.features?.retirementToolEnabled !== false;
  const taxToolEnabled = content?.features?.taxToolEnabled !== false;
  const wealthEnabled = content?.features?.wealthEnabled !== false;

  const visibleTabs = useMemo(
    () =>
      TABS.filter((tab) => {
        if (isAdmin) return true;
        if (tab.id === 'retirement') return retirementToolEnabled;
        if (tab.id === 'tax') return taxToolEnabled;
        if (tab.id === 'finder') return wealthEnabled;
        return true;
      }),
    [isAdmin, retirementToolEnabled, taxToolEnabled, wealthEnabled]
  );

  const [selectedTab, setSelectedTab] = useState('retirement');
  const activeTab = visibleTabs.some((t) => t.id === selectedTab)
    ? selectedTab
    : visibleTabs[0]?.id || 'lifemap';

  // Lightweight state for instant 10-second micro previews
  const [retireExpense, setRetireExpense] = useState(35000);
  const [retireIncome, setRetireIncome] = useState(15000);
  const [monthlySalary, setMonthlySalary] = useState(65000);
  const [lifeScore, setLifeScore] = useState({ health: 7, wealth: 6, time: 7 });
  const [budgetTier, setBudgetTier] = useState('MID');

  const retirePreview = useMemo(
    () => calculateBasicRetirementBudget({ essential: retireExpense, monthlyIncome: retireIncome }),
    [retireExpense, retireIncome]
  );

  const taxPreview = useMemo(
    () => calculatePersonalTax({ monthlySalary }),
    [monthlySalary]
  );

  const matchedPlans = useMemo(() => {
    const tier = BUDGET_OPTIONS.find((b) => b.id === budgetTier) || BUDGET_OPTIONS[1];
    return plans
      .filter((p) => {
        const est = parseBaseMonthlyPremium(p.startingPrice);
        if (!est) return true;
        if (tier.max && !tier.min) return est <= tier.max;
        if (tier.min && tier.max) return est >= tier.min && est <= tier.max;
        return est >= (tier.min || 0);
      })
      .slice(0, 3);
  }, [plans, budgetTier]);

  if (!toolsEnabled && !isAdmin) {
    return null;
  }

  return (
    <section
      id="lifemap"
      aria-labelledby="quick-tools-heading"
      className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24"
    >
      <div className="w-full rounded-3xl zen-surface p-6 sm:p-8 lg:p-10 space-y-6">
        {/* Header + Apple Liquid Glass Segmented Control */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-base-300/50 pb-5">
          <div className="space-y-1">
            <h2 id="quick-tools-heading" className="editorial-display text-xl sm:text-2xl font-bold text-primary flex flex-wrap items-center gap-2">
              <EditableText
                fieldKey="home.tools.title"
                label="หัวข้อแถบเครื่องมือหน้าแรก"
                fallback="ทดลองประเมินตัวเลขของคุณเบื้องต้น"
              />
              {!toolsEnabled && isAdmin && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[10px] font-black">
                  ซ่อนจาก User
                </span>
              )}
            </h2>
            <p className="text-sm text-base-content/75">
              <EditableText
                fieldKey="home.tools.subtitle"
                label="คำอธิบายแถบเครื่องมือหน้าแรก"
                fallback="ลองปรับตัวเลขคร่าวๆ เพื่อเห็นภาพก่อนเข้าใช้งานเครื่องมือฉบับเต็ม"
              />
            </p>
          </div>

          <SlidingGlassTabs
            tabs={visibleTabs}
            activeId={activeTab}
            onChange={setSelectedTab}
            ariaLabel="เลือกเครื่องมือทดลองคำนวณสั้นๆ"
          />
        </div>

        {/* Compact Interactive Preview Panel */}
        {activeTab === 'retirement' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <div className="flex justify-between text-xs sm:text-sm">
                  <label htmlFor="home-retire-exp" className="font-semibold text-base-content/85">
                    ค่าใช้จ่ายที่ต้องการ/เดือน
                  </label>
                  <span className="font-bold text-primary tabular-nums">{formatBaht(retireExpense)}</span>
                </div>
                <input
                  id="home-retire-exp"
                  type="range"
                  min={15000}
                  max={120000}
                  step={2500}
                  value={retireExpense}
                  onChange={(e) => setRetireExpense(Number(e.target.value))}
                  className="range range-primary range-xs w-full"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs sm:text-sm">
                  <label htmlFor="home-retire-inc" className="font-semibold text-base-content/85">
                    รายได้หลังเกษียณ/เดือน
                  </label>
                  <span className="font-bold text-secondary tabular-nums">{formatBaht(retireIncome)}</span>
                </div>
                <input
                  id="home-retire-inc"
                  type="range"
                  min={0}
                  max={80000}
                  step={2500}
                  value={retireIncome}
                  onChange={(e) => setRetireIncome(Number(e.target.value))}
                  className="range range-secondary range-xs w-full"
                />
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between gap-4 lg:border-l border-base-300/50 lg:pl-6">
              <div>
                <span className="text-xs text-base-content/65 block">ส่วนต่างรายเดือนเบื้องต้น</span>
                <strong className="text-2xl font-black text-primary tabular-nums">
                  {formatBaht(retirePreview.monthlyGap, { showSign: true })}
                </strong>
                <span className="text-xs text-base-content/70 block tabular-nums">
                  ({formatBaht(retirePreview.yearlyGap, { showSign: true })} / ปี)
                </span>
              </div>
              <Link
                to={ROUTES.TOOL_RETIREMENT_BUDGET}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-secondary transition-colors shrink-0"
              >
                <span>คำนวณฉบับเต็ม + กราฟ</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {activeTab === 'tax' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2">
              <div className="flex justify-between text-xs sm:text-sm">
                <label htmlFor="home-tax-salary" className="font-semibold text-base-content/85">
                  รายได้ต่อเดือนโดยประมาณ
                </label>
                <span className="font-bold text-primary tabular-nums">
                  {formatBaht(monthlySalary)} / เดือน ({formatBaht(monthlySalary * 12)} / ปี)
                </span>
              </div>
              <input
                id="home-tax-salary"
                type="range"
                min={25000}
                max={250000}
                step={5000}
                value={monthlySalary}
                onChange={(e) => setMonthlySalary(Number(e.target.value))}
                className="range range-primary range-xs w-full"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between gap-4 lg:border-l border-base-300/50 lg:pl-6">
              <div>
                <span className="text-xs text-base-content/65 block">
                  ภาษีประมาณการ (ฐาน {taxPreview.marginalTaxRate || 0}%)
                </span>
                <strong className="text-2xl font-black text-primary tabular-nums">
                  {formatBaht(taxPreview.taxPayable)} / ปี
                </strong>
                {taxPreview.taxSavingsOpportunity.potentialSavings > 0 && (
                  <span className="text-xs text-success font-semibold block tabular-nums">
                    โอกาสลดหย่อนสูงสุด {formatBaht(taxPreview.taxSavingsOpportunity.potentialSavings)}
                  </span>
                )}
              </div>
              <Link
                to={ROUTES.TAX}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-secondary transition-colors shrink-0"
              >
                <span>คำนวณลดหย่อนครบทุกหมวด</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {activeTab === 'lifemap' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { key: 'health', label: 'สุขภาพกาย-ใจ' },
                { key: 'wealth', label: 'ความมั่นคงการเงิน' },
                { key: 'time', label: 'เวลาที่ลงตัว' },
              ].map((dim) => (
                <div key={dim.key} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label htmlFor={`home-life-${dim.key}`} className="font-semibold text-base-content/85">
                      {dim.label}
                    </label>
                    <span className="font-bold text-primary tabular-nums">{lifeScore[dim.key]}/10</span>
                  </div>
                  <input
                    id={`home-life-${dim.key}`}
                    type="range"
                    min={1}
                    max={10}
                    value={lifeScore[dim.key]}
                    onChange={(e) =>
                      setLifeScore((prev) => ({ ...prev, [dim.key]: Number(e.target.value) }))
                    }
                    className="range range-primary range-xs w-full"
                  />
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between gap-4 lg:border-l border-base-300/50 lg:pl-6">
              <div>
                <span className="text-xs text-base-content/65 block">คะแนนสมดุลเบื้องต้น</span>
                <strong className="text-2xl font-black text-primary tabular-nums">
                  {((lifeScore.health + lifeScore.wealth + lifeScore.time) / 3).toFixed(1)} / 10
                </strong>
              </div>
              {!lifeMapEnabled && !isAdmin ? (
                <span className="inline-flex items-center gap-2 text-sm font-bold text-base-content/45 cursor-not-allowed select-none shrink-0">
                  <span>ประเมินครบ 6 มิติบนเรดาร์</span>
                  <span className="px-2 py-0.5 rounded-full bg-base-300 text-base-content/75 text-[10px] font-black tracking-wider">
                    SOON
                  </span>
                </span>
              ) : (
                <Link
                  to={ROUTES.LIFE}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-secondary transition-colors shrink-0"
                >
                  <span>ประเมินครบ 6 มิติบนเรดาร์</span>
                  {!lifeMapEnabled && isAdmin && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[10px] font-black">
                      SOON • Admin
                    </span>
                  )}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        )}

        {activeTab === 'finder' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2.5">
              <span className="text-xs sm:text-sm font-semibold text-base-content/85 block">
                เลือกช่วงงบประมาณเบี้ยประกันต่อเดือนที่สบายใจ
              </span>
              <div className="flex flex-wrap gap-2">
                {BUDGET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBudgetTier(opt.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                      budgetTier === opt.id
                        ? 'bg-primary text-primary-content border-primary'
                        : 'border-base-300 text-base-content/80 hover:border-primary/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between gap-4 lg:border-l border-base-300/50 lg:pl-6">
              <div className="space-y-1 min-w-0">
                <span className="text-xs text-base-content/70 block">แผนตัวอย่างที่ตรงงบ</span>
                <div className="text-sm font-bold text-primary leading-snug">
                  {matchedPlans.length > 0
                    ? matchedPlans.map((p) => p.name).join(' • ')
                    : 'มีแผนความคุ้มครองปรับตามงบได้'}
                </div>
              </div>
              <Link
                to={`${ROUTES.WEALTH}?tab=finder`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-secondary transition-colors shrink-0"
              >
                <span>คัดกรองแผนที่เหมาะกับคุณ</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
