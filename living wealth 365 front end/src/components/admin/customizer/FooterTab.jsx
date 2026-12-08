import { FileText } from "lucide-react";

export default function FooterTab({ content, handleFieldChange }) {
  return (
          <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-6">
            <div className="border-b border-base-300/60 pb-4">
              <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                <FileText className="w-5 h-5 text-secondary" />
                <span>ส่วนท้ายเว็บไซต์และข้อมูลติดต่อ (Footer & Contacts)</span>
              </h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">
                  ข้อความแนะนำแบรนด์ท้ายเว็บ:
                </label>
                <textarea
                  rows={2}
                  value={content?.footer?.aboutText || ''}
                  onChange={(e) => handleFieldChange('footer.aboutText', e.target.value)}
                  className="textarea textarea-bordered w-full rounded-2xl text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">คำคมท้ายเว็บ:</label>
                <input
                  type="text"
                  value={content?.footer?.quote || ''}
                  onChange={(e) => handleFieldChange('footer.quote', e.target.value)}
                  className="input input-bordered w-full rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">เบอร์โทรศัพท์:</label>
                  <input
                    type="text"
                    value={content?.footer?.phone || ''}
                    onChange={(e) => handleFieldChange('footer.phone', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">อีเมล:</label>
                  <input
                    type="text"
                    value={content?.footer?.email || ''}
                    onChange={(e) => handleFieldChange('footer.email', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">ที่อยู่/สถานที่:</label>
                  <input
                    type="text"
                    value={content?.footer?.location || ''}
                    onChange={(e) => handleFieldChange('footer.location', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">
                  ข้อความลิขสิทธิ์ (Copyright):
                </label>
                <input
                  type="text"
                  value={content?.footer?.copyright || ''}
                  onChange={(e) => handleFieldChange('footer.copyright', e.target.value)}
                  className="input input-bordered w-full rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">
                  ข้อสงวนสิทธิ์ทางกฎหมาย (Legal Disclaimer):
                </label>
                <textarea
                  rows={2}
                  value={content?.footer?.disclaimer || ''}
                  onChange={(e) => handleFieldChange('footer.disclaimer', e.target.value)}
                  className="textarea textarea-bordered w-full rounded-2xl text-xs"
                />
              </div>
            </div>
          </div>
  );
}
