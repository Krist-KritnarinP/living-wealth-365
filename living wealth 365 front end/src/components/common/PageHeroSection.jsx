import { Link } from 'react-router-dom';
import { ImagePlus } from 'lucide-react';
import FramedImage from './FramedImage';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';

export const HERO_IMAGE_ASPECT_CLASSES = {
  '16:9': 'aspect-[16/9]',
  '4:3': 'aspect-[4/3]',
  '4:5': 'aspect-[4/5]',
};

export const SUBPAGE_HERO_SLOTS = [
  { key: 'wellbeing', label: 'Wellbeing (สุขภาพ)', route: ROUTES.WELLBEING },
  { key: 'wealth', label: 'Wealth & ประกัน AIA', route: ROUTES.WEALTH },
  { key: 'earthEnergy', label: 'Earth & Energy (แร่ธาตุ)', route: ROUTES.EARTH_ENERGY },
  { key: 'life', label: 'Life Map (ออกแบบชีวิต)', route: ROUTES.LIFE },
  { key: 'innerLife', label: 'Inner Life (โลกภายใน)', route: ROUTES.INNER_LIFE },
  { key: 'about', label: 'About Us (เกี่ยวกับเรา)', route: ROUTES.ABOUT },
  { key: 'workshops', label: 'Workshops (เวิร์กชอป)', route: ROUTES.WORKSHOPS },
  { key: 'nonLife', label: 'ประกันวินาศภัย', route: ROUTES.NON_LIFE },
  { key: 'tax', label: 'คำนวณภาษี 2568', route: ROUTES.TAX },
  { key: 'tools', label: 'ศูนย์รวมเครื่องมือ', route: ROUTES.TOOLS },
];

/**
 * Reusable Hero banner section for subpages.
 * Mirrors HomePage's right-side full-bleed Cloudflare R2 image card:
 * - When an image is uploaded: 2-column layout (7 cols text + 5 cols FramedImage)
 * - When empty: single-column for visitors; subtle R2 upload slot shortcut for Admins
 */
export default function PageHeroSection({
  pageKey,
  alt = 'Living Wealth 365',
  paddingClass = 'p-6 sm:p-10 lg:p-16',
  leftClassName = 'space-y-6',
  children,
}) {
  const { content } = useSiteCustomizer();
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'ADMIN';

  const pageConfig = content?.pages?.[pageKey] || {};
  const imageUrl = (pageConfig.heroImageUrl || '').trim();
  const imageSize = pageConfig.heroImageSize || '4:3';
  const aspectClass = HERO_IMAGE_ASPECT_CLASSES[imageSize] || HERO_IMAGE_ASPECT_CLASSES['4:3'];
  const showRightColumn = Boolean(imageUrl) || isAdmin;

  return (
    <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
      <div
        className={`w-full rounded-3xl zen-surface border border-base-300/60 ${paddingClass} relative overflow-hidden shadow-xs`}
      >
        {showRightColumn ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className={`lg:col-span-7 min-w-0 ${leftClassName}`}>{children}</div>

            <div className="lg:col-span-5 min-w-0">
              {imageUrl ? (
                <div
                  className={`relative w-full ${aspectClass} rounded-[2rem] overflow-hidden shadow-lg border border-white/60 [[data-theme=zen-dark]_&]:border-white/10 bg-base-200/40`}
                >
                  <FramedImage src={imageUrl} alt={alt} className="w-full h-full block" />
                </div>
              ) : (
                <Link
                  to={`${ROUTES.ADMIN_CUSTOMIZER}?tab=hero&page=${encodeURIComponent(pageKey)}`}
                  className="group flex flex-col items-center justify-center gap-3 w-full aspect-[4/3] rounded-[2rem] border-2 border-dashed border-primary/25 bg-base-100/50 hover:bg-primary/5 hover:border-primary/50 transition-all p-6 text-center"
                >
                  <span className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                    <ImagePlus className="w-6 h-6" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-primary">
                      พื้นที่รูปภาพ Hero (Cloudflare R2)
                    </p>
                    <p className="text-xs text-base-content/65 max-w-xs">
                      คลิกเพื่ออัปโหลดและจัดตำแหน่งภาพในหน้า Site Customizer (เห็นเฉพาะ Admin)
                    </p>
                  </div>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className={`max-w-3xl ${leftClassName}`}>{children}</div>
        )}
      </div>
    </section>
  );
}
