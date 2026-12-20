import { useState, useEffect } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Move,
  Presentation,
  MessageSquareQuote,
  Star,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { workshopsApi } from '../../api';
import { ROUTES } from '../../constants/routes';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/common/DashboardLayout';
import FramedImage from '../../components/common/FramedImage';
import QuickFrameModal from "../../components/admin/QuickFrameModal";
import WorkshopFormModal from "../../components/admin/workshops/WorkshopFormModal";
import ConfirmModal from '../../components/common/ConfirmModal';
import { useAutoSaveDraft } from '../../hooks/useAutoSaveDraft';
import { extractApiError } from '../../utils/draftStorage';
import { logActivity } from '../../utils/activityLogger';

const TRACK_OPTIONS = [
  { id: 'AROMA_WELLNESS', label: 'ปรุงน้ำหอม Essential Oil & พลังงาน' },
  { id: 'CORPORATE_SQ', label: 'Corporate Wellbeing & ภาวะผู้นำ (SQ)' },
  { id: 'CRYSTAL', label: 'ทำหินมงคล & แร่ธาตุ' },
  { id: 'LIFE_WEALTH', label: 'ศาสตร์ชีวิต & การเงิน' },
  { id: 'WELLBEING_THERAPY', label: 'บำบัด สมาธิ & คำปรึกษา' },
];

