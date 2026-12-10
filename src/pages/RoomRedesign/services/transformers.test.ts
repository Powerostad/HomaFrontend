import { describe, expect, it } from 'vitest';
import type { SessionPayload } from './redesignChatService';
import { chipGroupsFromQuestions, rebuildSessionView } from './transformers';

describe('redesign question choices', () => {
  it('carries a dependent change approval identity without turning it into chat text', () => {
    const [group] = chipGroupsFromQuestions({ questions: [{
      id: 'revision-approval', text_fa: 'نور هم باید تغییر کند. تأیید می‌کنی؟',
      chips: ['تأیید و ساخت تصویر'], allow_open_chat: false,
      revision_approval: 'saved-operation', base_version_id: 'v1', draft_revision: 3,
    }] });
    expect(group.revisionApproval).toEqual({ id: 'saved-operation', versionId: 'v1', revision: 3 });
    expect(group.chips.map(chip => chip.label)).toEqual(['تأیید و ساخت تصویر']);
  });
  it('keeps three suggestions, marks the recommendation, and adds open chat', () => {
    const [group] = chipGroupsFromQuestions({
      questions: [{
        id: 'q',
        text_fa: 'از کجا شروع کنیم؟',
        chips: ['محصول', 'چیدمان', 'نور', 'اضافی'],
        recommended_chip: 'چیدمان',
        allow_open_chat: true,
      }],
    });

    expect(group.chips).toHaveLength(4);
    expect(group.chips[1].icon).toBe('check');
    expect(group.chips[3].id).toContain('open-chat');
    expect(group.selectedId).toBe('q#0:1');
  });
});

it('omits a linked recorded approval while retaining identical text entered as a message', () => {
  const acknowledgement = 'تأیید و ساخت تصویر';
  const payload: SessionPayload = {
    session_id: 'project', status: 'active', title: '',
    turns: [
      { role: 'user', text: acknowledgement },
      { role: 'assistant', events: [] },
      { role: 'user', text: acknowledgement },
      { role: 'assistant', events: [{ event: 'render_pending', data: { operation_id: 'render' } }] },
    ],
    operations: [{ kind: 'text_turn', operation_id: 'turn', idempotency_key: 'key', status: 'succeeded',
      render_operation_id: 'render', revision_approval: 'proposal' }],
  };
  expect(rebuildSessionView(payload).messages.map(message => message.text)).toEqual([acknowledgement]);
});
