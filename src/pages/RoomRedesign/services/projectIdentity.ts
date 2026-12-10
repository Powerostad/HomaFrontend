import type { ExecutionPlan } from './redesignChatService';

const roomLabels = {
  bedroom: 'studioWorkspace.rooms.bedroom',
  living_room: 'studioWorkspace.rooms.living_room',
  kitchen: 'studioWorkspace.rooms.kitchen',
  balcony: 'studioWorkspace.rooms.balcony',
  accommodation_room: 'studioWorkspace.rooms.accommodation_room',
  full_home: 'studioWorkspace.rooms.full_home',
  dining_area: 'studioDecision.roomDining',
  workspace: 'studioDecision.roomWorkspace',
  entryway: 'studioDecision.roomEntry',
  children_room: 'studioDecision.roomChildren',
} as const;

export function projectRoomLabel(roomType?: unknown, plan?: ExecutionPlan | null) {
  const valid = (value: unknown): value is keyof typeof roomLabels =>
    typeof value === 'string' && Object.prototype.hasOwnProperty.call(roomLabels, value);
  if (valid(roomType)) return roomLabels[roomType];
  const rooms = [...new Set(Object.values(plan?.studio_documents ?? {}).map(
    document => document.room_type_detection?.detected_room_type,
  ).filter(valid))];
  return rooms.length === 1 ? roomLabels[rooms[0]] : null;
}
