// Skeleton placeholders shown while a page chunk or its data is loading.
// Shapes mirror the real layouts so nothing jumps when content arrives.

export function Skel({ className = '' }) {
  return <div aria-hidden="true" className={`lw-skel ${className}`} />;
}

function Lines({ count = 3, last = 'w-2/3' }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: count }, (_, i) => (
        <Skel key={i} className={`h-3.5 ${i === count - 1 ? last : 'w-full'}`} />
      ))}
    </div>
  );
}

function Status({ children }) {
  return (
    <div role="status" aria-live="polite" className="w-full">
      <span className="sr-only">กำลังโหลด…</span>
      {children}
    </div>
  );
}

export function ArticleCardSkeleton() {
  return (
    <div className="zen-surface rounded-3xl border border-base-300/60 p-4 space-y-4">
      <Skel className="aspect-video w-full rounded-2xl" />
      <div className="flex gap-2">
        <Skel className="h-5 w-16 rounded-full" />
        <Skel className="h-5 w-24 rounded-full" />
      </div>
      <Skel className="h-6 w-5/6" />
      <Lines count={2} last="w-1/2" />
      <div className="flex items-center gap-2 pt-2">
        <Skel className="h-7 w-7 rounded-full" />
        <Skel className="h-3 w-24" />
      </div>
    </div>
  );
}

export function ArticleGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
      {Array.from({ length: count }, (_, i) => (
        <ArticleCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ArticleDetailSkeleton() {
  return (
    <Status>
      <div className="w-full py-8 px-4 sm:px-8 lg:px-12 xl:px-16 max-w-4xl mx-auto space-y-8">
        <Skel className="h-4 w-48" />
        <div className="space-y-4">
          <div className="flex gap-2">
            <Skel className="h-6 w-20 rounded-full" />
            <Skel className="h-6 w-28 rounded-full" />
          </div>
          <Skel className="h-10 sm:h-12 w-full" />
          <Skel className="h-10 sm:h-12 w-3/4" />
          <div className="flex gap-4 border-y border-base-300 py-3">
            <Skel className="h-4 w-24" />
            <Skel className="h-4 w-28" />
            <Skel className="h-4 w-32" />
          </div>
        </div>
        <Skel className="w-full aspect-4/5 sm:aspect-video rounded-3xl" />
        <Skel className="h-20 w-full rounded-2xl" />
        <div className="zen-surface rounded-3xl p-6 sm:p-10 border border-base-300/60 space-y-8">
          <Lines count={4} />
          <Skel className="h-6 w-1/2" />
          <Lines count={5} last="w-1/3" />
          <Lines count={3} />
        </div>
      </div>
    </Status>
  );
}

export function PageSkeleton() {
  return (
    <Status>
      <div className="w-full py-8 space-y-12">
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="zen-surface rounded-3xl border border-base-300/60 p-8 sm:p-12 grid lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <Skel className="h-5 w-40 rounded-full" />
              <Skel className="h-10 sm:h-12 w-full" />
              <Skel className="h-10 sm:h-12 w-4/5" />
              <Lines count={2} last="w-3/5" />
              <div className="flex gap-3 pt-2">
                <Skel className="h-12 w-36 rounded-full" />
                <Skel className="h-12 w-32 rounded-full" />
              </div>
            </div>
            <Skel className="hidden lg:block aspect-4/3 w-full rounded-3xl" />
          </div>
        </section>
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6">
          <Skel className="h-7 w-56" />
          <ArticleGridSkeleton count={3} />
        </section>
      </div>
    </Status>
  );
}

export function DashboardSkeleton() {
  return (
    <Status>
      <div className="min-h-screen w-full flex">
        <div className="hidden lg:flex w-64 shrink-0 flex-col gap-3 border-r border-base-300/60 p-5">
          <Skel className="h-10 w-36 mb-6" />
          {Array.from({ length: 7 }, (_, i) => (
            <Skel key={i} className="h-9 w-full rounded-xl" />
          ))}
        </div>
        <div className="flex-1 p-6 sm:p-10 space-y-8">
          <Skel className="h-8 w-64" />
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skel key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <div className="zen-surface rounded-3xl border border-base-300/60 p-6 space-y-4">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skel className="h-10 w-10 rounded-full shrink-0" />
                <Skel className="h-4 flex-1" />
                <Skel className="h-4 w-24 hidden sm:block" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Status>
  );
}
