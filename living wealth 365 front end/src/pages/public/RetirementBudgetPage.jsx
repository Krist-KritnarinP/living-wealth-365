import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Wallet } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import RetirementBudgetCalculator from '../../components/tools/RetirementBudgetCalculator';

export default function RetirementBudgetPage() {
  const [searchParams] = useSearchParams();
  const modeParam = (searchParams.get('mode') || '').toUpperCase();
  const initialMode = modeParam === 'ADVANCED' ? 'ADVANCED' : 'BASIC';

  return (
    <div className="w-full py-6 sm:py-10 space-y-8">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            to={ROUTES.TOOLS}
            className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-secondary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>กลับไปหน้าศูนย์รวมเครื่องมือ LW365</span>
          </Link>
          <span className="text-xs font-bold uppercase tracking-wider text-base-content/65">
            LIVING WEALTH 365 • RETIREMENT SERIES EP12
          </span>
        </div>

        {/* Clean Focused Hero */}
        <header className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold">
            <Wallet className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
            <span>LW365 RETIREMENT BUDGET & PLANNER</span>
          </div>
          <h1 className="editorial-display text-2xl sm:text-4xl lg:text-5xl font-black text-primary leading-[1.15]">
            งบประมาณหลังเกษียณของคุณ
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-base-content/80 leading-relaxed">
            ชีวิตหลังเกษียณที่คุณต้องการ มีค่าใช้จ่ายเท่าไร? ทดลองสำรวจรายรับ-รายจ่าย และจำลองแนวโน้มเงินสะสมตลอดอายุขัยได้ด้วยตัวเอง
          </p>
        </header>

        {/* Main Interactive Calculator with PDPA Consent Dialog */}
        <RetirementBudgetCalculator key={initialMode} initialMode={initialMode} autoPromptPdpa={true} />
      </div>
    </div>
  );
}
