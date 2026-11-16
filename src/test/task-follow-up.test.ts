import { describe, expect, it } from 'vitest';
import { completionFollowUpUpdate, followUpUpdate } from '@/lib/task-follow-up';

describe('follow-up transitions', () => {
  it('reopens an item when placing it in follow-up', () => {
    expect(followUpUpdate(true)).toEqual({ followUp: true, completed: false });
  });
  it('removes follow-up without completing the item', () => {
    expect(followUpUpdate(false)).toEqual({ followUp: false });
  });
  it('clears follow-up on completion', () => {
    expect(completionFollowUpUpdate({ completed: true, followUp: true })).toBe(false);
  });
  it('does not change follow-up when editing unrelated fields', () => {
    expect(completionFollowUpUpdate({})).toBeUndefined();
  });
});