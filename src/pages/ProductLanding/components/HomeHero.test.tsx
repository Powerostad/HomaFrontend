// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { MemoryRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import { createPublicI18n } from '@/seo/i18n';
import { HomeHero } from './HomeHero';

let root: Root;
let container: HTMLDivElement;
afterEach(() => {
  flushSync(() => root.unmount());
  container.remove();
});

function renderHero() {
  const onStart = vi.fn();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  flushSync(() => root.render(<MemoryRouter><I18nextProvider i18n={createPublicI18n()}><HomeHero onStudioStart={onStart} /></I18nextProvider></MemoryRouter>));
  return onStart;
}

describe('homepage hero', () => {
  it('renders only the primary hero and keeps the studio entry', () => {
    const onStart = renderHero();
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(container.querySelectorAll('.hh-content p')).toHaveLength(1);
    expect(container.querySelector('.hh-motion')).toBeTruthy();
    expect(container.querySelector('picture source')?.getAttribute('srcset')).toContain('hero-mobile-poster.webp');
    expect(container.querySelectorAll('a')).toHaveLength(1);
    const start = container.querySelector('a');
    expect(start?.getAttribute('href')).toBe('/studio');
    flushSync(() => start?.click());
    expect(onStart).toHaveBeenCalledOnce();
  });
});
