import {
  Layers,
  ArrowRight,
  Users,
  ShieldCheck,
  Landmark,
  HeartPulse,
  Activity,
  TrendingUp,
} from 'lucide-react';

function buildScoreBars(isNonLife, infographic) {
  if (isNonLife) {
    return [
      {
        label: 'ความคุ้มครองทรัพย์สินหลัก',
        value: infographic?.scores?.criticalIllness ?? 85,
        icon: ShieldCheck,
        barClass: 'from-sky-500 to-blue-600',
      },
      {
        label: 'คุ้มครองบุคคลภายนอกและความรับผิด',
        value: infographic?.scores?.legacyProtection ?? 82,
        icon: Landmark,
        barClass: 'from-indigo-500 to-violet-600',
      },
      {
        label: 'ช่วยเหลือฉุกเฉินและค่ารักษา',
        value: infographic?.scores?.medicalShield ?? 78,
        icon: HeartPulse,
        barClass: 'from-rose-500 to-amber-500',
      },
      {
        label: 'ความคุ้มค่าของเบี้ยและเงื่อนไขเคลม',
        value: infographic?.scores?.wealthTaxReturn ?? 88,
        icon: TrendingUp,
        barClass: 'from-emerald-500 to-teal-600',
      },
    ];
  }

  return [
    {
      label: 'ความคุ้มครองค่ารักษาพยาบาล',
      value: infographic?.scores?.medicalShield ?? 70,
      icon: HeartPulse,
      barClass: 'from-sky-500 to-blue-600',
    },
    {
      label: 'คุ้มครองโรคร้ายแรงและรายได้',
      value: infographic?.scores?.criticalIllness ?? 60,
      icon: Activity,
      barClass: 'from-rose-500 to-amber-500',
    },
    {
      label: 'ความมั่นคงครอบครัวและมรดก',
      value: infographic?.scores?.legacyProtection ?? 65,
      icon: Landmark,
      barClass: 'from-indigo-500 to-violet-600',
    },
    {
      label: 'สิทธิลดหย่อนภาษีและมูลค่าเงินออม',
      value: infographic?.scores?.wealthTaxReturn ?? 75,
      icon: TrendingUp,
      barClass: 'from-emerald-500 to-teal-600',
    },
  ];
}

export function PlanKeyNumbersAndFlow({ planName, infographic }) {
  if (!infographic) return null;

  return (
    <>
      {/* 4 Key Numbers at a Glance */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold tracking-wide text-secondary flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>สรุปจุดเด่นแผน</span>
            </span>
            <h2 className="editorial-display text-2xl sm:text-3xl font-black text-primary mt-1">
              ตัวเลขสำคัญของแผน {planName}
            </h2>
          </div>
          <span className="text-xs sm:text-sm font-semibold text-base-content/70">
            {infographic.keyMechanism}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {infographic.kpis.map((kpi, index) => (
            <div
              key={`${kpi.label || 'kpi'}-${index}`}
              className="zen-surface rounded-3xl p-6 border border-base-300/60 shadow-xs space-y-2 relative overflow-hidden"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-secondary block">
                0{index + 1} • {kpi.label}
              </span>
              <div className="text-xl sm:text-2xl font-black text-primary leading-snug">
                {kpi.value}
              </div>
              <p className="text-xs sm:text-sm text-base-content/70 leading-relaxed">
                {kpi.hint}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How the Plan Works Step-by-Step */}
      {infographic.flowSteps && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-bold tracking-wide text-secondary block">
              กลไกความคุ้มครอง
            </span>
            <h2 className="editorial-display text-2xl sm:text-3xl font-black text-primary">
              ลำดับสิทธิประโยชน์และการดูแลทีละขั้นตอน
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {infographic.flowSteps.map((node, idx) => (
              <div
                key={`${node.step || 'step'}-${idx}`}
                className="zen-surface rounded-3xl p-6 border border-base-300/60 shadow-xs flex flex-col justify-between space-y-4 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-2xl bg-primary text-primary-content font-black text-base flex items-center justify-center shadow-sm">
                    {node.step}
                  </span>
                  {idx < infographic.flowSteps.length - 1 && (
                    <ArrowRight className="w-5 h-5 text-secondary hidden lg:block" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-black text-primary leading-snug">
                    {node.title}
                  </h3>
                  <p className="text-sm text-base-content/75 leading-relaxed">
                    {node.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function PlanScoreSpectrumCard({ isNonLife, infographic, recommendedFor }) {
  const scoreBars = buildScoreBars(isNonLife, infographic);

  return (
    <div className="lg:col-span-6 zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs flex flex-col justify-between gap-6">
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="editorial-display text-xl sm:text-2xl font-black text-primary">
            สัดส่วนจุดแข็งของแผนใน 4 มิติ
          </h2>
        </div>

        <div className="space-y-4">
          {scoreBars.map((bar) => {
            const IconComp = bar.icon;
            return (
              <div key={bar.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-primary">
                  <span className="flex items-center gap-2">
                    <IconComp className="w-4 h-4 text-secondary shrink-0" />
                    <span>{bar.label}</span>
                  </span>
                  <span className="font-black text-secondary shrink-0">{bar.value}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-base-200 overflow-hidden border border-base-300/40">
                  <div
                    className={`h-full rounded-full bg-linear-to-r ${bar.barClass}`}
                    style={{ width: `${Math.min(100, Math.max(0, bar.value))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {infographic?.personaTags?.length > 0 && (
        <div className="pt-4 border-t border-base-300/60 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-primary">
            <Users className="w-4 h-4 text-secondary" />
            <span>กลุ่มผู้เอาประกันที่เหมาะกับแผนนี้:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {infographic.personaTags.map((tag, idx) => (
              <span
                key={`${tag}-${idx}`}
                className="px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold"
              >
                {tag}
              </span>
            ))}
          </div>
          {recommendedFor && (
            <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
              {recommendedFor}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
