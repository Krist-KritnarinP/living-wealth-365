import { useState, useMemo } from 'react';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { resolveAssetUrl } from '../../api';
import { DAYS_DATA, getBirthDayName } from '../../data/birthDayStones';

export default function StoneCalculator({ onSelectStone }) {
  const { currentUser, products } = useAuth();
  const [pickedDay, setPickedDay] = useState(null);

  const selectedDay = pickedDay || getBirthDayName(currentUser?.birthDate) || 'วันพฤหัสบดี';
  const setSelectedDay = (day) => setPickedDay(day);

  const currentResult = useMemo(() => {
    return DAYS_DATA.find((d) => d.day === selectedDay) || DAYS_DATA[0];
  }, [selectedDay]);

  // Find genuine product matching the stoneId or name
  const matchedProduct = useMemo(() => {
    if (!products || products.length === 0) return null;
    return (
      products.find((p) => p.id === currentResult.stoneId) ||
      products.find((p) => p.name?.includes(currentResult.recommendedStone.split(' ')[0]))
    );
  }, [products, currentResult]);

  const ElementIcon = currentResult.elementIcon;

  return (
    <div className="w-full relative py-4 sm:py-6 overflow-x-clip">
      {/* 🔮 1. DYNAMIC AMBIENT BACKDROP GLOW (ปรับสีเรืองแสงตามวันแบบ Real-Time) */}
      <div
        className={`absolute inset-0 sm:inset-2 rounded-3xl bg-linear-to-br ${currentResult.auraTheme.backdropGradient} blur-3xl opacity-70 transition-all duration-1000 -z-10 animate-pulse-glow pointer-events-none`}
      />

      {/* 🌟 2. COMPACT & BALANCED ZEN GLASS CONTAINER */}
      <div
        className={`w-full max-w-4xl mx-auto rounded-3xl p-5 sm:p-7 lg:p-8 border ${currentResult.auraTheme.cardBorder} ${currentResult.auraTheme.cardBgGradient} transition-all duration-700 relative overflow-hidden backdrop-blur-xl shadow-xl`}
      >
        {/* Subtle decorative sparkles firmly contained within bounds */}
        <div className="absolute top-3 right-4 opacity-25 pointer-events-none">
          <Sparkles className={`w-8 h-8 ${currentResult.auraTheme.textAccent} animate-twinkle`} />
        </div>
        <div className="absolute bottom-3 left-4 opacity-20 pointer-events-none">
          <Sparkles className={`w-6 h-6 ${currentResult.auraTheme.textAccent} animate-twinkle delay-500`} />
        </div>

        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-black tracking-wide shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-secondary shrink-0" />
            <span>แนะนำแร่ธาตุตามวันเกิด</span>
          </div>

          <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-primary tracking-tight">
            เลือกวันเกิดของคุณ เพื่อค้นพบ{' '}
            <span
              className={`bg-clip-text text-transparent bg-linear-to-r ${currentResult.auraTheme.textAccent.replace(
                'text-',
                'from-'
              )} to-amber-500 transition-colors duration-700`}
            >
              หินนำโชคคู่บารมี
            </span>
          </h3>

          <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            เลือกดูแร่ธาตุธรรมชาติและโทนสีที่เหมาะกับวันเกิดของคุณ
          </p>
        </div>

        {/* 🌈 3. CELESTIAL DAY SELECTOR TABS (คลิกแล้วเปลี่ยนสี + มีแสง Glow นีออน) */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 max-w-3xl mx-auto mb-6">
          {DAYS_DATA.map((item) => {
            const isSelected = selectedDay === item.day;
            return (
              <button
                key={item.day}
                onClick={() => setSelectedDay(item.day)}
                type="button"
                className={`group relative px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 flex items-center gap-1.5 cursor-pointer border whitespace-nowrap ${
                  isSelected
                    ? `${item.auraTheme.btnActive} z-10`
                    : `bg-base-100/70 dark:bg-base-200/60 text-base-content/80 border-base-300/60 ${item.auraTheme.btnInactive}`
                }`}
              >
                {/* Solar / Planet Symbol */}
                <span className="text-sm sm:text-base transition-transform group-hover:scale-125">
                  {item.solarSymbol}
                </span>

                {/* Day label */}
                <span>{item.day}</span>

                {/* Color Dot Indicator */}
                <span className="flex items-center gap-0.5 ml-0.5">
                  {item.colorDots.map((dot, i) => (
                    <span
                      key={i}
                      className="w-2 h-2 rounded-full inline-block shadow-xs border border-white/40"
                      style={{ backgroundColor: dot }}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        {/* 💎 4. CALCULATION RESULT CARD (กระชับพอดีตา + พื้นหลังไล่สีตามธีม) */}
        <div
          className={`rounded-2xl p-4 sm:p-6 border border-white/30 dark:border-white/10 bg-base-100/60 dark:bg-base-200/60 backdrop-blur-md shadow-lg relative overflow-hidden transition-all duration-700`}
        >
          {/* Subtle interior ambient glow */}
          <div
            className="absolute -top-12 -right-12 w-48 h-48 rounded-full pointer-events-none blur-2xl opacity-20 -z-10 transition-all duration-700"
            style={{ backgroundColor: currentResult.colorDots[0] }}
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-center">
            {/* Left Content Column (7 cols) */}
            <div className="md:col-span-7 space-y-3.5">
              {/* Top Meta info */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300/50 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-base-content/60 uppercase tracking-wider">
                    ผลวิเคราะห์ดวงชะตา:
                  </span>
                  <h4 className="text-base sm:text-lg font-black text-primary flex items-center gap-1">
                    <span>{currentResult.day}</span>
                    <span className="text-sm">{currentResult.solarSymbol}</span>
                  </h4>
                </div>

                {/* Element Badge */}
                <div
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${currentResult.auraTheme.badgeClass}`}
                >
                  <ElementIcon className="w-3 h-3 shrink-0" />
                  <span>{currentResult.element}</span>
                </div>
              </div>

              {/* Sacred Stone Name & Subtitle */}
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-widest text-base-content/60 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-secondary" />
                  หินมงคลคู่บารมีที่แนะนำเป็นพิเศษ:
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-primary leading-snug wrap-break-word">
                  {currentResult.recommendedStone}
                </h3>
                <p className="text-xs font-semibold text-secondary">
                  {currentResult.stoneSubtitle}
                </p>
              </div>

              {/* Sacred Colors Display */}
              <div className="flex flex-wrap items-center gap-2.5 p-2.5 rounded-xl bg-base-100/80 dark:bg-base-200/60 border border-base-300/40">
                <span className="text-xs font-bold text-base-content/70 shrink-0">โทนสีมงคลประจำวัน:</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {currentResult.colorDots.map((dot, idx) => (
                    <span
                      key={idx}
                      className="w-3.5 h-3.5 rounded-full border border-white shadow-xs shrink-0"
                      style={{ backgroundColor: dot }}
                    />
                  ))}
                  <span className="text-xs font-bold text-primary">{currentResult.color}</span>
                </div>
              </div>

              {/* Power and Benefits */}
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-base-content/60">พลังมงคล & พุทธคุณ:</span>
                <p className="text-xs sm:text-sm text-base-content/85 leading-relaxed bg-base-100/80 dark:bg-base-200/60 p-3 rounded-xl border border-base-300/40 wrap-break-word">
                  {currentResult.power}
                </p>
              </div>

              {/* Features bullets */}
              <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px] font-semibold text-base-content/75">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                  <span>หินธรรมชาติแท้ 100%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-success shrink-0" />
                  <span>ผ่านพิธีเบิกเนตรเสริมสิริมงคล</span>
                </div>
              </div>
            </div>

            {/* Right Column: 🔮 3D GEMSTONE CRYSTAL ORB & PHOTO PREVIEW (5 cols) */}
            <div className="md:col-span-5 flex flex-col items-center justify-center space-y-3 pt-2 md:pt-0">
              {/* 3D Orb Display Container */}
              <div className="relative w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center">
                {/* Rotating Dashed Outer Halo Ring */}
                <div
                  className={`absolute inset-0 rounded-full border border-dashed ${currentResult.auraTheme.haloRing} animate-aura-spin-slow pointer-events-none`}
                />

                {/* Secondary Counter-rotating glow circle */}
                <div className="absolute inset-3 rounded-full border border-white/20 animate-spin-reverse-slow pointer-events-none" />

                {/* Pulsing Colored Aura Flare behind Sphere */}
                <div
                  className="absolute inset-4 rounded-full blur-xl opacity-75 animate-pulse-glow transition-all duration-700 -z-10"
                  style={{ backgroundColor: currentResult.auraTheme.primaryGlow }}
                />

                {/* 🌟 3D CRYSTAL GEMSTONE SPHERE */}
                <div
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-full shadow-xl relative overflow-hidden transition-all duration-700 animate-float-gem border border-white/50 cursor-pointer group"
                  style={{ background: currentResult.auraTheme.gemOrbGradient }}
                  onClick={() => onSelectStone && onSelectStone(currentResult.recommendedStone)}
                  title={`สอบถามข้อมูล ${currentResult.recommendedStone}`}
                >
                  {/* High-Gloss Specular Highlight Arc on Top Left */}
                  <div className="absolute top-1.5 left-2 w-16 h-8 rounded-full bg-linear-to-b from-white/80 via-white/30 to-transparent -rotate-30 blur-[0.5px] pointer-events-none" />

                  {/* Secondary Bottom Reflection */}
                  <div className="absolute bottom-1.5 right-3 w-10 h-5 rounded-full bg-white/25 rotate-20 blur-[1px] pointer-events-none" />

                  {/* Center Sparkling Star Accent */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <Sparkles className="w-7 h-7 text-white/40 animate-spin-slow group-hover:scale-125 transition-transform" />
                  </div>

                  {/* Shimmer light sweep across sphere */}
                  <div className="absolute inset-0 w-1/2 h-full bg-linear-to-r from-transparent via-white/30 to-transparent -skew-x-20 animate-shimmer-sweep pointer-events-none" />
                </div>

                {/* Floating Twinkling Stars around the orb */}
                <div className="absolute 0 left-6 animate-sparkle-twinkle">
                  <Sparkles className="w-4 h-4 text-amber-300 drop-shadow-xs" />
                </div>
                <div className="absolute bottom-1 left-4 animate-sparkle-twinkle delay-300">
                  <Sparkles className="w-3 h-3 text-white drop-shadow-xs" />
                </div>
                <div className="absolute top-4 right-1 animate-sparkle-twinkle delay-700">
                  <Sparkles className="w-4 h-4 text-amber-200 drop-shadow-xs" />
                </div>
                <div className="absolute bottom-1 right-8 animate-sparkle-twinkle delay-500">
                  <Sparkles className="w-3.5 h-3.5 text-secondary drop-shadow-xs" />
                </div>
              </div>

              {/* Genuine product thumbnail badge (ถ้ามีภาพสินค้าจริง) */}
              {matchedProduct && (
                <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-base-100/90 dark:bg-base-200/80 border border-base-300/50 shadow-xs max-w-full sm:max-w-xs min-w-0">
                  {matchedProduct.imageUrl && (
                    <img
                      src={resolveAssetUrl(matchedProduct.imageUrl)}
                      alt={matchedProduct.name}
                      className="w-9 h-9 rounded-lg object-cover border border-base-300 shrink-0"
                    />
                  )}
                  <div className="text-left leading-tight min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-base-content/85 truncate">
                      {matchedProduct.name}
                    </div>
                    <div className="text-[11px] font-black text-secondary">
                      ราคา ฿{matchedProduct.price || currentResult.price}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ⚡ 5. THE EPIC SHIMMER CTA BUTTON (ไม่มีข้อความล้นขอบ + แสงวิ่งตลอดเวลา) */}
          <div className="pt-4 border-t border-base-300/50 mt-4">
            <button
              onClick={() => onSelectStone && onSelectStone(currentResult.recommendedStone)}
              type="button"
              className={`relative overflow-hidden group btn btn-md sm:btn-lg w-full rounded-xl font-black text-xs sm:text-sm md:text-base transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 border-none px-4 py-3 ${currentResult.auraTheme.ctaGradient}`}
            >
              {/* Continuous Light Streak Shimmer Sweep */}
              <div className="absolute inset-0 w-1/2 h-full bg-linear-to-r from-transparent via-white/40 to-transparent -skew-x-20 animate-shimmer-sweep pointer-events-none" />

              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform group-hover:rotate-45" />
              <span className="text-center leading-snug">
                สอบถามและปรึกษาการเลือกแร่ธรรมชาติสำหรับคนเกิด{selectedDay}
              </span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform group-hover:translate-x-1.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
