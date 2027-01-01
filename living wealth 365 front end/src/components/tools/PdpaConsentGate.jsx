import { useEffect, useRef } from 'react';
import { ShieldCheck, Lock, UserCheck, Settings2, CheckCircle2 } from 'lucide-react';

/**
 * Native <dialog> PDPA Consent Gate (Zen Glass Theme)
 * ปฏิบัติตามมาตรฐาน modern-web-guidance: ใช้ showModal() โดยไม่ซ้อน role="dialog" / aria-modal
 */
export default function PdpaConsentGate({ open, currentMode, onSelectMode, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleDialogClose = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const val = dialog.returnValue;
    dialog.returnValue = '';

    if (val === 'SAVE_FOR_CONSULTATION' || val === 'PRIVACY_ONLY') {
      onSelectMode(val);
    } else if (!currentMode) {
      // Esc / dismiss without explicit opt-in defaults safely to non-storing privacy mode
      onSelectMode('PRIVACY_ONLY');
    } else {
      onClose?.();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="closerequest"
      aria-labelledby="pdpa-consent-title"
      aria-describedby="pdpa-consent-desc"
      onClose={handleDialogClose}
      className="m-auto w-[calc(100vw-1.5rem)] max-w-2xl max-h-[90vh] rounded-3xl p-0 bg-transparent text-base-content backdrop:bg-neutral/60 backdrop:backdrop-blur-xs open:animate-fade-in"
    >
      <div className="zen-surface bg-base-100 rounded-3xl border border-base-300/70 max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="bg-[#023E8D] dark:bg-[#0D2444] text-white px-6 py-5 sm:px-8 sm:py-6 flex items-start gap-4 border-b border-white/10">
          <div className="w-12 h-12 rounded-2xl bg-amber-300/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold tracking-wide text-amber-300">
              การคุ้มครองข้อมูลส่วนบุคคล (PDPA)
            </p>
            <h1 id="pdpa-consent-title" className="text-lg sm:text-xl font-black leading-snug">
              เลือกรูปแบบความเป็นส่วนตัวก่อนเริ่มคำนวณ
            </h1>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-5 bg-base-100">
          <p id="pdpa-consent-desc" className="text-sm sm:text-base text-base-content/85 leading-relaxed">
            คุณเลือกได้ว่าจะคำนวณส่วนตัวบนเครื่องนี้โดยไม่เก็บข้อมูล หรืออนุญาตให้บันทึกแผนเมื่อคุณกดส่งปรึกษาทีมงาน{' '}
            <span className="font-bold text-primary">Living Wealth 365</span>
          </p>

          {/* 2 Clear Consent Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 space-y-2">
              <div className="flex items-center gap-2 text-primary font-bold text-sm">
                <UserCheck className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <span>บันทึกเพื่อคุยกับที่ปรึกษา</span>
              </div>
              <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                บันทึกสรุปแผนเมื่อคุณกดส่งคำขอ เพื่อใช้ปรึกษากับทีมงานเท่านั้น และขอแก้ไขหรือลบได้ทุกเมื่อ
              </p>
            </div>

            <div className="rounded-2xl border border-base-300/80 bg-base-200/45 p-4 space-y-2">
              <div className="flex items-center gap-2 text-primary font-bold text-sm">
                <Lock className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                <span>คำนวณส่วนตัว (ไม่เก็บข้อมูล)</span>
              </div>
              <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                ประมวลผลบนอุปกรณ์ของคุณเท่านั้น ไม่ส่งตัวเลขขึ้นเซิร์ฟเวอร์ และคัดลอกหรือพิมพ์สรุปได้ครบ
              </p>
            </div>
          </div>

          {/* Native Dialog Form Controls */}
          <form method="dialog" className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-1">
            <button
              type="submit"
              value="PRIVACY_ONLY"
              autoFocus
              className="btn btn-outline border-base-300 text-base-content hover:bg-base-200 rounded-xl min-h-12 px-5 font-bold gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>คำนวณส่วนตัว</span>
            </button>
            <button
              type="submit"
              value="SAVE_FOR_CONSULTATION"
              className="btn btn-primary rounded-xl min-h-12 px-6 font-bold gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
              <span>บันทึกเพื่อปรึกษาที่ปรึกษา</span>
            </button>
          </form>
        </div>
      </div>
    </dialog>
  );
}

/**
 * แถบสถานะ PDPA ด้านบนเครื่องคำนวณ (ใช้แสดงสิทธิ์ปัจจุบันและสลับโหมดได้ทุกเมื่อ)
 */
export function PdpaStatusBar({ mode, onSelectMode, onOpenDialog }) {
  if (!mode) {
    return (
      <div className="zen-surface rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5 text-secondary" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-primary">
              การคุ้มครองข้อมูลส่วนบุคคล (PDPA)
            </p>
            <p className="text-xs sm:text-sm text-base-content/80">
              กรุณาเลือกก่อนเริ่มใช้งานว่าต้องการบันทึกผลเพื่อปรึกษาที่ปรึกษาต่อ หรือคำนวณส่วนตัวโดยไม่เก็บข้อมูล
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectMode('PRIVACY_ONLY')}
            className="btn btn-sm btn-outline border-base-300 rounded-xl font-bold min-h-10 gap-1.5 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ไม่เก็บข้อมูล</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectMode('SAVE_FOR_CONSULTATION')}
            className="btn btn-sm btn-primary rounded-xl font-bold min-h-10 gap-1.5 cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
            <span>ยินยอมเก็บเพื่อปรึกษาต่อ</span>
          </button>
          <button
            type="button"
            onClick={onOpenDialog}
            className="btn btn-sm btn-ghost text-primary rounded-xl font-semibold min-h-10 cursor-pointer"
          >
            อ่านรายละเอียด PDPA
          </button>
        </div>
      </div>
    );
  }

  const isConsent = mode === 'SAVE_FOR_CONSULTATION';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-2xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden ${
        isConsent
          ? 'bg-primary/5 border-primary/25 text-primary'
          : 'bg-success/10 border-success/30 text-base-content'
      }`}
    >
      <div className="flex items-center gap-2.5 text-xs sm:text-sm">
        {isConsent ? (
          <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
        ) : (
          <Lock className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
        )}
        <span>
          <strong className="font-bold">
            {isConsent
              ? 'โหมดบันทึกเพื่อปรึกษาที่ปรึกษา (PDPA)'
              : 'โหมดคำนวณส่วนตัว (ไม่เก็บข้อมูล)'}
          </strong>
        </span>
      </div>

      <button
        type="button"
        onClick={onOpenDialog}
        className="btn btn-xs sm:btn-sm btn-ghost text-primary hover:bg-primary/10 rounded-xl font-bold gap-1.5 self-start sm:self-auto shrink-0 cursor-pointer"
      >
        <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>เปลี่ยนการตั้งค่า PDPA</span>
      </button>
    </div>
  );
}
