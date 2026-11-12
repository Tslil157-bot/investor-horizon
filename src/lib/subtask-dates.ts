import { Subtask } from '@/types/investor';

export const subtaskStart = (subtask: Pick<Subtask, 'startDate' | 'dueDate'>) => subtask.startDate || subtask.dueDate;

export const validDateRange = (start?: string, end?: string) => !start || !end || start <= end;

export const rangeOverlaps = (start: string | undefined, end: string | undefined, from: string, to: string) => {
  const first = start || end;
  const last = end || start;
  return !!first && !!last && first <= to && last >= from;
};