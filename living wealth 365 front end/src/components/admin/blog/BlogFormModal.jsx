import { Eye, Save } from 'lucide-react';
import FileUploadZone from '../../common/FileUploadZone';
import CoverFramePicker from '../../common/CoverFramePicker';
import BlogLivePreview from '../preview/BlogLivePreview';
import { AutoSaveBanner, FieldError } from '../AutoSaveBanner';
import { BLOG_PILLARS, BLOG_MOOD_TYPES } from '../../../constants/blogMeta';

export default function BlogFormModal({
  isOpen,
  editingPost,
  modalTab,
  setModalTab,
  formData,
  setFormData,
  formErrors,
  setFormErrors,
  savingMode,
  lastSavedAt,
  pendingDraft,
  formatSavedTime,
  onRestoreDraft,
  onClearDraft,
  onSaveDraft,
  onSubmit,
  onClose,
  t,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal modal-open z-60" role="dialog" aria-modal="true">
      <div
        className={`modal-box rounded-3xl liquid-glass-solid max-h-[90vh] overflow-y-auto p-6 sm:p-8 transition-all duration-300 ${
          modalTab === 'preview' ? 'max-w-4xl' : 'max-w-2xl'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-base-300/60 pb-3">
          <div>
            <h3 className="font-black text-lg text-primary">
              {editingPost ? 'แก้ไขบทความ / วารสาร' : 'เขียนบทความ / วารสารใหม่'}
            </h3>
            <p className="text-xs text-base-content/65">
              {modalTab === 'preview'
                ? 'ตรวจสอบหน้าตาบทความจริงแบบเดียวกับที่ผู้ชมเว็บไซต์เห็น ก่อนกดบันทึก'
                : 'กรอกรายละเอียดและปรับแต่งเฟรมรูปภาพหน้าปก'}
            </p>
          </div>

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
              📝 ฟอร์มแก้ไข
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

        <form onSubmit={onSubmit} noValidate className="space-y-4 mt-4 text-xs sm:text-sm">
          <AutoSaveBanner
            lastSavedAt={lastSavedAt}
            pendingDraft={pendingDraft}
            formatSavedTime={formatSavedTime}
            onRestore={onRestoreDraft}
            onClear={onClearDraft}
          />
          {modalTab === 'form' ? (
            <>
              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-bold text-base-content/80">
                  ชื่อหัวข้อบทความ <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  placeholder="เช่น สมดุล 6 มิติของชีวิต... (อย่างน้อย 2 ตัวอักษร)"
                  value={formData.title}
                  onChange={(e) => {
                    setFormData({ ...formData, title: e.target.value });
                    if (formErrors.title) setFormErrors((prev) => ({ ...prev, title: '' }));
                  }}
                  className={`input input-bordered w-full rounded-xl bg-base-100 ${
                    formErrors.title ? 'input-error' : ''
                  }`}
                />
                <FieldError message={formErrors.title} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">เสาหลัก (Pillar)</label>
                  <select
                    value={formData.pillar}
                    onChange={(e) => setFormData({ ...formData, pillar: e.target.value })}
                    className="select select-bordered w-full rounded-xl bg-base-100"
                  >
                    {BLOG_PILLARS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.adminLabel}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">
                    อารมณ์ / จุดประสงค์เนื้อหา
                  </label>
                  <select
                    value={formData.postType}
                    onChange={(e) => setFormData({ ...formData, postType: e.target.value })}
                    className="select select-bordered w-full rounded-xl bg-base-100"
                  >
                    {BLOG_MOOD_TYPES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <span className="text-[11px] text-base-content/60">
                    {BLOG_MOOD_TYPES.find((m) => m.id === formData.postType)?.desc}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full">
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">ผู้เขียน (Author)</label>
                  <input
                    type="text"
                    value={formData.authorName}
                    onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                    placeholder="เช่น ทีมงาน Living Wealth 365"
                    className="input input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">เวลาที่ใช้อ่าน</label>
                  <input
                    type="text"
                    value={formData.readTime}
                    onChange={(e) => setFormData({ ...formData, readTime: e.target.value })}
                    className="input input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full">
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">หมวดหมู่ย่อย</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="เช่น การวางแผนภาษี, สุขภาพระดับเซลล์"
                    className="input input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">แท็ก (Tags)</label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    placeholder="เช่น #Tax #Longevity #Balance"
                    className="input input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>
              </div>

              <FileUploadZone
                label="รูปภาพหน้าปกบทความ (Cover Image)"
                accept="image"
                value={formData.imageUrl}
                onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                helpText="คลิกปุ่ม + เพื่ออัปโหลดรูปภาพปกจากคอมพิวเตอร์ หรือใส่ URL รูปภาพ"
              />

              <CoverFramePicker
                value={formData.imageUrl}
                onChange={(framedUrl) => setFormData({ ...formData, imageUrl: framedUrl })}
                label="🖼️ ปรับแต่งเฟรมหน้าปกบทความ (ตั้งจุดโฟกัส / ระยะซูม 16:9)"
              />

              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-bold text-base-content/80">คำโปรยสั้นๆ (Excerpt)</label>
                <textarea
                  rows={2}
                  required
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  className="textarea textarea-bordered w-full rounded-xl bg-base-100 leading-relaxed"
                />
              </div>

              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-bold text-base-content/80">
                  เนื้อหาบทความ{' '}
                  <span className="text-base-content/50 font-normal">(อย่างน้อย 10 ตัวอักษรเมื่อเผยแพร่)</span>
                </label>
                <textarea
                  rows={7}
                  placeholder="พิมพ์เนื้อหาบทความ..."
                  value={formData.content}
                  onChange={(e) => {
                    setFormData({ ...formData, content: e.target.value });
                    if (formErrors.content) setFormErrors((prev) => ({ ...prev, content: '' }));
                  }}
                  className={`textarea textarea-bordered w-full rounded-xl bg-base-100 leading-relaxed ${
                    formErrors.content ? 'textarea-error' : ''
                  }`}
                />
                <FieldError message={formErrors.content} />
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <BlogLivePreview post={formData} />
            </div>
          )}

          <div className="modal-action flex flex-wrap items-center justify-between gap-2 border-t border-base-300/60 pt-4">
            <button
              type="button"
              onClick={onClose}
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
                onClick={onSaveDraft}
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
                  : editingPost
                  ? 'บันทึก & เผยแพร่'
                  : `${t('save')} & เผยแพร่บทความ`}
              </button>
            </div>
          </div>
        </form>
      </div>
      <div className="modal-backdrop bg-black/40 backdrop-blur-xs" onClick={onClose} />
    </div>
  );
}
