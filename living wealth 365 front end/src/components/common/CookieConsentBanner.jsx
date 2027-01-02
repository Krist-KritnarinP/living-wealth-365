import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, Sliders, X, Check } from 'lucide-react';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { ROUTES } from '../../constants/routes';

function CookiePreferencesModal({ initialAnalytics, onEssentialOnly, onSave, onClose }) {
  const [draftAnalytics, setDraftAnalytics] = useState(initialAnalytics);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ตั้งค่าความเป็นส่วนตัวและคุกกี้"
      className="modal modal-open z-60 backdrop-blur-sm animate-fade-in"
    >
      <div className="modal-box rounded-3xl liquid-glass-solid border border-base-300 shadow-2xl max-w-lg p-6 space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-primary">
                ตั้งค่าความเป็นส่วนตัวและคุกกี้
              </h3>
              <p className="text-xs text-base-content/65">
                มาตรฐาน พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA พ.ศ. 2562)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-circle btn-sm"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300/60 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-primary">1. คุกกี้ที่จำเป็น (Essential)</span>
                <span className="badge badge-xs badge-primary text-primary-content font-bold">
                  เปิดตลอดเวลา
                </span>
              </div>
              <p className="text-xs text-base-content/70 leading-relaxed">
                ช่วยให้เข้าสู่ระบบ เก็บตะกร้า และจำโหมดสีของหน้าเว็บได้
              </p>
            </div>
            <input
              type="checkbox"
              checked={true}
              disabled
              readOnly
              className="toggle toggle-primary toggle-sm mt-1"
              aria-label="คุกกี้ที่จำเป็น"
            />
          </div>

          <div className="p-4 rounded-2xl bg-base-100 border border-base-300/70 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="text-sm font-bold text-primary block">
                2. คุกกี้วิเคราะห์เพื่อปรับปรุงเนื้อหา
              </span>
              <p className="text-xs text-base-content/70 leading-relaxed">
                ช่วยให้รู้ว่าบทความและเครื่องมือไหนมีประโยชน์ ข้อมูลจะถูกลบอัตโนมัติใน 60 วัน และปิดได้ทุกเมื่อ
              </p>
            </div>
            <input
              type="checkbox"
              checked={draftAnalytics}
              onChange={(e) => setDraftAnalytics(e.target.checked)}
              className="toggle toggle-primary toggle-sm mt-1 cursor-pointer"
              aria-label="อนุญาตคุกกี้วิเคราะห์"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-base-300/60">
          <button
            type="button"
            onClick={onEssentialOnly}
            className="btn btn-ghost btn-sm rounded-xl font-bold text-xs"
          >
            เฉพาะที่จำเป็น
          </button>
          <button
            type="button"
            onClick={() => onSave(draftAnalytics)}
            className="btn btn-primary btn-sm rounded-xl font-bold text-xs gap-1.5 text-primary-content px-5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>บันทึกการตั้งค่า</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * 🍪 PDPA Cookie Consent Banner & Preferences Modal
 * - ปุ่ม "เฉพาะที่จำเป็น" และ "ยอมรับทั้งหมด" มีน้ำหนักเท่ากันตามแนวทาง สคส. (PDPA 2562)
 * - ค่าเริ่มต้น Analytics = ปิด (Opt-in เท่านั้น)
 */
export default function CookieConsentBanner() {
  const {
    consent,
    preferencesOpen,
    acceptAll,
    essentialOnly,
    saveConsent,
    openPreferences,
    closePreferences,
  } = useCookieConsent();

  return (
    <>
      {!consent.decided && !preferencesOpen && (
        <aside
          role="dialog"
          aria-label="การตั้งค่าคุกกี้และความเป็นส่วนตัว"
          className="fixed bottom-4 left-4 right-4 z-50 max-w-4xl mx-auto animate-fade-in"
        >
          <div className="liquid-glass-solid rounded-3xl border border-base-300/80 shadow-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex items-start gap-3.5 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Cookie className="w-5 h-5" />
              </div>
              <div className="space-y-1 text-xs sm:text-sm">
                <h3 className="font-extrabold text-primary flex items-center gap-1.5">
                  <span>ความเป็นส่วนตัวและคุกกี้</span>
                </h3>
                <p className="text-base-content/75 leading-relaxed">
                  เว็บใช้คุกกี้ที่จำเป็นสำหรับการเข้าสู่ระบบและตะกร้าสินค้า และขออนุญาตใช้คุกกี้วิเคราะห์เพื่อปรับปรุงเนื้อหา โดยไม่ส่งต่อข้อมูลให้บุคคลภายนอก{' '}
                  <Link to={ROUTES.PRIVACY} className="font-semibold text-primary underline underline-offset-2">
                    อ่านนโยบายความเป็นส่วนตัว
                  </Link>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openPreferences}
                className="btn btn-ghost btn-sm rounded-xl font-bold text-xs gap-1.5"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>ตั้งค่าคุกกี้</span>
              </button>
              <button
                type="button"
                onClick={essentialOnly}
                className="btn btn-outline btn-sm rounded-xl font-bold text-xs px-4"
              >
                เฉพาะที่จำเป็น
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="btn btn-primary btn-sm rounded-xl font-bold text-xs px-4 text-primary-content"
              >
                ยอมรับทั้งหมด
              </button>
            </div>
          </div>
        </aside>
      )}

      {preferencesOpen && (
        <CookiePreferencesModal
          initialAnalytics={consent.analytics}
          onEssentialOnly={essentialOnly}
          onSave={saveConsent}
          onClose={closePreferences}
        />
      )}
    </>
  );
}
