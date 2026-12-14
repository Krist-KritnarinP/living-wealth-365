import { useState } from 'react';
import {
  Search,
  Eye,
  EyeOff,
  Activity,
  Lock,
  Unlock,
  ShieldAlert,
  UserCheck,
  X,
  KeyRound,
} from 'lucide-react';

const STATUS_BADGE = {
  ACTIVE: { label: 'Active (≤7 วัน)', cls: 'bg-emerald-500/15 text-emerald-700 [[data-theme=zen-dark]_&]:text-emerald-300' },
  WARM: { label: 'Warm (8–30 วัน)', cls: 'bg-amber-500/15 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300' },
  DORMANT: { label: 'ห่างหาย (>30 วัน)', cls: 'bg-base-300/70 text-base-content/70' },
};

function formatDateTime(val) {
  if (!val) return 'ยังไม่เคยเข้าสู่ระบบ';
  try {
    return new Date(val).toLocaleString('th-TH', {
      year: '2-digit',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function MemberDirectoryTab({
  membersData,
  loading,
  filters,
  onFilterChange,
  privacyMode,
  onSelectTimeline,
  onRevealPii,
  onToggleSuspend,
}) {
  const members = membersData?.members || [];
  const summary = membersData?.summary || {};
  const pagination = membersData?.pagination || { page: 1, totalPages: 1, total: 0 };

  // เก็บข้อมูล PII ที่เพิ่งปลดล็อกใน session ปัจจุบัน (หายทันทีเมื่อปิดหน้าหรือเปิด Privacy Mode)
  const [revealedMap, setRevealedMap] = useState({});
  const [revealTarget, setRevealTarget] = useState(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [revealReason, setRevealReason] = useState('ติดต่อดูแลและให้คำปรึกษาลูกค้า');
  const [revealing, setRevealing] = useState(false);
  const [revealError, setRevealError] = useState('');

  const handleOpenReveal = (member) => {
    setRevealTarget(member);
    setAdminPassword('');
    setRevealError('');
  };

  const handleConfirmReveal = async (e) => {
    e.preventDefault();
    if (!revealTarget || !adminPassword) return;
    setRevealing(true);
    setRevealError('');
    try {
      const data = await onRevealPii(revealTarget.id, adminPassword, revealReason);
      setRevealedMap((prev) => ({ ...prev, [revealTarget.id]: data }));
      setRevealTarget(null);
      setAdminPassword('');
    } catch (err) {
      setRevealError(err.response?.data?.error || 'รหัสผ่านยืนยันไม่ถูกต้อง');
    } finally {
      setRevealing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Quick Summary Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="zen-surface rounded-2xl p-3.5 border border-base-300/60">
          <div className="text-[11px] font-bold text-base-content/60">สมาชิกทั้งหมด</div>
          <div className="text-xl font-black text-primary tabular-nums">{summary.totalCustomers ?? 0}</div>
        </div>
        <div className="zen-surface rounded-2xl p-3.5 border border-base-300/60">
          <div className="text-[11px] font-bold text-emerald-700 [[data-theme=zen-dark]_&]:text-emerald-300">Active (≤7 วัน)</div>
          <div className="text-xl font-black text-emerald-600 tabular-nums">{summary.activeCount ?? 0}</div>
        </div>
        <div className="zen-surface rounded-2xl p-3.5 border border-base-300/60">
          <div className="text-[11px] font-bold text-amber-700 [[data-theme=zen-dark]_&]:text-amber-300">Warm (8–30 วัน)</div>
          <div className="text-xl font-black text-amber-600 tabular-nums">{summary.warmCount ?? 0}</div>
        </div>
        <div className="zen-surface rounded-2xl p-3.5 border border-base-300/60">
          <div className="text-[11px] font-bold text-base-content/60">ห่างหาย (&gt;30 วัน)</div>
          <div className="text-xl font-black text-base-content/75 tabular-nums">{summary.dormantCount ?? 0}</div>
        </div>
        <div className="zen-surface rounded-2xl p-3.5 border border-base-300/60">
          <div className="text-[11px] font-bold text-base-content/60">ยินยอม Analytics</div>
          <div className="text-xl font-black text-primary tabular-nums">{summary.consentCount ?? 0}</div>
        </div>
        <div className="zen-surface rounded-2xl p-3.5 border border-base-300/60">
          <div className="text-[11px] font-bold text-secondary">ยังไม่เคยส่ง Lead</div>
          <div className="text-xl font-black text-secondary tabular-nums">{summary.noLeadCount ?? 0}</div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="zen-surface rounded-3xl p-4 border border-base-300/60 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-base-content/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.q}
            onChange={(e) => onFilterChange({ ...filters, q: e.target.value, page: 1 })}
            placeholder="ค้นหาชื่อ, ชื่อผู้ใช้, อีเมล หรือเบอร์โทร..."
            className="input input-bordered input-sm w-full pl-10 rounded-xl bg-base-100"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value, page: 1 })}
          className="select select-bordered select-sm rounded-xl bg-base-100 text-xs font-semibold"
          aria-label="กรองตามความเคลื่อนไหว"
        >
          <option value="ALL">สถานะทั้งหมด</option>
          <option value="ACTIVE">Active (เข้าใน 7 วัน)</option>
          <option value="WARM">Warm (8–30 วัน)</option>
          <option value="DORMANT">ห่างหาย (&gt;30 วัน)</option>
        </select>

        <select
          value={filters.hasLead}
          onChange={(e) => onFilterChange({ ...filters, hasLead: e.target.value, page: 1 })}
          className="select select-bordered select-sm rounded-xl bg-base-100 text-xs font-semibold"
          aria-label="กรองตามการส่ง Lead"
        >
          <option value="ALL">Lead ทั้งหมด</option>
          <option value="WITH_LEAD">เคยส่ง Lead แล้ว</option>
          <option value="NO_LEAD">ยังไม่เคยส่ง Lead (โอกาสติดตาม)</option>
        </select>
      </div>

      {/* Members Table */}
      <div className="zen-surface rounded-3xl border border-base-300/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table table-sm sm:table-md w-full">
            <thead>
              <tr className="bg-base-200/60 text-xs text-base-content/75">
                <th>สมาชิก</th>
                <th>ติดต่อ (Server-Masked)</th>
                <th>ความเคลื่อนไหว &amp; Login</th>
                <th>กิจกรรมในระบบ</th>
                <th className="text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-sm text-base-content/60">
                    กำลังโหลดรายชื่อสมาชิก...
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-sm text-base-content/60">
                    ไม่พบรายชื่อสมาชิกตามเงื่อนไขที่ค้นหา
                  </td>
                </tr>
              ) : (
                members.map((m) => {
                  const statusMeta = STATUS_BADGE[m.activityStatus] || STATUS_BADGE.DORMANT;
                  const revealed = !privacyMode ? revealedMap[m.id] : null;
                  const displayName = privacyMode ? `สมาชิก #${m.id.slice(0, 6)}` : m.name;

                  return (
                    <tr key={m.id} className="hover:bg-base-200/30 transition-colors">
                      <td>
                        <div className="space-y-0.5">
                          <div className="font-bold text-primary flex items-center gap-1.5">
                            <span>{displayName}</span>
                            {m.isSuspended && (
                              <span className="badge badge-xs badge-error text-white font-bold">ระงับ</span>
                            )}
                            {m.isLocked && (
                              <span className="badge badge-xs badge-warning font-bold">ถูกล็อก</span>
                            )}
                          </div>
                          <div className="text-[11px] text-base-content/60">
                            {privacyMode ? '@hidden' : `@${m.username}`} • สมัคร {formatDateTime(m.createdAt)}
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="space-y-0.5 text-xs">
                          <div className="font-mono text-base-content/85">
                            {revealed ? revealed.email : m.maskedEmail}
                          </div>
                          <div className="font-mono text-base-content/70">
                            {revealed ? revealed.phone : m.maskedPhone}
                          </div>
                          {revealed && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-amber-700 font-bold">
                              <ShieldAlert className="w-3 h-3" />
                              บันทึกการเข้าถึงแล้ว
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <div className="space-y-1">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${statusMeta.cls}`}>
                            {statusMeta.label}
                          </span>
                          <div className="text-[11px] text-base-content/65">
                            ล่าสุด: {formatDateTime(m.lastLoginAt)}
                          </div>
                          <div className="text-[11px] text-base-content/60">
                            ล็อกอิน {m.loginCount} ครั้ง
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="flex flex-wrap gap-1 text-[10px]">
                          {m.analyticsConsent && (
                            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-bold">
                              ยินยอม PDPA
                            </span>
                          )}
                          {m.counts?.leads > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-secondary/15 text-secondary font-bold">
                              Lead {m.counts.leads}
                            </span>
                          )}
                          {m.counts?.retirementPlans > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 [[data-theme=zen-dark]_&]:text-sky-300 font-bold">
                              แผนเกษียณ {m.counts.retirementPlans}
                            </span>
                          )}
                          {m.counts?.orders > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 [[data-theme=zen-dark]_&]:text-emerald-300 font-bold">
                              จอง {m.counts.orders}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectTimeline(m)}
                            className="btn btn-xs btn-primary rounded-lg font-bold gap-1 text-primary-content"
                            title="วิเคราะห์ Log รายบุคคล"
                          >
                            <Activity className="w-3.5 h-3.5" />
                            <span>วิเคราะห์ Log</span>
                          </button>

                          {!privacyMode && (
                            revealed ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedMap((prev) => {
                                    const copy = { ...prev };
                                    delete copy[m.id];
                                    return copy;
                                  })
                                }
                                className="btn btn-xs btn-ghost rounded-lg"
                                title="ซ่อนข้อมูลส่วนตัว"
                              >
                                <EyeOff className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleOpenReveal(m)}
                                className="btn btn-xs btn-outline rounded-lg gap-1"
                                title="เปิดดูข้อมูลเต็ม (Step-Up Auth + Audit Log)"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span className="hidden xl:inline">เปิดดู</span>
                              </button>
                            )
                          )}

                          <button
                            type="button"
                            onClick={() => onToggleSuspend(m)}
                            className={`btn btn-xs btn-ghost rounded-lg ${
                              m.isSuspended ? 'text-emerald-600' : 'text-error'
                            }`}
                            title={m.isSuspended ? 'ปลดล็อกบัญชี' : 'ระงับบัญชีชั่วคราว'}
                          >
                            {m.isSuspended ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-base-300/50 flex items-center justify-between text-xs">
            <span className="text-base-content/65">
              ทั้งหมด {pagination.total} รายการ (หน้า {pagination.page} / {pagination.totalPages})
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => onFilterChange({ ...filters, page: pagination.page - 1 })}
                className="btn btn-xs btn-outline rounded-lg"
              >
                ก่อนหน้า
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => onFilterChange({ ...filters, page: pagination.page + 1 })}
                className="btn btn-xs btn-outline rounded-lg"
              >
                ถัดไป
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Step-Up Password Modal for Reveal PII */}
      {revealTarget && (
        <div role="dialog" aria-modal="true" className="modal modal-open z-60 backdrop-blur-sm">
          <div className="modal-box rounded-3xl liquid-glass-solid border border-base-300 shadow-2xl max-w-md p-6 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-base-300/60 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-primary">ยืนยันตัวตนเพื่อเปิดดูข้อมูลส่วนตัว</h3>
                  <p className="text-[11px] text-base-content/65">
                    Step-Up Auth • ระบบจะบันทึกประวัติการเข้าถึงลง Audit Log ทันที
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRevealTarget(null)}
                className="btn btn-ghost btn-circle btn-xs"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReveal} className="space-y-3.5">
              <div className="p-3 rounded-xl bg-base-200/60 text-xs flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-primary shrink-0" />
                <span>
                  กำลังเปิดดูข้อมูลของ: <strong className="text-primary">{revealTarget.name}</strong>
                </span>
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">เหตุผลในการเปิดดู (สำหรับ PDPA Audit)</span>
                </label>
                <input
                  type="text"
                  value={revealReason}
                  onChange={(e) => setRevealReason(e.target.value)}
                  className="input input-bordered input-sm rounded-xl bg-base-100"
                  required
                />
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text text-xs font-bold">รหัสผ่านผู้ดูแลระบบปัจจุบัน</span>
                </label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านบัญชี Admin..."
                  className="input input-bordered input-sm rounded-xl bg-base-100"
                  required
                  autoFocus
                />
              </div>

              {revealError && (
                <div className="p-2.5 rounded-xl bg-error/10 border border-error/30 text-xs text-error font-semibold">
                  {revealError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRevealTarget(null)}
                  className="btn btn-ghost btn-sm rounded-xl font-bold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={revealing || !adminPassword}
                  className="btn btn-primary btn-sm rounded-xl font-bold text-primary-content px-5"
                >
                  {revealing ? 'กำลังตรวจสอบ...' : 'ยืนยันเปิดดูข้อมูล'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
