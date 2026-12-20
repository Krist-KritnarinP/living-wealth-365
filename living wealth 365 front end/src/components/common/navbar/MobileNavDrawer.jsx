import { Link } from 'react-router-dom';
import { Globe, Heart, Moon, Sun, Presentation, Info, User } from 'lucide-react';
import { ROUTES } from '../../../constants/routes';

export default function MobileNavDrawer({
  language,
  toggleLanguage,
  theme,
  toggleTheme,
  earthEnergyEnabled,
  workshopsEnabled,
  aboutEnabled,
  isAdmin,
  currentUser,
  wishlistCount,
  locationPathname,
  menuGroups,
  isActive,
  t,
  onClose,
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="เมนูบนมือถือ"
      className="xl:hidden mt-2 p-4 sm:p-5 pb-20 sm:pb-5 rounded-3xl liquid-glass-solid flex flex-col gap-4 animate-pop-in max-h-[82vh] overflow-y-auto"
    >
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
          {(earthEnergyEnabled || isAdmin) && (
            <Link
              to={currentUser ? ROUTES.ACCOUNT_WISHLIST : ROUTES.EARTH_ENERGY}
              onClick={onClose}
              className="btn btn-ghost btn-circle btn-sm relative"
              title={t('savedWishlist')}
            >
              <Heart
                className={`w-5 h-5 ${
                  wishlistCount > 0 ? 'text-error fill-error' : 'text-base-content/75'
                }`}
              />
              {wishlistCount > 0 && (
                <span className="badge badge-xs badge-error absolute -top-1 -right-1 font-bold text-[10px] w-4 h-4 flex items-center justify-center p-0 text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>
          )}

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

      <Link
        to={ROUTES.HOME}
        onClick={onClose}
        className={`px-4 py-2.5 rounded-xl text-base font-semibold transition-all ${
          locationPathname === '/' ? 'bg-primary text-white font-bold' : 'text-base-content/80 hover:bg-base-200'
        }`}
      >
        <span>{language === 'th' ? 'หน้าแรก' : 'Home'}</span>
      </Link>

      {menuGroups.map((gw) => (
        <div key={gw.id} className="flex flex-col gap-1.5">
          <div className="px-3 py-1 text-xs font-bold text-secondary flex items-center gap-1.5">
            <gw.icon className="w-3.5 h-3.5" />
            <span>{gw.title}</span>
          </div>
          <div className="grid grid-cols-1 gap-1 pl-2">
            {gw.items.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center justify-between ${
                  isActive(item.path.split('?')[0])
                    ? 'bg-primary/10 text-primary font-bold'
                    : 'text-base-content/80 hover:bg-base-200'
                }`}
              >
                <span>{item.label}</span>
                {item.hiddenForUser && isAdmin ? (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 border border-amber-500/35 text-[9px] font-black">
                    ซ่อนจาก User
                  </span>
                ) : item.badge ? (
                  <span className="badge badge-xs badge-secondary text-[9px] font-bold">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        </div>
      ))}

      {(workshopsEnabled || aboutEnabled || isAdmin) && (
        <div className={`grid gap-2 pt-1 ${(workshopsEnabled || isAdmin) && (aboutEnabled || isAdmin) ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {(workshopsEnabled || isAdmin) && (
            <Link
              to={ROUTES.WORKSHOPS}
              onClick={onClose}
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
              onClick={onClose}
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

      {currentUser && (
        <div className="pt-2 mt-1 border-t border-base-300/60 flex flex-col gap-1">
          {currentUser.role === 'CUSTOMER' && (
            <>
              <Link
                to={ROUTES.ACCOUNT}
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-semibold hover:bg-base-200 flex items-center gap-2"
              >
                <User className="w-4 h-4 text-primary" />
                <span>{t('profileOverview')}</span>
              </Link>
              <Link
                to={ROUTES.ACCOUNT_HISTORY}
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-semibold hover:bg-base-200 flex items-center gap-2"
              >
                <span>{t('consultationHistory')}</span>
              </Link>
              {earthEnergyEnabled && (
                <Link
                  to={ROUTES.ACCOUNT_WISHLIST}
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-sm font-semibold hover:bg-base-200 flex items-center gap-2"
                >
                  <Heart className="w-4 h-4 text-error" />
                  <span>{t('savedWishlist')} ({wishlistCount})</span>
                </Link>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
