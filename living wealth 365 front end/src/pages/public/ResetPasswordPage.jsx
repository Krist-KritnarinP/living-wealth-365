import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, CheckCircle2, AlertCircle, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { authApi } from '../../api';
import { ROUTES } from '../../constants/routes';
import { evaluatePasswordStrength } from '../../utils/validation';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token] = useState(() => (searchParams.get('token') || '').trim());
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.title = 'ตั้งรหัสผ่านใหม่ | Living Wealth 365';
    // Scrub one-time token from address bar immediately so it doesn't leak in browser history/Referrer
    if (window.location.search.includes('token=')) {
      window.history.replaceState(null, '', ROUTES.RESET_PASSWORD);
    }
  }, []);

  const strength = useMemo(() => evaluatePasswordStrength(newPassword), [newPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setErrorMessage('');

    if (!token) {
      setErrorMessage('ลิงก์ตั้งรหัสผ่านใหม่ไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอลิงก์ใหม่อีกครั้ง');
      return;
    }
    if (!strength.isPassMin) {
      setErrorMessage('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษรตามมาตรฐานความปลอดภัย');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword(token, newPassword);
      // Clear any stale local session in the same browser immediately
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('lw365:session-expired'));
      }
      setDone(true);
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.error ||
          'ไม่สามารถตั้งรหัสผ่านใหม่ได้ ลิงก์อาจหมดอายุแล้ว กรุณาขอลิงก์ใหม่'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-[75vh] flex items-center justify-center px-4 sm:px-8 py-12">
      <div className="w-full max-w-md zen-surface rounded-3xl p-6 sm:p-8 border border-base-300 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center mb-2">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary">ตั้งรหัสผ่านใหม่</h1>
          <p className="text-sm text-base-content/70">
            กำหนดรหัสผ่านใหม่สำหรับบัญชี Living Wealth 365 ของคุณ
          </p>
        </div>

        {done ? (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-sm space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-700 [[data-theme=zen-dark]_&]:text-emerald-300">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว</span>
              </div>
              <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                ระบบได้ออกจากระบบบนอุปกรณ์อื่นทั้งหมดเพื่อความปลอดภัย คุณสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้ทันที
              </p>
            </div>
            <Link to={ROUTES.LOGIN} className="btn btn-primary w-full rounded-xl font-bold gap-2 min-h-[44px]">
              <span>ไปหน้าเข้าสู่ระบบ</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : !token ? (
          <div className="space-y-4">
            <div className="alert alert-warning text-xs sm:text-sm rounded-2xl flex items-start gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>ไม่พบรหัสยืนยันในลิงก์ หรือลิงก์อาจไม่สมบูรณ์ กรุณาขอลิงก์ตั้งรหัสผ่านใหม่</span>
            </div>
            <Link to={ROUTES.FORGOT_PASSWORD} className="btn btn-primary w-full rounded-xl font-bold">
              ขอลิงก์ตั้งรหัสผ่านใหม่
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="alert alert-error text-xs rounded-xl py-2.5 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="form-control">
              <label htmlFor="reset-new-pw" className="label py-1">
                <span className="label-text text-xs font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-primary" />
                  <span>รหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร)</span>
                </span>
              </label>
              <input
                id="reset-new-pw"
                type="password"
                required
                autoComplete="new-password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input input-bordered w-full rounded-xl bg-base-100 text-base"
              />
              {newPassword && (
                <div className="mt-2 space-y-1">
                  <div className="h-1.5 w-full bg-base-300 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${strength.color || 'bg-primary'}`}
                      style={{ width: `${strength.percent || 0}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-base-content/70">
                    ระดับความปลอดภัย: {strength.labelTh}
                  </span>
                </div>
              )}
            </div>

            <div className="form-control">
              <label htmlFor="reset-confirm-pw" className="label py-1">
                <span className="label-text text-xs font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-primary" />
                  <span>ยืนยันรหัสผ่านใหม่</span>
                </span>
              </label>
              <input
                id="reset-confirm-pw"
                type="password"
                required
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input input-bordered w-full rounded-xl bg-base-100 text-base"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full rounded-xl font-bold gap-2 min-h-[44px] shadow-md"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>บันทึกรหัสผ่านใหม่</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center text-xs text-base-content/70 pt-2 border-t border-base-300">
              ลิงก์หมดอายุแล้ว?{' '}
              <Link to={ROUTES.FORGOT_PASSWORD} className="font-bold text-primary hover:underline">
                ขอลิงก์ใหม่อีกครั้ง
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
