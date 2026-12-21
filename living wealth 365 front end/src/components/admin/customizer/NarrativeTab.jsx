import { HeartHandshake } from "lucide-react";
import FileUploadZone from "../../common/FileUploadZone";
import CoverFramePicker from "../../common/CoverFramePicker";

export default function NarrativeTab({ content, handleFieldChange }) {
  return (
          <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-6">
            <div className="border-b border-base-300/60 pb-4">
              <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-secondary" />
                <span>เรื่องราวและปรัชญา ทีมงาน Living Wealth 365 (Personal Narrative)</span>
              </h3>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">Badge:</label>
                <input
                  type="text"
                  value={content?.narrative?.badge || ''}
                  onChange={(e) => handleFieldChange('narrative.badge', e.target.value)}
                  className="input input-bordered w-full rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    หัวข้อคำคม บรรทัดที่ 1:
                  </label>
                  <input
                    type="text"
                    value={content?.narrative?.titleLine1 || ''}
                    onChange={(e) => handleFieldChange('narrative.titleLine1', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-base-content/80">
                    หัวข้อคำคม บรรทัดที่ 2:
                  </label>
                  <input
                    type="text"
                    value={content?.narrative?.titleLine2 || ''}
                    onChange={(e) => handleFieldChange('narrative.titleLine2', e.target.value)}
                    className="input input-bordered w-full rounded-xl text-sm text-secondary font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">
                  เนื้อหาความเชื่อและปรัชญาหลัก:
                </label>
                <textarea
                  rows={4}
                  value={content?.narrative?.body || ''}
                  onChange={(e) => handleFieldChange('narrative.body', e.target.value)}
                  className="textarea textarea-bordered w-full rounded-2xl text-sm leading-relaxed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-base-content/80">
                  คำคมในกล่องไฮไลต์ (Quote Box):
                </label>
                <textarea
                  rows={2}
                  value={content?.narrative?.boxQuote || ''}
                  onChange={(e) => handleFieldChange('narrative.boxQuote', e.target.value)}
                  className="textarea textarea-bordered w-full rounded-2xl text-sm"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-base-300/60">
                <div className="space-y-3 p-4 rounded-2xl bg-base-200/40 border border-base-300/60">
                  <div className="text-xs font-extrabold text-primary">
                    รูปทีมงาน Living Wealth 365 (คนที่ 1)
                  </div>
                  <FileUploadZone
                    value={content?.narrative?.adminAImage || ''}
                    onChange={(url) => handleFieldChange('narrative.adminAImage', url)}
                    label="อัปโหลดหรือเปลี่ยนรูป (เก็บอัตโนมัติบน R2)"
                    helperText="รองรับ PNG/WebP โปร่งใส หรือรูปถ่ายทั่วไป"
                  />
                  {content?.narrative?.adminAImage && (
                    <CoverFramePicker
                      value={content.narrative.adminAImage}
                      onChange={(url) => handleFieldChange('narrative.adminAImage', url)}
                      aspectClass="aspect-square max-w-56 mx-auto"
                    />
                  )}
                </div>

                <div className="space-y-3 p-4 rounded-2xl bg-base-200/40 border border-base-300/60">
                  <div className="text-xs font-extrabold text-primary">
                    รูปทีมงาน Living Wealth 365 (คนที่ 2)
                  </div>
                  <FileUploadZone
                    value={content?.narrative?.adminBImage || ''}
                    onChange={(url) => handleFieldChange('narrative.adminBImage', url)}
                    label="อัปโหลดหรือเปลี่ยนรูป (เก็บอัตโนมัติบน R2)"
                    helperText="รองรับ PNG/WebP โปร่งใส หรือรูปถ่ายทั่วไป"
                  />
                  {content?.narrative?.adminBImage && (
                    <CoverFramePicker
                      value={content.narrative.adminBImage}
                      onChange={(url) => handleFieldChange('narrative.adminBImage', url)}
                      aspectClass="aspect-square max-w-56 mx-auto"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
  );
}
