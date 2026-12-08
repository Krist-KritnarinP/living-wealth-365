import { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Calculator,
  ShieldCheck,
  MessageCircle,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import EditableText from '../common/EditableText';

const ADVISORY_STEPS = [
  {
    id: 'explore',
    stepLabel: 'ขั้นที่ 1',
    title: 'สำรวจตัวเลขและสมดุลชีวิตของคุณ',
    subtitle: 'ลองคำนวณงบหลังเกษียณ ภาษี 2568 และสมดุล 6 มิติได้เองฟรี',
    detail:
      'เห็นภาพรวมค่าใช้จ่าย เงินเฟ้อ และสิทธิลดหย่อนภาษีตามตัวเลขจริงของคุณก่อนตัดสินใจ โดยไม่ต้องกรอกข้อมูลส่วนตัวก่อนทดลอง',
    ctaLabel: 'ทดลองคำนวณงบเกษียณ',
    to: ROUTES.TOOL_RETIREMENT_BUDGET,
    icon: Calculator,
  },
  {
    id: 'compare',
    stepLabel: 'ขั้นที่ 2',
    title: 'คัดกรองแผนความคุ้มครองที่พอดีงบ',
    subtitle: 'เปรียบเทียบแผนประกัน AIA และประกันวินาศภัยอย่างโปร่งใส',
    detail:
      'ดูวงเงินความคุ้มครองและประมาณการเบี้ยตามช่วงอายุอย่างชัดเจน ทั้งสุขภาพเหมาจ่าย โรคร้ายแรง อุบัติเหตุ และบำนาญ',
    ctaLabel: 'คัดกรองแผนที่เหมาะกับคุณ',
    to: `${ROUTES.WEALTH}?tab=finder`,
    icon: ShieldCheck,
  },
  {
    id: 'connect',
    stepLabel: 'ขั้นที่ 3',
    title: 'พูดคุย 1-on-1 กับ ทีมงาน Living Wealth 365',
    subtitle: 'รับฟังเป้าหมายชีวิตจริง ไม่มีแรงกดดันในการตัดสินใจ',
    detail:
      'เลือกทักทาง LINE หรือฝากช่วงเวลาที่สะดวกให้ติดต่อกลับ เพื่อร่วมออกแบบแผนการเงิน สุขภาพ หรือเวิร์กชอปที่ลงตัวกับจังหวะชีวิต',
    ctaLabel: 'เลือกหัวข้อทักคุยสบายๆ',
    href: '#talk-form',
    icon: MessageCircle,
  },
];

/**
 * AdvisoryStepRows — Adapted from beautifului.dev's Interactive Task Execution / Status Rows
 * with Apple Liquid Glass surface + subtle desktop-only 3D light-catch tilt
 * (tilt automatically disabled on touch/mobile & prefers-reduced-motion).
 */
export default function AdvisoryStepRows() {
  const [activeId, setActiveId] = useState('explore');
  const cardRef = useRef(null);

  const handlePointerMove = useCallback((e) => {
    const el = cardRef.current;
    if (!el || e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = (nx * 5).toFixed(2);
    const rotateX = (-ny * 4).toFixed(2);
    const mx = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
    const my = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);

    el.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    el.style.setProperty('--mouse-x', `${mx}%`);
    el.style.setProperty('--mouse-y', `${my}%`);
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
  }, []);

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="zen-surface liquid-glass-interactive rounded-[2rem] p-5 sm:p-6 space-y-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      {/* Calm Header with Live Pulse Indicator (beautifului.dev inspired) */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-base-300/50">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-60" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success" />
          </span>
          <span className="text-sm font-bold text-primary leading-snug">
            <EditableText
              fieldKey="home.steps.heading"
              label="หัวข้อกล่อง 3 ขั้นตอน"
              fallback="เส้นทางวางแผนชีวิต 3 ขั้นตอน"
            />
          </span>
        </div>
      </div>

      {/* Expandable Interactive Step Rows */}
      <div className="space-y-2.5">
        {ADVISORY_STEPS.map((step) => {
          const Icon = step.icon;
          const isOpen = activeId === step.id;

          return (
            <div
              key={step.id}
              className={`rounded-2xl border transition-[background-color,border-color,box-shadow] duration-200 ${
                isOpen
                  ? 'bg-base-100/85 dark:bg-base-200/75 border-primary/30 shadow-xs'
                  : 'bg-base-100/45 dark:bg-base-200/35 border-white/60 dark:border-white/10 hover:bg-base-100/70'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveId(step.id)}
                aria-expanded={isOpen}
                className="w-full text-left p-3.5 sm:p-4 flex items-start gap-3 cursor-pointer min-h-[52px]"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isOpen
                      ? 'bg-primary text-primary-content'
                      : 'bg-primary/10 text-primary'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-secondary">
                      {step.stepLabel}
                    </span>
                  </div>
                  <div className="text-sm sm:text-base font-bold text-primary leading-snug">
                    <EditableText
                      fieldKey={`home.steps.${step.id}.title`}
                      label={`หัวข้อ ${step.stepLabel}`}
                      fallback={step.title}
                    />
                  </div>
                  <div className="text-xs sm:text-sm text-base-content/75 mt-0.5 leading-snug">
                    <EditableText
                      fieldKey={`home.steps.${step.id}.subtitle`}
                      label={`คำโปรย ${step.stepLabel}`}
                      fallback={step.subtitle}
                    />
                  </div>
                </div>

                <ChevronDown
                  className={`w-4 h-4 text-base-content/60 shrink-0 mt-1 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-primary' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-0 sm:pl-[68px] space-y-3 animate-fade-in">
                  <p className="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                    <EditableText
                      fieldKey={`home.steps.${step.id}.detail`}
                      label={`รายละเอียด ${step.stepLabel}`}
                      fallback={step.detail}
                      multiline
                    />
                  </p>
                  {step.to ? (
                    <Link
                      to={step.to}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-secondary transition-colors"
                    >
                      <span>{step.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </Link>
                  ) : (
                    <a
                      href={step.href}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-secondary transition-colors"
                    >
                      <span>{step.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
