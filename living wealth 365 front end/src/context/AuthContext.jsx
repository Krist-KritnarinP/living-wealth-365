import { createContext, useContext, useState, useEffect, useCallback } from 'react';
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

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Theme state
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('lw365_theme') || 'zen-light';
  });

  // Current user state (Guest by default, or loaded from localStorage)
  const [currentUser, setCurrentUser] = useState(() => readStorage('lw365_user', null));

  // Data states (v3 cache key refreshes catalog cleanly with AIA PA & 6 categories)
  const [insurancePlans, setInsurancePlans] = useState(() => {
    localStorage.removeItem('lw365_plans');
    localStorage.removeItem('lw365_plans_v2');
    return readStorage('lw365_plans_v3', []);
  });
  const [posts, setPosts] = useState(() => {
    localStorage.removeItem('lw365_posts');
    localStorage.removeItem('lw365_posts_v2');
    return readStorage('lw365_posts_v3', []);
  });
  const [products, setProducts] = useState(() => readStorage('lw365_products', []));
  const [leads, setLeads] = useState(() => {
    localStorage.removeItem('lw365_leads');
    return [];
  });
  const [wishlist, setWishlist] = useState(() => readStorage('lw365_wishlist', []));

  const [loading, setLoading] = useState(true);

  // Sync theme to document html
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('lw365_theme', theme);
  }, [theme]);

  // Persist user and token
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('lw365_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('lw365_user');
      localStorage.removeItem('lw365_token');
    }
  }, [currentUser]);

  // Persist wishlist
  useEffect(() => {
    localStorage.setItem('lw365_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Persist posts
  useEffect(() => {
    localStorage.setItem('lw365_posts_v3', JSON.stringify(posts));
  }, [posts]);

  // Persist products
  useEffect(() => {
    localStorage.setItem('lw365_products', JSON.stringify(products));
  }, [products]);

  // Persist insurance plans
  useEffect(() => {
    localStorage.setItem('lw365_plans_v3', JSON.stringify(insurancePlans));
  }, [insurancePlans]);

  // 🔄 ดึงข้อมูล Live จาก Backend API
  const refreshData = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);

      // 1. หากมี Token หรือแคช User เดิม ตรวจสอบเซสชันจริงและต่ออายุ Token ก่อนดึง Catalog
      // เพื่อให้ Admin เห็นฉบับร่างทันทีแม้ Access Token เพิ่งหมดอายุ
      let authenticatedUser = null;
      const token = localStorage.getItem('lw365_token');
      const cachedUser = localStorage.getItem('lw365_user');
      if (token || cachedUser) {
        const userRes = await authApi.getMe().then(
          (value) => ({ status: 'fulfilled', value }),
          (reason) => ({ status: 'rejected', reason })
        );

        if (userRes.status === 'fulfilled' && userRes.value?.user) {
          authenticatedUser = userRes.value.user;
          setCurrentUser(authenticatedUser);
        } else {
          // หากเซสชันหมดอายุ/ไม่ถูกต้อง (401/403) ล้างสถานะ stale user ทันทีเพื่อป้องกันหน้า Admin/Member ค้าง
          const status = userRes.reason?.response?.status;
          if (status === 401 || status === 403) {
            localStorage.removeItem('lw365_token');
            localStorage.removeItem('lw365_user');
            localStorage.removeItem('lw365_leads');
            setCurrentUser(null);
            setLeads([]);
            setWishlist([]);
          }
        }
      }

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
    const res = await authApi.login({ identifier, password });
    if (res.token) {
      localStorage.setItem('lw365_token', res.token);
    }
    setCurrentUser(res.user);
    await refreshData();
    return res;
  };

  const register = async (userData) => {
    const storedConsent = readStorage('lw365_cookie_consent_v1', null);
    const analyticsConsent = Boolean(storedConsent?.analytics);
    const res = await authApi.register({ ...userData, analyticsConsent });
    if (res.token) {
      localStorage.setItem('lw365_token', res.token);
    }
    setCurrentUser(res.user);
    await refreshData();
    return res;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('lw365_token');
      localStorage.removeItem('lw365_user');
      localStorage.removeItem('lw365_leads');
      setCurrentUser(null);
      setWishlist([]);
      setLeads([]);
      // Re-fetch public-only catalog so admin drafts/inactive items are cleared from localStorage
      refreshData();
    }
  };

  // 1-Click Fast Login Presets (สำหรับทดสอบในโหมด Dev เท่านั้น)
  const loginAsCustomer = async (customData) => {
    try {
      const res = await authApi.demoSession('CUSTOMER');
      if (res?.token) {
        localStorage.setItem('lw365_token', res.token);
      }
      if (res?.user) {
        setCurrentUser(customData ? { ...res.user, ...customData } : res.user);
      }
      await refreshData();
      return res;
    } catch (err) {
      if (import.meta.env.PROD) throw err;
      const { MOCK_USERS } = await loadMockData();
      setCurrentUser(customData ? { ...MOCK_USERS.customer, ...customData } : MOCK_USERS.customer);
    }
  };

  const loginAsAdmin = async () => {
    try {
      const res = await authApi.demoSession('ADMIN');
      if (res?.token) {
        localStorage.setItem('lw365_token', res.token);
      }
      if (res?.user) {
        setCurrentUser(res.user);
      }
      await refreshData();
      return res;
    } catch (err) {
      if (import.meta.env.PROD) throw err;
      const { MOCK_USERS } = await loadMockData();
      setCurrentUser(MOCK_USERS.admin);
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
    });
    if (serverLead?.id) {
      setLeads((prev) => [serverLead, ...prev]);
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

  return (
    <AuthContext.Provider
      value={{
        theme,
        toggleTheme,
        currentUser,
        loading,
        refreshData,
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
