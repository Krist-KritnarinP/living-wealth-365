import { useEffect, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { SiteCustomizerProvider, useSiteCustomizer } from './context/SiteCustomizerContext';
import { CartProvider, useCart } from './context/CartContext';
import { CookieConsentProvider } from './context/CookieConsentContext';
import { useAnalyticsTracker } from './hooks/useAnalyticsTracker';
import { useScrollWarpFallback } from './hooks/useScrollWarpFallback';
import { ROUTES } from './constants/routes';

// Common Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import FeatureGate from './components/common/FeatureGate';
import AmbientBokeh from './components/common/AmbientBokeh';
import CookieConsentBanner from './components/common/CookieConsentBanner';
import { PageSkeleton, ArticleDetailSkeleton, DashboardSkeleton } from './components/common/Skeletons';

const RoleSwitcher = import.meta.env.DEV
  ? lazyWithRetry(() => import('./components/common/RoleSwitcher'))
  : () => null;

const VisualEditBar = lazyWithRetry(() => import('./components/common/VisualEditBar'));
const VisualEditModal = lazyWithRetry(() => import('./components/common/VisualEditModal'));
const SeasonalOverlay = lazyWithRetry(() => import('./components/common/SeasonalOverlay'));
const CartDrawer = lazyWithRetry(() => import('./components/common/CartDrawer'));

// 🏛️ The 7 Content Pillar Pages
import HomePage from './pages/public/HomePage';
const LifePage = lazyWithRetry(() => import('./pages/public/LifePage'));
const WealthPage = lazyWithRetry(() => import('./pages/public/WealthPage'));
const NonLifeInsurancePage = lazyWithRetry(() => import('./pages/public/NonLifeInsurancePage'));
const InsurancePlanDetailPage = lazyWithRetry(() => import('./pages/public/InsurancePlanDetailPage'));
const WellbeingPage = lazyWithRetry(() => import('./pages/public/WellbeingPage'));
const InnerLifePage = lazyWithRetry(() => import('./pages/public/InnerLifePage'));
const EarthEnergyPage = lazyWithRetry(() => import('./pages/public/EarthEnergyPage'));
const ProductDetailPage = lazyWithRetry(() => import('./pages/public/ProductDetailPage'));
const JournalPage = lazyWithRetry(() => import('./pages/public/JournalPage'));
const BlogDetailPage = lazyWithRetry(() => import('./pages/public/BlogDetailPage'));
const AboutPage = lazyWithRetry(() => import('./pages/public/AboutPage'));
const TaxPlanningPage = lazyWithRetry(() => import('./pages/public/TaxPlanningPage'));
const ToolsHubPage = lazyWithRetry(() => import('./pages/public/ToolsHubPage'));
const RetirementBudgetPage = lazyWithRetry(() => import('./pages/public/RetirementBudgetPage'));
const WorkshopsPage = lazyWithRetry(() => import('./pages/public/WorkshopsPage'));
const WorkshopDetailPage = lazyWithRetry(() => import('./pages/public/WorkshopDetailPage'));

// Auth, Legal & Utility Pages
const LoginPage = lazyWithRetry(() => import('./pages/public/LoginPage'));
const RegisterPage = lazyWithRetry(() => import('./pages/public/RegisterPage'));
const ForgotPasswordPage = lazyWithRetry(() => import('./pages/public/ForgotPasswordPage'));
const ResetPasswordPage = lazyWithRetry(() => import('./pages/public/ResetPasswordPage'));
const VerifyEmailPage = lazyWithRetry(() => import('./pages/public/VerifyEmailPage'));
const PrivacyPolicyPage = lazyWithRetry(() => import('./pages/public/PrivacyPolicyPage'));
const TermsOfServicePage = lazyWithRetry(() => import('./pages/public/TermsOfServicePage'));
const ThankYouPage = lazyWithRetry(() => import('./pages/public/ThankYouPage'));

// Customer Pages
const AccountDashboardPage = lazyWithRetry(() => import('./pages/account/AccountDashboardPage'));
const AccountHistoryPage = lazyWithRetry(() => import('./pages/account/AccountHistoryPage'));
const AccountWishlistPage = lazyWithRetry(() => import('./pages/account/AccountWishlistPage'));
const AccountCartPage = lazyWithRetry(() => import('./pages/account/AccountCartPage'));

// Admin Pages
const AdminDashboardPage = lazyWithRetry(() => import('./pages/admin/AdminDashboardPage'));
const AdminInsightsPage = lazyWithRetry(() => import('./pages/admin/AdminInsightsPage'));
const AdminSiteCustomizerPage = lazyWithRetry(() => import('./pages/admin/AdminSiteCustomizerPage'));
const AdminInsurancePage = lazyWithRetry(() => import('./pages/admin/AdminInsurancePage'));
const AdminBlogPage = lazyWithRetry(() => import('./pages/admin/AdminBlogPage'));
const AdminProductsPage = lazyWithRetry(() => import('./pages/admin/AdminProductsPage'));
const AdminWorkshopsPage = lazyWithRetry(() => import('./pages/admin/AdminWorkshopsPage'));
const AdminActivityLogPage = lazyWithRetry(() => import('./pages/admin/AdminActivityLogPage'));

const LoadingPreviewPage = lazyWithRetry(() => import('./pages/public/LoadingPreviewPage'));

// Suspense fallback that matches the layout of the page being loaded
function skeletonFor(pathname, isDashboard) {
  if (isDashboard) return <DashboardSkeleton />;
  if (/^\/(journal|blog)\/[^/]+/.test(pathname)) return <ArticleDetailSkeleton />;
  return <PageSkeleton />;
}

// Helper to scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

// Shell coordinator: Conditionally hides marketing Navbar & Footer inside CRM Dashboard
function AppShell() {
  const location = useLocation();
  const { currentUser } = useAuth();
  const { content } = useSiteCustomizer();
  const { isCartOpen } = useCart();
  useAnalyticsTracker();
  const isAdmin = currentUser?.role === 'ADMIN';
  const seasonalTheme = content?.seasonal?.theme;
  const hasSeasonalOverlay = Boolean(seasonalTheme && seasonalTheme !== 'NONE');
  const isDashboard =
    location.pathname.startsWith('/account') ||
    location.pathname.startsWith('/admin');
  const isAuthPage =
    location.pathname === ROUTES.LOGIN ||
    location.pathname === ROUTES.REGISTER ||
    location.pathname === ROUTES.FORGOT_PASSWORD ||
    location.pathname === ROUTES.RESET_PASSWORD ||
    location.pathname === ROUTES.VERIFY_EMAIL;
  const enablePublicWarp = !isDashboard && !isAuthPage;

  useScrollWarpFallback(location.pathname, enablePublicWarp);
  const ViewportTag = isDashboard ? 'div' : 'main';

  return (
    <div className="min-h-screen w-full flex flex-col bg-base-100 text-base-content antialiased selection:bg-secondary/30 selection:text-secondary relative">
      {/* Unified Apple Liquid Glass Ambient Bokeh across Public, Customer Account & Admin */}
      <AmbientBokeh />
      {!isDashboard && hasSeasonalOverlay && (
        <Suspense fallback={null}>
          <SeasonalOverlay />
        </Suspense>
      )}

      {/* Show marketing navbar only on public pages */}
      {!isDashboard && <Navbar />}

      {/* Main Viewport Content (DashboardLayout renders its own semantic <main>) */}
      <ViewportTag className={`flex-1 w-full relative z-10 ${enablePublicWarp ? 'public-warp-flow' : ''}`}>
        <Suspense fallback={skeletonFor(location.pathname, isDashboard)}>
          <Routes>
          {/* 🏛️ 1. The 7 Pillar Public Routes */}
          <Route path={ROUTES.HOME} element={<HomePage />} />
          <Route path={ROUTES.LIFE} element={<FeatureGate featureKey="lifeMapEnabled"><LifePage /></FeatureGate>} />
          <Route path={ROUTES.WEALTH} element={<FeatureGate featureKey="wealthEnabled"><WealthPage /></FeatureGate>} />
          <Route path="/wealth/plan/:slug" element={<FeatureGate featureKey="wealthEnabled"><InsurancePlanDetailPage /></FeatureGate>} />
          <Route path={ROUTES.NON_LIFE} element={<FeatureGate featureKey="nonLifeEnabled"><NonLifeInsurancePage /></FeatureGate>} />
          <Route path="/non-life/plan/:slug" element={<FeatureGate featureKey="nonLifeEnabled"><InsurancePlanDetailPage /></FeatureGate>} />
          <Route path={ROUTES.WELLBEING} element={<FeatureGate featureKey="wellbeingEnabled"><WellbeingPage /></FeatureGate>} />
          <Route path={ROUTES.INNER_LIFE} element={<FeatureGate featureKey="wellbeingEnabled"><InnerLifePage /></FeatureGate>} />
          <Route path={ROUTES.EARTH_ENERGY} element={<FeatureGate featureKey="earthEnergyEnabled"><EarthEnergyPage /></FeatureGate>} />
          <Route path="/earth-energy/product/:id" element={<FeatureGate featureKey="earthEnergyEnabled"><ProductDetailPage /></FeatureGate>} />
          <Route path="/product/:id" element={<FeatureGate featureKey="earthEnergyEnabled"><ProductDetailPage /></FeatureGate>} />
          <Route path={ROUTES.JOURNAL} element={<FeatureGate featureKey="journalEnabled"><JournalPage /></FeatureGate>} />
          <Route path="/journal/:slug" element={<FeatureGate featureKey="journalEnabled"><BlogDetailPage /></FeatureGate>} />
          <Route path={ROUTES.ABOUT} element={<FeatureGate featureKey="aboutEnabled"><AboutPage /></FeatureGate>} />
          <Route path={ROUTES.TAX} element={<FeatureGate featureKey="taxToolEnabled"><TaxPlanningPage /></FeatureGate>} />
          <Route path={ROUTES.TOOLS} element={<FeatureGate featureKey="toolsEnabled"><ToolsHubPage /></FeatureGate>} />
          <Route path={ROUTES.TOOL_RETIREMENT_BUDGET} element={<FeatureGate featureKey="retirementToolEnabled"><RetirementBudgetPage /></FeatureGate>} />
          <Route path={ROUTES.WORKSHOPS} element={<FeatureGate featureKey="workshopsEnabled"><WorkshopsPage /></FeatureGate>} />
          <Route path="/workshops/:slug" element={<FeatureGate featureKey="workshopsEnabled"><WorkshopDetailPage /></FeatureGate>} />
          <Route path="/preview/loading" element={<LoadingPreviewPage />} />

          {/* 🔄 Backwards Compatibility & Shortlinks */}
          <Route path="/insurance/life" element={<Navigate to="/wealth?tab=protection" replace />} />
          <Route path="/insurance/non-life" element={<Navigate to={ROUTES.NON_LIFE} replace />} />
          <Route path="/mutelu" element={<Navigate to="/earth-energy" replace />} />
          <Route path="/blog" element={<Navigate to="/journal" replace />} />
          <Route path="/blog/:slug" element={<FeatureGate featureKey="journalEnabled"><BlogDetailPage /></FeatureGate>} />
          <Route path="/tax-calculator" element={<Navigate to={ROUTES.TAX} replace />} />
          <Route path="/tax-planning" element={<Navigate to={ROUTES.TAX} replace />} />

          {/* 🔑 Auth, Legal & Utility */}
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
          <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmailPage />} />
          <Route path={ROUTES.PRIVACY} element={<PrivacyPolicyPage />} />
          <Route path={ROUTES.TERMS} element={<TermsOfServicePage />} />
          <Route path={ROUTES.THANK_YOU} element={<ThankYouPage />} />

          {/* 👤 2. Customer Routes (Role: CUSTOMER) */}
          <Route
            path={ROUTES.ACCOUNT}
            element={
              <ProtectedRoute requiredRole="CUSTOMER">
                <AccountDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ACCOUNT_HISTORY}
            element={
              <ProtectedRoute requiredRole="CUSTOMER">
                <AccountHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ACCOUNT_WISHLIST}
            element={
              <ProtectedRoute requiredRole="CUSTOMER">
                <FeatureGate featureKey="earthEnergyEnabled">
                  <AccountWishlistPage />
                </FeatureGate>
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ACCOUNT_CART}
            element={
              <ProtectedRoute requiredRole="CUSTOMER">
                <FeatureGate featureKey="earthEnergyEnabled">
                  <AccountCartPage />
                </FeatureGate>
              </ProtectedRoute>
            }
          />

          {/* 🔒 3. Admin Routes (Role: ADMIN) */}
          <Route
            path={ROUTES.ADMIN}
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_DASHBOARD}
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_INSIGHTS}
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminInsightsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_CUSTOMIZER}
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminSiteCustomizerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_BLOG}
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminBlogPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_PRODUCTS}
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_WORKSHOPS}
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminWorkshopsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_INSURANCE}
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminInsurancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_ACTIVITY_LOG}
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminActivityLogPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback to Home */}
          <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
          </Routes>
        </Suspense>
      </ViewportTag>

      {/* Show marketing footer & PDPA cookie banner on public pages */}
      {!isDashboard && <Footer />}
      <CookieConsentBanner />

      {/* Shopping Cart Slide-Over Drawer (lazy-loaded on first open) */}
      {isCartOpen && (
        <Suspense fallback={null}>
          <CartDrawer />
        </Suspense>
      )}

      {/* Floating Visual Customizer Toolbar & Modal (lazy-loaded for Admin only) */}
      {isAdmin && (
        <Suspense fallback={null}>
          <VisualEditBar />
          <VisualEditModal />
        </Suspense>
      )}

      {/* Floating Demo Role Switcher Toolbar (dev only) */}
      {import.meta.env.DEV && (
        <Suspense fallback={null}>
          <RoleSwitcher />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <ToastProvider>
          <CookieConsentProvider>
            <SiteCustomizerProvider>
              <CartProvider>
                <BrowserRouter>
                  <ScrollToTop />
                  <AppShell />
                </BrowserRouter>
              </CartProvider>
            </SiteCustomizerProvider>
          </CookieConsentProvider>
        </ToastProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}
