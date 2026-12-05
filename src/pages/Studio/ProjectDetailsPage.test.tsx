// @vitest-environment jsdom
import { createInstance } from 'i18next';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import en from '@/i18n/locales/en.json';
import fa from '@/i18n/locales/fa.json';
import type { StudioProject } from '@/types/studio';
import { StudioProjectDetailsPage } from './ProjectDetailsPage';

const studio = vi.hoisted(() => ({ studioProjects: [] as StudioProject[], updateStudioProject: vi.fn() }));
vi.mock('@/context/StudioContext', () => ({ useStudio: () => studio }));
vi.mock('@/components/Header', () => ({ Header: () => <header>HOMA</header> }));
vi.mock('@/components/studio/StudioSessions', () => ({ StudioSessions: () => <div data-testid="sessions" /> }));

async function checkProject(language: 'en' | 'fa', projects: StudioProject[], check: (host: HTMLElement) => void) {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  studio.studioProjects = projects;
  const i18n = createInstance();
  await i18n.init({ lng: language, resources: { en: { translation: en }, fa: { translation: fa } } });
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    await act(async () => root.render(<I18nextProvider i18n={i18n}><MemoryRouter initialEntries={['/studio/project/requested']}><Routes><Route path="/studio/project/:projectId" element={<StudioProjectDetailsPage />} /></Routes></MemoryRouter></I18nextProvider>));
    check(host);
  } finally {
    await act(async () => root.unmount());
  }
}

const project: StudioProject = { id: 'requested', name: 'Saved project', createdAt: '2026-01-01', thumbnail: '/saved.jpg', sessions: [], shoppingList: [] };

describe('archived Studio project details', () => {
  it.each([['en', en], ['fa', fa]] as const)('shows a localized missing state in %s without demo content', async (language, copy) => {
    await checkProject(language, [{ ...project, id: 'other' }], host => {
      expect(host.querySelector('h1')?.textContent).toBe(copy.errors.notFound);
      expect(host.querySelector('main a[href="/studio/projects"]')?.textContent).toBe(copy.studio.myProjects);
      expect(host.querySelector('img, [data-testid="sessions"]')).toBeNull();
    });
  });

  it('still displays a matching saved project', async () => {
    await checkProject('en', [project], host => {
      expect(host.querySelector('h1')?.textContent).toBe(project.name);
      expect(host.querySelector('[data-testid="sessions"]')).not.toBeNull();
    });
  });
});
