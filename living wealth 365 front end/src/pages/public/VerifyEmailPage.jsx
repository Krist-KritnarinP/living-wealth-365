import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MailCheck, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { authApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const { currentUser, refreshData } = useAuth();
  const [token] = useState(() => (searchParams.get('token') || '').trim());
  const [status, setStatus] = useState(() => (token ? 'verifying' : 'error'));
  const [message, setMessage] = useState(() =>
    token ? 'กำลังตรวจสอบลิงก์ยืนยันอีเมล...' : 'ไม่พบรหัสยืนยันในลิงก์ กรุณาขอลิงก์ใหม่จากหน้าบัญชีของคุณ'
  );
  const startedRef = useRef(false);

  useEffect(() => {
    document.title = 'ยืนยันอีเมล | Living Wealth 365';
    if (window.location.search.includes('token=')) {
      window.history.replaceState(null, '', ROUTES.VERIFY_EMAIL);
    }
    if (!token || startedRef.current) return;
    startedRef.current = true;

    authApi
      .verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res?.message || 'ยืนยันอีเมลเรียบร้อยแล้ว ขอบคุณที่ร่วมเป็นสมาชิก Living Wealth 365');
        refreshData({ silent: true }).catch(() => {});
      })
      .catch((err) => {
        setStatus('error');
        setMessage(
          err?.response?.data?.error ||
            'ลิงก์ยืนยันอีเมลไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอลิงก์ใหม่จากหน้าบัญชีของคุณ'
        );
      });
  }, [token, refreshData]);

  return (
    <div className="w-full min-h-[75vh] flex items-center justify-center px-4 sm:px-8 py-12">
      <div className="w-full max-w-md zen-surface rounded-3xl p-6 sm:p-8 border border-base-300 shadow-xl text-center space-y-5">
        {status === 'verifying' && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <h1 className="text-2xl font-black text-primary">กำลังยืนยันอีเมล</h1>
            <p className="text-sm text-base-content/75">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 mx-auto flex items-center justify-center">
              <MailCheck className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-primary">ยืนยันอีเมลสำเร็จ</h1>
            <p className="text-sm text-base-content/80 leading-relaxed">{message}</p>
            <Link
              to={currentUser ? ROUTES.ACCOUNT : ROUTES.LOGIN}
              className="btn btn-primary w-full rounded-xl font-bold gap-2 min-h-[44px]"
            >
              <span>{currentUser ? 'ไปหน้าบัญชีของฉัน' : 'เข้าสู่ระบบ'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-error/15 text-error mx-auto flex items-center justify-center">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-primary">ยืนยันอีเมลไม่สำเร็จ</h1>
            <p className="text-sm text-base-content/80 leading-relaxed">{message}</p>
            <div className="flex flex-col gap-2">
              <Link
                to={currentUser ? ROUTES.ACCOUNT : ROUTES.LOGIN}
                className="btn btn-primary w-full rounded-xl font-bold min-h-[44px]"
              >
                {currentUser ? 'กลับหน้าบัญชีเพื่อขอลิงก์ใหม่' : 'เข้าสู่ระบบเพื่อขอลิงก์ใหม่'}
              </Link>
              <Link to={ROUTES.HOME} className="btn btn-ghost btn-sm rounded-xl text-xs">
                กลับหน้าหลัก
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
