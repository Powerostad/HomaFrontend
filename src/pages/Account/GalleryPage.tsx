import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { fetchGallery, fetchGalleryItem, getGalleryShareUrl, togglePinItem, type GalleryTab } from '@/services/galleryService';
import { toResultCardData, type GalleryItem } from '@/types/gallery';
import { formatRelativeTime } from '@/utils/formatters';
import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Header } from '../../components/Header';
import { SidebarMenu } from '../../components/SidebarMenu';
import { EmptyGallery } from '../../components/account/EmptyGallery';
import { ResultCard } from '../../components/account/ResultCard';
import { Button } from '../../components/ui/button';
import { ChatSessionArchive } from '../RoomRedesign/components/ChatSessionArchive';
import { useGalleryDelete } from './useGalleryDelete';

// =============================================================================
// Loading Skeleton Component
// =============================================================================

function GallerySkeleton() {
  const { siteValue } = useSiteTranslation();
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
      {siteValue([...Array(8)].map((_, i) => (
        <div key={i} className="flex flex-col gap-3 animate-pulse">
          <div className="aspect-[4/5] bg-secondary rounded-[var(--radius-card)]" />
          <div className="flex flex-col gap-2 px-1">
            <div className="h-4 bg-secondary rounded w-3/4" />
            <div className="h-3 bg-secondary rounded w-1/2" />
          </div>
        </div>
      )))}
    </div>
  );
}

// =============================================================================
// Error State Component
// =============================================================================

interface ErrorStateProps {
  onRetry: () => void;
  isRetrying: boolean;
  t: (key: string) => string;
}

function ErrorState({ onRetry, isRetrying, t }: ErrorStateProps) {
  const { siteValue } = useSiteTranslation();
  return (
    <div className="flex flex-col items-center justify-center py-20 px-8 text-center gap-6">
      <div className="w-24 h-24 bg-destructive/10 rounded-full flex items-center justify-center text-destructive">
        <RefreshCw size={48} strokeWidth={1} />
      </div>

      <div className="flex flex-col gap-2 max-w-[280px]">
        <h3 className="text-[18px] font-bold text-foreground">{t('gallery.errorTitle')}</h3>
        <p className="text-[14px] text-muted-foreground leading-relaxed">
          {t('gallery.errorDescription')}
        </p>
      </div>

      <Button
        onClick={onRetry}
        disabled={isRetrying}
        className="h-[56px] px-10 bg-foreground text-background rounded-full font-bold text-[14px] active:scale-95 transition-all shadow-lg"
      >
        {siteValue(isRetrying ? t('common.wait') : t('common.retry'))}
      </Button>
    </div>
  );
}

// =============================================================================
// Main Gallery Page
// =============================================================================

type ShareState = 'loading' | 'error' | { url: string; copyFailed?: boolean };

export default function GalleryPage() {
  const { user } = useAuth();
  return user ? <Gallery key={user.id} /> : null;
}

