// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeEach, expect, it, vi } from 'vitest';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom';
import { renderToStaticMarkup } from 'react-dom/server';
import { PublicShowcase } from './PublicShowcase';
import fa from '@/i18n/locales/fa.json';
import { umamiTrackAggregate } from '@/utils/umami';
import { fetchPublicShowcase, fetchPublicShowcaseGroups, fetchPublicCategories } from '@/services/publicShowcaseService';
vi.mock('@/utils/umami', () => ({ umamiTrackAggregate: vi.fn() }));
vi.mock('@/components/Header',()=>({Header:()=>null}));
vi.mock('@/seo/PublicChrome', () => ({ PublicChromeHeader: () => <header>HOMA</header> }));
vi.mock('@/components/Footer',()=>({Footer:()=>null}));
vi.mock('@/hooks/useSeo', () => ({ useSeo: vi.fn() }));
vi.mock('@/services/publicShowcaseService', () => ({ fetchPublicShowcase: vi.fn(), fetchPublicShowcaseGroups: vi.fn(), fetchPublicCategories: vi.fn() }));
vi.mock('@/components/figma/ImageWithFallback', () => ({ ImageWithFallback: (props: React.ImgHTMLAttributes<HTMLImageElement>) => <img {...props}/> }));
vi.mock('react-i18next', async importOriginal => ({ ...await importOriginal<typeof import('react-i18next')>(), useTranslation: () => ({ t: (key: string, fallback: string) => {
  const value = key.split('.').reduce<unknown>((entry, part) => (entry as Record<string, unknown> | undefined)?.[part], fa);
  return typeof value === 'string' ? value : fallback;
}, i18n: { language: 'fa', dir: () => 'rtl' } }) }));
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.resetAllMocks();
  vi.mocked(fetchPublicCategories).mockResolvedValue([]);
  vi.mocked(fetchPublicShowcaseGroups).mockResolvedValue([]);
  vi.mocked(fetchPublicShowcase).mockResolvedValue([]);
});
const routedShowcase = (url = '/explore?category=test') => (
  <MemoryRouter initialEntries={[url]}><PublicShowcase /></MemoryRouter>
);
it('renders the static document without a router or catalogue calls', () => {
  const html = renderToStaticMarkup(<PublicShowcase staticDocument />);
  expect(html).toContain('<header>HOMA</header>');
  const node = document.createElement('div');
  node.innerHTML = html;
  expect(node.querySelector('nav a[aria-current]')?.getAttribute('href')).toBe('/explore');
  const guides = [...node.querySelectorAll('main ul li')];
  expect(guides.map(guide => guide.querySelector('a')?.getAttribute('href'))).toEqual([
    '/explore?category=rugs', '/explore?category=window_coverings', '/explore?category=lighting', '/explore?category=bedding',
  ]);
  expect(guides[0].querySelector('a')?.textContent).toBe('فرش');
  expect(guides[0].querySelector('p')?.textContent).toContain('پایه‌های جلویی');
  expect(html).not.toContain('در حال دریافت تصاویر');
  expect(fetchPublicShowcase).not.toHaveBeenCalled();
  expect(fetchPublicShowcaseGroups).not.toHaveBeenCalled();
  expect(fetchPublicCategories).not.toHaveBeenCalled();
  expect(umamiTrackAggregate).not.toHaveBeenCalled();
});
it('renders all categories as separately labelled sections with their own products', async () => {
  vi.mocked(fetchPublicShowcaseGroups).mockResolvedValue([
    {category:{code:'bedding',label:'روتختی'},results:[{image_url:'/bedding-photo/',price:100}]},
    {category:{code:'lighting',label:'روشنایی'},results:[{image_url:'/lamp-photo/',price:200}]},
  ]);
  const node = document.createElement('div'); const root = createRoot(node);
  try {
    await act(async () => root.render(routedShowcase('/explore')));
    const sections = node.querySelectorAll('section');
    expect(sections).toHaveLength(2);
    expect(sections[0].querySelector('h2')?.textContent).toBe('روتختی');
    expect(sections[0].querySelector('img')?.getAttribute('src')).toBe('/bedding-photo/');
    expect(sections[1].querySelector('img')?.getAttribute('src')).toBe('/lamp-photo/');
    expect(sections[1].querySelector('a')?.getAttribute('href')).toBe('/explore?category=lighting');
  } finally { await act(async () => root.unmount()); }
});
it.each(['aside a[href*="category=lighting"]', 'section a'])('keeps focus in the showcase when %s unmounts', async selector => {
  vi.mocked(fetchPublicShowcaseGroups).mockResolvedValue([
    { category: { code: 'lighting', label: 'روشنایی' }, results: [{ image_url: '/preview/', price: 100 }] },
  ]);
  const node = document.body.appendChild(document.createElement('div'));
  const root = createRoot(node);
  try {
    await act(async () => root.render(routedShowcase('/explore')));
    const link = node.querySelector<HTMLAnchorElement>(selector)!;
    link.focus();
    expect(document.activeElement).toBe(link);
    await act(async () => link.click());
    expect(link.isConnected).toBe(false);
    expect(document.activeElement).toBe(node.querySelector('main h1'));
  } finally {
    await act(async () => root.unmount());
    node.remove();
  }
});
it('shows the empty state rather than retry for a filter with no results', async () => {
  const node = document.createElement('div'); const root = createRoot(node);
  try {
    await act(async () => root.render(routedShowcase('/explore?category=rugs')));
    expect(node.textContent).toContain('در این دسته فعلاً تصویری برای نمایش نداریم.');
    expect(node.querySelector('main button')).toBeNull();
  } finally { await act(async () => root.unmount()); }
});
it('renders only product photos and prices without details, seller or external links', async () => {
  vi.mocked(fetchPublicShowcase).mockResolvedValue([{ image_url:'/opaque-photo/', price:1000000 },{ image_url:'/other-photo/', price:null }]);
  const node=document.createElement('div');const root=createRoot(node);
  try {
    await act(async () => root.render(routedShowcase()));
    expect(node.querySelectorAll('figure')).toHaveLength(2);
    expect([...node.querySelectorAll('img')].map(x=>x.alt)).toEqual(['تصویر محصول','تصویر محصول']);
    expect(node.querySelectorAll('figure a')).toHaveLength(0);
    expect(node.textContent).toContain('قیمت اعلام نشده');
    expect(node.querySelectorAll('figure h2,figure p,figure button')).toHaveLength(0);
  } finally { await act(async () => root.unmount()); }
});
it('shows retry rather than falling back to the full catalogue API', async () => {
  vi.mocked(fetchPublicShowcase).mockRejectedValue(new Error('unavailable'));
  const node=document.createElement('div');const root=createRoot(node);
  try { await act(async()=>root.render(routedShowcase()));expect(node.textContent).toContain('تلاش دوباره');expect(node.querySelectorAll('figure')).toHaveLength(0); }
  finally { await act(async()=>root.unmount()); }
});
it('switches the category request and exposes its real subcategories', async () => {
  vi.mocked(fetchPublicCategories).mockResolvedValue([{code:'window_coverings',label:'پرده',children:[{code:'curtain_panel',label:'پرده پارچه‌ای',children:[]}]}]);
  vi.mocked(fetchPublicShowcase).mockResolvedValue([{image_url:'/curtain-photo/',price:100000}]);
  const node=document.createElement('div');const root=createRoot(node);
  try {
    await act(async()=>root.render(routedShowcase()));
    const link=node.querySelector<HTMLAnchorElement>('a[href="/explore?category=window_coverings"]')!;
    await act(async()=>link.click());
    expect(fetchPublicShowcase).toHaveBeenLastCalledWith(expect.any(AbortSignal),'window_coverings');
    expect(node.querySelector('select')?.textContent).toContain('پرده پارچه‌ای');
    const select=node.querySelector('select')!;select.value='curtain_panel';
    await act(async()=>select.dispatchEvent(new Event('change',{bubbles:true})));
    expect(fetchPublicShowcase).toHaveBeenLastCalledWith(expect.any(AbortSignal),'curtain_panel');
    expect(node.querySelectorAll('figure')).toHaveLength(1);
  } finally { await act(async () => root.unmount()); }
});

