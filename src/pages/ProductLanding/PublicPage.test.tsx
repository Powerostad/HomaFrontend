import { renderToStaticMarkup } from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { StaticRouter } from 'react-router-dom/server';
import { describe, expect, it } from 'vitest';
import { createPublicI18n } from '@/seo/i18n';
import { HowItWorksContent } from './HowItWorksPage';
import { SeoProductLandingPage } from './PublicPage';

describe('shared homepage document', () => {
  it.each(['fa', 'en', 'ar', 'tr'])('renders the complete landing in %s without API data', async language => {
    const i18n = createPublicI18n();
    await i18n.changeLanguage(language);
    const html = renderToStaticMarkup(
      <StaticRouter location="/">
        <I18nextProvider i18n={i18n}><SeoProductLandingPage /></I18nextProvider>
      </StaticRouter>,
    );
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain(`<h1 id="hh-title">${i18n.t('landing.scroll.headline')}</h1>`);
    expect(html).toContain(i18n.t('landing.scroll.line1Body'));
    expect(html).toContain('href="/studio"');
    expect(html).not.toContain('id="before-buying"');
    expect(html).toContain('href="/how-it-works"');
    for (const key of ['landing.buyingJourney.assistant.sample', 'landing.scroll.illustration', 'landing.choices.sample']) {
      expect(html).not.toContain(i18n.t(key));
    }
    expect(html).toContain('href="/hosts"');
    expect(html).toContain('href="/blog/"');
    // The magazine section was removed from home; retain the navigation to it.
    expect(html).not.toContain('href="/blog/rug-size-before-pattern"');
    expect(html).not.toContain('href="/blog/choose-curtains-for-your-room"');
    expect(html).not.toContain('href="/blog/cozy-bedroom-without-new-bed"');
    expect(html).toContain(`aria-label="${i18n.t('landing.home.compareLabel')} —`);
    expect(html).toContain('id="home-shopping"');
    expect(html).not.toContain('id="home-accessories"');
    const journeyStart = html.indexOf('id="market-to-home"');
    expect(journeyStart).toBeGreaterThan(html.indexOf('id="home-shopping"'));
    expect(html).not.toContain('id="why-homa"');
    expect(html).toContain(i18n.t('landing.marketJourney.steps.browse.title'));
    for (const example of ['wardrobe', 'bathroom', 'curtain', 'wallpaper']) {
      expect(html).toContain(i18n.t(`landing.choices.${example}.name`));
    }
    expect(html).toContain('/images/home-story/wardrobe-v20261121-after.webp');
    expect(html).not.toMatch(/landing\.(home|hero|decision|experience|accessories|beforeBuying|buyingJourney)\./);
    expect(html).toContain('id="design-to-shop"');
    expect(html).toContain('id="how-it-works"');
    expect(html).toContain('class="furnish-preview"');
    expect(html).toContain('/images/home-hero/cabin-before.webp');
    expect(html).toContain('/images/design-to-shop/sepidar-cabin.webp');
    expect(html.match(/class="furnish-product-copy"/g)).toHaveLength(5);
    expect(html).toContain('class="furnish-pin"');
    expect(html.indexOf('id="home-benefits"')).toBeLessThan(html.indexOf('id="how-it-works"'));
    expect(html).not.toContain('hs-studio-workspace');
    expect(html).not.toContain('studio-workspace-nav');
    expect(html).toContain('https://www.digikala.com/product/dkp-12295755/');
    expect(html).toContain('id="home-faq"');
    expect(html).toContain(`href="#pricing">${i18n.t('landing.experience.nav.pricing')}</a>`);
    const pricingStart = html.indexOf('id="pricing"');
    const faqStart = html.indexOf('id="home-faq"');
    expect(journeyStart).toBeLessThan(pricingStart);
    expect(pricingStart).toBeLessThan(faqStart);
    expect(html.slice(faqStart, html.lastIndexOf('<footer')).match(/<details>/g)).toHaveLength(8);
    const pricing = html.slice(pricingStart, html.lastIndexOf('</main>'));
    expect(pricing).toContain('data-plan="Pro"');
    for (const plan of ['Starter', 'Pro', 'Max']) {
      expect(pricing).toContain(`href="/studio?view=credits&amp;plan=${plan.toLowerCase()}"`);
    }
  });
});

it('renders all five story steps on the how-it-works page', () => {
  const html = renderToStaticMarkup(
    <StaticRouter location="/how-it-works">
      <I18nextProvider i18n={createPublicI18n()}><HowItWorksContent /></I18nextProvider>
    </StaticRouter>,
  );
  expect(html.match(/class="hj-panel"/g)).toHaveLength(5);
  expect(html).toContain('id="design-steps"');
  expect(html).toContain('id="design-to-purchase"');
  expect(html).toContain('href="/studio"');
});
