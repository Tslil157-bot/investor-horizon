import { useState, useCallback } from 'react';
import { Plus, Trash2, ExternalLink, CheckCircle2, Circle, Clock, Pencil, ChevronDown, ChevronLeft, ListChecks, CalendarCheck, GripVertical, CalendarDays, X, Tag } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { CrmTask, TaskPriority, TASK_PRIORITY_LABELS, TASK_PRIORITY_COLORS, Subtask } from '@/types/investor';
import { Fragment } from 'react';
import CurrentMonthPanel from './CurrentMonthPanel';
import FollowUpButton from './FollowUpButton';
import { followUpUpdate } from '@/lib/task-follow-up';
import { subtaskStart, validDateRange } from '@/lib/subtask-dates';

const monthKey = (d?: string) => (d ? d.slice(0, 7) : 'none');
const monthLabel = (d?: string) =>
  d ? new Date(d + 'T00:00:00').toLocaleDateString('he-IL', { month: 'long', year: 'numeric' }) : 'ללא תאריך';

interface TasksTabProps {
  tasks: CrmTask[];
  onAddTask: (task: Omit<CrmTask, 'id'>) => void;
  onEditTask: (id: string, task: Partial<Omit<CrmTask, 'id'>>) => void;
  onDeleteTask: (id: string) => void;
  onToggleTask: (id: string) => void;
  onAddSubtask?: (taskId: string, title: string, sortOrder: number, dueDate?: string, startDate?: string) => void;
  onUpdateSubtask?: (id: string, data: { title?: string; completed?: boolean; followUp?: boolean; dueDate?: string | null; startDate?: string | null }) => void;
  onDeleteSubtask?: (id: string) => void;
  search: string;
}

// ─── Sortable Task Item ───
interface SortableTaskProps {
  task: CrmTask;
  index: number;
  isActive: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  onFollowUp: (following: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleExpand: () => void;
  newSubtaskText: string;
  onNewSubtaskTextChange: (text: string) => void;
  newSubtaskDate: string;
  onNewSubtaskDateChange: (date: string) => void;
  newSubtaskStartDate: string;
  onNewSubtaskStartDateChange: (date: string) => void;
  onAddSubtask: () => void;
  onUpdateSubtask?: (id: string, data: { title?: string; completed?: boolean; followUp?: boolean; dueDate?: string | null; startDate?: string | null }) => void;
  onDeleteSubtask?: (id: string) => void;
}

const getPriorityBorder = (priority: TaskPriority) => {
  switch (priority) {
    case 'urgent': return 'border-r-red-500';
    case 'high': return 'border-r-amber-500';
    case 'medium': return 'border-r-blue-400';
    case 'frozen': return 'border-r-slate-300';
    case 'low': return 'border-r-muted';
  }
};

const isOverdue = (dl?: string) => {
  if (!dl) return false;
  return new Date(dl) < new Date(new Date().toDateString());
};

const isDueSoon = (dl?: string) => {
  if (!dl) return false;
  const diff = new Date(dl).getTime() - new Date().getTime();
  return diff > 0 && diff < 2 * 24 * 60 * 60 * 1000;
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('he-IL', { day: 'numeric', month: 'short', year: 'numeric' });
};

const getSubtaskProgress = (subtasks?: Subtask[]) => {
  if (!subtasks || subtasks.length === 0) return null;
  const done = subtasks.filter(s => s.completed).length;
  return { done, total: subtasks.length, percent: Math.round((done / subtasks.length) * 100) };
};

const SortableTaskItem = ({
  task, index, isActive, isExpanded, onToggle, onFollowUp, onEdit, onDelete, onToggleExpand,
  newSubtaskText, onNewSubtaskTextChange, newSubtaskDate, onNewSubtaskDateChange, newSubtaskStartDate, onNewSubtaskStartDateChange, onAddSubtask, onUpdateSubtask, onDeleteSubtask,
}: SortableTaskProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.8 : undefined,
  };

  const progress = getSubtaskProgress(task.subtasks);

  // Inline editing of a subtask (title + dates)
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [editSubTitle, setEditSubTitle] = useState('');
  const [editSubDue, setEditSubDue] = useState('');
  const [editSubStart, setEditSubStart] = useState('');
  const startEditSub = (sub: Subtask) => {
    setEditingSubId(sub.id);
    setEditSubTitle(sub.title);
    setEditSubDue(sub.dueDate || '');
    setEditSubStart(sub.startDate || '');
  };