it('tracks only the first user-selected filter, not an existing filter or history navigation', async () => {
  // Give this test a fresh page-lifetime analytics state.
  vi.resetModules();
  const { PublicShowcase: FreshPublicShowcase } = await import('./PublicShowcase');
  vi.mocked(fetchPublicCategories).mockResolvedValue([{ code: 'lighting', label: 'روشنایی', children: [
    { code: 'api-controlled-value', label: 'چراغ', children: [] },
    { code: 'another-api-value', label: 'چراغ دیگر', children: [] },
  ] }]);
  const router = createMemoryRouter([{ path: '/explore', element: <FreshPublicShowcase /> }], {
    initialEntries: ['/explore?category=lighting&secret=query-value'],
  });
  const node = document.createElement('div'); const root = createRoot(node);
  try {
    await act(async () => root.render(<React.StrictMode><RouterProvider router={router} /></React.StrictMode>));
    expect(umamiTrackAggregate).not.toHaveBeenCalled();
    await act(async () => node.querySelector<HTMLAnchorElement>('nav a[aria-current]')!.click());
    expect(umamiTrackAggregate).not.toHaveBeenCalled();
    const select = node.querySelector('select')!;
    select.value = 'api-controlled-value';
    await act(async () => select.dispatchEvent(new Event('change', { bubbles: true })));
    expect(router.state.location.search).toContain('category=api-controlled-value');
    expect(umamiTrackAggregate).toHaveBeenCalledExactlyOnceWith('explore_category_selected', { source: 'other' }, '/explore');
    await act(async () => router.navigate(-1));
    expect(umamiTrackAggregate).toHaveBeenCalledTimes(1);
    select.value = 'another-api-value';
    await act(async () => select.dispatchEvent(new Event('change', { bubbles: true })));
    expect(router.state.location.search).toContain('category=another-api-value');
    expect(umamiTrackAggregate).toHaveBeenCalledTimes(1);
  } finally { await act(async () => root.unmount()); }
});

