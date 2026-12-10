// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { loadDesignDraft, saveDesignDraft } from '../services/redesignChatService';
import { useDesignDraft } from './useDesignDraft';

vi.mock('../services/redesignChatService', () => ({ loadDesignDraft: vi.fn(), saveDesignDraft: vi.fn() }));

describe('saved Studio drafts', () => {
  it('loads the matching version and flushes an edit when switching versions', async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    sessionStorage.clear();
    vi.mocked(loadDesignDraft).mockImplementation(async (_session, id) => ({
      success: true, data: { base_version_id: id, text: `saved for ${id}`, revision: 1 },
    }));
    vi.mocked(saveDesignDraft).mockImplementation(async (_session, id, revision, text) => ({
      success: true, data: { base_version_id: id, text, revision: revision + 1 },
    }));
    const root = createRoot(document.createElement('div'));
    let draft: ReturnType<typeof useDesignDraft>;
    function Harness({ id }: { id: string }) {
      draft = useDesignDraft('session', id);
      return null;
    }
    try {
      await act(async () => root.render(<Harness id="v1" />));
      expect(draft!.value).toBe('saved for v1');
      act(() => draft!.change('new note for v1'));
      await act(async () => root.render(<Harness id="v2" />));
      expect(saveDesignDraft).toHaveBeenCalledWith('session', 'v1', 1, 'new note for v1');
      expect(draft!.value).toBe('saved for v2');
    } finally { await act(async () => root.unmount()); }
  });
});
