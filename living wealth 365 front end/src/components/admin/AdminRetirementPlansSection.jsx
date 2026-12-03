import { useState, useEffect } from 'react';
import {
  Wallet,
  ShieldCheck,
  Trash2,
  RefreshCw,
  Phone,
  LineChart,
  Calculator,
} from 'lucide-react';
import { retirementPlansApi } from '../../api';
import { useToast } from '../../context/ToastContext';
import { formatBaht, formatCompactBaht } from '../../utils/retirementBudgetCalculator';
import StatusBadge from '../common/StatusBadge';
import ConfirmModal from '../common/ConfirmModal';

export default function AdminRetirementPlansSection() {
  const { showToast } = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    retirementPlansApi
      .getAll()
      .then((list) => {
        if (active) setSubmissions(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setSubmissions([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  const handleStatusChange = async (id, status) => {
    try {
      const updated = await retirementPlansApi.update(id, { status });
      setSubmissions((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: updated.status } : item))
      );
      showToast('อัปเดตสถานะแผนเกษียณเรียบร้อยแล้ว', 'success');
    } catch {
      showToast('ไม่สามารถอัปเดตสถานะได้', 'error');
    }
  };

  const handleDelete = (id, name) => {
    setConfirmTarget({ id, name });
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    const { id } = confirmTarget;
    setConfirmTarget(null);
    setDeletingId(id);
    try {
      await retirementPlansApi.delete(id);
      setSubmissions((prev) => prev.filter((item) => item.id !== id));
      showToast('ลบข้อมูลแผนหลังเกษียณเรียบร้อยแล้ว', 'info');
    } catch {
      showToast('ไม่สามารถลบข้อมูลได้', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-labelledby="admin-retirement-plans-title"
      className="zen-surface rounded-3xl p-6 sm:p-8 border border-base-300/60 shadow-xs space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-300/50 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-secondary uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>PDPA Consent Verified Submissions</span>
          </div>
          <h2 id="admin-retirement-plans-title" className="text-xl font-black text-primary flex items-center gap-2">
            <Wallet className="w-5 h-5 text-secondary" aria-hidden="true" />
            <span>แผนงบประมาณหลังเกษียณที่ลูกค้าส่งปรึกษา ({submissions.length})</span>
          </h2>
          <p className="text-xs sm:text-sm text-base-content/70">
            แสดงเฉพาะรายการที่ลูกค้าให้ความยินยอม PDPA และกดส่งเพื่อขอคำปรึกษา พร้อมปุ่มลบข้อมูลตามสิทธิเจ้าของข้อมูล
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setRefreshKey((k) => k + 1);
          }}
          disabled={loading}
          className="btn btn-sm btn-outline border-base-300 rounded-xl font-bold gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>รีเฟรช</span>
        </button>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-base-content/65">กำลังโหลดรายการแผนหลังเกษียณ...</div>
      ) : submissions.length === 0 ? (
        <div className="py-10 text-center rounded-2xl bg-base-200/40 border border-dashed border-base-300 text-sm text-base-content/70">
          ยังไม่มีข้อมูลแผนงบประมาณหลังเกษียณที่ส่งเข้ามา
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table w-full text-xs sm:text-sm">
            <thead>
              <tr className="text-primary border-b border-base-300/70">
                <th>ลูกค้า / ช่องทางติดต่อ</th>
                <th>โหมด & PDPA</th>
                <th className="text-right">รายจ่าย / เดือน</th>
                <th className="text-right">ส่วนต่าง / เดือน</th>
                <th className="text-right">เป้าหมายเงินก้อน</th>
                <th>สถานะ</th>
                <th className="text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-base-300/40 tabular-nums">
              {submissions.map((item) => (
                <tr key={item.id} className="hover:bg-base-200/35">
                  <td>
                    <div className="font-bold text-primary">{item.name}</div>
                    <div className="text-xs text-base-content/75 flex items-center gap-1.5 mt-0.5">
                      <Phone className="w-3 h-3 text-secondary" aria-hidden="true" />
                      <span>{item.phone}</span>
                      {item.lineId && <span>• LINE: {item.lineId}</span>}
                    </div>
                    {item.preferredTime && (
                      <div className="text-xs text-base-content/60 mt-0.5">สะดวก: {item.preferredTime}</div>
                    )}
                  </td>
                  <td>
                    <span className="inline-flex items-center gap-1 badge badge-sm badge-outline border-primary/30 text-primary font-bold">
                      {item.mode === 'ADVANCED' ? (
                        <LineChart className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <Calculator className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>{item.mode === 'ADVANCED' ? 'เชิงลึก' : 'พื้นฐาน'}</span>
                    </span>
                    <div className="text-[11px] text-success font-semibold mt-1">
                      PDPA: {item.consentVersion}
                    </div>
                  </td>
                  <td className="text-right font-bold">{formatBaht(item.monthlyExpense)}</td>
                  <td
                    className={`text-right font-black ${
                      item.monthlyGap < 0 ? 'text-error' : 'text-success'
                    }`}
                  >
                    {formatBaht(item.monthlyGap, { showSign: true })}
                  </td>
                  <td className="text-right">
                    {item.requiredFund != null ? (
                      <div>
                        <div className="font-bold text-primary">{formatCompactBaht(item.requiredFund)}</div>
                        <div className="text-[11px] text-base-content/65">
                          คาดการณ์: {formatCompactBaht(item.projectedFund || 0)}
                        </div>
                      </div>
                    ) : (
                      <span className="text-base-content/50">—</span>
                    )}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} />
                      <select
                        aria-label={`เปลี่ยนสถานะของ ${item.name}`}
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        className="select select-bordered select-xs rounded-lg bg-base-100"
                      >
                        <option value="NEW">ใหม่</option>
                        <option value="CONTACTED">ติดต่อแล้ว</option>
                        <option value="CLOSED">ปิดงานแล้ว</option>
                        <option value="CANCELLED">ยกเลิก</option>
                      </select>
                    </div>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => handleDelete(item.id, item.name)}
                      title="ลบข้อมูลตามสิทธิ PDPA"
                      className="btn btn-xs btn-ghost text-error hover:bg-error/10 rounded-lg gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>ลบ</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmModal
        isOpen={Boolean(confirmTarget)}
        title="ยืนยันการลบข้อมูลแผนหลังเกษียณ"
        message={confirmTarget ? `ยืนยันการลบข้อมูลแผนหลังเกษียณของ "${confirmTarget.name}" (สิทธิการลบข้อมูลตาม PDPA)?` : ''}
        confirmLabel="ลบข้อมูล"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </section>
  );
}
