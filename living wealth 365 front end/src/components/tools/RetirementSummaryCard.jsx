import { Copy, Check, RotateCcw, Printer } from 'lucide-react';
import { formatBaht, formatCompactBaht } from '../../utils/retirementBudgetCalculator';
import RetirementConsultForm from './RetirementConsultForm';

const STATUS_BADGE = {
  SURPLUS: { label: 'มีเงินเหลือหลังหักรายจ่าย', cls: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/35' },
  DEFICIT: { label: 'มีส่วนต่างที่ควรวางแผนเพิ่มเติม', cls: 'bg-secondary/25 text-secondary border-secondary/45' },
  BALANCED: { label: 'รายรับและรายจ่ายสมดุล', cls: 'bg-white/15 text-white border-white/25' },
  EMPTY: { label: 'รอการกรอกข้อมูล', cls: 'bg-white/10 text-white/80 border-white/20' },
};

export default function RetirementSummaryCard({
  mode,
  basicResult,
  advancedResult,
  pdpaMode,
  onCopySummary,
  copied,
  onReset,
  onRequestPdpaChange,
  onSubmitPlan,
  submitting,
  submittedRef,
}) {
  const gapBadge = STATUS_BADGE[basicResult.status] || STATUS_BADGE.EMPTY;

  return (
    <div className="space-y-5">
      {/* Main Navy CI Summary Card — crisp deep navy in both Light & Dark modes */}
      <div className="rounded-3xl bg-[#023E8D] dark:bg-[#0D2444] text-white p-6 sm:p-8 shadow-xl border border-[#023E8D]/80 dark:border-primary/30 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <p className="text-xs font-bold uppercase tracking-wider text-secondary">
              สรุปผลการคำนวณ
            </p>
            <h2 className="text-lg sm:text-xl font-black text-white">
              02 — งบประมาณหลังเกษียณของคุณ
            </h2>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${gapBadge.cls}`}>
            {gapBadge.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <span className="text-xs sm:text-sm text-white/75 block">รายจ่ายต่อเดือน</span>
            <div className="text-2xl sm:text-3xl font-black text-white tabular-nums tracking-tight">
              {formatBaht(basicResult.totalMonthlyExpense)}
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-xs sm:text-sm text-white/75 block">รายได้ต่อเดือน</span>
            <div className="text-2xl sm:text-3xl font-black text-secondary tabular-nums tracking-tight">
              {formatBaht(basicResult.monthlyIncome)}
            </div>
          </div>
        </div>

        {/* Real-time Comparison Bars */}
        <div className="space-y-3.5 pt-1">
          {[
            { label: 'รายจ่าย', amount: basicResult.totalMonthlyExpense, pct: basicResult.expenseBarPercent, barCls: 'bg-white', textCls: 'text-white' },
            { label: 'รายได้', amount: basicResult.monthlyIncome, pct: basicResult.incomeBarPercent, barCls: 'bg-secondary', textCls: 'text-secondary' },
          ].map((bar) => (
            <div key={bar.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="text-white/85 font-semibold">{bar.label}</span>
                <span className={`font-bold tabular-nums ${bar.textCls}`}>{formatBaht(bar.amount)}</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-300 ${bar.barCls}`} style={{ width: `${bar.pct}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Net Gap Highlight */}
        <div className="border-t border-white/15 pt-5 space-y-1">
          <span className="text-xs sm:text-sm text-secondary font-bold block">
            ส่วนต่างรายรับและรายจ่าย
          </span>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-white tabular-nums tracking-tight">
              {formatBaht(basicResult.monthlyGap, { showSign: true })}
            </span>
            <span className="text-sm text-white/80 font-semibold">/ เดือน</span>
          </div>
          <p className="text-xs sm:text-sm text-secondary/95 font-semibold tabular-nums">
            คิดเป็น {formatBaht(basicResult.yearlyGap, { showSign: true })} ต่อปี
          </p>
        </div>

        {/* Expense Breakdown Pills */}
        {basicResult.breakdown.length > 0 && (
          <div className="border-t border-white/15 pt-4 space-y-2.5">
            <span className="text-xs font-bold text-white/75 uppercase tracking-wider block">
              สัดส่วนรายจ่ายต่อเดือน
            </span>
            <div className="h-2 w-full rounded-full overflow-hidden flex bg-white/10">
              {basicResult.breakdown.map((item) => (
                <div
                  key={item.key}
                  title={`${item.label}: ${formatBaht(item.monthlyValue)} (${item.sharePercent}%)`}
                  style={{ width: `${item.sharePercent}%`, backgroundColor: item.color }}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/85">
              {basicResult.breakdown.map((item) => (
                <span key={item.key} className="inline-flex items-center gap-1.5 tabular-nums">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} aria-hidden="true" />
                  <span>{item.label} {item.sharePercent}%</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Phase 2 Advanced KPI Box */}
        {mode === 'ADVANCED' && advancedResult && (
          <div className="border-t border-white/15 pt-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                สรุปแผนเกษียณเชิงลึก (อายุ {advancedResult.advancedInputs.retirementAge} ปี)
              </span>
              <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-white/15 text-white tabular-nums">
                ความพร้อม {advancedResult.readinessPercent}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="rounded-2xl bg-white/10 p-3.5 space-y-0.5">
                <span className="text-white/75 text-xs block">
                  รายจ่าย ณ วันเกษียณ (รวมเงินเฟ้อ {advancedResult.advancedInputs.inflationRate}%)
                </span>
                <strong className="text-base sm:text-lg font-black text-white tabular-nums">
                  {formatBaht(advancedResult.inflatedMonthlyExpenseAtRetirement)} / เดือน
                </strong>
              </div>
              <div className="rounded-2xl bg-white/10 p-3.5 space-y-0.5">
                <span className="text-white/75 text-xs block">เงินก้อนที่ควรมี ณ วันเกษียณ</span>
                <strong className="text-base sm:text-lg font-black text-secondary tabular-nums">
                  {formatCompactBaht(advancedResult.requiredFund)}
                </strong>
              </div>
              <div className="rounded-2xl bg-white/10 p-3.5 space-y-0.5">
                <span className="text-white/75 text-xs block">เงินสะสมคาดการณ์ ณ วันเกษียณ</span>
                <strong className="text-base sm:text-lg font-black text-white tabular-nums">
                  {formatCompactBaht(advancedResult.projectedFund)}
                </strong>
              </div>
              <div className="rounded-2xl bg-white/10 p-3.5 space-y-0.5">
                <span className="text-white/75 text-xs block">
                  {advancedResult.fundGap < 0 ? 'ช่องว่างเงินก้อนที่ต้องเตรียมเพิ่ม' : 'ส่วนเกินจากเป้าหมาย'}
                </span>
                <strong
                  className={`text-base sm:text-lg font-black tabular-nums ${
                    advancedResult.fundGap < 0 ? 'text-secondary' : 'text-emerald-300'
                  }`}
                >
                  {formatCompactBaht(Math.abs(advancedResult.fundGap))}
                </strong>
              </div>
            </div>

            {advancedResult.additionalMonthlySavingsNeeded > 0 && (
              <div className="rounded-2xl bg-secondary/20 border border-secondary/40 px-4 py-3 text-xs sm:text-sm text-white leading-relaxed">
                เพื่อปิดช่องว่างเงินเกษียณ แนะนำวางแผนออมหรือลงทุนเพิ่มเติมประมาณ{' '}
                <strong className="text-secondary font-black tabular-nums">
                  {formatBaht(advancedResult.additionalMonthlySavingsNeeded)} / เดือน
                </strong>{' '}
                หรือปรับแผนผลตอบแทนและรายได้บำนาญหลังเกษียณ
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 print:hidden">
        <button
          type="button"
          onClick={onCopySummary}
          className={`btn rounded-2xl min-h-12 font-bold gap-2 cursor-pointer ${
            copied
              ? 'btn-success text-success-content'
              : 'btn-outline border-base-300 bg-base-100 text-base-content hover:bg-primary hover:text-primary-content hover:border-primary'
          }`}
        >
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          <span>{copied ? 'คัดลอกผลแล้ว' : 'คัดลอกผลการวางแผน'}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="btn btn-outline border-base-300 bg-base-100 hover:bg-base-200 rounded-2xl min-h-12 font-bold gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>เริ่มต้นใหม่</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="btn btn-outline border-base-300 bg-base-100 hover:bg-base-200 rounded-2xl min-h-12 font-bold gap-2 cursor-pointer"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span>พิมพ์ / บันทึก PDF</span>
        </button>
      </div>

      {/* Separated PDPA Consultation Form / Privacy Banner */}
      <RetirementConsultForm
        pdpaMode={pdpaMode}
        onRequestPdpaChange={onRequestPdpaChange}
        onSubmitPlan={onSubmitPlan}
        submitting={submitting}
        submittedRef={submittedRef}
      />

      <p className="text-center text-xs font-semibold tracking-wide text-base-content/60">
        A Life Well Planned. A Life Well Lived.
      </p>
    </div>
  );
}
