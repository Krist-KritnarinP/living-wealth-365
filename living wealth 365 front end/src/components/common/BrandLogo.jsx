import { useAuth } from '../../context/AuthContext';

export default function BrandLogo({
  collapsed = false,
  size = 'md',
  className = '',
}) {
  const { theme } = useAuth();
  const isDark = theme === 'zen-dark';

  // Choose appropriate WebP logo asset based on theme and collapsed state
  const logoSrc = collapsed
    ? isDark
      ? '/logo-icon-dark.webp'
      : '/logo-icon-light.webp'
    : isDark
    ? '/logo-dark.webp'
    : '/logo-light.webp';

  // Size mappings
  let sizeClasses = 'h-9 w-auto';
  if (size === 'sm') {
    sizeClasses = collapsed ? 'h-8 w-8' : 'h-7 w-auto';
  } else if (size === 'md') {
    sizeClasses = collapsed ? 'h-10 w-10' : 'h-9 sm:h-10 w-auto';
  } else if (size === 'lg') {
    sizeClasses = collapsed ? 'h-12 w-12' : 'h-11 sm:h-12 w-auto';
  }

  return (
    <img
      src={logoSrc}
      alt="Living Wealth 365 Logo"
      width={collapsed ? 168 : 360}
      height={collapsed ? 168 : 130}
      decoding="async"
      className={`${sizeClasses} object-contain transition-all duration-300 ${className}`}
      onError={(e) => {
        // Fallback to PNG if WebP fails on legacy browser
        if (!e.currentTarget.dataset.fallback) {
          e.currentTarget.dataset.fallback = '1';
          e.currentTarget.src = collapsed ? '/logo-icon-light.png' : '/logo-light.png';
        }
      }}
    />
  );
}
