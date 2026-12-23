import { Link } from 'react-router-dom';
import { Sparkles, CheckCircle2, ArrowRight, FileText, Eye, MessageCircle } from 'lucide-react';
import FramedImage from '../common/FramedImage';
import { resolveAssetUrl } from '../../api';

export default function PlanFinderResultCard({
  item,
  isTop,
  selectedGenderLabel,
  selectedAgeLabel,
  fmt,
  onQuotePlan,
}) {
  const { plan, estimate, matchScore, budgetFit, incomeSharePct, reasons } = item;
  const isBespoke = estimate.pricingMode === 'BESPOKE';
  const sameMonthly =
    !isBespoke && estimate.monthlyMin !== null && estimate.monthlyMin === estimate.monthlyMax;
  const sameYearly =
    !isBespoke && estimate.yearlyMin !== null && estimate.yearlyMin === estimate.yearlyMax;

  return (
    <article
      className={`zen-surface rounded-3xl p-4 sm:p-5 border transition-all min-w-0 ${
        isTop
          ? 'border-secondary shadow-md ring-1 ring-secondary/30'
          : 'border-base-300/60 hover:border-primary/40'
      }`}
    >
      <div className="flex flex-col sm:flex-row gap-4 min-w-0">
        <Link
          to={`/wealth/plan/${plan.slug || plan.id}`}
          className="w-full sm:w-52 aspect-video rounded-2xl overflow-hidden bg-base-200 border border-base-300/50 shrink-0 self-start block"
        >
          <FramedImage
            src={plan.imageUrl}
            alt={plan.name}
            className="w-full h-full transition-transform duration-500"
            fallback="https://images.unsplash.com/photo-1516549655169-df83a0774514?w=600&auto=format&fit=crop&q=80"
          />
        </Link>

        <div className="flex-1 min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {isTop && (
              <span className="badge badge-secondary font-black text-xs px-2.5 py-1 gap-1">
                <Sparkles className="w-3 h-3 shrink-0" />
                แนะนำอันดับ 1
              </span>
            )}
            <span className="badge badge-primary font-bold text-xs px-2.5 py-1">
              ตรงโจทย์ {matchScore}%
            </span>
            <span
              className={`badge text-xs font-bold px-2.5 py-1 ${
                budgetFit === 'IN_BUDGET'
                  ? 'badge-success'
                  : budgetFit === 'STRETCH'
                  ? 'badge-warning text-warning-content'
                  : budgetFit === 'BESPOKE'
                  ? 'badge-info'
                  : 'badge-outline text-base-content/75'
              }`}
            >
              {budgetFit === 'IN_BUDGET'
                ? 'อยู่ในงบของคุณ'
                : budgetFit === 'STRETCH'
                ? 'สูงกว่างบเล็กน้อย'
                : budgetFit === 'BESPOKE'
                ? 'ประเมินเบี้ยเฉพาะบุคคล'
                : 'ระดับพรีเมียม'}
            </span>
            {estimate.eligibilityStatus === 'RENEWAL' && (
              <span className="badge badge-warning text-warning-content text-xs font-black px-2.5 py-1">
                ปีต่ออายุ (กรมธรรม์เดิม)
              </span>
            )}
            {item.isPrestige && (
              <span className="badge badge-secondary text-secondary-content text-xs font-black px-2.5 py-1">
                Prestige • วงเงินสูง
              </span>
            )}
            <span className="badge badge-outline text-[11px] font-bold px-2.5 py-1 border-base-300 text-base-content/75">
              {estimate.isRider ? 'สัญญาเพิ่มเติม' : 'สัญญาหลัก'}
            </span>
            {estimate.planKind && (
              <span className="badge badge-ghost text-xs font-semibold px-2.5 py-1">
                {estimate.planKind}
              </span>
            )}
          </div>

          <div>
            <Link
              to={`/wealth/plan/${plan.slug || plan.id}`}
              className="text-lg sm:text-xl font-black text-primary hover:text-secondary transition-colors leading-snug block"
            >
              {plan.name}
            </Link>
            <p className="text-xs sm:text-sm text-base-content/75 mt-1 leading-relaxed">
              {plan.tagline}
            </p>
          </div>

          {/* Pricing Box: Official AIA Brochure Table OR Bespoke Advisor Quote */}
          {isBespoke ? (
            <div className="p-3.5 rounded-2xl bg-primary/5 border border-primary/25 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/12 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-sm font-black text-primary leading-snug">
                  {estimate.bespokeHeadline}
                </div>
                <p className="text-xs text-base-content/75 leading-relaxed">
                  {estimate.bespokeSubtext}
                </p>
                {estimate.isRider && (
                  <p className="text-[11px] font-bold text-amber-700 [[data-theme=zen-dark]_&]:text-amber-300 pt-0.5">
                    * สัญญาเพิ่มเติม (ต้องซื้อแนบท้ายสัญญาหลัก)
                  </p>
                )}
                {estimate.ageNote && (
                  <p className="text-[11px] font-semibold text-base-content/60 pt-0.5">
                    {estimate.ageNote}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-base-100/95 border border-secondary/35 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold text-base-content/65">
                    เบี้ยอ้างอิงจากโบรชัวร์ ({selectedGenderLabel} • {selectedAgeLabel})
                  </div>
                  <div className="text-lg sm:text-xl font-black text-primary leading-tight mt-0.5">
                    {sameMonthly
                      ? `฿${fmt(estimate.monthlyMin)}`
                      : `฿${fmt(estimate.monthlyMin)} – ฿${fmt(estimate.monthlyMax)}`}
                    <span className="text-xs font-bold text-base-content/65"> /เดือน</span>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-xs font-bold text-secondary">
                    ≈{' '}
                    {sameYearly
                      ? `฿${fmt(estimate.yearlyMin)}`
                      : `฿${fmt(estimate.yearlyMin)} – ฿${fmt(estimate.yearlyMax)}`}{' '}
                    /ปี
                  </div>
                  {incomeSharePct !== null && (
                    <div className="text-[11px] text-base-content/65">
                      คิดเป็นประมาณ {incomeSharePct}% ของรายได้
                    </div>
                  )}
                </div>
              </div>

              {estimate.isRider && (
                <div className="text-[11px] font-bold text-amber-700 [[data-theme=zen-dark]_&]:text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-1.5 leading-snug">
                  * ราคาเบี้ยประเมินเฉพาะสัญญาเพิ่มเติม ยังไม่รวมเบี้ยประกันภัยสัญญาหลัก
                </div>
              )}

              {estimate.refLabel && (
                <div className="text-[11px] text-base-content/65 pt-1 border-t border-base-300/40 flex flex-wrap items-center justify-between gap-1">
                  <span>อ้างอิง: {estimate.refLabel}</span>
                  {estimate.ageNote && <span>{estimate.ageNote}</span>}
                </div>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            {plan.coverageAmount && (
              <div className="text-xs font-bold text-base-content/80">
                วงเงินคุ้มครอง:{' '}
                <span className="text-primary">{plan.coverageAmount}</span>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              {reasons.map((r, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/8 text-primary text-[11px] font-bold"
                >
                  <CheckCircle2 className="w-3 h-3 text-success shrink-0" />
                  <span>{r}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onQuotePlan(item)}
              className="btn btn-primary btn-sm rounded-xl font-bold gap-1.5 px-4 shadow-xs"
            >
              <span>{isBespoke ? 'ติดต่อทีมงานประเมินเบี้ยแผนนี้' : 'ขอใบเสนอราคาจริงแผนนี้'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>

            <Link
              to={`/wealth/plan/${plan.slug || plan.id}`}
              className="btn btn-outline btn-sm rounded-xl border-base-300 font-bold gap-1.5 px-3.5"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>ดูรายละเอียดแผน</span>
            </Link>

            {plan.brochureUrl && (
              <a
                href={resolveAssetUrl(plan.brochureUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm rounded-xl text-secondary font-bold gap-1 px-3"
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>PDF</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
