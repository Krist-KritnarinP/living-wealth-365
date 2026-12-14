import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Compass, HeartHandshake, Sparkles, Feather } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import BrandLogo from './BrandLogo';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { useAuth } from '../../context/AuthContext';
import EditableText from './EditableText';
import { SeasonalFooterBanner } from './SeasonalAccents';

export default function Footer() {
  const { content } = useSiteCustomizer();
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'ADMIN';
  const lifeMapEnabled = Boolean(content?.features?.lifeMapEnabled);
  const journalEnabled = content?.features?.journalEnabled !== false;
  const wellbeingEnabled = content?.features?.wellbeingEnabled !== false;
  const taxToolEnabled = content?.features?.taxToolEnabled !== false;
  const wealthEnabled = content?.features?.wealthEnabled !== false;
  const nonLifeEnabled = content?.features?.nonLifeEnabled !== false;
  const earthEnergyEnabled = content?.features?.earthEnergyEnabled !== false;
  const workshopsEnabled = content?.features?.workshopsEnabled !== false;
  const aboutEnabled = content?.features?.aboutEnabled !== false;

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
                fallback="พื้นที่รวบรวมความรู้และเครื่องมือวางแผนชีวิต การเงิน สุขภาพ และแร่ธาตุธรรมชาติ โดย ทีมงาน Living Wealth 365"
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

          {/* Col 2: วิถีชีวิต */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-primary tracking-wide flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-secondary" />
              <span>วิถีชีวิต</span>
            </h4>
            <ul className="space-y-2 text-sm text-base-content/80">
              <li>
                {!lifeMapEnabled && !isAdmin ? (
                  <span className="text-base-content/45 cursor-not-allowed select-none flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-base-content/35"></span>
                    <span>สมดุลชีวิต 6 มิติ (Life Map)</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-base-300 text-base-content/70 text-[9px] font-black tracking-wider">
                      SOON
                    </span>
                  </span>
                ) : (
                  <Link
                    to={ROUTES.LIFE}
                    className="hover:text-primary transition-colors flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                    <span>สมดุลชีวิต 6 มิติ (Life Map)</span>
                    {!lifeMapEnabled && isAdmin && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                        SOON • Admin
                      </span>
                    )}
                  </Link>
                )}
              </li>
              {(wellbeingEnabled || isAdmin) && (
                <li>
                  <Link
                    to={ROUTES.WELLBEING}
                    className="hover:text-primary transition-colors flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                    <span>วิทยาศาสตร์อายุวัฒนะ &amp; สุขภาพ</span>
                    {!wellbeingEnabled && isAdmin && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                        ซ่อน
                      </span>
                    )}
                  </Link>
                </li>
              )}
              {(earthEnergyEnabled || isAdmin) && (
                <>
                  <li>
                    <Link
                      to={ROUTES.EARTH_ENERGY}
                      className="hover:text-primary transition-colors flex items-center gap-1.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                      <span>แร่ธาตุธรรมชาติ &amp; พลังจักระ</span>
                      {!earthEnergyEnabled && isAdmin && (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                          ซ่อน
                        </span>
                      )}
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
                </>
              )}
              {(workshopsEnabled || isAdmin) && (
                <li>
                  <Link
                    to={ROUTES.WORKSHOPS}
                    className="hover:text-primary transition-colors flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                    <span>Workshops &amp; กิจกรรมเวิร์กชอป</span>
                    {!workshopsEnabled && isAdmin && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                        ซ่อน
                      </span>
                    )}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: ความรู้ & การเงิน */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-primary tracking-wide flex items-center gap-2">
              <Compass className="w-4 h-4 text-secondary" />
              <span>ความรู้ &amp; การเงิน</span>
            </h4>
            <ul className="space-y-2 text-sm text-base-content/80">
              {(wealthEnabled || isAdmin) && (
                <li>
                  <Link
                    to={ROUTES.WEALTH}
                    className="hover:text-primary transition-colors flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                    <span>ประกันชีวิต AIA &amp; สถาปัตยกรรมการเงิน</span>
                    {!wealthEnabled && isAdmin && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                        ซ่อน
                      </span>
                    )}
                  </Link>
                </li>
              )}
              {(nonLifeEnabled || isAdmin) && (
                <li>
                  <Link
                    to={ROUTES.NON_LIFE}
                    className="hover:text-primary transition-colors flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                    <span>ประกันวินาศภัย รถยนต์ บ้าน &amp; เดินทาง</span>
                    {!nonLifeEnabled && isAdmin && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                        ซ่อน
                      </span>
                    )}
                  </Link>
                </li>
              )}
              {(taxToolEnabled || isAdmin) && (
                <li>
                  <Link
                    to={ROUTES.TAX}
                    className="hover:text-primary transition-colors flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                    <span>เครื่องคำนวณและวางแผนภาษี 2568</span>
                    {!taxToolEnabled && isAdmin && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                        ซ่อน
                      </span>
                    )}
                  </Link>
                </li>
              )}
              {(wellbeingEnabled || isAdmin) && (
                <li>
                  <Link
                    to={ROUTES.INNER_LIFE}
                    className="hover:text-primary transition-colors flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                    <span>โลกภายใน &amp; ศิลปะแห่งความเงียบสงบ</span>
                    {!wellbeingEnabled && isAdmin && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                        ซ่อน
                      </span>
                    )}
                  </Link>
                </li>
              )}
              {(journalEnabled || isAdmin) && (
                <li>
                  <Link
                    to={ROUTES.JOURNAL}
                    className="hover:text-primary transition-colors flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                    <span>วารสาร &amp; บันทึกความคิดทีมงาน Living Wealth 365</span>
                    {!journalEnabled && isAdmin && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                        ซ่อน
                      </span>
                    )}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Col 4: ติดต่อเรา */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-primary tracking-wide flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-secondary" />
              <span>เพื่อนร่วมทาง &amp; ติดต่อเรา</span>
            </h4>
            <div className="space-y-2.5 text-sm text-base-content/80">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-secondary shrink-0" />
                <EditableText
                  fieldKey="footer.phone"
                  label="Footer เบอร์โทร"
                  fallback="082-111-2222 (ทีมงาน Living Wealth 365)"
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
                  <span>นัดหมายปรึกษา {content?.brand?.teamName || 'ทีมงาน Living Wealth 365'}</span>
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
              fallback={`© ${new Date().getFullYear()} Living Wealth 365 by ทีมงาน Living Wealth 365. All rights reserved.`}
            />
          </p>
          <div className="flex items-center gap-6">
            {(aboutEnabled || isAdmin) && (
              <Link to={ROUTES.ABOUT} className="hover:text-primary transition-colors">เกี่ยวกับเรา</Link>
            )}
            {!lifeMapEnabled && !isAdmin ? (
              <span className="text-base-content/45 cursor-not-allowed select-none inline-flex items-center gap-1">
                <span>Life Map 6 มิติ</span>
                <span className="px-1.5 py-0.5 rounded-full bg-base-300 text-base-content/70 text-[9px] font-black">
                  SOON
                </span>
              </span>
            ) : (
              <Link to={ROUTES.LIFE} className="hover:text-primary transition-colors inline-flex items-center gap-1">
                <span>Life Map 6 มิติ</span>
                {!lifeMapEnabled && isAdmin && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                    SOON
                  </span>
                )}
              </Link>
            )}
            {(wealthEnabled || isAdmin) && (
              <Link to={ROUTES.WEALTH} className="hover:text-primary transition-colors">วางแผนภาษี &amp; เกษียณ</Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
