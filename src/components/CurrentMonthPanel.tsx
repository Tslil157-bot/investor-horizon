import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Circle, ChevronRight, ChevronLeft } from 'lucide-react';
import { CrmTask } from '@/types/investor';

interface Props {
  tasks: CrmTask[];
  onToggleTask: (id: string) => void;
  onUpdateSubtask?: (id: string, data: { completed?: boolean }) => void;
}

type Item = { key: string; date: string; title: string; parent?: string; completed: boolean; toggle: () => void };

const thisMonthKey = () => new Date().toISOString().slice(0, 7);

const CurrentMonthPanel = ({ tasks, onToggleTask, onUpdateSubtask }: Props) => {
  // Re-check the month periodically so the panel switches automatically when a new month starts.
  const [baseMonth, setMonth] = useState(thisMonthKey());
  const [offset, setOffset] = useState(0);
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
    tasks.forEach(task => {
      if (task.dueDate?.startsWith(month)) {
        list.push({ key: task.id, date: task.dueDate, title: task.title, completed: task.completed, toggle: () => onToggleTask(task.id) });
      }
      task.subtasks?.forEach(s => {
        if (s.dueDate?.startsWith(month)) {
          list.push({ key: s.id, date: s.dueDate, title: s.title, parent: task.title, completed: s.completed, toggle: () => onUpdateSubtask?.(s.id, { completed: !s.completed }) });
        }
      });
    });
    return list.sort((a, b) => (a.completed === b.completed ? a.date.localeCompare(b.date) : a.completed ? 1 : -1));
  }, [tasks, month, onToggleTask, onUpdateSubtask]);

  const label = new Date(month + '-01T00:00:00').toLocaleDateString('he-IL', { month: 'long', year: 'numeric' });
  const done = items.filter(i => i.completed).length;

  return (
    <div className="mb-6 rounded-xl border-2 border-primary/30 bg-primary/5 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1">
          <button onClick={() => setOffset(o => o - 1)} className="p-1.5 rounded-md hover:bg-primary/10" title="חודש קודם">
            <ChevronRight className="w-5 h-5 text-primary" />
          </button>
          <h3 className="font-bold text-primary flex items-center gap-2">
            <CalendarDays className="w-5 h-5" />
            {offset === 0 ? 'החודש: ' : ''}{label}
          </h3>
          <button onClick={() => setOffset(o => o + 1)} className="p-1.5 rounded-md hover:bg-primary/10" title="חודש הבא">
            <ChevronLeft className="w-5 h-5 text-primary" />
          </button>
          {offset !== 0 && (
            <button onClick={() => setOffset(0)} className="text-xs text-primary underline mr-1">חזרה להחודש</button>
          )}
        </div>
        <span className="text-xs text-muted-foreground">{done}/{items.length} הושלמו</span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">אין משימות או סעיפים עם תאריך ביצוע בחודש זה</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map(i => (
            <li key={i.key} className="flex items-center gap-3 bg-background rounded-lg px-3 py-2">
              <button onClick={i.toggle} className="shrink-0">
                {i.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5 text-muted-foreground" />}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm break-words ${i.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{i.title}</p>
                {i.parent && <p className="text-xs text-muted-foreground truncate">סעיף של: {i.parent}</p>}
              </div>
              <span className="text-xs text-muted-foreground shrink-0">
                {new Date(i.date + 'T00:00:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'short' })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CurrentMonthPanel;
