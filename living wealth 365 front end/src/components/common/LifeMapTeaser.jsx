import { useState } from 'react';
import {
  Heart,
  Coins,
  Clock,
  Users,
  Brain,
  Compass,
  Sparkles,
  RotateCcw,
  Minus,
  Plus,
  Flame,
  Home,
  Zap,
} from 'lucide-react';
import LifeMapRadarChart from '../life/LifeMapRadarChart';

const DIMENSIONS = [
  {
    id: 'health',
    name: 'สุขภาพกาย',
    short: 'สุขภาพ',
    icon: Heart,
    color: '#10B981', // Emerald
    desc: 'พลังงาน การนอนหลับ และการดูแลร่างกายให้แข็งแรง',
    tips: 'เริ่มจากการนอนหลับให้มีคุณภาพ 7-8 ชม. และออกกำลังกายสม่ำเสมอในโซน 2',
  },
  {
    id: 'wealth',
    name: 'ความมั่นคงทางการเงิน',
    short: 'การเงิน',
    icon: Coins,
    color: '#F59E0B', // Amber
    desc: 'โครงสร้างการเงิน การจัดการความเสี่ยง ภาษี และแผนเกษียณ',
    tips: 'จัดสรรเงินสำรองฉุกเฉิน 6 เดือน และมีประกันสุขภาพเหมาจ่ายปกป้องเงินเก็บ',
  },
  {
    id: 'time',
    name: 'อิสรภาพของเวลา',
    short: 'เวลา',
    icon: Clock,
    color: '#3B82F6', // Blue
    desc: 'การได้ใช้เวลาที่มีจำกัดกับสิ่งที่มีความหมายและคนที่เรารัก',
    tips: 'จัดตารางเวลาโดยเว้นพื้นที่ว่างสำหรับตัวเองในแต่ละสัปดาห์',
  },
  {
    id: 'relationship',
    name: 'ความสัมพันธ์',
    short: 'ความสัมพันธ์',
    icon: Users,
    color: '#EC4899', // Pink
    desc: 'ความอบอุ่นในครอบครัว มิตรภาพที่แท้จริง และพื้นที่ปลอดภัยทางใจ',
    tips: 'มีเวลาพูดคุยและรับฟังคนสำคัญอย่างตั้งใจอย่างน้อยสัปดาห์ละครั้ง',
  },
  {
    id: 'inner',
    name: 'โลกภายใน',
    short: 'โลกภายใน',
    icon: Brain,
    color: '#8B5CF6', // Purple
    desc: 'ความสงบ สติ และการรู้เท่าทันอารมณ์ของตัวเอง',
    tips: 'ฝึกอยู่กับความเงียบวันละ 10 นาทีโดยไม่จับโทรศัพท์',
  },
  {
    id: 'purpose',
    name: 'เป้าหมายชีวิต',
    short: 'เป้าหมาย',
    icon: Compass,
    color: '#14B8A6', // Teal
    desc: 'การรู้ว่าตื่นขึ้นมาเพื่ออะไร และการส่งมอบคุณค่าดี ๆ ให้ผู้อื่น',
    tips: 'ทบทวนคุณค่าที่สำคัญกับตัวเอง และทำสิ่งที่มีความหมายเล็ก ๆ ทุกวัน',
  },
];

const PRESETS = [
  {
    id: 'zen',
    name: 'สมดุลในอุดมคติ',
    icon: Sparkles,
    scores: { health: 9, wealth: 8, time: 8, relationship: 9, inner: 9, purpose: 9 },
    desc: 'สมดุลรอบด้านอย่างสงบสุข',
  },
  {
    id: 'hustle',
    name: 'วัยสร้างตัว & การเงิน',
    icon: Flame,
    scores: { health: 5, wealth: 9, time: 4, relationship: 6, inner: 5, purpose: 9 },
    desc: 'มุ่งเน้นการเติบโตของสินทรัพย์',
  },
  {
    id: 'family',
    name: 'ครอบครัว & เวลาสุขสันต์',
    icon: Home,
    scores: { health: 8, wealth: 6, time: 9, relationship: 9, inner: 7, purpose: 8 },
    desc: 'อบอุ่นและมีเวลาให้คนสำคัญ',
  },
  {
    id: 'recovery',
    name: 'ฟื้นฟูกาย & ใจ',
    icon: Zap,
    scores: { health: 9, wealth: 6, time: 8, relationship: 7, inner: 9, purpose: 7 },
    desc: 'เน้นสุขภาพและการเจริญสติ',
  },
];

