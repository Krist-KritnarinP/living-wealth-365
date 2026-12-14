import { useEffect } from 'react';
import {
  X,
  Activity,
  Flame,
  Clock,
  ShieldAlert,
  KeyRound,
  Eye,
  PhoneCall,
  ShoppingBag,
  Calculator,
  Sparkles,
} from 'lucide-react';

const TIER_STYLE = {
  HOT: { label: 'สนใจสูง (Hot)', cls: 'bg-error/15 text-error border-error/30' },
  WARM: { label: 'กำลังสนใจ (Warm)', cls: 'bg-amber-500/15 text-amber-800 border-amber-500/30 [[data-theme=zen-dark]_&]:text-amber-300' },
  COLD: { label: 'เริ่มต้น (Cold)', cls: 'bg-base-200 text-base-content/70 border-base-300' },
};

const CAT_ICON = {
  AUTH: { icon: KeyRound, color: 'text-sky-600 bg-sky-500/10' },
  VISIT: { icon: Eye, color: 'text-primary bg-primary/10' },
  CRM: { icon: PhoneCall, color: 'text-secondary bg-secondary/15' },
  TOOL: { icon: Calculator, color: 'text-emerald-600 bg-emerald-500/10' },
  SHOP: { icon: ShoppingBag, color: 'text-amber-600 bg-amber-500/15' },
};

function formatDuration(sec) {
  const s = Number(sec) || 0;
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (hrs > 0) return `${hrs} ชม. ${mins} น.`;
  return `${mins} น. ${s % 60} วิ.`;
}

export default function UserTimelineDrawer({ open, loading, data, privacyMode, onClose }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const member = data?.member;
  const insights = data?.insights;
  const timeline = data?.timeline || [];
  const tierMeta = TIER_STYLE[insights?.engagementTier] || TIER_STYLE.COLD;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="วิเคราะห์พฤติกรรมสมาชิกรายบุคคล"
      className="fixed inset-0 z-60 flex justify-end"
    >
      <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={onClose} />

      <aside className="relative w-full max-w-xl h-full liquid-glass-solid border-l border-base-300/70 shadow-2xl z-10 flex flex-col overflow-hidden animate-fade-in">
        {/* Drawer Header */}
        <div className="p-5 border-b border-base-300/60 flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary shrink-0" />
              <span className="text-xs font-bold text-primary">วิเคราะห์ Log รายบุคคล</span>
            </div>
            <h3 className="text-lg font-extrabold text-primary truncate">
              {loading
                ? 'กำลังโหลดข้อมูล...'
                : privacyMode
                ? `สมาชิก #${member?.id?.slice(0, 6) || '—'}`
                : member?.name || '—'}
            </h3>
            {member && (
              <p className="text-xs text-base-content/65 font-mono">
                {member.maskedEmail} • {member.maskedPhone}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-circle btn-sm"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {loading ? (
            <div className="py-12 text-center text-sm text-base-content/60">
              กำลังวิเคราะห์ข้อมูลสมาชิก...
            </div>
          ) : !data ? (
            <div className="py-12 text-center text-sm text-base-content/60">
              ไม่พบข้อมูลวิเคราะห์
            </div>
          ) : (
            <>
              {/* Engagement Score + Quick Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-2xl bg-base-200/60 border border-base-300/50 space-y-1">
                  <div className="text-[10px] font-bold text-base-content/60 flex items-center gap-1">
                    <Flame className="w-3 h-3 text-secondary" />
                    <span>Engagement</span>
                  </div>
                  <div className="text-xl font-black text-primary tabular-nums">
                    {insights.engagementScore}/100
                  </div>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${tierMeta.cls}`}>
                    {tierMeta.label}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-base-200/60 border border-base-300/50 space-y-1">
                  <div className="text-[10px] font-bold text-base-content/60">ล็อกอิน</div>
                  <div className="text-xl font-black text-primary tabular-nums">
                    {member.loginCount || 0} ครั้ง
                  </div>
                  <div className="text-[10px] text-base-content/60">รอบชม {insights.visitCount} ครั้ง</div>
                </div>

                <div className="p-3 rounded-2xl bg-base-200/60 border border-base-300/50 space-y-1">
                  <div className="text-[10px] font-bold text-base-content/60 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-primary" />
                    <span>เวลาใช้งานรวม</span>
                  </div>
                  <div className="text-base font-black text-primary tabular-nums">
                    {formatDuration(insights.totalDurationSeconds)}
                  </div>
                  <div className="text-[10px] text-base-content/60">ย้อนหลัง 60 วัน</div>
                </div>

                <div className="p-3 rounded-2xl bg-base-200/60 border border-base-300/50 space-y-1">
                  <div className="text-[10px] font-bold text-base-content/60">CRM &amp; ร้านค้า</div>
                  <div className="text-base font-black text-primary tabular-nums">
                    {insights.leadsCount} Lead / {insights.ordersCount} จอง
                  </div>
                  <div className="text-[10px] text-base-content/60">
                    แผนเกษียณ {insights.retirementPlansCount} • ถูกใจ {insights.wishlistCount}
                  </div>
                </div>
              </div>

              {/* PDPA Opt-Out Notice */}
              {insights.consentNotice && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-900 [[data-theme=zen-dark]_&]:text-amber-200">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{insights.consentNotice}</p>
                </div>
              )}

              {/* Interest Signals */}
              {(insights.topInterests?.length > 0 || insights.toolsUsed?.length > 0) && (
                <div className="p-4 rounded-2xl bg-base-100 border border-base-300/60 space-y-3">
                  <h4 className="text-xs font-extrabold text-primary flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-secondary" />
                    <span>สัญญาณความสนใจ (Interest Signals)</span>
                  </h4>
                  {insights.topInterests?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {insights.topInterests.map((item) => (
                        <span
                          key={item.path}
                          className="px-2.5 py-1 rounded-xl bg-primary/8 text-primary text-[11px] font-mono font-bold"
                        >
                          {item.path} ({item.count})
                        </span>
                      ))}
                    </div>
                  )}
                  {insights.toolsUsed?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {insights.toolsUsed.map((t) => (
                        <span
                          key={t.tool}
                          className="px-2.5 py-1 rounded-xl bg-secondary/15 text-secondary text-[11px] font-bold"
                        >
                          เครื่องมือ: {t.tool} ({t.count})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Unified Activity Timeline */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold text-primary uppercase tracking-wide">
                  ประวัติกิจกรรมล่าสุด ({timeline.length} รายการ)
                </h4>

                {timeline.length === 0 ? (
                  <p className="text-xs text-base-content/60 py-6 text-center">
                    ยังไม่มีบันทึกกิจกรรมสำหรับสมาชิกท่านนี้
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {timeline.map((item) => {
                      const meta = CAT_ICON[item.category] || CAT_ICON.VISIT;
                      const Icon = meta.icon;
                      return (
                        <div
                          key={item.id}
                          className="p-3 rounded-2xl bg-base-100 border border-base-300/60 flex items-start gap-3"
                        >
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${meta.color}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <div className="text-xs font-bold text-primary">{item.title}</div>
                            {item.detail && (
                              <div className="text-[11px] text-base-content/70 break-words">
                                {item.detail}
                              </div>
                            )}
                            <div className="text-[10px] text-base-content/50">
                              {new Date(item.timestamp).toLocaleString('th-TH', {
                                year: '2-digit',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
