import axios from 'axios';

const DEFAULT_API_BASE = import.meta.env.PROD
  ? 'https://living-wealth-365-backend.onrender.com/api'
  : 'http://localhost:5001/api';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || DEFAULT_API_BASE,
  timeout: 15000,
  withCredentials: true, // รองรับ HttpOnly Secure Cookie
});

function safeGetStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota/private-mode errors
  }
}

function safeRemoveStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function notifySessionExpired() {
  safeRemoveStorage('lw365_token');
  safeRemoveStorage('lw365_user');
  safeRemoveStorage('lw365_has_session');
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('lw365:session-expired'));
  }
}

// Interceptor สำหรับใส่ JWT Token อัตโนมัติในทุก Request (Fallback เมื่อ 3rd-party cookie ถูกบล็อก)
api.interceptors.request.use((config) => {
  const token = safeGetStorage('lw365_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: ต่ออายุ Token อัตโนมัติผ่าน HttpOnly Refresh Cookie เมื่อ Access Token หมดอายุ
let refreshPromise = null;
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalReq = error.config;
    if (error.response?.status === 401 && error.response?.data?.code === 'SESSION_REVOKED') {
      notifySessionExpired();
      return Promise.reject(error);
    }
    const isExpired =
      error.response?.status === 401 &&
      error.response?.data?.code === 'TOKEN_EXPIRED' &&
      !originalReq?._retry &&
      !String(originalReq?.url || '').includes('/auth/refresh');

    if (isExpired) {
      originalReq._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = api
            .post('/auth/refresh')
            .then((res) => {
              if (res.data?.token) {
                safeSetStorage('lw365_token', res.data.token);
              } else {
                // Cookie-only refresh succeeded: clear stale Bearer so retry relies on fresh HttpOnly cookie
                safeRemoveStorage('lw365_token');
              }
              return res.data;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const refreshed = await refreshPromise;
        if (refreshed?.token) {
          originalReq.headers.Authorization = `Bearer ${refreshed.token}`;
        } else if (originalReq.headers) {
          delete originalReq.headers.Authorization;
        }
        return api(originalReq);
      } catch (refreshErr) {
        notifySessionExpired();
        return Promise.reject(refreshErr);
      }
    }
    return Promise.reject(error);
  }
);

// Health check
export const fetchHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

// 🔐 Authentication APIs
export const authApi = {
  register: (data) => api.post('/auth/register', data).then((res) => res.data),
  login: (data) => api.post('/auth/login', data).then((res) => res.data),
  refresh: () => api.post('/auth/refresh').then((res) => res.data),
  demoSession: (targetRole) => api.post('/auth/demo-session', { targetRole }).then((res) => res.data),
  getMe: () => api.get('/auth/me').then((res) => res.data),
  updateProfile: (data) => api.patch('/auth/profile', data).then((res) => res.data),
  updateConsent: (analyticsConsent) =>
    api.put('/auth/consent', { analyticsConsent, consentVersion: 'PDPA-2562-v1' }).then((res) => res.data),
  exportMyData: () => api.get('/auth/export-my-data').then((res) => res.data),
  deleteMyAccount: (password) => api.delete('/auth/me', { data: { password } }).then((res) => res.data),
  changePassword: (data) => api.post('/auth/change-password', data).then((res) => res.data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((res) => res.data),
  resetPassword: (token, newPassword) =>
    api.post('/auth/reset-password', { token, newPassword }).then((res) => res.data),
  sendVerification: () => api.post('/auth/send-verification').then((res) => res.data),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }).then((res) => res.data),
  logout: (config) => api.post('/auth/logout', null, config).then((res) => res.data),
};

// 📊 Lean Analytics & Admin Insights APIs (PDPA-Compliant)
export const analyticsApi = {
  collectUrl: () => `${api.defaults.baseURL}/analytics/collect`,
  collect: (payload) => api.post('/analytics/collect', payload).catch(() => null),
};

export const adminInsightsApi = {
  getOverview: (range = '30d') =>
    api.get('/admin/insights/overview', { params: { range } }).then((res) => res.data),
  getMembers: (params = {}) =>
    api.get('/admin/insights/members', { params }).then((res) => res.data),
  revealPii: (memberId, password, reason) =>
    api.post(`/admin/insights/members/${memberId}/reveal-pii`, { password, reason }).then((res) => res.data),
  toggleSuspend: (memberId, isSuspended) =>
    api.patch(`/admin/insights/members/${memberId}/suspend`, { isSuspended }).then((res) => res.data),
  getMemberTimeline: (memberId) =>
    api.get(`/admin/insights/members/${memberId}/timeline`).then((res) => res.data),
  getSecurityLogs: () =>
    api.get('/admin/insights/security-logs').then((res) => res.data),
  downloadBoardCsv: (range = '30d') =>
    api
      .get('/admin/insights/export-board-csv', { params: { range }, responseType: 'blob' })
      .then((res) => res.data),
};

// 🧠 Big Five Personality Assessment APIs (Hybrid: Anonymous Stat + Member Cross-Device Save)
export const personalityApi = {
  recordAnonymousStat: (mode, archetypeKey) =>
    api.post('/personality/anonymous-stat', { mode, archetypeKey }).catch(() => null),
  getMyHistory: () => api.get('/personality/my').then((res) => res.data.assessments),
  saveAssessment: (payload) => api.post('/personality/save', payload).then((res) => res.data),
  deleteAssessment: (id) => api.delete(`/personality/${id}`).then((res) => res.data),
};

// 📋 Insurance Plans APIs (แผนประกันภัยและการเงิน)
export const insurancePlansApi = {
  getAll: (params) => api.get('/insurance-plans', { params }).then((res) => res.data.plans),
  getBySlug: (slug) => api.get(`/insurance-plans/${slug}`).then((res) => res.data.plan),
  create: (data) => api.post('/insurance-plans', data).then((res) => res.data.plan),
  update: (id, data) => api.patch(`/insurance-plans/${id}`, data).then((res) => res.data.plan),
  delete: (id) => api.delete(`/insurance-plans/${id}`).then((res) => res.data),
};

// 🤝 Leads APIs
export const leadsApi = {
  create: (data) => api.post('/leads', data).then((res) => res.data.lead),
  getAll: (params) => api.get('/leads', { params }).then((res) => res.data.leads),
  updateStatus: (id, data) => api.patch(`/leads/${id}`, data).then((res) => res.data.lead),
  delete: (id) => api.delete(`/leads/${id}`).then((res) => res.data),
};

// 📰 Blog Posts APIs
export const postsApi = {
  getAll: () => api.get('/posts').then((res) => res.data.posts),
  getBySlug: (slug) => api.get(`/posts/${slug}`).then((res) => res.data.post),
  create: (data) => api.post('/posts', data).then((res) => res.data.post),
  update: (id, data) => api.patch(`/posts/${id}`, data).then((res) => res.data.post),
  delete: (id) => api.delete(`/posts/${id}`).then((res) => res.data),
};

// 💎 Products / Mu-Tae-Lu APIs
export const productsApi = {
  getAll: () => api.get('/products').then((res) => res.data.products),
  getById: (id) => api.get(`/products/${id}`).then((res) => res.data.product),
  create: (data) => api.post('/products', data).then((res) => res.data.product),
  update: (id, data) => api.patch(`/products/${id}`, data).then((res) => res.data.product),
  delete: (id) => api.delete(`/products/${id}`).then((res) => res.data),
};

// 💖 Wishlist APIs
export const wishlistApi = {
  getAll: () => api.get('/wishlist').then((res) => res.data),
  toggle: (productId) => api.post(`/wishlist/${productId}`).then((res) => res.data),
  delete: (productId) => api.delete(`/wishlist/${productId}`).then((res) => res.data),
};

// 🎓 Workshops & Feedbacks APIs
export const workshopsApi = {
  getAll: (params) => api.get('/workshops', { params }).then((res) => res.data.workshops),
  getBySlug: (slug) => api.get(`/workshops/${slug}`).then((res) => res.data.workshop),
  create: (data) => api.post('/workshops', data).then((res) => res.data.workshop),
  update: (id, data) => api.patch(`/workshops/${id}`, data).then((res) => res.data.workshop),
  delete: (id) => api.delete(`/workshops/${id}`).then((res) => res.data),
  getFeedbacks: (params) => api.get('/workshops/feedbacks', { params }).then((res) => res.data.feedbacks),
  submitFeedback: (data) => api.post('/workshops/feedbacks', data).then((res) => res.data),
  updateFeedback: (id, data) => api.patch(`/workshops/feedbacks/${id}`, data).then((res) => res.data.feedback),
  deleteFeedback: (id) => api.delete(`/workshops/feedbacks/${id}`).then((res) => res.data),
};

// 📊 LW365 Financial Tools — Retirement Budget & Planner APIs (PDPA Consent Required)
export const retirementPlansApi = {
  submit: (data) => api.post('/retirement-plans', data).then((res) => res.data),
  getAll: (status) =>
    api
      .get('/retirement-plans', { params: status ? { status } : {} })
      .then((res) => res.data.submissions),
  update: (id, data) =>
    api.patch(`/retirement-plans/${id}`, data).then((res) => res.data.submission),
  delete: (id) => api.delete(`/retirement-plans/${id}`).then((res) => res.data),
};

// 📂 File Upload APIs (Images & PDFs)
export const uploadApi = {
  uploadFile: (file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);

    return api
      .post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percent);
          }
        },
      })
      .then((res) => res.data);
  },
  deleteFile: (filenameOrUrl) => {
    if (!filenameOrUrl) return Promise.resolve();
    // Preserve R2 subfolder key (e.g. retirement-series/LW365_RP_EP01.webp) while stripping #lwframe and ?query
    const cleaned = String(filenameOrUrl).split('#')[0].split('?')[0].trim();
    let key = cleaned;
    if (/^https?:\/\//i.test(cleaned)) {
      try {
        key = new URL(cleaned).pathname.replace(/^\/+/, '');
      } catch {
        key = cleaned.split('/').pop();
      }
    } else {
      key = cleaned.replace(/^\/+uploads\/+/, '').replace(/^\/+/, '');
    }
    return api.delete('/upload', { params: { key } }).then((res) => res.data);
  },
  getStorageStats: () => api.get('/upload/storage').then((res) => res.data),
};

