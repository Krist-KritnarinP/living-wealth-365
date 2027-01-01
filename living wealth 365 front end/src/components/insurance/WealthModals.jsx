import { createPortal } from 'react-dom';
import { Info, CheckCircle2 } from 'lucide-react';
import LeadCaptureForm from '../forms/LeadCaptureForm';

export default function WealthModals({
  selectedPlanForModal,
  onClosePlanModal,
  showDisclaimerModal,
  onAcknowledgeDisclaimer,
}) {
  return (
    <>
      {/* Plan Selection Consult Modal */}
      {selectedPlanForModal && (
        <div className="modal modal-open z-50">
          <div className="modal-box rounded-3xl liquid-glass-solid max-w-lg p-6 sm:p-8">
            <h3 className="font-black text-xl text-primary">
              สนใจปรึกษาแผน {selectedPlanForModal.name}
            </h3>
            <p className="py-2 text-sm text-base-content/80">
              ฝากข้อมูลเพื่อให้ทีมงาน Living Wealth 365 ติดต่อกลับและช่วยวางแผนให้เหมาะกับคุณ
            </p>

            <div className="mt-4">
              <LeadCaptureForm
                defaultInterest={selectedPlanForModal.name}
                defaultNotes={selectedPlanForModal.prefillNotes || ''}
                onSuccess={onClosePlanModal}
              />
            </div>

            <div className="modal-action">
              <button
                onClick={onClosePlanModal}
                className="btn btn-ghost btn-sm rounded-xl"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
          <div className="modal-backdrop bg-black/40" onClick={onClosePlanModal} />
        </div>
      )}

      {/* Viewport-Centered Disclaimer Modal Popup */}
      {showDisclaimerModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="aia-disclaimer-title"
          >
            <div className="relative w-full max-w-lg liquid-glass-solid rounded-3xl border border-amber-500/40 shadow-2xl p-6 sm:p-8 space-y-5 animate-pop-in">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 [[data-theme=zen-dark]_&]:text-amber-400 flex items-center justify-center shrink-0">
                  <Info className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-secondary">
                    ข้อควรทราบก่อนดูประมาณการเบี้ย
                  </span>
                  <h3
                    id="aia-disclaimer-title"
                    className="text-lg sm:text-xl font-black text-primary leading-snug"
                  >
                    หมายเหตุการประมาณการเบี้ยประกันภัย
                  </h3>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-base-200/70 border border-base-300/60 text-sm text-base-content/85 leading-relaxed space-y-2.5">
                <p>
                  <strong>หมายเหตุ:</strong> ตัวเลขค่าเบี้ยที่แสดงเป็นการประมาณการเบื้องต้นตามช่วงอายุ เพศ และระดับความคุ้มครองเพื่อช่วยวางแผนงบประมาณเท่านั้น
                </p>
                <p>
                  เบี้ยประกันภัยจริงขึ้นอยู่กับ{' '}
                  <strong>อายุจริงรายปี ทุนประกันที่เลือก ประวัติสุขภาพ และขั้นอาชีพ</strong>
                </p>
              </div>

              <div className="flex justify-end pt-2 border-t border-base-300/60">
                <button
                  type="button"
                  onClick={onAcknowledgeDisclaimer}
                  className="btn btn-primary btn-md rounded-2xl font-bold px-6 gap-2 shadow-sm w-full sm:w-auto"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>รับทราบและตกลง</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