function Gallery() {
  const { siteValue, siteDirection } = useSiteTranslation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<GalleryTab>('all');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const selectedTab = useRef<GalleryTab>('all');
  const request = useRef<symbol | null>(null);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [share, setShare] = useState<ShareState | null>(null);
  const shareRequest = useRef<symbol | null>(null);
  const shareTrigger = useRef<HTMLButtonElement | null>(null);

  const closeShare = () => {
    shareRequest.current = null;
    setShare(null);
  };

  useLayoutEffect(() => () => { shareRequest.current = null; }, []);

  const loadGallery = useCallback(async (tab: GalleryTab, pageNum: number) => {
    const append = pageNum > 1;
    if (append && request.current) return;
    const currentRequest = Symbol();
    request.current = currentRequest;
    setIsLoading(!append);
    setIsLoadingMore(append);
    setLoadMoreError(false);
    if (!append) setError(false);

    try {
      const { success, data, hasMore } = await fetchGallery(tab, pageNum);
      if (request.current !== currentRequest) return;
      if (success && data) {
        setItems(prev => append ? [...prev, ...data] : data);
        setHasMore(hasMore ?? false);
        setPage(pageNum);
      } else {
        (append ? setLoadMoreError : setError)(true);
      }
    } catch {
      if (request.current === currentRequest) (append ? setLoadMoreError : setError)(true);
    } finally {
      if (request.current === currentRequest) {
        request.current = null;
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadGallery('all', 1);
    return () => { request.current = null; };
  }, [loadGallery]);

  const handleTabChange = (tab: GalleryTab) => {
    if (tab === selectedTab.current) return;
    selectedTab.current = tab;
    closeShare();
    setActiveTab(tab);
    void loadGallery(tab, 1);
  };

  const { confirmDelete, isDeleting } = useGalleryDelete(({ type }) => {
    const tab = selectedTab.current;
    if (tab === 'all' || tab === type) {
      // A deletion changes the offsets of subsequent pages on the server.
      void loadGallery(tab, 1);
    }
  });

  const handleShare = async (item: GalleryItem, trigger: HTMLButtonElement | null) => {
    const lookup = Symbol();
    shareRequest.current = lookup;
    shareTrigger.current = trigger;
    setShare('loading');

    try {
      // The list may omit share tokens; the authenticated detail supplies them.
      const token = item.shareToken?.trim() || (await fetchGalleryItem(item.id)).data?.shareToken;
      if (shareRequest.current !== lookup) return;
      const url = getGalleryShareUrl(token);
      setShare(url ? { url } : 'error');
    } catch {
      if (shareRequest.current === lookup) setShare('error');
    }
  };

  const copyShareUrl = async (url: string) => {
    const lookup = shareRequest.current;
    if (!lookup) return;
    try {
      // Call the clipboard API during this click, not after the detail lookup.
      await navigator.clipboard.writeText(url);
      if (shareRequest.current !== lookup) return;
      setShare({ url });
      toast.success(t('gallery.detail.shareLinkCopied'));
    } catch {
      if (shareRequest.current !== lookup) return;
      setShare({ url, copyFailed: true });
    }
  };

  const handleTogglePin = (id: string) => {
    const isNowPinned = togglePinItem(id);

    // Update local state
    setItems(prev => prev.map((item) =>
      item.id === id ? { ...item, isPinned: isNowPinned } : item
    ));

    toast.success(isNowPinned ? t('gallery.pinned') : t('gallery.unpinned'));
  };

  const handleCardClick = (id: string) => {
    navigate(`/account/gallery/${id}`);
  };

  // ==========================================================================
  // Tab config
  // ==========================================================================
  const tabs: { key: GalleryTab; label: string }[] = [
    { key: 'all', label: t('common.all') },
    { key: 'tryon', label: 'Try-On' },
    { key: 'studio', label: t('gallery.sections.studio') },
  ];

  // ==========================================================================
  // Render
  // ==========================================================================
  return (
    <div className="min-h-screen bg-background font-vazirmatn flex flex-col" dir={siteDirection()}>
      <Header />
      <SidebarMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 md:px-16 py-12 md:py-20 flex flex-col gap-10">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-[34px] font-bold text-foreground">{t('gallery.myGallery')}</h1>
            <p className="text-[15px] text-muted-foreground">{t('gallery.subtitle')}</p>
          </div>

          {/* Tabs */}
          <div className="flex items-center p-1.5 bg-secondary/50 backdrop-blur-md rounded-full border border-border">
            {siteValue(tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                aria-pressed={activeTab === tab.key}
                className={`px-8 h-10 rounded-full text-[13px] font-bold transition-all ${activeTab === tab.key ? 'bg-white text-black shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {siteValue(tab.label)}
              </button>
            )))}
          </div>
        </div>

        {activeTab !== 'tryon' && <ChatSessionArchive compact />}

        {/* Content */}
        <div className="flex-1" aria-busy={isLoading || isLoadingMore}>
          {siteValue(isLoading ? (
            <GallerySkeleton />
          ) : error ? (
            <ErrorState onRetry={() => loadGallery(activeTab, 1)} isRetrying={isLoading} t={t} />
          ) : items.length > 0 ? (
            <div className="flex flex-col gap-8">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
                {siteValue(items.map((item) => (
                  <ResultCard
                    key={`${item.type}:${item.id}`}
                    result={toResultCardData(item, formatRelativeTime)}
                    onDelete={() => confirmDelete(item)}
                    isDeleting={isDeleting}
                    onShare={(trigger) => { void handleShare(item, trigger); }}
                    onTogglePin={handleTogglePin}
                    onClick={handleCardClick}
                  />
                )))}
              </div>

              {/* Load More */}
              {siteValue(hasMore && (
                <div className="flex flex-col items-center gap-2">
                  {loadMoreError && (
                    <p role="alert" className="text-feedback-error">{t('gallery.errorDescription')}</p>
                  )}
                  <Button
                    onClick={() => { void loadGallery(activeTab, page + 1); }}
                    disabled={isLoadingMore}
                    variant="outline"
                    className="h-[48px] px-10 rounded-full font-bold text-[13px]"
                  >
                    {siteValue(isLoadingMore ? t('common.wait') : loadMoreError ? t('common.retry') : t('store.loadMore'))}
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyGallery />
          ))}
        </div>
      </main>

      <Dialog open={share !== null} onOpenChange={open => { if (!open) closeShare(); }}>
        <DialogContent
          dir={siteDirection()}
          aria-describedby={undefined}
          onCloseAutoFocus={event => {
            event.preventDefault();
            if (shareTrigger.current?.isConnected) shareTrigger.current.focus();
          }}
        >
          <DialogTitle className="pr-8">{t('common.share')}</DialogTitle>
          {share === 'loading' && <p role="status">{t('common.wait')}</p>}
          {share === 'error' && <p role="alert" className="text-feedback-error">{t('errors.shareError')}</p>}
          {share && typeof share === 'object' && (
            <>
              <Input
                dir="ltr"
                aria-label={t('common.share')}
                readOnly
                value={share.url}
                onFocus={event => event.currentTarget.select()}
              />
              {share.copyFailed && (
                <p role="alert" className="text-feedback-error">{t('tryOn.result.copyLinkFailed')}</p>
              )}
              <Button type="button" onClick={() => { void copyShareUrl(share.url); }}>
                {t('common.copy')}
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
