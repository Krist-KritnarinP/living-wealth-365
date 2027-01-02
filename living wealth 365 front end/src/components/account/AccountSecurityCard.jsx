import { useState, useMemo, useEffect } from 'react';
import { Lock, MailCheck, MailWarning, Loader2, CheckCircle2, Send } from 'lucide-react';
import { authApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { evaluatePasswordStrength } from '../../utils/validation';

export default function AccountSecurityCard() {
  const { currentUser, applySessionUpdate, refreshData } = useAuth();
  const { showToast } = useToast();

  // Soft Email Verification state
  const [sendingVerify, setSendingVerify] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);

  // Change Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const isEmailVerified = Boolean(currentUser?.emailVerifiedAt);
  const strength = useMemo(() => evaluatePasswordStrength(newPassword), [newPassword]);

  useEffect(() => {
    if (cooldownSec <= 0) return undefined;
    const id = setTimeout(() => setCooldownSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [cooldownSec]);

  const handleResendVerification = async () => {
    if (sendingVerify || cooldownSec > 0) return;
    setSendingVerify(true);
    try {
      const res = await authApi.sendVerification();
      showToast(res?.message || 'ส่งลิงก์ยืนยันอีเมลเรียบร้อยแล้ว', 'success');
      if (res?.alreadyVerified) {
        refreshData({ silent: true }).catch(() => {});
      } else {
        setCooldownSec(60);
      }
    } catch (err) {
      showToast(
        err?.response?.data?.error || 'ไม่สามารถส่งอีเมลยืนยันได้ กรุณาลองใหม่อีกครั้ง',
        'error'
      );
    } finally {
      setSendingVerify(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (changingPw) return;

    if (!currentPassword) {
      showToast('กรุณากรอกรหัสผ่านปัจจุบัน', 'warning');
      return;
    }
    if (!strength.isPassMin) {
      showToast('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษร', 'warning');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('รหัสผ่านใหม่และการยืนยันไม่ตรงกัน', 'warning');
      return;
    }
    if (newPassword === currentPassword) {
      showToast('รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านปัจจุบัน', 'warning');
      return;
    }

    setChangingPw(true);
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      if (typeof applySessionUpdate === 'function') {
        applySessionUpdate(res);
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast(res?.message || 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว', 'success');
    } catch (err) {
      showToast(
        err?.response?.data?.error || 'ไม่สามารถเปลี่ยนรหัสผ่านได้ ตรวจสอบรหัสผ่านเดิมแล้วลองใหม่',
        'error'
      );
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <div className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300/50 pb-4">
        <div className="flex items-center gap-2.5">
          <Lock className="w-5 h-5 text-secondary" />
          <div>
            <h2 className="text-lg font-black text-primary">ความปลอดภัยและรหัสผ่าน</h2>
            <p className="text-xs text-base-content/65">
              ยืนยันอีเมลและเปลี่ยนรหัสผ่านเพื่อความปลอดภัยของบัญชี
            </p>
          </div>
        </div>

        {isEmailVerified ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 [[data-theme=zen-dark]_&]:text-emerald-300 text-xs font-bold">
            <MailCheck className="w-4 h-4" />
            <span>ยืนยันอีเมลแล้ว</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-xs font-bold">
            <MailWarning className="w-4 h-4" />
            <span>ยังไม่ยืนยันอีเมล</span>
          </span>
        )}
      </div>

      {/* Soft Email Verification Banner (only when unverified) */}
      {!isEmailVerified && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 text-xs sm:text-sm">
            <div className="font-bold text-primary">
              ยืนยันอีเมล ({currentUser?.email})
            </div>
            <p className="text-base-content/75">
              กดยืนยันอีเมลเพื่อให้คุณสามารถกู้คืนรหัสผ่านและรับการแจ้งเตือนความปลอดภัยได้ครบถ้วน
            </p>
          </div>
          <button
            type="button"
            onClick={handleResendVerification}
            disabled={sendingVerify || cooldownSec > 0}
            className="btn btn-primary btn-sm rounded-xl font-bold gap-1.5 shrink-0 min-h-[40px]"
          >
            {sendingVerify ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>
              {cooldownSec > 0 ? `ส่งอีกครั้งได้ใน ${cooldownSec} วิ` : 'ส่งลิงก์ยืนยันอีเมล'}
            </span>
          </button>
        </div>
      )}

      {/* Change Password Form */}
      <form onSubmit={handleChangePassword} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="form-control">
            <label htmlFor="acc-cur-pw" className="label py-1">
              <span className="label-text text-xs font-bold">รหัสผ่านปัจจุบัน</span>
            </label>
            <input
              id="acc-cur-pw"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="กรอกรหัสผ่านเดิม"
              className="input input-bordered w-full rounded-xl bg-base-100 text-base"
              required
            />
          </div>

          <div className="form-control">
            <label htmlFor="acc-new-pw" className="label py-1">
              <span className="label-text text-xs font-bold">รหัสผ่านใหม่ (8+ ตัวอักษร)</span>
            </label>
            <input
              id="acc-new-pw"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="อย่างน้อย 8 ตัวอักษร"
              className="input input-bordered w-full rounded-xl bg-base-100 text-base"
              required
            />
            {newPassword && (
              <span className="text-[11px] font-semibold text-base-content/65 mt-1">
                ความปลอดภัย: {strength.labelTh}
              </span>
            )}
          </div>

          <div className="form-control">
            <label htmlFor="acc-confirm-pw" className="label py-1">
              <span className="label-text text-xs font-bold">ยืนยันรหัสผ่านใหม่</span>
            </label>
            <input
              id="acc-confirm-pw"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="พิมพ์รหัสผ่านใหม่อีกครั้ง"
              className="input input-bordered w-full rounded-xl bg-base-100 text-base"
              required
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-base-content/60">
            หลังเปลี่ยนรหัสผ่าน ระบบจะออกจากระบบบนอุปกรณ์อื่นทั้งหมดเพื่อความปลอดภัย
          </p>
          <button
            type="submit"
            disabled={changingPw}
            className="btn btn-primary btn-sm rounded-xl font-bold gap-1.5 min-h-[42px] px-5"
          >
            {changingPw ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>{changingPw ? 'กำลังบันทึก...' : 'เปลี่ยนรหัสผ่าน'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
