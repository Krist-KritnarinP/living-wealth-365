import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, User, Share2, Layers, FileText, Download, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROUTES } from '../../constants/routes';
import { getPostTypeLabel } from '../../constants/blogMeta';
import { postsApi, resolveAssetUrl } from '../../api';
import { stripImageFrame } from '../../utils/imageFrame';
import { copyText } from '../../utils/copyText';
import {
  SERIES_TAGLINE,
  formatEpisodeCode,
  getSeriesNavigation,
  parseArticleBlocks,
} from '../../utils/blogSeries';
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

  const cachedPost = posts.find((p) => p.slug === slug) || null;
  const [fetchedDetail, setFetchedDetail] = useState({ slug: null, data: null });
  const [inlinePdfSlug, setInlinePdfSlug] = useState(null);
  const showInlinePdf = inlinePdfSlug === slug;

  const hasCachedContent = Boolean(cachedPost?.content);
  const activeFullPost = fetchedDetail.slug === slug ? fetchedDetail.data : null;
  const fetchingDetail = Boolean(slug && !hasCachedContent && fetchedDetail.slug !== slug);

  useEffect(() => {
    if (!slug || hasCachedContent) return undefined;
    let cancelled = false;
    postsApi
      .getBySlug(slug)
      .then((data) => {
        if (!cancelled) setFetchedDetail({ slug, data: data || null });
      })
      .catch(() => {
        if (!cancelled) setFetchedDetail({ slug, data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [slug, hasCachedContent]);

  const post = activeFullPost || cachedPost;
  if ((!post && (loading || fetchingDetail)) || (post && !post.content && fetchingDetail)) {
    return <ArticleDetailSkeleton />;
  }

  if (!post) {
    return (
      <div className="w-full text-center py-20 space-y-4">
        <title>ไม่พบบทความ | Living Wealth 365</title>
        <p className="text-lg font-bold text-primary">ไม่พบบทความที่คุณค้นหา</p>
        <Link to={ROUTES.JOURNAL} className="btn btn-primary rounded-full px-6">
          กลับสู่หน้ารวมวารสารและบทความ
        </Link>
      </div>
    );
  }

  const epCode = formatEpisodeCode(post);
  const seriesNav = getSeriesNavigation(posts, post);
  const blocks = parseArticleBlocks(post.content || '');
  const hasClosingTagline = (post.content || '').includes(SERIES_TAGLINE);
  const rawPdfUrl = String(post.pdfUrl || '').trim();
  const resolvedPdfUrl = rawPdfUrl ? resolveAssetUrl(rawPdfUrl) : '';
  const isSafeInlinePdf = Boolean(
    resolvedPdfUrl &&
      (/^\/(?![/\\])/.test(resolvedPdfUrl) ||
        /^https:\/\/[a-z0-9-]+\.r2\.dev\//i.test(resolvedPdfUrl)) &&
      /\.pdf(\?|#|$)/i.test(resolvedPdfUrl)
  );
  const inlinePdfSrc = isSafeInlinePdf
    ? resolvedPdfUrl.includes('#')
      ? resolvedPdfUrl
      : `${resolvedPdfUrl}#view=FitH`
    : '';
  const pageTitle = post.seoTitle ? `${post.seoTitle} | Living Wealth 365` : `${post.title} | Living Wealth 365`;
  const metaDesc =
    post.metaDescription ||
    post.excerpt ||
    'ความรู้และเครื่องมือวางแผนการเงิน ภาษี ประกัน สุขภาพ และการใช้ชีวิต โดยทีมงาน Living Wealth 365';

  return (
    <div className="w-full space-y-12 lg:space-y-16 py-8">
      <title>{pageTitle}</title>
      <meta name="description" content={metaDesc} />

      <article className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 max-w-4xl mx-auto space-y-8">
        {/* Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={seriesNav ? seriesNav.seriesUrl : ROUTES.JOURNAL}
            className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-secondary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {seriesNav
                ? `กลับสู่หน้ารวม ${seriesNav.seriesName}`
                : 'กลับไปหน้าวารสาร & บทความ Living Wealth 365'}
            </span>
          </Link>
          {seriesNav && (
            <span className="text-xs font-bold text-base-content/60 tabular-nums">
              ตอนที่ {seriesNav.index + 1} / {seriesNav.total}
            </span>
          )}
        </div>

        {/* Title & Metadata */}
        <div className="space-y-4">
          {/* Series & Episode Line above H1 (Publishing Guide V1.0 §03) */}
          {(post.seriesName || epCode) && (
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-secondary">
              <Layers className="w-4 h-4 shrink-0" />
              {post.seriesName && <span>{post.seriesName}</span>}
              {epCode && (
                <span className="px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary border border-secondary/30 font-extrabold">
                  {epCode}
                </span>
              )}
              {post.chapter && (
                <span className="text-base-content/65 font-semibold">• {post.chapter}</span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-primary text-xs font-bold px-3 py-1">
              {post.pillar || post.category}
            </span>
            {post.postType && (
              <span className="badge badge-secondary text-xs font-bold px-3 py-1">
                {getPostTypeLabel(post.postType)}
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
              เวลาอ่าน {post.readTime || '5 นาที'}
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
            {resolvedPdfUrl && (
              <>
                <span>•</span>
                <a
                  href="#article-pdf-attachment"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error/12 border border-error/25 text-error font-bold hover:bg-error/20 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>มีเอกสาร PDF แนบ</span>
                </a>
              </>
            )}
          </div>
        </div>

        {/* Featured Image */}
        <div className="w-full rounded-3xl overflow-hidden shadow-lg border border-base-300 bg-base-200/40 flex justify-center">
          <img
            src={resolveAssetUrl(
              stripImageFrame(post.imageUrl),
              'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&auto=format&fit=crop&q=80'
            )}
            alt={post.imageAlt || post.title}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="w-full max-h-195 object-contain"
            onError={(e) => {
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&auto=format&fit=crop&q=80';
            }}
          />
        </div>

        {/* Excerpt Box */}
        {post.excerpt && (
          <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20 text-base sm:text-lg font-medium text-base-content/85 leading-relaxed italic">
            "{post.excerpt}"
          </div>
        )}

        {/* Article Body (H2/H3/H4/Lists/Quotes/Images) */}
        <div className="zen-surface rounded-3xl p-6 sm:p-10 border border-base-300/60 shadow-xs space-y-6 text-base sm:text-lg text-base-content/85 leading-relaxed">
          <div className="prose max-w-none space-y-6">
            {blocks.map((block, idx) => {
              if (block.type === 'image') {
                return (
                  <figure
                    key={idx}
                    className="my-6 rounded-2xl overflow-hidden border border-base-300/70 bg-base-200/30 shadow-sm"
                  >
                    <img
                      src={resolveAssetUrl(block.src)}
                      alt={block.alt || post.imageAlt || post.title}
                      loading="lazy"
                      className="w-full h-auto object-contain mx-auto"
                    />
                    {block.alt && (
                      <figcaption className="px-4 py-2 text-xs text-base-content/65 text-center border-t border-base-300/40">
                        {block.alt}
                      </figcaption>
                    )}
                  </figure>
                );
              }
              if (block.type === 'h2') {
                return (
                  <h2 key={idx} className="text-xl sm:text-2xl font-black text-primary pt-4 leading-snug">
                    {renderInlineFormatting(block.text)}
                  </h2>
                );
              }
              if (block.type === 'h3') {
                return (
                  <h3 key={idx} className="text-lg sm:text-xl font-bold text-primary pt-3 leading-snug">
                    {renderInlineFormatting(block.text)}
                  </h3>
                );
              }
              if (block.type === 'h4') {
                return (
                  <h4 key={idx} className="text-base sm:text-lg font-bold text-secondary pt-2">
                    {renderInlineFormatting(block.text)}
                  </h4>
                );
              }
              if (block.type === 'ul') {
                return (
                  <ul key={idx} className="space-y-2 pl-5 list-disc">
                    {block.items.map((item, iIdx) => (
                      <li key={iIdx} className="text-base leading-relaxed">
                        {renderInlineFormatting(item)}
                      </li>
                    ))}
                  </ul>
                );
              }
              if (block.type === 'blockquote') {
                return (
                  <blockquote
                    key={idx}
                    className="p-4 sm:p-5 rounded-xl border-l-4 border-secondary bg-secondary/10 text-base italic whitespace-pre-line"
                  >
                    {renderInlineFormatting(block.text)}
                  </blockquote>
                );
              }
              return (
                <p key={idx} className="leading-relaxed whitespace-pre-line">
                  {renderInlineFormatting(block.text)}
                </p>
              );
            })}
          </div>

          {/* Closing Brand Tagline (Publishing Guide V1.0 §03) */}
          {!hasClosingTagline && (
            <div className="pt-6 mt-6 border-t border-base-300/50 text-center">
              <p className="text-sm sm:text-base font-bold italic text-primary/80 tracking-wide">
                {SERIES_TAGLINE}
              </p>
            </div>
          )}
        </div>

        {/* Attached PDF Document (Inline Viewer + Download) */}
        {resolvedPdfUrl && (
          <section
            id="article-pdf-attachment"
            className="zen-surface rounded-3xl p-5 sm:p-7 border border-primary/20 shadow-xs space-y-4 scroll-mt-24"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-error/12 text-error border border-error/20 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-secondary">
                    เอกสารประกอบบทความ
                  </div>
                  <h2 className="text-base sm:text-lg font-black text-primary leading-snug">
                    ดาวน์โหลดหรือเปิดอ่านไฟล์ PDF ประกอบบทความ
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {isSafeInlinePdf && (
                  <button
                    type="button"
                    onClick={() => setInlinePdfSlug((prev) => (prev === slug ? null : slug))}
                    className="btn btn-outline btn-sm rounded-xl border-base-300 font-bold gap-1.5"
                  >
                    {showInlinePdf ? (
                      <>
                        <EyeOff className="w-4 h-4" />
                        <span>ซ่อนตัวอย่าง PDF</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        <span>เปิดอ่านในหน้านี้</span>
                      </>
                    )}
                  </button>
                )}
                <a
                  href={resolvedPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm rounded-xl font-bold gap-1.5 shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>ดาวน์โหลด PDF</span>
                </a>
              </div>
            </div>

            {isSafeInlinePdf && showInlinePdf && (
              <div className="space-y-2">
                <div className="rounded-2xl overflow-hidden border border-base-300/70 bg-base-200/40">
                  <iframe
                    src={inlinePdfSrc}
                    title={`เอกสาร PDF ประกอบบทความ ${post.title}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-[65vh] min-h-[380px] max-h-[720px] bg-white"
                  />
                </div>
                <p className="sm:hidden text-[11px] text-base-content/60 text-center">
                  หากบนมือถือเลื่อนดูหลายหน้าไม่สะดวก แตะปุ่ม &ldquo;ดาวน์โหลด PDF&rdquo; ด้านบนเพื่อเปิดเต็มจอครับ/ค่ะ
                </p>
              </div>
            )}
          </section>
        )}

        {/* Series Prev / Next Episode Navigation (Publishing Guide V1.0 §04) */}
        {seriesNav && (seriesNav.prev || seriesNav.next) && (
          <nav
            aria-label="นำทางตอนในซีรีส์"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {seriesNav.prev ? (
              <Link
                to={`/journal/${seriesNav.prev.slug}`}
                className="p-4 sm:p-5 rounded-2xl zen-surface border border-base-300/60 hover:border-primary/50 transition-all group flex flex-col gap-1"
              >
                <span className="text-xs font-bold text-base-content/60 inline-flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                  ตอนก่อนหน้า ({formatEpisodeCode(seriesNav.prev)})
                </span>
                <span className="text-sm sm:text-base font-bold text-primary group-hover:text-secondary line-clamp-2">
                  {seriesNav.prev.title}
                </span>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {seriesNav.next && (
              <Link
                to={`/journal/${seriesNav.next.slug}`}
                className="p-4 sm:p-5 rounded-2xl zen-surface border border-base-300/60 hover:border-primary/50 transition-all group flex flex-col gap-1 sm:items-end sm:text-right"
              >
                <span className="text-xs font-bold text-secondary inline-flex items-center gap-1">
                  ตอนถัดไป ({formatEpisodeCode(seriesNav.next)})
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
                <span className="text-sm sm:text-base font-bold text-primary group-hover:text-secondary line-clamp-2">
                  {seriesNav.next.title}
                </span>
              </Link>
            )}
          </nav>
        )}

        {/* Action Share & CTA */}
        <div className="p-6 rounded-2xl zen-surface border border-base-300 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-primary">
            <Share2 className="w-4 h-4 text-secondary" />
            <span>แบ่งปันความรู้นี้ให้เพื่อนและคนที่คุณรัก</span>
          </div>
          <div className="flex items-center gap-2">
            {seriesNav && (
              <Link to={seriesNav.seriesUrl} className="btn btn-ghost btn-sm rounded-xl font-bold">
                ดูครบทุกตอนในซีรีส์
              </Link>
            )}
            <button
              onClick={async () => {
                if (navigator.share) {
                  navigator.share({ title: post.title, url: window.location.href }).catch(() => {});
                } else {
                  const ok = await copyText(window.location.href);
                  if (ok) {
                    showToast('คัดลอกลิงก์บทความเรียบร้อยแล้ว', 'success');
                  } else {
                    showToast('ไม่สามารถคัดลอกลิงก์ได้ในเบราว์เซอร์นี้', 'error');
                  }
                }
              }}
              className="btn btn-outline btn-sm rounded-xl font-bold"
            >
              แชร์บทความ
            </button>
          </div>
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
