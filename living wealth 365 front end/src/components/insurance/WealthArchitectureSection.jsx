import { Link } from 'react-router-dom';
import { Umbrella, Coins, PieChart, Landmark, ArrowRight } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import FramedImage from '../common/FramedImage';

export function WealthArchitectureSection() {
  return (
    <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-12 animate-fade-in">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h2 className="text-2xl sm:text-3xl font-black text-primary">
          วางแผนการเงิน 4 เสาหลัก
        </h2>
        <p className="text-sm sm:text-base zen-muted">
          สร้างความมั่นคงที่แท้จริง ไม่ให้พายุเศรษฐกิจหรือปัญหาสุขภาพมาสั่นคลอนครอบครัวของคุณ
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center">
            <Umbrella className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-primary">1. การปกป้องความเสี่ยง</h3>
          <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            เกราะป้องกันแรก โอนย้ายค่ารักษาพยาบาลหลักล้าน และคุ้มครองรายได้ของครอบครัวด้วยประกันสุขภาพเหมาจ่ายและโรคร้ายแรง
          </p>
        </div>

        <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-warning/15 text-warning flex items-center justify-center">
            <Coins className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-primary">2. สภาพคล่องฉุกเฉิน</h3>
          <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            สำรองเงินสด 6-12 เดือนของค่าใช้จ่ายในสินทรัพย์ความเสี่ยงต่ำ เพื่อความอุ่นใจเมื่อเกิดเหตุไม่คาดคิด
          </p>
        </div>

        <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-success/15 text-success flex items-center justify-center">
            <PieChart className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-primary">3. การสะสม &amp; เติบโต</h3>
          <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            กระจายการลงทุนระยะยาวในสินทรัพย์คุณภาพ พร้อมบริหารสิทธิประโยชน์ภาษีผ่าน Thai ESG และประกันบำนาญ
          </p>
        </div>

        <div className="p-6 rounded-3xl zen-surface border border-base-300/60 shadow-xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
            <Landmark className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-primary">4. การส่งต่อมรดก</h3>
          <p className="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            วางแผนส่งต่อสินทรัพย์ให้ทายาทอย่างชัดเจน ลดโอกาสเกิดข้อพิพาท และใช้สิทธิประโยชน์ทางภาษีมรดกตามกฎหมาย
          </p>
        </div>
      </div>
    </section>
  );
}

export function WealthArticlesSection({ posts = [] }) {
  if (!posts.length) return null;

  return (
    <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-primary">
            บทวิเคราะห์และการวางแผนการเงิน
          </h2>
          <p className="text-sm zen-muted mt-1">
            เจาะลึกกลยุทธ์ภาษี การคุ้มครอง และความมั่งคั่งระยะยาว
          </p>
        </div>
        <Link
          to={ROUTES.JOURNAL}
          className="btn btn-ghost btn-sm rounded-xl font-bold gap-1 self-start sm:self-auto text-secondary hover:text-primary"
        >
          <span>ดูบทความทั้งหมด</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.slice(0, 3).map((post) => (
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
                <span className="badge badge-sm badge-primary font-bold">
                  {post.category || 'การวางแผนภาษี'}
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
  );
}
