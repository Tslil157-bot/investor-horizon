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

describe('follow-up from the calendar', () => {
  it('places a standalone task in follow-up without changing priority or dates', () => {
    const update = vi.fn();
    render(<CurrentMonthPanel tasks={[{ ...project, subtasks: [] }]} onToggleTask={vi.fn()} onEditTask={update} />);
    fireEvent.click(screen.getByRole('button', { name: 'העברה למעקב' }));
    expect(update).toHaveBeenCalledExactlyOnceWith('project', { followUp: true, completed: false });
  });
  it('places only the selected section in follow-up', () => {
    const update = vi.fn();
    render(<CurrentMonthPanel tasks={[project]} onToggleTask={vi.fn()} onUpdateSubtask={update} />);
    fireEvent.click(screen.getAllByRole('button', { name: 'העברה למעקב' })[0]);
    expect(update).toHaveBeenCalledExactlyOnceWith('section-1', { followUp: true, completed: false });
  });
  it('can remove an item from the dedicated follow-up list', () => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const update = vi.fn();
    render(<CurrentMonthPanel followUpOnly tasks={[{ ...project, subtasks: [], dueDate: today, followUp: true }]} onToggleTask={vi.fn()} onEditTask={update} />);
    fireEvent.click(screen.getByRole('button', { name: 'הסרה ממעקב' }));
    expect(update).toHaveBeenCalledExactlyOnceWith('project', { followUp: false });
  });
});

describe('separate follow-up list', () => {
  it('excludes following tasks and sections from month and today lists', () => {
    const tasks = [{ ...project, subtasks: project.subtasks?.map((s, i) => ({ ...s, followUp: i === 0 })) }, { ...project, id: 'following', title: 'משימה במעקב', subtasks: [], followUp: true }];
    render(<CurrentMonthPanel tasks={tasks} onToggleTask={vi.fn()} />);
    expect(screen.queryByText('לבדוק על ירידים')).toBeNull();
    expect(screen.queryByText('משימה במעקב')).toBeNull();
    expect(screen.getByText('קמפיינים ממומנים')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'היום' }));
    expect(screen.queryByText('לבדוק על ירידים')).toBeNull();
    expect(screen.queryByText('משימה במעקב')).toBeNull();
  });
  it('includes following items regardless of date and excludes regular items', () => {
    render(<CurrentMonthPanel followUpOnly tasks={[{ ...project, subtasks: project.subtasks?.map((s, i) => ({ ...s, followUp: i === 0, dueDate: undefined })) }, { ...project, id: 'following', title: 'משימה במעקב', subtasks: [], followUp: true, dueDate: '2027-01-01' }]} onToggleTask={vi.fn()} />);
    expect(screen.getByText('לבדוק על ירידים')).toBeTruthy();
    expect(screen.getByText('משימה במעקב')).toBeTruthy();
    expect(screen.queryByText('קמפיינים ממומנים')).toBeNull();
  });
  it('keeps following projects non-deletable and hides their sections from the calendar', () => {
    const view = render(<CurrentMonthPanel tasks={[{ ...project, followUp: true }]} onToggleTask={vi.fn()} />);
    expect(screen.queryByText('לבדוק על ירידים')).toBeNull();
    view.rerender(<CurrentMonthPanel followUpOnly tasks={[{ ...project, followUp: true }]} onToggleTask={vi.fn()} onDeleteTask={vi.fn()} />);
    expect(screen.getByText('באמונה שלמה')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'מחיקת משימה' })).toBeNull();
  });
});

describe('editing section ranges from the calendar', () => {
  it('preserves and saves both dates', () => {
    const update = vi.fn();
    render(<CurrentMonthPanel tasks={[{ ...project, subtasks: [{ id: 'range', taskId: 'project', title: 'טווח ימים', completed: false, sortOrder: 0, startDate: date.slice(0, 7) + '-10', dueDate: date }] }]} onToggleTask={vi.fn()} onUpdateSubtask={update} />);
    fireEvent.click(screen.getByTitle('עריכה'));
    fireEvent.change(screen.getByLabelText('מתאריך'), { target: { value: date.slice(0, 7) + '-11' } });
    fireEvent.change(screen.getByLabelText('עד תאריך'), { target: { value: date.slice(0, 7) + '-18' } });
    fireEvent.click(screen.getByTitle('שמור'));
    expect(update).toHaveBeenCalledExactlyOnceWith('range', { title: 'טווח ימים', startDate: date.slice(0, 7) + '-11', dueDate: date.slice(0, 7) + '-18' });
  });
});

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

describe('today view', () => {
  it('shows only items dated today when היום is selected', () => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const tasks: CrmTask[] = [
      { ...project, id: 'today-task', title: 'משימה להיום', subtasks: [], dueDate: today },
      { ...project, id: 'other-task', title: 'משימה אחרת בחודש', subtasks: [], dueDate: date },
    ];
    render(<CurrentMonthPanel tasks={tasks} onToggleTask={vi.fn()} onDeleteTask={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'היום' }));
    expect(screen.getByText('משימה להיום')).toBeTruthy();
    expect(screen.queryByText('משימה אחרת בחודש')).toBeNull();
    expect(screen.getByText('0/1 הושלמו')).toBeTruthy();
  });

  it('returns to the full month list when החודש is selected', () => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const tasks: CrmTask[] = [
      { ...project, id: 'today-task', title: 'משימה להיום', subtasks: [], dueDate: today },
      { ...project, id: 'other-task', title: 'משימה אחרת בחודש', subtasks: [], dueDate: date },
    ];
    render(<CurrentMonthPanel tasks={tasks} onToggleTask={vi.fn()} onDeleteTask={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'היום' }));
    fireEvent.click(screen.getByRole('button', { name: 'החודש' }));
    expect(screen.getByText('משימה להיום')).toBeTruthy();
    expect(screen.getByText('משימה אחרת בחודש')).toBeTruthy();
  });
});

describe('status update from the panel', () => {
  it('updates a task priority directly from its row', () => {
    const editTask = vi.fn();
    const standalone: CrmTask = { ...project, id: 'task-1', title: 'משימה בודדת', subtasks: [], dueDate: date, priority: 'medium' };
    render(<CurrentMonthPanel tasks={[standalone]} onToggleTask={vi.fn()} onEditTask={editTask} />);
    fireEvent.change(screen.getByRole('combobox', { name: 'סטטוס המשימה' }), { target: { value: 'high' } });
    expect(editTask).toHaveBeenCalledExactlyOnceWith('task-1', { priority: 'high' });
  });

  it('does not show a status selector on section rows', () => {
    render(<CurrentMonthPanel tasks={[project]} onToggleTask={vi.fn()} />);
    expect(screen.queryByRole('combobox', { name: 'סטטוס המשימה' })).toBeNull();
  });
});