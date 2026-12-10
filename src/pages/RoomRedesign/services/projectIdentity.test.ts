import { describe, expect, it } from 'vitest';
import type { ExecutionPlan } from './redesignChatService';
import { projectRoomLabel } from './projectIdentity';

function roomPlan(...rooms: string[]) {
  return { studio_documents: Object.fromEntries(rooms.map((room, index) => [
    index, { room_type_detection: { detected_room_type: room } },
  ])) } as unknown as ExecutionPlan;
}

describe('project room identity', () => {
  it('uses the recorded room type before the analysis', () => {
    expect(projectRoomLabel('bedroom', roomPlan('workspace'))).toBe('studioWorkspace.rooms.bedroom');
  });

  it('uses an unambiguous detected room if the declared type is unsupported', () => {
    expect(projectRoomLabel('unknown', roomPlan('dining_area'))).toBe('studioDecision.roomDining');
  });

  it('falls back for conflicting rooms and never treats a request as a name', () => {
    expect(projectRoomLabel('Make the wall warmer', roomPlan('living_room', 'bedroom'))).toBeNull();
    expect(projectRoomLabel('constructor')).toBeNull();
  });
});
