import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Compass, HeartHandshake, Sparkles, Feather } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import BrandLogo from './BrandLogo';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import EditableText from './EditableText';
import { SeasonalFooterBanner } from './SeasonalAccents';

export default function Footer() {
  const { content } = useSiteCustomizer();

  return (
    <footer className="w-full mt-20 border-t border-base-300/40 zen-surface">
      <SeasonalFooterBanner />
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Brand Info & Philosophy */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo size="md" />
              <div className="flex flex-col">
                <span className="text-xl font-extrabold text-primary notranslate" translate="no">
                  Living Wealth <span className="text-secondary notranslate" translate="no">365</span>
                </span>
                <span className="text-xs font-semibold text-base-content/70 tracking-wide">
                  A Life Well Planned. A Life Well Lived.
                </span>
              </div>
            </div>
            <p className="text-sm text-base-content/75 leading-relaxed">
              <EditableText
                fieldKey="footer.aboutText"
                label="Footer คำแนะนำแบรนด์"
                multiline
                fallback="พื้นที่รวบรวมความรู้และเครื่องมือวางแผนชีวิต การเงิน สุขภาพ และแร่ธาตุธรรมชาติ โดย Admin A & Admin B"
              />
            </p>
            <div className="p-3 rounded-xl bg-base-200/50 border border-base-300/40 text-xs text-base-content/70 italic flex items-start gap-2">
              <Feather className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
              <EditableText
                fieldKey="footer.quote"
                label="Footer คำคม"
                fallback='"เพื่อนร่วมทางที่พร้อมรับฟังและช่วยวางแผนชีวิตให้เหมาะกับคุณในทุกช่วงวัย"'
              />
            </div>
          </div>

          {/* Col 2: Living Gateway (วิถีชีวิต) */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-primary tracking-wide flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-secondary" />
              <span>วิถีชีวิต (Living)</span>
            </h4>
            <ul className="space-y-2 text-sm text-base-content/80">
              <li>
                <Link
                  to={ROUTES.LIFE}
                  className="hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Life: สมดุลชีวิต 6 มิติ (Life Map)
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.WELLBEING}
                  className="hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Wellbeing: วิทยาศาสตร์ Longevity & สุขภาพ
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.EARTH_ENERGY}
                  className="hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Earth & Energy: แร่ธาตุธรรมชาติ & พลังจักระ
                </Link>
              </li>
              <li>
                <Link
                  to="/earth-energy"
                  className="hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  วิเคราะห์แร่ธาตุธรรมชาติประจำวันเกิด
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.WORKSHOPS}
                  className="hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Workshops & Experiences (เวิร์กชอป)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Learning Gateway (ความรู้ & การเงิน) */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-primary tracking-wide flex items-center gap-2">
              <Compass className="w-4 h-4 text-secondary" />
              <span>การเรียนรู้ (Learning)</span>
            </h4>
            <ul className="space-y-2 text-sm text-base-content/80">
              <li>
                <Link
                  to={ROUTES.WEALTH}
                  className="hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Wealth: ประกันชีวิต AIA & สถาปัตยกรรมการเงิน
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.NON_LIFE}
                  className="hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Non-Life: ประกันวินาศภัย รถยนต์ บ้าน &amp; เดินทาง
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.TAX}
                  className="hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  เครื่องคำนวณและวางแผนภาษี 2568
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.INNER_LIFE}
                  className="hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Inner Life: ศิลปะแห่งความเงียบสงบ
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.JOURNAL}
                  className="hover:text-primary transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Journal & Admin A's Notes: วารสารความคิด
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Connecting & Let's Talk */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-primary tracking-wide flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-secondary" />
              <span>เพื่อนร่วมทาง (Connecting)</span>
            </h4>
            <div className="space-y-2.5 text-sm text-base-content/80">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-secondary shrink-0" />
                <EditableText
                  fieldKey="footer.phone"
                  label="Footer เบอร์โทร"
                  fallback="082-111-2222 (Admin A) / 083-333-4444 (Admin B)"
                />
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-secondary shrink-0" />
                <EditableText
                  fieldKey="footer.email"
                  label="Footer อีเมล"
                  fallback="hello@livingwealth365.com"
                />
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                <EditableText
                  fieldKey="footer.location"
                  label="Footer สถานที่"
                  fallback="Living Wealth Studio & Advisory, Bangkok"
                />
              </div>
              <div className="pt-2">
                <Link
                  to="/about#talk"
                  className="btn btn-primary btn-md w-full rounded-full font-bold gap-2 shadow-xs"
                >
                  <HeartHandshake className="w-4 h-4 shrink-0" />
                  <span>นัดหมายปรึกษา {content?.brand?.adminAName || 'Admin A'} &amp; {content?.brand?.adminBName || 'Admin B'}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 pt-6 border-t border-base-300/60 flex flex-col sm:flex-row items-center justify-between text-xs text-base-content/60 gap-4">
          <p>
            <EditableText
              fieldKey="footer.copyright"
              label="Footer ลิขสิทธิ์"
              fallback={`© ${new Date().getFullYear()} Living Wealth 365 by Admin A & Admin B. All rights reserved.`}
            />
          </p>
          <div className="flex items-center gap-6">
            <Link to={ROUTES.ABOUT} className="hover:text-primary transition-colors">เกี่ยวกับเรา</Link>
            <Link to={ROUTES.LIFE} className="hover:text-primary transition-colors">Life Map 6 มิติ</Link>
            <Link to={ROUTES.WEALTH} className="hover:text-primary transition-colors">วางแผนภาษี & เกษียณ</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
