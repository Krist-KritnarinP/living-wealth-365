import { useId } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';

export default function LifeMapRadarChart({
  dimensions,
  scores,
  activeDimId,
  onSelectDim,
  highest,
  lowest,
  average,
  total,
}) {
  const filterId = useId();

  // Center gauge calculation (circumference = 2 * PI * 34 ≈ 213.6)
  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference - ringCircumference * (total / 60);

  // SVG Radar Chart Coordinates (Center: 150, 150, Radius: 100)
  const center = 150;
  const radius = 100;
  const numPoints = dimensions.length;

  const getCoordinates = (index, value) => {
    const angle = ((Math.PI * 2) / numPoints) * index - Math.PI / 2;
    const r = radius * (value / 10);
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  const polygonPoints = dimensions
    .map((dim, i) => {
      const coord = getCoordinates(i, scores[dim.id]);
      return `${coord.x.toFixed(1)},${coord.y.toFixed(1)}`;
    })
    .join(' ');

  const activeDim = dimensions.find((d) => d.id === activeDimId);

  return (
    <div className="lg:col-span-5 flex flex-col items-center justify-center space-y-6">
      <div className="relative w-72 h-72 sm:w-84 sm:h-84 flex items-center justify-center">
        {/* Ambient Aura Spin behind chart */}
        <div
          className="absolute inset-4 rounded-full blur-2xl pointer-events-none opacity-25 animate-aura-spin-slow transition-colors duration-500"
          style={{
            background: `radial-gradient(circle, ${activeDim ? activeDim.color : '#C5A059'} 0%, transparent 70%)`,
          }}
        />

        <svg
          viewBox="0 0 300 300"
          className="w-full h-full overflow-visible drop-shadow-lg relative z-10"
        >
          <defs>
            {/* SVG Glow Filter */}
            <filter id={`radar-glow-${filterId}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Radar Fill Gradient */}
            <radialGradient id={`radar-grad-${filterId}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#C5A059" stopOpacity="0.65" />
              <stop offset="60%" stopColor="#10B981" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.2" />
            </radialGradient>
          </defs>

          {/* Background Concentric Rings (20%, 40%, 60%, 80%, 100%) */}
          {[0.2, 0.4, 0.6, 0.8, 1].map((scale, idx) => (
            <circle
              key={idx}
              cx={center}
              cy={center}
              r={radius * scale}
              fill="none"
              stroke="currentColor"
              strokeWidth={idx === 4 ? '1.5' : '1'}
              className="text-base-300/60"
              strokeDasharray={idx < 4 ? '3,3' : 'none'}
            />
          ))}

          {/* Axis lines from center to perimeter */}
          {dimensions.map((dim, i) => {
            const coord = getCoordinates(i, 10);
            const isActive = activeDimId === dim.id;

            return (
              <g key={dim.id}>
                <line
                  x1={center}
                  y1={center}
                  x2={coord.x}
                  y2={coord.y}
                  stroke={isActive ? dim.color : 'currentColor'}
                  strokeWidth={isActive ? '2.5' : '1'}
                  className={
                    isActive
                      ? 'transition-all duration-300 drop-shadow-sm'
                      : 'text-base-300/60 transition-all duration-300'
                  }
                />
                {/* Active Laser Pulse along axis */}
                {isActive && (
                  <line
                    x1={center}
                    y1={center}
                    x2={coord.x}
                    y2={coord.y}
                    stroke={dim.color}
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="animate-pulse"
                  />
                )}
              </g>
            );
          })}

          {/* Dynamic Filled Polygon with Glowing Filter & Smooth Morph */}
          <polygon
            points={polygonPoints}
            fill={`url(#radar-grad-${filterId})`}
            stroke={activeDim ? activeDim.color : '#C5A059'}
            strokeWidth="2.5"
            strokeLinejoin="round"
            filter={`url(#radar-glow-${filterId})`}
            style={{
              transition: 'points 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), stroke 0.3s ease',
            }}
          />

          {/* Dynamic Radar Vertex Points with Ripple Animation */}
          {dimensions.map((dim, i) => {
            const coord = getCoordinates(i, scores[dim.id]);
            const isActive = activeDimId === dim.id;

            return (
              <g key={dim.id}>
                {/* Animated Ping Ripple Ring when active */}
                {isActive && (
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r="12"
                    fill="none"
                    stroke={dim.color}
                    strokeWidth="2"
                    className="animate-ping origin-center"
                  />
                )}

                {/* Outer glow ring */}
                <circle
                  cx={coord.x}
                  cy={coord.y}
                  r={isActive ? '8' : '5'}
                  fill={dim.color}
                  stroke="#ffffff"
                  strokeWidth="2"
                  style={{
                    transition:
                      'cx 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), cy 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), r 0.2s ease',
                  }}
                  className="cursor-pointer drop-shadow-sm"
                  onClick={() => onSelectDim(dim.id)}
                />
              </g>
            );
          })}

          {/* Axis Labels */}
          {dimensions.map((dim, i) => {
            const labelCoord = getCoordinates(i, 12.4);
            const isActive = activeDimId === dim.id;

            return (
              <text
                key={dim.id}
                x={labelCoord.x}
                y={labelCoord.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={isActive ? dim.color : 'currentColor'}
                className={`text-[11px] font-bold transition-all duration-200 cursor-pointer ${
                  isActive ? 'text-[12px] opacity-100 font-black' : 'opacity-80 hover:opacity-100'
                }`}
                onClick={() => onSelectDim(dim.id)}
              >
                {dim.short}
              </text>
            );
          })}
        </svg>

        {/* Center Speedometer / Circular Meter Badge */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className="relative w-20 h-20 rounded-full bg-base-100/95 backdrop-blur-md border border-base-300/80 shadow-xl flex flex-col items-center justify-center p-1">
            {/* Circular SVG Progress Meter Ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              {/* Background Track */}
              <circle
                cx="40"
                cy="40"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                className="text-base-300/40"
              />
              {/* Animated Progress Ring */}
              <circle
                cx="40"
                cy="40"
                r={ringRadius}
                fill="none"
                stroke={activeDim ? activeDim.color : '#C5A059'}
                strokeWidth="3.5"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{
                  transition: 'stroke-dashoffset 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), stroke 0.3s ease',
                }}
              />
            </svg>

            <span className="text-[9px] uppercase font-bold text-secondary tracking-tight">
              เฉลี่ย
            </span>
            <span
              className="text-xl font-black text-primary leading-none transition-transform duration-200"
              style={{
                transform: activeDimId ? 'scale(1.1)' : 'scale(1)',
              }}
            >
              {average}
            </span>
            <span className="text-[8px] text-base-content/60 font-semibold mt-0.5">
              /10
            </span>
          </div>
        </div>
      </div>

      {/* Life Reflection Insight Card */}
      <div className="w-full p-4 sm:p-5 rounded-2xl bg-base-100 border border-base-300/80 shadow-xs space-y-3 relative overflow-hidden">
        <div className="flex items-center justify-between text-xs font-bold text-secondary uppercase tracking-wider">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>บทวิเคราะห์ภาพสะท้อนชีวิต</span>
          </div>
          <span className="text-[10px] zen-muted font-normal">เรียลไทม์</span>
        </div>

        <p className="text-xs sm:text-sm text-base-content/85 leading-relaxed">
          มิติที่แข็งแกร่งที่สุดของคุณคือ{' '}
          <strong style={{ color: highest.color }}>{highest.name}</strong> ({scores[highest.id]}/10){' '}
          ซึ่งเป็นพลังขับเคลื่อนที่ดีเยี่ยม
        </p>

        <div className="p-3.5 rounded-xl bg-base-200/60 border border-base-300/40 text-xs text-base-content/80 transition-all duration-300">
          <span className="font-bold text-primary block mb-1">
            ข้อสังเกตจากทีมงาน Living Wealth 365 สำหรับมิติ {lowest.name} ({scores[lowest.id]}/10):
          </span>
          <span>{lowest.tips}</span>
        </div>

        <a
          href="/about#talk"
          className="btn btn-secondary btn-sm text-white w-full rounded-xl font-bold gap-2 mt-2 shadow-xs hover:shadow-md transition-all active:scale-98"
        >
          <span>นัดคุยเรื่องวางแผนชีวิตกับทีมงาน</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
