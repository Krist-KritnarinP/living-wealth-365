import { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { PDPA_CONSENT_VERSION } from '../../constants/financialTools';

const PREFERRED_TIMES = [
  'ช่วงเช้า (09:00 – 12:00)',
  'ช่วงบ่าย (13:00 – 17:00)',
  'ช่วงเย็น (17:00 – 20:00)',
  'สะดวกทาง LINE ก่อน',
];

function validateField(field, value) {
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
}

export default function RetirementConsultForm({
  pdpaMode,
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

  const handleFieldChange = (field, value) => {
    setContact((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (submitError) setSubmitError('');
  };

  const handleFieldBlur = (field) => {
    const err = validateField(field, contact[field]);
    if (err) setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const nameErr = validateField('name', contact.name);
    const phoneErr = validateField('phone', contact.phone);
    if (nameErr || phoneErr) {
      setErrors({ name: nameErr, phone: phoneErr });
      document.getElementById(nameErr ? 'pdpa-contact-name' : 'pdpa-contact-phone')?.focus();
      return;
    }

    setSubmitError('');
    try {
      await onSubmitPlan(contact);
    } catch (err) {
      setSubmitError(err?.response?.data?.error || err?.message || 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  if (pdpaMode !== 'SAVE_FOR_CONSULTATION') {
    return (
      <div className="zen-surface rounded-3xl border border-base-300/70 p-5 sm:p-6 print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
    );
  }

  if (submittedRef) {
    return (
      <div role="status" aria-live="polite" className="zen-surface rounded-3xl border border-base-300/70 p-5 sm:p-6 print:hidden flex items-start gap-3">
        <CheckCircle2 className="w-6 h-6 text-success shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <h3 className="text-base font-black text-primary">
            บันทึกแผนและส่งให้ที่ปรึกษาเรียบร้อยแล้ว
          </h3>
          <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed">
            ทีมงาน ทีมงาน Living Wealth 365 ได้รับสรุปแผนงบประมาณหลังเกษียณของคุณแล้ว และจะติดต่อกลับตามช่วงเวลาที่ระบุภายใน 24 ชั่วโมง
          </p>
          <p className="text-xs font-semibold text-base-content/65">
            รหัสอ้างอิง: <span className="font-mono text-primary">{submittedRef}</span> • บันทึกความยินยอมตาม {PDPA_CONSENT_VERSION}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="zen-surface rounded-3xl border border-base-300/70 p-5 sm:p-6 print:hidden">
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
              className={`input input-bordered w-full rounded-xl min-h-12 bg-base-100 ${errors.name ? 'input-error' : 'focus:input-primary'}`}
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
              className={`input input-bordered w-full rounded-xl min-h-12 bg-base-100 ${errors.phone ? 'input-error' : 'focus:input-primary'}`}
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
    </div>
  );
}
