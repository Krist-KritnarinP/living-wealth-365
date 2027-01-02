import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Calendar,
  Heart,
  FileText,
  Sparkles,
  Edit3,
  ShieldCheck,
  Download,
  Trash2,
  Cookie,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useCookieConsent } from '../../context/CookieConsentContext';
import { authApi } from '../../api';
import { ROUTES } from '../../constants/routes';
import DashboardLayout from '../../components/common/DashboardLayout';
import AccountSecurityCard from '../../components/account/AccountSecurityCard';

export default function AccountDashboardPage() {
  const { currentUser, updateUser, logout, wishlist, leads } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const { consent, openPreferences } = useCookieConsent();
  const navigate = useNavigate();

  const [exportingData, setExportingData] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  const toDateInputValue = (val) => {
    if (!val) return '';
    return String(val).slice(0, 10);
  };

  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profile, setProfile] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    birthDate: toDateInputValue(currentUser?.birthDate),
  });

  const myLeads = leads.filter(
    (l) => l.userId === currentUser?.id || (currentUser?.phone && l.phone === currentUser.phone)
  );

  const handleStartEdit = () => {
    setProfile({
      name: currentUser?.name || '',
      phone: currentUser?.phone || '',
      birthDate: toDateInputValue(currentUser?.birthDate),
    });
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setProfile({
      name: currentUser?.name || '',
      phone: currentUser?.phone || '',
      birthDate: toDateInputValue(currentUser?.birthDate),
    });
    setEditing(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUser({
        name: profile.name.trim(),
        phone: profile.phone.trim(),
        birthDate: profile.birthDate || null,
      });
      setEditing(false);
      showToast(t('saveSuccess'), 'success');
    } catch (err) {
      showToast(err?.response?.data?.error || 'ไม่สามารถบันทึกโปรไฟล์ได้ กรุณาลองใหม่', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDownloadMyData = async () => {
    setExportingData(true);
    try {
      const payload = await authApi.exportMyData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `living-wealth-365-my-data.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('ดาวน์โหลดสำเนาข้อมูลส่วนบุคคลเรียบร้อยแล้ว', 'success');
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถดาวน์โหลดข้อมูลได้', 'error');
    } finally {
      setExportingData(false);
    }
  };

  const handleConfirmDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) return;
    setDeletingAccount(true);
    try {
      await authApi.deleteMyAccount(deletePassword);
      showToast('ลบบัญชีและทำให้ข้อมูลส่วนบุคคลไม่สามารถระบุตัวตนได้เรียบร้อยแล้ว', 'info');
      setDeleteModalOpen(false);
      await logout();
      navigate(ROUTES.HOME);
    } catch (err) {
      showToast(err.response?.data?.error || 'ไม่สามารถลบบัญชีได้ กรุณาตรวจสอบรหัสผ่าน', 'error');
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <DashboardLayout type="customer">
      <div className="space-y-8 w-full">
        {/* Header Title */}
        <div className="border-b border-base-300/50 pb-5 space-y-1">
          <h1 className="editorial-display text-2xl sm:text-3xl font-extrabold text-primary">
            {currentUser?.name || profile.name || 'สมาชิก Living Wealth 365'}
          </h1>
          <p className="text-sm sm:text-base text-base-content/75">
            {t('profileOverview')} — Living Wealth 365
          </p>
        </div>

        {/* Stats Summary Cards using daisyUI stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="zen-surface rounded-3xl p-6 border border-base-300/60 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-base-content/60">{t('status')}</div>
              <div className="text-lg font-black text-primary">สมาชิก Living Wealth 365</div>
            </div>
          </div>

          <Link
            to={ROUTES.ACCOUNT_HISTORY}
            className="zen-surface rounded-3xl p-6 border border-base-300/60 shadow-xs flex items-center gap-4 hover:border-primary/50 transition-all group"
          >
            <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-base-content/60">{t('consultationHistory')}</div>
              <div className="text-2xl font-black text-primary">{myLeads.length} รายการ</div>
            </div>
          </Link>

          <Link
            to={ROUTES.ACCOUNT_WISHLIST}
            className="zen-surface rounded-3xl p-6 border border-base-300/60 shadow-xs flex items-center gap-4 hover:border-error/50 transition-all group"
          >
            <div className="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center group-hover:scale-105 transition-transform">
              <Heart className="w-6 h-6 fill-error" />
            </div>
            <div>
              <div className="text-xs font-semibold text-base-content/60">{t('savedWishlist')}</div>
              <div className="text-2xl font-black text-primary">{wishlist.length} ชิ้น</div>
            </div>
          </Link>
        </div>

        {/* Profile Details Card */}
        <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-base-300/50 pb-4">
            <h2 className="text-xl font-black text-primary flex items-center gap-2">
              <User className="w-5 h-5 text-secondary" />
              <span>{t('profileOverview')}</span>
            </h2>
            {!editing ? (
              <button
                onClick={handleStartEdit}
                className="btn btn-sm btn-outline rounded-xl font-bold gap-1.5"
              >
                <Edit3 className="w-4 h-4" />
                <span>{t('edit')}</span>
              </button>
            ) : (
              <button
                onClick={handleCancelEdit}
                className="btn btn-sm btn-ghost rounded-xl font-bold gap-1.5 text-error"
              >
                <span>{t('cancel')}</span>
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="space-y-4 max-w-xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs font-bold">ชื่อ-นามสกุล</span>
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="input input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>

                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text text-xs font-bold">เบอร์โทรศัพท์</span>
                  </label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="input input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">วันเดือนปีเกิด (สำหรับวิเคราะห์แร่ธาตุประจำวันเกิด)</span>
                </label>
                <input
                  type="date"
                  value={profile.birthDate}
                  onChange={(e) => setProfile({ ...profile, birthDate: e.target.value })}
                  className="input input-bordered w-full rounded-xl bg-base-100"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn btn-primary btn-sm rounded-xl font-bold px-6"
                >
                  {savingProfile ? 'กำลังบันทึก...' : t('save')}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="btn btn-ghost btn-sm rounded-xl font-bold px-4"
                >
                  {t('cancel')}
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1">
                <span className="text-xs text-base-content/60">ชื่อ-นามสกุล:</span>
                <p className="font-bold text-primary text-base">{currentUser?.name || profile.name}</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-base-content/60">ชื่อผู้ใช้ (Username):</span>
                <p className="font-bold text-secondary text-base">
                  @{currentUser?.username || 'user'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-base-content/60">อีเมลสมาชิก:</span>
                <p className="font-bold text-primary text-base">{currentUser?.email}</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-base-content/60">เบอร์โทรติดต่อ (Auto-fill ฟอร์ม):</span>
                <p className="font-bold text-primary text-base">{currentUser?.phone || 'ยังไม่ได้ระบุ'}</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-base-content/60">วันเกิด (ใช้คำนวณหินเสริมดวง):</span>
                <p className="font-bold text-secondary text-base flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>{toDateInputValue(currentUser?.birthDate) || 'ยังไม่ได้ระบุ'}</span>
                </p>
              </div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-secondary/10 border border-secondary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-secondary shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-primary">คำนวณหินมงคลประจำดวงชะตา</h4>
                <p className="text-xs text-base-content/70">
                  ระบบเชื่อมต่อวันเกิดของคุณเพื่อแนะนำหินนำโชคที่เหมาะสมโดยอัตโนมัติ
                </p>
              </div>
            </div>
            <Link
              to={ROUTES.MUTELU}
              className="btn btn-secondary btn-sm text-white rounded-xl font-bold shrink-0 self-start sm:self-auto"
            >
              ดูหินของฉัน
            </Link>
          </div>
        </div>

        {/* Security: Email Verification & Change Password */}
        <AccountSecurityCard />

        {/* PDPA Privacy & Data Rights Card */}
        <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-base-300/50 pb-4">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <div>
              <h2 className="text-lg font-black text-primary">ความเป็นส่วนตัวและสิทธิ์ตาม PDPA</h2>
              <p className="text-xs text-base-content/65">
                จัดการความยินยอมคุกกี้ ดาวน์โหลดสำเนาข้อมูล หรือขอลบบัญชีของคุณได้ด้วยตนเองตลอดเวลา
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300/50 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-extrabold text-primary flex items-center gap-1.5">
                  <Cookie className="w-4 h-4 text-secondary" />
                  <span>คุกกี้วิเคราะห์ (Analytics)</span>
                </div>
                <p className="text-xs text-base-content/70">
                  สถานะปัจจุบัน:{' '}
                  <strong className={consent.analytics ? 'text-emerald-600' : 'text-base-content/80'}>
                    {consent.analytics ? 'อนุญาต' : 'เฉพาะที่จำเป็น'}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={openPreferences}
                className="btn btn-outline btn-xs rounded-xl font-bold self-start"
              >
                เปลี่ยนการตั้งค่าคุกกี้
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300/50 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-extrabold text-primary flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-primary" />
                  <span>สำเนาข้อมูลของฉัน (ม.31)</span>
                </div>
                <p className="text-xs text-base-content/70">
                  ดาวน์โหลดข้อมูลโปรไฟล์ คำขอปรึกษา และคำสั่งซื้อเป็นไฟล์ JSON
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadMyData}
                disabled={exportingData}
                className="btn btn-outline btn-xs rounded-xl font-bold self-start"
              >
                {exportingData ? 'กำลังเตรียมไฟล์...' : 'ดาวน์โหลดข้อมูล (JSON)'}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-error/5 border border-error/20 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-extrabold text-error flex items-center gap-1.5">
                  <Trash2 className="w-4 h-4" />
                  <span>ขอลบบัญชี (ม.33)</span>
                </div>
                <p className="text-xs text-base-content/70">
                  ลบบัญชีและทำให้ข้อมูลส่วนบุคคลไม่สามารถระบุตัวตนได้ถาวร
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeletePassword('');
                  setDeleteModalOpen(true);
                }}
                className="btn btn-outline btn-error btn-xs rounded-xl font-bold self-start"
              >
                ขอลบบัญชีของฉัน
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {deleteModalOpen && (
        <div role="dialog" aria-modal="true" className="modal modal-open z-60 backdrop-blur-sm">
          <div className="modal-box rounded-3xl liquid-glass-solid border border-error/30 shadow-2xl max-w-md p-6 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-base-300/60 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-error">ยืนยันการลบบัญชีถาวร (PDPA)</h3>
                <p className="text-xs text-base-content/65">
                  ข้อมูลส่วนตัว (ชื่อ อีเมล เบอร์โทร วันเกิด) จะถูกลบและไม่สามารถกู้คืนได้
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="btn btn-ghost btn-circle btn-xs"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmDeleteAccount} className="space-y-4">
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">กรอกรหัสผ่านปัจจุบันเพื่อยืนยัน</span>
                </label>
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  className="input input-bordered input-sm rounded-xl bg-base-100"
                  placeholder="รหัสผ่านของคุณ..."
                  required
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(false)}
                  className="btn btn-ghost btn-sm rounded-xl font-bold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={deletingAccount || !deletePassword}
                  className="btn btn-error btn-sm rounded-xl font-bold text-white"
                >
                  {deletingAccount ? 'กำลังลบ...' : 'ยืนยันลบบัญชีถาวร'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
