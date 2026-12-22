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
                  ? 'bg-primary text-primary-content shadow-xs'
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
                    placeholder="เช่น Retirement Planning, การวางแผนภาษี"
                    className="input input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">
                    แท็กสำหรับค้นหา (Metadata — ไม่แสดงพืดหน้าบทความ)
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    placeholder="เช่น #RetirementPlanning #Tax #Longevity"
                    className="input input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>
              </div>

              {/* Series & Episode Metadata (Publishing Guide V1.0 §01/§03) */}
              <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300/60 space-y-3">
                <div className="text-xs font-black text-primary">ข้อมูลซีรีส์ &amp; หมายเลขตอน (ถ้ามี)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-base-content/75">ชื่อซีรีส์ (Series)</label>
                    <input
                      type="text"
                      value={formData.seriesName || ''}
                      onChange={(e) => setFormData({ ...formData, seriesName: e.target.value })}
                      placeholder="เช่น Retirement Planning Series"
                      className="input input-sm input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-base-content/75">บท / Chapter</label>
                    <input
                      type="text"
                      value={formData.chapter || ''}
                      onChange={(e) => setFormData({ ...formData, chapter: e.target.value })}
                      placeholder="เช่น Chapter 1 — เข้าใจชีวิตและการเกษียณ"
                      className="input input-sm input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-base-content/75">รหัสตอนถาวร (EP01–EP36)</label>
                    <input
                      type="text"
                      value={formData.episodeCode || ''}
                      onChange={(e) => setFormData({ ...formData, episodeCode: e.target.value })}
                      placeholder="เช่น EP07"
                      className="input input-sm input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-base-content/75">ลำดับตอน (ตัวเลขสำหรับเรียง)</label>
                    <input
                      type="number"
                      min="1"
                      max="999"
                      value={formData.episodeOrder ?? ''}
                      onChange={(e) => setFormData({ ...formData, episodeOrder: e.target.value })}
                      placeholder="เช่น 7"
                      className="input input-sm input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                </div>
              </div>

              {/* Per-Article SEO & Cover Alt Text (Publishing Guide V1.0 §04/§05) */}
              <div className="p-4 rounded-2xl bg-primary/5 border border-primary/15 space-y-3">
                <div className="text-xs font-black text-primary">SEO, URL Slug &amp; Alt Text ภาพปก</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-base-content/75">URL Slug (/journal/...)</label>
                    <input
                      type="text"
                      value={formData.slug || ''}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="เว้นว่างเพื่อสร้างอัตโนมัติ เช่น inflation-silent-enemy"
                      className="input input-sm input-bordered w-full rounded-xl bg-base-100 font-mono text-xs"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-base-content/75">คำอธิบายภาพปก (Alt Text)</label>
                    <input
                      type="text"
                      value={formData.imageAlt || ''}
                      onChange={(e) => setFormData({ ...formData, imageAlt: e.target.value })}
                      placeholder="อธิบายสิ่งที่เห็นในภาพปกจริง"
                      className="input input-sm input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-base-content/75">SEO Title (ถ้าต่างจาก H1)</label>
                  <input
                    type="text"
                    value={formData.seoTitle || ''}
                    onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                    placeholder="ชื่อเรื่องสำหรับผลค้นหา Google"
                    className="input input-sm input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-base-content/75">Meta Description</label>
                  <textarea
                    rows={2}
                    value={formData.metaDescription || ''}
                    onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                    placeholder="คำอธิบายสั้น 120–160 ตัวอักษรสำหรับ Google Search"
                    className="textarea textarea-sm textarea-bordered w-full rounded-xl bg-base-100 leading-relaxed"
                  />
                </div>
              </div>

              <FileUploadZone
                label="รูปภาพหน้าปกบทความ (Cover Image)"
                accept="image"
                value={formData.imageUrl}
                onChange={(url) => setFormData((prev) => ({ ...prev, imageUrl: url }))}
                helpText="คลิกปุ่ม + เพื่ออัปโหลดรูปภาพปกจากคอมพิวเตอร์ หรือใส่ URL รูปภาพ"
              />

              <CoverFramePicker
                value={formData.imageUrl}
                onChange={(framedUrl) => setFormData((prev) => ({ ...prev, imageUrl: framedUrl }))}
                label="🖼️ ปรับแต่งเฟรมหน้าปกบทความ (ตั้งจุดโฟกัส / ระยะซูม 16:9)"
              />

              <FileUploadZone
                label="เอกสารแนบประกอบบทความ (PDF — ไม่บังคับ)"
                accept="pdf"
                value={formData.pdfUrl || ''}
                onChange={(url) => setFormData((prev) => ({ ...prev, pdfUrl: url }))}
                helpText="อัปโหลดไฟล์ PDF (เช่น คู่มือ เอกสารสรุป หรือไฟล์ประกอบบทความ) หรือวาง URL ไฟล์ PDF เพื่อให้ผู้อ่านเปิดอ่านและดาวน์โหลดได้"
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
