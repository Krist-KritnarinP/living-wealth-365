import { Eye, Save } from "lucide-react";
import { useLanguage } from "../../../context/LanguageContext";
import FileUploadZone from "../../common/FileUploadZone";
import CoverFramePicker from "../../common/CoverFramePicker";
import ProductLivePreview from "../preview/ProductLivePreview";
import { AutoSaveBanner, FieldError } from "../AutoSaveBanner";

export default function ProductFormModal({
  isOpen,
  onClose,
  editingProduct,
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
  const { t } = useLanguage();
  if (!isOpen) return null;
  const setModalOpen = (open) => {
    if (!open) onClose();
  };
  return (
          <div role="dialog" aria-modal="true" className="modal modal-open z-60">
            <div className={`modal-box rounded-3xl liquid-glass-solid max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4 transition-all duration-300 ${
              modalTab === 'preview' ? 'max-w-4xl' : 'max-w-2xl'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-base-300 pb-3">
                <div>
                  <h3 className="font-bold text-lg text-primary">
                    {editingProduct ? 'แก้ไขข้อมูลแร่ธาตุ / สินค้า' : 'เพิ่มแร่ธาตุ / สินค้าคัดสรรใหม่'}
                  </h3>
                  <p className="text-xs text-base-content/65">
                    {modalTab === 'preview'
                      ? 'ตรวจสอบหน้าตาสินค้าจริงแบบเดียวกับที่ผู้ชมเว็บไซต์เห็น ก่อนกดบันทึก'
                      : 'กรอกรายละเอียดและปรับแต่งเฟรมรูปภาพสินค้า'}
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
              <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs sm:text-sm">
                <AutoSaveBanner
                  lastSavedAt={lastSavedAt}
                  pendingDraft={pendingDraft}
                  formatSavedTime={formatSavedTime}
                  onRestore={() => {
                    if (pendingDraft?.data) {
                      setFormData((prev) => ({ ...prev, ...pendingDraft.data }));
                      dismissPendingDraft();
                      showToast('กู้คืนฉบับร่างสินค้าเรียบร้อยแล้ว', 'info');
                    }
                  }}
                  onClear={clearDraft}
                />
                {modalTab === 'form' ? (
                  <>
                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">
                      ชื่อแร่ธาตุ / ชิ้นงาน <span className="text-error">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น หินไหมทองจักรพรรดิ"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      className={`input input-bordered w-full rounded-xl bg-base-100 ${
                        formErrors.name ? 'input-error' : ''
                      }`}
                    />
                    <FieldError message={formErrors.name} />
                  </div>

                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">ราคา (บาท)</label>
                    <input
                      type="text"
                      placeholder="เช่น 2,590"
                      value={formData.price}
                      onChange={(e) => {
                        setFormData({ ...formData, price: e.target.value });
                        if (formErrors.price) setFormErrors((prev) => ({ ...prev, price: '' }));
                      }}
                      className={`input input-bordered w-full rounded-xl bg-base-100 ${
                        formErrors.price ? 'input-error' : ''
                      }`}
                    />
                    <FieldError message={formErrors.price} />
                  </div>
                </div>

                {/* Stock Quantity */}
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">
                    จำนวนสต็อกพร้อมขาย (ชิ้น)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={formData.stock ?? 0}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        stock: Math.max(0, Number.parseInt(e.target.value || '0', 10) || 0),
                      })
                    }
                    className="input input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>

                {/* Aspect & Chakra */}
                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">มิติชิ้นงาน (Aspect)</label>
                    <select
                      value={formData.aspect}
                      onChange={(e) => setFormData({ ...formData, aspect: e.target.value })}
                      className="select select-bordered w-full rounded-xl bg-base-100"
                    >
                      <option value="SCIENCE">🔬 SCIENCE (วิทยาศาสตร์ & แร่ธาตุ)</option>
                      <option value="CHAKRA_ENERGY">✨ CHAKRA_ENERGY (จักระ & สมาธิ)</option>
                      <option value="HISTORY">🏛️ HISTORY (ประวัติศาสตร์โบราณ)</option>
                      <option value="CULTURE">📜 CULTURE (วัฒนธรรมและความเชื่อ)</option>
                      <option value="PERSONAL_EXP">🌿 PERSONAL_EXP (บันทึกประสบการณ์)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">จักระที่สอดคล้อง</label>
                    <input
                      type="text"
                      placeholder="เช่น จักระที่ 3 มณีปุระ (Solar Plexus)"
                      value={formData.chakra}
                      onChange={(e) => setFormData({ ...formData, chakra: e.target.value })}
                      className="input input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                </div>

                {/* Mineral Formula & Stone Type */}
                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">สูตรเคมีแร่ธาตุ (Formula)</label>
                    <input
                      type="text"
                      placeholder="เช่น SiO₂ with TiO₂ Rutile Needles"
                      value={formData.mineralFormula}
                      onChange={(e) => setFormData({ ...formData, mineralFormula: e.target.value })}
                      className="input input-bordered w-full rounded-xl bg-base-100 font-mono text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">ชนิดแร่ / ขนาดหิน</label>
                    <input
                      type="text"
                      placeholder="เช่น ควอตซ์ใส เส้นไหมทอง 12mm"
                      value={formData.stoneType}
                      onChange={(e) => setFormData({ ...formData, stoneType: e.target.value })}
                      className="input input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">หมวดหมู่</label>
                    <input
                      type="text"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="input input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">สัมพันธ์กับวัน</label>
                    <input
                      type="text"
                      value={formData.dayOfWeek}
                      onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value })}
                      className="input input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">
                    คำอธิบายพลังและคุณสมบัติ <span className="text-base-content/50 font-normal">(จำเป็นเมื่อเผยแพร่)</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="เช่น หินแห่งการดึงดูดทรัพย์ เสริมโชคลาภ..."
                    value={formData.description}
                    onChange={(e) => {
                      setFormData({ ...formData, description: e.target.value });
                      if (formErrors.description) setFormErrors((prev) => ({ ...prev, description: '' }));
                    }}
                    className={`textarea textarea-bordered w-full rounded-xl bg-base-100 leading-relaxed ${
                      formErrors.description ? 'textarea-error' : ''
                    }`}
                  ></textarea>
                  <FieldError message={formErrors.description} />
                </div>

                {/* Product Image Upload Zone */}
                <FileUploadZone
                  label="รูปภาพหินมงคล / สินค้า (Product Image)"
                  accept="image"
                  value={formData.imageUrl}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  helpText="คลิกปุ่ม + เพื่ออัปโหลดรูปภาพสินค้า หรือใส่ URL รูปภาพ"
                />

                {formData.imageUrl && (
                  <CoverFramePicker
                    imageUrl={formData.imageUrl}
                    onChange={(framedUrl) =>
                      setFormData({ ...formData, imageUrl: framedUrl })
                    }
                    label="ปรับแต่งเฟรมและจุดโฟกัสภาพสินค้า (Focal Point & Framing)"
                  />
                )}
                  </>
                ) : (
                  <div className="space-y-4">
                    <ProductLivePreview product={formData} />
                  </div>
                )}

                <div className="modal-action pt-4 border-t border-base-300 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormErrors({});
                      setModalOpen(false);
                    }}
                    disabled={Boolean(savingMode)}
                    className="btn btn-sm btn-ghost rounded-xl"
                  >
                    {t('cancel')}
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
                      className="btn btn-sm btn-primary rounded-xl font-bold shadow-sm"
                    >
                      {savingMode === 'publish'
                        ? 'กำลังบันทึก...'
                        : editingProduct
                        ? 'บันทึก & เผยแพร่'
                        : `${t('save')} & เผยแพร่สินค้า`}
                    </button>
                  </div>
                </div>
              </form>
            </div>
            <div className="modal-backdrop bg-black/40 backdrop-blur-xs" onClick={() => setModalOpen(false)}></div>
          </div>
  );
}
