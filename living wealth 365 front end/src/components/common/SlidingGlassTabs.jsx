import { useRef, useState, useLayoutEffect, useEffect } from 'react';

/**
 * SlidingGlassTabs — Apple Design + beautifului.dev Sliding Liquid Glass Segmented Switcher.
 * Measures the active tab button's live geometry and glides a translucent Liquid Glass capsule
 * behind it with a critically damped spring curve (cubic-bezier(0.22, 1, 0.36, 1)).
 */
export default function SlidingGlassTabs({ tabs, activeId, onChange, ariaLabel = 'เลือกหมวด' }) {
  const containerRef = useRef(null);
  const buttonRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, top: 0, width: 0, height: 0, ready: false });

  const updateIndicator = () => {
    const container = containerRef.current;
    const activeBtn = buttonRefs.current[activeId];
    if (!container || !activeBtn) return;

    setIndicator({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    updateIndicator();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, tabs]);

  useEffect(() => {
    const container = containerRef.current;
    const activeBtn = buttonRefs.current[activeId];
    if (!container) return undefined;

    let cancelled = false;
    const ro = new ResizeObserver(() => updateIndicator());
    ro.observe(container);
    if (activeBtn) ro.observe(activeBtn);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) updateIndicator();
      });
    }

    return () => {
      cancelled = true;
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  return (
    <div className="max-w-full overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
      <div
        ref={containerRef}
        role="tablist"
        aria-label={ariaLabel}
        className="relative inline-flex flex-nowrap gap-1 p-1.5 rounded-full bg-base-200/65 dark:bg-base-200/50 border border-white/75 dark:border-white/15"
      >
        {/* Gliding Liquid Glass Active Capsule */}
        {indicator.ready && (
          <div
            aria-hidden="true"
            className="absolute rounded-full bg-primary shadow-sm pointer-events-none transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
              width: `${indicator.width}px`,
              height: `${indicator.height}px`,
              left: 0,
              top: 0,
            }}
          />
        )}

        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeId === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                buttonRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`relative z-10 inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full text-sm font-bold whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer active:scale-[0.97] ${
                isActive
                  ? 'text-primary-content'
                  : 'text-base-content/85 hover:text-primary'
              }`}
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