  const saveEditSub = (id: string) => {
    const t = editSubTitle.trim();
    if (!t || !validDateRange(editSubStart, editSubDue)) return;
    onUpdateSubtask?.(id, { title: t, dueDate: editSubDue || null, startDate: editSubStart || null });
    setEditingSubId(null);
  };

  return (
    <div ref={setNodeRef} style={style} className={`border border-border border-r-4 ${getPriorityBorder(task.priority)} rounded-xl bg-card mb-3 transition-shadow hover:shadow-md ${task.completed ? 'opacity-50' : ''} ${isDragging ? 'shadow-xl ring-2 ring-primary/30' : ''}`}>
      <div className="flex items-start gap-2 sm:gap-4 px-3 sm:px-5 py-3 sm:py-4">
        {/* Drag handle */}
        {isActive && (
          <button {...attributes} {...listeners} className="mt-1 shrink-0 cursor-grab active:cursor-grabbing touch-none p-1 rounded hover:bg-secondary transition-colors" title="גרור לשינוי סדר">
            <GripVertical className="w-5 h-5 text-muted-foreground" />
          </button>
        )}

        <button onClick={onToggle} className="mt-0.5 shrink-0">
          {task.completed ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
          ) : (
            <Circle className="w-6 h-6 text-muted-foreground hover:text-primary transition-colors" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 mb-2 flex-wrap">
            <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-primary/10 text-primary text-xs sm:text-sm font-bold font-mono shrink-0">
              {index + 1}
            </span>
            <h3 className={`text-sm sm:text-base font-semibold break-words min-w-0 flex-1 ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
              {task.title}
            </h3>
            <Badge className={`text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1 border-0 font-bold ${TASK_PRIORITY_COLORS[task.priority]}`}>
              {task.priority === 'urgent' ? '🔴' : task.priority === 'high' ? '🟠' : task.priority === 'medium' ? '🔵' : task.priority === 'frozen' ? '❄️' : '🟢'}{' '}
              {TASK_PRIORITY_LABELS[task.priority]}
            </Badge>
            {task.category && (
              <Badge className="text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1 border-0 font-medium bg-violet-50 text-violet-700">
                <Tag className="w-3 h-3 ml-1" />
                {task.category}
              </Badge>
            )}
          </div>

          {task.description && (
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 leading-relaxed break-words">{task.description}</p>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            {task.dueDate && (
              <span className={`flex items-center gap-1.5 text-xs sm:text-sm font-medium rounded-lg px-2 sm:px-2.5 py-1 ${
                isOverdue(task.dueDate) && !task.completed && task.priority !== 'frozen'
                  ? 'bg-red-50 text-destructive'
                  : isDueSoon(task.dueDate) && !task.completed && task.priority !== 'frozen'
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-secondary text-muted-foreground'
              }`}>
                <CalendarCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {formatDate(task.dueDate)}
                {isOverdue(task.dueDate) && !task.completed && task.priority !== 'frozen' && ' (באיחור!)'}
                {isDueSoon(task.dueDate) && !task.completed && task.priority !== 'frozen' && ' (בקרוב)'}
              </span>
            )}
            {task.docLinks.map((link, i) => (
              <a key={i} href={link.url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs sm:text-sm text-primary hover:underline bg-primary/5 rounded-lg px-2 sm:px-2.5 py-1 max-w-[140px]"
                onClick={e => e.stopPropagation()}>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" /><span className="truncate">{link.label}</span>
              </a>
            ))}
            {progress && (
              <span className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground bg-secondary rounded-lg px-2 sm:px-2.5 py-1">
                <ListChecks className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {progress.done}/{progress.total}
              </span>
            )}
          </div>

          {progress && <Progress value={progress.percent} className="h-1.5 mt-3" />}
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-0.5 sm:gap-1 shrink-0">
          <FollowUpButton following={task.followUp} onChange={onFollowUp} />
          {(task.subtasks && task.subtasks.length > 0) && (
            <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" onClick={onToggleExpand}>
              {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronLeft className="w-4 h-4 text-muted-foreground" />}
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" onClick={onEdit}>
            <Pencil className="w-4 h-4 text-muted-foreground hover:text-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" onClick={() => { if (confirm('למחוק את המשימה?')) onDelete(); }}>
            <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
          </Button>
        </div>
      </div>

      {/* Subtasks section */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div className="px-3 sm:px-5 pb-4 sm:pr-14 space-y-2 border-t border-border pt-3">
              {task.subtasks?.map((sub, i) => {
                const m = monthKey(subtaskStart(sub));
                const prevM = i > 0 ? monthKey(subtaskStart(task.subtasks?.[i - 1] || {})) : null;
                return (
                <Fragment key={sub.id}>
                {m !== prevM && (
                  <div className="flex items-center gap-2 pt-2 first:pt-0">
                    <span className="text-xs font-bold text-primary bg-primary/10 rounded-md px-2 py-0.5">{monthLabel(subtaskStart(sub))}</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                )}
                {editingSubId === sub.id ? (
                <div className="flex flex-wrap items-center gap-2 py-1.5 px-2 rounded-lg bg-primary/5">
                  <Input
                    value={editSubTitle}
                    onChange={e => setEditSubTitle(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') saveEditSub(sub.id);
                      if (e.key === 'Escape') setEditingSubId(null);
                    }}
                    placeholder="כותרת הסעיף"
                    className="h-8 text-sm flex-1 min-w-[9rem] bg-background"
                    autoFocus
                  />
                  <label className="inline-flex flex-col gap-1 text-xs text-muted-foreground">
                    מתאריך
                    <Input type="date" value={editSubStart} max={editSubDue || undefined} onChange={e => setEditSubStart(e.target.value)} aria-label="מתאריך" className="h-10 w-36 bg-background" />
                  </label>
                  <label className="inline-flex flex-col gap-1 text-xs text-muted-foreground">
                    עד תאריך / תאריך ביצוע
                    <CalendarCheck className="w-3 h-3" />
                    <Input
                      type="date"
                      value={editSubDue}
                      onChange={e => setEditSubDue(e.target.value)}
                      title="עד תאריך"
                      aria-label="עד תאריך"
                      min={editSubStart || undefined}
                      className="h-8 text-xs w-[8rem] bg-background border-0 px-1"
                    />
                  </label>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => saveEditSub(sub.id)} disabled={!validDateRange(editSubStart, editSubDue)} title="שמור">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingSubId(null)} title="בטל">
                      <X className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div key={sub.id} className="flex items-center gap-3 group/sub py-1.5 px-2 rounded-lg hover:bg-secondary/50 transition-colors">
                  <button onClick={() => onUpdateSubtask?.(sub.id, { completed: !sub.completed })} className="shrink-0">

                    {sub.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span
                      onClick={() => startEditSub(sub)}
                      className={`text-sm break-words cursor-pointer ${sub.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}
                      title="לחצי לעריכה"
                    >
                      {sub.title}
                    </span>

                    <Button variant="ghost" size="sm" onClick={() => startEditSub(sub)} className={`h-auto whitespace-normal text-start text-xs px-2 py-1 ${sub.dueDate && !sub.completed && isOverdue(sub.dueDate) ? 'text-destructive bg-destructive/10' : 'bg-secondary text-muted-foreground'}`}>
                      <CalendarCheck className="w-3 h-3 shrink-0" />
                      {sub.startDate ? `מ־${formatDate(sub.startDate)}${sub.dueDate ? ` עד ${formatDate(sub.dueDate)}` : ''}` : sub.dueDate ? formatDate(sub.dueDate) : 'תאריך ביצוע'}
                      {sub.dueDate && !sub.completed && isOverdue(sub.dueDate) && ' (באיחור)'}
                    </Button>
                  </div>
                  {onUpdateSubtask && <FollowUpButton following={sub.followUp} onChange={following => onUpdateSubtask(sub.id, followUpUpdate(following))} />}
                  <button onClick={() => startEditSub(sub)} className="sm:opacity-0 sm:group-hover/sub:opacity-100 transition-opacity p-1" title="ערוך סעיף">
                    <Pencil className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                  </button>
                  <button onClick={() => onDeleteSubtask?.(sub.id)} className="sm:opacity-0 sm:group-hover/sub:opacity-100 transition-opacity p-1">
                    <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              )}
              </Fragment>
              );
              })}

              <div className="flex flex-wrap items-end gap-2 mt-2">
                <Input value={newSubtaskText} onChange={e => onNewSubtaskTextChange(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') onAddSubtask(); }} placeholder="הוסף סעיף..." className="h-11 text-sm w-full bg-secondary/50" />
                <label className="flex flex-col gap-1 text-xs text-muted-foreground flex-1 min-w-0">
                  מתאריך
                  <Input type="date" value={newSubtaskStartDate} max={newSubtaskDate || undefined} onChange={e => onNewSubtaskStartDateChange(e.target.value)} aria-label="מתאריך לסעיף חדש" className="h-11 w-full min-w-0 bg-secondary/50" />
                </label>
                <label className="flex flex-col gap-1 text-xs text-muted-foreground flex-1 min-w-0">
                  עד תאריך / תאריך ביצוע
                  <Input type="date" value={newSubtaskDate} min={newSubtaskStartDate || undefined} onChange={e => onNewSubtaskDateChange(e.target.value)} aria-label="עד תאריך לסעיף חדש" className="h-11 w-full min-w-0 bg-secondary/50" />
                </label>
                <Button size="icon" variant="ghost" className="h-11 w-11 shrink-0" disabled={!validDateRange(newSubtaskStartDate, newSubtaskDate)} onClick={onAddSubtask} aria-label="הוסף סעיף">
                  <Plus className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick add subtask or expand */}
      {!isExpanded && (!task.subtasks || task.subtasks.length === 0) && !task.completed && (
        <div className="px-5 pb-3 pr-14">
          <button onClick={onToggleExpand} className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            הוסף סעיפים
          </button>
        </div>
      )}

      {!isExpanded && task.subtasks && task.subtasks.length > 0 && (
        <button onClick={onToggleExpand} className="w-full px-5 pb-3 pr-14 text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5">
          <ChevronLeft className="w-3.5 h-3.5" />
          {task.subtasks.length} סעיפים
        </button>
      )}
    </div>
  );
};

