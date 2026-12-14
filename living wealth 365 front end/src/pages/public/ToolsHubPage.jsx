import { Link } from 'react-router-dom';
import {
  Wallet,
  Calculator,
  ShieldCheck,
  Compass,
  TrendingUp,
  Percent,
  HeartPulse,
  CalendarDays,
  PieChart,
  FileText,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { FINANCIAL_TOOLS } from '../../constants/financialTools';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../context/AuthContext';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import EditableText from '../../components/common/EditableText';
import PageHeroSection from '../../components/common/PageHeroSection';

const ICON_MAP = {
  Wallet,
  Calculator,
  ShieldCheck,
  Compass,
  TrendingUp,
  Percent,
  HeartPulse,
  CalendarDays,
  PieChart,
  FileText,
};

export default function ToolsHubPage() {
  const { currentUser } = useAuth();
  const { content } = useSiteCustomizer();
  const isAdmin = currentUser?.role === 'ADMIN';
  const lifeMapEnabled = Boolean(content?.features?.lifeMapEnabled);
  const retirementToolEnabled = content?.features?.retirementToolEnabled !== false;
  const taxToolEnabled = content?.features?.taxToolEnabled !== false;
  const wealthEnabled = content?.features?.wealthEnabled !== false;

  const isToolHiddenByFlag = (tool) => {
    if (tool.path === ROUTES.TOOL_RETIREMENT_BUDGET) return !retirementToolEnabled;
    if (tool.path === ROUTES.TAX) return !taxToolEnabled;
    if (tool.path.startsWith(ROUTES.WEALTH)) return !wealthEnabled;
    return false;
  };

  const liveTools = FINANCIAL_TOOLS.filter(
    (t) => t.status === 'LIVE' && (isAdmin || !isToolHiddenByFlag(t))
  );
  const roadmapTools = FINANCIAL_TOOLS.filter((t) => t.status === 'COMING_SOON');

  return (
    <div className="w-full space-y-12 lg:space-y-16 py-8">
      {/* Header Banner */}
      <PageHeroSection pageKey="tools" alt="LW365 Financial Planning Tools" paddingClass="p-6 sm:p-10 lg:p-14" leftClassName="space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold tracking-wide">
            <Wallet className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
            <EditableText
              fieldKey="pages.tools.badge"
              label="ป้ายหัวข้อหน้าศูนย์รวมเครื่องมือ"
              fallback="ศูนย์รวมเครื่องมือวางแผนชีวิตและการเงิน"
            />
          </div>

          <h1 className="editorial-display text-3xl sm:text-4xl lg:text-5xl font-black text-primary leading-[1.15] max-w-4xl">
            <EditableText
              fieldKey="pages.tools.titleLine1"
              label="หัวข้อหน้าศูนย์รวมเครื่องมือ บรรทัด 1"
              fallback="ชุดเครื่องมือวางแผนชีวิตและการเงิน"
            />{' '}
            <EditableText
              fieldKey="pages.tools.titleLine2"
              label="หัวข้อหน้าศูนย์รวมเครื่องมือ บรรทัด 2"
              fallback="Living Wealth 365"
              className="text-secondary"
            />
          </h1>

          <p className="text-base sm:text-lg text-base-content/80 max-w-3xl leading-relaxed">
            <EditableText
              fieldKey="pages.tools.desc"
              label="คำอธิบายหน้าศูนย์รวมเครื่องมือ"
              multiline
              fallback="ต่อยอดจากการอ่านบทความสู่การลงมือวางแผนด้วยตัวเลขของคุณเอง ใช้งานได้ทันทีบนทุกอุปกรณ์ พร้อมตัวเลือกความเป็นส่วนตัวตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)"
            />
          </p>

          {/* Flow Strip */}
          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs sm:text-sm font-bold text-primary">
            {['อ่านบทความ', 'เข้าใจหลักการ', 'คำนวณตัวเลขจริง', 'วางแผนชีวิต', 'ลงมือทำอย่างมั่นใจ'].map(
              (step, idx, arr) => (
                <span key={step} className="inline-flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-base-200/80 border border-base-300/70">
                    {step}
                  </span>
                  {idx < arr.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-secondary shrink-0" aria-hidden="true" />
                  )}
                </span>
              )
            )}
          </div>
      </PageHeroSection>

      {/* Active / Live Tools */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary block">
            พร้อมใช้งานแล้ววันนี้
          </span>
          <h2 className="editorial-display text-2xl sm:text-3xl font-black text-primary">
            เครื่องมือวางแผนที่เปิดให้บริการ
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {liveTools.map((tool) => {
            const Icon = ICON_MAP[tool.iconName] || Calculator;
            const isFeatured = tool.slug === 'retirement-budget';
            const isLifeMap = tool.path === ROUTES.LIFE;
            const isLockedForUser = isLifeMap && !lifeMapEnabled && !isAdmin;
            const isAdminSoon = isLifeMap && !lifeMapEnabled && isAdmin;
            const isAdminHidden = isAdmin && isToolHiddenByFlag(tool);
            const CardTag = isLockedForUser ? 'div' : Link;
            const cardProps = isLockedForUser
              ? { 'aria-disabled': 'true' }
              : { to: tool.path };
            return (
              <CardTag
                key={tool.id}
                {...cardProps}
                className={`group rounded-3xl p-6 sm:p-7 border transition-all flex flex-col justify-between gap-5 ${
                  isLockedForUser
                    ? 'zen-surface border-base-300/60 opacity-60 grayscale cursor-not-allowed select-none'
                    : isFeatured
                      ? 'bg-[#023E8D] dark:bg-[#0D2444] text-white border-[#023E8D] dark:border-primary/35 shadow-lg hover-card-elevate'
                      : 'zen-surface border-base-300/70 hover:border-primary/40 hover-card-elevate'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        isLockedForUser
                          ? 'bg-base-300/70 text-base-content/55'
                          : isFeatured
                            ? 'bg-secondary/20 text-secondary border border-secondary/35'
                            : 'bg-primary/10 text-primary'
                      }`}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        isLockedForUser
                          ? 'bg-base-300 text-base-content/75 font-black tracking-wider'
                          : isAdminSoon || isAdminHidden
                            ? 'bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 border border-amber-500/35 font-black'
                            : isFeatured
                              ? 'bg-secondary text-secondary-content'
                              : 'bg-success/15 text-success border border-success/30'
                      }`}
                    >
                      {!isLockedForUser && !isAdminSoon && !isAdminHidden && (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {isLockedForUser
                          ? 'SOON'
                          : isAdminSoon
                            ? 'SOON • Admin เท่านั้น'
                            : isAdminHidden
                              ? 'ซ่อนจาก User • Admin'
                              : isFeatured
                                ? 'ใหม่ • พร้อมใช้งาน'
                                : 'พร้อมใช้งาน'}
                      </span>
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3
                      className={`text-xl font-black leading-snug ${
                        isFeatured ? 'text-white' : 'text-primary group-hover:text-secondary transition-colors'
                      }`}
                    >
                      {tool.title}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed ${
                        isFeatured ? 'text-white/80' : 'text-base-content/75'
                      }`}
                    >
                      {tool.description}
                    </p>
                  </div>

                  <ul className="space-y-1.5 text-xs sm:text-sm">
                    {tool.highlights.map((h) => (
                      <li
                        key={h}
                        className={`flex items-center gap-2 ${
                          isFeatured ? 'text-white/90' : 'text-base-content/80'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isFeatured ? 'bg-secondary' : 'bg-primary'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`inline-flex items-center gap-2 font-bold text-sm pt-2 ${
                    isLockedForUser
                      ? 'text-base-content/50'
                      : isFeatured
                        ? 'text-secondary'
                        : 'text-primary'
                  }`}
                >
                  <span>{isLockedForUser ? 'กำลังพัฒนา (SOON)' : 'เปิดใช้งานเครื่องมือ'}</span>
                  {!isLockedForUser && (
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  )}
                </div>
              </CardTag>
            );
          })}
        </div>
      </section>

      {/* Retirement Planning Series Roadmap (EP6 - EP36) */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-6">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary block">
            Retirement Planning Series (36 ตอน)
          </span>
          <h2 className="editorial-display text-2xl sm:text-3xl font-black text-primary">
            แผนการพัฒนาชุดเครื่องมือวางแผนเกษียณ
          </h2>
          <p className="text-sm sm:text-base text-base-content/75 max-w-2xl">
            ชุดเครื่องมือที่จะทยอยเปิดใช้งานควบคู่กับบทความแต่ละตอน โดยหลายส่วนสามารถเริ่มจำลองได้แล้วในเครื่องคำนวณงบหลังเกษียณโหมดเชิงลึก
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {roadmapTools.map((tool) => {
            const Icon = ICON_MAP[tool.iconName] || Clock;
            const canTryNow = tool.path.includes('retirement-budget');
            return (
              <div
                key={tool.id}
                className="zen-surface rounded-3xl border border-base-300/70 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-base-200/80 text-primary flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="badge badge-outline border-primary/30 text-primary font-bold text-xs px-2.5">
                      เชื่อมโยง {tool.episode}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-primary leading-snug">
                      {tool.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>

                {canTryNow ? (
                  <Link
                    to={tool.path}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:text-secondary transition-colors"
                  >
                    <span>ทดลองจำลองผ่านเครื่องคำนวณงบเกษียณ</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-base-content/60">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>เตรียมเปิดให้บริการพร้อมบทความ {tool.episode}</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