export default function LifeMapTeaser({ standalone = false }) {
  const [scores, setScores] = useState({
    health: 7,
    wealth: 6,
    time: 5,
    relationship: 8,
    inner: 6,
    purpose: 7,
  });

  const [activeDimId, setActiveDimId] = useState(null);
  const [activePreset, setActivePreset] = useState(null);

  const handleScoreChange = (dimId, val) => {
    setActiveDimId(dimId);
    setActivePreset(null);
    setScores((prev) => ({ ...prev, [dimId]: Math.max(1, Math.min(10, Number(val))) }));
  };

  const applyPreset = (preset) => {
    setActivePreset(preset.id);
    setActiveDimId(null);
    setScores(preset.scores);
  };

  const resetScores = () => {
    setActivePreset(null);
    setActiveDimId(null);
    setScores({
      health: 7,
      wealth: 6,
      time: 5,
      relationship: 8,
      inner: 6,
      purpose: 7,
    });
  };

  // Helper for score grade badge
  const getScoreGrade = (val) => {
    if (val >= 9) return { label: 'ยอดเยี่ยม', bg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' };
    if (val >= 7) return { label: 'มั่นคงดี', bg: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30' };
    if (val >= 5) return { label: 'ปานกลาง', bg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' };
    return { label: 'ต้องฟื้นฟู', bg: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30' };
  };

  // Calculate Average Balance
  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  const average = (total / DIMENSIONS.length).toFixed(1);

  // Find lowest and highest dimensions
  const sorted = [...DIMENSIONS].sort((a, b) => scores[a.id] - scores[b.id]);
  const lowest = sorted[0];
  const highest = sorted[sorted.length - 1];

  const activeDim = DIMENSIONS.find((d) => d.id === activeDimId);

  return (
    <div
      className={`w-full rounded-3xl zen-surface border border-base-300/70 p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden transition-all duration-300 ${
        standalone ? 'my-8' : ''
      }`}
    >
      {/* Background Zen Glow Aura */}
      <div
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-20 transition-all duration-700"
        style={{
          backgroundColor: activeDim ? activeDim.color : '#C5A059',
        }}
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-base-300/60 relative z-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-black tracking-wide mb-2 shadow-xs">
            <Sparkles className="w-4 h-4 text-secondary shrink-0" />
            <span>ประเมินสมดุลชีวิต 6 มิติ</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
            สำรวจ "วงล้อชีวิต" ของคุณในวันนี้
          </h2>
          <p className="text-sm text-base-content/75 mt-1">
            เลื่อนแถบคะแนน (1–10) เพื่อดูภาพรวมสมดุลชีวิตของคุณในตอนนี้
          </p>
        </div>

        <button
          onClick={resetScores}
          className="btn btn-ghost btn-sm rounded-xl gap-1.5 self-start md:self-auto text-xs font-bold text-base-content/70 hover:text-primary transition-all active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>รีเซ็ตค่าเริ่มต้น</span>
        </button>
      </div>

      {/* ⚡ Quick Life Scenario Presets */}
      <div className="pt-6 relative z-10">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-base-content/70 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-secondary" />
            <span>ลองดูตัวอย่างสมดุลชีวิต:</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {PRESETS.map((preset) => {
            const Icon = preset.icon;
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`flex items-center gap-2 p-2.5 rounded-2xl border text-left text-xs font-bold transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-primary text-white border-primary shadow-md scale-[1.02]'
                    : 'bg-base-200/50 hover:bg-base-200 border-base-300/60 text-base-content/85 hover:border-secondary'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-transform ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-secondary/15 text-secondary'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block font-bold leading-tight whitespace-normal">{preset.name}</span>
                  <span
                    className={`text-[10px] block font-normal whitespace-normal ${
                      isSelected ? 'text-white/80' : 'zen-muted'
                    }`}
                  >
                    {preset.desc}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Interactive Gauge Sliders vs Animated Radar Wheel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-8 relative z-10">
        {/* Left: Dynamic Animated Gauge Sliders */}
        <div className="lg:col-span-7 space-y-4">
          {DIMENSIONS.map((dim) => {
            const Icon = dim.icon;
            const val = scores[dim.id];
            const isHovered = activeDimId === dim.id;
            const grade = getScoreGrade(val);

            return (
              <div
                key={dim.id}
                onMouseEnter={() => setActiveDimId(dim.id)}
                onMouseLeave={() => setActiveDimId(null)}
                className={`p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
                  isHovered
                    ? 'bg-base-100 shadow-md scale-[1.01]'
                    : 'bg-base-200/40 border-base-300/50 hover:bg-base-200/70'
                }`}
                style={{
                  borderColor: isHovered ? dim.color : undefined,
                  boxShadow: isHovered ? `0 8px 24px -4px ${dim.color}25` : undefined,
                }}
              >
                {/* Active Indicator Bar Accent */}
                {isHovered && (
                  <div
                    className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl animate-pulse"
                    style={{ backgroundColor: dim.color }}
                  />
                )}

                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs transition-transform duration-300"
                      style={{
                        backgroundColor: dim.color,
                        transform: isHovered ? 'scale(1.1) rotate(6deg)' : 'scale(1)',
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-sm font-bold text-base-content block leading-tight">
                        {dim.name}
                      </span>
                      <span className="text-xs zen-muted hidden sm:block">
                        {dim.desc}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* Status Grade Chip */}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${grade.bg}`}
                    >
                      {grade.label}
                    </span>

                    {/* Numerical Badge with Bounce */}
                    <span
                      className="text-sm sm:text-base font-black px-2.5 py-0.5 rounded-lg bg-base-100 border border-base-300 shadow-xs transition-all duration-200"
                      style={{
                        color: dim.color,
                        transform: isHovered ? 'scale(1.1)' : 'scale(1)',
                      }}
                    >
                      {val}/10
                    </span>
                  </div>
                </div>

                {/* Animated Dual-Layer Gauge Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="relative h-2 w-full bg-base-300/40 rounded-full overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full transition-all duration-300 ease-out relative"
                      style={{
                        width: `${(val / 10) * 100}%`,
                        background: `linear-gradient(90deg, ${dim.color}88, ${dim.color})`,
                        boxShadow: `0 0 10px ${dim.color}66`,
                      }}
                    >
                      {/* Flowing animated light tip */}
                      <div className="absolute right-0 top-0 bottom-0 w-2.5 bg-white/90 rounded-full animate-pulse shadow-xs" />
                    </div>
                  </div>

                  {/* Range Slider + Steppers for Ultimate Precision & Delight */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleScoreChange(dim.id, val - 1)}
                      disabled={val <= 1}
                      className="btn btn-circle btn-ghost btn-xs text-base-content/60 hover:text-primary disabled:opacity-30 active:scale-90 transition-transform"
                      title="ลดคะแนน"
                      aria-label={`ลดคะแนน ${dim.name}`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>

                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      value={val}
                      onFocus={() => setActiveDimId(dim.id)}
                      onBlur={() => setActiveDimId(null)}
                      onChange={(e) => handleScoreChange(dim.id, e.target.value)}
                      className="range range-xs w-full cursor-pointer transition-all"
                      style={{ accentColor: dim.color }}
                      aria-label={dim.name}
                    />

                    <button
                      type="button"
                      onClick={() => handleScoreChange(dim.id, val + 1)}
                      disabled={val >= 10}
                      className="btn btn-circle btn-ghost btn-xs text-base-content/60 hover:text-primary disabled:opacity-30 active:scale-90 transition-transform"
                      title="เพิ่มคะแนน"
                      aria-label={`เพิ่มคะแนน ${dim.name}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Breathtaking Animated Radar Chart & Center Life Meter */}
        <LifeMapRadarChart
          dimensions={DIMENSIONS}
          scores={scores}
          activeDimId={activeDimId}
          onSelectDim={setActiveDimId}
          highest={highest}
          lowest={lowest}
          average={average}
          total={total}
        />
      </div>
    </div>
  );
}
