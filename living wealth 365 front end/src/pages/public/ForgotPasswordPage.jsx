import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { authApi } from '../../api';
import { ROUTES } from '../../constants/routes';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.title = 'ลืมรหัสผ่าน | Living Wealth 365';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setErrorMessage('');
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      setErrorMessage('กรุณากรอกอีเมลให้ถูกต้อง');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.forgotPassword(trimmed);
      setMessage(
        res?.message ||
          'หากอีเมลนี้ลงทะเบียนไว้ในระบบ เราได้ส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปแล้ว กรุณาตรวจสอบกล่องจดหมาย'
      );
      setSubmitted(true);
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.error ||
          'ไม่สามารถส่งคำขอได้ในขณะนี้ กรุณารอสักครู่แล้วลองใหม่อีกครั้ง'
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
            <Mail className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary">ลืมรหัสผ่าน</h1>
          <p className="text-sm text-base-content/70">
            กรอกอีเมลที่ใช้สมัครสมาชิก เพื่อรับลิงก์ตั้งรหัสผ่านใหม่
          </p>
        </div>

        {submitted ? (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-base-content space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-700 [[data-theme=zen-dark]_&]:text-emerald-300">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>ส่งคำขอเรียบร้อยแล้ว</span>
              </div>
              <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed">{message}</p>
              <p className="text-xs text-base-content/65">
                ลิงก์มีอายุใช้งาน 30 นาที หากไม่พบอีเมลลองตรวจดูในโฟลเดอร์สแปมหรือโปรโมชัน
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Link to={ROUTES.LOGIN} className="btn btn-primary w-full rounded-xl font-bold gap-2">
                <ArrowLeft className="w-4 h-4" />
                <span>กลับหน้าเข้าสู่ระบบ</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setErrorMessage('');
                }}
                className="btn btn-ghost btn-sm rounded-xl text-xs"
              >
                ลองส่งด้วยอีเมลอื่น
              </button>
            </div>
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
              <label htmlFor="forgot-email" className="label py-1">
                <span className="label-text text-xs font-bold flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-primary" />
                  <span>อีเมลที่ลงทะเบียน</span>
                </span>
              </label>
              <input
                id="forgot-email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                  <span>ส่งลิงก์ตั้งรหัสผ่านใหม่</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center text-xs text-base-content/70 pt-2 border-t border-base-300">
              จำรหัสผ่านได้แล้ว?{' '}
              <Link to={ROUTES.LOGIN} className="font-bold text-primary hover:underline">
                กลับไปเข้าสู่ระบบ
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
