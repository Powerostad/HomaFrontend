// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoadingAnnouncement, Spinner } from './loading';
import { Progress } from './progress';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('loading primitives', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    vi.useFakeTimers();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    vi.useRealTimers();
  });

  it('registers an empty status before announcing a loading screen, then clears on completion', () => {
    const render = (busy: boolean) => act(() => root.render(<>
      <LoadingAnnouncement>{busy && 'Loading results'}</LoadingAnnouncement>
      {busy && <Spinner />}
    </>));
    render(true);
    const status = host.querySelector('[role="status"]')!;
    expect(status.textContent).toBe('');
    act(() => vi.runAllTimers());
    expect(host.querySelector('[role="status"]')).toBe(status);
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toBe('Loading results');
    expect(host.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    render(false);
    expect(status.textContent).toBe('');
  });

  it('reports real values against their max without implying a value when unknown', () => {
    const render = (value: number | null) => act(() => root.render(
      <Progress aria-label="Upload" value={value} max={8} dir="rtl" />,
    ));
    render(null);
    const progress = host.querySelector('[role="progressbar"]')!;
    expect(progress.getAttribute('aria-label')).toBe('Upload');
    expect(progress.hasAttribute('aria-valuenow')).toBe(false);
    render(0);
    expect(progress.getAttribute('aria-valuenow')).toBe('0');
    render(6);
    expect(progress.getAttribute('aria-valuenow')).toBe('6');
    expect(progress.getAttribute('aria-valuemax')).toBe('8');
    expect(progress.querySelector('div')?.style.getPropertyValue('--progress-fill')).toBe('75%');
    render(NaN);
    expect(progress.hasAttribute('aria-valuenow')).toBe(false);
  });
});
