import { useState } from 'react';

const CX = 210;
const CY = 166;
const RADIUS = 88;
const LABEL_RADIUS = 110;
const RINGS = [20, 40, 60, 80, 100];

function polarPoint(index, total, distance) {
  const angle = ((Math.PI * 2) / total) * index - Math.PI / 2;
  return {
    x: CX + distance * Math.cos(angle),
    y: CY + distance * Math.sin(angle),
  };
}

/**
 * Pure SVG 5-axis Big Five (OCEAN) radar chart.
 * Zero external chart dependency (keeps 411 kB Recharts bundle out of public /wellbeing).
 */
export default function BigFiveRadarSvg({ data = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const normalized = (Array.isArray(data) ? data : []).map((d, i) => ({
    key: `${d?.trait ?? d?.subject ?? 'trait'}-${i}`,
    label: String(d?.trait ?? d?.subject ?? `มิติ ${i + 1}`),
    score: Math.max(0, Math.min(100, Math.round(Number(d?.score) || 0))),
  }));

  if (normalized.length < 3) return null;

  const count = normalized.length;

  const polygonPoints = normalized
    .map((item, i) => {
      const pt = polarPoint(i, count, RADIUS * (item.score / 100));
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const ariaSummary = normalized.map((d) => `${d.label} ${d.score} จาก 100`).join(', ');
  const activeItem = hoveredIdx !== null ? normalized[hoveredIdx] ?? null : null;

  const toggleIndex = (i) => {
    setHoveredIdx((prev) => (prev === i ? null : i));
  };

  return (
    <div className="relative w-full max-w-[380px] mx-auto flex flex-col items-center">
      <svg
        viewBox="0 0 420 320"
        role="img"
        aria-label={`กราฟบุคลิกภาพ Big Five: ${ariaSummary}`}
        className="w-full h-auto select-none"
      >
        {/* Concentric polygon grid rings */}
        {RINGS.map((pct) => {
          const ringPts = normalized
            .map((_, i) => {
              const pt = polarPoint(i, count, RADIUS * (pct / 100));
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={pct}
              points={ringPts}
              fill="none"
              stroke="currentColor"
              strokeOpacity={pct === 100 ? 0.28 : 0.16}
              strokeWidth={pct === 100 ? 1.25 : 1}
              strokeDasharray={pct === 100 ? undefined : '3 3'}
            />
          );
        })}

        {/* Axis spokes */}
        {normalized.map((item, i) => {
          const end = polarPoint(i, count, RADIUS);
          return (
            <line
              key={`spoke-${item.key}`}
              x1={CX}
              y1={CY}
              x2={end.x}
              y2={end.y}
              stroke="currentColor"
              strokeOpacity={0.22}
              strokeWidth={1}
            />
          );
        })}

        {/* Scale labels (50 / 100) */}
        <text
          x={CX + 5}
          y={CY - RADIUS * 0.5 + 3}
          className="fill-base-content/50 text-[9px] font-semibold"
        >
          50
        </text>
        <text
          x={CX + 5}
          y={CY - RADIUS + 3}
          className="fill-base-content/50 text-[9px] font-semibold"
        >
          100
        </text>

        {/* Data polygon */}
        <polygon
          points={polygonPoints}
          className="fill-primary/28 stroke-primary"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />

        {/* Interactive vertices (mouse, touch tap, and keyboard accessible) */}
        {normalized.map((item, i) => {
          const pt = polarPoint(i, count, RADIUS * (item.score / 100));
          const isActive = hoveredIdx === i;
          return (
            <g
              key={`dot-${item.key}`}
              tabIndex={0}
              role="button"
              aria-label={`${item.label}: ${item.score} จาก 100`}
              aria-pressed={isActive}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(i)}
              onBlur={() => setHoveredIdx(null)}
              onClick={() => toggleIndex(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleIndex(i);
                }
              }}
              className="cursor-pointer"
            >
              <circle cx={pt.x} cy={pt.y} r={16} fill="transparent" />
              {isActive && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={10}
                  fill="none"
                  className="stroke-primary/45"
                  strokeWidth={2}
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? 6 : 4.2}
                className="fill-primary stroke-base-100 transition-all duration-150"
                strokeWidth={2}
              />
            </g>
          );
        })}

        {/* Axis labels (placed outside the 100% ring with generous horizontal clearance) */}
        {normalized.map((item, i) => {
          const pt = polarPoint(i, count, LABEL_RADIUS);
          const anchor = pt.x < CX - 18 ? 'end' : pt.x > CX + 18 ? 'start' : 'middle';
          return (
            <text
              key={`lbl-${item.key}`}
              x={pt.x}
              y={pt.y}
              textAnchor={anchor}
              dominantBaseline="central"
              onClick={() => toggleIndex(i)}
              className={`text-[11px] font-bold transition-colors cursor-pointer ${
                hoveredIdx === i ? 'fill-primary' : 'fill-base-content/80'
              }`}
            >
              {item.label}
            </text>
          );
        })}
      </svg>

      {/* Fixed-height hover/tap/focus score readout (zero layout shift) */}
      <div className="h-7 flex items-center justify-center">
        {activeItem ? (
          <span className="px-3 py-0.5 rounded-full bg-primary/12 border border-primary/25 text-xs font-bold text-primary tabular-nums">
            {activeItem.label}: {activeItem.score} / 100
          </span>
        ) : (
          <span className="text-[11px] text-base-content/55 print:hidden">
            แตะหรือชี้ที่จุดบนกราฟเพื่อดูคะแนนแต่ละมิติ
          </span>
        )}
      </div>
    </div>
  );
}
