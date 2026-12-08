import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Edit2,
  Move,
  Eye,
  Save,
  Package,
  ShoppingCart,
  Clock,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/common/DashboardLayout';
import FileUploadZone from '../../components/common/FileUploadZone';
import CoverFramePicker from '../../components/common/CoverFramePicker';
import FramedImage from '../../components/common/FramedImage';
import SecurityConfirmModal from '../../components/common/SecurityConfirmModal';
import QuickFrameModal from '../../components/admin/QuickFrameModal';
import ProductLivePreview from '../../components/admin/preview/ProductLivePreview';
import { AutoSaveBanner, FieldError } from '../../components/admin/AutoSaveBanner';
import { useAutoSaveDraft } from '../../hooks/useAutoSaveDraft';
import { extractApiError } from '../../utils/draftStorage';
import { logActivity } from '../../utils/activityLogger';
import { resolveAssetUrl, productsApi, ordersApi } from '../../api';

const ORDER_STATUS_META = {
  RESERVED: { label: 'จองแล้ว (ล็อกสต็อก)', badge: 'bg-amber-500/15 text-amber-800 border-amber-500/30 [[data-theme=zen-dark]_&]:text-amber-300' },
  SOLD: { label: 'ขายแล้ว', badge: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 [[data-theme=zen-dark]_&]:text-emerald-300' },
  CANCELLED: { label: 'ยกเลิกจอง (คืนสต็อกแล้ว)', badge: 'bg-base-300/60 text-base-content/70 border-base-300' },
  RETURNED: { label: 'คืนสินค้า (คืนสต็อกแล้ว)', badge: 'bg-rose-500/15 text-rose-700 border-rose-500/30 [[data-theme=zen-dark]_&]:text-rose-300' },
};

export default function AdminProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [activeView, setActiveView] = useState('products'); // 'products' | 'orders'
  const [adminProducts, setAdminProducts] = useState(null);
  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState('ALL');
  const [loadingInventory, setLoadingInventory] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState('form'); // 'form' | 'preview'
  const [editingProduct, setEditingProduct] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [savingMode, setSavingMode] = useState(null); // 'draft' | 'publish' | null

  // 🖼️ Quick Frame Modal State
  const [quickFrameTarget, setQuickFrameTarget] = useState(null);
  const [quickFrameOpen, setQuickFrameOpen] = useState(false);

  // 🔐 Security 2-Step Verification Modal State
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [securityAction, setSecurityAction] = useState('delete'); // 'active' | 'edit_auth' | 'delete'
  const [pendingTarget, setPendingTarget] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'อำนาจ & ความมั่งคั่ง',
    price: '1,990',
    stock: 10,
    stoneType: '',
    aspect: 'SCIENCE',
    chakra: '',
    mineralFormula: '',
    description: '',
    imageUrl: '',
    dayOfWeek: 'วันพฤหัสบดี, วันจันทร์',
  });

  const displayProducts = adminProducts ?? products;

  const refreshInventoryAndOrders = useCallback(async () => {
    setLoadingInventory(true);
    try {
      const [freshProducts, freshOrders] = await Promise.all([
        productsApi.getAll(),
        ordersApi.getAll(),
      ]);
      if (Array.isArray(freshProducts)) setAdminProducts(freshProducts);
      if (Array.isArray(freshOrders)) setOrders(freshOrders);
    } catch (err) {
      console.warn('[AdminProductsPage] Failed to refresh inventory/orders:', err?.message || err);
    } finally {
      setLoadingInventory(false);
    }
  }, []);

  useEffect(() => {
    refreshInventoryAndOrders();
  }, [refreshInventoryAndOrders]);

  const handleUpdateOrderStatus = async (order, nextStatus) => {
    setUpdatingOrderId(order.id);
    try {
      await ordersApi.updateStatus(order.id, nextStatus);
      showToast(
        `อัปเดตคำสั่งซื้อ ${order.orderCode} เป็น "${ORDER_STATUS_META[nextStatus]?.label || nextStatus}" แล้ว`,
        'success'
      );
      await refreshInventoryAndOrders();
    } catch (err) {
      showToast(extractApiError(err, 'ไม่สามารถอัปเดตสถานะคำสั่งซื้อได้'), 'error');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category: 'อำนาจ & ความมั่งคั่ง',
      price: '1,990',
      stock: 10,
      stoneType: '',
      aspect: 'SCIENCE',
      chakra: '',
      mineralFormula: '',
      description: '',
      imageUrl: '',
      dayOfWeek: 'วันพฤหัสบดี, วันจันทร์',
    });
    setModalTab('form');
    setModalOpen(true);
  };

  // 🖼️ Quick Cover Frame Handlers
  const handleOpenQuickFrame = (prod) => {
    setQuickFrameTarget(prod);
    setQuickFrameOpen(true);
  };

  const handleSaveQuickFrame = (framedUrl) => {
    if (!quickFrameTarget) return;
    updateProduct(quickFrameTarget.id, { imageUrl: framedUrl });
    logActivity({
      actionType: 'UPDATE',
      entityType: 'PRODUCT',
      targetTitle: quickFrameTarget.name,
      details: 'ปรับแต่งเฟรมและจุดโฟกัสภาพสินค้าแบบด่วน',
    });
    showToast(`อัปเดตเฟรมภาพสินค้า "${quickFrameTarget.name}" สำเร็จ`, 'success');
  };

  // 🔐 Step 1: Trigger Security PIN BEFORE Toggling Active
  const handleRequestToggleActive = (prod) => {
    setPendingTarget(prod);
    setSecurityAction('active');
    setSecurityModalOpen(true);
  };

  // 🔐 Step 1: Trigger Security PIN BEFORE Opening Edit Screen
  const handleRequestEdit = (prod) => {
    setPendingTarget(prod);
    setSecurityAction('edit_auth');
    setSecurityModalOpen(true);
  };

  // 🔐 Step 1: Trigger Security PIN BEFORE Deleting Product
  const handleRequestDelete = (prod) => {
    setPendingTarget(prod);
    setSecurityAction('delete');
    setSecurityModalOpen(true);
  };

  const draftKey = editingProduct ? `product_${editingProduct.id}` : 'product_new';
  const { lastSavedAt, pendingDraft, clearDraft, dismissPendingDraft, formatSavedTime } =
    useAutoSaveDraft({
      draftKey,
      formData,
      isOpen: modalOpen,
    });

  const handleSave = async (isDraft) => {
    const errors = {};
    if (!formData.name || !formData.name.trim()) {
      errors.name = 'กรุณาระบุชื่อแร่ธาตุ / ชิ้นงาน';
    }
    const cleanPrice = String(formData.price ?? '').replace(/,/g, '').trim();
    if (cleanPrice !== '' && (Number.isNaN(Number(cleanPrice)) || Number(cleanPrice) < 0)) {
      errors.price = 'กรุณาระบุราคาเป็นตัวเลขที่ถูกต้อง (เช่น 2590)';
    }
    if (!isDraft && (!formData.description || !formData.description.trim())) {
      errors.description = 'กรุณาระบุรายละเอียดสินค้าก่อนเผยแพร่ (หรือกด "บันทึกร่าง" แทน)';
    }
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      setModalTab('form');
      showToast(Object.values(errors)[0], 'error');
      return;
    }

    setSavingMode(isDraft ? 'draft' : 'publish');
    const payload = {
      ...formData,
      price: cleanPrice === '' ? null : Number(cleanPrice),
      stock: Math.max(0, Number.parseInt(formData.stock ?? 0, 10) || 0),
      isActive: !isDraft,
    };

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        logActivity({
          actionType: 'UPDATE',
          entityType: 'PRODUCT',
          targetTitle: formData.name,
          details: `${isDraft ? 'บันทึกร่าง' : 'บันทึกและเผยแพร่'}สินค้า: ราคา ${formData.price} • หมวดหมู่ ${formData.category}`,
          securityPin: 'VERIFIED',
        });
        showToast(
          isDraft
            ? `บันทึกร่างสินค้า "${formData.name}" เรียบร้อยแล้ว`
            : `อัปเดตและเผยแพร่สินค้า "${formData.name}" เรียบร้อยแล้ว!`,
          'success'
        );
      } else {
        await addProduct(payload);
        logActivity({
          actionType: 'CREATE',
          entityType: 'PRODUCT',
          targetTitle: formData.name,
          details: `${isDraft ? 'สร้างฉบับร่าง' : 'สร้างและเผยแพร่'}สินค้ามงคลใหม่: ราคา ${formData.price} • หมวดหมู่ ${formData.category}`,
          securityPin: 'AUTO',
        });
        showToast(
          isDraft ? 'บันทึกร่างสินค้าเรียบร้อยแล้ว (ยังไม่แสดงบนหน้าเว็บ)' : 'เพิ่มและเผยแพร่รายการแร่ธาตุใหม่แล้ว',
          'success'
        );
      }
      clearDraft();
      setFormErrors({});
      setFormData({
        name: '',
        category: 'ดึงดูดทรัพย์ & โชคลาภ',
        price: '1,990',
        description: '',
        imageUrl: '',
        dayMatch: 'ทุกวันเกิด',
        element: 'ธาตุทอง',
      });
      setEditingProduct(null);
      setModalOpen(false);
      refreshInventoryAndOrders();
    } catch (err) {
      showToast(extractApiError(err, 'ไม่สามารถบันทึกสินค้าได้ กรุณาตรวจสอบข้อมูลอีกครั้ง'), 'error');
    } finally {
      setSavingMode(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSave(false);
  };

  const handleConfirmSecurityAction = async (pin) => {
    if (!pendingTarget) return;

    if (securityAction === 'active') {
      const newStatus = !pendingTarget.isActive;
      try {
        await updateProduct(pendingTarget.id, { isActive: newStatus });
        logActivity({
          actionType: 'STATUS_CHANGE',
          entityType: 'PRODUCT',
          targetTitle: pendingTarget.name,
          details: `ยืนยัน PIN (${pin}) สลับสถานะสินค้าเป็น: ${newStatus ? 'เปิดแสดงผล' : 'ปิดซ่อน'}`,
          securityPin: pin,
        });
        showToast(
          newStatus ? 'เปิดแสดงสินค้าบนหน้าเว็บแล้ว!' : 'ซ่อนสินค้าจากหน้าเว็บแล้ว',
          'info'
        );
        setSecurityModalOpen(false);
        setPendingTarget(null);
      } catch (err) {
        showToast(extractApiError(err, 'ไม่สามารถเปลี่ยนสถานะสินค้าได้'), 'error');
      }
    } else if (securityAction === 'edit_auth') {
      setEditingProduct(pendingTarget);
      setFormData({
        name: pendingTarget.name || '',
        category: pendingTarget.category || 'อำนาจ & ความมั่งคั่ง',
        price: pendingTarget.price || '',
        stock: typeof pendingTarget.stock === 'number' ? pendingTarget.stock : 10,
        stoneType: pendingTarget.stoneType || '',
        aspect: pendingTarget.aspect || 'SCIENCE',
        chakra: pendingTarget.chakra || '',
        mineralFormula: pendingTarget.mineralFormula || '',
        description: pendingTarget.description || '',
        imageUrl: pendingTarget.imageUrl || '',
        dayOfWeek: pendingTarget.dayOfWeek || pendingTarget.dayMatch || 'วันพฤหัสบดี, วันจันทร์',
      });
      logActivity({
        actionType: 'UPDATE_AUTH',
        entityType: 'PRODUCT',
        targetTitle: pendingTarget.name,
        details: `ยืนยันรหัส PIN (${pin}) สำเร็จ เข้าสู่หน้าจอแก้ไขสินค้า`,
        securityPin: pin,
      });
      setSecurityModalOpen(false);
      setModalTab('form');
      setModalOpen(true);
      showToast(`รหัสถูกต้อง! เปิดสิทธิ์แก้ไขสินค้า "${pendingTarget.name}"`, 'success');
    } else if (securityAction === 'delete') {
      try {
        await deleteProduct(pendingTarget.id);
        logActivity({
          actionType: 'DELETE',
          entityType: 'PRODUCT',
          targetTitle: pendingTarget.name,
          details: `ยืนยัน PIN (${pin}) ลบสินค้า "${pendingTarget.name}" ออกจากระบบ`,
          securityPin: pin,
        });
        showToast(t('deleteSuccess'), 'info');
        setSecurityModalOpen(false);
        setPendingTarget(null);
      } catch (err) {
        showToast(extractApiError(err, 'ไม่สามารถลบสินค้าได้ กรุณาลองใหม่อีกครั้ง'), 'error');
      }
    }
  };

  return (
    <DashboardLayout type="admin">
      <div className="space-y-8 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-300/50 pb-5">
          <div className="space-y-1">
            <h1 className="editorial-display text-2xl sm:text-3xl font-extrabold text-primary tabular-nums">
              {t('cmsProducts')} ({displayProducts.length})
            </h1>
            <p className="text-sm sm:text-base text-base-content/75">
              จัดการสินค้า สต็อกพร้อมขาย ติดตามสถานะตะกร้า การจอง การขาย และรับคืนสินค้าแบบเรียลไทม์
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={refreshInventoryAndOrders}
              disabled={loadingInventory}
              className="btn btn-outline btn-md rounded-full font-bold gap-2 px-4"
              title="รีเฟรชข้อมูลสต็อกและคำสั่งซื้อล่าสุด"
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${loadingInventory ? 'animate-spin' : ''}`} />
              <span>รีเฟรชสต็อก</span>
            </button>
            <button
              onClick={handleOpenAdd}
              className="btn btn-primary btn-md rounded-full font-bold gap-2 px-5 shadow-xs"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>เพิ่มสินค้ามงคลใหม่</span>
            </button>
          </div>
        </div>

        {/* View Switcher: Inventory Catalog vs Orders Lifecycle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-base-200/80 border border-base-300/60">
            <button
              type="button"
              onClick={() => setActiveView('products')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 ${
                activeView === 'products'
                  ? 'bg-primary text-primary-content shadow-xs'
                  : 'text-base-content/75 hover:text-primary'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>คลังสินค้า &amp; สต็อก ({displayProducts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('orders')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 ${
                activeView === 'orders'
                  ? 'bg-primary text-primary-content shadow-xs'
                  : 'text-base-content/75 hover:text-primary'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>
                คำสั่งจอง &amp; การขาย ({orders.length})
              </span>
              {orders.filter((o) => o.status === 'RESERVED').length > 0 && (
                <span className="badge badge-warning badge-xs font-black">
                  {orders.filter((o) => o.status === 'RESERVED').length} จอง
                </span>
              )}
            </button>
          </div>
        </div>

        {activeView === 'orders' ? (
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
        ) : (
        /* Products Table */
        <div className="zen-surface rounded-3xl p-6 border border-base-300/60 shadow-xs overflow-x-auto">
          <table className="table table-zebra w-full text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-base-300 text-base-content/70">
                <th className="min-w-50">รูปภาพ &amp; ชื่อสินค้า</th>
                <th className="whitespace-nowrap">มิติ &amp; สูตรแร่</th>
                <th className="whitespace-nowrap">ราคา</th>
                <th className="whitespace-nowrap min-w-[190px]">สต็อก &amp; สถานะสินค้า</th>
                <th className="whitespace-nowrap text-center min-w-[130px]">สถานะแสดงผล</th>
                <th className="text-right whitespace-nowrap">การจัดการ</th>
              </tr>
            </thead>
            <tbody>
              {displayProducts.map((prod) => (
                <tr key={prod.id} className="hover:bg-base-200/50">
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-base-200 border border-base-300">
                        <FramedImage
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="w-full h-full object-cover"
                          fallback="https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&auto=format&fit=crop&q=80"
                        />
                      </div>
                      <div>
                        <div className="font-bold text-primary">{prod.name}</div>
                        <div className="text-xs text-base-content/60 max-w-xs truncate">
                          {prod.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap">
                    <div className="flex flex-col gap-1 items-start">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-secondary/15 text-secondary border border-secondary/30">
                        {prod.aspect === 'SCIENCE'
                          ? '🔬 วิทยาศาสตร์'
                          : prod.aspect === 'CHAKRA_ENERGY'
                          ? '✨ จักระ'
                          : prod.aspect === 'HISTORY'
                          ? '🏛️ ประวัติศาสตร์'
                          : prod.aspect || '💎 แร่ธรรมชาติ'}
                      </span>
                      {prod.mineralFormula && (
                        <span className="text-[10px] font-mono text-base-content/60">
                          {prod.mineralFormula}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="font-extrabold text-secondary whitespace-nowrap">
                    ฿{typeof prod.price === 'number' ? prod.price.toLocaleString() : prod.price}
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border ${
                          (prod.stock ?? 0) > 0
                            ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 [[data-theme=zen-dark]_&]:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-700 border-rose-500/30 [[data-theme=zen-dark]_&]:text-rose-300'
                        }`}
                      >
                        <Package className="w-3 h-3" />
                        พร้อมขาย {prod.stock ?? 0}
                      </span>
                      {(prod.inventoryStats?.inCart || 0) > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/15 text-sky-700 border border-sky-500/30 [[data-theme=zen-dark]_&]:text-sky-300">
                          <ShoppingCart className="w-3 h-3" />
                          ในตะกร้า {prod.inventoryStats.inCart}
                        </span>
                      )}
                      {(prod.inventoryStats?.reserved || 0) > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 border border-amber-500/30 [[data-theme=zen-dark]_&]:text-amber-300">
                          <Clock className="w-3 h-3" />
                          จอง {prod.inventoryStats.reserved}
                        </span>
                      )}
                      {(prod.inventoryStats?.sold || 0) > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-primary/15 text-primary border border-primary/30">
                          ขายแล้ว {prod.inventoryStats.sold}
                        </span>
                      )}
                      {(prod.inventoryStats?.returned || 0) > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/10 text-rose-700 border border-rose-500/25 [[data-theme=zen-dark]_&]:text-rose-300">
                          <RotateCcw className="w-3 h-3" />
                          คืน {prod.inventoryStats.returned}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-center">
                    <button
                      type="button"
                      onClick={() => handleRequestToggleActive(prod)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shadow-xs hover:shadow-sm cursor-pointer select-none ${
                        prod.isActive
                          ? 'bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 border border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 hover:bg-rose-500/25 border border-rose-500/30 dark:bg-rose-500/20 dark:text-rose-300'
                      }`}
                      title="คลิกเพื่อสลับสถานะ (ต้องยืนยันรหัสความปลอดภัย)"
                    >
                      {prod.isActive ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>เปิดแสดงผล</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                          <span>ปิดซ่อน</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenQuickFrame(prod)}
                        className="btn btn-ghost btn-xs text-secondary hover:bg-secondary/15 gap-1 rounded-lg border border-secondary/30"
                        title="ปรับแต่งเฟรมและจุดโฟกัสภาพสินค้า"
                      >
                        <Move className="w-3.5 h-3.5" />
                        <span className="font-bold text-[11px]">ปรับเฟรมปก</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRequestEdit(prod)}
                        className="btn btn-ghost btn-circle btn-sm text-primary hover:bg-primary/10"
                        title="ยืนยันรหัสเพื่อแก้ไขสินค้า"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRequestDelete(prod)}
                        className="btn btn-ghost btn-circle btn-sm text-error hover:bg-error/10"
                        title="ยืนยันรหัสเพื่อลบสินค้า"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}

        {/* New Product Modal */}
        {modalOpen && (
          <div role="dialog" aria-modal="true" className="modal modal-open z-60">
            <div className={`modal-box rounded-3xl liquid-glass-solid max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-4 transition-all duration-300 ${
              modalTab === 'preview' ? 'max-w-4xl' : 'max-w-2xl'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-base-300 pb-3">
                <div>
                  <h3 className="font-bold text-lg text-primary">
                    {editingProduct ? 'แก้ไขข้อมูลแร่ธาตุ / สินค้า' : 'เพิ่มแร่ธาตุ / สินค้าคัดสรรใหม่'}
                  </h3>
                  <p className="text-xs text-base-content/65">
                    {modalTab === 'preview'
                      ? 'ตรวจสอบหน้าตาสินค้าจริงแบบเดียวกับที่ผู้ชมเว็บไซต์เห็น ก่อนกดบันทึก'
                      : 'กรอกรายละเอียดและปรับแต่งเฟรมรูปภาพสินค้า'}
                  </p>
                </div>

                {/* View Mode Switcher Tabs */}
                <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-base-200/80 border border-base-300/40">
                  <button
                    type="button"
                    onClick={() => setModalTab('form')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      modalTab === 'form'
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-base-content/70 hover:text-primary'
                    }`}
                  >
                    📝 ฟอร์มข้อมูล
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab('preview')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      modalTab === 'preview'
                        ? 'bg-secondary text-secondary-content shadow-xs font-black'
                        : 'text-base-content/70 hover:text-secondary'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>👁️ ตัวอย่างแบบผู้ชม</span>
                  </button>
                </div>
              </div>
              <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs sm:text-sm">
                <AutoSaveBanner
                  lastSavedAt={lastSavedAt}
                  pendingDraft={pendingDraft}
                  formatSavedTime={formatSavedTime}
                  onRestore={() => {
                    if (pendingDraft?.data) {
                      setFormData((prev) => ({ ...prev, ...pendingDraft.data }));
                      dismissPendingDraft();
                      showToast('กู้คืนฉบับร่างสินค้าเรียบร้อยแล้ว', 'info');
                    }
                  }}
                  onClear={clearDraft}
                />
                {modalTab === 'form' ? (
                  <>
                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">
                      ชื่อแร่ธาตุ / ชิ้นงาน <span className="text-error">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น หินไหมทองจักรพรรดิ"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      className={`input input-bordered w-full rounded-xl bg-base-100 ${
                        formErrors.name ? 'input-error' : ''
                      }`}
                    />
                    <FieldError message={formErrors.name} />
                  </div>

                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">ราคา (บาท)</label>
                    <input
                      type="text"
                      placeholder="เช่น 2,590"
                      value={formData.price}
                      onChange={(e) => {
                        setFormData({ ...formData, price: e.target.value });
                        if (formErrors.price) setFormErrors((prev) => ({ ...prev, price: '' }));
                      }}
                      className={`input input-bordered w-full rounded-xl bg-base-100 ${
                        formErrors.price ? 'input-error' : ''
                      }`}
                    />
                    <FieldError message={formErrors.price} />
                  </div>
                </div>

                {/* Stock Quantity */}
                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">
                    จำนวนสต็อกพร้อมขาย (ชิ้น)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    value={formData.stock ?? 0}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        stock: Math.max(0, Number.parseInt(e.target.value || '0', 10) || 0),
                      })
                    }
                    className="input input-bordered w-full rounded-xl bg-base-100"
                  />
                </div>

                {/* Aspect & Chakra */}
                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">มิติชิ้นงาน (Aspect)</label>
                    <select
                      value={formData.aspect}
                      onChange={(e) => setFormData({ ...formData, aspect: e.target.value })}
                      className="select select-bordered w-full rounded-xl bg-base-100"
                    >
                      <option value="SCIENCE">🔬 SCIENCE (วิทยาศาสตร์ & แร่ธาตุ)</option>
                      <option value="CHAKRA_ENERGY">✨ CHAKRA_ENERGY (จักระ & สมาธิ)</option>
                      <option value="HISTORY">🏛️ HISTORY (ประวัติศาสตร์โบราณ)</option>
                      <option value="CULTURE">📜 CULTURE (วัฒนธรรมและความเชื่อ)</option>
                      <option value="PERSONAL_EXP">🌿 PERSONAL_EXP (บันทึกประสบการณ์)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">จักระที่สอดคล้อง</label>
                    <input
                      type="text"
                      placeholder="เช่น จักระที่ 3 มณีปุระ (Solar Plexus)"
                      value={formData.chakra}
                      onChange={(e) => setFormData({ ...formData, chakra: e.target.value })}
                      className="input input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                </div>

                {/* Mineral Formula & Stone Type */}
                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">สูตรเคมีแร่ธาตุ (Formula)</label>
                    <input
                      type="text"
                      placeholder="เช่น SiO₂ with TiO₂ Rutile Needles"
                      value={formData.mineralFormula}
                      onChange={(e) => setFormData({ ...formData, mineralFormula: e.target.value })}
                      className="input input-bordered w-full rounded-xl bg-base-100 font-mono text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">ชนิดแร่ / ขนาดหิน</label>
                    <input
                      type="text"
                      placeholder="เช่น ควอตซ์ใส เส้นไหมทอง 12mm"
                      value={formData.stoneType}
                      onChange={(e) => setFormData({ ...formData, stoneType: e.target.value })}
                      className="input input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">หมวดหมู่</label>
                    <input
                      type="text"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="input input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-xs font-bold text-base-content/80">สัมพันธ์กับวัน</label>
                    <input
                      type="text"
                      value={formData.dayOfWeek}
                      onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value })}
                      className="input input-bordered w-full rounded-xl bg-base-100"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-xs font-bold text-base-content/80">
                    คำอธิบายพลังและคุณสมบัติ <span className="text-base-content/50 font-normal">(จำเป็นเมื่อเผยแพร่)</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="เช่น หินแห่งการดึงดูดทรัพย์ เสริมโชคลาภ..."
                    value={formData.description}
                    onChange={(e) => {
                      setFormData({ ...formData, description: e.target.value });
                      if (formErrors.description) setFormErrors((prev) => ({ ...prev, description: '' }));
                    }}
                    className={`textarea textarea-bordered w-full rounded-xl bg-base-100 leading-relaxed ${
                      formErrors.description ? 'textarea-error' : ''
                    }`}
                  ></textarea>
                  <FieldError message={formErrors.description} />
                </div>

                {/* Product Image Upload Zone */}
                <FileUploadZone
                  label="รูปภาพหินมงคล / สินค้า (Product Image)"
                  accept="image"
                  value={formData.imageUrl}
                  onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                  helpText="คลิกปุ่ม + เพื่ออัปโหลดรูปภาพสินค้า หรือใส่ URL รูปภาพ"
                />

                {formData.imageUrl && (
                  <CoverFramePicker
                    imageUrl={formData.imageUrl}
                    onChange={(framedUrl) =>
                      setFormData({ ...formData, imageUrl: framedUrl })
                    }
                    label="ปรับแต่งเฟรมและจุดโฟกัสภาพสินค้า (Focal Point & Framing)"
                  />
                )}
                  </>
                ) : (
                  <div className="space-y-4">
                    <ProductLivePreview product={formData} />
                  </div>
                )}

                <div className="modal-action pt-4 border-t border-base-300 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormErrors({});
                      setModalOpen(false);
                    }}
                    disabled={Boolean(savingMode)}
                    className="btn btn-sm btn-ghost rounded-xl"
                  >
                    {t('cancel')}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {modalTab === 'form' ? (
                      <button
                        type="button"
                        onClick={() => setModalTab('preview')}
                        className="btn btn-sm btn-outline btn-secondary rounded-xl font-bold gap-1.5"
                      >
                        <Eye className="w-4 h-4" />
                        <span>ตัวอย่าง (Preview)</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setModalTab('form')}
                        className="btn btn-sm btn-outline rounded-xl font-bold gap-1.5"
                      >
                        <span>← กลับไปฟอร์มแก้ไข</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleSave(true)}
                      disabled={Boolean(savingMode)}
                      className="btn btn-sm btn-outline btn-primary rounded-xl font-bold gap-1.5"
                    >
                      <Save className="w-4 h-4" />
                      <span>{savingMode === 'draft' ? 'กำลังบันทึกร่าง...' : 'บันทึกร่าง (Draft)'}</span>
                    </button>

                    <button
                      type="submit"
                      disabled={Boolean(savingMode)}
                      className="btn btn-sm btn-primary rounded-xl font-bold shadow-sm"
                    >
                      {savingMode === 'publish'
                        ? 'กำลังบันทึก...'
                        : editingProduct
                        ? 'บันทึก & เผยแพร่'
                        : `${t('save')} & เผยแพร่สินค้า`}
                    </button>
                  </div>
                </div>
              </form>
            </div>
            <div className="modal-backdrop bg-black/40 backdrop-blur-xs" onClick={() => setModalOpen(false)}></div>
          </div>
        )}

        {/* 🔐 Security 2-Step Verification Modal for Active, Edit, and Delete */}
        <SecurityConfirmModal
          isOpen={securityModalOpen}
          action={securityAction}
          itemName={pendingTarget?.name}
          title={
            securityAction === 'delete'
              ? `ยืนยันการลบสินค้า "${pendingTarget?.name}"`
              : securityAction === 'active'
              ? `ยืนยันเปลี่ยนสถานะสินค้า "${pendingTarget?.name}"`
              : `ยืนยันรหัสความปลอดภัยเพื่อแก้ไขสินค้า "${pendingTarget?.name}"`
          }
          warningText={
            securityAction === 'delete'
              ? 'การลบสินค้านี้จะทำให้ไม่แสดงผลในแคตตาล็อกอีกต่อไป กรุณากรอกรหัส 4 หลักเพื่อยืนยันความปลอดภัย'
              : undefined
          }
          summaryList={
            securityAction === 'active'
              ? [
                  { label: 'ชื่อสินค้า', value: pendingTarget?.name },
                  {
                    label: 'สถานะปัจจุบัน',
                    value: pendingTarget?.isActive ? 'เปิดแสดงผล' : 'ปิดซ่อน',
                  },
                  {
                    label: 'สถานะใหม่ที่จะเปลี่ยน',
                    value: pendingTarget?.isActive ? 'ปิดซ่อน' : 'เปิดแสดงผล',
                  },
                ]
              : securityAction === 'edit_auth'
              ? [
                  { label: 'ชื่อสินค้า', value: pendingTarget?.name },
                  { label: 'หมวดหมู่', value: pendingTarget?.category },
                  { label: 'ราคา', value: `${pendingTarget?.price} บาท` },
                ]
              : []
          }
          confirmButtonText={
            securityAction === 'delete'
              ? 'ยืนยันการลบสินค้าถาวร'
              : securityAction === 'active'
              ? 'ยืนยันเปลี่ยนสถานะ'
              : 'ยืนยันรหัสเพื่อเข้าแก้ไข'
          }
          onConfirm={handleConfirmSecurityAction}
          onClose={() => {
            setSecurityModalOpen(false);
            setPendingTarget(null);
          }}
        />

        {/* 🖼️ Quick Cover Frame Modal */}
        <QuickFrameModal
          isOpen={quickFrameOpen}
          onClose={() => {
            setQuickFrameOpen(false);
            setQuickFrameTarget(null);
          }}
          itemTitle={quickFrameTarget?.name}
          imageUrl={quickFrameTarget?.imageUrl}
          onSave={handleSaveQuickFrame}
        />
      </div>
    </DashboardLayout>
  );
}
