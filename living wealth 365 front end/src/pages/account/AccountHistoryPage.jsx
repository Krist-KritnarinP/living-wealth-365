import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, MessageSquare, ShoppingBag, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ROUTES } from '../../constants/routes';
import { ordersApi } from '../../api';
import StatusBadge from '../../components/common/StatusBadge';
import DashboardLayout from '../../components/common/DashboardLayout';

const ORDER_STATUS_META = {
  RESERVED: {
    label: 'จองแล้ว (รอทีมงานยืนยัน)',
    badge:
      'bg-amber-500/15 text-amber-800 border-amber-500/30 [[data-theme=zen-dark]_&]:text-amber-300',
  },
  SOLD: {
    label: 'ยืนยันคำสั่งซื้อ / ขายแล้ว',
    badge:
      'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 [[data-theme=zen-dark]_&]:text-emerald-300',
  },
  CANCELLED: {
    label: 'ยกเลิกการจอง',
    badge: 'bg-base-300/60 text-base-content/70 border-base-300',
  },
  RETURNED: {
    label: 'คืนสินค้าแล้ว',
    badge:
      'bg-rose-500/15 text-rose-700 border-rose-500/30 [[data-theme=zen-dark]_&]:text-rose-300',
  },
};

export default function AccountHistoryPage() {
  const { currentUser, leads } = useAuth();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'leads'
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    let active = true;
    ordersApi
      .getAll()
      .then((list) => {
        if (active && Array.isArray(list)) setOrders(list);
      })
      .catch((err) => {
        console.warn('[AccountHistoryPage] Could not load orders:', err?.message || err);
      })
      .finally(() => {
        if (active) setLoadingOrders(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser?.id]);

  const myLeads = leads.filter(
    (l) => l.userId === currentUser?.id || (currentUser?.phone && l.phone === currentUser.phone)
  );

  return (
    <DashboardLayout type="customer">
      <div className="space-y-8 w-full">
        {/* Header */}
        <div className="border-b border-base-300/60 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-secondary">
              {t('consultationHistory')}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-primary">
              ประวัติคำสั่งซื้อ &amp; การปรึกษา
            </h1>
            <p className="text-sm text-base-content/70">
              ติดตามสถานะคำสั่งจองสินค้าและคำขอรับคำปรึกษาจากทีมงาน Living Wealth 365
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-base-200/80 border border-base-300/60 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 ${
                activeTab === 'orders'
                  ? 'bg-primary text-primary-content shadow-xs'
                  : 'text-base-content/75 hover:text-primary'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>คำสั่งจองสินค้า ({orders.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('leads')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 ${
                activeTab === 'leads'
                  ? 'bg-primary text-primary-content shadow-xs'
                  : 'text-base-content/75 hover:text-primary'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>ขอรับคำปรึกษา ({myLeads.length})</span>
            </button>
          </div>
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <>
            {loadingOrders ? (
              <div className="w-full zen-surface rounded-3xl p-10 text-center text-sm text-base-content/60">
                กำลังโหลดรายการคำสั่งจองสินค้า...
              </div>
            ) : orders.length === 0 ? (
              <div className="w-full zen-surface rounded-3xl p-12 text-center space-y-4">
                <Package className="w-12 h-12 text-base-content/40 mx-auto" />
                <h3 className="text-lg font-bold text-primary">ยังไม่มีประวัติคำสั่งจองสินค้า</h3>
                <p className="text-sm text-base-content/70">
                  เลือกชมแร่ธาตุธรรมชาติและหินคัดสรร เพิ่มลงตะกร้าแล้วกดยืนยันการจองเพื่อติดตามสถานะได้ที่นี่
                </p>
                <Link
                  to={ROUTES.EARTH_ENERGY}
                  className="btn btn-primary btn-sm rounded-xl font-bold"
                >
                  ชมคลังแร่ธาตุคัดสรร
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.RESERVED;
                  return (
                    <div
                      key={order.id}
                      className="zen-surface rounded-3xl p-6 border border-base-300/60 shadow-xs space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300/40 pb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs sm:text-sm font-extrabold text-primary">
                            {order.orderCode}
                          </span>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badge}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <div className="text-xs text-base-content/60 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{new Date(order.createdAt).toLocaleString('th-TH')}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {(order.items || []).map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between text-sm py-1.5 border-b border-base-300/30 last:border-b-0"
                          >
                            <span className="font-semibold text-base-content">
                              {item.productName}{' '}
                              <span className="text-base-content/60 font-normal">
                                × {item.quantity}
                              </span>
                            </span>
                            <span className="font-bold text-primary tabular-nums">
                              ฿{(item.unitPrice * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-base-300/40">
                        <span className="text-xs text-base-content/70">ยอดรวมคำสั่งจอง</span>
                        <span className="text-lg font-black text-secondary tabular-nums">
                          ฿{Number(order.totalAmount || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Leads Tab */}
        {activeTab === 'leads' && (
          <>
            {myLeads.length === 0 ? (
              <div className="w-full zen-surface rounded-3xl p-12 text-center space-y-4">
                <FileText className="w-12 h-12 text-base-content/40 mx-auto" />
                <h3 className="text-lg font-bold text-primary">
                  ยังไม่มีประวัติการส่งคำขอคำปรึกษา
                </h3>
                <p className="text-sm text-base-content/70">
                  คุณสามารถเลือกแผนประกันชีวิต สุขภาพ หรือสอบถามชิ้นงานแร่ธรรมชาติ เพื่อส่งคำขอให้ที่ปรึกษาติดต่อกลับได้ทันที
                </p>
                <Link
                  to={ROUTES.INSURANCE_LIFE}
                  className="btn btn-primary btn-sm rounded-xl font-bold"
                >
                  ดูแผนประกัน AIA
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {myLeads.map((item) => (
                  <div
                    key={item.id}
                    className="zen-surface rounded-3xl p-6 border border-base-300/60 shadow-xs hover:border-primary/40 transition-all space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-base-300/40 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-base-content/60">
                          #{item.id}
                        </span>
                        <StatusBadge status={item.status} />
                      </div>
                      <div className="text-xs text-base-content/60 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>ส่งคำขอเมื่อ: {item.createdAt}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-xs text-base-content/60">หัวข้อที่สนใจ:</span>
                        <p className="text-base font-bold text-primary">{item.interest}</p>
                      </div>

                      <div>
                        <span className="text-xs text-base-content/60">ช่วงเวลาที่สะดวกรับสาย:</span>
                        <p className="font-semibold text-base-content/80">{item.preferredTime}</p>
                      </div>
                    </div>

                    {item.notes && (
                      <div className="p-3.5 rounded-2xl bg-base-200/60 border border-base-300 text-xs sm:text-sm text-base-content/80 flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-primary">บันทึกจากที่ปรึกษา: </span>
                          <span>{item.notes}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
