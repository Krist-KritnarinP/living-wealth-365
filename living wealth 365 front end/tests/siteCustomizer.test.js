import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SITE_CONTENT,
  FEATURE_VISIBILITY_GROUPS,
  FEATURE_VISIBILITY_ITEMS,
  isFeatureEnabled,
  getByPath,
  setByPath,
  deleteByPath,
  extractOverrides,
} from '../src/constants/siteCustomizerDefaults.js';

describe('Site Customizer Configuration & Path Helpers', () => {
  test('DEFAULT_SITE_CONTENT has all essential root sections', () => {
    const requiredSections = [
      'announcement',
      'brand',
      'hero',
      'gateways',
      'narrative',
      'minerals',
      'journal',
      'leadForm',
      'footer',
    ];

    for (const section of requiredSections) {
      assert.ok(
        DEFAULT_SITE_CONTENT[section],
        `Missing required section: ${section}`
      );
    }

    assert.equal(typeof DEFAULT_SITE_CONTENT.announcement.enabled, 'boolean');
    assert.equal(DEFAULT_SITE_CONTENT.brand.adminAName, 'ทีมงาน Living Wealth 365');
    assert.equal(DEFAULT_SITE_CONTENT.brand.adminBName, 'ทีมงาน Living Wealth 365');
  });

  test('getByPath retrieves deeply nested properties accurately', () => {
    const title = getByPath(DEFAULT_SITE_CONTENT, 'hero.titleLine1');
    assert.equal(title, 'วันนี้... อะไรคือสิ่งที่คุณ');

    const gateway1Title = getByPath(
      DEFAULT_SITE_CONTENT,
      'gateways.living.title'
    );
    assert.equal(gateway1Title, 'วิถีชีวิตและสุขภาพ');

    const fallbackVal = getByPath(
      DEFAULT_SITE_CONTENT,
      'nonexistent.deep.path',
      'DEFAULT_FALLBACK'
    );
    assert.equal(fallbackVal, 'DEFAULT_FALLBACK');
  });

  test('setByPath creates an immutable updated clone without mutating source', () => {
    const original = { hero: { title: 'Old Title' }, count: 1 };
    const updated = setByPath(original, 'hero.title', 'New Title');

    assert.equal(original.hero.title, 'Old Title');
    assert.equal(updated.hero.title, 'New Title');
    assert.equal(updated.count, 1);
  });

  test('setByPath handles newly created nested branches', () => {
    const original = {};
    const updated = setByPath(original, 'custom.nested.banner.text', 'Hello World');

    assert.equal(updated.custom.nested.banner.text, 'Hello World');
  });

  test('updating gateway categories and announcement retains valid JSON export', () => {
    let config = { ...DEFAULT_SITE_CONTENT };
    config = setByPath(config, 'announcement.badge', 'SPECIAL');
    config = setByPath(config, 'gateways.living.title', 'หมวดการใช้ชีวิต');

    const jsonString = JSON.stringify(config);
    const parsed = JSON.parse(jsonString);

    assert.equal(getByPath(parsed, 'announcement.badge'), 'SPECIAL');
    assert.equal(getByPath(parsed, 'gateways.living.title'), 'หมวดการใช้ชีวิต');
    assert.equal(getByPath(parsed, 'brand.adminAName'), 'ทีมงาน Living Wealth 365');
  });

  test('extractOverrides returns only changed keys and deleteByPath removes overrides cleanly', () => {
    let config = setByPath(DEFAULT_SITE_CONTENT, 'pages.about.titleLine1', 'หัวข้อใหม่');
    config = setByPath(config, 'hero.badge', 'CUSTOM BADGE');

    const sparse = extractOverrides(config, DEFAULT_SITE_CONTENT);
    assert.deepEqual(sparse, {
      hero: { badge: 'CUSTOM BADGE' },
      pages: { about: { titleLine1: 'หัวข้อใหม่' } },
    });

    const afterDelete = deleteByPath(config, 'pages.about.titleLine1');
    const sparseAfter = extractOverrides(afterDelete, DEFAULT_SITE_CONTENT);
    assert.deepEqual(sparseAfter, {
      hero: { badge: 'CUSTOM BADGE' },
    });
  });

  test('isFeatureEnabled safely falls back to DEFAULT_SITE_CONTENT when cache omits features', () => {
    // Missing features object entirely (stale localStorage cache)
    assert.equal(isFeatureEnabled({}, 'lifeMapEnabled'), false);
    assert.equal(isFeatureEnabled({}, 'workshopsEnabled'), true);
    assert.equal(isFeatureEnabled(null, 'earthEnergyEnabled'), true);

    // Explicit boolean overrides always win
    assert.equal(isFeatureEnabled({ features: { lifeMapEnabled: true } }, 'lifeMapEnabled'), true);
    assert.equal(isFeatureEnabled({ features: { workshopsEnabled: false } }, 'workshopsEnabled'), false);

    // Every grouped feature item has a matching boolean key in DEFAULT_SITE_CONTENT.features
    assert.equal(FEATURE_VISIBILITY_GROUPS.length, 4);
    assert.equal(FEATURE_VISIBILITY_ITEMS.length, 12);
    for (const item of FEATURE_VISIBILITY_ITEMS) {
      assert.equal(
        typeof DEFAULT_SITE_CONTENT.features[item.key],
        'boolean',
        `Missing default boolean for ${item.key}`
      );
    }
  });
});
