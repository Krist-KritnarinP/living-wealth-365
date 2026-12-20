import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Edit2,
  Move,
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
import FramedImage from '../../components/common/FramedImage';
import SecurityConfirmModal from '../../components/common/SecurityConfirmModal';
import QuickFrameModal from '../../components/admin/QuickFrameModal';
import { useAutoSaveDraft } from '../../hooks/useAutoSaveDraft';
import { extractApiError } from '../../utils/draftStorage';
import { logActivity } from '../../utils/activityLogger';
import { productsApi, ordersApi } from "../../api";
import ProductOrdersPanel from "../../components/admin/products/ProductOrdersPanel";
import { ORDER_STATUS_META } from "../../constants/orderStatusMeta";
import ProductFormModal from "../../components/admin/products/ProductFormModal";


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
    let active = true;
    Promise.all([productsApi.getAll(), ordersApi.getAll()])
      .then(([freshProducts, freshOrders]) => {
        if (!active) return;
        if (Array.isArray(freshProducts)) setAdminProducts(freshProducts);
        if (Array.isArray(freshOrders)) setOrders(freshOrders);
      })
      .catch((err) => {
        if (active) {
          console.warn('[AdminProductsPage] Failed to refresh inventory/orders:', err?.message || err);
        }
      })
      .finally(() => {
        if (active) setLoadingInventory(false);
      });
    return () => {
      active = false;
    };
  }, []);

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

  const handleSaveQuickFrame = async (framedUrl) => {
    if (!quickFrameTarget) return;
    try {
      await updateProduct(quickFrameTarget.id, { imageUrl: framedUrl });
      logActivity({
        actionType: 'UPDATE',
        entityType: 'PRODUCT',
        targetTitle: quickFrameTarget.name,
        details: 'ปรับแต่งเฟรมและจุดโฟกัสภาพสินค้าแบบด่วน',
      });
      showToast(`อัปเดตเฟรมภาพสินค้า "${quickFrameTarget.name}" สำเร็จ`, 'success');
      await refreshInventoryAndOrders();
    } catch (err) {
      showToast(extractApiError(err, 'ไม่สามารถอัปเดตเฟรมภาพสินค้าได้'), 'error');
    }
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
        await refreshInventoryAndOrders();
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
        await refreshInventoryAndOrders();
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
          <ProductOrdersPanel
            orders={orders}
            orderFilter={orderFilter}
            setOrderFilter={setOrderFilter}
            updatingOrderId={updatingOrderId}
            handleUpdateOrderStatus={handleUpdateOrderStatus}
          />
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
        <ProductFormModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          editingProduct={editingProduct}
          modalTab={modalTab}
          setModalTab={setModalTab}
          formData={formData}
          setFormData={setFormData}
          formErrors={formErrors}
          setFormErrors={setFormErrors}
          savingMode={savingMode}
          handleSave={handleSave}
          handleSubmit={handleSubmit}
          lastSavedAt={lastSavedAt}
          pendingDraft={pendingDraft}
          formatSavedTime={formatSavedTime}
          dismissPendingDraft={dismissPendingDraft}
          clearDraft={clearDraft}
          showToast={showToast}
        />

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
