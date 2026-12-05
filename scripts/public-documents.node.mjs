import { test } from 'node:test';
import assert from 'node:assert/strict';
import { documentRoute } from '../public-documents.mjs';
test('unknown, retired catalogue, and development-only routes are real 404s', () => {
  for (const path of ['/not-real', '/store', '/store/digikala', '/store/x/product/y', '/pricing-preview', '/studio/preview', '/studio/catalogue', '/studio/compare', '/studio/model-compare', '/studio/chat/a/extra', '/studio/chat/a%2Fb', '/s/a%5Cb', '/account/gallery/a%00b']) {
    assert.deepEqual(documentRoute(path), { status: 404 }, path);
  }
});
test('existing Studio, account, basket and legacy URLs remain valid and private', () => {
  for (const path of ['/studio', '/studio/upload', '/studio/progress', '/studio/chat/a', '/studio/result/one', '/studio/project/two', '/studio/projects', '/studio/hosts', '/redesign/old', '/basket', '/account/gallery/5', '/s/shared', '/try-on/item/upload']) {
    assert.deepEqual(documentRoute(path), { status: 200, path, public: false });
  }
  assert.deepEqual(documentRoute('/studio/chat/old/'), { status: 200, path: '/studio/chat/old', public: false });
});
test('public pages remain indexable documents', () => {
  for (const path of ['/', '/hosts', '/explore', '/collaboration', '/contact', '/faq', '/support', '/privacy', '/terms']) {
    assert.deepEqual(documentRoute(path), { status: 200, path, public: true });
  }
});
test('public and workflow aliases retain their HTTP 308 destinations', () => {
  for (const alias of ['/gallery', '/shop', '/try-on', '/try-on/upload', '/try-on/progress', '/try-on/result']) {
    assert.deepEqual(documentRoute(alias), { status: 308, location: '/explore' });
  }
  assert.deepEqual(documentRoute('/studio/start/'), { status: 308, location: '/studio' });
});
test('accommodation test retains a private HTTP shell independently of the SPA flag', () => {
  const path = '/studio/accommodation-test';
  assert.deepEqual(documentRoute(path), { status: 200, path, public: false });
});

test('public trailing slashes redirect to the sitemap URL', () => {
  assert.deepEqual(documentRoute('/explore/'), { status: 308, location: '/explore' });
});
