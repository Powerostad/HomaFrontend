// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { StaticRouter } from 'react-router-dom/server';
import { describe, expect, it } from 'vitest';
import { createPublicI18n } from '@/seo/i18n';
import { Footer } from './Footer';
import { SSRFooter } from './seo/SSRFooter';

describe.each([
  ['app footer', Footer],
  ['standalone public footer', SSRFooter],
] as const)('%s', (_name, Component) => {
  it.each([
    ['fa', 'نماد اعتماد الکترونیکی'],
    ['en', 'E-Namad electronic trust seal'],
    ['ar', 'شارة الثقة الإلكترونية (إي نماد)'],
    ['tr', 'E-Namad elektronik güven damgası'],
  ])('renders a named, focusable trust-seal link and direct catalog links in %s', async (language, name) => {
    const i18n = createPublicI18n();
    await i18n.changeLanguage(language);
    const container = document.createElement('div');
    container.innerHTML = renderToStaticMarkup(
      <I18nextProvider i18n={i18n}>
        <StaticRouter location="/"><Component /></StaticRouter>
      </I18nextProvider>,
    );
    document.body.append(container);
    try {
      const seal = container.querySelector<HTMLAnchorElement>('a[href^="https://trustseal.enamad.ir/"]');
      expect(seal?.getAttribute('aria-label')).toBe(name);
      expect(seal?.getAttribute('referrerpolicy')).toBe('origin');
      expect(seal?.target).toBe('_blank');
      expect(seal?.relList.contains('noopener')).toBe(true);
      expect(seal?.relList.contains('noreferrer')).toBe(false);
      const image = seal?.querySelector('img');
      expect(image?.alt).toBe('');
      expect(image?.getAttribute('referrerpolicy')).toBe('origin');
      expect(image?.getAttribute('code')).toBe(new URL(seal!.href).searchParams.get('Code'));
      expect(new URL(image!.src).search).toBe(new URL(seal!.href).search);
      expect(seal?.tabIndex).toBe(0);
      seal?.focus();
      expect(document.activeElement).toBe(seal);
      expect(container.querySelector('a[href="/explore"]')).not.toBeNull();
      expect(container.querySelector('a[href="/gallery"]')).toBeNull();
    } finally {
      container.remove();
    }
  });
});
