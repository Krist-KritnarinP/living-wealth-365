import { useState } from 'react';
import {
  Copy,
  Check,
  RotateCcw,
  Printer,
  ShieldCheck,
  Lock,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { formatBaht, formatCompactBaht } from '../../utils/retirementBudgetCalculator';
import { PDPA_CONSENT_VERSION } from '../../constants/financialTools';

const PREFERRED_TIMES = [
  'ช่วงเช้า (09:00 – 12:00)',
  'ช่วงบ่าย (13:00 – 17:00)',
  'ช่วงเย็น (17:00 – 20:00)',
  'สะดวกทาง LINE ก่อน',
];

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
  const [contact, setContact] = useState({
    name: '',
    phone: '',
    lineId: '',
    preferredTime: PREFERRED_TIMES[0],
    notes: '',
    website: '', // honeypot
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const validateField = (field, value) => {
    const trimmed = String(value || '').trim();
    if (field === 'name' && trimmed.length < 2) {
      return 'กรุณาระบุชื่อ-นามสกุลอย่างน้อย 2 ตัวอักษร';
    }
    if (field === 'phone') {
      const digits = trimmed.replace(/\D/g, '');
      if (digits.length < 9 || digits.length > 15) {
        return 'กรุณาระบุเบอร์โทรศัพท์ให้ถูกต้อง (9–15 หลัก)';
      }
    }
    return '';
  };

  const handleFieldChange = (field, value) => {
    setContact((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const handleFieldBlur = (field) => {
    const err = validateField(field, contact[field]);
    if (err) {
      setErrors((prev) => ({ ...prev, [field]: err }));
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const nameErr = validateField('name', contact.name);
    const phoneErr = validateField('phone', contact.phone);
    if (nameErr || phoneErr) {
      setErrors({ name: nameErr, phone: phoneErr });
      const firstId = nameErr ? 'pdpa-contact-name' : 'pdpa-contact-phone';
      document.getElementById(firstId)?.focus();
      return;
    }

    setSubmitError('');
    try {
      await onSubmitPlan(contact);
    } catch (err) {
      setSubmitError(err?.response?.data?.error || err?.message || 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  const gapBadge =
    basicResult.status === 'SURPLUS'
      ? { label: 'มีเงินเหลือหลังหักรายจ่าย', cls: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/35' }
      : basicResult.status === 'DEFICIT'
      ? { label: 'มีส่วนต่างที่ควรวางแผนเพิ่มเติม', cls: 'bg-secondary/25 text-secondary border-secondary/45' }
      : basicResult.status === 'BALANCED'
      ? { label: 'รายรับและรายจ่ายสมดุล', cls: 'bg-white/15 text-white border-white/25' }
      : { label: 'รอการกรอกข้อมูล', cls: 'bg-white/10 text-white/80 border-white/20' };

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

        {/* 2 Primary Numbers */}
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
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-white/85 font-semibold">รายจ่าย</span>
              <span className="font-bold text-white tabular-nums">
                {formatBaht(basicResult.totalMonthlyExpense)}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${basicResult.expenseBarPercent}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-white/85 font-semibold">รายได้</span>
              <span className="font-bold text-secondary tabular-nums">
                {formatBaht(basicResult.monthlyIncome)}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-secondary transition-all duration-300"
                style={{ width: `${basicResult.incomeBarPercent}%` }}
              />
            </div>
          </div>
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
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span>
                    {item.label} {item.sharePercent}%
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Phase 2 Advanced KPI Box inside Navy Card */}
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

      {/* Action Buttons Row (Copy / Reset / Print PDF) */}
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

      {/* PDPA Conditional Save & Consult Card */}
      <div className="zen-surface rounded-3xl border border-base-300/70 p-5 sm:p-6 space-y-4 print:hidden">
        {pdpaMode === 'SAVE_FOR_CONSULTATION' ? (
          submittedRef ? (
            <div role="status" aria-live="polite" className="space-y-3 py-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-success shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <h3 className="text-base font-black text-primary">
                    บันทึกแผนและส่งให้ที่ปรึกษาเรียบร้อยแล้ว
                  </h3>
                  <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                    ทีมงาน Admin A และ Admin B ได้รับสรุปแผนงบประมาณหลังเกษียณของคุณแล้ว และจะติดต่อกลับตามช่วงเวลาที่ระบุภายใน 24 ชั่วโมง
                  </p>
                  <p className="text-xs font-semibold text-base-content/65">
                    รหัสอ้างอิง: <span className="font-mono text-primary">{submittedRef}</span> • บันทึกความยินยอมตาม {PDPA_CONSENT_VERSION}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} noValidate aria-labelledby="pdpa-consult-heading" className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-secondary" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <h3 id="pdpa-consult-heading" className="text-base font-black text-primary">
                    บันทึกแผนและส่งปรึกษาที่ปรึกษา Living Wealth 365
                  </h3>
                  <p className="text-xs sm:text-sm text-base-content/75">
                    ข้อมูลติดต่อและผลคำนวณจะถูกจัดเก็บอย่างปลอดภัยตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล ({PDPA_CONSENT_VERSION})
                  </p>
                </div>
              </div>

              {/* Honeypot field hidden from users & assistive tech */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                aria-hidden="true"
                autoComplete="off"
                value={contact.website}
                onChange={(e) => handleFieldChange('website', e.target.value)}
                className="sr-only"
              />

              <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <legend className="sr-only">ข้อมูลติดต่อสำหรับที่ปรึกษา</legend>

                <div className="space-y-1">
                  <label htmlFor="pdpa-contact-name" className="text-xs sm:text-sm font-bold text-base-content/85 block">
                    ชื่อ-นามสกุล <span className="text-error" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pdpa-contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'pdpa-name-err' : undefined}
                    placeholder="ระบุชื่อของคุณ"
                    value={contact.name}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    onBlur={() => handleFieldBlur('name')}
                    className={`input input-bordered w-full rounded-xl min-h-12 bg-base-100 ${
                      errors.name ? 'input-error' : 'focus:input-primary'
                    }`}
                  />
                  {errors.name && (
                    <p id="pdpa-name-err" className="text-xs text-error font-semibold">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="pdpa-contact-phone" className="text-xs sm:text-sm font-bold text-base-content/85 block">
                    เบอร์โทรศัพท์ <span className="text-error" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="pdpa-contact-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'pdpa-phone-err' : undefined}
                    placeholder="08X-XXX-XXXX"
                    value={contact.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    onBlur={() => handleFieldBlur('phone')}
                    className={`input input-bordered w-full rounded-xl min-h-12 bg-base-100 ${
                      errors.phone ? 'input-error' : 'focus:input-primary'
                    }`}
                  />
                  {errors.phone && (
                    <p id="pdpa-phone-err" className="text-xs text-error font-semibold">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="pdpa-contact-line" className="text-xs sm:text-sm font-bold text-base-content/85 block">
                    LINE ID (ถ้ามี)
                  </label>
                  <input
                    id="pdpa-contact-line"
                    name="lineId"
                    type="text"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="ระบุ LINE ID เพื่อรับสรุปแผน"
                    value={contact.lineId}
                    onChange={(e) => handleFieldChange('lineId', e.target.value)}
                    className="input input-bordered w-full rounded-xl min-h-12 bg-base-100 focus:input-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="pdpa-contact-time" className="text-xs sm:text-sm font-bold text-base-content/85 block">
                    ช่วงเวลาที่สะดวกให้ติดต่อ
                  </label>
                  <select
                    id="pdpa-contact-time"
                    name="preferredTime"
                    value={contact.preferredTime}
                    onChange={(e) => handleFieldChange('preferredTime', e.target.value)}
                    className="select select-bordered w-full rounded-xl min-h-12 bg-base-100 focus:select-primary"
                  >
                    {PREFERRED_TIMES.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>
              </fieldset>

              <div className="space-y-1">
                <label htmlFor="pdpa-contact-notes" className="text-xs sm:text-sm font-bold text-base-content/85 block">
                  คำถามหรือเป้าหมายเพิ่มเติม (ไม่บังคับ)
                </label>
                <textarea
                  id="pdpa-contact-notes"
                  name="notes"
                  rows={2}
                  placeholder="เช่น ต้องการวางแผนบำนาญเพิ่มเติม หรือทบทวนแผนประกันสุขภาพหลังเกษียณ"
                  value={contact.notes}
                  onChange={(e) => handleFieldChange('notes', e.target.value)}
                  className="textarea textarea-bordered w-full rounded-xl bg-base-100 focus:textarea-primary"
                />
              </div>

              {submitError && (
                <div role="alert" className="alert alert-error rounded-xl py-2.5 text-xs sm:text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary w-full rounded-2xl min-h-12 font-bold gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <span>{submitting ? 'กำลังบันทึกข้อมูล...' : 'บันทึกแผนและส่งปรึกษาที่ปรึกษา'}</span>
              </button>
            </form>
          )
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm sm:text-base font-bold text-primary">
                  โหมดคำนวณส่วนตัว (ไม่เก็บข้อมูล)
                </h3>
                <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                  ข้อมูลทั้งหมดประมวลผลภายในเบราว์เซอร์ของคุณเท่านั้น หากต้องการส่งผลคำนวณให้ที่ปรึกษาช่วยวิเคราะห์เพิ่มเติม สามารถเปิดความยินยอม PDPA ได้ทุกเมื่อ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRequestPdpaChange}
              className="btn btn-sm btn-outline border-primary/35 text-primary hover:bg-primary hover:text-primary-content rounded-xl font-bold shrink-0 cursor-pointer"
            >
              เปิดบันทึกเพื่อปรึกษาต่อ
            </button>
          </div>
        )}
      </div>

      <p className="text-center text-xs font-semibold tracking-wide text-base-content/60">
        A Life Well Planned. A Life Well Lived.
      </p>
    </div>
  );
}
