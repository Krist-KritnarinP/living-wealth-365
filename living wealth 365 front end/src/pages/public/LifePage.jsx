import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Sparkles,
  ArrowRight,
  Clock,
  Heart,
  Coins,
  Brain,
  Users,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getPostTypeLabel } from '../../constants/blogMeta';
import { useSiteCustomizer } from '../../context/SiteCustomizerContext';
import { ROUTES } from '../../constants/routes';
import LifeMapTeaser from '../../components/common/LifeMapTeaser';
import FramedImage from '../../components/common/FramedImage';
import EditableText from '../../components/common/EditableText';

export default function LifePage() {
  const { posts, currentUser } = useAuth();
  const { content } = useSiteCustomizer();
  const lifeMapEnabled = Boolean(content?.features?.lifeMapEnabled);
  const isAdmin = currentUser?.role === 'ADMIN';
  const lifePosts = posts.filter((p) => p.pillar === 'LIFE' || p.category?.includes('ชีวิต'));

  if (!lifeMapEnabled && !isAdmin) {
    return (
      <div className="w-full py-16 sm:py-24 px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-2xl mx-auto zen-surface rounded-3xl border border-base-300/60 p-8 sm:p-12 text-center space-y-5 shadow-xs">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-base-300/70 text-base-content/75 text-xs font-black tracking-widest uppercase">
            <Compass className="w-4 h-4" />
            <span>SOON • กำลังพัฒนา</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-primary leading-tight">
            สมดุลชีวิต 6 มิติ (Life Map)
          </h1>
          <p className="text-sm sm:text-base text-base-content/75 leading-relaxed">
            ฟีเจอร์นี้อยู่ระหว่างการปรับปรุงและเตรียมเปิดให้บริการเร็วๆ นี้ ระหว่างนี้คุณสามารถทดลองใช้เครื่องมือวางแผนเกษียณและคำนวณภาษีได้ทันทีครับ
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to={ROUTES.HOME} className="btn btn-primary btn-md rounded-2xl font-bold px-6">
              กลับสู่หน้าแรก
            </Link>
            <Link to={ROUTES.TOOLS} className="btn btn-outline btn-md rounded-2xl font-bold px-6">
              ไปที่ศูนย์รวมเครื่องมือ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-16 lg:space-y-24 py-8">
      {/* Admin-Only Preview Banner when feature is marked SOON */}
      {!lifeMapEnabled && isAdmin && (
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="rounded-2xl bg-amber-500/15 border border-amber-500/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2 font-bold text-amber-900 [[data-theme=zen-dark]_&]:text-amber-200">
              <span className="px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-black tracking-wider">
                SOON
              </span>
              <span>
                ฟีเจอร์ Life Map (/life) ถูกซ่อนจากผู้ใช้ทั่วไปอยู่ — มองเห็นและเข้าดูได้เฉพาะ Admin เท่านั้น
              </span>
            </div>
            <Link
              to={ROUTES.ADMIN_CUSTOMIZER}
              className="btn btn-xs btn-primary rounded-xl font-bold"
            >
              เปิดใช้งานใน Site Customizer
            </Link>
          </div>
        </div>
      )}

      {/* 1. HERO SECTION */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="w-full rounded-3xl zen-surface border border-base-300/60 p-6 sm:p-10 lg:p-16 relative overflow-hidden shadow-xs">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs sm:text-sm font-black tracking-wide shadow-xs">
              <Compass className="w-4 h-4 text-secondary shrink-0" />
              <EditableText
                fieldKey="pages.life.badge"
                label="ป้ายหัวข้อหน้า Life"
                fallback="PILLAR 1: LIFE & LIVING • การออกแบบชีวิต"
              />
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-primary leading-[1.15] tracking-tight">
              <EditableText
                fieldKey="pages.life.titleLine1"
                label="หัวข้อหน้า Life บรรทัด 1"
                fallback="A Life Well Planned."
              />{' '}
              <br />
              <EditableText
                fieldKey="pages.life.titleLine2"
                label="หัวข้อหน้า Life บรรทัด 2"
                fallback="A Life Well Lived."
                className="text-secondary"
              />
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-base-content/80 leading-relaxed">
              <EditableText
                fieldKey="pages.life.desc"
                label="คำอธิบายหน้า Life"
                multiline
                fallback='การวางแผนชีวิตเริ่มจากคำถามง่าย ๆ ว่า "อะไรคือสิ่งที่คุณอยากรักษาไว้มากที่สุด?" เราช่วยคุณสำรวจสมดุลชีวิตทั้ง 6 มิติ เพื่อให้การจัดสรรเวลา สุขภาพ และการเงินสอดคล้องกับสิ่งที่สำคัญกับคุณจริง ๆ'
              />
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#lifemap"
                className="btn btn-primary btn-md rounded-2xl font-bold px-6 shadow-xs gap-2"
              >
                <EditableText
                  fieldKey="pages.life.cta1"
                  label="ปุ่มหลักหน้า Life"
                  fallback="ประเมิน Life Map 6 มิติ"
                  maxLengthHint={28}
                />
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to="/about#talk"
                className="btn btn-secondary btn-outline btn-md rounded-2xl font-bold px-6 gap-2"
              >
                <EditableText
                  fieldKey="pages.life.cta2"
                  label="ปุ่มรองหน้า Life"
                  fallback="ปรึกษาการออกแบบชีวิตกับ ทีมงาน Living Wealth 365"
                  maxLengthHint={44}
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE 6 DIMENSIONS OF LIFE MAP */}
      <section id="lifemap" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24">
        <LifeMapTeaser standalone={true} />
      </section>

      {/* 3. PHILOSOPHY & FRAMEWORK */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <h2 className="text-2xl sm:text-3xl font-black text-primary">
            3 ขั้นตอนวางแผนชีวิตให้ตรงกับสิ่งที่ต้องการ
          </h2>
          <p className="text-sm sm:text-base zen-muted">
            กรอบความคิดที่เราใช้ในการสนทนาและร่วมเดินทางไปกับผู้คนกว่า 100 ครอบครัว
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center font-black text-xl">
              01
            </div>
            <h3 className="text-xl font-bold text-primary">Clarify Your Non-Negotiables</h3>
            <p className="text-sm text-base-content/75 leading-relaxed">
              กำหนดให้ชัดเจนว่าอะไรคือสิ่งที่คุณ "ไม่ยอมแลก" ไม่ว่าจะเป็นสุขภาพของตนเอง เวลาอาหารค่ำกับครอบครัว หรือความสงบสุขในจิตใจ
            </p>
          </div>

          <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center font-black text-xl">
              02
            </div>
            <h3 className="text-xl font-bold text-primary">Build Protective Foundations</h3>
            <p className="text-sm text-base-content/75 leading-relaxed">
              ถ่ายโอนความเสี่ยงทางสุขภาพและอุบัติเหตุ เพื่อให้คุณไม่ต้องกังวลว่าวิกฤตเพียงครั้งเดียวจะมาทำลายเป้าหมายชีวิตที่คุณสร้างมา
            </p>
          </div>

          <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center font-black text-xl">
              03
            </div>
            <h3 className="text-xl font-bold text-primary">Live Fully in Each Season</h3>
            <p className="text-sm text-base-content/75 leading-relaxed">
              เรียนรู้ที่จะมีความสุขในแต่ละฤดูกาลของชีวิต ทั้งช่วงสร้างเนื้อสร้างตัว ช่วงเติบโต และช่วงเกษียณสำราญอย่างมีศักดิ์ศรี
            </p>
          </div>
        </div>
      </section>

      {/* 4. CURATED LIFE ARTICLES & NOTES */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-primary">
              บทความและบันทึกในหมวด Life
            </h2>
            <p className="text-sm zen-muted mt-1">
              ตกผลึกทางความคิดจาก ทีมงาน Living Wealth 365 เพื่อชีวิตที่เบาใจและมีความหมาย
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
          {lifePosts.slice(0, 3).map((post) => (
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
                    {getPostTypeLabel(post.postType)}
                  </span>
                  <span className="zen-muted">• {post.readTime || '5 นาที'}</span>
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

      {/* 5. LET'S TALK INVITATION CTA */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="p-8 sm:p-12 rounded-3xl bg-linear-to-r from-primary/10 via-secondary/10 to-primary/10 border border-secondary/30 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-primary">
            พร้อมออกแบบชีวิตที่คุณอยากรักษาไว้แล้วหรือยัง?
          </h2>
          <p className="text-sm sm:text-base text-base-content/80 max-w-xl mx-auto leading-relaxed">
            ให้คำปรึกษาอย่างเป็นกลาง เพื่อช่วยให้คุณเห็นภาพรวมแผนชีวิตและการเงินของตนเองชัดเจนที่สุด
          </p>
          <div className="flex justify-center">
            <Link
              to="/about#talk"
              className="btn btn-secondary btn-md sm:btn-lg text-white rounded-2xl font-bold px-8 shadow-md gap-2"
            >
              <span>นัดหมาย Let's Talk กับ ทีมงาน Living Wealth 365</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
