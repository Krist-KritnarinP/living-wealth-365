import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Users,
  FileText,
  Package,
  Heart,
  User,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Globe,
  Sun,
  Moon,
  ExternalLink,
  Menu,
  X,
  ShieldCheck,
  Sliders,
  History,
  ShoppingBag,
  Presentation,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { readRawStorage, writeRawStorage } from '../../utils/safeStorage';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { isFeatureEnabled } from '../../constants/siteCustomizerDefaults';
import { ROUTES } from '../../constants/routes';
import BrandLogo from './BrandLogo';
import StorageUsageCard from '../admin/StorageUsageCard';

export default function DashboardLayout({ children, type = 'customer' }) {
  const { currentUser, logout, theme, toggleTheme, wishlist, leads, posts, products, insurancePlans = [] } = useAuth();
  const { cartCount } = useCart();
  const { language, toggleLanguage, t } = useLanguage();
  const { showToast } = useToast();
  const { content } = useSiteCustomizer();
  const earthEnergyEnabled = isFeatureEnabled(content, 'earthEnergyEnabled');
  const location = useLocation();
  const navigate = useNavigate();

  // Sidebar collapse state (persisted across sessions)
  const [collapsed, setCollapsed] = useState(() => {
    return readRawStorage('lw365_sidebar_collapsed') === 'true';
  });

  // Mobile drawer open state (auto-closes on route change without effect)
  const [mobileDrawerOpenPath, setMobileDrawerOpenPath] = useState(null);
  const mobileDrawerOpen = mobileDrawerOpenPath === location.pathname;
  const setMobileDrawerOpen = (open) => {
    setMobileDrawerOpenPath(open ? location.pathname : null);
  };

  useEffect(() => {
    writeRawStorage('lw365_sidebar_collapsed', collapsed ? 'true' : 'false');
  }, [collapsed]);

  // Close mobile drawer on Escape; support Cmd/Ctrl+B for desktop sidebar toggle

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileDrawerOpen) {
        setMobileDrawerOpenPath(null);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        const target = e.target;
        const isEditable =
          target &&
          (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);
        if (isEditable) return;
        e.preventDefault();
        setCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen]);

  const handleLogout = () => {
    logout();
    showToast(t('logoutSuccess'), 'info');
    navigate(ROUTES.HOME);
  };

  const myLeadsCount = leads.filter(
    (l) => l.userId === currentUser?.id || l.phone === currentUser?.phone
  ).length;

  const newLeadsCount = leads.filter((l) => l.status === 'NEW').length;

  // Concise, scannable navigation items — zero parenthetical clutter, zero decorative pill tags
  const customerNav = [
    {
      title: language === 'th' ? 'ข้อมูลส่วนตัว' : 'Profile Overview',
      path: ROUTES.ACCOUNT,
      icon: User,
      count: null,
    },
    {
      title: language === 'th' ? 'ประวัติการปรึกษา' : 'Consultation History',
      path: ROUTES.ACCOUNT_HISTORY,
      icon: FileText,
      count: myLeadsCount > 0 ? myLeadsCount : null,
    },
    ...(earthEnergyEnabled
      ? [
          {
            title: language === 'th' ? 'รายการที่บันทึกไว้' : 'Saved Wishlist',
            path: ROUTES.ACCOUNT_WISHLIST,
            icon: Heart,
            count: wishlist.length > 0 ? wishlist.length : null,
          },
          {
            title: language === 'th' ? 'ตะกร้าสินค้า' : 'Shopping Bag',
            path: ROUTES.ACCOUNT_CART,
            icon: ShoppingBag,
            count: cartCount > 0 ? cartCount : null,
          },
        ]
      : []),
  ];

  const adminNav = [
    {
      title: language === 'th' ? 'ข้อมูลเชิงลึก & สมาชิก' : 'Insights & Members',
      path: ROUTES.ADMIN_INSIGHTS,
      icon: BarChart3,
      count: null,
    },
    {
      title: language === 'th' ? 'จัดการ Leads' : 'Leads Pipeline',
      path: ROUTES.ADMIN_DASHBOARD,
      icon: Users,
      count: newLeadsCount > 0 ? newLeadsCount : null,
      highlightCount: newLeadsCount > 0,
    },
    {
      title: language === 'th' ? 'จัดการแผนประกัน' : 'Insurance Plans',
      path: ROUTES.ADMIN_INSURANCE,
      icon: ShieldCheck,
      count: insurancePlans.length > 0 ? insurancePlans.length : null,
    },
    {
      title: language === 'th' ? 'บทความ & วารสาร' : 'Journal & Notes',
      path: ROUTES.ADMIN_BLOG,
      icon: FileText,
      count: posts.length > 0 ? posts.length : null,
    },
    {
      title: language === 'th' ? 'แร่ธาตุ & คริสตัล' : 'Minerals & Crystals',
      path: ROUTES.ADMIN_PRODUCTS,
      icon: Package,
      count: products.length > 0 ? products.length : null,
    },
    {
      title: language === 'th' ? 'จัดการเวิร์กชอป' : 'Workshops',
      path: ROUTES.ADMIN_WORKSHOPS,
      icon: Presentation,
      count: null,
    },
    {
      title: language === 'th' ? 'ปรับแต่งหน้าเว็บ' : 'Site Customizer',
      path: ROUTES.ADMIN_CUSTOMIZER,
      icon: Sliders,
      count: null,
    },
    {
      title: language === 'th' ? 'ประวัติการทำงาน' : 'Activity Log',
      path: ROUTES.ADMIN_ACTIVITY_LOG,
      icon: History,
      count: null,
    },
  ];

  const currentNav = type === 'admin' ? adminNav : customerNav;
  const isActive = (path) => location.pathname === path;
  const activeNavItem = currentNav.find((item) => isActive(item.path));

  return (
    <div className="min-h-screen w-full flex bg-transparent text-base-content antialiased relative z-10">
      {/* 1. DESKTOP COLLAPSIBLE LIQUID GLASS SIDEBAR */}
      <aside
        aria-label={type === 'admin' ? 'เมนูจัดการระบบหลังบ้าน' : 'เมนูบัญชีสมาชิก'}
        className={`hidden lg:flex flex-col border-r border-base-300/60 liquid-glass-solid rounded-none sticky top-0 h-screen transition-[width] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] z-30 shrink-0 ${
          collapsed ? 'w-[76px]' : 'w-[272px] xl:w-[288px]'
        }`}
      >
        {/* Sidebar Brand Header */}
        {collapsed ? (
          <div className="py-3.5 px-2 flex flex-col items-center justify-center border-b border-base-300/50 gap-2.5">
            <Link
              to={ROUTES.HOME}
              className="flex items-center justify-center p-1 hover:scale-105 transition-transform"
              title="Living Wealth 365"
            >
              <BrandLogo collapsed={true} size="sm" />
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="btn btn-ghost btn-square btn-sm rounded-xl hover:bg-primary/10 text-base-content/75 hover:text-primary"
              title={language === 'th' ? 'ขยายแถบเมนู (⌘B)' : 'Expand sidebar (⌘B)'}
              aria-label={language === 'th' ? 'ขยายแถบเมนู' : 'Expand sidebar'}
              aria-expanded={false}
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="px-4 py-3.5 flex items-center justify-between gap-2 border-b border-base-300/50 min-h-[72px]">
            <Link to={ROUTES.HOME} className="flex items-center gap-2.5 min-w-0 flex-1 group">
              <BrandLogo
                collapsed={true}
                size="sm"
                className="shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col leading-tight min-w-0">
                <span className="font-extrabold text-primary text-base tracking-tight whitespace-nowrap notranslate" translate="no">
                  Living Wealth <span className="text-secondary notranslate" translate="no">365</span>
                </span>
                <span className="text-xs font-medium text-base-content/65">
                  {type === 'admin' ? 'Advisor Workspace' : 'Member Portal'}
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="btn btn-ghost btn-square btn-sm rounded-xl hover:bg-primary/10 shrink-0 text-base-content/70 hover:text-primary"
              title={language === 'th' ? 'พับเก็บแถบเมนู (⌘B)' : 'Collapse sidebar (⌘B)'}
              aria-label={language === 'th' ? 'พับเก็บแถบเมนู' : 'Collapse sidebar'}
              aria-expanded={true}
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Sidebar Navigation Menu — Full-legibility labels, zero truncation */}
        <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
          {currentNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 rounded-2xl text-[15px] leading-snug transition-[background-color,color,transform] duration-150 group relative min-h-[44px] active:scale-[0.98] ${
                  collapsed ? 'justify-center px-0' : 'px-3.5 py-2.5'
                } ${
                  active
                    ? 'bg-primary text-primary-content font-semibold shadow-sm'
                    : 'text-base-content/85 font-medium hover:bg-primary/8 hover:text-primary'
                }`}
                title={collapsed ? item.title : undefined}
                aria-current={active ? 'page' : undefined}
              >
                <Icon
                  className={`w-[19px] h-[19px] shrink-0 transition-colors ${
                    active ? 'text-primary-content' : 'text-primary/85 group-hover:text-primary'
                  }`}
                  aria-hidden="true"
                />

                {!collapsed && (
                  <span className="flex-1 min-w-0 whitespace-normal break-words">
                    {item.title}
                  </span>
                )}

                {!collapsed && item.count !== null && (
                  <span
                    className={`text-xs font-semibold tabular-nums shrink-0 px-2 py-0.5 rounded-full ${
                      active
                        ? 'bg-white/20 text-primary-content'
                        : item.highlightCount
                        ? 'bg-secondary/25 text-base-content font-bold'
                        : 'text-base-content/60'
                    }`}
                  >
                    {item.count}
                  </span>
                )}

                {collapsed && item.highlightCount && (
                  <span
                    className="w-2 h-2 rounded-full bg-secondary absolute top-2.5 right-3"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-base-300/50">
            <Link
              to={ROUTES.HOME}
              className={`flex items-center gap-3 rounded-2xl text-sm font-medium text-base-content/75 hover:text-primary hover:bg-primary/8 transition-colors min-h-[42px] ${
                collapsed ? 'justify-center px-0' : 'px-3.5 py-2'
              }`}
              title={collapsed ? t('backToWebsite') : undefined}
            >
              <ExternalLink className="w-4 h-4 shrink-0 text-primary/75" aria-hidden="true" />
              {!collapsed && <span className="whitespace-normal">{t('backToWebsite')}</span>}
            </Link>
          </div>
        </nav>

        {/* Compact Storage Meter for Admin */}
        {type === 'admin' && !collapsed && (
          <div className="px-3 pb-2.5">
            <StorageUsageCard compact={true} />
          </div>
        )}

        {/* Sidebar User Footer */}
        <div className="p-3 border-t border-base-300/50 bg-base-200/35">
          <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center flex-col' : ''}`}>
            <div className="avatar placeholder shrink-0">
              <div className="bg-primary/12 text-primary rounded-xl w-9 h-9 font-bold flex items-center justify-center text-sm border border-primary/20">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
            </div>

            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-primary truncate leading-tight">
                  {currentUser?.name || (type === 'admin' ? 'Advisor' : 'Customer')}
                </div>
                <div className="text-xs text-base-content/65 truncate">
                  {currentUser?.email || (type === 'admin' ? t('adminRole') : t('customerRole'))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-ghost btn-square btn-sm rounded-xl text-error hover:bg-error/10 shrink-0"
              title={t('logout')}
              aria-label={t('logout')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MOBILE / TABLET DRAWER (Off-canvas Liquid Glass) */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="เมนูนำทาง">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />

          <aside className="relative w-80 max-w-[85vw] h-full liquid-glass-solid border-r border-base-300/60 p-4 flex flex-col justify-between shadow-2xl z-10 animate-pop-in">
            <div className="flex flex-col min-h-0 flex-1">
              <div className="flex items-center justify-between pb-4 border-b border-base-300/50">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BrandLogo collapsed={true} size="sm" className="shrink-0" />
                  <span className="font-extrabold text-primary text-base whitespace-nowrap notranslate" translate="no">
                    Living Wealth <span className="text-secondary notranslate" translate="no">365</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="btn btn-ghost btn-circle btn-sm"
                  aria-label="ปิดเมนู"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="py-4 space-y-1 overflow-y-auto flex-1">
                {currentNav.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl text-base leading-snug min-h-[46px] transition-colors ${
                        active
                          ? 'bg-primary text-primary-content font-semibold shadow-xs'
                          : 'text-base-content/85 font-medium hover:bg-primary/8'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                        <span className="whitespace-normal break-words">{item.title}</span>
                      </div>
                      {item.count !== null && (
                        <span
                          className={`text-xs font-semibold tabular-nums shrink-0 px-2 py-0.5 rounded-full ${
                            active
                              ? 'bg-white/20 text-primary-content'
                              : 'bg-base-200/80 text-base-content/75'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </Link>
                  );
                })}

                <div className="pt-3 mt-3 border-t border-base-300/50">
                  <Link
                    to={ROUTES.HOME}
                    onClick={() => setMobileDrawerOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium text-primary hover:underline min-h-[44px]"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('backToWebsite')}</span>
                  </Link>
                </div>
              </nav>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline btn-error btn-md w-full rounded-xl font-semibold gap-2 mt-3"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('logout')}</span>
            </button>
          </aside>
        </div>
      )}

      {/* 3. MAIN DASHBOARD CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Liquid Glass Topbar */}
        <header className="sticky top-0 z-20 zen-surface rounded-none border-x-0 border-t-0 border-b border-base-300/50 px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3 min-h-[64px]">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Mobile drawer trigger */}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="btn btn-ghost btn-square btn-sm rounded-xl lg:hidden shrink-0"
              aria-label="เปิดเมนูการนำทาง"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Desktop quick sidebar collapse/expand button */}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="hidden lg:inline-flex btn btn-ghost btn-square btn-sm rounded-xl text-base-content/70 hover:text-primary hover:bg-primary/8 shrink-0"
              title={collapsed ? 'ขยายแถบเมนู (⌘B)' : 'พับเก็บแถบเมนู (⌘B)'}
              aria-label={collapsed ? 'ขยายแถบเมนู' : 'พับเก็บแถบเมนู'}
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>

            {/* Clean quiet page indicator (replaces noisy yellow pill) */}
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm sm:text-base font-bold text-primary truncate">
                {activeNavItem?.title || (type === 'admin' ? 'Advisor Workspace' : 'Member Portal')}
              </span>
              <span className="hidden md:inline text-base-content/35">/</span>
              <span className="hidden md:inline text-xs font-medium text-base-content/65 truncate">
                {type === 'admin' ? 'Living Wealth 365 CRM' : 'บัญชีสมาชิก'}
              </span>
            </div>
          </div>

          {/* Topbar Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {type === 'customer' && earthEnergyEnabled && (
              <Link
                to={ROUTES.ACCOUNT_CART}
                className="btn btn-ghost btn-circle btn-sm relative"
                title="ตะกร้าสินค้า"
                aria-label="ไปที่หน้าตะกร้าสินค้า"
              >
                <ShoppingBag className="w-4 h-4 text-primary" />
                {cartCount > 0 && (
                  <span className="badge badge-xs badge-secondary text-secondary-content absolute -top-1 -right-1 font-bold text-[10px] min-w-4 h-4 flex items-center justify-center p-0">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            <button
              type="button"
              onClick={toggleLanguage}
              className="lw-glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-primary cursor-pointer"
              title="สลับภาษา / Switch Language"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'th' ? 'TH' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="lw-glass-pill w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
              title="สลับโหมดสว่าง / มืด"
              aria-label="สลับโหมดสว่าง / มืด"
            >
              {theme === 'zen-light' ? (
                <Moon className="w-4 h-4 text-primary" />
              ) : (
                <Sun className="w-4 h-4 text-secondary" />
              )}
            </button>
          </div>
        </header>

        {/* Inner Page Viewport */}
        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
