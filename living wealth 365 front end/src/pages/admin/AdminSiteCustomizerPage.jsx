import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Sliders,
  Sparkles,
  Megaphone,
  Compass,
  HeartHandshake,
  MessageSquare,
  FileText,
  RotateCcw,
  Download,
  ExternalLink,
  Eye,
  Layers,
  CloudCheck,
  Loader2,
  AlertCircle,
  Save,
  Undo2,
} from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import AnnouncementBrandTab from '../../components/admin/customizer/AnnouncementBrandTab';
import HeroTab from '../../components/admin/customizer/HeroTab';
import GatewaysTab from '../../components/admin/customizer/GatewaysTab';
import NarrativeTab from '../../components/admin/customizer/NarrativeTab';
import LeadFormTab from '../../components/admin/customizer/LeadFormTab';
import FooterTab from '../../components/admin/customizer/FooterTab';
import BackupJsonTab from '../../components/admin/customizer/BackupJsonTab';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { setByPath } from '../../constants/siteCustomizerDefaults';
import { useToast } from '../../context/ToastContext';
import { ROUTES } from '../../constants/routes';

export default function AdminSiteCustomizerPage() {
  const {
    content: liveContent,
    saveContent,
    resetDefaults,
    saveStatus,
    saveError,
    setIsVisualEditMode,
    exportConfig,
    importConfig,
  } = useSiteCustomizer();

  const { showToast } = useToast();

  // Draft state: edits stay local to this page until Admin explicitly clicks Save
  const [draftOverride, setDraftOverride] = useState(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const content = draftOverride ?? liveContent;
  const hasUnsavedChanges = draftOverride !== null;

  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const initialPageKey = searchParams.get('page') || '';
  const validTabIds = ['announcement', 'hero', 'gateways', 'narrative', 'leadForm', 'footer', 'backup'];
  const [activeTab, setActiveTab] = useState(
    validTabIds.includes(initialTab) ? initialTab : 'announcement'
  );
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const tabs = [
    { id: 'announcement', label: 'แถบประกาศ & แบรนด์', icon: Megaphone },
    { id: 'hero', label: 'ส่วนหัวเว็บไซต์ (Hero)', icon: Sparkles },
    { id: 'gateways', label: '3 ประตูใหญ่ & หมวดหมู่', icon: Compass },
    { id: 'narrative', label: 'เรื่องราว ทีมงาน Living Wealth 365', icon: HeartHandshake },
    { id: 'leadForm', label: "แบบฟอร์ม Let's Talk", icon: MessageSquare },
    { id: 'footer', label: 'ท้ายเว็บ & ข้อมูลติดต่อ', icon: FileText },
    { id: 'backup', label: 'สำรอง & คืนค่า (JSON)', icon: Layers },
  ];

  const handleFieldChange = (path, value) => {
    setDraftOverride((prev) => setByPath(prev ?? liveContent, path, value));
  };

  const handleDiscardChanges = () => {
    setDraftOverride(null);
    showToast('ยกเลิกการแก้ไขที่ยังไม่บันทึกแล้ว', 'info');
  };

  const handleSaveAll = async () => {
    if (!draftOverride || isSavingDraft) return;
    setIsSavingDraft(true);
    const result = await saveContent(draftOverride);
    setIsSavingDraft(false);
    if (result?.success) {
      setDraftOverride(null);
      showToast('บันทึกการเปลี่ยนแปลงลงฐานข้อมูลเรียบร้อยแล้ว หน้าเว็บอัปเดตแล้ว', 'success');
    } else {
      showToast(result?.error || 'ไม่สามารถบันทึกลงฐานข้อมูลได้ กรุณาลองใหม่', 'error');
    }
  };

  const handleResetAll = async () => {
    setShowResetConfirm(false);
    const result = await resetDefaults();
    if (result?.success) {
      setDraftOverride(null);
      showToast('คืนค่าเริ่มต้นหน้าเว็บทั้งหมดในฐานข้อมูลสำเร็จแล้ว', 'info');
    } else {
      showToast(result?.error || 'ไม่สามารถคืนค่าเริ่มต้นในฐานข้อมูลได้', 'error');
    }
  };

  const handleExport = () => {
    const json = draftOverride ? JSON.stringify(draftOverride, null, 2) : exportConfig();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `living-wealth-365-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ส่งออกไฟล์การตั้งค่า JSON สำเร็จ', 'success');
  };

  const handleImportSubmit = async (e) => {
    e.preventDefault();
    setImportError('');
    if (!importJsonText.trim()) {
      setImportError('กรุณาวางเนื้อหา JSON ที่ต้องการนำเข้า');
      return;
    }
    const result = await importConfig(importJsonText);
    if (result.success) {
      setDraftOverride(null);
      setImportJsonText('');
      showToast('นำเข้าข้อมูลและบันทึกลงฐานข้อมูลสำเร็จแล้ว', 'success');
    } else {
      setImportError(`เกิดข้อผิดพลาด: ${result.error}`);
    }
  };

  return (
    <DashboardLayout type="admin">
      <div className="w-full space-y-8 pb-16">
        {/* Page Top Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-base-300/60 pb-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/15 text-secondary text-xs font-bold">
              <Sliders className="w-3.5 h-3.5" />
              <span>LIVE CMS &amp; SITE CUSTOMIZER</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-primary">
              ปรับแต่งเนื้อหาหน้าเว็บไซต์ (Site Customizer)
            </h1>
            <p className="text-xs sm:text-sm text-base-content/75">
              แก้ไขข้อความ หัวข้อ หมวดหมู่ 3 ประตูใหญ่ ข้อมูลผู้ก่อตั้ง และแบบฟอร์มติดต่อได้ครบทุกจุดแบบยืดหยุ่น
            </p>
          </div>

          {/* Quick Header Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {hasUnsavedChanges ? (
              <>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-xs font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  ยังไม่บันทึก (หน้าเว็บยังไม่เปลี่ยน)
                </span>
                <button
                  type="button"
                  onClick={handleDiscardChanges}
                  disabled={isSavingDraft}
                  className="btn btn-ghost btn-sm rounded-xl gap-1.5"
                >
                  <Undo2 className="w-4 h-4" />
                  <span>ยกเลิก</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveAll}
                  disabled={isSavingDraft}
                  className="btn btn-primary btn-sm rounded-xl font-bold shadow-xs gap-1.5"
                >
                  {isSavingDraft ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{isSavingDraft ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}</span>
                </button>
              </>
            ) : saveStatus === 'saved' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-success/15 text-success text-xs font-semibold">
                <CloudCheck className="w-3.5 h-3.5" />
                บันทึกลงฐานข้อมูลแล้ว
              </span>
            ) : saveStatus === 'error' ? (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-error/15 text-error text-xs font-semibold"
                title={saveError || 'บันทึกไม่สำเร็จ'}
              >
                <AlertCircle className="w-3.5 h-3.5" />
                บันทึกไม่สำเร็จ
              </span>
            ) : null}

            <Link
              to={ROUTES.HOME}
              onClick={() => setIsVisualEditMode(true)}
              className="btn btn-secondary btn-sm rounded-xl font-bold text-white shadow-xs gap-1.5"
            >
              <Eye className="w-4 h-4" />
              <span>เปิดดูหน้าเว็บจริง (Visual Edit)</span>
              <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
            </Link>

            <button
              onClick={handleExport}
              className="btn btn-outline btn-sm rounded-xl gap-1.5"
              title="ดาวน์โหลดไฟล์ JSON สำรองการตั้งค่า"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">สำรอง JSON</span>
            </button>

            <button
              onClick={() => setShowResetConfirm(true)}
              className="btn btn-ghost btn-sm rounded-xl text-error hover:bg-error/10 gap-1.5"
              title="คืนค่าเนื้อหาทั้งหมดเป็นค่าเริ่มต้น"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">คืนค่าเริ่มต้น</span>
            </button>
          </div>
        </div>

        {/* Warning Banner when viewing Admin page without a real JWT session */}
        {!localStorage.getItem('lw365_token') && (
          <div className="rounded-2xl bg-error/10 border border-error/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-start gap-2.5 text-error font-semibold">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>
                เซสชันนี้ไม่มี JWT Token จริง (โหมดทดสอบออฟไลน์) — จะไม่สามารถบันทึกการเปลี่ยนแปลงลงฐานข้อมูลได้ กรุณาเข้าสู่ระบบด้วยบัญชี Admin จริงก่อนครับ
              </span>
            </div>
            <Link
              to={`${ROUTES.LOGIN}?redirect=${encodeURIComponent(ROUTES.ADMIN_CUSTOMIZER)}`}
              className="btn btn-error btn-xs sm:btn-sm rounded-xl font-bold text-white shrink-0 self-end sm:self-center"
            >
              เข้าสู่ระบบ Admin จริง
            </Link>
          </div>
        )}

        {/* Tab Navigation Pill Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isCurrent = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`btn btn-sm rounded-2xl whitespace-nowrap transition-all gap-2 ${
                  isCurrent
                    ? 'btn-primary shadow-xs font-bold'
                    : 'btn-ghost text-base-content/70 hover:text-primary hover:bg-base-200/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        {activeTab === 'announcement' && (
          <AnnouncementBrandTab content={content} handleFieldChange={handleFieldChange} />
        )}
        {activeTab === 'hero' && (
          <HeroTab
            content={content}
            liveContent={liveContent}
            handleFieldChange={handleFieldChange}
            setDraftOverride={setDraftOverride}
            initialPageKey={initialPageKey}
          />
        )}
        {activeTab === 'gateways' && (
          <GatewaysTab content={content} handleFieldChange={handleFieldChange} />
        )}
        {activeTab === 'narrative' && (
          <NarrativeTab content={content} handleFieldChange={handleFieldChange} />
        )}
        {activeTab === 'leadForm' && (
          <LeadFormTab content={content} handleFieldChange={handleFieldChange} />
        )}
        {activeTab === 'footer' && (
          <FooterTab content={content} handleFieldChange={handleFieldChange} />
        )}
        {activeTab === 'backup' && (
          <BackupJsonTab
            handleExport={handleExport}
            exportConfig={exportConfig}
            showToast={showToast}
            importJsonText={importJsonText}
            setImportJsonText={setImportJsonText}
            importError={importError}
            handleImportSubmit={handleImportSubmit}
          />
        )}

        {/* Sticky Unsaved Changes Save Bar */}
        {hasUnsavedChanges && (
          <div className="sticky bottom-4 z-30 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-2xl liquid-glass-solid border border-primary/30 shadow-xl">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-base-content">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>มีการแก้ไขที่ยังไม่บันทึก — กดบันทึกเพื่ออัปเดตหน้าเว็บจริงทุกเครื่อง</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDiscardChanges}
                disabled={isSavingDraft}
                className="btn btn-ghost btn-sm rounded-xl gap-1.5"
              >
                <Undo2 className="w-4 h-4" />
                <span>ยกเลิกการแก้ไข</span>
              </button>
              <button
                type="button"
                onClick={handleSaveAll}
                disabled={isSavingDraft}
                className="btn btn-primary btn-sm rounded-xl font-bold shadow-xs gap-1.5 px-5"
              >
                {isSavingDraft ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{isSavingDraft ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Reset Confirmation Modal */}
        {showResetConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="liquid-glass-solid rounded-3xl border border-error/40 shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center">
                <RotateCcw className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-primary">ยืนยันการคืนค่าเริ่มต้นทั้งหมด?</h3>
              <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                ข้อความและข้อมูลปรับแต่งทั้งหมดจะถูกรีเซ็ตกลับเป็นค่าเริ่มต้นจากโรงงาน คุณต้องการดำเนินการต่อหรือไม่?
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-base-300/60">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="btn btn-ghost btn-sm rounded-xl text-xs"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleResetAll}
                  className="btn btn-error btn-sm rounded-xl text-xs font-bold text-white shadow-xs"
                >
                  ใช่, คืนค่าเริ่มต้นทั้งหมด
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