// ─── Main TasksTab ───
const TasksTab = ({ tasks, onAddTask, onEditTask, onDeleteTask, onToggleTask, onAddSubtask, onUpdateSubtask, onDeleteSubtask, search }: TasksTabProps) => {
  const [showDialog, setShowDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<CrmTask | null>(null);
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [newSubtaskText, setNewSubtaskText] = useState<Record<string, string>>({});
  const [newSubtaskDate, setNewSubtaskDate] = useState<Record<string, string>>({});
  const [newSubtaskStartDate, setNewSubtaskStartDate] = useState<Record<string, string>>({});
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [docLinks, setDocLinks] = useState('');
  const [quickTitle, setQuickTitle] = useState('');
  const [sortMode, setSortMode] = useState<'manual' | 'date'>('manual');

  const allCategories = [...new Set(tasks.map(t => t.category).filter((c): c is string => !!c))].sort();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const filtered = tasks.filter(t => {
    if (categoryFilter && t.category !== categoryFilter) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
  });

  const activeTasks = [...filtered].filter(t => !t.completed).sort((a, b) => {
    if (sortMode === 'date') {
      // Tasks with due dates come first, sorted ascending. No date = end.
      if (a.dueDate && b.dueDate) return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      if (a.dueDate && !b.dueDate) return -1;
      if (!a.dueDate && b.dueDate) return 1;
      return a.sortOrder - b.sortOrder;
    }
    return a.sortOrder - b.sortOrder;
  });
  const completedTasks = filtered.filter(t => t.completed);

  const resetForm = () => {
    setTitle(''); setDescription(''); setDueDate(''); setCategory(''); setPriority('medium'); setDocLinks(''); setEditingTask(null);
  };

  const openAdd = () => { resetForm(); setShowDialog(true); };

  const openEdit = (task: CrmTask) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setDueDate(task.dueDate || '');
    setCategory(task.category || '');
    setPriority(task.priority);
    setDocLinks(task.docLinks.map(l => l.url).join('\n'));
    setShowDialog(true);
  };

  const handleSubmit = useCallback(() => {
    if (!title.trim()) return;
    const links = docLinks.split('\n').map(l => l.trim()).filter(Boolean).map(url => ({
      url, label: url.replace(/^https?:\/\//, '').split('/')[0],
    }));
    const data = {
      title: title.trim(), description: description.trim(),
      dueDate: dueDate || undefined,
      category: category.trim() || undefined,
      priority, completed: editingTask?.completed ?? false, docLinks: links,
      sortOrder: editingTask?.sortOrder ?? activeTasks.length,
    };
    if (editingTask) onEditTask(editingTask.id, data);
    else onAddTask(data);
    resetForm(); setShowDialog(false);
  }, [title, description, dueDate, category, priority, docLinks, onAddTask, onEditTask, editingTask, activeTasks.length]);

  const toggleExpand = (taskId: string) => {
    setExpandedTasks(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const handleAddSubtask = (taskId: string) => {
    const text = newSubtaskText[taskId]?.trim();
    if (!text || !onAddSubtask || !validDateRange(newSubtaskStartDate[taskId], newSubtaskDate[taskId])) return;
    const task = tasks.find(t => t.id === taskId);
    onAddSubtask(taskId, text, (task?.subtasks?.length || 0), newSubtaskDate[taskId] || undefined, newSubtaskStartDate[taskId] || undefined);
    setNewSubtaskText(prev => ({ ...prev, [taskId]: '' }));
    setNewSubtaskDate(prev => ({ ...prev, [taskId]: '' }));
    setNewSubtaskStartDate(prev => ({ ...prev, [taskId]: '' }));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = activeTasks.findIndex(t => t.id === active.id);
    const newIndex = activeTasks.findIndex(t => t.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    // Reorder: assign new sortOrder to all affected tasks
    const reordered = [...activeTasks];
    const [moved] = reordered.splice(oldIndex, 1);
    reordered.splice(newIndex, 0, moved);

    reordered.forEach((task, i) => {
      if (task.sortOrder !== i) {
        onEditTask(task.id, { sortOrder: i });
      }
    });
  };

  return (
    <div className="flex flex-col h-full relative">
      <div className="flex-1 overflow-y-auto p-3 sm:p-6 pb-24">
        <form
          onSubmit={e => {
            e.preventDefault();
            const t = quickTitle.trim();
            if (!t) return;
            onAddTask({ title: t, description: '', priority: 'medium', completed: false, docLinks: [], sortOrder: activeTasks.length });
            setQuickTitle('');
          }}
          className="max-w-3xl mx-auto mb-6 flex items-center gap-2 rounded-2xl border-2 border-primary/25 bg-card p-2 shadow-card focus-within:border-primary focus-within:shadow-glow transition-all"
        >
          <span className="text-2xl px-2">✨</span>
          <input
            value={quickTitle}
            onChange={e => setQuickTitle(e.target.value)}
            placeholder="מה המשימה הבאה? כתבי ולחצי Enter"
            className="flex-1 min-w-0 bg-transparent h-12 text-base sm:text-lg outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" disabled={!quickTitle.trim()} className="h-12 rounded-xl px-4 sm:px-6 text-base gap-1 bg-gradient-primary border-0 shadow-glow hover:opacity-90">
            <Plus className="w-5 h-5" /><span className="hidden sm:inline">הוסף</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => { resetForm(); setTitle(quickTitle); setQuickTitle(''); setShowDialog(true); }} className="h-12 rounded-xl px-3 text-sm">
            עוד פרטים
          </Button>
        </form>
        {allCategories.length > 0 && (
          <div className="max-w-3xl mx-auto mb-4 flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setCategoryFilter(null)}
              className={`text-xs sm:text-sm px-3 py-1.5 rounded-full border transition-all ${categoryFilter === null ? 'border-primary bg-primary text-primary-foreground shadow-sm' : 'border-border bg-card hover:border-primary/50'}`}
            >
              הכל
            </button>
            {allCategories.map(c => (
              <button
                key={c}
                onClick={() => setCategoryFilter(categoryFilter === c ? null : c)}
                className={`flex items-center gap-1 text-xs sm:text-sm px-3 py-1.5 rounded-full border transition-all ${categoryFilter === c ? 'border-primary bg-primary text-primary-foreground shadow-sm' : 'border-border bg-card hover:border-primary/50'}`}
              >
                <Tag className="w-3 h-3" />
                {c}
              </button>
            ))}
          </div>
        )}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Clock className="w-14 h-14 mb-4 opacity-30" />
            <p className="text-lg font-medium">אין משימות עדיין</p>
            <p className="text-sm mt-2">לחצי על "משימה חדשה" כדי להתחיל</p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-2">
            <CurrentMonthPanel tasks={tasks} onToggleTask={onToggleTask} onUpdateSubtask={onUpdateSubtask} onEditTask={onEditTask} onDeleteTask={onDeleteTask} onDeleteSubtask={onDeleteSubtask} />
            <CurrentMonthPanel followUpOnly tasks={filtered} onToggleTask={onToggleTask} onUpdateSubtask={onUpdateSubtask} onEditTask={onEditTask} onDeleteTask={onDeleteTask} onDeleteSubtask={onDeleteSubtask} />
            {activeTasks.length > 0 && (
              <div className="mb-6">
              <div className="flex items-center justify-between mb-3 px-1 gap-2 flex-wrap">
                <h3 className="text-xs sm:text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <span className="bg-primary/10 text-primary rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold">{activeTasks.length}</span>
                  פעילות
                </h3>
                <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
                  <button
                    onClick={() => setSortMode('manual')}
                    className={`flex items-center gap-1.5 text-xs font-medium px-2.5 sm:px-3 py-1.5 rounded-md transition-colors ${sortMode === 'manual' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    <GripVertical className="w-3.5 h-3.5" />
                    ידני
                  </button>
                  <button
                    onClick={() => setSortMode('date')}
                    className={`flex items-center gap-1.5 text-xs font-medium px-2.5 sm:px-3 py-1.5 rounded-md transition-colors ${sortMode === 'date' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    <CalendarDays className="w-3.5 h-3.5" />
                    לפי תאריך
                  </button>
                </div>
              </div>
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={activeTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                    {activeTasks.map((task, i) => (
                      <SortableTaskItem
                        key={task.id}
                        task={task}
                        index={i}
                        isActive={true}
                        isExpanded={expandedTasks.has(task.id)}
                        onToggle={() => onToggleTask(task.id)}
                        onFollowUp={following => onEditTask(task.id, followUpUpdate(following))}
                        onEdit={() => openEdit(task)}
                        onDelete={() => onDeleteTask(task.id)}
                        onToggleExpand={() => toggleExpand(task.id)}
                        newSubtaskText={newSubtaskText[task.id] || ''}
                        onNewSubtaskTextChange={(text) => setNewSubtaskText(prev => ({ ...prev, [task.id]: text }))}
                        newSubtaskDate={newSubtaskDate[task.id] || ''}
                        onNewSubtaskDateChange={(date) => setNewSubtaskDate(prev => ({ ...prev, [task.id]: date }))}
                        newSubtaskStartDate={newSubtaskStartDate[task.id] || ''}
                        onNewSubtaskStartDateChange={(date) => setNewSubtaskStartDate(prev => ({ ...prev, [task.id]: date }))}
                        onAddSubtask={() => handleAddSubtask(task.id)}
                        onUpdateSubtask={onUpdateSubtask}
                        onDeleteSubtask={onDeleteSubtask}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              </div>
            )}
            {completedTasks.length > 0 && (
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-muted-foreground uppercase tracking-wider mb-3 px-1 flex items-center gap-2">
                  <span className="bg-emerald-100 text-emerald-700 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold">{completedTasks.length}</span>
                  הושלמו
                </h3>
                {completedTasks.map((task, i) => (
                  <SortableTaskItem
                    key={task.id}
                    task={task}
                    index={activeTasks.length + i}
                    isActive={false}
                    isExpanded={expandedTasks.has(task.id)}
                    onToggle={() => onToggleTask(task.id)}
                        onFollowUp={following => onEditTask(task.id, followUpUpdate(following))}
                    onEdit={() => openEdit(task)}
                    onDelete={() => onDeleteTask(task.id)}
                    onToggleExpand={() => toggleExpand(task.id)}
                    newSubtaskText={newSubtaskText[task.id] || ''}
                    onNewSubtaskTextChange={(text) => setNewSubtaskText(prev => ({ ...prev, [task.id]: text }))}
                    newSubtaskDate={newSubtaskDate[task.id] || ''}
                    onNewSubtaskDateChange={(date) => setNewSubtaskDate(prev => ({ ...prev, [task.id]: date }))}
                    newSubtaskStartDate={newSubtaskStartDate[task.id] || ''}
                    onNewSubtaskStartDateChange={(date) => setNewSubtaskStartDate(prev => ({ ...prev, [task.id]: date }))}
                    onAddSubtask={() => handleAddSubtask(task.id)}
                    onUpdateSubtask={onUpdateSubtask}
                    onDeleteSubtask={onDeleteSubtask}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="fixed md:absolute bottom-4 md:bottom-6 left-4 md:left-6 z-30">
        <Button onClick={openAdd} size="lg" className="h-12 gap-2 text-base px-5 sm:px-6 rounded-xl bg-gradient-primary border-0 shadow-glow hover:opacity-90 hover:scale-105 transition-transform">
          <Plus className="w-5 h-5" />
          משימה חדשה
        </Button>
      </div>

      <Dialog open={showDialog} onOpenChange={(open) => { setShowDialog(open); if (!open) resetForm(); }}>
        <DialogContent className="sm:max-w-2xl max-h-[92vh] overflow-y-auto p-5 sm:p-8 rounded-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
              {editingTask ? '✏️ עריכת משימה' : '✨ משימה חדשה'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 mt-2">
            <div>
              <Label className="text-base font-semibold">מה צריך לעשות?</Label>
              <Input
                autoFocus value={title} onChange={e => setTitle(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && title.trim()) handleSubmit(); }}
                placeholder="למשל: לשלוח deck מעודכן"
                className="mt-2 h-14 text-lg rounded-xl"
              />
            </div>

            <div>
              <Label className="text-base font-semibold">📅 מתי?</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {[
                  { label: 'היום', days: 0 },
                  { label: 'מחר', days: 1 },
                  { label: 'בעוד שבוע', days: 7 },
                  { label: 'בעוד חודש', days: 30 },
                ].map(opt => {
                  const d = new Date(); d.setDate(d.getDate() + opt.days);
                  const v = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                  const active = dueDate === v;
                  return (
                    <button key={opt.label} type="button" onClick={() => setDueDate(active ? '' : v)}
                      className={`h-11 px-4 rounded-xl border-2 text-sm font-medium transition-all ${active ? 'border-primary bg-primary text-primary-foreground scale-105' : 'border-border hover:border-primary/50 hover:bg-primary/5'}`}>
                      {opt.label}
                    </button>
                  );
                })}
                <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="h-11 w-auto rounded-xl border-2" />
              </div>
            </div>

            <div>
              <Label className="text-base font-semibold">🏷️ קטגוריה</Label>
              <Input
                value={category} onChange={e => setCategory(e.target.value)}
                placeholder="למשל: משקיעים, פיתוח, שיווק..."
                list="task-categories"
                className="mt-2 h-12 text-base rounded-xl"
              />
              <datalist id="task-categories">
                {allCategories.map(c => <option key={c} value={c} />)}
              </datalist>
              {allCategories.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {allCategories.map(c => (
                    <button key={c} type="button" onClick={() => setCategory(category === c ? '' : c)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-all ${category === c ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-secondary/50 hover:border-primary/50'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <Label className="text-base font-semibold">עד כמה זה חשוב?</Label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-2">
                {([
                  ['urgent', '🔴', 'דחופה'], ['high', '🟠', 'גבוהה'], ['medium', '🔵', 'בינונית'],
                  ['low', '🟢', 'נמוכה'], ['frozen', '❄️', 'מוקפא'],
                ] as [TaskPriority, string, string][]).map(([p, emoji, label]) => (
                  <button key={p} type="button" onClick={() => setPriority(p)}
                    className={`flex flex-col items-center justify-center gap-1 h-20 rounded-xl border-2 transition-all ${priority === p ? 'border-primary bg-primary/10 scale-105 shadow-md' : 'border-border hover:border-primary/40 hover:bg-muted'}`}>
                    <span className="text-2xl">{emoji}</span>
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-base font-semibold">📝 פרטים נוספים</Label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="פירוט נוסף (לא חובה)..." className="mt-2 min-h-[90px] text-base rounded-xl" />
            </div>
            <div>
              <Label className="text-base font-semibold">🔗 קישורים למסמכים</Label>
              <Textarea
                value={docLinks} onChange={e => setDocLinks(e.target.value)}
                placeholder={"https://docs.google.com/...\nhttps://drive.google.com/..."}
                className="mt-2 min-h-[70px] text-sm font-mono rounded-xl" dir="ltr"
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button onClick={handleSubmit} disabled={!title.trim()} className="w-full h-14 text-lg rounded-xl gap-2">
              {editingTask ? 'שמירה' : <><Plus className="w-5 h-5" /> הוספת משימה</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TasksTab;
