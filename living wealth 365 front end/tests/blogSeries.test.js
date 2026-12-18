import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractEpisodeNumber,
  formatEpisodeCode,
  getSeriesNavigation,
  parseArticleBlocks,
  sortSeriesPosts,
} from '../src/utils/blogSeries.js';

test('parseArticleBlocks parses H2, H3, H4, bullets, quotes, images, and paragraphs', () => {
  const md = [
    '## หัวข้อหลักระดับสอง',
    'ย่อหน้าปกติที่มี **ตัวหนา** อยู่ข้างใน',
    '### หัวข้อย่อยระดับสาม',
    '- ข้อที่หนึ่ง\n- ข้อที่สอง',
    '> ประโยคสรุปสำคัญ',
    '![ภาพอธิบายแผนเกษียณ](https://example.com/ep01.webp)',
  ].join('\n\n');

  const blocks = parseArticleBlocks(md);
  assert.equal(blocks.length, 6);
  assert.deepEqual(blocks[0], { type: 'h2', text: 'หัวข้อหลักระดับสอง' });
  assert.deepEqual(blocks[1], { type: 'p', text: 'ย่อหน้าปกติที่มี **ตัวหนา** อยู่ข้างใน' });
  assert.deepEqual(blocks[2], { type: 'h3', text: 'หัวข้อย่อยระดับสาม' });
  assert.deepEqual(blocks[3], { type: 'ul', items: ['ข้อที่หนึ่ง', 'ข้อที่สอง'] });
  assert.deepEqual(blocks[4], { type: 'blockquote', text: 'ประโยคสรุปสำคัญ' });
  assert.deepEqual(blocks[5], {
    type: 'image',
    alt: 'ภาพอธิบายแผนเกษียณ',
    src: 'https://example.com/ep01.webp',
  });
});

test('sortSeriesPosts and getSeriesNavigation link previous and next episodes accurately', () => {
  const posts = [
    { id: '3', slug: 'ep3', title: 'EP3', seriesName: 'Retirement Planning Series', episodeCode: 'EP03', episodeOrder: 3, published: true },
    { id: '1', slug: 'ep1', title: 'EP1', seriesName: 'Retirement Planning Series', episodeCode: 'EP01', episodeOrder: 1, published: true },
    { id: '2', slug: 'ep2', title: 'EP2', seriesName: 'Retirement Planning Series', episodeCode: 'EP02', episodeOrder: 2, published: true },
    { id: '4', slug: 'ep4', title: 'EP4', seriesName: 'Retirement Planning Series', episodeCode: 'EP04', episodeOrder: 4, published: false },
  ];

  const sorted = sortSeriesPosts(posts);
  assert.deepEqual(sorted.map((p) => p.id), ['1', '2', '3', '4']);

  const nav = getSeriesNavigation(posts, posts[2]); // EP2
  assert.equal(nav.prev?.slug, 'ep1');
  assert.equal(nav.next?.slug, 'ep3');
  assert.equal(nav.total, 3); // Draft EP4 excluded from public navigation
  assert.equal(nav.seriesUrl, '/journal?series=Retirement%20Planning%20Series');
});

test('extractEpisodeNumber and formatEpisodeCode fall back cleanly when metadata is missing', () => {
  assert.equal(extractEpisodeNumber({ episodeOrder: 12 }), 12);
  assert.equal(extractEpisodeNumber({ title: 'Ep2 : หลังเกษียณ' }), 2);
  assert.equal(formatEpisodeCode({ title: 'Ep2 : หลังเกษียณ' }), 'EP02');
  assert.equal(formatEpisodeCode({ episodeCode: 'ep07' }), 'EP07');
});
