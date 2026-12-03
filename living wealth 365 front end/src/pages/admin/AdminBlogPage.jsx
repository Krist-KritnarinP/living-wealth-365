import { useState } from 'react';
import { Plus, Trash2, Eye, EyeOff, Shield, Edit2, Move, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/common/DashboardLayout';
import FileUploadZone from '../../components/common/FileUploadZone';
import CoverFramePicker from '../../components/common/CoverFramePicker';
import FramedImage from '../../components/common/FramedImage';
import SecurityConfirmModal from '../../components/common/SecurityConfirmModal';
import QuickFrameModal from '../../components/admin/QuickFrameModal';
import BlogLivePreview from '../../components/admin/preview/BlogLivePreview';
import { AutoSaveBanner, FieldError } from '../../components/admin/AutoSaveBanner';
import { useAutoSaveDraft } from '../../hooks/useAutoSaveDraft';
import { extractApiError } from '../../utils/draftStorage';
import { logActivity } from '../../utils/activityLogger';

export default function AdminBlogPage() {
  const { posts, addPost, updatePost, deletePost } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('form'); // 'form' | 'preview'
  const [editingPost, setEditingPost] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [savingMode, setSavingMode] = useState(null); // 'draft' | 'publish' | null

  // 🖼️ Quick Frame Modal State
  const [quickFrameTarget, setQuickFrameTarget] = useState(null);
  const [quickFrameOpen, setQuickFrameOpen] = useState(false);

  // 🔐 Security 2-Step Verification Modal State
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [securityAction, setSecurityAction] = useState('delete'); // 'active' | 'edit_auth' | 'delete'
  const [pendingTarget, setPendingTarget] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    category: 'การวางแผนภาษี',
    pillar: 'JOURNAL',
    postType: 'ARTICLE',
    authorName: 'Admin A & Admin B',
    tags: '',
    excerpt: '',
    content: '',
    imageUrl: '',
    readTime: '5 นาที',
  });

  const handleOpenAdd = () => {
    setEditingPost(null);
    setFormData({
      title: '',
      category: 'การวางแผนภาษี',
      pillar: 'JOURNAL',
      postType: 'ARTICLE',
      authorName: 'Admin A & Admin B',
      tags: '',
      excerpt: '',
      content: '',
      imageUrl: '',
      readTime: '5 นาที',
    });
    setModalTab('form');
    setModalOpen(true);
  };

  // 🖼️ Quick Cover Frame Handler
  const handleOpenQuickFrame = (post) => {
    setQuickFrameTarget(post);
    setQuickFrameOpen(true);
  };

  const handleSaveQuickFrame = (framedUrl) => {
    if (!quickFrameTarget) return;
    updatePost(quickFrameTarget.id, { imageUrl: framedUrl });
    logActivity({
      actionType: 'UPDATE',
      entityType: 'ARTICLE',
      targetTitle: quickFrameTarget.title,
      details: 'ปรับแต่งเฟรมและจุดโฟกัสภาพปกบทความแบบด่วน',
    });
    showToast(`อัปเดตเฟรมภาพปกบทความ "${quickFrameTarget.title}" สำเร็จ`, 'success');
  };

  // 🔐 Step 1: Trigger Security PIN BEFORE Toggling Publish/Active
  const handleRequestTogglePublish = (post) => {
    setPendingTarget(post);
    setSecurityAction('active');
    setSecurityModalOpen(true);
  };

  // 🔐 Step 1: Trigger Security PIN BEFORE Opening Edit Screen
  const handleRequestEdit = (post) => {
    setPendingTarget(post);
    setSecurityAction('edit_auth');
    setSecurityModalOpen(true);
  };

  // 🔐 Step 1: Trigger Security PIN BEFORE Deleting Post
  const handleRequestDelete = (post) => {
    setPendingTarget(post);
    setSecurityAction('delete');
    setSecurityModalOpen(true);
  };

  const draftKey = editingPost ? `post_${editingPost.id}` : 'post_new';
  const { lastSavedAt, pendingDraft, clearDraft, dismissPendingDraft, formatSavedTime } =
    useAutoSaveDraft({
      draftKey,
      formData,
      isOpen: modalOpen,
    });

  const validatePostForm = (data, isDraft) => {
    const errors = {};
    if (!data.title || data.title.trim().length < 2) {
      errors.title = 'กรุณาระบุหัวข้อบทความอย่างน้อย 2 ตัวอักษร';
    }
    if (!isDraft && (!data.content || data.content.trim().length < 10)) {
      errors.content = 'กรุณาระบุเนื้อหาบทความอย่างน้อย 10 ตัวอักษรก่อนเผยแพร่ (หรือกด "บันทึกร่าง" แทน)';
    }
    return errors;
  };

  const handleSave = async (isDraft) => {
    const errors = validatePostForm(formData, isDraft);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      setModalTab('form');
      showToast(Object.values(errors)[0], 'error');
      return;
    }

    setSavingMode(isDraft ? 'draft' : 'publish');
    const payload = { ...formData, published: !isDraft };

    try {
      if (editingPost) {
        await updatePost(editingPost.id, payload);
        logActivity({
          actionType: 'UPDATE',
          entityType: 'ARTICLE',
          targetTitle: formData.title,
          details: isDraft
            ? `บันทึกร่างบทความ: หมวดหมู่ ${formData.category}`
            : `บันทึกการแก้ไขและเผยแพร่บทความ: หมวดหมู่ ${formData.category}`,
          securityPin: 'VERIFIED',
        });
        showToast(
          isDraft
            ? `บันทึกร่างบทความ "${formData.title}" เรียบร้อยแล้ว`
            : `อัปเดตและเผยแพร่บทความ "${formData.title}" เรียบร้อยแล้ว!`,
          'success'
        );
      } else {
        await addPost(payload);
        logActivity({
          actionType: 'CREATE',
          entityType: 'ARTICLE',
          targetTitle: formData.title,
          details: isDraft
            ? `สร้างฉบับร่างบทความ: ${formData.title}`
            : `สร้างและเผยแพร่บทความใหม่: ${formData.title} • หมวดหมู่ ${formData.category}`,
          securityPin: 'AUTO',
        });
        showToast(
          isDraft ? 'บันทึกร่างบทความเรียบร้อยแล้ว (ยังไม่แสดงบนหน้าเว็บ)' : 'สร้างและเผยแพร่บทความใหม่เรียบร้อยแล้ว!',
          'success'
        );
      }
      clearDraft();
      setFormErrors({});
      setFormData({
        title: '',
        category: 'วางแผนภาษี',
        pillar: 'JOURNAL',
        postType: 'ARTICLE',
        excerpt: '',
        content: '',
        imageUrl: '',
        readTime: '5 นาที',
        authorName: 'Admin A & Admin B',
        tags: '',
      });
      setEditingPost(null);
      setModalOpen(false);
    } catch (err) {
      showToast(extractApiError(err, 'ไม่สามารถบันทึกบทความได้ กรุณาตรวจสอบข้อมูลอีกครั้ง'), 'error');
    } finally {
      setSavingMode(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSave(false);
  };

  const handleConfirmSecurityAction = async (pin) => {
    if (!pendingTarget) return;

    if (securityAction === 'active') {
      const newStatus = !pendingTarget.published;
      try {
        await updatePost(pendingTarget.id, { published: newStatus });
        logActivity({
          actionType: 'STATUS_CHANGE',
          entityType: 'ARTICLE',
          targetTitle: pendingTarget.title,
          details: `ยืนยัน PIN (${pin}) สลับสถานะบทความเป็น: ${newStatus ? 'เผยแพร่สู่สาธารณะ' : 'ฉบับร่าง (ซ่อน)'}`,
          securityPin: pin,
        });
        showToast(
          newStatus ? 'เผยแพร่บทความเรียบร้อยแล้ว!' : 'เปลี่ยนสถานะเป็นฉบับร่างแล้ว',
          'info'
        );
        setSecurityModalOpen(false);
        setPendingTarget(null);
      } catch (err) {
        showToast(extractApiError(err, 'ไม่สามารถเปลี่ยนสถานะบทความได้'), 'error');
      }
    } else if (securityAction === 'edit_auth') {
      setEditingPost(pendingTarget);
      setFormData({
        title: pendingTarget.title || '',
        category: pendingTarget.category || 'การวางแผนภาษี',
        pillar: pendingTarget.pillar || 'JOURNAL',
        postType: pendingTarget.postType || 'ARTICLE',
        authorName: pendingTarget.authorName || (typeof pendingTarget.author === 'string' ? pendingTarget.author : 'Admin A & Admin B'),
        tags: pendingTarget.tags || '',
        excerpt: pendingTarget.excerpt || '',
        content: pendingTarget.content || '',
        imageUrl: pendingTarget.imageUrl || '',
        readTime: pendingTarget.readTime || '5 นาที',
      });
      logActivity({
        actionType: 'UPDATE_AUTH',
        entityType: 'ARTICLE',
        targetTitle: pendingTarget.title,
        details: `ยืนยันรหัส PIN (${pin}) สำเร็จ เข้าสู่หน้าจอแก้ไขบทความ`,
        securityPin: pin,
      });
      setSecurityModalOpen(false);
      setModalTab('form');
      setModalOpen(true);
      showToast(`รหัสถูกต้อง! เปิดสิทธิ์แก้ไขบทความ "${pendingTarget.title}"`, 'success');
    } else if (securityAction === 'delete') {
      try {
        await deletePost(pendingTarget.id);
        logActivity({
          actionType: 'DELETE',
          entityType: 'ARTICLE',
          targetTitle: pendingTarget.title,
          details: `ยืนยัน PIN (${pin}) ลบบทความ "${pendingTarget.title}" ออกจากระบบ`,
          securityPin: pin,
        });
        showToast(t('deleteSuccess'), 'info');
        setSecurityModalOpen(false);
        setPendingTarget(null);
      } catch (err) {
        showToast(extractApiError(err, 'ไม่สามารถลบบทความได้ กรุณาลองใหม่อีกครั้ง'), 'error');
      }
    }
  };

  return (
    <DashboardLayout type="admin">
      <div className="space-y-8 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-300/60 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-secondary flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              {t('cmsBlog')}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-primary">
              {t('cmsBlog')} ({posts.length})
            </h1>
            <p className="text-sm text-base-content/70">
              สร้าง แก้ไข และควบคุมการเผยแพร่บทความความรู้การเงิน
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="btn btn-primary btn-sm rounded-xl font-bold gap-2 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>เขียนบทความใหม่</span>
          </button>
        </div>

        {/* Posts Table */}
        <div className="zen-surface rounded-3xl p-6 border border-base-300/60 shadow-xs overflow-x-auto">
          <table className="table table-zebra w-full text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-base-300 text-base-content/70">
                <th className="min-w-50">รูปภาพ & หัวข้อบทความ</th>
                <th className="whitespace-nowrap">เสาหลัก & รูปแบบ</th>
                <th className="whitespace-nowrap">ผู้เขียน</th>
                <th className="whitespace-nowrap">วันที่เผยแพร่</th>
                <th className="whitespace-nowrap text-center min-w-[130px]">{t('status')}</th>
                <th className="text-right whitespace-nowrap">การจัดการ</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-base-200/50">
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-base-200 border border-base-300">
                        <FramedImage
                          src={post.imageUrl}
                          alt={post.title}
                          className="w-full h-full"
                        />
                      </div>
                      <div>
                        <div className="font-bold text-primary max-w-sm truncate">
                          {post.title}
                        </div>
                        <div className="text-xs text-base-content/50 font-mono">
                          /journal/{post.slug}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap">
                    <div className="flex flex-col gap-1 items-start">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20">
                        {post.pillar || 'JOURNAL'}
                      </span>
                      {post.postType && post.postType !== 'ARTICLE' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-secondary/15 text-secondary">
                          {post.postType}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap">
                    {post.authorName ||
                      (typeof post.author === 'object'
                        ? post.author?.name || post.author?.username
                        : post.author || 'Admin A & Admin B')}
                  </td>
                  <td className="whitespace-nowrap">
                    {post.publishedAt ||
                      (post.createdAt
                        ? new Date(post.createdAt).toLocaleDateString('th-TH', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })
                        : '-')}
                  </td>
                  <td className="whitespace-nowrap text-center">
                    <button
                      type="button"
                      onClick={() => handleRequestTogglePublish(post)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shadow-xs hover:shadow-sm cursor-pointer select-none ${
                        post.published
                          ? 'bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 border border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-slate-500/15 text-slate-600 hover:bg-slate-500/25 border border-slate-500/30 dark:bg-slate-500/20 dark:text-slate-300'
                      }`}
                      title="คลิกเพื่อสลับสถานะเผยแพร่ (ต้องยืนยันรหัสความปลอดภัย)"
                    >
                      {post.published ? (
                        <>
                          <Eye className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>เผยแพร่แล้ว</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                          <span>ฉบับร่าง</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenQuickFrame(post)}
                        className="btn btn-ghost btn-xs text-secondary hover:bg-secondary/15 gap-1 rounded-lg border border-secondary/30"
                        title="ปรับแต่งเฟรมและจุดโฟกัสภาพปกบทความ"
                      >
                        <Move className="w-3.5 h-3.5" />
                        <span className="font-bold text-[11px]">ปรับเฟรมปก</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRequestEdit(post)}
                        className="btn btn-ghost btn-circle btn-sm text-primary hover:bg-primary/10"
                        title="ยืนยันรหัสเพื่อแก้ไขบทความ"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRequestDelete(post)}
                        className="btn btn-ghost btn-circle btn-sm text-error hover:bg-error/10"
                        title="ยืนยันรหัสเพื่อลบบทความ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* New Post Modal */}
        {modalOpen && (
          <div className="modal modal-open z-60" role="dialog" aria-modal="true">
            <div className={`modal-box rounded-3xl liquid-glass-solid max-h-[90vh] overflow-y-auto p-6 sm:p-8 transition-all duration-300 ${
              modalTab === 'preview' ? 'max-w-4xl' : 'max-w-2xl'
            }`}>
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

              <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-4 text-xs sm:text-sm">
                <AutoSaveBanner
                  lastSavedAt={lastSavedAt}
                  pendingDraft={pendingDraft}
                  formatSavedTime={formatSavedTime}
                  onRestore={() => {
                    if (pendingDraft?.data) {
                      setFormData((prev) => ({ ...prev, ...pendingDraft.data }));
                      dismissPendingDraft();
                      showToast('กู้คืนฉบับร่างเรียบร้อยแล้ว', 'info');
                    }
                  }}
                  onClear={clearDraft}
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

                    {/* Pillar & Post Type */}
                    <div className="grid grid-cols-2 gap-4 w-full">
                      <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-xs font-bold text-base-content/80">เสาหลัก (Pillar)</label>
                        <select
                          value={formData.pillar}
                          onChange={(e) => setFormData({ ...formData, pillar: e.target.value })}
                          className="select select-bordered w-full rounded-xl bg-base-100"
                        >
                          <option value="LIFE">1. LIFE (สมดุลชีวิต 6 มิติ)</option>
                          <option value="WEALTH">2. WEALTH (สถาปัตยกรรมการเงิน)</option>
                          <option value="WELLBEING">3. WELLBEING (อายุวัฒนะ & สุขภาพ)</option>
                          <option value="INNER_LIFE">4. INNER_LIFE (โลกภายใน & สมาธิ)</option>
                          <option value="EARTH_ENERGY">5. EARTH_ENERGY (แร่ธาตุธรรมชาติ)</option>
                          <option value="JOURNAL">6. JOURNAL (วารสาร & ความคิด)</option>
                          <option value="ABOUT">7. ABOUT (ปรัชญา & เรื่องราว)</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-xs font-bold text-base-content/80">รูปแบบเนื้อหา (Type)</label>
                        <select
                          value={formData.postType}
                          onChange={(e) => setFormData({ ...formData, postType: e.target.value })}
                          className="select select-bordered w-full rounded-xl bg-base-100"
                        >
                          <option value="ARTICLE">บทความทั่วไป (Article)</option>
                          <option value="TOPS_NOTES">Admin A's Notes (บันทึกของ Admin A)</option>
                          <option value="JOURNEY">Admin B's Journey (บันทึกการเดินทางของ Admin B)</option>
                          <option value="EXPLORING">Exploring (การสำรวจร่วมกัน)</option>
                        </select>
                      </div>
                    </div>

                    {/* Author & Read Time */}
                    <div className="grid grid-cols-2 gap-4 w-full">
                      <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-xs font-bold text-base-content/80">ผู้เขียน (Author)</label>
                        <input
                          type="text"
                          value={formData.authorName}
                          onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                          placeholder="เช่น Admin A & Admin B, Admin A, หรือ Admin B"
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

                    {/* Category & Tags */}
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

                    {/* Cover Image Upload Zone */}
                    <FileUploadZone
                      label="รูปภาพหน้าปกบทความ (Cover Image)"
                      accept="image"
                      value={formData.imageUrl}
                      onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                      helpText="คลิกปุ่ม + เพื่ออัปโหลดรูปภาพปกจากคอมพิวเตอร์ หรือใส่ URL รูปภาพ"
                    />

                    {/* Interactive Cover Framing Picker */}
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
                      ></textarea>
                    </div>

                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-xs font-bold text-base-content/80">
                        เนื้อหาบทความ <span className="text-base-content/50 font-normal">(อย่างน้อย 10 ตัวอักษรเมื่อเผยแพร่)</span>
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
                      ></textarea>
                      <FieldError message={formErrors.content} />
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <BlogLivePreview post={formData} />
                  </div>
                )}

                {/* Modal Actions */}
                <div className="modal-action flex flex-wrap items-center justify-between gap-2 border-t border-base-300/60 pt-4">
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
                        : editingPost
                        ? 'บันทึก & เผยแพร่'
                        : `${t('save')} & เผยแพร่บทความ`}
                    </button>
                  </div>
                </div>
              </form>
            </div>
            <div className="modal-backdrop bg-black/40 backdrop-blur-xs" onClick={() => setModalOpen(false)}></div>
          </div>
        )}

        {/* 🔐 Security 2-Step Verification Modal for Active, Edit, and Delete */}
        <SecurityConfirmModal
          isOpen={securityModalOpen}
          action={securityAction}
          itemName={pendingTarget?.title}
          title={
            securityAction === 'delete'
              ? `ยืนยันการลบบทความ "${pendingTarget?.title}"`
              : securityAction === 'active'
              ? `ยืนยันเปลี่ยนสถานะเผยแพร่บทความ "${pendingTarget?.title}"`
              : `ยืนยันรหัสความปลอดภัยเพื่อแก้ไขบทความ "${pendingTarget?.title}"`
          }
          warningText={
            securityAction === 'delete'
              ? 'การลบบทความนี้จะทำให้ไม่แสดงผลในคลังความรู้อีกต่อไป กรุณากรอกรหัส 4 หลักเพื่อยืนยันความปลอดภัย'
              : undefined
          }
          summaryList={
            securityAction === 'active'
              ? [
                  { label: 'ชื่อบทความ', value: pendingTarget?.title },
                  {
                    label: 'สถานะปัจจุบัน',
                    value: pendingTarget?.published ? 'เผยแพร่แล้ว' : 'ฉบับร่าง',
                  },
                  {
                    label: 'สถานะใหม่ที่จะเปลี่ยน',
                    value: pendingTarget?.published ? 'ฉบับร่าง (ซ่อน)' : 'เผยแพร่สู่สาธารณะ',
                  },
                ]
              : securityAction === 'edit_auth'
              ? [
                  { label: 'ชื่อบทความ', value: pendingTarget?.title },
                  { label: 'หมวดหมู่', value: pendingTarget?.category },
                  { label: 'ผู้เขียน', value: pendingTarget?.authorName || pendingTarget?.author || '-' },
                ]
              : []
          }
          confirmButtonText={
            securityAction === 'delete'
              ? 'ยืนยันการลบบทความถาวร'
              : securityAction === 'active'
              ? 'ยืนยันเปลี่ยนสถานะ'
              : 'ยืนยันรหัสเพื่อเข้าแก้ไข'
          }
          onConfirm={handleConfirmSecurityAction}
          onClose={() => {
            setSecurityModalOpen(false);
            setPendingTarget(null);
          }}
        />
        {/* 🖼️ Quick Cover Frame Modal */}
        <QuickFrameModal
          isOpen={quickFrameOpen}
          onClose={() => {
            setQuickFrameOpen(false);
            setQuickFrameTarget(null);
          }}
          itemTitle={quickFrameTarget?.title}
          imageUrl={quickFrameTarget?.imageUrl}
          onSave={handleSaveQuickFrame}
        />
      </div>
    </DashboardLayout>
  );
}
