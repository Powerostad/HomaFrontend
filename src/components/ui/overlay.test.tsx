// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createPublicI18n } from '@/seo/i18n';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './dialog';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from './sheet';
import { Drawer, DrawerContent, DrawerDescription, DrawerDismiss, DrawerTitle, DrawerTrigger } from './drawer';

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

const getPanel = () => document.querySelector<HTMLElement>('[role="dialog"]')!;
const dismiss = () => getPanel().querySelector<HTMLButtonElement>('[data-slot="overlay-dismiss"]')!;
const labelledBy = (panel: HTMLElement) => document.getElementById(panel.getAttribute('aria-labelledby')!);
const retargetFocus = () => act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });

it('keeps native dialog naming, focus containment, Escape and trigger restoration', async () => {
  const i18n = createPublicI18n();
  await act(async () => root.render(<I18nextProvider i18n={i18n}>
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Example</DialogTitle>
        <DialogDescription>Keep focus inside.</DialogDescription>
        <button>First action</button>
      </DialogContent>
    </Dialog>
    <button id="outside">Outside</button>
  </I18nextProvider>));
  const trigger = host.querySelector('button')!;
  await act(async () => { trigger.focus(); trigger.click(); });
  const panel = getPanel();
  expect(panel.getAttribute('dir')).toBe('rtl');
  expect(labelledBy(panel)?.textContent).toBe('Example');
  expect(dismiss().getAttribute('aria-label')).toBe('بستن');
  const initiallyFocused = document.activeElement;
  expect(panel.contains(initiallyFocused)).toBe(true);
  host.querySelector<HTMLButtonElement>('#outside')!.focus();
  expect(document.activeElement).toBe(initiallyFocused);

  await act(async () => i18n.changeLanguage('en'));
  expect(getPanel()).toBe(panel);
  expect(panel.getAttribute('dir')).toBe('ltr');
  expect(dismiss().getAttribute('aria-label')).toBe('Close');
  await act(async () => panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  await retargetFocus();
  expect(getPanel()).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

it('lets custom dialog content provide its own close action', async () => {
  const i18n = createPublicI18n();
  await act(async () => root.render(<I18nextProvider i18n={i18n}>
    <Dialog defaultOpen>
      <DialogContent closeLabel={null} aria-describedby={undefined}>
        <DialogTitle>Example</DialogTitle>
        <DialogClose>Done</DialogClose>
      </DialogContent>
    </Dialog>
  </I18nextProvider>));
  expect(dismiss()).toBeNull();
  await act(async () => getPanel().querySelector('button')!.click());
  expect(getPanel()).toBeNull();
});

it('keeps an explicit physical sheet side after a locale switch', async () => {
  const i18n = createPublicI18n();
  await i18n.changeLanguage('ar');
  await act(async () => root.render(<I18nextProvider i18n={i18n}>
    <Sheet>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent side="left">
        <SheetTitle>Basket</SheetTitle>
        <SheetDescription>Review selected products.</SheetDescription>
      </SheetContent>
    </Sheet>
  </I18nextProvider>));
  const trigger = host.querySelector('button')!;
  await act(async () => trigger.click());
  expect(getPanel().classList.contains('left-0')).toBe(true);
  expect(getPanel().getAttribute('dir')).toBe('rtl');
  expect(labelledBy(getPanel())?.textContent).toBe('Basket');
  expect(dismiss().getAttribute('aria-label')).toBe('إغلاق');
  await act(async () => i18n.changeLanguage('tr'));
  expect(getPanel().classList.contains('left-0')).toBe(true);
  expect(getPanel().getAttribute('dir')).toBe('ltr');
  expect(dismiss().getAttribute('aria-label')).toBe('Kapat');
  await act(async () => dismiss().click());
  await retargetFocus();
  expect(getPanel()).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

it('composes the drawer dismissal without changing its drag direction', async () => {
  const i18n = createPublicI18n();
  await act(async () => root.render(<I18nextProvider i18n={i18n}>
    <Drawer direction="bottom" autoFocus>
      <DrawerTrigger>Open</DrawerTrigger>
      <DrawerContent dir="ltr">
        <DrawerTitle>Options</DrawerTitle>
        <DrawerDescription>Choose an option.</DrawerDescription>
        <DrawerDismiss label="Close options" />
      </DrawerContent>
    </Drawer>
  </I18nextProvider>));
  const trigger = host.querySelector('button')!;
  await act(async () => trigger.click());
  const panel = getPanel();
  expect(panel.getAttribute('dir')).toBe('ltr');
  expect(panel.dataset.vaulDrawerDirection).toBe('bottom');
  expect(labelledBy(panel)?.textContent).toBe('Options');
  expect(dismiss().getAttribute('aria-label')).toBe('Close options');
  // JSDOM does not play Vaul's exit animation or emit animationend.
  panel.style.animationName = 'none';
  await act(async () => dismiss().click());
  await retargetFocus();
  expect(getPanel()).toBeNull();
  expect(document.activeElement).toBe(trigger);
});
