import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DRAFT_TTL_MS,
  sanitizeDraftData,
  saveDraftToStorage,
  loadDraftFromStorage,
  clearDraftFromStorage,
  pruneExpiredDrafts,
  extractApiError,
} from '../src/utils/draftStorage.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    get length() {
      return map.size;
    },
    key(i) {
      return [...map.keys()][i] ?? null;
    },
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
  };
}

test('draftStorage saves, loads, and clears lightweight CMS drafts', () => {
  const storage = createMemoryStorage();
  const now = 1_700_000_000_000;

  saveDraftToStorage('post_new', { title: 'บทความทดสอบ', content: 'เนื้อหา' }, storage, now);
  const loaded = loadDraftFromStorage('post_new', storage, now + 1000);
  assert.equal(loaded.data.title, 'บทความทดสอบ');
  assert.equal(loaded.savedAt, now);

  clearDraftFromStorage('post_new', storage);
  assert.equal(loadDraftFromStorage('post_new', storage, now + 2000), null);
});

test('draftStorage strips huge base64 data URIs to prevent localStorage bloat', () => {
  const bigBase64 = 'data:image/png;base64,' + 'A'.repeat(3000);
  const sanitized = sanitizeDraftData({
    title: 'Test',
    imageUrl: bigBase64,
    r2Url: 'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/img.jpg',
  });
  assert.equal(sanitized.imageUrl, '');
  assert.equal(sanitized.r2Url, 'https://pub-10dc92b49894448a9fe11f81ccc1e577.r2.dev/img.jpg');
});

test('draftStorage auto-expires and prunes drafts older than 7 days', () => {
  const storage = createMemoryStorage();
  const now = 1_700_000_000_000;

  saveDraftToStorage('post_old', { title: 'Old' }, storage, now);
  saveDraftToStorage('post_fresh', { title: 'Fresh' }, storage, now + DRAFT_TTL_MS - 1000);

  const removed = pruneExpiredDrafts(storage, now + DRAFT_TTL_MS + 1000);
  assert.equal(removed, 1);
  assert.equal(loadDraftFromStorage('post_old', storage, now + DRAFT_TTL_MS + 1000), null);
  assert.equal(loadDraftFromStorage('post_fresh', storage, now + DRAFT_TTL_MS + 1000).data.title, 'Fresh');
});

test('extractApiError prioritizes backend Thai error message', () => {
  assert.equal(
    extractApiError({ response: { data: { error: 'กรุณาระบุเนื้อหาอย่างน้อย 10 ตัวอักษร' } } }),
    'กรุณาระบุเนื้อหาอย่างน้อย 10 ตัวอักษร'
  );
  assert.equal(extractApiError({}, 'ข้อความสำรอง'), 'ข้อความสำรอง');
});
