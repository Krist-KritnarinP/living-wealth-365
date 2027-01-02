import { useState } from 'react';
import { Plus, Trash2, Eye, EyeOff, Edit2, Move, Copy, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { postsApi } from '../../api';
import DashboardLayout from '../../components/common/DashboardLayout';
import FramedImage from '../../components/common/FramedImage';
import SecurityConfirmModal from '../../components/common/SecurityConfirmModal';
import QuickFrameModal from '../../components/admin/QuickFrameModal';
import BlogFormModal from '../../components/admin/blog/BlogFormModal';
import { useAutoSaveDraft } from '../../hooks/useAutoSaveDraft';
import { extractApiError } from '../../utils/draftStorage';
import { copyText } from '../../utils/copyText';
import { logActivity } from '../../utils/activityLogger';
import {
  getPostTypeLabel,
  normalizeBlogPillar,
} from '../../constants/blogMeta';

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
    slug: '',
    category: 'Retirement Planning',
    pillar: 'WEALTH',
    postType: 'ARTICLE',
    authorName: 'ทีมงาน Living Wealth 365',
    tags: '',
    excerpt: '',
    content: '',
    imageUrl: '',
    pdfUrl: '',
    readTime: '5 นาที',
    seriesName: '',
    chapter: '',
    episodeCode: '',
    episodeOrder: '',
    seoTitle: '',
    metaDescription: '',
    imageAlt: '',
  });

  const handleOpenAdd = () => {
    setEditingPost(null);
    setFormData({
      title: '',
      slug: '',
      category: 'Retirement Planning',
      pillar: 'WEALTH',
      postType: 'ARTICLE',
      authorName: 'ทีมงาน Living Wealth 365',
      tags: '',
      excerpt: '',
      content: '',
      imageUrl: '',
      pdfUrl: '',
      readTime: '5 นาที',
      seriesName: '',
      chapter: '',
      episodeCode: '',
      episodeOrder: '',
      seoTitle: '',
      metaDescription: '',
      imageAlt: '',
    });
    setModalTab('form');
    setModalOpen(true);
  };

  // 🖼️ Quick Cover Frame Handler
  const handleOpenQuickFrame = (post) => {
    setQuickFrameTarget(post);
    setQuickFrameOpen(true);
  };

  const handleSaveQuickFrame = async (framedUrl) => {
    if (!quickFrameTarget) return;
    try {
      await updatePost(quickFrameTarget.id, { imageUrl: framedUrl });
      logActivity({
        actionType: 'UPDATE',
        entityType: 'ARTICLE',
        targetTitle: quickFrameTarget.title,
        details: 'ปรับแต่งเฟรมและจุดโฟกัสภาพปกบทความแบบด่วน',
      });
      showToast(`อัปเดตเฟรมภาพปกบทความ "${quickFrameTarget.title}" สำเร็จ`, 'success');
    } catch (err) {
      showToast(extractApiError(err, 'ไม่สามารถอัปเดตเฟรมภาพปกได้'), 'error');
    }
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
        slug: '',
        category: 'Retirement Planning',
        pillar: 'WEALTH',
        postType: 'ARTICLE',
        authorName: 'ทีมงาน Living Wealth 365',
        tags: '',
        excerpt: '',
        content: '',
        imageUrl: '',
        pdfUrl: '',
        readTime: '5 นาที',
        seriesName: '',
        chapter: '',
        episodeCode: '',
        episodeOrder: '',
        seoTitle: '',
        metaDescription: '',
        imageAlt: '',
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
      let targetPost = pendingTarget;
      if (!targetPost.content && targetPost.slug) {
        try {
          const fetched = await postsApi.getBySlug(targetPost.slug);
          if (fetched) targetPost = { ...targetPost, ...fetched };
        } catch (err) {
          showToast(extractApiError(err, 'ไม่สามารถโหลดเนื้อหาบทความฉบับเต็มได้'), 'error');
          return;
        }
      }
      setEditingPost(targetPost);
      setFormData({
        title: targetPost.title || '',
        slug: targetPost.slug || '',
        category: targetPost.category || 'Retirement Planning',
        pillar: normalizeBlogPillar(targetPost.pillar),
        postType: targetPost.postType || 'ARTICLE',
        authorName: targetPost.authorName || (typeof targetPost.author === 'string' ? targetPost.author : 'ทีมงาน Living Wealth 365'),
        tags: targetPost.tags || '',
        excerpt: targetPost.excerpt || '',
        content: targetPost.content || '',
        imageUrl: targetPost.imageUrl || '',
        pdfUrl: targetPost.pdfUrl || '',
        readTime: targetPost.readTime || '5 นาที',
        seriesName: targetPost.seriesName || '',
        chapter: targetPost.chapter || '',
        episodeCode: targetPost.episodeCode || '',
        episodeOrder: targetPost.episodeOrder ?? '',
        seoTitle: targetPost.seoTitle || '',
        metaDescription: targetPost.metaDescription || '',
        imageAlt: targetPost.imageAlt || '',
      });
      logActivity({
        actionType: 'UPDATE_AUTH',
        entityType: 'ARTICLE',
        targetTitle: targetPost.title,
        details: `ยืนยันรหัส PIN (${pin}) สำเร็จ เข้าสู่หน้าจอแก้ไขบทความ`,
        securityPin: pin,
      });
      setSecurityModalOpen(false);
      setModalTab('form');
      setModalOpen(true);
      showToast(`รหัสถูกต้อง! เปิดสิทธิ์แก้ไขบทความ "${targetPost.title}"`, 'success');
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-300/50 pb-5">
          <div className="space-y-1">
            <h1 className="editorial-display text-2xl sm:text-3xl font-extrabold text-primary tabular-nums">
              {t('cmsBlog')} ({posts.length})
            </h1>
            <p className="text-sm sm:text-base text-base-content/75">
              สร้าง แก้ไข และควบคุมการเผยแพร่บทความความรู้การเงิน
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="btn btn-primary btn-md rounded-full font-bold gap-2 px-5 shadow-xs self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 shrink-0" />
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
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {post.episodeCode && (
                            <span className="px-1.5 py-0.5 rounded-md bg-secondary/15 text-secondary text-[10px] font-black shrink-0">
                              {post.episodeCode}
                            </span>
                          )}
                          <div className="font-bold text-primary max-w-sm truncate">
                            {post.title}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-base-content/55 font-mono">
                          <span className="truncate max-w-[260px]">/journal/{post.slug}</span>
                          <button
                            type="button"
                            onClick={async () => {
                              const ok = await copyText(`${window.location.origin}/journal/${post.slug}`);
                              if (ok) {
                                showToast('คัดลอก URL บทความแล้ว', 'success');
                              } else {
                                showToast('ไม่สามารถคัดลอก URL ได้ในเบราว์เซอร์นี้', 'error');
                              }
                            }}
                            className="btn btn-ghost btn-xs px-1 h-5 min-h-0 text-base-content/55 hover:text-primary"
                            title="คัดลอก URL จริงสำหรับจดลงทะเบียนบทความ"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          {post.pdfUrl && (
                            <span
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-error/12 text-error border border-error/25 text-[10px] font-sans font-bold"
                              title="มีไฟล์ PDF แนบประกอบบทความ"
                            >
                              <FileText className="w-2.5 h-2.5" />
                              PDF
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap">
                    <div className="flex flex-col gap-1 items-start">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20">
                        {post.pillar || 'WEALTH'}
                      </span>
                      {post.postType && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-secondary/15 text-secondary">
                          {getPostTypeLabel(post.postType)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap">
                    {post.authorName ||
                      (typeof post.author === 'object'
                        ? post.author?.name || post.author?.username
                        : post.author || 'ทีมงาน Living Wealth 365')}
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

        <BlogFormModal
          isOpen={modalOpen}
          editingPost={editingPost}
          modalTab={modalTab}
          setModalTab={setModalTab}
          formData={formData}
          setFormData={setFormData}
          formErrors={formErrors}
          setFormErrors={setFormErrors}
          savingMode={savingMode}
          lastSavedAt={lastSavedAt}
          pendingDraft={pendingDraft}
          formatSavedTime={formatSavedTime}
          onRestoreDraft={() => {
            if (pendingDraft?.data) {
              setFormData((prev) => ({ ...prev, ...pendingDraft.data }));
              dismissPendingDraft();
              showToast('กู้คืนฉบับร่างเรียบร้อยแล้ว', 'info');
            }
          }}
          onClearDraft={clearDraft}
          onSaveDraft={() => handleSave(true)}
          onSubmit={handleSubmit}
          onClose={() => {
            setFormErrors({});
            setModalOpen(false);
          }}
          t={t}
        />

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
