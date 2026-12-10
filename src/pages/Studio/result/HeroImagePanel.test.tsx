// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { act, type ComponentProps } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { DesktopHeroPanel, MobileHeroSection, type HeroMarker } from './HeroImagePanel';

vi.mock('@/analytics/events', () => ({ trackStudioResultAction: vi.fn() }));
vi.mock('@/i18n/siteCopy', () => ({ useSiteTranslation: () => ({ siteValue: (value: unknown) => value, siteText: (value: string) => value, siteDirection: () => 'rtl' }) }));
vi.mock('./types', () => ({ useSimpleTranslation: () => ({ t: (_key: string, fallback: string) => fallback }) }));
vi.mock('@/components/figma/AuthenticatedImage', () => ({ AuthenticatedImage: ({ skipAuth: _skipAuth, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { skipAuth?: boolean }) => <img {...props} /> }));

function render(markers: HeroMarker[], showOriginal = false) {
  return renderToStaticMarkup(<DesktopHeroPanel resultImage="render.jpg" originalImage="original.jpg" showOriginal={showOriginal}
    isSaved={false} isDownloading={false} markers={markers} onToggleOriginal={vi.fn()} onToggleSaved={vi.fn()}
    onDownload={vi.fn()} onFullscreen={vi.fn()} onExit={vi.fn()} />);
}

describe('Studio hero marker legend', () => {
  const unplaced: HeroMarker = { itemId: 1, number: 1, label: 'Unplaced recommendation', marker: null };
  const placed: HeroMarker = { itemId: 2, number: 2, label: 'Placed recommendation', marker: { x: 0.5, y: 0.5 } };
  it('does not cover the photo with a legend for recommendations without spatial pins', () => {
    expect(render([unplaced])).not.toContain('studio-hero-marker-legend');
  });
  it('includes only positioned recommendations and hides them on the original photo', () => {
    const html = render([unplaced, placed]);
    expect(html).toContain('studio-hero-marker-legend');
    expect(html).toContain('Placed recommendation');
    expect(html).not.toContain('Unplaced recommendation');
    expect(render([placed], true)).not.toContain('studio-hero-marker-legend');
    expect(render([placed], true)).not.toContain('class="studio-hero-markers"');
  });
});

describe('mobile room photo', () => {
  async function mount(overrides: Partial<ComponentProps<typeof MobileHeroSection>> = {}) {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    const props = { resultImage: 'render.jpg', originalImage: 'original.jpg', showOriginal: false,
      isSaved: false, isDownloading: false, showActions: false,
      onToggleOriginal: vi.fn(), onToggleSaved: vi.fn(), onDownload: vi.fn(), onFullscreen: vi.fn(), onExit: vi.fn(), ...overrides };
    await act(async () => root.render(<MobileHeroSection {...props} />));
    return { container, props, cleanup: async () => { await act(async () => root.unmount()); container.remove(); } };
  }

  it('opens the photo by tapping it and keeps comparison and exit actions separate', async () => {
    const ui = await mount();
    try {
      const photo = ui.container.querySelector<HTMLButtonElement>('.studio-hero-image-open')!;
      expect(photo.getAttribute('aria-label')).toBe('نمای تمام‌صفحه');
      await act(async () => photo.click());
      expect(ui.props.onFullscreen).toHaveBeenCalledTimes(1);
      const comparison = ui.container.querySelectorAll<HTMLButtonElement>('.studio-hero-before-after button');
      expect(comparison[0].getAttribute('aria-pressed')).toBe('true');
      expect(comparison[1].getAttribute('aria-pressed')).toBe('false');
      await act(async () => comparison[1].click());
      expect(ui.props.onToggleOriginal).toHaveBeenCalledWith(true);
      expect(ui.props.onFullscreen).toHaveBeenCalledTimes(1);
      await act(async () => ui.container.querySelector<HTMLButtonElement>('.studio-hero-toolbar button')!.click());
      expect(ui.props.onExit).toHaveBeenCalledTimes(1);
    } finally { await ui.cleanup(); }
  });

  it('keeps concept and result images mounted while switching views', async () => {
    const ui = await mount({ conceptImage: 'concept.jpg' });
    try {
      const result = ui.container.querySelector<HTMLImageElement>('img[src="render.jpg"]')!;
      const concept = ui.container.querySelector<HTMLImageElement>('img[src="concept.jpg"]')!;
      expect(concept.getAttribute('loading')).toBe('eager');
      expect(concept.getAttribute('aria-hidden')).toBe('true');
      const buttons = ui.container.querySelectorAll<HTMLButtonElement>('.studio-hero-before-after button');
      await act(async () => buttons[1].click());
      expect(concept.getAttribute('aria-hidden')).toBe('false');
      expect(result.classList.contains('studio-hero-image-hidden')).toBe(true);
      await act(async () => buttons[0].click());
      expect(result.classList.contains('studio-hero-image-hidden')).toBe(false);
      expect(ui.container.querySelector('img[src="render.jpg"]')).toBe(result);
      expect(ui.container.querySelector('img[src="concept.jpg"]')).toBe(concept);
    } finally { await ui.cleanup(); }
  });

  it('counts a version only after its successful load and visible intersection', async () => {
    const onResultVisible = vi.fn();
    let intersection: IntersectionObserverCallback | undefined;
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: IntersectionObserverCallback) { intersection = callback; }
      observe() {}
      disconnect() {}
    });
    const ui = await mount({ onResultVisible });
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    try {
      const photo = ui.container.querySelector<HTMLImageElement>('img[src="render.jpg"]')!;
      expect(intersection).toBeUndefined();
      await act(async () => photo.dispatchEvent(new Event('load')));
      expect(onResultVisible).not.toHaveBeenCalled();
      expect(intersection).toBeUndefined();
      Object.defineProperties(photo, { naturalWidth: { value: 100 }, naturalHeight: { value: 100 }, complete: { value: true } });
      await act(async () => photo.dispatchEvent(new Event('load')));
      intersection?.([{ isIntersecting: false, intersectionRect: { height: 0 } }] as IntersectionObserverEntry[],
        {} as IntersectionObserver);
      expect(onResultVisible).not.toHaveBeenCalled();
      intersection?.([{ isIntersecting: true, intersectionRect: { height: 80 } }] as IntersectionObserverEntry[],
        {} as IntersectionObserver);
      expect(onResultVisible).toHaveBeenCalledTimes(1);
    } finally { hidden.mockRestore(); vi.unstubAllGlobals(); await ui.cleanup(); }
  });

  it('does not offer a generated-image viewer or comparison before an image exists', async () => {
    const ui = await mount({ analysisOnly: true });
    try {
      expect(ui.container.querySelector('.studio-hero-image-open')).toBeNull();
      expect(ui.container.querySelector('.studio-hero-fullscreen')).toBeNull();
      expect(ui.container.querySelector('.studio-hero-before-after')).toBeNull();
      expect(ui.container.textContent).toContain('تحلیل اولیه فضا');
    } finally { await ui.cleanup(); }
  });
});
