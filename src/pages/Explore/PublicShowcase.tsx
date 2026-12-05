import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchPublicShowcase, fetchPublicShowcaseGroups, fetchPublicCategories, type PublicShowcaseProduct, type PublicShowcaseCategory, type PublicShowcaseGroup } from '@/services/publicShowcaseService';
import { formatPriceFromRial } from '@/utils/formatters';
import { Header } from '@/components/Header';
import { PublicChromeHeader } from '@/seo/PublicChrome';
import { Footer } from '@/components/Footer';
import { useSeo } from '@/hooks/useSeo';
import { ImageWithFallback } from '@/components/figma/ImageWithFallback';
import { Button } from '@/components/ui/button';
import { LoadingStatus } from '@/components/ui/loading';
import { trackExploreCategorySelection, trackExploreOrganicLanding } from '@/analytics/exploreFunnel';

export const showcaseSeo = {
  title: 'ایده‌های دکوراسیون و انتخاب وسایل خانه',
  description: 'برای چیدمان خانه ایده بگیرید، نمونهٔ وسایل را بر اساس دسته ببینید و قیمت‌های اعلام‌شده را مقایسه کنید.',
  canonical: 'https://myhoma.ir/explore',
  image: 'https://myhoma.ir/images/seo/homa-preview.png',
};

const featuredCategories = ['rugs', 'window_coverings', 'lighting', 'bedding'] as const;

export function PublicShowcase({ staticDocument = false }: { staticDocument?: boolean }) {
  // Prerender one canonical guide for every query; the SPA applies the URL filter on load.
  return staticDocument ? <ShowcaseContent staticDocument /> : <RoutedShowcase />;
}

function RoutedShowcase() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const category = new URLSearchParams(search).get('category') || '';
  useEffect(() => { trackExploreOrganicLanding(); }, []);
  const categoryHref = (code: string) => {
    const params = new URLSearchParams(search);
    if (code) params.set('category', code); else params.delete('category');
    const next = params.toString();
    return `${pathname}${next ? `?${next}` : ''}${hash}`;
  };
  return <ShowcaseContent category={category} categoryHref={categoryHref} choose={code => {
    if (code === category) return;
    if (code) trackExploreCategorySelection();
    navigate(categoryHref(code));
  }} />;
}

type Results = { category: string; attempt: number } & (
  { status: 'ready'; rows: PublicShowcaseProduct[]; groups: PublicShowcaseGroup[] } | { status: 'error' }
);

