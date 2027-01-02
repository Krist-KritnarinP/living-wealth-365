import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  authApi,
  insurancePlansApi,
  leadsApi,
  postsApi,
  productsApi,
  wishlistApi,
} from '../api';
const loadMockData = () => import('../constants/mockData');

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function readRawStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? raw : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore Safari Private Mode / QuotaExceededError
  }
}

function writeRawStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota errors
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Theme state
  const [theme, setTheme] = useState(() => {
    return readRawStorage('lw365_theme', 'zen-light') || 'zen-light';
  });

  // Current user state (Guest by default, or loaded from localStorage)
  const [currentUser, setCurrentUser] = useState(() => readStorage('lw365_user', null));
  // Real guests start verified (instant redirect); any stored user/token/cookie marker waits for getMe()
  const [sessionChecked, setSessionChecked] = useState(
    () =>
      !(
        readStorage('lw365_user', null) ||
        readRawStorage('lw365_token') ||
        readRawStorage('lw365_has_session') === '1'
      )
  );
  const authSeqRef = useRef(0);
  const pendingLogoutRef = useRef(null);

  // Data states (v3 cache key refreshes catalog cleanly with AIA PA & 6 categories)
  const [insurancePlans, setInsurancePlans] = useState(() => {
    removeStorage('lw365_plans');
    removeStorage('lw365_plans_v2');
    return readStorage('lw365_plans_v3', []);
  });
  const [posts, setPosts] = useState(() => {
    removeStorage('lw365_posts');
    removeStorage('lw365_posts_v2');
    return readStorage('lw365_posts_v3', []);
  });
  const [products, setProducts] = useState(() => readStorage('lw365_products', []));
  const [leads, setLeads] = useState(() => {
    removeStorage('lw365_leads');
    return [];
  });
  const [wishlist, setWishlist] = useState(() => readStorage('lw365_wishlist', []));

  const [loading, setLoading] = useState(true);

  // Sync theme to document html
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    writeRawStorage('lw365_theme', theme);
  }, [theme]);

  // Persist user safely (explicit sign-out paths handle key removal so mount never wipes token/has_session)
  useEffect(() => {
    if (currentUser) {
      writeStorage('lw365_user', currentUser);
      writeRawStorage('lw365_has_session', '1');
    }
  }, [currentUser]);

  // Persist wishlist
  useEffect(() => {
    writeStorage('lw365_wishlist', wishlist);
  }, [wishlist]);

  // Persist posts
  useEffect(() => {
    writeStorage('lw365_posts_v3', posts);
  }, [posts]);

  // Persist products
  useEffect(() => {
    writeStorage('lw365_products', products);
  }, [products]);

  // Persist insurance plans
  useEffect(() => {
    writeStorage('lw365_plans_v3', insurancePlans);
  }, [insurancePlans]);

  // Clear local auth state immediately if mid-session token refresh fails in api.js
  useEffect(() => {
    const handleSessionExpired = () => {
      removeStorage('lw365_token');
      removeStorage('lw365_user');
      removeStorage('lw365_leads');
      removeStorage('lw365_has_session');
      setCurrentUser(null);
      setLeads([]);
      setWishlist([]);
      setSessionChecked(true);
    };
    window.addEventListener('lw365:session-expired', handleSessionExpired);
    return () => window.removeEventListener('lw365:session-expired', handleSessionExpired);
  }, []);

  // 🔄 ดึงข้อมูล Live จาก Backend API
  const refreshData = useCallback(async ({ silent = false, user = null } = {}) => {
    const seq = authSeqRef.current;
    try {
      if (!silent) setLoading(true);

      // 1. ตรวจสอบเซสชันจริงและต่ออายุ Token ก่อนดึง Catalog (รองรับทั้ง Cookie-only, Safari Private และ Bearer fallback)
      let authenticatedUser = user;
      if (!authenticatedUser) {
        const token = readRawStorage('lw365_token');
        const cachedUser = readRawStorage('lw365_user');
        const hasSession = readRawStorage('lw365_has_session') === '1';
        if (token || cachedUser || hasSession) {
          const userRes = await authApi.getMe().then(
            (value) => ({ status: 'fulfilled', value }),
            (reason) => ({ status: 'rejected', reason })
          );

          // Prevent stale mount getMe() from clobbering a newer login() or logout()
          if (authSeqRef.current !== seq) {
            return;
          }

          if (userRes.status === 'fulfilled' && userRes.value?.user) {
            authenticatedUser = userRes.value.user;
            setCurrentUser(authenticatedUser);
          } else {
            // หากเซสชันหมดอายุ/ไม่ถูกต้อง (401/403) ล้างสถานะ stale user ทันทีเพื่อป้องกันหน้า Admin/Member ค้าง
            const status = userRes.reason?.response?.status;
            if (status === 401 || status === 403) {
              removeStorage('lw365_token');
              removeStorage('lw365_user');
              removeStorage('lw365_leads');
              removeStorage('lw365_has_session');
              setCurrentUser(null);
              setLeads([]);
              setWishlist([]);
            }
          }
        }
      }
      if (authSeqRef.current !== seq) return;
      setSessionChecked(true);

      // 2. ดึงข้อมูลสาธารณะ (Plans, Posts, Products) + ข้อมูลส่วนตัว (Leads, Wishlist) แบบขนาน
      const [fetchedPlans, fetchedPosts, fetchedProducts, leadsRes, wishlistRes] =
        await Promise.allSettled([
          insurancePlansApi.getAll(),
          postsApi.getAll(),
          productsApi.getAll(),
          authenticatedUser ? leadsApi.getAll() : Promise.resolve(null),
          authenticatedUser ? wishlistApi.getAll() : Promise.resolve(null),
        ]);

      if (fetchedPlans.status === 'fulfilled' && Array.isArray(fetchedPlans.value)) {
        setInsurancePlans(fetchedPlans.value);
      }
      if (fetchedPosts.status === 'fulfilled' && Array.isArray(fetchedPosts.value)) {
        const normalizedPosts = fetchedPosts.value.map((p) => ({
          ...p,
          author:
            typeof p.author === 'object'
              ? p.author?.name || p.author?.username || 'ทีมที่ปรึกษา Living Wealth 365'
              : p.author || 'ทีมที่ปรึกษา Living Wealth 365',
          publishedAt:
            p.publishedAt ||
            (p.createdAt
              ? new Date(p.createdAt).toLocaleDateString('th-TH', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
              : 'ล่าสุด'),
        }));
        setPosts(normalizedPosts);
      }
      if (fetchedProducts.status === 'fulfilled' && Array.isArray(fetchedProducts.value)) {
        setProducts(fetchedProducts.value);
      }
      if (authenticatedUser && leadsRes.status === 'fulfilled' && Array.isArray(leadsRes.value)) {
        setLeads(leadsRes.value);
      }
      if (
        authenticatedUser &&
        wishlistRes.status === 'fulfilled' &&
        wishlistRes.value?.productIds
      ) {
        setWishlist(wishlistRes.value.productIds);
      }

      // Lazy offline fallback: only download 70kB mockData if live API fails on an empty cache
      const needsFallback =
        fetchedPlans.status !== 'fulfilled' ||
        fetchedPosts.status !== 'fulfilled' ||
        fetchedProducts.status !== 'fulfilled';
      if (needsFallback) {
        const mock = await loadMockData();
        if (fetchedPlans.status !== 'fulfilled') {
          setInsurancePlans((prev) => (prev.length ? prev : mock.INITIAL_INSURANCE_PLANS || []));
        }
        if (fetchedPosts.status !== 'fulfilled') {
          setPosts((prev) => (prev.length ? prev : mock.INITIAL_POSTS || []));
        }
        if (fetchedProducts.status !== 'fulfilled') {
          setProducts((prev) => (prev.length ? prev : mock.INITIAL_PRODUCTS || []));
        }
      }
    } catch (err) {
      console.warn('[Data Fetch Notice] ใช้ข้อมูลแคชในเบราว์เซอร์ชั่วคราว:', err.message);
    } finally {
      setSessionChecked(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      refreshData({ silent: true });
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshData]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'zen-light' ? 'zen-dark' : 'zen-light'));
  };

  // 🔐 Authentication Actions
  const login = async ({ identifier, password }) => {
    if (pendingLogoutRef.current) {
      await pendingLogoutRef.current;
    }
    authSeqRef.current += 1;
    const res = await authApi.login({ identifier, password });
    if (res.token) {
      writeRawStorage('lw365_token', res.token);
    }
    writeRawStorage('lw365_has_session', '1');
    setCurrentUser(res.user);
    setSessionChecked(true);
    await refreshData({ user: res.user });
    return res;
  };

  const register = async (userData) => {
    if (pendingLogoutRef.current) {
      await pendingLogoutRef.current;
    }
    authSeqRef.current += 1;
    const storedConsent = readStorage('lw365_cookie_consent_v1', null);
    const analyticsConsent = Boolean(storedConsent?.analytics);
    const res = await authApi.register({ ...userData, analyticsConsent });
    if (res.token) {
      writeRawStorage('lw365_token', res.token);
    }
    writeRawStorage('lw365_has_session', '1');
    setCurrentUser(res.user);
    setSessionChecked(true);
    await refreshData({ user: res.user });
    return res;
  };

  const logout = async () => {
    const seq = ++authSeqRef.current;
    const prevToken = readRawStorage('lw365_token');
    // Clear UI/local state immediately so logout feels instant even during Render cold start
    removeStorage('lw365_token');
    removeStorage('lw365_user');
    removeStorage('lw365_leads');
    removeStorage('lw365_has_session');
    setCurrentUser(null);
    setWishlist([]);
    setLeads([]);
    setSessionChecked(true);

    // Preserve Bearer header for Safari ITP cache eviction/audit log, and guard against immediate re-login race
    const config = prevToken ? { headers: { Authorization: `Bearer ${prevToken}` } } : undefined;
    const logoutPromise = authApi
      .logout(config)
      .catch(() => {})
      .finally(() => {
        if (pendingLogoutRef.current === logoutPromise) {
          pendingLogoutRef.current = null;
        }
        if (authSeqRef.current === seq) {
          refreshData({ silent: true });
        }
      });
    pendingLogoutRef.current = logoutPromise;
  };

  // 1-Click Fast Login Presets (สำหรับทดสอบในโหมด Dev เท่านั้น)
  const loginAsCustomer = async (customData) => {
    try {
      if (pendingLogoutRef.current) await pendingLogoutRef.current;
      authSeqRef.current += 1;
      const res = await authApi.demoSession('CUSTOMER');
      if (res?.token) {
        writeRawStorage('lw365_token', res.token);
      }
      const nextUser = res?.user ? (customData ? { ...res.user, ...customData } : res.user) : null;
      if (nextUser) setCurrentUser(nextUser);
      setSessionChecked(true);
      await refreshData({ user: nextUser });
      return res;
    } catch (err) {
      if (import.meta.env.PROD) throw err;
      const { MOCK_USERS } = await loadMockData();
      setCurrentUser(customData ? { ...MOCK_USERS.customer, ...customData } : MOCK_USERS.customer);
      setSessionChecked(true);
    }
  };

  const loginAsAdmin = async () => {
    try {
      if (pendingLogoutRef.current) await pendingLogoutRef.current;
      authSeqRef.current += 1;
      const res = await authApi.demoSession('ADMIN');
      if (res?.token) {
        writeRawStorage('lw365_token', res.token);
      }
      if (res?.user) {
        setCurrentUser(res.user);
      }
      setSessionChecked(true);
      await refreshData({ user: res?.user || null });
      return res;
    } catch (err) {
      if (import.meta.env.PROD) throw err;
      const { MOCK_USERS } = await loadMockData();
      setCurrentUser(MOCK_USERS.admin);
      setSessionChecked(true);
    }
  };

  const updateUser = async (updates) => {
    const res = await authApi.updateProfile(updates);
    if (res?.user) {
      setCurrentUser(res.user);
    }
    return res;
  };

  // 💖 Wishlist Actions
  const toggleWishlist = async (productId) => {
    setWishlist((prev) => {
      const isExist = prev.includes(productId);
      return isExist ? prev.filter((id) => id !== productId) : [...prev, productId];
    });

    if (currentUser) {
      try {
        await wishlistApi.toggle(productId);
      } catch (err) {
        console.error('Wishlist toggle error:', err);
      }
    }
  };

  // 🤝 Leads Actions
  const addLead = async (leadData) => {
    const serverLead = await leadsApi.create({
      name: leadData.name,
      phone: leadData.phone,
      interest: leadData.interest,
      preferredTime: leadData.preferredTime,
      notes: leadData.notes,
      ...(leadData.website ? { website: leadData.website } : {}),
    });
    if (serverLead?.id) {
      if (serverLead.id !== 'ignored') {
        setLeads((prev) => [serverLead, ...prev]);
      }
      return serverLead;
    }
    throw new Error('ไม่สามารถบันทึกคำขอได้ กรุณาลองใหม่อีกครั้ง');
  };

  const updateLeadStatus = async (leadId, newStatus, newNotes) => {
    const previousLeads = [...leads];
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              status: newStatus !== undefined ? newStatus : l.status,
              notes: newNotes !== undefined ? newNotes : l.notes,
            }
          : l
      )
    );

    try {
      await leadsApi.updateStatus(leadId, { status: newStatus, notes: newNotes });
    } catch (err) {
      setLeads(previousLeads);
      console.error('Update lead status error:', err);
      throw err;
    }
  };

  const deleteLead = async (leadId) => {
    const previousLeads = [...leads];
    setLeads((prev) => prev.filter((l) => l.id !== leadId));
    try {
      await leadsApi.delete(leadId);
    } catch (err) {
      setLeads(previousLeads);
      console.error('Delete lead error:', err);
      throw err;
    }
  };

  // 📋 Insurance Plans Actions (CRUD with Optimistic UI & Local Fallback)
  const addInsurancePlan = async (planData) => {
    const newPlan = {
      id: `plan-${Date.now()}`,
      slug: (planData.name || 'plan').toLowerCase().replace(/[^a-z0-9ก-๙]+/g, '-') + '-' + Date.now().toString().slice(-4),
      isActive: true,
      ...planData,
    };
    setInsurancePlans((prev) => [newPlan, ...prev]);

    try {
      const serverPlan = await insurancePlansApi.create(planData);
      if (serverPlan) {
        setInsurancePlans((prev) => prev.map((p) => (p.id === newPlan.id ? serverPlan : p)));
        return serverPlan;
      }
    } catch (err) {
      setInsurancePlans((prev) => prev.filter((p) => p.id !== newPlan.id));
      throw err;
    }
    return newPlan;
  };

  const updateInsurancePlan = async (planId, updates) => {
    const previousPlans = [...insurancePlans];
    let updatedPlan = null;
    setInsurancePlans((prev) =>
      prev.map((p) => {
        if (p.id === planId) {
          updatedPlan = { ...p, ...updates };
          return updatedPlan;
        }
        return p;
      })
    );

    try {
      const serverUpdated = await insurancePlansApi.update(planId, updates);
      if (serverUpdated) {
        setInsurancePlans((prev) => prev.map((p) => (p.id === planId ? serverUpdated : p)));
        return serverUpdated;
      }
    } catch (err) {
      setInsurancePlans(previousPlans);
      throw err;
    }
    return updatedPlan;
  };

  const deleteInsurancePlan = async (planId) => {
    await insurancePlansApi.delete(planId);
    setInsurancePlans((prev) => prev.filter((p) => p.id !== planId));
  };

  // 📰 Blog Posts Actions
  const addPost = async (postData) => {
    const newPost = {
      id: `post-${Date.now()}`,
      slug: postData.title.toLowerCase().replace(/[^a-z0-9ก-๙]+/g, '-'),
      author: currentUser?.name || 'ทีมงาน Living Wealth 365',
      publishedAt: new Date().toISOString().substring(0, 10),
      published: true,
      ...postData,
    };
    setPosts((prev) => [newPost, ...prev]);

    try {
      const serverPost = await postsApi.create(postData);
      if (serverPost) {
        setPosts((prev) => prev.map((p) => (p.id === newPost.id ? serverPost : p)));
        return serverPost;
      }
    } catch (err) {
      setPosts((prev) => prev.filter((p) => p.id !== newPost.id));
      throw err;
    }
    return newPost;
  };

  const updatePost = async (postId, updates) => {
    const previousPosts = [...posts];
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, ...updates } : p)));
    try {
      const serverPost = await postsApi.update(postId, updates);
      if (serverPost) {
        setPosts((prev) => prev.map((p) => (p.id === postId ? serverPost : p)));
      }
    } catch (err) {
      setPosts(previousPosts);
      throw err;
    }
  };

  const deletePost = async (postId) => {
    await postsApi.delete(postId);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  // 💎 Products Actions
  const addProduct = async (prodData) => {
    const newProd = {
      id: `prod-${Date.now()}`,
      isActive: true,
      ...prodData,
    };
    setProducts((prev) => [newProd, ...prev]);
    try {
      const serverProd = await productsApi.create(prodData);
      if (serverProd) {
        setProducts((prev) => prev.map((p) => (p.id === newProd.id ? serverProd : p)));
        return serverProd;
      }
    } catch (err) {
      setProducts((prev) => prev.filter((p) => p.id !== newProd.id));
      throw err;
    }
    return newProd;
  };

  const updateProduct = async (prodId, updates) => {
    const previousProducts = [...products];
    setProducts((prev) => prev.map((p) => (p.id === prodId ? { ...p, ...updates } : p)));
    try {
      const serverProd = await productsApi.update(prodId, updates);
      if (serverProd) {
        setProducts((prev) => prev.map((p) => (p.id === prodId ? serverProd : p)));
      }
    } catch (err) {
      setProducts(previousProducts);
      throw err;
    }
  };

  const deleteProduct = async (prodId) => {
    await productsApi.delete(prodId);
    setProducts((prev) => prev.filter((p) => p.id !== prodId));
  };

  const applySessionUpdate = useCallback((res) => {
    authSeqRef.current += 1;
    if (res?.token) {
      writeRawStorage('lw365_token', res.token);
    }
    if (res?.user) {
      setCurrentUser(res.user);
      writeStorage('lw365_user', res.user);
      writeRawStorage('lw365_has_session', '1');
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        theme,
        toggleTheme,
        currentUser,
        sessionChecked,
        loading,
        refreshData,
        applySessionUpdate,
        login,
        register,
        loginAsCustomer,
        loginAsAdmin,
        updateUser,
        logout,
        wishlist,
        toggleWishlist,
        leads,
        addLead,
        updateLeadStatus,
        deleteLead,
        insurancePlans,
        addInsurancePlan,
        updateInsurancePlan,
        deleteInsurancePlan,
        posts,
        addPost,
        updatePost,
        deletePost,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
