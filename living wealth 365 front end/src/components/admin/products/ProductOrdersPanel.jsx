import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";

export const ORDER_STATUS_META = {
  RESERVED: { label: "จองแล้ว (ล็อกสต็อก)", badge: "bg-amber-500/15 text-amber-800 border-amber-500/30 [[data-theme=zen-dark]_&]:text-amber-300" },
  SOLD: { label: "ขายแล้ว", badge: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30 [[data-theme=zen-dark]_&]:text-emerald-300" },
  CANCELLED: { label: "ยกเลิกจอง (คืนสต็อกแล้ว)", badge: "bg-base-300/60 text-base-content/70 border-base-300" },
  RETURNED: { label: "คืนสินค้า (คืนสต็อกแล้ว)", badge: "bg-rose-500/15 text-rose-700 border-rose-500/30 [[data-theme=zen-dark]_&]:text-rose-300" },
};

export default function ProductOrdersPanel({
  orders,
  orderFilter,
  setOrderFilter,
  updatingOrderId,
  handleUpdateOrderStatus,
}) {
  return (
          <div className="zen-surface rounded-3xl p-6 border border-base-300/60 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300/50 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-primary">
                  รายการจอง การขาย และการคืนสินค้า
                </h2>
                <p className="text-xs text-base-content/70">
                  กดยืนยันขายแล้ว หรือกดรับคืนสินค้า/ยกเลิกจองเพื่อให้ระบบคืนสต็อกอัตโนมัติ
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'ALL', label: 'ทั้งหมด' },
                  { id: 'RESERVED', label: 'จองแล้ว' },
                  { id: 'SOLD', label: 'ขายแล้ว' },
                  { id: 'RETURNED', label: 'คืนสินค้า' },
                  { id: 'CANCELLED', label: 'ยกเลิกจอง' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOrderFilter(f.id)}
                    className={`btn btn-xs rounded-xl font-bold ${
                      orderFilter === f.id ? 'btn-primary' : 'btn-ghost border border-base-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {orders.filter((o) => orderFilter === 'ALL' || o.status === orderFilter).length === 0 ? (
              <div className="text-center py-12 text-sm text-base-content/60">
                ยังไม่มีรายการคำสั่งซื้อในสถานะนี้
              </div>
            ) : (
              <div className="space-y-3">
                {orders
                  .filter((o) => orderFilter === 'ALL' || o.status === orderFilter)
                  .map((order) => {
                    const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.RESERVED;
                    const busy = updatingOrderId === order.id;
                    return (
                      <div
                        key={order.id}
                        className="p-4 sm:p-5 rounded-2xl bg-base-100/80 border border-base-300/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-extrabold text-primary">
                              {order.orderCode}
                            </span>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badge}`}
                            >
                              {meta.label}
                            </span>
                            <span className="text-xs text-base-content/60">
                              {new Date(order.createdAt).toLocaleString('th-TH')}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-base-content">
                            {order.customerName} · {order.customerPhone}
                          </div>
                          <div className="flex flex-wrap gap-2 text-xs text-base-content/80">
                            {(order.items || []).map((item) => (
                              <span
                                key={item.id}
                                className="px-2.5 py-1 rounded-lg bg-base-200/80 border border-base-300/50 font-medium"
                              >
                                {item.productName} × {item.quantity} (฿
                                {(item.unitPrice * item.quantity).toLocaleString()})
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <span className="text-base font-black text-secondary mr-2 tabular-nums">
                            ฿{Number(order.totalAmount || 0).toLocaleString()}
                          </span>
                          {order.status === 'RESERVED' && (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleUpdateOrderStatus(order, 'SOLD')}
                                className="btn btn-success btn-xs rounded-xl font-bold text-white gap-1"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                ยืนยันขายแล้ว
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleUpdateOrderStatus(order, 'CANCELLED')}
                                className="btn btn-ghost btn-xs rounded-xl text-error border border-error/30 gap-1"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                ยกเลิกจอง (คืนสต็อก)
                              </button>
                            </>
                          )}
                          {order.status === 'SOLD' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleUpdateOrderStatus(order, 'RETURNED')}
                              className="btn btn-outline btn-error btn-xs rounded-xl font-bold gap-1"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              รับคืนสินค้า (คืนสต็อก)
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
  );
}
