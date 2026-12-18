import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, ArrowRight } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { calculatePersonalTax } from '../../utils/taxCalculator';
import EditableText from '../common/EditableText';
import { useAuth } from '../../context/AuthContext';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { isFeatureEnabled } from '../../constants/siteCustomizerDefaults';

function formatBaht(value) {
  return `฿${Math.round(Number(value) || 0).toLocaleString('th-TH')}`;
}

export default function HomeToolsStrip({ embedded = false }) {
  const { currentUser } = useAuth();
  const { content } = useSiteCustomizer();
  const isAdmin = currentUser?.role === 'ADMIN';
  const toolsEnabled = isFeatureEnabled(content, 'toolsEnabled');
  const taxToolEnabled = isFeatureEnabled(content, 'taxToolEnabled');
  const isHiddenForUsers = !toolsEnabled || !taxToolEnabled;

  const [monthlySalary, setMonthlySalary] = useState(65000);

  const taxPreview = useMemo(
    () => calculatePersonalTax({ monthlySalary }),
    [monthlySalary]
  );

  if (!isAdmin && isHiddenForUsers) {
    return null;
  }

  return (
    <section
      id="lifemap"
      aria-labelledby="quick-tools-heading"
      className={
        embedded
          ? 'w-full pb-10 scroll-mt-24'
          : 'w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24'
      }
    >
      <div className="w-full rounded-3xl zen-surface p-6 sm:p-8 lg:p-10 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-base-300/50 pb-5">
          <div className="space-y-1">
            <h2
              id="quick-tools-heading"
              className="editorial-display text-xl sm:text-2xl font-bold text-primary flex flex-wrap items-center gap-2"
            >
              <EditableText
                fieldKey="home.tools.title"
                label="หัวข้อแถบเครื่องมือหน้าแรก"
                fallback="ทดลองคำนวณภาษีของคุณเบื้องต้น"
              />
              {isHiddenForUsers && isAdmin && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[10px] font-black">
                  ซ่อนจาก User
                </span>
              )}
            </h2>
            <p className="text-sm text-base-content/75">
              <EditableText
                fieldKey="home.tools.subtitle"
                label="คำอธิบายแถบเครื่องมือหน้าแรก"
                fallback="ลองปรับรายได้คร่าวๆ เพื่อเห็นฐานภาษีและสิทธิลดหย่อนก่อนเข้าใช้งานเครื่องมือฉบับเต็ม"
              />
            </p>
          </div>

          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-content text-xs sm:text-sm font-bold shadow-xs self-start lg:self-auto shrink-0">
            <Calculator className="w-4 h-4" aria-hidden="true" />
            <span>คำนวณภาษี 2569</span>
          </span>
        </div>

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
      </div>
    </section>
  );
}