// Helpers to convert structured arrays <-> clean multi-line text for quick admin editing
const linesToArray = (text) =>
  String(text || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

const arrayToLines = (arr) => (Array.isArray(arr) ? arr.join('\n') : '');

const whatAndHowToText = (arr) =>
  Array.isArray(arr)
    ? arr.map((item) => `${item.title || ''} | ${item.detail || ''}`).join('\n')
    : '';

const textToWhatAndHow = (text) =>
  linesToArray(text).map((line, idx) => {
    const [title, ...rest] = line.split('|');
    return {
      step: String(idx + 1).padStart(2, '0'),
      title: (title || '').trim(),
      detail: rest.join('|').trim(),
    };
  });

const agendaToText = (arr) =>
  Array.isArray(arr)
    ? arr.map((item) => `${item.time || ''} | ${item.topic || ''}`).join('\n')
    : '';

const textToAgenda = (text) =>
  linesToArray(text).map((line) => {
    const [time, ...rest] = line.split('|');
    return {
      time: (time || '').trim(),
      topic: rest.join('|').trim() || (time || '').trim(),
    };
  });

const creditsToText = (arr) =>
  Array.isArray(arr)
    ? arr
        .map((c) => [c.name || '', c.orgType || '', c.participants || '', c.note || ''].join(' | '))
        .join('\n')
    : '';

const textToCredits = (text) =>
  linesToArray(text).map((line) => {
    const [name = '', orgType = '', participants = '', note = ''] = line
      .split('|')
      .map((s) => s.trim());
    return { name, orgType, participants, note };
  });

const EMPTY_FORM = {
  title: '',
  slug: '',
  track: 'CRYSTAL',
  audiences: ['CORPORATE', 'SMALL_GROUP'],
  subtitle: '',
  duration: '2.5 – 3 ชั่วโมง',
  groupSize: '6–12 คน (กลุ่มเล็ก) / 20–60 คน (องค์กร)',
  format: 'On-site / Studio / ออฟฟิศองค์กร',
  facilitator: 'ทีมงาน Living Wealth 365',
  imageUrl: '',
  painPointsText: '',
  whatAndHowText: '',
  outcomesText: '',
  highlightsText: '',
  agendaText: '',
  takeaways: '',
  creditsText: '',
  slidesText: '',
  isActive: true,
  sortOrder: 0,
};

export default function AdminWorkshopsPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('workshops'); // 'workshops' | 'feedbacks'
  const [workshops, setWorkshops] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Editor Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('form'); // 'form' | 'preview'
  const [editingWorkshop, setEditingWorkshop] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  // Quick Frame Modal state
  const [quickFrameTarget, setQuickFrameTarget] = useState(null);
  const [quickFrameOpen, setQuickFrameOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([workshopsApi.getAll(), workshopsApi.getFeedbacks()])
      .then(([wsList, fbList]) => {
        if (!active) return;
        setWorkshops(Array.isArray(wsList) ? wsList : []);
        setFeedbacks(Array.isArray(fbList) ? fbList : []);
      })
      .catch((err) => {
        if (!active) return;
        showToast('ไม่สามารถโหลดข้อมูลเวิร์กชอปได้ กรุณาลองใหม่', 'error');
        console.error('[AdminWorkshopsPage] load error:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleOpenAdd = () => {
    setEditingWorkshop(null);
    setFormData(EMPTY_FORM);
    setModalTab('form');
    setModalOpen(true);
  };

  const handleOpenEdit = (ws) => {
    setEditingWorkshop(ws);
    setFormData({
      title: ws.title || '',
      slug: ws.slug || '',
      track: ws.track || 'CRYSTAL',
      audiences: Array.isArray(ws.audiences) ? ws.audiences : ['CORPORATE', 'SMALL_GROUP'],
      subtitle: ws.subtitle || '',
      duration: ws.duration || '',
      groupSize: ws.groupSize || '',
      format: ws.format || '',
      facilitator: ws.facilitator || 'ทีมงาน Living Wealth 365',
      imageUrl: ws.imageUrl || '',
      painPointsText: arrayToLines(ws.painPoints),
      whatAndHowText: whatAndHowToText(ws.whatAndHow),
      outcomesText: arrayToLines(ws.outcomes),
      highlightsText: arrayToLines(ws.highlights),
      agendaText: agendaToText(ws.agenda),
      takeaways: ws.takeaways || '',
      creditsText: creditsToText(ws.credits),
      slidesText: arrayToLines(ws.slides),
      isActive: ws.isActive ?? true,
      sortOrder: ws.sortOrder ?? 0,
    });
    setModalTab('form');
    setModalOpen(true);
  };

  const buildPayloadFromForm = () => {
    const trackObj = TRACK_OPTIONS.find((t) => t.id === formData.track);
    return {
      title: formData.title.trim(),
      slug: formData.slug.trim() || undefined,
      track: formData.track,
      trackLabel: trackObj?.label || 'เวิร์กชอปพิเศษ',
      audiences: formData.audiences,
      subtitle: formData.subtitle.trim(),
      duration: formData.duration.trim(),
      groupSize: formData.groupSize.trim(),
      format: formData.format.trim(),
      facilitator: formData.facilitator.trim(),
      imageUrl: formData.imageUrl.trim() || null,
      painPoints: linesToArray(formData.painPointsText),
      whatAndHow: textToWhatAndHow(formData.whatAndHowText),
      outcomes: linesToArray(formData.outcomesText),
      highlights: linesToArray(formData.highlightsText),
      agenda: textToAgenda(formData.agendaText),
      takeaways: formData.takeaways.trim(),
      credits: textToCredits(formData.creditsText),
      slides: linesToArray(formData.slidesText),
      isActive: formData.isActive,
      sortOrder: Number(formData.sortOrder) || 0,
    };
  };

  const [formErrors, setFormErrors] = useState({});
  const draftKey = editingWorkshop ? `workshop_${editingWorkshop.id}` : 'workshop_new';
  const { lastSavedAt, pendingDraft, clearDraft, dismissPendingDraft, formatSavedTime } =
    useAutoSaveDraft({
      draftKey,
      formData,
      isOpen: modalOpen,
    });

  const saveWorkshopWithStatus = async (isDraft) => {
    const errors = {};
    if (!formData.title.trim()) {
      errors.title = 'กรุณาระบุชื่อหลักสูตรเวิร์กชอป';
    }
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      setModalTab('form');
      showToast(errors.title, 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = { ...buildPayloadFromForm(), isActive: !isDraft };
      if (editingWorkshop) {
        const updated = await workshopsApi.update(editingWorkshop.id, payload);
        setWorkshops((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
        logActivity({
          actionType: 'UPDATE',
          entityType: 'WORKSHOP',
          targetTitle: updated.title,
          details: `${isDraft ? 'บันทึกร่าง' : 'แก้ไขและเผยแพร่'}หลักสูตรเวิร์กชอป: ${updated.title}`,
        });
        showToast(
          isDraft ? 'บันทึกร่างเวิร์กชอปเรียบร้อยแล้ว' : 'บันทึกและเผยแพร่เวิร์กชอปเรียบร้อยแล้ว',
          'success'
        );
      } else {
        const created = await workshopsApi.create(payload);
        setWorkshops((prev) => [created, ...prev]);
        logActivity({
          actionType: 'CREATE',
          entityType: 'WORKSHOP',
          targetTitle: created.title,
          details: `${isDraft ? 'สร้างฉบับร่าง' : 'สร้างและเผยแพร่'}หลักสูตรเวิร์กชอปใหม่: ${created.title}`,
        });
        showToast(
          isDraft ? 'บันทึกร่างเวิร์กชอปเรียบร้อยแล้ว (ยังไม่แสดงบนหน้าเว็บ)' : 'สร้างและเผยแพร่หลักสูตรเวิร์กชอปใหม่เรียบร้อยแล้ว',
          'success'
        );
      }
      clearDraft();
      setFormErrors({});
      setModalOpen(false);
    } catch (err) {
      showToast(extractApiError(err, 'ไม่สามารถบันทึกเวิร์กชอปได้'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveWorkshop = (e) => {
    e.preventDefault();
    saveWorkshopWithStatus(false);
  };

  const handleToggleActive = async (ws) => {
    try {
      const updated = await workshopsApi.update(ws.id, { isActive: !ws.isActive });
      setWorkshops((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
      showToast(
        updated.isActive ? 'เปิดเผยแพร่เวิร์กชอปแล้ว' : 'ซ่อนเวิร์กชอปจากหน้าเว็บแล้ว',
        'info'
      );
    } catch {
      showToast('ไม่สามารถเปลี่ยนสถานะได้', 'error');
    }
  };

  const [confirmTarget, setConfirmTarget] = useState(null);

  const handleDeleteWorkshop = (ws) => {
    setConfirmTarget({
      type: 'workshop',
      item: ws,
      title: 'ยืนยันการลบหลักสูตรเวิร์กชอป',
      message: `ยืนยันการลบหลักสูตร "${ws.title}" และรีวิวที่ผูกอยู่ทั้งหมด?`,
      confirmLabel: 'ลบหลักสูตร',
    });
  };

  const handleSaveQuickFrame = async (newFramedUrl) => {
    if (!quickFrameTarget) return;
    try {
      const updated = await workshopsApi.update(quickFrameTarget.id, { imageUrl: newFramedUrl });
      setWorkshops((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
      showToast('อัปเดตเฟรมภาพปกเรียบร้อยแล้ว', 'success');
    } catch {
      showToast('ไม่สามารถบันทึกเฟรมภาพปกได้', 'error');
    }
  };

  const handleToggleFeedbackApproval = async (fb) => {
    try {
      const updated = await workshopsApi.updateFeedback(fb.id, { isApproved: !fb.isApproved });
      setFeedbacks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      showToast(
        updated.isApproved ? 'แสดงความคิดเห็นบนหน้าเว็บแล้ว' : 'ซ่อนความคิดเห็นจากหน้าเว็บแล้ว',
        'info'
      );
    } catch {
      showToast('ไม่สามารถอัปเดตสถานะรีวิวได้', 'error');
    }
  };

  const handleDeleteFeedback = (fb) => {
    setConfirmTarget({
      type: 'feedback',
      item: fb,
      title: 'ยืนยันการลบความคิดเห็น',
      message: `ยืนยันการลบความคิดเห็นจาก "${fb.authorName}"?`,
      confirmLabel: 'ลบความคิดเห็น',
    });
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    const { type, item } = confirmTarget;
    setConfirmTarget(null);
    if (type === 'workshop') {
      try {
        await workshopsApi.delete(item.id);
        setWorkshops((prev) => prev.filter((w) => w.id !== item.id));
        setFeedbacks((prev) => prev.filter((f) => f.workshopId !== item.id));
        logActivity({
          actionType: 'DELETE',
          entityType: 'WORKSHOP',
          targetTitle: item.title,
          details: `ลบหลักสูตรเวิร์กชอป: ${item.title}`,
        });
        showToast('ลบหลักสูตรเวิร์กชอปเรียบร้อยแล้ว', 'info');
      } catch {
        showToast('ไม่สามารถลบหลักสูตรได้', 'error');
      }
    } else if (type === 'feedback') {
      try {
        await workshopsApi.deleteFeedback(item.id);
        setFeedbacks((prev) => prev.filter((f) => f.id !== item.id));
        showToast('ลบความคิดเห็นเรียบร้อยแล้ว', 'info');
      } catch {
        showToast('ไม่สามารถลบความคิดเห็นได้', 'error');
      }
    }
  };

  const toggleAudience = (audId) => {
    setFormData((prev) => {
      const has = prev.audiences.includes(audId);
      const next = has
        ? prev.audiences.filter((a) => a !== audId)
        : [...prev.audiences, audId];
      return { ...prev, audiences: next.length > 0 ? next : [audId] };
    });
  };

  return (
    <DashboardLayout type="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-300/50 pb-5">
          <div className="space-y-1">
            <h1 className="editorial-display text-2xl sm:text-3xl font-extrabold text-primary">
              จัดการเวิร์กชอป &amp; รีวิวผู้เข้าร่วม
            </h1>
            <p className="text-sm sm:text-base text-base-content/75">
              แก้ไขรายละเอียด Pain Point, กระบวนการ, เครดิตองค์กร, สไลด์พรีเซ้นต์ และดูแลรีวิวผู้เข้าร่วม
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <Link
              to={ROUTES.WORKSHOPS}
              target="_blank"
              className="btn lw-glass-pill btn-sm sm:btn-md rounded-full gap-1.5 font-semibold text-primary border"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span>ดูหน้า Workshops</span>
            </Link>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="btn btn-primary btn-sm sm:btn-md rounded-full gap-1.5 font-bold px-5"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>เพิ่มเวิร์กชอปใหม่</span>
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 pb-1">
          <button
            type="button"
            onClick={() => setActiveTab('workshops')}
            className={`btn btn-sm sm:btn-md rounded-full gap-2 tabular-nums ${
              activeTab === 'workshops' ? 'btn-primary' : 'lw-glass-pill text-base-content/85 border'
            }`}
          >
            <Presentation className="w-4 h-4 shrink-0" />
            <span>หลักสูตร Workshops ({workshops.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('feedbacks')}
            className={`btn btn-sm sm:btn-md rounded-full gap-2 tabular-nums ${
              activeTab === 'feedbacks' ? 'btn-primary' : 'lw-glass-pill text-base-content/85 border'
            }`}
          >
            <MessageSquareQuote className="w-4 h-4" />
            <span>รีวิว &amp; ความคิดเห็น ({feedbacks.length})</span>
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : activeTab === 'workshops' ? (
          /* TAB 1: WORKSHOPS LIST */
          <div className="grid grid-cols-1 gap-4">
            {workshops.map((ws) => (
              <div
                key={ws.id}
                className="rounded-2xl zen-surface border border-base-300/60 p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center gap-4 justify-between"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <div className="w-24 h-16 rounded-xl overflow-hidden shrink-0 border border-base-300/60 bg-base-200">
                    <FramedImage
                      src={ws.imageUrl}
                      alt={ws.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge badge-primary badge-xs font-bold">
                        {ws.trackLabel}
                      </span>
                      <span
                        className={`badge badge-xs font-bold ${
                          ws.isActive ? 'badge-success text-white' : 'badge-ghost'
                        }`}
                      >
                        {ws.isActive ? 'เผยแพร่อยู่' : 'ซ่อนอยู่'}
                      </span>
                      <span className="text-xs text-base-content/60">
                        นำโดย {ws.facilitator}
                      </span>
                    </div>
                    <h3 className="font-black text-base sm:text-lg text-primary truncate">
                      {ws.title}
                    </h3>
                    <p className="text-xs text-base-content/70 line-clamp-1">
                      /workshops/{ws.slug} • {(ws.credits || []).length} เครดิต •{' '}
                      {(ws.feedbacks || []).length} รีวิว
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickFrameTarget(ws);
                      setQuickFrameOpen(true);
                    }}
                    className="btn btn-ghost btn-xs sm:btn-sm rounded-xl gap-1"
                    title="ปรับเฟรมภาพปก"
                  >
                    <Move className="w-4 h-4 text-secondary" />
                    <span className="hidden sm:inline">ปรับเฟรม</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(ws)}
                    className="btn btn-ghost btn-xs sm:btn-sm rounded-xl gap-1"
                    title={ws.isActive ? 'ซ่อน' : 'เผยแพร่'}
                  >
                    {ws.isActive ? (
                      <EyeOff className="w-4 h-4 text-warning" />
                    ) : (
                      <Eye className="w-4 h-4 text-success" />
                    )}
                    <span className="hidden sm:inline">
                      {ws.isActive ? 'ซ่อน' : 'เผยแพร่'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(ws)}
                    className="btn btn-outline btn-xs sm:btn-sm rounded-xl gap-1"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>แก้ไข</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteWorkshop(ws)}
                    className="btn btn-ghost btn-xs sm:btn-sm rounded-xl text-error"
                    title="ลบ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* TAB 2: FEEDBACK MODERATION */
          <div className="space-y-3">
            {feedbacks.length === 0 ? (
              <div className="rounded-2xl zen-surface border border-base-300/60 p-8 text-center text-base-content/70">
                ยังไม่มีความคิดเห็นจากผู้เข้าร่วมในระบบ
              </div>
            ) : (
              feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className={`rounded-2xl zen-surface border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    fb.isApproved ? 'border-base-300/60' : 'border-warning/40 opacity-75'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-black text-primary text-sm sm:text-base">
                        {fb.authorName}
                      </span>
                      {fb.authorRole && (
                        <span className="text-xs text-base-content/65">
                          ({fb.authorRole})
                        </span>
                      )}
                      <span className="inline-flex items-center gap-0.5 text-warning text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {fb.rating}
                      </span>
                      <span
                        className={`badge badge-xs font-bold ${
                          fb.isApproved ? 'badge-success text-white' : 'badge-warning'
                        }`}
                      >
                        {fb.isApproved ? 'แสดงบนหน้าเว็บ' : 'ถูกซ่อน'}
                      </span>
                    </div>
                    {fb.workshop?.title && (
                      <p className="text-xs font-semibold text-secondary">
                        หลักสูตร: {fb.workshop.title}
                      </p>
                    )}
                    <p className="text-sm text-base-content/85 whitespace-pre-line">
                      “{fb.comment}”
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleFeedbackApproval(fb)}
                      className="btn btn-outline btn-xs sm:btn-sm rounded-xl gap-1"
                    >
                      {fb.isApproved ? (
                        <>
                          <EyeOff className="w-4 h-4 text-warning" />
                          <span>ซ่อนรีวิว</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4 text-success" />
                          <span>แสดงรีวิว</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFeedback(fb)}
                      className="btn btn-ghost btn-xs sm:btn-sm rounded-xl text-error"
                      title="ลบรีวิว"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* WORKSHOP EDITOR MODAL */}
      <WorkshopFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingWorkshop={editingWorkshop}
        modalTab={modalTab}
        setModalTab={setModalTab}
        formData={formData}
        setFormData={setFormData}
        formErrors={formErrors}
        setFormErrors={setFormErrors}
        trackOptions={TRACK_OPTIONS}
        toggleAudience={toggleAudience}
        buildPayloadFromForm={buildPayloadFromForm}
        handleSaveWorkshop={handleSaveWorkshop}
        saveWorkshopWithStatus={saveWorkshopWithStatus}
        saving={saving}
        lastSavedAt={lastSavedAt}
        pendingDraft={pendingDraft}
        formatSavedTime={formatSavedTime}
        dismissPendingDraft={dismissPendingDraft}
        clearDraft={clearDraft}
        showToast={showToast}
      />

      {/* 1-CLICK QUICK FRAME MODAL */}
      <QuickFrameModal
        isOpen={quickFrameOpen}
        onClose={() => setQuickFrameOpen(false)}
        itemTitle={quickFrameTarget?.title}
        imageUrl={quickFrameTarget?.imageUrl}
        onSave={handleSaveQuickFrame}
      />

      <ConfirmModal
        isOpen={Boolean(confirmTarget)}
        title={confirmTarget?.title}
        message={confirmTarget?.message}
        confirmLabel={confirmTarget?.confirmLabel}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </DashboardLayout>
  );
}
