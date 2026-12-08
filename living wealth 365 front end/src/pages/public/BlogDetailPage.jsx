import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, User, Share2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROUTES } from '../../constants/routes';
import { resolveAssetUrl } from '../../api';
import { stripImageFrame } from '../../utils/imageFrame';
import LeadCaptureForm from '../../components/forms/LeadCaptureForm';
import RelatedToolBanner from '../../components/tools/RelatedToolBanner';
import { ArticleDetailSkeleton } from '../../components/common/Skeletons';

// Helper to render bold (**text**) and inline formatting
function renderInlineFormatting(text) {
  if (!text || typeof text !== 'string') return text;
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-bold text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export default function BlogDetailPage() {
  const { slug } = useParams();
  const { posts, loading } = useAuth();
  const { showToast } = useToast();

  const match = posts.find((p) => p.slug === slug);
  if (!match && loading) return <ArticleDetailSkeleton />;
  const post = match || posts[0];

  if (!post) {
    return (
      <div className="w-full text-center py-20">
        <p className="text-lg">ไม่พบบทความที่คุณค้นหา</p>
        <Link to={ROUTES.BLOG} className="btn btn-primary mt-4">
          กลับสู่หน้ารวมบทความ
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-12 lg:space-y-16 py-8">
      <article className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 max-w-4xl mx-auto space-y-8">
        {/* Back Link */}
        <Link
          to={ROUTES.JOURNAL}
          className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-secondary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับไปหน้าวารสาร & บันทึกความคิดทีมงาน Living Wealth 365</span>
        </Link>

        {/* Title & Metadata */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-primary text-xs font-bold px-3 py-1">
              {post.pillar || post.category}
            </span>
            {post.postType && post.postType !== 'ARTICLE' && (
              <span className="badge badge-secondary text-xs font-bold px-3 py-1">
                {post.postType === 'TOPS_NOTES' ? "บันทึกความคิดทีมงาน Living Wealth 365" : post.postType === 'JOURNEY' ? "เรื่องราวการเดินทางทีมงาน Living Wealth 365" : 'Exploring'}
              </span>
            )}
            {post.category && post.category !== post.pillar && (
              <span className="badge badge-outline text-xs font-semibold px-2.5 py-1">
                {post.category}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-primary leading-tight">
            {post.title}
          </h1>

          {post.tags && (
            <div className="text-xs font-semibold text-secondary">
              {post.tags}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-base-content/70 border-y border-base-300 py-3">
            <span className="flex items-center gap-1.5 font-semibold text-primary">
              <User className="w-4 h-4 text-secondary" />
              {post.authorName ||
                (typeof post.author === 'object'
                  ? post.author?.name || post.author?.username || 'ทีมงาน Living Wealth 365'
                  : post.author || 'ทีมงาน Living Wealth 365')}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              เวลาอ่าน {post.readTime || '3 นาที'}
            </span>
            <span>•</span>
            <span>
              เผยแพร่เมื่อ:{' '}
              {post.publishedAt ||
                (post.createdAt
                  ? new Date(post.createdAt).toLocaleDateString('th-TH', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'ล่าสุด')}
            </span>
          </div>
        </div>

        {/* Featured Image */}
        <div className="w-full rounded-3xl overflow-hidden shadow-lg border border-base-300 bg-base-200/40 flex justify-center">
          <img
            src={resolveAssetUrl(
              stripImageFrame(post.imageUrl),
              'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&auto=format&fit=crop&q=80'
            )}
            alt={post.title}
            className="w-full max-h-195 object-contain"
            onError={(e) => {
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&auto=format&fit=crop&q=80';
            }}
          />
        </div>

        {/* Excerpt Box */}
        <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20 text-base sm:text-lg font-medium text-base-content/85 leading-relaxed italic">
          "{post.excerpt}"
        </div>

        {/* Article Body */}
        <div className="zen-surface rounded-3xl p-6 sm:p-10 border border-base-300/60 shadow-xs space-y-6 text-base sm:text-lg text-base-content/85 leading-relaxed">
          <div className="prose max-w-none space-y-6">
            {post.content.split('\n\n').map((paragraph, idx) => {
              const trimmed = paragraph.trim();
              const imgMatch = trimmed.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)$/);
              if (imgMatch) {
                return (
                  <figure key={idx} className="my-6 rounded-2xl overflow-hidden border border-base-300/70 bg-base-200/30 shadow-sm">
                    <img
                      src={resolveAssetUrl(imgMatch[2])}
                      alt={imgMatch[1] || post.title}
                      loading="lazy"
                      className="w-full h-auto object-contain mx-auto"
                    />
                  </figure>
                );
              }
              if (paragraph.startsWith('### ')) {
                return (
                  <h3 key={idx} className="text-xl sm:text-2xl font-black text-primary pt-4">
                    {paragraph.replace('### ', '')}
                  </h3>
                );
              }
              if (paragraph.startsWith('#### ')) {
                return (
                  <h4 key={idx} className="text-lg sm:text-xl font-bold text-secondary pt-2">
                    {paragraph.replace('#### ', '')}
                  </h4>
                );
              }
              if (paragraph.startsWith('- ')) {
                return (
                  <ul key={idx} className="space-y-2 pl-4 list-disc">
                    {paragraph.split('\n').map((item, iIdx) => (
                      <li key={iIdx} className="text-base">
                        {renderInlineFormatting(item.replace('- ', ''))}
                      </li>
                    ))}
                  </ul>
                );
              }
              if (paragraph.startsWith('> ')) {
                return (
                  <blockquote key={idx} className="p-4 rounded-xl border-l-4 border-secondary bg-secondary/10 text-base italic">
                    {renderInlineFormatting(paragraph.replace('> ', ''))}
                  </blockquote>
                );
              }
              return (
                <p key={idx} className="leading-relaxed">
                  {renderInlineFormatting(paragraph)}
                </p>
              );
            })}
          </div>
        </div>

        {/* Action Share & CTA */}
        <div className="p-6 rounded-2xl zen-surface border border-base-300 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-primary">
            <Share2 className="w-4 h-4 text-secondary" />
            <span>แบ่งปันความรู้นี้ให้เพื่อนและคนที่คุณรัก</span>
          </div>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: post.title, url: window.location.href });
              } else {
                navigator.clipboard.writeText(window.location.href);
                showToast('คัดลอกลิงก์บทความเรียบร้อยแล้ว!', 'success');
              }
            }}
            className="btn btn-outline btn-sm rounded-xl font-bold"
          >
            แชร์บทความ
          </button>
        </div>
      </article>

      {/* Related LW365 Financial Tool CTA */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 max-w-4xl mx-auto">
        <RelatedToolBanner post={post} />
      </section>

      {/* Consult on this topic */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 max-w-4xl mx-auto">
        <LeadCaptureForm
          defaultInterest={`ปรึกษาเรื่อง: ${post.title}`}
          title="ต้องการคำปรึกษาเจาะลึกเกี่ยวกับเรื่องนี้?"
          subtitle="ให้ผู้เชี่ยวชาญจาก Living Wealth 365 ช่วยคำนวณและวางแผนให้คุณแบบเฉพาะบุคคล"
        />
      </section>
    </div>
  );
}
