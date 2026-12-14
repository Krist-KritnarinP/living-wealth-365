import {
  Eye,
  Users,
  UserPlus,
  Clock,
  ShieldCheck,
  Download,
  TrendingUp,
  Globe,
  Smartphone,
  Monitor,
  Tablet,
  Database,
  BarChart3,
  Brain,
} from 'lucide-react';
import { ARCHETYPES } from '../../../data/personalityAssessment';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const RANGE_OPTIONS = [
  { key: 'today', label: 'วันนี้' },
  { key: '7d', label: '7 วัน' },
  { key: '30d', label: '30 วัน' },
  { key: '90d', label: '90 วัน' },
];

const SOURCE_LABELS = {
  direct: 'เข้าเว็บโดยตรง (Direct)',
  google: 'Google Search',
  facebook: 'Facebook',
  line: 'LINE',
  instagram: 'Instagram',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  referral: 'เว็บไซต์อ้างอิงอื่น ๆ',
};

const DEVICE_META = {
  mobile: { label: 'มือถือ (Mobile)', icon: Smartphone },
  desktop: { label: 'คอมพิวเตอร์ (Desktop)', icon: Monitor },
  tablet: { label: 'แท็บเล็ต (Tablet)', icon: Tablet },
};

function formatDuration(seconds) {
  const s = Number(seconds) || 0;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins === 0) return `${rem} วิ.`;
  return `${mins} น. ${rem} วิ.`;
}

