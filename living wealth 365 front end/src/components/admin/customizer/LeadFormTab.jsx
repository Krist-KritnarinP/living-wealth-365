import { MessageSquare } from "lucide-react";

export default function LeadFormTab({ content, handleFieldChange }) {
  return (
          <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-6">
            <div className="border-b border-base-300/60 pb-4">
              <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-secondary" />
                <span>ข้อความแบบฟอร์มนัดหมายพูดคุย (Let's Talk Form)</span>
              </h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">Badge:</label>
                <input
                  type="text"
                  value={content?.leadForm?.badge || ''}
                  onChange={(e) => handleFieldChange('leadForm.badge', e.target.value)}
                  className="input input-bordered w-full rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">หัวข้อแบบฟอร์ม:</label>
                <input
                  type="text"
                  value={content?.leadForm?.title || ''}
                  onChange={(e) => handleFieldChange('leadForm.title', e.target.value)}
                  className="input input-bordered w-full rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">คำบรรยายแบบฟอร์ม:</label>
                <textarea
                  rows={2}
                  value={content?.leadForm?.subtitle || ''}
                  onChange={(e) => handleFieldChange('leadForm.subtitle', e.target.value)}
                  className="textarea textarea-bordered w-full rounded-2xl text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">
                  ข้อความบนปุ่มกดส่ง (Submit CTA):
                </label>
                <input
                  type="text"
                  value={content?.leadForm?.ctaButtonText || ''}
                  onChange={(e) => handleFieldChange('leadForm.ctaButtonText', e.target.value)}
                  className="input input-bordered w-full rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    หัวข้อตอบกลับสำเร็จ (Success Title):
                  </label>
                  <input
                    type="text"
                    value={content?.leadForm?.successTitle || ''}
                    onChange={(e) => handleFieldChange('leadForm.successTitle', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    ข้อความตอบกลับสำเร็จ (Success Message):
                  </label>
                  <input
                    type="text"
                    value={content?.leadForm?.successMessage || ''}
                    onChange={(e) => handleFieldChange('leadForm.successMessage', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
  );
}
