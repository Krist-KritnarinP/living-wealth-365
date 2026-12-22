import { Eye, Save } from "lucide-react";
import { getCategoriesForType } from "../../../constants/insuranceCategories";
import FileUploadZone from "../../common/FileUploadZone";
import CoverFramePicker from "../../common/CoverFramePicker";
import InsuranceLivePreview from "../preview/InsuranceLivePreview";
import InsuranceInfographicEditor from "./InsuranceInfographicEditor";
import { AutoSaveBanner, FieldError } from "../AutoSaveBanner";

export default function InsuranceFormModal({
  isOpen,
  onClose,
  editingPlan,
  modalTab,
  setModalTab,
  formData,
  setFormData,
  formErrors,
  setFormErrors,
  savingMode,
  handleSave,
  handleSubmit,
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
  const currentTypeCategories = getCategoriesForType(formData.type);
  const hasCurrentCatInList = currentTypeCategories.some((c) => c.id === formData.category);
  const isNonLifeForm = formData.type === 'NON_LIFE';

  return (
          <div role="dialog" aria-modal="true" className="modal modal-open z-60 animate-fade-in">
            <div className={`modal-box rounded-3xl liquid-glass-solid shadow-2xl p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto transition-all duration-300 ${
              modalTab === 'preview' ? 'max-w-4xl' : 'max-w-2xl'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-base-300 pb-3">
                <div>
                  <h3 className="text-xl font-black text-primary">
                    {editingPlan ? 'แก้ไขแผนประกันภัย' : 'เพิ่มแผนประกันภัยใหม่'}
                  </h3>
                  <p className="text-xs text-base-content/65">
                    {modalTab === 'preview'
                      ? 'ตรวจสอบหน้าตาแผนประกันจริงแบบเดียวกับที่ผู้ชมเว็บไซต์เห็น ก่อนกดบันทึก'
                      : 'กรอกรายละเอียดและปรับแต่งเฟรมรูปภาพหน้าปก'}
                  </p>
                </div>

                {/* View Mode Switcher Tabs */}
                <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-base-200/80 border border-base-300/40">
                  <button
                    type="button"
                    onClick={() => setModalTab('form')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      modalTab === 'form'
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-base-content/70 hover:text-primary'
                    }`}
                  >
                    📝 ฟอร์มข้อมูล
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab('preview')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      modalTab === 'preview'
                        ? 'bg-secondary text-secondary-content shadow-xs font-black'
                        : 'text-base-content/70 hover:text-secondary'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>👁️ ตัวอย่างแบบผู้ชม</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <AutoSaveBanner
                  lastSavedAt={lastSavedAt}
                  pendingDraft={pendingDraft}
                  formatSavedTime={formatSavedTime}
                  onRestore={() => {
                    if (pendingDraft?.data) {
                      setFormData((prev) => ({ ...prev, ...pendingDraft.data }));
                      dismissPendingDraft();
                      showToast('กู้คืนฉบับร่างแผนประกันเรียบร้อยแล้ว', 'info');
                    }
                  }}
                  onClear={clearDraft}
                />
                {modalTab === 'form' ? (
                  <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
                  {/* Type */}
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">ประเภทประกัน</label>
                    <select
                      value={formData.type}
                      onChange={(e) => {
                        const nextType = e.target.value;
                        const nextCategories = getCategoriesForType(nextType);
                        const matching = nextCategories.find((c) => c.id === formData.category);
                        const fallbackCat = matching || nextCategories[0];
                        setFormData({
                          ...formData,
                          type: nextType,
                          category: fallbackCat.id,
                          categoryName: fallbackCat.categoryName,
                        });
                      }}
                      className="select select-bordered w-full rounded-xl text-sm bg-base-100"
                    >
                      <option value="LIFE">ชีวิต, สุขภาพ, อุบัติเหตุ, โรคร้าย &amp; เกษียณ (AIA)</option>
                      <option value="NON_LIFE">วินาศภัย รถยนต์, บ้าน, เดินทาง &amp; ธุรกิจ (Non-Life)</option>
                    </select>
                  </div>

                  {/* Category Key */}
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">รหัสหมวดหมู่ (Filter Key)</label>
                    <select
                      value={formData.category}
                      onChange={(e) => {
                        const nextCat = e.target.value;
                        const found = currentTypeCategories.find((c) => c.id === nextCat);
                        setFormData({
                          ...formData,
                          category: nextCat,
                          categoryName: found ? found.categoryName : formData.categoryName,
                        });
                      }}
                      className="select select-bordered w-full rounded-xl text-sm bg-base-100"
                    >
                      {currentTypeCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                      {!hasCurrentCatInList && formData.category && (
                        <option value={formData.category}>{formData.category}</option>
                      )}
                    </select>
                  </div>

                  {/* Category Name */}
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">ชื่อหมวดหมู่ที่แสดง</label>
                    <input
                      type="text"
                      required
                      placeholder={isNonLifeForm ? 'เช่น ประกันภัยรถยนต์' : 'เช่น ประกันสุขภาพเหมาจ่าย'}
                      value={formData.categoryName}
                      onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
                      className="input input-bordered w-full rounded-xl text-sm bg-base-100"
                    />
                  </div>
                </div>

                {/* Plan Name */}
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">
                    ชื่อแผนประกัน <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder={
                      isNonLifeForm
                        ? 'เช่น ประกันภัยรถยนต์ชั้น 1 ซ่อมห้าง Premium Care'
                        : 'เช่น AIA Health Happy เหมาเบิ้ลคุ้ม'
                    }
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: '' }));
                    }}
                    className={`input input-bordered w-full rounded-xl text-sm bg-base-100 ${
                      formErrors.name ? 'input-error' : ''
                    }`}
                  />
                  <FieldError message={formErrors.name} />
                </div>

                {/* Tagline */}
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">คำโปรย / จุดขายสั้นๆ</label>
                  <input
                    type="text"
                    placeholder={
                      isNonLifeForm
                        ? 'เช่น คุ้มครองชน สูญหาย ไฟไหม้ น้ำท่วม พร้อมรถใช้ระหว่างซ่อม'
                        : 'เช่น เหมาจ่ายค่ารักษาพยาบาลสูงสุด 25 ล้านบาท/ปี'
                    }
                    value={formData.tagline}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    className="input input-bordered w-full rounded-xl text-sm bg-base-100"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  {/* Coverage */}
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">วงเงินความคุ้มครอง</label>
                    <input
                      type="text"
                      placeholder={
                        isNonLifeForm
                          ? 'เช่น ตามมูลค่ารถ + บุคคลภายนอก 10 ล้านบาท'
                          : 'เช่น สูงสุด 25,000,000 บาท/ปี'
                      }
                      value={formData.coverageAmount}
                      onChange={(e) => setFormData({ ...formData, coverageAmount: e.target.value })}
                      className="input input-bordered w-full rounded-xl text-sm bg-base-100"
                    />
                  </div>

                  {/* Price */}
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">ราคาเริ่มต้น</label>
                    <input
                      type="text"
                      placeholder={
                        isNonLifeForm
                          ? 'เช่น เริ่มต้น 15,900 บ./ปี'
                          : 'เช่น เริ่มต้น 1,850 บ./เดือน'
                      }
                      value={formData.startingPrice}
                      onChange={(e) => setFormData({ ...formData, startingPrice: e.target.value })}
                      className="input input-bordered w-full rounded-xl text-sm bg-base-100"
                    />
                  </div>
                </div>

                {/* Features (Multi-line) */}
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">
                    จุดเด่นความคุ้มครอง (พิมพ์ 1 ข้อต่อ 1 บรรทัด)
                  </label>
                  <textarea
                    rows={4}
                    placeholder={
                      isNonLifeForm
                        ? 'ซ่อมห้างศูนย์บริการมาตรฐาน อะไหล่แท้ 100%\nบริการช่วยเหลือฉุกเฉิน 24 ชั่วโมง\nคุ้มครองภัยธรรมชาติ น้ำท่วม ลมพายุ'
                        : 'เหมาจ่ายค่ารักษาพยาบาล IPD ตามจริง\nเบิ้ลวงเงินเป็น 2 เท่าเมื่อพบโรคร้ายแรง\nลดหย่อนภาษีได้สูงสุด 25,000 บาท'
                    }
                    value={formData.features}
                    onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                    className="textarea textarea-bordered w-full rounded-xl text-sm bg-base-100 leading-relaxed"
                  ></textarea>
                </div>

                {/* Recommended For */}
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">เหมาะสำหรับใคร</label>
                  <input
                    type="text"
                    placeholder={
                      isNonLifeForm
                        ? 'เช่น รถยนต์อายุ 1-7 ปี, เจ้าของบ้านเดี่ยว/คอนโด, ผู้เดินทางต่างประเทศ'
                        : 'เช่น คนวัยทำงาน, เจ้าของธุรกิจ, หัวหน้าครอบครัว'
                    }
                    value={formData.recommendedFor}
                    onChange={(e) => setFormData({ ...formData, recommendedFor: e.target.value })}
                    className="input input-bordered w-full rounded-xl text-sm bg-base-100"
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">รายละเอียดเชิงลึก</label>
                  <textarea
                    rows={3}
                    placeholder="รายละเอียดเงื่อนไข สิทธิประโยชน์ หรือข้อยกเว้นทั่วไป"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="textarea textarea-bordered w-full rounded-xl text-sm bg-base-100 leading-relaxed"
                  ></textarea>
                </div>

                {/* Media & Documents Upload: Cover Image & PDF Brochure */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full p-4 rounded-2xl bg-base-200/40 border border-base-300/60">
                  <FileUploadZone
                    label="รูปภาพหน้าปกแผนประกัน"
                    accept="image"
                    value={formData.imageUrl}
                    onChange={(url) => setFormData((prev) => ({ ...prev, imageUrl: url }))}
                    helpText="ภาพตัวอย่างแผนประกันภัย (JPG, PNG, WebP)"
                  />
                  <FileUploadZone
                    label="เอกสารโบรชัวร์ความคุ้มครอง (PDF)"
                    accept="pdf"
                    value={formData.brochureUrl}
                    onChange={(url) => setFormData((prev) => ({ ...prev, brochureUrl: url }))}
                    helpText="ไฟล์ PDF สรุปเงื่อนไขและผลประโยชน์"
                  />
                </div>

                {/* Interactive Cover Framing Picker */}
                <CoverFramePicker
                  value={formData.imageUrl}
                  onChange={(framedUrl) => setFormData((prev) => ({ ...prev, imageUrl: framedUrl }))}
                  label="🖼️ ปรับแต่งเฟรมหน้าปกแผนประกัน (จุดโฟกัส / ระยะซูม 16:9)"
                />

                {/* Admin-Editable Infographic (4 KPI Cards & 4 Flow Steps -> DB infographicJson) */}
                <InsuranceInfographicEditor
                  key={editingPlan?.id || 'new'}
                  formData={formData}
                  onChange={(nextInfographic) =>
                    setFormData((prev) => ({ ...prev, infographicJson: nextInfographic }))
                  }
                />

                {/* Status Toggle */}
                <div className="pt-2">
                  <label className="inline-flex items-center gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="checkbox checkbox-primary rounded-lg"
                    />
                    <span className="text-sm font-bold text-base-content">
                      เปิดใช้งานแผนนี้บนหน้าเว็บไซต์
                    </span>
                  </label>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <InsuranceLivePreview plan={formData} />
              </div>
            )}

            <div className="modal-action pt-4 border-t border-base-300 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="btn btn-ghost rounded-xl font-bold"
              >
                ยกเลิก
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {modalTab === 'form' ? (
                  <button
                    type="button"
                    onClick={() => setModalTab('preview')}
                    className="btn btn-sm btn-outline btn-secondary rounded-xl font-bold gap-1.5"
                  >
                    <Eye className="w-4 h-4" />
                    <span>ตัวอย่าง (Preview)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setModalTab('form')}
                    className="btn btn-sm btn-outline rounded-xl font-bold gap-1.5"
                  >
                    <span>← กลับไปฟอร์มแก้ไข</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleSave(true)}
                  disabled={Boolean(savingMode)}
                  className="btn btn-sm btn-outline btn-primary rounded-xl font-bold gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingMode === 'draft' ? 'กำลังบันทึกร่าง...' : 'บันทึกร่าง (Draft)'}</span>
                </button>

                <button
                  type="submit"
                  disabled={Boolean(savingMode)}
                  className="btn btn-sm btn-primary rounded-xl font-bold shadow-md"
                >
                  {savingMode === 'publish'
                    ? 'กำลังบันทึก...'
                    : editingPlan
                    ? 'บันทึก & เผยแพร่'
                    : 'บันทึก & เผยแพร่แผนประกัน'}
                </button>
              </div>
            </div>
              </form>
            </div>
            <div
              className="modal-backdrop bg-black/50 backdrop-blur-xs"
              onClick={() => setModalOpen(false)}
            />
          </div>
  );
}
