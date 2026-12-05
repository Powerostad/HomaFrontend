import { test } from 'node:test';
import assert from 'node:assert/strict';
import { documentRoute } from '../public-documents.mjs';
test('unknown, retired catalogue, and development-only routes are real 404s', () => {
  for (const path of ['/not-real', '/store', '/store/digikala', '/store/x/product/y', '/pricing-preview', '/studio/preview', '/studio/catalogue', '/studio/compare', '/studio/model-compare', '/studio/chat/a/extra', '/studio/chat/a%2Fb', '/s/a%5Cb', '/account/gallery/a%00b']) {
    assert.deepEqual(documentRoute(path), { status: 404 }, path);
  }
});
test('current Studio, account, basket and try-on URLs remain valid and private', () => {
  for (const path of ['/studio', '/studio/hosts', '/studio/projects', '/studio/chat/saved-room', '/basket', '/account/gallery/photo', '/s/share-token', '/try-on/item/upload', '/try-on/item/progress', '/try-on/item/result']) {
    assert.deepEqual(documentRoute(path), { status: 200, path, public: false });
  }
  assert.deepEqual(documentRoute('/studio/chat/old/'), { status: 200, path: '/studio/chat/old', public: false });
});
test('public pages remain indexable documents', () => {
  for (const path of ['/', '/hosts', '/explore', '/collaboration', '/contact', '/faq', '/support', '/privacy', '/terms']) {
    assert.deepEqual(documentRoute(path), { status: 200, path, public: true });
  }
});
test('removed flows and aliases return 404 without a redirect', () => {
  for (const path of ['/upload', '/precheck', '/processing', '/confirmation', '/result', '/error', '/product-not-found', '/studio/upload', '/studio/progress', '/studio/result/old-job', '/studio/project/old-project', '/redesign', '/redesign/old', '/gallery', '/shop', '/studio/start', '/try-on', '/try-on/upload', '/try-on/progress', '/try-on/result', '/store/shop', '/store/shop/product/item']) {
    for (const variant of [path, path + '/', path.toUpperCase()]) {
      assert.deepEqual(documentRoute(variant), { status: 404 }, variant);
    }
  }
});
test('accommodation test retains a private HTTP shell independently of the SPA flag', () => {
  const path = '/studio/accommodation-test';
  assert.deepEqual(documentRoute(path), { status: 200, path, public: false });
});

test('public trailing slashes redirect to the sitemap URL', () => {
  assert.deepEqual(documentRoute('/explore/'), { status: 308, location: '/explore' });
});
