import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { cartApi, ordersApi } from '../api';
import { extractApiError } from '../utils/draftStorage';

const CartContext = createContext(null);
const GUEST_STORAGE_KEY = 'lw365_guest_cart_v1';
const LEGACY_STORAGE_KEY = 'lw365_cart_v1';

const parsePrice = (price) => {
  if (typeof price === 'number') return Number.isFinite(price) ? price : 0;
  if (typeof price === 'string') {
    const cleaned = Number(price.replace(/[^\d.]/g, ''));
    return Number.isFinite(cleaned) ? cleaned : 0;
  }
  return 0;
};

function readGuestCart() {
  try {
    const guest = localStorage.getItem(GUEST_STORAGE_KEY);
    if (guest) {
      const parsed = JSON.parse(guest);
      return Array.isArray(parsed) ? parsed : [];
    }
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      if (Array.isArray(parsed) && parsed.length > 0) {
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(parsed));
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

function writeGuestCart(items) {
  try {
    if (!items || items.length === 0) {
      localStorage.removeItem(GUEST_STORAGE_KEY);
    } else {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function CartProvider({ children }) {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const userId = currentUser?.id || null;
  const [cartItems, setCartItems] = useState(() => (userId ? [] : readGuestCart()));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSyncingCart, setIsSyncingCart] = useState(false);

  const cartItemsRef = useRef(cartItems);
  const prevUserIdRef = useRef(userId);
  const pendingItemIdsRef = useRef(new Set());
  useEffect(() => {
    cartItemsRef.current = cartItems;
  }, [cartItems]);

  // Sync cart with Supabase DB whenever user logs in / switches account / logs out
  useEffect(() => {
    let active = true;

    const syncUserCart = async () => {
      if (!userId) {
        const guestItems = await Promise.resolve(readGuestCart());
        if (active) {
          // Only mark guest mode after state transitions to guestItems so logout never writes user cart to localStorage
          setCartItems(guestItems);
          prevUserIdRef.current = null;
        }
        return;
      }

      prevUserIdRef.current = userId;
      setIsSyncingCart(true);
      try {
        const guestItems = readGuestCart();
        let serverItems;
        if (guestItems.length > 0) {
          const payload = guestItems
            .filter((i) => i?.id && Number(i.quantity) > 0)
            .map((i) => ({ productId: i.id, quantity: Number(i.quantity) }));
          serverItems = payload.length > 0 ? await cartApi.merge(payload) : await cartApi.get();
          writeGuestCart([]);
        } else {
          serverItems = await cartApi.get();
        }
        if (active && Array.isArray(serverItems)) {
          setCartItems(serverItems);
        }
      } catch (err) {
        console.warn('[CartContext] Failed to sync user cart from DB:', err?.message || err);
      } finally {
        if (active) setIsSyncingCart(false);
      }
    };

    syncUserCart();
    return () => {
      active = false;
    };
  }, [userId]);

  // Persist guest cart to localStorage only when already logged out (avoid writing previous user's items on logout transition)
  useEffect(() => {
    if (!userId && prevUserIdRef.current === null) {
      writeGuestCart(cartItems);
    }
  }, [cartItems, userId]);

  const addToCart = useCallback(
    async (product, quantity = 1, { openDrawer = false } = {}) => {
      if (!product?.id) return { success: false };
      const qtyToAdd = Math.max(1, Number(quantity) || 1);

      if (typeof product.stock === 'number' && product.stock <= 0) {
        showToast(`สินค้า "${product.name}" หมดสต็อกชั่วคราว`, 'error');
        return { success: false };
      }

      if (userId) {
        try {
          const serverItems = await cartApi.addItem(product.id, qtyToAdd);
          if (Array.isArray(serverItems)) {
            setCartItems(serverItems);
          }
          if (openDrawer) setIsCartOpen(true);
          return { success: true };
        } catch (err) {
          showToast(extractApiError(err, 'ไม่สามารถเพิ่มสินค้าลงตะกร้าได้'), 'error');
          return { success: false };
        }
      }

      // Guest local cart
      const existing = cartItemsRef.current.find((item) => item.id === product.id);
      const nextQty = (existing?.quantity || 0) + qtyToAdd;
      if (typeof product.stock === 'number' && nextQty > product.stock) {
        showToast(`สินค้า "${product.name}" มีคงเหลือเพียง ${product.stock} ชิ้น`, 'error');
        return { success: false };
      }

      setCartItems((prev) => {
        const found = prev.find((item) => item.id === product.id);
        if (found) {
          return prev.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + qtyToAdd } : item
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            name: product.name,
            price: parsePrice(product.price),
            imageUrl: product.imageUrl || '',
            category: product.category || '',
            stock: typeof product.stock === 'number' ? product.stock : undefined,
            quantity: qtyToAdd,
          },
        ];
      });
      if (openDrawer) setIsCartOpen(true);
      return { success: true };
    },
    [userId, showToast]
  );

  const removeFromCart = useCallback(
    async (id) => {
      if (userId) {
        if (pendingItemIdsRef.current.has(id)) return;
        pendingItemIdsRef.current.add(id);
        try {
          const serverItems = await cartApi.removeItem(id);
          if (Array.isArray(serverItems)) setCartItems(serverItems);
          return;
        } catch (err) {
          showToast(extractApiError(err, 'ไม่สามารถลบสินค้าออกจากตะกร้าได้'), 'error');
          return;
        } finally {
          pendingItemIdsRef.current.delete(id);
        }
      }
      setCartItems((prev) => prev.filter((item) => item.id !== id));
    },
    [userId, showToast]
  );

  const updateQuantity = useCallback(
    async (id, delta) => {
      const target = cartItemsRef.current.find((item) => item.id === id);
      if (!target) return;
      const nextQty = target.quantity + delta;

      if (userId) {
        if (pendingItemIdsRef.current.has(id)) return;
        pendingItemIdsRef.current.add(id);
        try {
          const serverItems =
            nextQty <= 0
              ? await cartApi.removeItem(id)
              : await cartApi.updateItem(id, nextQty);
          if (Array.isArray(serverItems)) setCartItems(serverItems);
          return;
        } catch (err) {
          showToast(extractApiError(err, 'ไม่สามารถอัปเดตจำนวนสินค้าได้'), 'error');
          return;
        } finally {
          pendingItemIdsRef.current.delete(id);
        }
      }

      if (typeof target.stock === 'number' && nextQty > target.stock) {
        showToast(`สินค้า "${target.name}" มีคงเหลือเพียง ${target.stock} ชิ้น`, 'error');
        return;
      }

      setCartItems((prev) =>
        prev
          .map((item) => (item.id === id ? { ...item, quantity: nextQty } : item))
          .filter((item) => item.quantity > 0)
      );
    },
    [userId, showToast]
  );

  const clearCart = useCallback(async () => {
    if (userId) {
      try {
        await cartApi.clear();
      } catch (err) {
        showToast(extractApiError(err, 'ไม่สามารถล้างตะกร้าสินค้าได้'), 'error');
        return;
      }
    } else {
      writeGuestCart([]);
    }
    setCartItems([]);
  }, [userId, showToast]);

  const submitOrder = useCallback(
    async ({ customerName, customerPhone, notes = '' }) => {
      const currentItems = cartItemsRef.current;
      if (currentItems.length === 0) {
        return { success: false, error: 'ไม่มีรายการสินค้าในตะกร้า' };
      }

      try {
        const res = await ordersApi.create({
          customerName,
          customerPhone,
          notes,
          items: currentItems.map((i) => ({ productId: i.id, quantity: i.quantity })),
        });
        setCartItems([]);
        return { success: true, order: res.order };
      } catch (err) {
        const msg = extractApiError(err, 'ไม่สามารถสร้างคำสั่งจองสินค้าได้');
        return { success: false, error: msg };
      }
    },
    []
  );

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        isSyncingCart,
        openCart,
        closeCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        submitOrder,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
