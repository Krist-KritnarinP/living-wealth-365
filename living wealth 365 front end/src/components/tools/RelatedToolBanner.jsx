import { Link } from 'react-router-dom';
import { Wallet, ArrowRight, Calculator } from 'lucide-react';
import { ROUTES } from '../../constants/routes';

export default function RelatedToolBanner({ post }) {
  const haystack = `${post?.title || ''} ${post?.category || ''} ${post?.tags || ''} ${post?.pillar || ''}`.toLowerCase();
  const isTaxFocused = haystack.includes('ภาษี') || haystack.includes('tax');

  const tool = isTaxFocused
    ? {
        badge: 'เครื่องมือวางแผนการเงินที่เกี่ยวข้อง',
        title: 'ทดลองคำนวณภาษี 2568 และสิทธิลดหย่อนของคุณ',
        desc: 'แปลงความรู้จากบทความสู่ตัวเลขจริง เพื่อดูฐานภาษีและแผนลดหย่อนที่เหมาะสมกับรายได้ของคุณ',
        cta: 'เปิดเครื่องคำนวณภาษี 2568',
        to: ROUTES.TAX,
        icon: Calculator,
      }
    : {
        badge: 'จากความรู้ สู่การลงมือวางแผนชีวิต',
        title: 'ทดลองคำนวณงบประมาณและแผนเกษียณของคุณ',
        desc: 'สำรวจค่าใช้จ่ายหลังเกษียณ เปรียบเทียบรายได้คาดการณ์ และจำลองแนวโน้มเงินสะสมได้ทันทีโดยเลือกความเป็นส่วนตัวตาม PDPA ได้เอง',
        cta: 'เปิดเครื่องคำนวณงบหลังเกษียณ',
        to: ROUTES.TOOL_RETIREMENT_BUDGET,
        icon: Wallet,
      };

  const Icon = tool.icon;

  return (
    <aside
      aria-label="เครื่องมือวางแผนการเงินที่เกี่ยวข้องกับบทความ"
      className="rounded-3xl bg-[#023E8D] dark:bg-[#0D2444] text-white p-6 sm:p-8 shadow-lg border border-[#023E8D]/80 dark:border-primary/30 flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div className="flex items-start gap-4 max-w-2xl">
        <div className="w-12 h-12 rounded-2xl bg-secondary/20 border border-secondary/40 text-secondary flex items-center justify-center shrink-0">
          <Icon className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary block">
            {tool.badge}
          </span>
          <h3 className="text-lg sm:text-xl font-black text-white leading-snug">
            {tool.title}
          </h3>
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
            {tool.desc}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <Link
          to={tool.to}
          className="btn btn-secondary text-secondary-content rounded-2xl min-h-12 px-5 font-bold gap-2"
        >
          <span>{tool.cta}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link
          to={ROUTES.TOOLS}
          className="btn btn-ghost text-white hover:bg-white/10 rounded-2xl min-h-12 px-4 font-semibold"
        >
          ดูเครื่องมือทั้งหมด
        </Link>
      </div>
    </aside>
  );
}
