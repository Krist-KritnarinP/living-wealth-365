import { Link } from 'react-router-dom';
import { Activity, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { isFeatureEnabled } from '../../constants/siteCustomizerDefaults';
import { ROUTES } from '../../constants/routes';
import FramedImage from '../../components/common/FramedImage';
import EditableText from '../../components/common/EditableText';
import PageHeroSection from '../../components/common/PageHeroSection';
import PersonalityAssessmentSection from '../../components/wellbeing/PersonalityAssessmentSection';

export default function WellbeingPage() {
  const { posts, currentUser } = useAuth();
  const { content } = useSiteCustomizer();
  const isAdmin = currentUser?.role === 'ADMIN';
  const personalityEnabled = isFeatureEnabled(content, 'personalityToolEnabled');

  const wellbeingPosts = posts.filter(
    (p) => p.published && (p.pillar === 'WELLBEING' || p.category?.includes('สุขภาพ') || p.tags?.includes('Longevity'))
  );

  return (
    <div className="w-full space-y-16 lg:space-y-24 py-8">
      {/* 1. HERO SECTION */}
      <PageHeroSection pageKey="wellbeing" alt="Wellbeing & Longevity">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs sm:text-sm font-black tracking-wide shadow-xs">
          <Activity className="w-4 h-4 text-secondary shrink-0" />
          <EditableText
            fieldKey="pages.wellbeing.badge"
            label="ป้ายหัวข้อหน้า Wellbeing"
            fallback="เสาหลักที่ 3 • สุขภาพระดับเซลล์และอายุวัฒนะ"
          />
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-primary leading-[1.15] tracking-tight">
          <EditableText
            fieldKey="pages.wellbeing.titleLine1"
            label="หัวข้อหน้า Wellbeing บรรทัด 1"
            fallback="ศาสตร์แห่งอายุวัฒนะ"
          />{' '}
          <br />
          <EditableText
            fieldKey="pages.wellbeing.titleLine2"
            label="หัวข้อหน้า Wellbeing บรรทัด 2"
            fallback="Healthspan เหนือ Lifespan"
            className="text-secondary"
          />
        </h1>

        <p className="text-base sm:text-lg lg:text-xl text-base-content/80 leading-relaxed">
          <EditableText
            fieldKey="pages.wellbeing.desc"
            label="คำอธิบายหน้า Wellbeing"
            multiline
            fallback="เป้าหมายของการดูแลสุขภาพคือการมีแรงและปลอดจากโรคเรื้อรังไปพร้อมกับอายุที่เพิ่มขึ้น เราจึงรวมหลักวิทยาศาสตร์การชะลอวัย การเข้าใจบุคลิกภาพ และแนวทางดูแลใจที่ทำตามได้จริงทุกวัน"
          />
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          {(personalityEnabled || isAdmin) && (
            <a
              href="#personality"
              className="btn btn-primary btn-md rounded-2xl font-bold px-6 shadow-xs gap-2"
            >
              <span>ประเมินบุคลิกภาพเชิงจิตวิทยา</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          )}
          <Link
            to="/about#talk"
            className="btn btn-secondary btn-outline btn-md rounded-2xl font-bold px-6 gap-2"
          >
            <EditableText
              fieldKey="pages.wellbeing.cta2"
              label="ปุ่มรองหน้า Wellbeing"
              fallback="ปรึกษาแนวทาง Longevity กับ ทีมงาน Living Wealth 365"
              maxLengthHint={46}
            />
          </Link>
        </div>
      </PageHeroSection>

      {/* 2. PERSONALITY ASSESSMENT (Big Five OCEAN — Fast Screen & Deep Insight) */}
      {(personalityEnabled || isAdmin) && (
        <div className="space-y-3">
          {!personalityEnabled && isAdmin && (
            <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
              <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-xs font-bold text-amber-900 [[data-theme=zen-dark]_&]:text-amber-200">
                ซ่อนจาก User อยู่ — แบบประเมินบุคลิกภาพถูกปิดจากผู้ใช้ทั่วไป (มองเห็นเฉพาะ Admin)
              </div>
            </div>
          )}
          <PersonalityAssessmentSection />
        </div>
      )}

      {/* 3. CURATED WELLBEING ARTICLES */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-primary">
              บทความและวิทยาศาสตร์ในหมวดสุขภาพและอายุวัฒนะ
            </h2>
            <p className="text-sm zen-muted mt-1">
              คำแนะนำด้านการนอน การชะลอวัย และสุขภาพองค์รวมโดย ทีมงาน Living Wealth 365
            </p>
          </div>
          <Link
            to={ROUTES.JOURNAL}
            className="btn btn-ghost btn-sm rounded-xl font-bold gap-1 self-start sm:self-auto text-secondary hover:text-primary"
          >
            <span>ดูวารสารทั้งหมด</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wellbeingPosts.slice(0, 3).map((post) => (
            <Link
              key={post.id || post.slug}
              to={`/journal/${post.slug}`}
              className="p-5 rounded-3xl zen-surface border border-base-300/60 shadow-xs flex flex-col justify-between group hover:border-secondary transition-all"
            >
              <div className="space-y-3">
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-base-200">
                  <FramedImage
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="badge badge-sm badge-secondary font-bold">
                    {post.category || 'ศาสตร์แห่งอายุวัฒนะ'}
                  </span>
                  <span className="zen-muted">• {post.readTime || '6 นาที'}</span>
                </div>
                <h3 className="text-lg font-bold text-primary group-hover:text-secondary transition-colors line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-xs sm:text-sm text-base-content/75 line-clamp-3 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-base-300/40 flex items-center justify-between text-xs font-semibold text-secondary">
                <span>โดย {post.authorName || post.author}</span>
                <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  อ่านต่อ <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
