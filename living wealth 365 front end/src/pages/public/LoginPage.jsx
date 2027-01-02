import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, Lock, Mail, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';
import { safeRedirect } from '../../utils/validation';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect');

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const res = await login({ identifier: identifier.trim(), password });
      const defaultRoute = res?.user?.role === 'ADMIN' ? ROUTES.ADMIN_DASHBOARD : ROUTES.ACCOUNT;
      navigate(safeRedirect(redirectUrl, defaultRoute));
    } catch (err) {
      console.error('Login error:', err);
      // หากรหัสผ่านผิดหรือไม่พบบัญชี ให้แจ้งเตือนอย่างชัดเจน
      setErrorMessage(
        err.response?.data?.error ||
        err.message ||
        'เข้าสู่ระบบไม่สำเร็จ ตรวจสอบอีเมลหรือชื่อผู้ใช้และรหัสผ่าน แล้วลองอีกครั้ง'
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
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary">
            เข้าสู่ระบบ
          </h1>
          <p className="text-sm text-base-content/70">
            เข้าสู่ระบบ Living Wealth 365
          </p>
        </div>

        {errorMessage && (
          <div className="alert alert-error text-xs rounded-xl py-2 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleCustomSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-bold flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-primary" />
                อีเมลหรือชื่อผู้ใช้
              </span>
            </label>
            <input
              type="text"
              required
              placeholder="กรอกชื่อผู้ใช้หรืออีเมลของคุณ"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="input input-bordered w-full rounded-xl bg-base-100 text-sm"
            />
          </div>

          <div className="form-control">
            <label className="label py-1">
              <span className="label-text text-xs font-bold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-primary" />
                รหัสผ่าน
              </span>
              <Link
                to={ROUTES.FORGOT_PASSWORD}
                className="label-text-alt text-xs font-semibold text-primary hover:underline"
              >
                ลืมรหัสผ่าน?
              </Link>
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input input-bordered w-full rounded-xl bg-base-100 text-base"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full rounded-xl font-bold gap-2 mt-2 shadow-md"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>เข้าสู่ระบบ</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-base-content/70 pt-2 border-t border-base-300">
          ยังไม่มีบัญชีสมาชิก?{' '}
          <Link
            to={redirectUrl ? `${ROUTES.REGISTER}?redirect=${encodeURIComponent(redirectUrl)}` : ROUTES.REGISTER}
            className="font-bold text-primary hover:underline"
          >
            สมัครสมาชิกใหม่
          </Link>
        </div>
      </div>
    </div>
  );
}
