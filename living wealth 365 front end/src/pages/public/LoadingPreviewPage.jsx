import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  PageSkeleton,
  ArticleGridSkeleton,
  ArticleDetailSkeleton,
  DashboardSkeleton,
} from '../../components/common/Skeletons';

// Unlisted page for reviewing the loading designs: /preview/loading
const VARIANTS = [
  { id: 'splash', label: 'หน้าโหลดแรกเข้าเว็บ' },
  { id: 'page', label: 'Skeleton: หน้าทั่วไป' },
  { id: 'journal', label: 'Skeleton: รายการบทความ' },
  { id: 'article', label: 'Skeleton: อ่านบทความ' },
  { id: 'dashboard', label: 'Skeleton: Admin' },
];

function SplashReplay() {
  const { theme } = useAuth();
  const [key, setKey] = useState(0);
  return (
    <div className="space-y-4">
      <div
        key={`${key}-${theme}`}
        className="relative h-130 rounded-3xl overflow-hidden border border-base-300/60"
      >
        <iframe
          title="Splash preview"
          sandbox=""
          className="w-full h-full"
          srcDoc={splashDoc(theme)}
        />
      </div>
      <button className="btn btn-sm btn-outline rounded-full" onClick={() => setKey((k) => k + 1)}>
        เล่นซ้ำ
      </button>
    </div>
  );
}

// Clone the live splash markup from index.html into an isolated frame.
function splashDoc(theme) {
  const safeTheme = theme === 'zen-dark' ? 'zen-dark' : 'zen-light';
  const style = [...document.querySelectorAll('style')].find((s) => s.textContent.includes('#lw-splash'));
  const markup = `
    <div id="lw-splash">
      <div class="lw-mark">
        <svg viewBox="0 0 132 132" aria-hidden="true">
          <circle cx="66" cy="66" r="60" fill="none" stroke="var(--track)" stroke-width="2" />
          <circle cx="66" cy="66" r="60" fill="none" stroke="var(--gold)" stroke-width="3" stroke-linecap="round" stroke-dasharray="90 287" />
        </svg>
        <img src="${safeTheme === 'zen-dark' ? '/logo-icon-dark.webp' : '/logo-icon-light.webp'}" alt="" width="76" height="76" />
      </div>
      <div class="lw-word"><b>Living Wealth 365</b><span>A Life Well Planned. A Life Well Lived.</span></div>
      <div class="lw-bar"><i></i></div>
    </div>`;
  return `<!doctype html><html data-theme="${safeTheme}"><head>
    <style>${style ? style.textContent : ''}</style></head><body>${markup}</body></html>`;
}

export default function LoadingPreviewPage() {
  const [active, setActive] = useState('splash');

  return (
    <div className="w-full py-8 space-y-6">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-black text-primary">ตัวอย่างหน้าโหลด</h1>
        <div className="flex flex-wrap gap-2">
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              onClick={() => setActive(v.id)}
              className={`btn btn-sm rounded-full ${active === v.id ? 'btn-primary' : 'btn-ghost border border-base-300'}`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {active === 'splash' && (
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <SplashReplay />
        </div>
      )}
      {active === 'page' && <PageSkeleton />}
      {active === 'journal' && (
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <ArticleGridSkeleton count={6} />
        </div>
      )}
      {active === 'article' && <ArticleDetailSkeleton />}
      {active === 'dashboard' && (
        <div className="rounded-3xl border border-base-300/60 mx-4 sm:mx-8 lg:mx-12 xl:mx-16 overflow-hidden">
          <DashboardSkeleton />
        </div>
      )}
    </div>
  );
}