it('keeps the active filter a no-op and restores filters with Back and Forward', async () => {
  vi.mocked(fetchPublicCategories).mockResolvedValue([{ code: 'lighting', label: 'روشنایی', children: [] }]);
  vi.mocked(fetchPublicShowcaseGroups).mockResolvedValue([
    { category: { code: 'lighting', label: 'روشنایی' }, results: [{ image_url: '/preview/', price: 100 }] },
  ]);
  vi.mocked(fetchPublicShowcase).mockResolvedValue([{ image_url: '/filtered/', price: 200 }]);
  const router = createMemoryRouter([{ path: '/explore', element: <PublicShowcase /> }], {
    initialEntries: ['/explore?lang=fa&source=home&source=nav#photos'],
  });
  const node = document.createElement('div'); const root = createRoot(node);
  try {
    await act(async () => root.render(<RouterProvider router={router} />));
    const allKey = router.state.location.key;
    await act(async () => node.querySelector<HTMLAnchorElement>('nav a[aria-current]')!.click());
    expect(router.state.location.key).toBe(allKey);
    expect(fetchPublicShowcaseGroups).toHaveBeenCalledTimes(1);

    const guideLink = node.querySelector<HTMLAnchorElement>('aside a[href*="category=lighting"]')!;
    expect(guideLink.getAttribute('href')).toBe('/explore?lang=fa&source=home&source=nav&category=lighting#photos');
    const groupLink = node.querySelector<HTMLAnchorElement>('section a')!;
    expect(groupLink.getAttribute('href')).toBe(guideLink.getAttribute('href'));
    await act(async () => guideLink.click());
    const filterKey = router.state.location.key;
    expect(filterKey).not.toBe(allKey);
    expect(node.querySelector('figure img')?.getAttribute('src')).toBe('/filtered/');
    await act(async () => node.querySelector<HTMLAnchorElement>('nav a[aria-current]')!.click());
    expect(router.state.location.key).toBe(filterKey);
    expect(fetchPublicShowcase).toHaveBeenCalledTimes(1);

    await act(async () => router.navigate(-1));
    expect(router.state.location.key).toBe(allKey);
    expect(node.querySelector('figure img')?.getAttribute('src')).toBe('/preview/');
    await act(async () => router.navigate(1));
    expect(router.state.location.key).toBe(filterKey);
    expect(node.querySelector('figure img')?.getAttribute('src')).toBe('/filtered/');
    expect(fetchPublicShowcaseGroups).toHaveBeenCalledTimes(2);
    expect(fetchPublicShowcase).toHaveBeenCalledTimes(2);
    expect(fetchPublicCategories).toHaveBeenCalledTimes(1);
  } finally { await act(async () => root.unmount()); }
});

