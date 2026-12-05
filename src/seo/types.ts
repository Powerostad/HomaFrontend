export type PageKind = 'home' | 'explore' | 'article' | 'not-found' | 'unavailable' | 'private';
export interface PublicShop { id: number; shop_name: string; slug: string; logo_url: string | null; website?: string | null; product_count: number; updated_at?: string; }
export interface SeoMetadata { title: string; description: string; canonical: string; robots: string; image: string; type: 'website' | 'product' | 'article'; jsonLd: Record<string, unknown>[]; }
export interface Breadcrumb { name: string; path: string; }
export interface PublicPageData { kind: PageKind; path: string; search?: string; page: number; total: number; shops: PublicShop[]; breadcrumbs: Breadcrumb[]; seo: SeoMetadata; status: number; apiBase: string; supportUrl?: string; }
export interface ArticleSection { heading: string; body: string; }
export interface ArticleContent { title: string; description: string; eyebrow: string; sections: ArticleSection[]; cta?: { label: string; href: string }; examples?: boolean; }
