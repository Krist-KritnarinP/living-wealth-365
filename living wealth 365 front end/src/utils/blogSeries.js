/**
 * Pure helpers for Living Wealth 365 Publishing Guide V1.0:
 * - Markdown block parser supporting ## (H2), ### (H3), #### (H4), lists, quotes, images
 * - Series sorting & previous/next episode navigation
 */

export const SERIES_TAGLINE = 'A Life Well Planned. A Life Well Lived.';

export function extractEpisodeNumber(post) {
  if (!post) return null;
  if (typeof post.episodeOrder === 'number' && Number.isFinite(post.episodeOrder)) {
    return post.episodeOrder;
  }
  const codeMatch = String(post.episodeCode || '').match(/(\d+)/);
  if (codeMatch) return Number(codeMatch[1]);
  const titleMatch = String(post.title || '').match(/\bEP\.?\s*0*(\d+)\b/i);
  if (titleMatch) return Number(titleMatch[1]);
  return null;
}

export function formatEpisodeCode(post) {
  if (post?.episodeCode && String(post.episodeCode).trim()) {
    return String(post.episodeCode).trim().toUpperCase();
  }
  const num = extractEpisodeNumber(post);
  if (!num) return '';
  return `EP${String(num).padStart(2, '0')}`;
}

export function sortSeriesPosts(posts = []) {
  return [...posts].sort((a, b) => {
    const numA = extractEpisodeNumber(a);
    const numB = extractEpisodeNumber(b);
    if (numA !== null && numB !== null && numA !== numB) return numA - numB;
    if (numA !== null && numB === null) return -1;
    if (numA === null && numB !== null) return 1;
    return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
  });
}

export function getSeriesNavigation(posts = [], currentPost) {
  if (!currentPost?.seriesName) return null;
  const seriesPosts = sortSeriesPosts(
    posts.filter(
      (p) =>
        p &&
        p.seriesName === currentPost.seriesName &&
        (p.published !== false || p.id === currentPost.id)
    )
  );
  const index = seriesPosts.findIndex(
    (p) => p.id === currentPost.id || (p.slug && p.slug === currentPost.slug)
  );
  if (index === -1) return null;
  return {
    seriesName: currentPost.seriesName,
    index,
    total: seriesPosts.length,
    prev: index > 0 ? seriesPosts[index - 1] : null,
    next: index < seriesPosts.length - 1 ? seriesPosts[index + 1] : null,
    seriesUrl: `/journal?series=${encodeURIComponent(currentPost.seriesName)}`,
  };
}

export function parseArticleBlocks(content = '') {
  if (!content || typeof content !== 'string') return [];
  return content
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((raw) => raw.trim())
    .filter(Boolean)
    .map((block) => {
      const imgMatch = block.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)$/);
      if (imgMatch) {
        return { type: 'image', alt: imgMatch[1].trim(), src: imgMatch[2].trim() };
      }
      if (block.startsWith('#### ')) {
        return { type: 'h4', text: block.slice(5).trim() };
      }
      if (block.startsWith('### ')) {
        return { type: 'h3', text: block.slice(4).trim() };
      }
      if (block.startsWith('## ')) {
        return { type: 'h2', text: block.slice(3).trim() };
      }
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length > 0 && lines.every((l) => /^[-•]\s+/.test(l))) {
        return {
          type: 'ul',
          items: lines.map((l) => l.replace(/^[-•]\s+/, '').trim()),
        };
      }
      if (block.startsWith('> ')) {
        return {
          type: 'blockquote',
          text: lines.map((l) => l.replace(/^>\s?/, '')).join('\n'),
        };
      }
      return { type: 'p', text: block };
    });
}
