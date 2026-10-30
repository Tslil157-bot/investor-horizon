import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CurrentMonthPanel from '@/components/CurrentMonthPanel';
import { CrmTask } from '@/types/investor';

const date = `${new Date().toISOString().slice(0, 7)}-15`;
const project: CrmTask = {
  id: 'project', title: 'באמונה שלמה', description: '', dueDate: date,
  priority: 'medium', completed: false, docLinks: [], sortOrder: 0,
  subtasks: [
    { id: 'section-1', taskId: 'project', title: 'לבדוק על ירידים', completed: false, sortOrder: 0, dueDate: date },
    { id: 'section-2', taskId: 'project', title: 'קמפיינים ממומנים', completed: false, sortOrder: 1, dueDate: date },
  ],
};

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('month list project deletion safety', () => {
  it('shows dated sections, not the project as a deletable task', () => {
    render(<CurrentMonthPanel tasks={[project]} onToggleTask={vi.fn()} onDeleteTask={vi.fn()} onDeleteSubtask={vi.fn()} />);
    expect(screen.getByText('לבדוק על ירידים')).toBeTruthy();
    expect(screen.getByText('קמפיינים ממומנים')).toBeTruthy();
    expect(screen.queryByText('באמונה שלמה', { exact: true })).toBeNull();
    expect(screen.queryByRole('button', { name: 'מחיקת משימה' })).toBeNull();
  });

  it('deletes only the selected section and retains the project and sibling', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const deleteTask = vi.fn();
    const deleteSubtask = vi.fn();
    const props = { onToggleTask: vi.fn(), onDeleteTask: deleteTask, onDeleteSubtask: deleteSubtask };
    const view = render(<CurrentMonthPanel tasks={[project]} {...props} />);
    fireEvent.click(screen.getAllByRole('button', { name: 'מחיקת סעיף בלבד' })[0]);
    expect(deleteSubtask).toHaveBeenCalledExactlyOnceWith('section-1');
    expect(deleteTask).not.toHaveBeenCalled();
    view.rerender(<CurrentMonthPanel tasks={[{ ...project, subtasks: project.subtasks?.filter(s => s.id !== 'section-1') }]} {...props} />);
    expect(screen.queryByText('לבדוק על ירידים')).toBeNull();
    expect(screen.getByText('קמפיינים ממומנים')).toBeTruthy();
    expect(screen.getByText('סעיף של: באמונה שלמה')).toBeTruthy();
  });

  it('still permits deleting a standalone dated task', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const deleteTask = vi.fn();
    render(<CurrentMonthPanel tasks={[{ ...project, subtasks: [] }]} onToggleTask={vi.fn()} onDeleteTask={deleteTask} />);
    fireEvent.click(screen.getByRole('button', { name: 'מחיקת משימה' }));
    expect(deleteTask).toHaveBeenCalledExactlyOnceWith('project');
  });
});