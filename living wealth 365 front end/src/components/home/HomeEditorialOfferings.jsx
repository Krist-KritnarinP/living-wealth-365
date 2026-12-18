import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Presentation, ShieldCheck, Gem, Feather } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import FramedImage from '../common/FramedImage';
import ProductCard from '../mutelu/ProductCard';
import EditableText from '../common/EditableText';
import { useAuth } from '../../context/AuthContext';
import { isFeatureEnabled } from '../../constants/siteCustomizerDefaults';

export default function HomeEditorialOfferings({
  posts = [],
  products = [],
  content,
  onSelectProduct,
}) {
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'ADMIN';
  const journalEnabled = isFeatureEnabled(content, 'journalEnabled');
  const workshopsEnabled = isFeatureEnabled(content, 'workshopsEnabled');
  const wealthEnabled = isFeatureEnabled(content, 'wealthEnabled');
  const nonLifeEnabled = isFeatureEnabled(content, 'nonLifeEnabled');
  const earthEnergyEnabled = isFeatureEnabled(content, 'earthEnergyEnabled');

  // Keep one mount-time seed so the 2 suggested posts stay stable across re-renders
  // while picking fresh random suggestions on each Home page visit.
  const [randomSeed] = useState(() => Math.floor(Math.random() * 2147483647) || 1);

  const featuredPosts = useMemo(() => {
    const published = posts
      .filter((p) => p.published)
      .sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });

    if (published.length <= 1) return published;

    const [latest, ...rest] = published;
    const pool = [...rest];
    let seed = randomSeed;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(nextRand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    return [latest, ...pool.slice(0, 2)];
  }, [posts, randomSeed]);
  const curatedProducts = products.filter((p) => p.isActive).slice(0, 3);

  return (
    <div id="explore" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-20 lg:space-y-24 scroll-mt-24">
      {/* 1. OPEN EDITORIAL ARTICLES (Free Knowledge First — Minimal Framing) */}
      {(journalEnabled || isAdmin) && (
      <section aria-labelledby="home-journal-heading" className="w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-base-300/60 pb-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-secondary">
              <Feather className="w-4 h-4" aria-hidden="true" />
              <EditableText
                fieldKey="home.journal.badge"
                label="ป้ายหมวดบทความหน้าแรก"
                fallback="บทความ & แนวคิดเพื่อการวางแผนชีวิต"
              />
              {!journalEnabled && isAdmin && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[10px] font-black">
                  ซ่อนจาก User
                </span>
              )}
            </div>
            <h2 id="home-journal-heading" className="editorial-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">
              <EditableText
                fieldKey="journal.title"
                label="หมวดวารสาร หัวข้อ"
                fallback="วารสารความคิดและ บันทึกความคิดทีมงาน Living Wealth 365"
              />
            </h2>
          </div>

          <Link
            to={content?.journal?.btnLink || ROUTES.JOURNAL}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-secondary transition-colors shrink-0"
          >
            <EditableText
              fieldKey="home.journal.btnText"
              label="ปุ่มอ่านบทความทั้งหมด"
              fallback="อ่านบทความทั้งหมด"
              maxLengthHint={24}
            />
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {featuredPosts.length === 0 ? (
          <p className="text-sm text-base-content/70 py-6">
            กำลังเตรียมบทความชุดใหม่จาก ทีมงาน Living Wealth 365
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredPosts.map((post, idx) => (
              <Link
                key={post.id || post.slug}
                to={`/journal/${post.slug}`}
                className="group flex flex-col justify-between gap-4 min-w-0"
              >
                <div className="space-y-3.5">
                  <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl bg-base-200/70">
                    <FramedImage
                      src={post.imageUrl}
                      alt={post.title}
                      className="w-full h-full transition-transform duration-500 group-hover:scale-103"
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-xs backdrop-blur-md ${
                        idx === 0
                          ? 'bg-primary text-primary-content'
                          : 'bg-base-100/90 text-primary border border-base-300/60'
                      }`}
                    >
                      {idx === 0 ? 'บทความล่าสุด' : 'แนะนำให้อ่าน'}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-base-content/60 block">
                      {post.pillar || post.category} • {post.readTime || '5 นาที'}
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-primary group-hover:text-secondary transition-colors leading-snug line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-sm text-base-content/75 leading-relaxed line-clamp-2">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary/80 group-hover:text-secondary transition-colors">
                  <span>อ่านเรื่องนี้</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
      )}

      {/* 2. SOFT DISCOVERY OF OFFERINGS (Workshops -> Wealth/AIA -> Minerals) */}
      <section aria-labelledby="home-offerings-heading" className="w-full space-y-12">
        <div className="border-b border-base-300/60 pb-5 space-y-1">
          <span className="text-xs sm:text-sm font-bold text-secondary block">
            <EditableText
              fieldKey="home.offerings.badge"
              label="คำโปรยหมวดบริการหน้าแรก"
              fallback="เมื่อคุณพร้อมลงมือวางแผนและดูแลตัวเองอย่างต่อเนื่อง"
            />
          </span>
          <h2 id="home-offerings-heading" className="editorial-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">
            <EditableText
              fieldKey="home.offerings.title"
              label="หัวข้อหมวดบริการหน้าแรก"
              fallback="บริการ กิจกรรม และสิ่งที่เราคัดสรรไว้ให้คุณ"
            />
          </h2>
        </div>

        {/* Offering A & B: Clean Alternating Open Editorial Split (No Hard 4-Box Bento) */}
        <div className="divide-y divide-base-300/60">
          {/* 01: Workshops */}
          {(workshopsEnabled || isAdmin) && (
          <div className="pb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-secondary">
                <Presentation className="w-4 h-4" aria-hidden="true" />
                <EditableText
                  fieldKey="home.offerings.workshops.badge"
                  label="ป้ายหมวดเวิร์กชอป"
                  fallback="เวิร์กชอปองค์กร & กลุ่มเล็ก"
                />
                {!workshopsEnabled && isAdmin && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[10px] font-black">
                    ซ่อนจาก User
                  </span>
                )}
              </div>
              <h3 className="editorial-display text-2xl sm:text-3xl font-bold text-primary">
                <EditableText
                  fieldKey="home.offerings.workshops.title"
                  label="หัวข้อหมวดเวิร์กชอป"
                  fallback="เวิร์กชอป & ประสบการณ์ลงมือทำจริง"
                />
              </h3>
              <p className="text-sm sm:text-base text-base-content/80 leading-relaxed max-w-2xl">
                <EditableText
                  fieldKey="home.offerings.workshops.desc"
                  label="คำอธิบายหมวดเวิร์กชอป"
                  multiline
                  fallback="กิจกรรมเชิงปฏิบัติการที่ผสานการออกแบบหินมงคล การดูแลสุขภาพใจ และการวางแผนชีวิต-การเงิน มีทั้งรูปแบบองค์กรและกลุ่มเล็ก พร้อมดูรายละเอียดกระบวนการและเสียงตอบรับจากผู้เข้าร่วมจริง"
                />
              </p>
              <Link
                to={ROUTES.WORKSHOPS}
                className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-primary hover:text-secondary transition-colors pt-1"
              >
                <EditableText
                  fieldKey="home.offerings.workshops.cta"
                  label="ปุ่มดูเวิร์กชอป"
                  fallback="ดูหลักสูตรเวิร์กชอปและรีวิว"
                  maxLengthHint={30}
                />
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 rounded-3xl overflow-hidden aspect-16/10 bg-base-200/70">
              <img
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=900&auto=format&fit=crop&q=80"
                alt="บรรยากาศเวิร์กชอป Living Wealth 365"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          )}

          {/* 02: Wealth & AIA Protection */}
          {(wealthEnabled || nonLifeEnabled || isAdmin) && (
          <div className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-3 lg:order-2">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-secondary">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <EditableText
                  fieldKey="home.offerings.wealth.badge"
                  label="ป้ายหมวดการเงินและประกัน"
                  fallback="วางแผนการเงิน ภาษี & ประกัน AIA"
                />
                {!wealthEnabled && !nonLifeEnabled && isAdmin && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[10px] font-black">
                    ซ่อนจาก User
                  </span>
                )}
              </div>
              <h3 className="editorial-display text-2xl sm:text-3xl font-bold text-primary">
                <EditableText
                  fieldKey="home.offerings.wealth.title"
                  label="หัวข้อหมวดการเงินและประกัน"
                  fallback="โครงสร้างการเงินและความคุ้มครองที่เข้าใจง่าย"
                />
              </h3>
              <p className="text-sm sm:text-base text-base-content/80 leading-relaxed max-w-2xl">
                <EditableText
                  fieldKey="home.offerings.wealth.desc"
                  label="คำอธิบายหมวดการเงินและประกัน"
                  multiline
                  fallback="เปรียบเทียบแผนประกันสุขภาพเหมาจ่าย โรคร้ายแรง อุบัติเหตุ และบำนาญหลังเกษียณอย่างเป็นระบบ ช่วยโอนย้ายความเสี่ยงและใช้สิทธิลดหย่อนภาษีให้เหมาะกับจังหวะชีวิต"
                />
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 -ml-3.5">
                {(wealthEnabled || isAdmin) && (
                  <Link
                    to={ROUTES.WEALTH}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm sm:text-base font-bold text-primary hover:bg-[#FFB53B] hover:text-[#332100] transition-colors"
                  >
                    <EditableText
                      fieldKey="home.offerings.wealth.cta1"
                      label="ปุ่มสำรวจแผนประกัน AIA"
                      fallback="สำรวจแผนประกัน AIA & คัดกรองประมาณการเบี้ย"
                      maxLengthHint={42}
                    />
                    {!wealthEnabled && isAdmin && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                        ซ่อน
                      </span>
                    )}
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                )}
                {(nonLifeEnabled || isAdmin) && (
                  <Link
                    to={ROUTES.NON_LIFE}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm sm:text-base font-bold text-primary hover:bg-[#FFB53B] hover:text-[#332100] transition-colors"
                  >
                    <EditableText
                      fieldKey="home.offerings.wealth.cta2"
                      label="ปุ่มประกันวินาศภัย"
                      fallback="ประกันวินาศภัย (รถยนต์ บ้าน & เดินทาง)"
                      maxLengthHint={38}
                    />
                    {!nonLifeEnabled && isAdmin && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[9px] font-black">
                        ซ่อน
                      </span>
                    )}
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 lg:order-1 rounded-3xl zen-surface p-6 sm:p-8 space-y-4">
              <p className="text-xs font-bold tracking-wide text-secondary">
                ความคุ้มครองหลักที่ดูแล
              </p>
              <ul className="space-y-3 text-sm sm:text-base font-semibold text-primary">
                <li className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-base-300/50 pb-2.5">
                  <span>สุขภาพเหมาจ่าย &amp; โรคร้ายแรง</span>
                  <span className="text-xs sm:text-sm text-base-content/75 font-normal">โอนย้ายความเสี่ยงค่ารักษา</span>
                </li>
                <li className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-base-300/50 pb-2.5">
                  <span>ประกันบำนาญ &amp; เตรียมเกษียณ</span>
                  <span className="text-xs sm:text-sm text-base-content/75 font-normal">สร้างกระแสเงินสดระยะยาว</span>
                </li>
                <li className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-base-300/50 pb-2.5">
                  <span>ประกันวินาศภัย รถยนต์ &amp; ทรัพย์สิน</span>
                  <span className="text-xs sm:text-sm text-base-content/75 font-normal">รถ บ้าน เดินทาง &amp; ธุรกิจ</span>
                </li>
                <li className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span>วางแผนลดหย่อนภาษี 2568</span>
                  <span className="text-xs sm:text-sm text-base-content/75 font-normal">จัดสรรสิทธิอย่างคุ้มค่า</span>
                </li>
              </ul>
            </div>
          </div>
          )}

          {/* 03: Curated Minerals (Earth & Energy) */}
          {(earthEnergyEnabled || isAdmin) && (
          <div className="pt-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-secondary">
                  <Gem className="w-4 h-4" aria-hidden="true" />
                  <EditableText
                    fieldKey="home.minerals.badge"
                    label="ป้ายหมวดแร่ธาตุหน้าแรก"
                    fallback="แร่ธาตุธรรมชาติ & งานคัดสรร"
                  />
                  {!earthEnergyEnabled && isAdmin && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 [[data-theme=zen-dark]_&]:text-amber-300 text-[10px] font-black">
                      ซ่อนจาก User
                    </span>
                  )}
                </div>
                <h3 className="editorial-display text-2xl sm:text-3xl font-bold text-primary">
                  <EditableText
                    fieldKey="minerals.title"
                    label="หมวดแร่ธาตุ หัวข้อ"
                    fallback="แร่ธาตุธรรมชาติ คัดสรรตามหลักวิทยาศาสตร์และจักระ"
                  />
                </h3>
              </div>

              <Link
                to={content?.minerals?.btnLink || ROUTES.EARTH_ENERGY}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-secondary transition-colors shrink-0"
              >
                <EditableText
                  fieldKey="minerals.btnText"
                  label="ปุ่มชมคลังแร่ธาตุทั้งหมด"
                  fallback="ชมคลังแร่ธาตุทั้งหมด"
                  maxLengthHint={26}
                />
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            {curatedProducts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {curatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelectForLead={onSelectProduct}
                  />
                ))}
              </div>
            )}
          </div>
          )}
        </div>
      </section>
    </div>
  );
}
