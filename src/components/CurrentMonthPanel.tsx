import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Circle, ChevronRight, ChevronLeft, Pencil, Save, X, Snowflake, Trash2, Eye } from 'lucide-react';
import { CrmTask, TASK_PRIORITY_LABELS, TASK_PRIORITY_COLORS, TaskPriority } from '@/types/investor';
import { Button } from '@/components/ui/button';
import { rangeOverlaps, validDateRange } from '@/lib/subtask-dates';
import FollowUpButton from './FollowUpButton';
import { followUpUpdate } from '@/lib/task-follow-up';

interface Props {
  followUpOnly?: boolean;
  tasks: CrmTask[];
  onToggleTask: (id: string) => void;
  onUpdateSubtask?: (id: string, data: { title?: string; completed?: boolean; followUp?: boolean; dueDate?: string | null; startDate?: string | null }) => void;
  onEditTask?: (id: string, data: Partial<Omit<CrmTask, 'id'>>) => void;
  onDeleteTask?: (id: string) => void;
  onDeleteSubtask?: (id: string) => void;
}

type Item = {
  key: string;
  kind: 'task' | 'subtask';
  id: string;
  parentId?: string;
  date: string;
  startDate?: string;
  title: string;
  parent?: string;
  completed: boolean;
  followUp?: boolean;
  setFollowUp?: (following: boolean) => void;
  priority?: TaskPriority;
  setPriority?: (p: TaskPriority) => void;
  toggle: () => void;
  save: (title: string, date: string, priority: TaskPriority, startDate: string) => void;
  del: () => void;
};

