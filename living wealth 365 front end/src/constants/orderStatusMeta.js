export const ORDER_STATUS_META = {
  RESERVED: {
    label: 'จองแล้ว (ล็อกสต็อก)',
    badge: 'bg-amber-500/15 text-amber-800 border-amber-500/30 [[data-theme=zen-dark]_&]:text-amber-300',
  },
  SOLD: {
    label: 'ขายแล้ว',
    badge: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 [[data-theme=zen-dark]_&]:text-emerald-300',
  },
  CANCELLED: {
    label: 'ยกเลิกจอง (คืนสต็อกแล้ว)',
    badge: 'bg-base-300/60 text-base-content/70 border-base-300',
  },
  RETURNED: {
    label: 'คืนสินค้า (คืนสต็อกแล้ว)',
    badge: 'bg-rose-500/15 text-rose-700 border-rose-500/30 [[data-theme=zen-dark]_&]:text-rose-300',
  },
};
