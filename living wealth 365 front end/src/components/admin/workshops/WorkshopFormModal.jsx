import { X, Save } from "lucide-react";
import FileUploadZone from "../../common/FileUploadZone";
import CoverFramePicker from "../../common/CoverFramePicker";
import WorkshopLivePreview from "../preview/WorkshopLivePreview";
import { AutoSaveBanner, FieldError } from "../AutoSaveBanner";

export default function WorkshopFormModal({
  isOpen,
  onClose,
  editingWorkshop,
  modalTab,
  setModalTab,
  formData,
  setFormData,
  formErrors,
  setFormErrors,
  trackOptions,
  toggleAudience,
  buildPayloadFromForm,
  handleSaveWorkshop,
  saveWorkshopWithStatus,
  saving,
  lastSavedAt,
  pendingDraft,
  formatSavedTime,
  dismissPendingDraft,
  clearDraft,
  showToast,
}) {
  if (!isOpen) return null;
  const setModalOpen = (open) => {
    if (!open) onClose();
  };
  const TRACK_OPTIONS = trackOptions;

  return (
        <div className="modal modal-open z-60" role="dialog" aria-modal="true">
          <div className="modal-box max-w-4xl w-full rounded-3xl liquid-glass-solid p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-base-300/60 pb-3">
              <h2 className="text-xl font-black text-primary">
                {editingWorkshop ? 'แก้ไขหลักสูตรเวิร์กชอป' : 'เพิ่มหลักสูตรเวิร์กชอปใหม่'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="btn btn-ghost btn-sm btn-circle"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs: Form | Live Preview */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setModalTab('form')}
                className={`btn btn-sm rounded-xl ${
                  modalTab === 'form' ? 'btn-primary' : 'btn-ghost'
                }`}
              >
                ฟอร์มข้อมูล
              </button>
              <button
                type="button"
                onClick={() => setModalTab('preview')}
                className={`btn btn-sm rounded-xl ${
                  modalTab === 'preview' ? 'btn-primary' : 'btn-ghost'
                }`}
              >
                ดูตัวอย่างจริง (Live Preview)
              </button>
            </div>

            {modalTab === 'preview' ? (
              <WorkshopLivePreview data={buildPayloadFromForm()} />
            ) : (
              <form onSubmit={handleSaveWorkshop} noValidate className="space-y-4">
                <AutoSaveBanner
                  lastSavedAt={lastSavedAt}
                  pendingDraft={pendingDraft}
                  formatSavedTime={formatSavedTime}
                  onRestore={() => {
                    if (pendingDraft?.data) {
                      setFormData((prev) => ({ ...prev, ...pendingDraft.data }));
                      dismissPendingDraft();
                      showToast('กู้คืนฉบับร่างเวิร์กชอปเรียบร้อยแล้ว', 'info');
                    }
                  }}
                  onClear={clearDraft}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">
                      ชื่อหลักสูตร <span className="text-error">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => {
                        setFormData({ ...formData, title: e.target.value });
                        if (formErrors.title) setFormErrors((prev) => ({ ...prev, title: '' }));
                      }}
                      className={`input input-bordered w-full rounded-xl text-sm ${
                        formErrors.title ? 'input-error' : ''
                      }`}
                    />
                    <FieldError message={formErrors.title} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">URL Slug (เว้นว่างเพื่อสร้างอัตโนมัติ)</label>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="เช่น crystal-mineral-crafting"
                      className="input input-bordered w-full rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">คำอธิบายสั้น (Subtitle)</label>
                  <textarea
                    rows={2}
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    className="textarea textarea-bordered w-full rounded-xl text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">หมวดหลักสูตร</label>
                    <select
                      value={formData.track}
                      onChange={(e) => setFormData({ ...formData, track: e.target.value })}
                      className="select select-bordered w-full rounded-xl text-sm"
                    >
                      {TRACK_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">ผู้สอน / ผู้จัดกระบวนการ</label>
                    <select
                      value={formData.facilitator}
                      onChange={(e) => setFormData({ ...formData, facilitator: e.target.value })}
                      className="select select-bordered w-full rounded-xl text-sm"
                    >
                      <option value="ทีมงาน Living Wealth 365">ทีมงาน Living Wealth 365</option>
                      <option value="ทีมงาน Living Wealth 365 พร้อมวิทยากรรับเชิญ">ทีมงาน Living Wealth 365 พร้อมวิทยากรรับเชิญ</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">กลุ่มเป้าหมาย</label>
                    <div className="flex gap-2 pt-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          className="checkbox checkbox-xs checkbox-primary"
                          checked={formData.audiences.includes('CORPORATE')}
                          onChange={() => toggleAudience('CORPORATE')}
                        />
                        องค์กร
                      </label>
                      <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          className="checkbox checkbox-xs checkbox-primary"
                          checked={formData.audiences.includes('SMALL_GROUP')}
                          onChange={() => toggleAudience('SMALL_GROUP')}
                        />
                        กลุ่มเล็ก
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">ระยะเวลา</label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      className="input input-bordered w-full rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">จำนวนผู้เข้าร่วม</label>
                    <input
                      type="text"
                      value={formData.groupSize}
                      onChange={(e) => setFormData({ ...formData, groupSize: e.target.value })}
                      className="input input-bordered w-full rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">รูปแบบสถานที่</label>
                    <input
                      type="text"
                      value={formData.format}
                      onChange={(e) => setFormData({ ...formData, format: e.target.value })}
                      className="input input-bordered w-full rounded-xl text-sm"
                    />
                  </div>
                </div>

                {/* Cover Image Upload & Framing */}
                <div className="space-y-2 p-4 rounded-2xl bg-base-200/40 border border-base-300/60">
                  <label className="text-xs font-bold text-primary block">ภาพปกหลักสูตร &amp; ปรับเฟรมภาพ</label>
                  <FileUploadZone
                    label="อัปโหลดภาพปก (JPG / PNG / WebP)"
                    currentUrl={formData.imageUrl}
                    onUploadSuccess={(url) => setFormData({ ...formData, imageUrl: url })}
                  />
                  {formData.imageUrl && (
                    <CoverFramePicker
                      imageUrl={formData.imageUrl}
                      onChange={(framedUrl) => setFormData({ ...formData, imageUrl: framedUrl })}
                    />
                  )}
                </div>

                {/* Pain Points, What & How, Outcomes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-error">
                      Pain Point (บรรทัดละ 1 ข้อ)
                    </label>
                    <textarea
                      rows={4}
                      value={formData.painPointsText}
                      onChange={(e) => setFormData({ ...formData, painPointsText: e.target.value })}
                      placeholder="เช่น พนักงานล้าสะสมจากหน้าจอ..."
                      className="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-success">
                      ผลลัพธ์ที่ได้ / Outcomes (บรรทัดละ 1 ข้อ)
                    </label>
                    <textarea
                      rows={4}
                      value={formData.outcomesText}
                      onChange={(e) => setFormData({ ...formData, outcomesText: e.target.value })}
                      placeholder="เช่น ได้ชิ้นงานหินแท้ที่ออกแบบเองกลับบ้าน..."
                      className="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">
                    ทำอะไร &amp; ทำยังไง (รูปแบบ: หัวข้อ | รายละเอียด — บรรทัดละ 1 ขั้นตอน)
                  </label>
                  <textarea
                    rows={4}
                    value={formData.whatAndHowText}
                    onChange={(e) => setFormData({ ...formData, whatAndHowText: e.target.value })}
                    placeholder="ปูพื้นวิทยาศาสตร์แร่ธาตุ | ทำความรู้จักโครงสร้างผลึกควอตซ์และวิธีแยกหินแท้"
                    className="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">
                      กำหนดการ Agenda (รูปแบบ: เวลา | หัวข้อ)
                    </label>
                    <textarea
                      rows={4}
                      value={formData.agendaText}
                      onChange={(e) => setFormData({ ...formData, agendaText: e.target.value })}
                      placeholder="00:00 – 00:30 | เปิดมุมมองวิทยาศาสตร์แร่ธาตุ"
                      className="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">
                      ไฮไลต์สำคัญ (บรรทัดละ 1 ข้อ)
                    </label>
                    <textarea
                      rows={4}
                      value={formData.highlightsText}
                      onChange={(e) => setFormData({ ...formData, highlightsText: e.target.value })}
                      className="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">สิ่งที่ได้รับกลับบ้าน (Takeaways)</label>
                  <input
                    type="text"
                    value={formData.takeaways}
                    onChange={(e) => setFormData({ ...formData, takeaways: e.target.value })}
                    className="input input-bordered w-full rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">
                    เครดิตองค์กร/ผู้เคยเข้าร่วม (รูปแบบ: ชื่อองค์กร | ประเภท | จำนวนคน | โน้ต)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.creditsText}
                    onChange={(e) => setFormData({ ...formData, creditsText: e.target.value })}
                    placeholder="ทีม People & Culture บจก. สยามเฮลท์เทค | ธุรกิจเทคโนโลยีสุขภาพ | 38 ท่าน | Wellness Day สาทร"
                    className="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">
                    URLs รูปสไลด์ Canva / PowerPoint (บรรทัดละ 1 ลิงก์ สำหรับโหมดพรีเซ้นต์)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.slidesText}
                    onChange={(e) => setFormData({ ...formData, slidesText: e.target.value })}
                    placeholder="https://...r2.dev/slide-1.webp"
                    className="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm"
                  />
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-base-300/60">
                  <button
                    type="button"
                    onClick={() => {
                      setFormErrors({});
                      setModalOpen(false);
                    }}
                    disabled={saving}
                    className="btn btn-sm btn-ghost rounded-xl"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="button"
                    onClick={() => saveWorkshopWithStatus(true)}
                    disabled={saving}
                    className="btn btn-sm btn-outline btn-primary rounded-xl font-bold gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>บันทึกร่าง (Draft)</span>
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn btn-sm btn-primary rounded-xl font-bold px-5"
                  >
                    {saving ? 'กำลังบันทึก...' : 'บันทึก & เผยแพร่'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
  );
}