it('keeps filters visible across result failure and ignores a stale result after navigation', async () => {
  vi.mocked(fetchPublicCategories).mockResolvedValue([
    { code: 'lighting', label: 'روشنایی', children: [] },
    { code: 'bedding', label: 'روتختی', children: [] },
  ]);
  let finishSlow!: (rows: Awaited<ReturnType<typeof fetchPublicShowcase>>) => void;
  vi.mocked(fetchPublicShowcase)
    .mockRejectedValueOnce(new Error('unavailable'))
    .mockImplementationOnce(() => new Promise(resolve => { finishSlow = resolve; }))
    .mockResolvedValueOnce([{ image_url: '/bedding/', price: 200 }]);
  const node = document.createElement('div'); const root = createRoot(node);
  try {
    await act(async () => root.render(routedShowcase('/explore?category=lighting')));
    expect(node.querySelector('nav a[aria-current]')?.textContent).toBe('روشنایی');
    await act(async () => node.querySelector<HTMLButtonElement>('main button')!.click());
    const loadingStatus = node.querySelector('[role=status]');
    expect(loadingStatus?.textContent).toBe('در حال دریافت تصاویر…');
    expect(node.querySelector('nav a[aria-current]')?.textContent).toBe('روشنایی');
    const retrySignal = vi.mocked(fetchPublicShowcase).mock.calls[1][0];
    await act(async () => node.querySelector<HTMLAnchorElement>('a[href="/explore?category=bedding"]')!.click());
    expect(retrySignal?.aborted).toBe(true);
    await act(async () => finishSlow([{ image_url: '/stale/', price: 100 }]));
    expect(node.querySelector('figure img')?.getAttribute('src')).toBe('/bedding/');
    expect(node.querySelector('[role=status]')).toBe(loadingStatus);
    expect(loadingStatus?.textContent).toBe('');
    expect(fetchPublicCategories).toHaveBeenCalledTimes(1);
    expect(vi.mocked(fetchPublicShowcase).mock.calls.map(([, code]) => code)).toEqual(['lighting', 'lighting', 'bedding']);
  } finally { await act(async () => root.unmount()); }
});

it('renders grouped previews when the categories endpoint fails', async () => {
  vi.mocked(fetchPublicCategories).mockRejectedValue(new Error('unavailable'));
  vi.mocked(fetchPublicShowcaseGroups).mockResolvedValue([
    { category: { code: 'lighting', label: 'روشنایی' }, results: [{ image_url: '/preview/', price: 100 }] },
  ]);
  const node = document.createElement('div'); const root = createRoot(node);
  try {
    await act(async () => root.render(routedShowcase('/explore')));
    expect(node.querySelector('figure img')?.getAttribute('src')).toBe('/preview/');
    expect(node.querySelector('section a')?.getAttribute('href')).toBe('/explore?category=lighting');
    expect(node.querySelector('[role=status]')?.textContent).toBe('');
  } finally { await act(async () => root.unmount()); }
});
