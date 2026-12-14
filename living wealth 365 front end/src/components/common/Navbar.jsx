import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Sun,
  Moon,
  Heart,
  Menu,
  X,
  User,
  Shield,
  LogIn,
  Globe,
  ChevronDown,
  Compass,
  Sparkles,
  BookOpen,
  Activity,
  Gem,
  Coins,
  Brain,
  Feather,
  Info,
  Calculator,
  Wallet,
  ShoppingBag,
  Presentation,
  Umbrella,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { ROUTES } from '../../constants/routes';
import BrandLogo from './BrandLogo';
import { SeasonalLogoBadge } from './SeasonalAccents';

export default function Navbar() {
  const { theme, toggleTheme, currentUser, wishlist } = useAuth();
  const { cartCount, openCart } = useCart();
  const { language, toggleLanguage, t } = useLanguage();
  const { content } = useSiteCustomizer();
  const isAdmin = currentUser?.role === 'ADMIN';
  const lifeMapEnabled = Boolean(content?.features?.lifeMapEnabled);
  const journalEnabled = content?.features?.journalEnabled !== false;
  const wellbeingEnabled = content?.features?.wellbeingEnabled !== false;
  const toolsEnabled = content?.features?.toolsEnabled !== false;
  const retirementToolEnabled = content?.features?.retirementToolEnabled !== false;
  const taxToolEnabled = content?.features?.taxToolEnabled !== false;
  const wealthEnabled = content?.features?.wealthEnabled !== false;
  const nonLifeEnabled = content?.features?.nonLifeEnabled !== false;
  const earthEnergyEnabled = content?.features?.earthEnergyEnabled !== false;
  const workshopsEnabled = content?.features?.workshopsEnabled !== false;
  const aboutEnabled = content?.features?.aboutEnabled !== false;
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const navRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setOpenDropdown(null);
      }
    };
    if (mobileMenuOpen || openDropdown) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen, openDropdown]);

  // Close on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  // Intuitive Dropdown Menus: หน้าแรก | บทความ | เครื่องมือ | สินค้า & บริการ | Workshops | เกี่ยวกับเรา
  const rawMenuGroups = [
    {
      id: 'articles',
      title: language === 'th' ? 'บทความ' : 'Articles',
      icon: BookOpen,
      items: [
        {
          label: language === 'th' ? "บทความ & เรื่องเล่าวางแผนชีวิต" : "Journal & Life Stories",
          desc: language === 'th' ? 'ซีรีส์เกษียณ 36 ตอน ภาษี และบันทึกจาก ทีมงาน Living Wealth 365' : 'Retirement 36 series, tax insights & founder notes',
          path: ROUTES.JOURNAL,
          icon: Feather,
          hiddenForUser: !journalEnabled,
        },
        {
          label: language === 'th' ? 'สมดุลชีวิต 6 มิติ (Life Map)' : 'Life Map (6 Dimensions)',
          desc: language === 'th' ? 'ออกแบบเป้าหมายชีวิต เวลา และความสุขรอบด้าน' : 'Purpose, time design & 6 life dimensions',
          path: ROUTES.LIFE,
          icon: Compass,
          hiddenForUser: !lifeMapEnabled,
        },
        {
          label: language === 'th' ? 'สุขภาพ & โลกภายใน' : 'Wellbeing & Longevity',
          desc: language === 'th' ? 'ศาสตร์ชะลอวัย สุขภาพกาย และการฝึกจิตใจให้สงบ' : 'Longevity, sleep recovery & inner stillness',
          path: ROUTES.WELLBEING,
          icon: Activity,
          hiddenForUser: !wellbeingEnabled,
        },
      ],
    },
    {
      id: 'tools',
      title: language === 'th' ? 'เครื่องมือ' : 'Tools',
      icon: Calculator,
      items: [
        {
          label: language === 'th' ? 'ศูนย์รวมเครื่องมือทั้งหมด' : 'All Financial Tools Hub',
          desc: language === 'th' ? 'เครื่องคำนวณและชุดวางแผนชีวิตการเงินของ Living Wealth 365 ทั้งหมด' : 'Explore the complete Living Wealth 365 financial tools suite',
          path: ROUTES.TOOLS,
          icon: Brain,
          hiddenForUser: !toolsEnabled,
        },
        {
          label: language === 'th' ? 'คำนวณงบและแผนเกษียณ' : 'Retirement Budget & Planner',
          desc: language === 'th' ? 'สำรวจค่าใช้จ่ายหลังเกษียณ เงินเฟ้อ และกราฟเงินสะสม' : 'Plan retirement expenses, inflation & projection',
          path: ROUTES.TOOL_RETIREMENT_BUDGET,
          icon: Wallet,
          hiddenForUser: !retirementToolEnabled,
        },
        {
          label: language === 'th' ? 'คำนวณภาษี 2568' : 'Tax Calculator 2025',
          desc: language === 'th' ? 'ประเมินฐานภาษีบุคคลธรรมดาและสิทธิลดหย่อนประจำปี' : 'Personal income tax & deduction estimator',
          path: ROUTES.TAX,
          icon: Calculator,
          hiddenForUser: !taxToolEnabled,
        },
      ],
    },
    {
      id: 'products-services',
      title: language === 'th' ? 'สินค้า & บริการ' : 'Products & Services',
      icon: Sparkles,
      items: [
        {
          label: language === 'th' ? 'ประกันชีวิต & สุขภาพ AIA' : 'AIA Life & Health Protection',
          desc: language === 'th' ? 'เปรียบเทียบแผนสุขภาพ โรคร้ายแรง บำนาญ พร้อมระบบคัดกรองและคำนวณเบี้ย' : 'Protection, health & annuity plans with instant premium estimator',
          path: ROUTES.WEALTH,
          icon: Coins,
          hiddenForUser: !wealthEnabled,
        },
        {
          label: language === 'th' ? 'ประกันวินาศภัย & ทรัพย์สิน' : 'Non-Life & Asset Protection',
          desc: language === 'th' ? 'ประกันรถยนต์ บ้าน อัคคีภัย เดินทาง อุบัติเหตุ และทรัพย์สินธุรกิจ' : 'Motor, home, fire, travel, PA & business asset coverage',
          path: ROUTES.NON_LIFE,
          icon: Umbrella,
          hiddenForUser: !nonLifeEnabled,
        },
        {
          label: language === 'th' ? 'แร่ธาตุ & หินธรรมชาติคัดสรร' : 'Curated Minerals & Crystals',
          desc: language === 'th' ? 'แคตตาล็อกแร่ธาตุ SiO₂ และหินธรรมชาติคัดสรรประจำวันเกิด' : 'Curated mineralogy & natural crystals',
          path: ROUTES.EARTH_ENERGY,
          icon: Gem,
          hiddenForUser: !earthEnergyEnabled,
        },
      ],
    },
  ];

  const menuGroups = rawMenuGroups
    .filter((gw) => isAdmin || !gw.hiddenForUser)
    .map((gw) => ({
      ...gw,
      items: gw.items.filter((item) => isAdmin || !item.hiddenForUser),
    }))
    .filter((gw) => gw.items.length > 0);

  return (
    <header className="w-full px-3 sm:px-6 xl:px-6 2xl:px-12 py-2.5 sm:py-3 sticky top-0 z-40" ref={navRef}>
      <nav
        aria-label="เมนูหลัก"
        className="zen-surface w-full px-3 sm:px-4 xl:px-4 2xl:px-6 py-2 rounded-full flex items-center justify-between gap-2 transition-[box-shadow,background-color] duration-300"
      >
        {/* Brand Logo & Identity */}
        <Link
          to={ROUTES.HOME}
          className="relative flex items-center gap-1.5 sm:gap-2 group shrink-0"
          aria-label="Living Wealth 365 หน้าแรก"
        >
          <SeasonalLogoBadge />
          <BrandLogo collapsed={true} size="sm" className="sm:hidden shrink-0" />
          <BrandLogo size="sm" className="hidden sm:block sm:h-8 2xl:h-9 w-auto group-hover:scale-105 transition-transform duration-300 shrink-0" />
          <span className="hidden min-[360px]:inline text-sm sm:text-base xl:text-sm 2xl:text-xl font-black tracking-tight text-primary leading-tight whitespace-nowrap notranslate" translate="no">
            Living Wealth <span className="text-secondary notranslate" translate="no">365</span>
          </span>
        </Link>

        {/* Desktop Navigation (5 Clear Menus: หน้าแรก | บทความ & เครื่องมือ | สินค้า & บริการ | Workshops | About) */}
        <div className="hidden xl:flex items-center justify-center gap-0.5 2xl:gap-2 shrink-0">
          <Link
            to={ROUTES.HOME}
            className={`px-2.5 2xl:px-3.5 py-1.5 rounded-full text-[13px] 2xl:text-sm font-semibold whitespace-nowrap shrink-0 transition-[background-color,color,transform] duration-200 ${
              isActive(ROUTES.HOME) && location.pathname === '/'
                ? 'bg-primary/14 text-primary font-bold shadow-xs'
                : 'text-base-content/85 hover:bg-white/40 hover:text-primary'
            }`}
          >
            {language === 'th' ? 'หน้าแรก' : 'Home'}
          </Link>

          {menuGroups.map((gw) => {
            const hasActiveChild = gw.items.some((item) => isActive(item.path.split('?')[0]));
            const isOpen = openDropdown === gw.id;

            return (
              <div key={gw.id} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(isOpen ? null : gw.id)}
                  className={`px-2.5 2xl:px-3.5 py-1.5 rounded-full text-[13px] 2xl:text-sm font-semibold flex items-center gap-1 2xl:gap-1.5 whitespace-nowrap shrink-0 transition-[background-color,color,transform] duration-200 cursor-pointer ${
                    hasActiveChild || isOpen
                      ? 'bg-primary/14 text-primary font-bold shadow-xs'
                      : 'text-base-content/85 hover:bg-white/40 hover:text-primary'
                  }`}
                  aria-expanded={isOpen}
                >
                  <gw.icon className="w-4 h-4 opacity-75 shrink-0" />
                  <span>{gw.title}</span>
                  <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu — High-contrast solid liquid glass */}
                {isOpen && (
                  <div className="absolute top-full left-0 mt-2.5 w-[23rem] max-w-[90vw] p-2.5 rounded-3xl liquid-glass-solid flex flex-col gap-1 z-50 animate-pop-in">
                    {gw.items.map((item) => {
                      const ItemIcon = item.icon;
                      const isLockedForUser = Boolean(item.comingSoon && !isAdmin);
                      const isAdminPreview = Boolean(item.comingSoon && isAdmin);

                      if (isLockedForUser) {
                        return (
                          <div
                            key={item.path}
                            aria-disabled="true"
                            className="p-3 rounded-2xl flex items-start gap-3 opacity-55 grayscale cursor-not-allowed select-none text-base-content/70"
                            title="เร็วๆ นี้ (Coming Soon)"
                          >
                            <div className="p-2.5 rounded-xl bg-base-300/70 text-base-content/55 shrink-0 mt-0.5">
                              <ItemIcon className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[15px] font-bold leading-snug">
                                  {item.label}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-base-300 text-base-content/75 text-[10px] font-black tracking-wider shrink-0">
                                  SOON
                                </span>
                              </div>
                              <p className="text-xs zen-muted leading-relaxed mt-0.5 font-normal">
                                {item.desc}
                              </p>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setOpenDropdown(null)}
                          className={`p-3 rounded-2xl transition-colors flex items-start gap-3 group ${
                            isActive(item.path.split('?')[0])
                              ? 'bg-primary/10 text-primary font-medium'
                              : 'hover:bg-primary/6 text-base-content'
                          }`}
                        >
                          <div className="p-2.5 rounded-xl bg-primary/8 text-primary group-hover:bg-primary group-hover:text-primary-content transition-colors shrink-0 mt-0.5">
                            <ItemIcon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[15px] font-bold group-hover:text-primary transition-colors block leading-snug">
                                {item.label}
                              </span>
                              {isAdminPreview && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 border border-amber-500/35 text-[10px] font-black tracking-wider shrink-0">
                                  SOON • Admin
                                </span>
                              )}
                              {item.hiddenForUser && isAdmin && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 border border-amber-500/35 text-[10px] font-black tracking-wider shrink-0">
                                  ซ่อนจาก User
                                </span>
                              )}
                            </div>
                            <p className="text-xs zen-muted leading-relaxed mt-0.5 font-normal">
                              {item.desc}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* 4th Menu: Workshops */}
          {(workshopsEnabled || isAdmin) && (
            <Link
              to={ROUTES.WORKSHOPS}
              onClick={() => setOpenDropdown(null)}
              className={`px-2.5 2xl:px-3.5 py-1.5 rounded-full text-[13px] 2xl:text-sm font-semibold flex items-center gap-1 2xl:gap-1.5 whitespace-nowrap shrink-0 transition-[background-color,color,transform] duration-200 ${
                isActive(ROUTES.WORKSHOPS)
                  ? 'bg-primary/14 text-primary font-bold shadow-xs'
                  : 'text-base-content/85 hover:bg-white/40 hover:text-primary'
              }`}
            >
              <Presentation className="w-4 h-4 opacity-75 shrink-0" />
              <span>{language === 'th' ? 'เวิร์กชอป' : 'Workshops'}</span>
              {!workshopsEnabled && isAdmin && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                  ซ่อน
                </span>
              )}
            </Link>
          )}

          {/* 5th Menu: เกี่ยวกับเรา */}
          {(aboutEnabled || isAdmin) && (
            <Link
              to={ROUTES.ABOUT}
              onClick={() => setOpenDropdown(null)}
              className={`px-2.5 2xl:px-3.5 py-1.5 rounded-full text-[13px] 2xl:text-sm font-semibold flex items-center gap-1 2xl:gap-1.5 whitespace-nowrap shrink-0 transition-[background-color,color,transform] duration-200 ${
                isActive(ROUTES.ABOUT)
                  ? 'bg-primary/14 text-primary font-bold shadow-xs'
                  : 'text-base-content/85 hover:bg-white/40 hover:text-primary'
              }`}
            >
              <Info className="w-4 h-4 opacity-75 shrink-0" />
              <span>{language === 'th' ? 'เกี่ยวกับเรา' : 'About'}</span>
              {!aboutEnabled && isAdmin && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                  ซ่อน
                </span>
              )}
            </Link>
          )}
        </div>

        {/* Action Items */}
        <div className="flex items-center gap-1 2xl:gap-1.5 shrink-0">
          {/* Shopping Cart Button */}
          {(earthEnergyEnabled || isAdmin) && (
            <button
              type="button"
              id="nav-cart-btn"
              onClick={openCart}
              className="btn btn-ghost btn-circle btn-sm 2xl:btn-md relative"
              title="ตะกร้าสินค้า"
              aria-label="เปิดตะกร้าสินค้า"
            >
              <ShoppingBag className="w-4 h-4 2xl:w-5 2xl:h-5 text-primary" />
              {cartCount > 0 && (
                <span className="badge badge-xs badge-secondary text-secondary-content absolute -top-1 -right-1 font-bold text-[10px] min-w-5 h-5 flex items-center justify-center p-0 shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Wishlist Icon */}
          {(earthEnergyEnabled || isAdmin) && (
            <Link
              to={currentUser ? ROUTES.ACCOUNT_WISHLIST : ROUTES.EARTH_ENERGY}
              className="btn btn-ghost btn-circle btn-sm 2xl:btn-md relative hidden sm:inline-flex"
              title={t('savedWishlist')}
            >
              <Heart
                className={`w-4 h-4 2xl:w-5 2xl:h-5 ${
                  wishlist.length > 0 ? 'text-error fill-error' : 'text-base-content/75'
                }`}
              />
              {wishlist.length > 0 && (
                <span className="badge badge-xs badge-error absolute -top-1 -right-1 font-bold text-[10px] w-5 h-5 flex items-center justify-center p-0 text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
          )}

          {/* Bilingual Switcher (TH / EN) */}
          <button
            onClick={toggleLanguage}
            className="btn btn-ghost btn-sm rounded-full font-bold gap-1 px-2 border border-base-300/40 hidden sm:inline-flex whitespace-nowrap shrink-0"
            title="สลับภาษา / Switch Language"
          >
            <Globe className="w-4 h-4 text-primary shrink-0" />
            <span className="text-xs uppercase font-black text-secondary">
              {language === 'th' ? '🇹🇭 TH' : '🇬🇧 EN'}
            </span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="btn btn-ghost btn-circle btn-sm 2xl:btn-md hidden sm:inline-flex shrink-0"
            title="สลับโหมดสว่าง / มืด"
            aria-label="Toggle Theme"
          >
            {theme === 'zen-light' ? (
              <Moon className="w-4 h-4 2xl:w-5 2xl:h-5 text-base-content/75" />
            ) : (
              <Sun className="w-4 h-4 2xl:w-5 2xl:h-5 text-secondary" />
            )}
          </button>

          {/* User Account / Login Button */}
          {currentUser ? (
            currentUser.role === 'ADMIN' ? (
              <Link
                to={ROUTES.ADMIN_DASHBOARD}
                className="btn btn-secondary btn-sm text-secondary-content font-bold gap-1 px-2.5 2xl:px-4 rounded-full shadow-xs whitespace-nowrap shrink-0"
              >
                <Shield className="w-4 h-4 shrink-0" />
                <span className="hidden 2xl:inline">{t('adminCrm')}</span>
                <span className="2xl:hidden">CRM</span>
              </Link>
            ) : (
              <Link
                to={ROUTES.ACCOUNT}
                className="btn btn-primary btn-outline btn-sm font-bold gap-1.5 px-3 2xl:px-4 rounded-full whitespace-nowrap shrink-0 max-w-36"
                title={currentUser.name || t('account')}
              >
                <User className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline truncate">
                  {currentUser.name || t('account')}
                </span>
                <span className="md:hidden">{t('account')}</span>
              </Link>
            )
          ) : (
            <Link
              to={ROUTES.LOGIN}
              className="btn btn-primary btn-sm text-xs 2xl:text-sm font-bold gap-1 px-3 2xl:px-4 rounded-full shadow-xs whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>{t('login')}</span>
            </Link>
          )}

          {/* Mobile / Tablet Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="btn btn-ghost btn-circle btn-sm xl:hidden shrink-0"
            aria-label="เปิดเมนูการนำทาง"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet Drawer Dropdown */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="เมนูบนมือถือ"
          className="xl:hidden mt-2 p-4 sm:p-5 pb-20 sm:pb-5 rounded-3xl liquid-glass-solid flex flex-col gap-4 animate-pop-in max-h-[82vh] overflow-y-auto"
        >
          {/* Quick Toolbar on Mobile */}
          <div className="flex sm:hidden items-center justify-between pb-3 border-b border-base-300/60">
            <button
              onClick={toggleLanguage}
              className="btn btn-ghost btn-sm rounded-xl font-bold gap-1 px-3 border border-base-300/40"
            >
              <Globe className="w-4 h-4 text-primary" />
              <span className="text-xs uppercase font-black text-secondary">
                {language === 'th' ? '🇹🇭 ภาษาไทย' : '🇬🇧 English'}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <Link
                to={currentUser ? ROUTES.ACCOUNT_WISHLIST : ROUTES.EARTH_ENERGY}
                onClick={() => setMobileMenuOpen(false)}
                className="btn btn-ghost btn-circle btn-sm relative"
                title={t('savedWishlist')}
              >
                <Heart
                  className={`w-5 h-5 ${
                    wishlist.length > 0 ? 'text-error fill-error' : 'text-base-content/75'
                  }`}
                />
                {wishlist.length > 0 && (
                  <span className="badge badge-xs badge-error absolute -top-1 -right-1 font-bold text-[10px] w-4 h-4 flex items-center justify-center p-0 text-white">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <button
                onClick={toggleTheme}
                className="btn btn-ghost btn-circle btn-sm"
                aria-label="Toggle Theme"
              >
                {theme === 'zen-light' ? (
                  <Moon className="w-5 h-5 text-base-content/75" />
                ) : (
                  <Sun className="w-5 h-5 text-secondary" />
                )}
              </button>
            </div>
          </div>

          {/* Home Link */}
          <Link
            to={ROUTES.HOME}
            onClick={() => setMobileMenuOpen(false)}
            className={`px-4 py-2.5 rounded-xl text-base font-semibold transition-all ${
              location.pathname === '/' ? 'bg-primary text-white font-bold' : 'text-base-content/80 hover:bg-base-200'
            }`}
          >
            <span>{language === 'th' ? 'หน้าแรก' : 'Home'}</span>
          </Link>

          {/* Menu Groups Breakdown */}
          {menuGroups.map((gw) => (
            <div key={gw.id} className="flex flex-col gap-1.5">
              <div className="px-3 py-1 text-xs font-bold text-secondary flex items-center gap-1.5">
                <gw.icon className="w-3.5 h-3.5" />
                <span>{gw.title}</span>
              </div>
              <div className="grid grid-cols-1 gap-1 pl-2">
                {gw.items.map((item) =>
                  item.comingSoon && !isAdmin ? (
                    <div
                      key={item.path}
                      aria-disabled="true"
                      className="px-3 py-2 rounded-xl text-sm font-semibold flex items-center justify-between text-base-content/50 opacity-60 cursor-not-allowed select-none"
                    >
                      <span>{item.label}</span>
                      <span className="px-2 py-0.5 rounded-full bg-base-300 text-base-content/75 text-[10px] font-black tracking-wider">
                        SOON
                      </span>
                    </div>
                  ) : (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center justify-between ${
                        isActive(item.path.split('?')[0])
                          ? 'bg-primary/10 text-primary font-bold'
                          : 'text-base-content/80 hover:bg-base-200'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.comingSoon && isAdmin ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 border border-amber-500/35 text-[9px] font-black">
                          SOON • Admin
                        </span>
                      ) : item.hiddenForUser && isAdmin ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 border border-amber-500/35 text-[9px] font-black">
                          ซ่อนจาก User
                        </span>
                      ) : item.badge ? (
                        <span className="badge badge-xs badge-secondary text-[9px] font-bold">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  )
                )}
              </div>
            </div>
          ))}

          {/* Direct Links: Workshops & เกี่ยวกับเรา */}
          {(workshopsEnabled || aboutEnabled || isAdmin) && (
            <div className={`grid gap-2 pt-1 ${(workshopsEnabled || isAdmin) && (aboutEnabled || isAdmin) ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {(workshopsEnabled || isAdmin) && (
                <Link
                  to={ROUTES.WORKSHOPS}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 ${
                    isActive(ROUTES.WORKSHOPS) ? 'bg-primary text-white' : 'bg-base-200/70 text-primary'
                  }`}
                >
                  <Presentation className="w-4 h-4" />
                  <span>{language === 'th' ? 'เวิร์กชอป' : 'Workshops'}</span>
                </Link>
              )}
              {(aboutEnabled || isAdmin) && (
                <Link
                  to={ROUTES.ABOUT}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 ${
                    isActive(ROUTES.ABOUT) ? 'bg-primary text-white' : 'bg-base-200/70 text-primary'
                  }`}
                >
                  <Info className="w-4 h-4" />
                  <span>{language === 'th' ? 'เกี่ยวกับเรา' : 'About'}</span>
                </Link>
              )}
            </div>
          )}

          {/* Customer / Account Quick Links */}
          {currentUser && (
            <div className="pt-2 mt-1 border-t border-base-300/60 flex flex-col gap-1">
              {currentUser.role === 'CUSTOMER' && (
                <>
                  <Link
                    to={ROUTES.ACCOUNT}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold hover:bg-base-200 flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-primary" />
                    <span>{t('profileOverview')}</span>
                  </Link>
                  <Link
                    to={ROUTES.ACCOUNT_HISTORY}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold hover:bg-base-200 flex items-center gap-2"
                  >
                    <span>{t('consultationHistory')}</span>
                  </Link>
                  <Link
                    to={ROUTES.ACCOUNT_WISHLIST}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold hover:bg-base-200 flex items-center gap-2"
                  >
                    <Heart className="w-4 h-4 text-error" />
                    <span>{t('savedWishlist')} ({wishlist.length})</span>
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
