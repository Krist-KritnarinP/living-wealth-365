import { Sparkles, ShieldCheck, ArrowRight, Percent } from 'lucide-react';

export default function TaxSummaryPanel({ taxResult, formatNumber, onOpenConsult }) {
  return (
    <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
      <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-primary/20 shadow-xl space-y-6 relative overflow-hidden bg-linear-to-b from-primary/5 via-transparent to-transparent">
        <div className="space-y-1">
          <span className="text-xs font-bold text-secondary uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            สรุปผลภาษีเงินได้สุทธิ 2569–2570
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-primary">
            ภาษีที่คุณต้องชำระ
          </h3>
        </div>

        <div className="p-6 rounded-2xl bg-primary text-white shadow-lg space-y-2 relative overflow-hidden">
          <div className="text-xs font-medium text-white/80">ภาษีเงินได้บุคคลธรรมดาสุทธิ:</div>
          <div className="text-3xl sm:text-4xl font-black text-amber-300 tracking-tight">
            ฿{formatNumber(taxResult.taxPayable)}{' '}
            <span className="text-sm font-normal text-white/80">บาท/ปี</span>
          </div>
          <div className="pt-2 flex items-center justify-between text-xs text-white/85 border-t border-white/15">
            <span>ฐานภาษีสูงสุด (Marginal Rate):</span>
            <span className="font-bold text-amber-300 text-sm">
              {taxResult.marginalTaxRate}%
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-white/80">
            <span>อัตราภาษีที่แท้จริง (Effective Rate):</span>
            <span className="font-bold">{taxResult.effectiveTaxRate}%</span>
          </div>
        </div>

        <div className="space-y-3 text-sm border-t border-base-300 pt-4">
          <div className="flex items-center justify-between text-base-content/70">
            <span>รายได้รวมทั้งปี (พึงประเมิน):</span>
            <span className="font-bold text-base-content">
              ฿{formatNumber(taxResult.annualIncome)}
            </span>
          </div>

          <div className="flex items-center justify-between text-base-content/70">
            <span>หักค่าใช้จ่ายตามกฎหมาย (50%):</span>
            <span className="font-bold text-error">
              - ฿{formatNumber(taxResult.expenses)}
            </span>
          </div>

          <div className="flex items-center justify-between text-base-content/70">
            <span>หักค่าลดหย่อนรวมทั้งหมด:</span>
            <span className="font-bold text-error">
              - ฿{formatNumber(taxResult.totalDeductions)}
            </span>
          </div>

          <div className="flex items-center justify-between text-base-content font-bold border-t border-base-300/60 pt-2 text-base">
            <span className="text-primary font-black">เงินได้สุทธิ (นำไปคิดภาษี):</span>
            <span className="text-primary font-black">
              ฿{formatNumber(taxResult.netTaxableIncome)}
            </span>
          </div>
        </div>

        {taxResult.taxSavingsOpportunity.potentialSavings > 0 && (
          <div className="p-4 rounded-2xl bg-secondary/15 border border-secondary/30 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-secondary uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-secondary" />
              <span>โอกาสประหยัดภาษีเพิ่ม (Tax Saving)</span>
            </div>
            <p className="text-xs text-base-content/85 leading-relaxed">
              คุณยังมีโควตาลดหย่อนประกันชีวิต/บำนาญเหลืออีก{' '}
              <span className="font-bold text-primary">
                ฿{formatNumber(taxResult.taxSavingsOpportunity.totalInsuranceRoom)}
              </span>{' '}
              บาท ซึ่งหากวางแผนเพิ่มจะช่วยคุณประหยัดเงินภาษีได้ทันทีสูงถึง:
            </p>
            <div className="text-xl font-black text-primary">
              ประหยัดเงินได้{' '}
              <span className="text-secondary underline decoration-2">
                ฿{formatNumber(taxResult.taxSavingsOpportunity.potentialSavings)}
              </span>{' '}
              บาท/ปี
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onOpenConsult}
          className="btn btn-primary btn-md sm:btn-lg w-full rounded-2xl font-bold shadow-lg shadow-primary/20 gap-2"
        >
          <ShieldCheck className="w-5 h-5 text-amber-300" />
          <span>ปรึกษาแผนลดหย่อนภาษีเฉพาะคุณ (ฟรี)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* ตารางขั้นบันไดภาษี (Progressive Bracket Breakdown) */}
      <div className="zen-surface rounded-3xl p-6 border border-base-300 shadow-xs space-y-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-base-content/70 flex items-center gap-1.5">
          <Percent className="w-3.5 h-3.5 text-primary" />
          <span>ตารางอัตราภาษีแบบขั้นบันได 2569–2570</span>
        </h3>

        <div className="space-y-1.5 text-xs">
          {taxResult.bracketBreakdown.map((item, idx) => (
            <div
              key={idx}
              className={`flex items-center justify-between p-2 rounded-xl transition-all ${
                item.isActive
                  ? 'bg-primary/10 border border-primary/20 font-bold text-primary'
                  : 'text-base-content/60'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-12">{item.rateLabel}</span>
                <span className="text-[11px] truncate max-w-35 sm:max-w-none">
                  {item.title}
                </span>
              </div>
              <span className="text-right whitespace-nowrap">
                {item.isActive ? `฿${formatNumber(item.taxInBracket)}` : '-'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
