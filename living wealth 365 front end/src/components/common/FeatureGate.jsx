import React from 'react';
import { Link } from 'react-router-dom';
import { EyeOff, ArrowLeft, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { FEATURE_VISIBILITY_ITEMS, isFeatureEnabled } from '../../constants/siteCustomizerDefaults';
import { ROUTES } from '../../constants/routes';

export default function FeatureGate({ featureKey, children }) {
  const { currentUser } = useAuth();
  const { content } = useSiteCustomizer();

  const isAdmin = currentUser?.role === 'ADMIN';
  const isEnabled = isFeatureEnabled(content, featureKey);

  if (isEnabled) {
    return children;
  }

  const meta = FEATURE_VISIBILITY_ITEMS.find((item) => item.key === featureKey);
  const featureName = meta?.label || 'ฟีเจอร์นี้';

  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="zen-surface max-w-lg w-full rounded-[2rem] p-8 sm:p-10 text-center space-y-5 border border-base-300/60">
          <div className="w-14 h-14 rounded-2xl bg-base-200 text-base-content/60 flex items-center justify-center mx-auto">
            <EyeOff className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-base-200 text-base-content/70">
              ปิดปรับปรุงชั่วคราว
            </span>
            <h1 className="text-2xl font-bold text-primary">{featureName}</h1>
            <p className="text-sm text-base-content/75 leading-relaxed">
              ขณะนี้หน้านี้ปิดปรับปรุงชั่วคราวเพื่อให้ทีมงาน Living Wealth 365 พัฒนาเนื้อหาและข้อมูลให้สมบูรณ์ยิ่งขึ้น
            </p>
          </div>
          <div className="pt-2">
            <Link to={ROUTES.HOME} className="btn btn-primary rounded-full px-6 gap-2">
              <ArrowLeft className="w-4 h-4" />
              <span>กลับหน้าแรก</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="w-full px-4 sm:px-6 lg:px-10 pt-3">
        <div className="max-w-7xl mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200 font-semibold">
            <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-amber-500 text-white shrink-0">
              ซ่อนจาก User อยู่
            </span>
            <span>
              ฟีเจอร์ <strong>{featureName}</strong> ถูกซ่อนจากผู้ใช้ทั่วไป — มองเห็นและเข้าดูได้เฉพาะ Admin เท่านั้น
            </span>
          </div>
          <Link
            to={ROUTES.ADMIN_CUSTOMIZER}
            className="btn btn-xs sm:btn-sm btn-primary rounded-full gap-1.5 shrink-0"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>เปิดใช้งานในปรับแต่งหน้าเว็บ</span>
          </Link>
        </div>
      </div>
      {children}
    </>
  );
}
