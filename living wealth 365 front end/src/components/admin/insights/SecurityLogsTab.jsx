import { ShieldAlert, ShieldCheck, Lock, UserX, KeyRound, Eye, Info } from 'lucide-react';

const EVENT_BADGE = {
  REGISTER: { label: 'สมัครสมาชิก', cls: 'bg-emerald-500/15 text-emerald-700 [[data-theme=zen-dark]_&]:text-emerald-300' },
  LOGIN_SUCCESS: { label: 'เข้าสู่ระบบสำเร็จ', cls: 'bg-primary/10 text-primary' },
  LOGIN_FAILED: { label: 'รหัสผ่านผิด', cls: 'bg-amber-500/15 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300' },
  LOCKOUT: { label: 'ล็อก Brute-Force', cls: 'bg-error/15 text-error font-black' },
  SUSPENDED_ATTEMPT: { label: 'บัญชีถูกระงับ', cls: 'bg-error/15 text-error' },
  LOGOUT: { label: 'ออกจากระบบ', cls: 'bg-base-300/70 text-base-content/70' },
  ACCOUNT_DELETED: { label: 'ขอลบบัญชี (PDPA)', cls: 'bg-base-300/70 text-base-content/75' },
};

function formatTime(val) {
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

export default function SecurityLogsTab({ securityData, loading }) {
  const summary = securityData?.summary || {};
  const authLogs = securityData?.authLogs || [];
  const piiAccessLogs = securityData?.piiAccessLogs || [];

  return (
    <div className="space-y-6">
      {/* 4 Security KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="zen-surface rounded-3xl p-5 border border-base-300/60 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-base-content/65">ล็อกอินผิดพลาด (24 ชม.)</div>
            <div className="text-2xl font-black text-amber-600 tabular-nums mt-1">
              {loading ? '—' : summary.failedLogins24h ?? 0}
            </div>
          </div>
          <ShieldAlert className="w-7 h-7 text-amber-500/80" />
        </div>

        <div className="zen-surface rounded-3xl p-5 border border-base-300/60 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-base-content/65">ล็อก Brute-Force (24 ชม.)</div>
            <div className="text-2xl font-black text-error tabular-nums mt-1">
              {loading ? '—' : summary.lockouts24h ?? 0}
            </div>
          </div>
          <Lock className="w-7 h-7 text-error/80" />
        </div>

        <div className="zen-surface rounded-3xl p-5 border border-base-300/60 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-base-content/65">บัญชีที่ติดล็อกตอนนี้</div>
            <div className="text-2xl font-black text-primary tabular-nums mt-1">
              {loading ? '—' : summary.currentlyLockedUsers ?? 0}
            </div>
          </div>
          <KeyRound className="w-7 h-7 text-primary/75" />
        </div>

        <div className="zen-surface rounded-3xl p-5 border border-base-300/60 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-base-content/65">บัญชีที่ถูกระงับ</div>
            <div className="text-2xl font-black text-base-content/80 tabular-nums mt-1">
              {loading ? '—' : summary.suspendedUsers ?? 0}
            </div>
          </div>
          <UserX className="w-7 h-7 text-base-content/50" />
        </div>
      </div>

      {/* Security Safeguards Pill with Hover/Focus Tooltip */}
      <div className="relative group inline-flex items-center">
        <button
          type="button"
          className="px-4 py-2.5 rounded-2xl bg-primary/5 border border-primary/20 text-xs text-primary font-bold flex items-center gap-2 hover:bg-primary/10 transition-colors cursor-help"
          aria-describedby="security-safeguards-tooltip"
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>มาตรฐานการปกป้องข้อมูลลูกค้าทำงานอยู่ (PDPA &amp; ความปลอดภัยสูงสุด)</span>
          <Info className="w-3.5 h-3.5 opacity-70 shrink-0" />
        </button>

        <div
          id="security-safeguards-tooltip"
          role="tooltip"
          className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-0 top-full mt-2 z-30 w-80 sm:w-[440px] max-w-[90vw] p-3.5 rounded-2xl liquid-glass-solid border border-base-300 shadow-xl text-[11px] text-base-content/85 leading-relaxed"
        >
          <div className="font-bold text-primary mb-1">รายละเอียดมาตรการความปลอดภัยเบื้องหลัง:</div>
          <ul className="space-y-1 list-disc list-inside">
            <li>เข้ารหัสรหัสผ่านด้วย bcrypt (ไม่เก็บรหัสผ่านจริง)</li>
            <li>เข้ารหัสเบอร์โทรและบันทึกส่วนตัวด้วย AES-256-GCM</li>
            <li>ยืนยันตัวตนด้วย HttpOnly Secure Cookie + Rotating Refresh Token</li>
            <li>เก็บ IP แบบ Daily Salted Hash (ไม่เก็บ IP จริง)</li>
            <li>เปิด Row-Level Security (RLS) ครบทุกตารางฐานข้อมูล</li>
            <li>ลบประวัติ Log อัตโนมัติเมื่อครบ 90 วันตาม พ.ร.บ. คอมพิวเตอร์ฯ</li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Auth Event Log Table */}
        <div className="zen-surface rounded-3xl border border-base-300/60 overflow-hidden">
          <div className="p-5 border-b border-base-300/50">
            <h3 className="text-base font-extrabold text-primary">
              ประวัติการเข้าสู่ระบบและความปลอดภัย (Auth Logs)
            </h3>
            <p className="text-xs text-base-content/60">
              แสดง 100 รายการล่าสุด (เก็บ IP แบบ Salted Hash เท่านั้น)
            </p>
          </div>
          <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
            <table className="table table-xs sm:table-sm w-full">
              <thead>
                <tr className="bg-base-200/60 text-xs">
                  <th>เหตุการณ์</th>
                  <th>บัญชี (Masked)</th>
                  <th>อุปกรณ์ / IP Hash</th>
                  <th>เวลา</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-xs text-base-content/60">
                      กำลังโหลด...
                    </td>
                  </tr>
                ) : authLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-xs text-base-content/60">
                      ยังไม่มีบันทึกเหตุการณ์การเข้าสู่ระบบ
                    </td>
                  </tr>
                ) : (
                  authLogs.map((log) => {
                    const badge = EVENT_BADGE[log.eventType] || {
                      label: log.eventType,
                      cls: 'bg-base-200 text-base-content/75',
                    };
                    return (
                      <tr key={log.id}>
                        <td>
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="font-mono text-[11px]">{log.identifier}</td>
                        <td className="text-[11px] text-base-content/70">
                          <div>{log.deviceType} • {log.browser}</div>
                          <div className="font-mono text-[10px] text-base-content/50">
                            #{log.ipHash.slice(0, 10)}
                          </div>
                        </td>
                        <td className="text-[11px] text-base-content/65 whitespace-nowrap">
                          {formatTime(log.createdAt)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Admin PII Access Audit Log */}
        <div className="zen-surface rounded-3xl border border-base-300/60 overflow-hidden">
          <div className="p-5 border-b border-base-300/50">
            <h3 className="text-base font-extrabold text-primary flex items-center gap-2">
              <Eye className="w-4 h-4 text-secondary" />
              <span>บันทึกการเปิดดูข้อมูลส่วนตัว &amp; Export (PII Audit)</span>
            </h3>
            <p className="text-xs text-base-content/60">
              บันทึกอัตโนมัติทุกครั้งที่มีการยืนยันรหัสผ่านเปิดดูเบอร์โทร/อีเมลลูกค้า หรือส่งออกรายงาน
            </p>
          </div>
          <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
            <table className="table table-xs sm:table-sm w-full">
              <thead>
                <tr className="bg-base-200/60 text-xs">
                  <th>การกระทำ</th>
                  <th>รายละเอียด</th>
                  <th>เวลา</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={3} className="text-center py-8 text-xs text-base-content/60">
                      กำลังโหลด...
                    </td>
                  </tr>
                ) : piiAccessLogs.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="text-center py-8 text-xs text-base-content/60">
                      ยังไม่มีประวัติการเปิดดูข้อมูลส่วนตัวหรือส่งออกรายงาน
                    </td>
                  </tr>
                ) : (
                  piiAccessLogs.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <span className="badge badge-xs badge-outline font-bold">
                          {a.actionType}
                        </span>
                      </td>
                      <td className="text-[11px]">
                        <div className="font-bold text-primary">{a.targetTitle}</div>
                        <div className="text-base-content/70">{a.details}</div>
                      </td>
                      <td className="text-[11px] text-base-content/65 whitespace-nowrap">
                        {formatTime(a.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