// 🎨 Site Customizer & Seasonal Theme APIs (Global DB Config)
export const siteConfigApi = {
  get: () => api.get('/site-config').then((res) => res.data),
  update: (content) => api.put('/site-config', { content }).then((res) => res.data),
  reset: () => api.delete('/site-config').then((res) => res.data),
};

// 🛒 Database-Synced Cart APIs (Per-User Cross-Device Sync)
export const cartApi = {
  get: () => api.get('/cart').then((res) => res.data.items),
  merge: (items) => api.post('/cart/merge', { items }).then((res) => res.data.items),
  addItem: (productId, quantity = 1) =>
    api.post('/cart/items', { productId, quantity }).then((res) => res.data.items),
  updateItem: (productId, quantity) =>
    api.patch(`/cart/items/${productId}`, { quantity }).then((res) => res.data.items),
  removeItem: (productId) =>
    api.delete(`/cart/items/${productId}`).then((res) => res.data.items),
  clear: () => api.delete('/cart').then((res) => res.data.items),
};

// 📦 Orders & Inventory Lifecycle APIs (RESERVED -> SOLD / CANCELLED / RETURNED)
export const ordersApi = {
  create: (data) => api.post('/orders', data).then((res) => res.data),
  getAll: (status) =>
    api
      .get('/orders', { params: status && status !== 'ALL' ? { status } : {} })
      .then((res) => res.data.orders),
  updateStatus: (id, status, notes) =>
    api
      .patch(`/orders/${id}/status`, { status, ...(notes !== undefined ? { notes } : {}) })
      .then((res) => res.data),
};

// 📜 Admin Activity Audit Trail APIs (Cross-Device DB Persistence)
export const activityLogsApi = {
  getAll: () => api.get('/activity-logs').then((res) => res.data.logs),
  create: (data) => api.post('/activity-logs', data).then((res) => res.data.log),
  clear: () => api.delete('/activity-logs').then((res) => res.data),
};

// 🔗 Helper for resolving relative asset URLs
export const resolveAssetUrl = (url, fallback = '') => {
  if (!url) return fallback;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  // Frontend static assets served directly by Vite / Vercel public directory
  if (
    url.startsWith('/images/') ||
    url.startsWith('/assets/') ||
    url.startsWith('/icons/') ||
    url.startsWith('/favicon')
  ) {
    return url;
  }
  const serverBase =
    import.meta.env.VITE_SERVER_URL ||
    (import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
      : DEFAULT_API_BASE.replace(/\/api\/?$/, ''));
  return `${serverBase}${url.startsWith('/') ? '' : '/'}${url}`;
};