function ShowcaseContent({ staticDocument = false, category = '', categoryHref = code => code ? `/explore?${new URLSearchParams({ category: code })}` : '/explore', choose }: {
  staticDocument?: boolean;
  category?: string;
  categoryHref?: (code: string) => string;
  choose?: (code: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const [results, setResults] = useState<Results>();
  const [attempt, setAttempt] = useState(0);
  const [categories, setCategories] = useState<PublicShowcaseCategory[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const current = results?.category === category && results.attempt === attempt ? results : undefined;
  const clickCategory = (event: MouseEvent<HTMLAnchorElement>, code: string, removesLink = false) => {
    if (choose && !event.defaultPrevented && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.button === 0) {
      event.preventDefault();
      if (removesLink && event.currentTarget === document.activeElement) headingRef.current?.focus();
      choose(code);
    }
  };
  const flatten = (nodes: PublicShowcaseCategory[], depth = 0): { node: PublicShowcaseCategory; depth: number }[] => nodes.flatMap(node => [{ node, depth }, ...flatten(node.children, depth + 1)]);
  const selectedRoot = categories.find(root => flatten([root]).some(x => x.node.code === category));
  const description = t('publicShowcase.description', showcaseSeo.description);
  useSeo({ ...showcaseSeo, title: t('publicShowcase.seoTitle', showcaseSeo.title), description });
  useEffect(() => {
    if (staticDocument) return;
    const controller = new AbortController();
    fetchPublicCategories(controller.signal).then(tree => {
      if (!controller.signal.aborted) setCategories(tree);
    }).catch(() => {
      // Grouped previews and direct category links still work without the tree.
    });
    return () => controller.abort();
  }, [staticDocument]);
  useEffect(() => {
    if (staticDocument) return;
    const controller = new AbortController();
    setResults(undefined);
    const load = async () => category
      ? { rows: await fetchPublicShowcase(controller.signal, category), groups: [] }
      : { rows: [], groups: await fetchPublicShowcaseGroups(controller.signal) };
    load().then(data => {
      if (!controller.signal.aborted) setResults({ ...data, status: 'ready', category, attempt });
    }).catch(() => {
      if (!controller.signal.aborted) setResults({ status: 'error', category, attempt });
    });
    return () => controller.abort();
  }, [attempt, category, staticDocument]);
  const activeRoot = selectedRoot?.code ?? category;
  return <>{staticDocument ? <><PublicChromeHeader /><div className="h-[64px] md:h-[80px]" /></> : <Header />}<main className="max-w-7xl mx-auto px-5 md:px-12 py-12 md:py-20" dir={i18n.dir()}>
    <h1 ref={headingRef} tabIndex={staticDocument ? undefined : -1} className="text-2xl md:text-4xl font-light text-content-primary mb-4">{t('publicShowcase.title', 'ایده‌هایی برای فضای تو')}</h1>
    <p className="mb-10 text-content-secondary">{description}</p>
    <nav aria-label={t('publicShowcase.categories', 'دسته‌بندی محصولات')} className="flex gap-3 overflow-x-auto pb-2 mb-6 md:flex-wrap">
      {[{ code: '', label: t('publicShowcase.all', 'همه دسته‌ها'), children: [] }, ...categories].map(node => <a key={node.code} href={categoryHref(node.code)} aria-current={node.code === activeRoot ? 'page' : undefined} onClick={event => clickCategory(event, node.code)} className={`inline-flex shrink-0 whitespace-nowrap min-h-11 items-center px-4 py-2 border rounded-full text-sm transition-colors ${node.code === activeRoot ? 'bg-content-primary text-content-inverse border-content-primary' : 'border-border-subtle text-content-primary'}`}>{node.label}</a>)}
    </nav>
    {selectedRoot && selectedRoot.children.length > 0 && <label className="flex flex-wrap items-center gap-3 mb-8 text-sm">{t('publicShowcase.subcategory', 'زیردسته')}<select aria-label={t('publicShowcase.subcategory', 'زیردسته')} value={category} onChange={event => choose?.(event.target.value)} className="min-h-11 max-w-full border border-border-subtle rounded-lg bg-surface-default px-4 py-2 text-content-primary">{flatten([selectedRoot]).map(({ node, depth }) => <option key={node.code} value={node.code}>{depth === 0 ? `${t('publicShowcase.all', 'همه دسته‌ها')} · ${node.label}` : `${'— '.repeat(depth - 1)}${node.label}`}</option>)}</select></label>}
    {!staticDocument && <LoadingStatus as="p" className="empty:sr-only">{!current && t('publicShowcase.loading', 'در حال دریافت تصاویر…')}</LoadingStatus>}
    {current?.status === 'error' && <div role="status"><p>{t('publicShowcase.error', 'تصاویر فعلاً بارگذاری نشدند.')}</p><Button variant="outline" className="mt-4" onClick={() => setAttempt(x => x + 1)}>{t('publicShowcase.retry', 'تلاش دوباره')}</Button></div>}
    {current?.status === 'ready' && current.rows.length === 0 && current.groups.length === 0 && <p role="status">{t('publicShowcase.empty', 'در این دسته فعلاً تصویری برای نمایش نداریم.')}</p>}
    {current?.status === 'ready' && !category && <div className="space-y-14 md:space-y-20">{current.groups.map(group => <section key={group.category.code} aria-labelledby={`category-${group.category.code}`}>
      <div className="flex items-center justify-between gap-4 border-b border-border-subtle pb-4 mb-6">
        <h2 id={`category-${group.category.code}`} className="text-xl md:text-2xl font-light text-content-primary">{group.category.label}</h2>
        <a href={categoryHref(group.category.code)} onClick={event => clickCategory(event, group.category.code, true)} className="inline-flex items-center min-h-11 text-sm underline underline-offset-4 shrink-0">{t('publicShowcase.viewCategory', 'دیدن این دسته')}</a>
      </div>
      <PhotoGrid rows={group.results} />
    </section>)}</div>}
    {current?.status === 'ready' && category && <PhotoGrid rows={current.rows} />}
    {!category && <aside aria-labelledby="showcase-category-guide" className="mt-12 border-t border-border-subtle pt-8">
      <h2 id="showcase-category-guide" className="mb-5 text-xl md:text-2xl font-light text-content-primary">{t('publicShowcase.guide.heading', 'راهنمای انتخاب وسایل خانه')}</h2>
      <ul className="grid gap-6 sm:grid-cols-2">
        {featuredCategories.map(code => <li key={code}>
          <h3><a href={categoryHref(code)} onClick={event => clickCategory(event, code, true)} className="inline-flex min-h-11 items-center text-content-primary underline underline-offset-4">{t(`publicShowcase.guide.${code}.label`)}</a></h3>
          <p className="text-content-secondary">{t(`publicShowcase.guide.${code}.tip`)}</p>
        </li>)}
      </ul>
    </aside>}
  </main><Footer /></>;
}

function PhotoGrid({ rows }: { rows: PublicShowcaseProduct[] }) {
  const { t } = useTranslation();
  return <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8 md:gap-x-8 md:gap-y-12">
    {rows.map(row => <figure key={row.image_url} className="min-w-0">
        <div className="aspect-[4/5] bg-surface-default overflow-hidden"><ImageWithFallback src={row.image_url} alt={t('publicShowcase.photo', 'تصویر محصول')} className="w-full h-full object-contain" loading="lazy" /></div>
        <figcaption className="text-content-primary text-sm md:text-base mt-3">{row.price === null ? t('publicShowcase.unpriced', 'قیمت اعلام نشده') : formatPriceFromRial(row.price, true)}</figcaption>
      </figure>)}
    </div>;
}
