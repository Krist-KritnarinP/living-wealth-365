import { useState } from 'react';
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
  const [key, setKey] = useState(0);
  return (
    <div className="space-y-4">
      <div
        key={key}
        className="relative h-130 rounded-3xl overflow-hidden border border-base-300/60"
      >
        <iframe
          title="Splash preview"
          className="w-full h-full"
          srcDoc={splashDoc(document.documentElement.getAttribute('data-theme'))}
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
  const style = [...document.querySelectorAll('style')].find((s) => s.textContent.includes('#lw-splash'));
  const markup = `
    <div id="lw-splash">
      <div class="lw-mark">
        <svg viewBox="0 0 132 132" aria-hidden="true">
          <circle cx="66" cy="66" r="60" fill="none" stroke="var(--track)" stroke-width="2" />
          <circle cx="66" cy="66" r="60" fill="none" stroke="var(--gold)" stroke-width="3" stroke-linecap="round" stroke-dasharray="90 287" />
        </svg>
        <img class="lw-light" src="/logo-icon-light.png" alt="" />
        <img class="lw-dark" src="/logo-icon-dark.png" alt="" />
      </div>
      <div class="lw-word"><b>Living Wealth 365</b><span>A Life Well Planned. A Life Well Lived.</span></div>
      <div class="lw-bar"><i></i></div>
    </div>`;
  return `<!doctype html><html data-theme="${theme || 'zen-light'}"><head>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;800&family=Plus+Jakarta+Sans:wght@400;800&display=swap" rel="stylesheet" />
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