const thisMonthKey = () => new Date().toISOString().slice(0, 7);

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const CurrentMonthPanel = ({ tasks, onToggleTask, onUpdateSubtask, onEditTask, onDeleteTask, onDeleteSubtask, followUpOnly = false }: Props) => {
  // Re-check the month periodically so the panel switches automatically when a new month starts.
  const [baseMonth, setMonth] = useState(thisMonthKey());
  const [view, setView] = useState<'today' | 'month'>('month');
  const [offset, setOffset] = useState(0);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editPriority, setEditPriority] = useState<TaskPriority>('medium');
  const month = useMemo(() => {
    const [y, m] = baseMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + offset, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }, [baseMonth, offset]);
  useEffect(() => {
    const t = setInterval(() => setMonth(thisMonthKey()), 60_000);
    return () => clearInterval(t);
  }, []);

  const items = useMemo(() => {
    const list: Item[] = [];
    const today = todayKey();
    // In today view, only items dated exactly today; in month view, the whole month.
    const matches = (date?: string) => (view === 'today' ? date === today : !!date?.startsWith(month));
    tasks.forEach(task => {
      if (!followUpOnly && task.followUp) return;
      // Tasks with sections are projects; only their sections belong in the month list.
      if (followUpOnly ? task.followUp : !task.subtasks?.length && matches(task.dueDate)) {
        list.push({
          key: `task-${task.id}`, kind: 'task', id: task.id, date: task.dueDate || '', title: task.title,
          completed: task.completed, priority: task.priority,
          followUp: task.followUp,
          setFollowUp: onEditTask ? following => onEditTask(task.id, followUpUpdate(following)) : undefined,
          setPriority: (p: TaskPriority) => onEditTask?.(task.id, { priority: p }),
          toggle: () => onToggleTask(task.id),
          save: (title, date, priority) => onEditTask?.(task.id, { title, dueDate: date || undefined, priority }),
          del: () => onDeleteTask?.(task.id),
        });
      }
      task.subtasks?.forEach(s => {
        const monthEnd = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
        if (followUpOnly ? s.followUp && !task.followUp : !s.followUp && rangeOverlaps(s.startDate, s.dueDate, view === 'today' ? today : `${month}-01`, view === 'today' ? today : `${month}-${monthEnd}`)) {
          list.push({
            key: `sub-${s.id}`, kind: 'subtask', id: s.id, parentId: task.id, date: s.dueDate || s.startDate || '', startDate: s.startDate, title: s.title, parent: task.title,
            completed: s.completed, priority: task.priority,
            followUp: s.followUp,
            setFollowUp: onUpdateSubtask ? following => onUpdateSubtask(s.id, followUpUpdate(following)) : undefined,
            toggle: () => onUpdateSubtask?.(s.id, { completed: !s.completed }),
            save: (title, date, _priority, startDate) => onUpdateSubtask?.(s.id, { title, dueDate: date || null, startDate: startDate || null }),
            del: () => onDeleteSubtask?.(s.id),
          });
        }
      });
    });
    return list.sort((a, b) => (a.completed === b.completed ? (a.startDate || a.date).localeCompare(b.startDate || b.date) : a.completed ? 1 : -1));
  }, [tasks, month, view, followUpOnly, onToggleTask, onUpdateSubtask, onEditTask, onDeleteTask, onDeleteSubtask]);

  const startEdit = (i: Item) => {
    setEditingKey(i.key);
    setEditTitle(i.title);
    setEditDate(i.date);
    setEditStart(i.startDate || '');
    setEditPriority(i.priority || 'medium');
  };

  const commitEdit = () => {
    const item = items.find(i => i.key === editingKey);
    if (!item || !editTitle.trim() || !validDateRange(editStart, editDate)) return;
    item.save(editTitle.trim(), editDate, editPriority, editStart);
    setEditingKey(null);
  };

  const cancelEdit = () => setEditingKey(null);

  const label = view === 'today'
    ? new Date().toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' })
    : new Date(month + '-01T00:00:00').toLocaleDateString('he-IL', { month: 'long', year: 'numeric' });
  const done = items.filter(i => i.completed).length;

  return (
    <section aria-label={followUpOnly ? 'משימות מעקב' : 'משימות לפי תאריך'} className="mb-6 rounded-2xl border border-primary/20 bg-gradient-subtle p-4 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-1">
          {!followUpOnly && view === 'month' && (
            <button onClick={() => setOffset(o => o - 1)} className="p-1.5 rounded-md hover:bg-primary/10" title="חודש קודם">
              <ChevronRight className="w-5 h-5 text-primary" />
            </button>
          )}
          <h3 className="font-bold text-primary flex items-center gap-2">
            {followUpOnly ? <Eye className="w-5 h-5" /> : <CalendarDays className="w-5 h-5" />}
            {followUpOnly ? 'משימות מעקב' : <>{view === 'today' ? 'היום: ' : offset === 0 ? 'החודש: ' : ''}{label}</>}
          </h3>
          {!followUpOnly && view === 'month' && (
            <button onClick={() => setOffset(o => o + 1)} className="p-1.5 rounded-md hover:bg-primary/10" title="חודש הבא">
              <ChevronLeft className="w-5 h-5 text-primary" />
            </button>
          )}
          {!followUpOnly && view === 'month' && offset !== 0 && (
            <button onClick={() => setOffset(0)} className="text-xs text-primary underline mr-1">חזרה להחודש</button>
          )}
          {!followUpOnly && <div className="flex rounded-full border border-primary/20 bg-background p-0.5 mr-2 text-xs font-medium" role="group" aria-label="הצגה לפי יום או חודש">
            <button
              onClick={() => setView('today')}
              className={`rounded-full px-3 py-1 transition-colors ${view === 'today' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-primary'}`}
            >
              היום
            </button>
            <button
              onClick={() => setView('month')}
              className={`rounded-full px-3 py-1 transition-colors ${view === 'month' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-primary'}`}
            >
              החודש
            </button>
          </div>}
        </div>
        <span className="text-xs font-medium text-primary bg-primary/10 rounded-full px-2.5 py-1">{followUpOnly ? `${items.length} במעקב` : `${done}/${items.length} הושלמו`}</span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{followUpOnly ? 'אין משימות במעקב' : view === 'today' ? 'אין משימות או סעיפים עם תאריך ביצוע היום' : 'אין משימות או סעיפים עם תאריך ביצוע בחודש זה'}</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map(i => editingKey === i.key ? (
            <li key={i.key} className="bg-background rounded-lg px-3 py-3 border border-primary/40">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  autoFocus
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') cancelEdit(); }}
                  className="flex-1 min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm"
                  placeholder="כותרת"
                />
                {i.kind === 'subtask' && (
                  <label className="flex flex-col gap-1 text-xs text-muted-foreground">מתאריך
                    <input type="date" value={editStart} max={editDate || undefined} onChange={e => setEditStart(e.target.value)} aria-label="מתאריך" className="rounded-md border border-border bg-background px-2 py-2 text-sm sm:w-40" />
                  </label>
                )}
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">{i.kind === 'subtask' ? 'עד תאריך / תאריך ביצוע' : 'תאריך ביצוע'}
                <input
                  type="date"
                  value={editDate}
                  onChange={e => setEditDate(e.target.value)}
                  className="rounded-md border border-border bg-background px-2 py-2 text-sm sm:w-40"
                  title="תאריך ביצוע"
                  aria-label={i.kind === 'subtask' ? 'עד תאריך' : 'תאריך ביצוע'}
                  min={editStart || undefined}
                />
                </label>
                {i.kind === 'task' && (
                  <select
                    value={editPriority}
                    onChange={e => setEditPriority(e.target.value as TaskPriority)}
                    className="rounded-md border border-border bg-background px-2 py-2 text-sm sm:w-32"
                  >
                    {(Object.keys(TASK_PRIORITY_LABELS) as TaskPriority[]).map(p => (
                      <option key={p} value={p}>{TASK_PRIORITY_LABELS[p]}</option>
                    ))}
                  </select>
                )}
                <div className="flex gap-1.5 justify-end">
                  <Button size="icon" disabled={!validDateRange(editStart, editDate)} onClick={commitEdit} title="שמור">
                    <Save className="w-4 h-4" />
                  </Button>
                  <button onClick={cancelEdit} className="p-2 rounded-md border border-border hover:bg-muted" title="בטל">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </li>
          ) : (
            <li key={i.key} className="flex flex-wrap items-center gap-3 bg-card rounded-xl px-3 py-2.5 group shadow-card hover:shadow-card-hover transition-shadow">
              <button onClick={i.toggle} className="shrink-0">
                {i.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5 text-muted-foreground" />}
              </button>
              <div className="flex-1 min-w-0 basis-3/4 sm:basis-0">
                <p className={`text-sm break-words ${i.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{i.title}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {i.parent && <p className="text-xs text-muted-foreground truncate">סעיף של: {i.parent}</p>}
                  {i.priority === 'frozen' && (
                    <span className="text-xs inline-flex items-center gap-1 text-slate-500">
                      <Snowflake className="w-3 h-3" />{TASK_PRIORITY_LABELS.frozen}
                    </span>
                  )}
                </div>
              </div>
              {i.kind === 'task' && i.setPriority && (
                <select
                  value={i.priority || 'medium'}
                  onChange={e => i.setPriority?.(e.target.value as TaskPriority)}
                  className={`shrink-0 rounded-full border border-transparent px-2 py-1 text-xs font-medium cursor-pointer ${TASK_PRIORITY_COLORS[i.priority || 'medium']}`}
                  title="סטטוס"
                  aria-label="סטטוס המשימה"
                >
                  {(Object.keys(TASK_PRIORITY_LABELS) as TaskPriority[]).map(p => (
                    <option key={p} value={p}>{TASK_PRIORITY_LABELS[p]}</option>
                  ))}
                </select>
              )}
              {i.setFollowUp && <FollowUpButton following={i.followUp} onChange={i.setFollowUp} />}
              <button
                onClick={() => startEdit(i)}
                className="shrink-0 p-1.5 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-primary"
                title="עריכה"
              >
                <Pencil className="w-4 h-4" />
              </button>
              {(i.kind === 'subtask' ? onDeleteSubtask : onDeleteTask && !tasks.find(task => task.id === i.id)?.subtasks?.length) && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    if (i.kind === 'task' && tasks.find(task => task.id === i.id)?.subtasks?.length) return;
                    const message = i.kind === 'subtask'
                      ? `למחוק את הסעיף "${i.title}" בלבד? הפרויקט ושאר הסעיפים לא יימחקו.`
                      : `למחוק את המשימה "${i.title}"?`;
                    if (window.confirm(message)) i.del();
                  }}
                  className="shrink-0 h-8 w-8 hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                  title={i.kind === 'subtask' ? 'מחיקת סעיף בלבד' : 'מחיקת משימה'}
                  aria-label={i.kind === 'subtask' ? 'מחיקת סעיף בלבד' : 'מחיקת משימה'}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
              {i.date && <span className="text-xs text-muted-foreground w-full sm:w-auto sm:max-w-44 sm:shrink-0">
                {i.startDate && <>מ־{new Date(i.startDate + 'T00:00:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'short' })} עד </>}{new Date(i.date + 'T00:00:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'short' })}
              </span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default CurrentMonthPanel;
