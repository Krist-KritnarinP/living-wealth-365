import { useState } from 'react';
import { TrendingUp, AlertTriangle, CheckCircle2, Table2 } from 'lucide-react';
import { formatBaht, formatCompactBaht } from '../../utils/retirementBudgetCalculator';

export default function RetirementProjectionChart({ advancedResult }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [showTable, setShowTable] = useState(false);

  if (!advancedResult || !advancedResult.timeline || advancedResult.timeline.length < 2) {
    return null;
  }

  const { timeline, advancedInputs, depletionAge, isOnTrack } = advancedResult;
  const { retirementAge, currentAge, lifeExpectancy } = advancedInputs;

  const width = 760;
  const height = 280;
  const pad = { top: 24, right: 24, bottom: 38, left: 74 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const balances = timeline.map((p) => p.balance);
  const maxVal = Math.max(...balances, 100000);
  const minVal = Math.min(...balances, 0);
  const range = Math.max(maxVal - minVal, 1);

  const getX = (idx) => pad.left + (idx / (timeline.length - 1)) * plotW;
  const getY = (val) => pad.top + ((maxVal - val) / range) * plotH;

  const zeroY = getY(0);
  const retireIdx = timeline.findIndex((p) => p.age === retirementAge);
  const retireX = retireIdx >= 0 ? getX(retireIdx) : null;

  const linePath = timeline
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(p.balance).toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${getX(timeline.length - 1).toFixed(1)} ${zeroY.toFixed(1)} L ${getX(0).toFixed(1)} ${zeroY.toFixed(1)} Z`;

  const yTicks = [maxVal, maxVal * 0.5, 0, ...(minVal < 0 ? [minVal] : [])];
  const uniqueYTicks = [...new Set(yTicks.map((v) => Math.round(v)))];

  const activeIdx =
    selectedIndex !== null && timeline[selectedIndex]
      ? selectedIndex
      : retireIdx >= 0
      ? retireIdx
      : timeline.length - 1;
  const activePoint = timeline[activeIdx];

  // Sample every 5 years (plus current, retirement, and final age) for clean table view
  const tableRows = timeline.filter(
    (p, idx) =>
      idx === 0 ||
      idx === timeline.length - 1 ||
      p.age === retirementAge ||
      p.age % 5 === 0
  );

  return (
    <section
      aria-labelledby="projection-chart-title"
      className="zen-surface rounded-3xl border border-base-300/70 p-5 sm:p-7 lg:p-8 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            <span>กราฟจำลองแนวโน้มเงินสะสมเกษียณ</span>
          </div>
          <h3 id="projection-chart-title" className="text-lg sm:text-xl font-black text-primary">
            เส้นทางเงินสะสมจากอายุ {currentAge} ถึง {lifeExpectancy} ปี
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOnTrack ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success/15 text-success border border-success/30 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>เงินสะสมเพียงพอตลอดอายุขัย</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error/15 text-error border border-error/30 text-xs font-bold">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {depletionAge !== null
                  ? `เงินสะสมคาดว่าจะหมดช่วงอายุ ${depletionAge} ปี`
                  : 'เงินสะสมยังต่ำกว่าเป้าหมายที่ควรมี'}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            aria-expanded={showTable}
            className="btn btn-xs sm:btn-sm btn-ghost text-primary rounded-xl font-bold gap-1.5 print:hidden cursor-pointer"
          >
            <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showTable ? 'ซ่อนตารางตัวเลข' : 'ดูตารางรายช่วงอายุ'}</span>
          </button>
        </div>
      </div>

      {/* Selected Year Readout Bar */}
      {activePoint && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-base-200/55 border border-base-300/60 p-3.5 text-xs sm:text-sm">
          <div>
            <span className="text-base-content/70 block text-xs">อายุที่ตรวจสอบ</span>
            <strong className="text-primary font-black tabular-nums">
              {activePoint.age} ปี{' '}
              <span className="font-semibold text-xs text-base-content/70">
                ({activePoint.age < retirementAge ? 'ช่วงสะสม' : activePoint.age === retirementAge ? 'เริ่มเกษียณ' : 'หลังเกษียณ'})
              </span>
            </strong>
          </div>
          <div>
            <span className="text-base-content/70 block text-xs">ยอดเงินสะสมคาดการณ์</span>
            <strong
              className={`font-black tabular-nums ${
                activePoint.balance < 0 ? 'text-error' : 'text-primary'
              }`}
            >
              {formatBaht(activePoint.balance)}
            </strong>
          </div>
          <div>
            <span className="text-base-content/70 block text-xs">รายจ่ายรวมปีนั้น (ปรับเงินเฟ้อ)</span>
            <strong className="font-bold text-base-content tabular-nums">
              {formatBaht(activePoint.annualExpense)}
            </strong>
          </div>
          <div>
            <span className="text-base-content/70 block text-xs">รายได้ประจำปีนั้น</span>
            <strong className="font-bold text-success tabular-nums">
              {formatBaht(activePoint.annualIncome)}
            </strong>
          </div>
        </div>
      )}

      {/* Responsive SVG Area Chart */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`กราฟแนวโน้มเงินสะสมเกษียณจากอายุ ${currentAge} ถึง ${lifeExpectancy} ปี`}
          className="w-full h-auto min-w-120 select-none"
        >
          <defs>
            <linearGradient id="lw365RetireGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: 'var(--color-primary)', stopOpacity: 0.32 }} />
              <stop offset="100%" style={{ stopColor: 'var(--color-primary)', stopOpacity: 0.02 }} />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines + Y Labels */}
          {uniqueYTicks.map((val, i) => {
            const y = getY(val);
            const isZero = val === 0;
            return (
              <g key={i}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity={isZero ? 0.35 : 0.14}
                  strokeDasharray={isZero ? '0' : '4 4'}
                  strokeWidth={isZero ? 1.5 : 1}
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="currentColor"
                  fillOpacity="0.72"
                  className="tabular-nums"
                >
                  {formatCompactBaht(val)}
                </text>
              </g>
            );
          })}

          {/* Area Fill & Main Line */}
          <path d={areaPath} fill="url(#lw365RetireGrad)" />
          <path
            d={linePath}
            fill="none"
            style={{ stroke: 'var(--color-primary)' }}
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Retirement Age Vertical Marker */}
          {retireX !== null && (
            <g>
              <line
                x1={retireX}
                y1={pad.top}
                x2={retireX}
                y2={height - pad.bottom}
                style={{ stroke: 'var(--color-secondary)' }}
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <text
                x={retireX}
                y={pad.top - 8}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                className="fill-amber-700 dark:fill-secondary"
              >
                เกษียณ {retirementAge} ปี
              </text>
            </g>
          )}

          {/* Active Point Marker */}
          {activePoint && (
            <g>
              <line
                x1={getX(activeIdx)}
                y1={pad.top}
                x2={getX(activeIdx)}
                y2={height - pad.bottom}
                style={{ stroke: 'var(--color-primary)' }}
                strokeOpacity="0.3"
                strokeWidth="1.5"
              />
              <circle
                cx={getX(activeIdx)}
                cy={getY(activePoint.balance)}
                r="6"
                style={{
                  fill: activePoint.balance < 0 ? 'var(--color-error)' : 'var(--color-secondary)',
                  stroke: 'var(--color-primary)',
                }}
                strokeWidth="2.5"
              />
            </g>
          )}

          {/* X-Axis Labels */}
          {timeline.map((p, idx) => {
            const showLabel =
              idx === 0 ||
              idx === timeline.length - 1 ||
              p.age === retirementAge ||
              (timeline.length <= 25 ? idx % 5 === 0 : idx % 10 === 0);
            if (!showLabel) return null;
            return (
              <text
                key={p.age}
                x={getX(idx)}
                y={height - 12}
                textAnchor="middle"
                fontSize="11"
                fill="currentColor"
                fillOpacity="0.72"
              >
                {p.age} ปี
              </text>
            );
          })}

          {/* Interactive Hover Columns */}
          {timeline.map((p, idx) => {
            const colW = plotW / Math.max(timeline.length - 1, 1);
            const x = Math.max(pad.left, getX(idx) - colW / 2);
            return (
              <rect
                key={p.age}
                x={x}
                y={pad.top}
                width={Math.max(colW, 10)}
                height={plotH}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => setSelectedIndex(idx)}
              />
            );
          })}
        </svg>
      </div>

      {/* Keyboard / Mobile Accessible Age Scrubber */}
      <div className="space-y-1 print:hidden">
        <label htmlFor="retire-chart-scrubber" className="text-xs font-semibold text-base-content/75 block">
          เลื่อนเพื่อดูยอดเงินสะสมในแต่ละช่วงอายุ ({currentAge} – {lifeExpectancy} ปี)
        </label>
        <input
          id="retire-chart-scrubber"
          type="range"
          min={0}
          max={timeline.length - 1}
          value={activeIdx}
          onChange={(e) => setSelectedIndex(Number(e.target.value))}
          className="range range-primary range-xs w-full"
        />
      </div>

      {/* Collapsible Accessible Milestone Table */}
      {showTable && (
        <div className="overflow-x-auto rounded-2xl border border-base-300/70">
          <table className="table table-sm w-full text-xs sm:text-sm">
            <thead className="bg-base-200/70 text-primary">
              <tr>
                <th>อายุ</th>
                <th>ช่วงชีวิต</th>
                <th className="text-right">รายจ่ายต่อปี (ปรับเงินเฟ้อ)</th>
                <th className="text-right">รายได้ต่อปี</th>
                <th className="text-right">เงินสะสมคาดการณ์</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {tableRows.map((row) => (
                <tr key={row.age} className={row.age === retirementAge ? 'bg-secondary/10 font-bold' : ''}>
                  <td className="font-bold">{row.age} ปี</td>
                  <td>
                    {row.age < retirementAge
                      ? 'ช่วงสะสม'
                      : row.age === retirementAge
                      ? 'เริ่มเกษียณ'
                      : 'หลังเกษียณ'}
                  </td>
                  <td className="text-right">{formatBaht(row.annualExpense)}</td>
                  <td className="text-right text-success">{formatBaht(row.annualIncome)}</td>
                  <td className={`text-right font-bold ${row.balance < 0 ? 'text-error' : 'text-primary'}`}>
                    {formatBaht(row.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
