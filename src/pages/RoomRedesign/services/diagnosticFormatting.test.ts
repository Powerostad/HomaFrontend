import { expect, it } from 'vitest';
import { durationParts, stageKey, timingRows } from './diagnosticFormatting';

it('links parallel lookups to the right need without adding child durations', () => {
  const sample = { duration_ms: 5, status: 'success' };
  const rows = timingRows([
    { ...sample, id: 'a', name: 'product.need', metrics: { step: 'need_1' } },
    { ...sample, id: 'b', name: 'product.need', metrics: { step: 'need_2' } },
    { ...sample, id: 'c', name: 'product.retrieval', parent_span_id: 'a' },
    { ...sample, id: 'd', name: 'product.facts', parent_span_id: 'b' },
    { ...sample, id: 'e', name: 'product.database_query', parent_span_id: 'c' },
    { ...sample, id: 'f', name: 'product.database_query', parent_span_id: 'missing' },
    { ...sample, id: 'g', name: 'legacy', parent_span_id: 'g' },
  ]);
  expect(rows.map(row => row.index)).toEqual([1, 2, 1, 2, 1, undefined, undefined]);
  expect(rows[0].span.duration_ms).toBe(5);
});

it('formats durations for reading and leaves unknown duration unknown', () => {
  expect(durationParts(null)).toBeNull();
  expect(durationParts(125400)).toEqual({ minutes: 2, seconds: 5 });
  expect(durationParts(1200)).toEqual({ minutes: 0, seconds: 1.2 });
  expect(durationParts(119999)).toEqual({ minutes: 2, seconds: 0 });
  expect(stageKey('handoff-analysis-server_scene_design_refine-1')).toBe('design');
  expect(stageKey('handoff-analysis-server_scene_analysis-1')).toBe('analysis');
  expect(stageKey('studio.render')).toBe('image');
});