export default function BoardOverviewTab({
  overview,
  loading,
  range,
  onRangeChange,
  onExportCsv,
  exporting,
}) {
  const kpis = overview?.kpis || {};
  const dailySeries = overview?.dailySeries || [];
  const funnel = overview?.funnel || [];
  const topPages = overview?.topPages || [];
  const sources = overview?.sources || [];
  const devices = overview?.devices || [];
  const personalityInsights = overview?.personalityInsights || {};
  const storageHealth = overview?.storageHealth || {};

  const totalDeviceCount = devices.reduce((acc, d) => acc + d.count, 0) || 1;
  const totalSourceCount = sources.reduce((acc, s) => acc + s.count, 0) || 1;

  return (
    <div className="space-y-6">
      {/* Toolbar: Range Filter + Board-Safe Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-base-200/70 border border-base-300/60">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => onRangeChange(opt.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                range === opt.key
                  ? 'bg-primary text-primary-content shadow-xs'
                  : 'text-base-content/75 hover:text-primary'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          disabled={exporting || loading}
          className="btn btn-outline btn-sm rounded-xl font-bold gap-2"
        >
          <Download className="w-4 h-4" />
          <span>{exporting ? 'กำลังส่งออก...' : 'Export รายงานภาพรวม (ไร้ข้อมูลส่วนตัว)'}</span>
        </button>
      </div>

      {/* Anonymous Notice */}
      <div className="p-3.5 rounded-2xl bg-emerald-500/8 border border-emerald-500/25 flex items-center gap-2.5 text-xs text-emerald-900 [[data-theme=zen-dark]_&]:text-emerald-200">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>
          <strong>มุมมองภาพรวมปลอดภัย 100% (Anonymized):</strong> หน้านี้แสดงเฉพาะตัวเลขสถิติรวม ไม่มีชื่อ อีเมล หรือเบอร์โทรลูกค้า สามารถแคปหน้าจอหรือส่งออกเข้าประชุมได้ทันทีตามมาตรฐาน PDPA
        </span>
      </div>

      {/* 5 KPI Cards (NO Active Now per user instruction) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="zen-surface rounded-3xl p-5 space-y-2 border border-base-300/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-base-content/65">ยอดเข้าชมหน้าเว็บ</span>
            <Eye className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl font-black text-primary tabular-nums">
            {loading ? '—' : Number(kpis.totalPageViews || 0).toLocaleString('th-TH')}
          </div>
          <div className="text-[11px] text-base-content/65">
            {kpis.pageViewsGrowthPct !== null && kpis.pageViewsGrowthPct !== undefined
              ? `${kpis.pageViewsGrowthPct >= 0 ? '+' : ''}${kpis.pageViewsGrowthPct}% เทียบช่วงก่อน`
              : 'รวมยอดแบบ Cookieless'}
          </div>
        </div>

        <div className="zen-surface rounded-3xl p-5 space-y-2 border border-base-300/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-base-content/65">ผู้เยี่ยมชม (Non-User / สมาชิก)</span>
            <Users className="w-4 h-4 text-secondary" />
          </div>
          <div className="text-2xl font-black text-primary tabular-nums">
            {loading
              ? '—'
              : `${Number(kpis.guestVisits || 0).toLocaleString('th-TH')} / ${Number(kpis.memberVisits || 0).toLocaleString('th-TH')}`}
          </div>
          <div className="text-[11px] text-base-content/65">
            ผู้เข้าชมไม่ซ้ำ ~{Number(kpis.uniqueVisitors || 0).toLocaleString('th-TH')} คน
          </div>
        </div>

        <div className="zen-surface rounded-3xl p-5 space-y-2 border border-base-300/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-base-content/65">สมาชิกใหม่ / สะสม</span>
            <UserPlus className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-primary tabular-nums">
            {loading
              ? '—'
              : `+${Number(kpis.newMembersInRange || 0).toLocaleString('th-TH')} / ${Number(kpis.totalMembers || 0).toLocaleString('th-TH')}`}
          </div>
          <div className="text-[11px] text-base-content/65">
            Active ใน 7 วัน: {Number(kpis.activeMembers7d || 0)} คน
          </div>
        </div>

        <div className="zen-surface rounded-3xl p-5 space-y-2 border border-base-300/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-base-content/65">Conversion (สมัคร / Lead)</span>
            <TrendingUp className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-primary tabular-nums">
            {loading ? '—' : `${kpis.signupConversionRate || 0}% / ${kpis.leadConversionRate || 0}%`}
          </div>
          <div className="text-[11px] text-base-content/65">
            Lead {kpis.leadsInRange || 0} • แผนเกษียณ {kpis.retirementPlansInRange || 0} • จอง {kpis.ordersInRange || 0}
          </div>
        </div>

        <div className="zen-surface rounded-3xl p-5 space-y-2 border border-base-300/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-base-content/65">เวลาเฉลี่ย / ยินยอมคุกกี้</span>
            <Clock className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-black text-primary tabular-nums">
            {loading ? '—' : formatDuration(kpis.avgSessionDurationSeconds)}
          </div>
          <div className="text-[11px] text-base-content/65">
            PDPA Opt-in: {kpis.consentOptInRate || 0}%
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Traffic & Registrations Area Chart */}
        <div className="lg:col-span-2 zen-surface rounded-3xl p-6 border border-base-300/60 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-primary flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-secondary" />
                <span>แนวโน้มการเยี่ยมชม (Non-User vs สมาชิก) และยอดสมัครใหม่</span>
              </h3>
              <p className="text-xs text-base-content/65">
                อัปเดตรายวันแบบ Lean (1 แถว/วันในฐานข้อมูล)
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySeries} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradPageViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#1e3a8a" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradGuest" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d97706" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#d97706" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    fontSize: '12px',
                    border: '1px solid rgba(148,163,184,0.35)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="pageViews"
                  name="ยอดเปิดหน้า (Page Views)"
                  stroke="#1e3a8a"
                  strokeWidth={2}
                  fill="url(#gradPageViews)"
                />
                <Area
                  type="monotone"
                  dataKey="guestVisits"
                  name="รอบเข้าชม Non-User"
                  stroke="#d97706"
                  strokeWidth={2}
                  fill="url(#gradGuest)"
                />
                <Area
                  type="monotone"
                  dataKey="memberVisits"
                  name="รอบเข้าชมสมาชิก"
                  stroke="#059669"
                  strokeWidth={2}
                  fillOpacity={0.08}
                  fill="#059669"
                />
                <Area
                  type="monotone"
                  dataKey="newRegistrations"
                  name="สมัครสมาชิกใหม่"
                  stroke="#dc2626"
                  strokeWidth={2}
                  fillOpacity={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conversion Funnel */}
        <div className="zen-surface rounded-3xl p-6 border border-base-300/60 space-y-4">
          <div>
            <h3 className="text-base font-extrabold text-primary">Conversion Funnel</h3>
            <p className="text-xs text-base-content/65">
              เส้นทางตั้งแต่เข้าชมจนถึงการสมัครและติดต่อปรึกษา
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={funnel}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="step"
                  width={125}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" name="จำนวน" fill="#1e3a8a" radius={[0, 10, 10, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Breakdown Row: Top Pages, Sources & Devices, Storage Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Pages */}
        <div className="zen-surface rounded-3xl p-6 border border-base-300/60 space-y-4">
          <h3 className="text-base font-extrabold text-primary">10 หน้ายอดนิยม</h3>
          {topPages.length === 0 ? (
            <p className="text-xs text-base-content/60 py-6 text-center">
              ยังไม่มีข้อมูลการเข้าชมในช่วงเวลานี้
            </p>
          ) : (
            <div className="space-y-2.5">
              {topPages.map((p, idx) => (
                <div key={p.path} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-lg bg-primary/10 text-primary font-bold flex items-center justify-center text-[10px] shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-mono text-base-content/85 truncate">{p.path}</span>
                  </div>
                  <span className="font-extrabold text-primary tabular-nums shrink-0">
                    {p.views.toLocaleString('th-TH')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Traffic Sources & Devices */}
        <div className="zen-surface rounded-3xl p-6 border border-base-300/60 space-y-5">
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-primary flex items-center gap-2">
              <Globe className="w-4 h-4 text-secondary" />
              <span>ช่องทางเข้าเว็บไซต์</span>
            </h3>
            {sources.length === 0 ? (
              <p className="text-xs text-base-content/60">ยังไม่มีข้อมูลช่องทางเข้าชม</p>
            ) : (
              <div className="space-y-2">
                {sources.slice(0, 6).map((s) => {
                  const pct = Math.round((s.count / totalSourceCount) * 100);
                  return (
                    <div key={s.source} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-base-content/80">
                          {SOURCE_LABELS[s.source] || s.source}
                        </span>
                        <span className="font-bold text-primary tabular-nums">
                          {s.count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-base-200 overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-base-300/50">
            <h4 className="text-sm font-extrabold text-primary">สัดส่วนอุปกรณ์</h4>
            {devices.length === 0 ? (
              <p className="text-xs text-base-content/60">ยังไม่มีข้อมูลอุปกรณ์</p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {devices.map((d) => {
                  const meta = DEVICE_META[d.device] || { label: d.device, icon: Monitor };
                  const Icon = meta.icon;
                  const pct = Math.round((d.count / totalDeviceCount) * 100);
                  return (
                    <div
                      key={d.device}
                      className="p-3 rounded-2xl bg-base-200/50 border border-base-300/50 text-center space-y-1"
                    >
                      <Icon className="w-4 h-4 mx-auto text-primary" />
                      <div className="text-sm font-black text-primary tabular-nums">{pct}%</div>
                      <div className="text-[10px] text-base-content/65 truncate">{meta.label}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Lean Supabase Storage Health */}
        <div className="zen-surface rounded-3xl p-6 border border-base-300/60 space-y-4">
          <h3 className="text-base font-extrabold text-primary flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-600" />
            <span>สุขภาพฐานข้อมูล (Lean Supabase)</span>
          </h3>
          <p className="text-xs text-base-content/70 leading-relaxed">
            ระบบออกแบบให้ประหยัดพื้นที่ Supabase Free (500 MB) โดยสรุปยอดวันละ 1 แถว และลบ Log เก่าอัตโนมัติตามกำหนด PDPA และ พ.ร.บ. คอมพิวเตอร์ฯ
          </p>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-2xl bg-base-200/50 flex items-center justify-between">
              <span className="text-base-content/75">สรุปสถิติรายวัน (เก็บตลอดไป)</span>
              <span className="font-black text-primary tabular-nums">
                {storageHealth.dailySummariesCount ?? 0} วัน
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-base-200/50 flex items-center justify-between">
              <span className="text-base-content/75">
                รอบเข้าชมสมาชิก (ลบอัตโนมัติ {storageHealth.visitRetentionDays || 60} วัน)
              </span>
              <span className="font-black text-primary tabular-nums">
                {storageHealth.memberVisitLogsCount ?? 0} แถว
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-base-200/50 flex items-center justify-between">
              <span className="text-base-content/75">
                ประวัติ Auth ความปลอดภัย (ลบอัตโนมัติ {storageHealth.authRetentionDays || 90} วัน)
              </span>
              <span className="font-black text-primary tabular-nums">
                {storageHealth.authEventLogsCount ?? 0} แถว
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Personality Assessment Insights Card (Anonymous 100%) */}
      <div className="zen-surface rounded-3xl p-6 border border-base-300/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-primary flex items-center gap-2">
              <Brain className="w-4 h-4 text-secondary" />
              <span>ภาพรวมแบบประเมินบุคลิกภาพ (หน้า /wellbeing • Anonymous)</span>
            </h3>
            <p className="text-xs text-base-content/65">
              ใช้ดูแนวโน้มบุคลิกภาพของผู้เข้าชมเว็บเพื่อวางแผนหัวข้อบทความและเวิร์กชอปให้ตรงกลุ่มเป้าหมาย
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-bold">
              ทำทั้งหมด {personalityInsights.totalCompleted || 0} ครั้ง
            </span>
            <span className="px-3 py-1 rounded-full bg-base-200 text-base-content/80 font-semibold">
              Fast: {personalityInsights.fastCount || 0} • Deep: {personalityInsights.deepCount || 0}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 [[data-theme=zen-dark]_&]:text-emerald-300 font-bold">
              สมาชิกบันทึกผล: {personalityInsights.savedMemberCount || 0}
            </span>
          </div>
        </div>

        {(personalityInsights.topArchetypes || []).length === 0 ? (
          <p className="text-xs text-base-content/60 py-3">
            ยังไม่มีผู้ทำแบบประเมินบุคลิกภาพในช่วงเวลาที่เลือก
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {personalityInsights.topArchetypes.map((item) => {
              const arch = ARCHETYPES[item.archetypeKey];
              return (
                <div
                  key={item.archetypeKey}
                  className="p-3.5 rounded-2xl bg-base-200/50 border border-base-300/50 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-primary truncate">
                      {arch?.thaiTitle || item.archetypeKey}
                    </div>
                    <div className="text-[10px] text-base-content/60 truncate">
                      {arch?.enSubtitle || ''}
                    </div>
                  </div>
                  <span className="text-base font-black text-primary tabular-nums shrink-0">
                    {item.count}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
