import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Feather,
  Search,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import FramedImage from '../../components/common/FramedImage';
import { ArticleGridSkeleton } from '../../components/common/Skeletons';
import SlidingGlassTabs from '../../components/common/SlidingGlassTabs';
import EditableText from '../../components/common/EditableText';
import { BLOG_PILLARS, BLOG_MOOD_TYPES, getPostTypeLabel } from '../../constants/blogMeta';
import { formatEpisodeCode, sortSeriesPosts } from '../../utils/blogSeries';

export default function JournalPage() {
  const { posts, loading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPillar, setSelectedPillar] = useState(searchParams.get('pillar') || 'ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const selectedSeries = searchParams.get('series') || 'ALL';

  const seriesList = [...new Set(posts.filter((p) => p.published && p.seriesName).map((p) => p.seriesName))];

  const pillars = [
    { id: 'ALL', label: 'ทั้งหมด' },
    ...BLOG_PILLARS,
  ];

  const types = [
    { id: 'ALL', label: 'ทุกอารมณ์' },
    ...BLOG_MOOD_TYPES,
  ];

  const matchedPosts = posts.filter((post) => {
    if (!post.published) return false;
    const matchesPillar = selectedPillar === 'ALL' || post.pillar === selectedPillar;
    const matchesType = selectedType === 'ALL' || post.postType === selectedType;
    const matchesSeries = selectedSeries === 'ALL' || post.seriesName === selectedSeries;
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      post.title.toLowerCase().includes(searchLower) ||
      (post.excerpt && post.excerpt.toLowerCase().includes(searchLower)) ||
      (post.tags && post.tags.toLowerCase().includes(searchLower)) ||
      (post.episodeCode && post.episodeCode.toLowerCase().includes(searchLower));
    return matchesPillar && matchesType && matchesSeries && matchesSearch;
  });

  const filteredPosts = selectedSeries !== 'ALL' ? sortSeriesPosts(matchedPosts) : matchedPosts;

  const handleSelectSeries = (series) => {
    const next = new URLSearchParams(searchParams);
    if (series === 'ALL') next.delete('series');
    else next.set('series', series);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="w-full space-y-12 py-8">
      {/* 1. HERO BANNER */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="w-full rounded-3xl zen-surface p-6 sm:p-10 lg:p-14 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs sm:text-sm font-black tracking-wide shadow-xs">
            <Feather className="w-4 h-4 text-secondary shrink-0" />
            <EditableText
              fieldKey="pages.journal.badge"
              label="ป้ายหัวข้อหน้าวารสาร"
              fallback="วารสาร • คลังความรู้และบันทึกความคิด"
            />
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-primary leading-tight">
            <EditableText
              fieldKey="pages.journal.title"
              label="หัวข้อหน้าวารสาร"
              fallback="วารสาร คลังความคิด และ บันทึกความคิดทีมงาน Living Wealth 365"
            />
          </h1>

          <p className="text-sm sm:text-base text-base-content/80 max-w-2xl mx-auto leading-relaxed">
            <EditableText
              fieldKey="pages.journal.desc"
              label="คำอธิบายหน้าวารสาร"
              multiline
              fallback="พื้นที่บันทึกการเรียนรู้ เรื่องราวการเดินทางสู่แหล่งกำเนิดหินธรรมชาติ บทสนทนาเรื่องชีวิตและการเงิน และการสำรวจความหมายของการใช้ชีวิตที่ดี"
            />
          </p>

          {/* Quick Search */}
          <div className="pt-2 max-w-md mx-auto relative">
            <Search className="w-4 h-4 text-base-content/50 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ค้นหาบทความ, หัวข้อ, หรือ #แท็ก..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input input-md w-full rounded-2xl pl-11 pr-4 bg-base-100 border-base-300 shadow-xs text-sm"
            />
          </div>
        </div>
        {/* Series Filter Rail (Publishing Guide V1.0 §01/§04) */}
        {seriesList.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs sm:text-sm font-bold text-base-content/75 whitespace-nowrap shrink-0">
              ซีรีส์บทความ:
            </span>
            <button
              type="button"
              onClick={() => handleSelectSeries('ALL')}
              className={`btn btn-xs rounded-full font-bold ${
                selectedSeries === 'ALL' ? 'btn-primary' : 'btn-ghost border border-base-300/60'
              }`}
            >
              ทุกบทความ
            </button>
            {seriesList.map((series) => (
              <button
                key={series}
                type="button"
                onClick={() => handleSelectSeries(series)}
                className={`btn btn-xs rounded-full font-bold ${
                  selectedSeries === series ? 'btn-secondary' : 'btn-ghost border border-base-300/60'
                }`}
              >
                {series}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 2. DUAL SINGLE-ROW GLIDING FILTER RAILS (PILLARS & TYPES) */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-3">
        {/* Pillar Rail */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs sm:text-sm font-bold text-base-content/75 whitespace-nowrap shrink-0">
            เสาหลัก:
          </span>
          <div className="min-w-0 flex-1">
            <SlidingGlassTabs
              tabs={pillars}
              activeId={selectedPillar}
              onChange={setSelectedPillar}
              ariaLabel="กรองบทความตามเสาหลัก"
            />
          </div>
        </div>

        {/* Content Mood / Purpose Rail */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs sm:text-sm font-bold text-base-content/75 whitespace-nowrap shrink-0">
            อารมณ์เนื้อหา:
          </span>
          <div className="min-w-0 flex-1">
            <SlidingGlassTabs
              tabs={types}
              activeId={selectedType}
              onChange={setSelectedType}
              variant="secondary"
              size="sm"
              ariaLabel="กรองบทความตามอารมณ์และจุดประสงค์เนื้อหา"
            />
          </div>
        </div>
        {/* Series Filter Rail (Publishing Guide V1.0 §01/§04) */}
        {seriesList.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs sm:text-sm font-bold text-base-content/75 whitespace-nowrap shrink-0">
              ซีรีส์บทความ:
            </span>
            <button
              type="button"
              onClick={() => handleSelectSeries('ALL')}
              className={`btn btn-xs rounded-full font-bold ${
                selectedSeries === 'ALL' ? 'btn-primary' : 'btn-ghost border border-base-300/60'
              }`}
            >
              ทุกบทความ
            </button>
            {seriesList.map((series) => (
              <button
                key={series}
                type="button"
                onClick={() => handleSelectSeries(series)}
                className={`btn btn-xs rounded-full font-bold ${
                  selectedSeries === series ? 'btn-secondary' : 'btn-ghost border border-base-300/60'
                }`}
              >
                {series}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 3. POSTS GRID */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        {loading && filteredPosts.length === 0 ? (
          <ArticleGridSkeleton count={6} />
        ) : filteredPosts.length === 0 ? (
          <div className="p-12 text-center rounded-3xl zen-surface border border-base-300/60 space-y-3">
            <BookOpen className="w-12 h-12 text-base-content/30 mx-auto" />
            <h3 className="text-lg font-bold text-base-content/70">ไม่พบบทความที่ค้นหา</h3>
            <p className="text-sm zen-muted">ลองปรับเปลี่ยนคำค้นหา หรือเลือกดูทุกหมวดหมู่</p>
            <button
              onClick={() => {
                setSelectedPillar('ALL');
                setSelectedType('ALL');
                handleSelectSeries('ALL');
                setSearchTerm('');
              }}
              className="btn btn-secondary btn-sm rounded-xl font-bold"
            >
              รีเซ็ตตัวกรอง
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredPosts.map((post) => (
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

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {formatEpisodeCode(post) && (
                      <span className="badge badge-sm badge-outline border-secondary/50 text-secondary font-black">
                        {formatEpisodeCode(post)}
                      </span>
                    )}
                    <span className="badge badge-sm badge-primary font-bold">
                      {post.pillar || post.category}
                    </span>
                    {post.postType && (
                      <span className="badge badge-sm badge-secondary font-bold">
                        {getPostTypeLabel(post.postType)}
                      </span>
                    )}
                    <span className="zen-muted ml-auto">• {post.readTime || '5 นาที'}</span>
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
        )}
        {/* Series Filter Rail (Publishing Guide V1.0 §01/§04) */}
        {seriesList.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs sm:text-sm font-bold text-base-content/75 whitespace-nowrap shrink-0">
              ซีรีส์บทความ:
            </span>
            <button
              type="button"
              onClick={() => handleSelectSeries('ALL')}
              className={`btn btn-xs rounded-full font-bold ${
                selectedSeries === 'ALL' ? 'btn-primary' : 'btn-ghost border border-base-300/60'
              }`}
            >
              ทุกบทความ
            </button>
            {seriesList.map((series) => (
              <button
                key={series}
                type="button"
                onClick={() => handleSelectSeries(series)}
                className={`btn btn-xs rounded-full font-bold ${
                  selectedSeries === series ? 'btn-secondary' : 'btn-ghost border border-base-300/60'
                }`}
              >
                {series}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
