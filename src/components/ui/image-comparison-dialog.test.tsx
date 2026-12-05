// @vitest-environment jsdom
import { act, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, expect, it } from 'vitest';

import { createPublicI18n } from '@/seo/i18n';
import { ImageComparisonDialog } from './image-comparison-dialog';

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
});

function Example({ original, showUnavailable }: { original: boolean; showUnavailable?: boolean }) {
  const [open, setOpen] = useState(false);
  const [originalSelected, setOriginalSelected] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const fallbackFocus = useRef<HTMLDivElement>(null);

  return <>
    <button ref={opener} type="button" onClick={() => setOpen(true)}>Open image</button>
    <div ref={fallbackFocus} id="return-to" tabIndex={-1}>Result</div>
    <ImageComparisonDialog open={open} onClose={() => setOpen(false)} opener={opener} fallbackFocus={fallbackFocus} dir="rtl"
      title="Room comparison" closeLabel="Close viewer" renderResult={() => <img alt="Rendered room" />}
      comparison={{
        afterLabel: 'After', beforeLabel: 'Before', originalSelected, onSelectOriginal: setOriginalSelected,
        renderOriginal: original ? () => <img alt="Original room" /> : undefined,
        showUnavailableOriginal: showUnavailable,
      }} />
  </>;
}

const panel = () => document.querySelector<HTMLElement>('[role="dialog"]')!;
const action = (name: string) => [...panel().querySelectorAll('button')].find((button) => button.textContent === name);
const render = (original: boolean, showUnavailable?: boolean) => act(async () => root.render(
  <I18nextProvider i18n={createPublicI18n()}><Example original={original} showUnavailable={showUnavailable} /></I18nextProvider>,
));

it('switches visible media and restores the opener on Escape', async () => {
  await render(true);
  const opener = host.querySelector('button')!;
  await act(async () => { opener.focus(); opener.click(); });
  expect(panel().dir).toBe('rtl');
  expect(document.getElementById(panel().getAttribute('aria-labelledby')!)?.textContent).toBe('Room comparison');
  expect(document.activeElement?.getAttribute('aria-label')).toBe('Close viewer');
  expect(action('After')?.getAttribute('aria-pressed')).toBe('true');
  expect(panel().querySelector('[alt="Original room"]')?.closest('[aria-hidden="true"]')?.getAttribute('aria-hidden')).toBe('true');
  await act(async () => action('Before')?.click());
  expect(action('Before')?.getAttribute('aria-pressed')).toBe('true');
  expect(panel().querySelector('[alt="Rendered room"]')?.closest('[aria-hidden="true"]')?.getAttribute('aria-hidden')).toBe('true');
  await act(async () => panel().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
  expect(panel()).toBeNull();
  expect(document.activeElement).toBe(opener);
});

it('restores focus to a stable fallback if the opener cannot receive it', async () => {
  await render(true);
  const opener = host.querySelector('button')!;
  await act(async () => { opener.focus(); opener.click(); });
  opener.disabled = true;
  await act(async () => panel().querySelector<HTMLButtonElement>('[aria-label="Close viewer"]')!.click());
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
  expect(panel()).toBeNull();
  expect(document.activeElement).toBe(host.querySelector('#return-to'));
});

it.each([true, false])('keeps the result available when the original is missing (show unavailable: %s)', async (showUnavailable) => {
  await render(false, showUnavailable);
  await act(async () => host.querySelector('button')!.click());
  expect(panel().querySelector('[alt="Rendered room"]')).not.toBeNull();
  if (showUnavailable) expect(action('Before')?.disabled).toBe(true);
  else expect(action('Before')).toBeUndefined();
});
