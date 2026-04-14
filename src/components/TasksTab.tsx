import { useState, useCallback } from 'react';
import { Plus, Trash2, ExternalLink, Calendar, CheckCircle2, Circle, Clock, Pencil, ChevronDown, ChevronLeft, ListChecks } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { CrmTask, TaskPriority, TASK_PRIORITY_LABELS, TASK_PRIORITY_COLORS, Subtask } from '@/types/investor';

interface TasksTabProps {
  tasks: CrmTask[];
  onAddTask: (task: Omit<CrmTask, 'id'>) => void;
  onEditTask: (id: string, task: Partial<Omit<CrmTask, 'id'>>) => void;
  onDeleteTask: (id: string) => void;
  onToggleTask: (id: string) => void;
  onAddSubtask?: (taskId: string, title: string, sortOrder: number) => void;
  onUpdateSubtask?: (id: string, data: { title?: string; completed?: boolean }) => void;
  onDeleteSubtask?: (id: string) => void;
  search: string;
}

const TasksTab = ({ tasks, onAddTask, onEditTask, onDeleteTask, onToggleTask, onAddSubtask, onUpdateSubtask, onDeleteSubtask, search }: TasksTabProps) => {
  const [showDialog, setShowDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<CrmTask | null>(null);
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [newSubtaskText, setNewSubtaskText] = useState<Record<string, string>>({});
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [docLinks, setDocLinks] = useState('');

  const filtered = search.trim()
    ? tasks.filter(t => t.title.toLowerCase().includes(search.trim().toLowerCase()) || t.description.toLowerCase().includes(search.trim().toLowerCase()))
    : tasks;

  const activeTasks = [...filtered].filter(t => !t.completed).sort((a, b) => {
    const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) return priorityOrder[a.priority] - priorityOrder[b.priority];
    if (a.deadline && b.deadline) return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
  });

  const completedTasks = filtered.filter(t => t.completed);

  const resetForm = () => {
    setTitle(''); setDescription(''); setDeadline(''); setPriority('medium'); setDocLinks(''); setEditingTask(null);
  };

  const openAdd = () => { resetForm(); setShowDialog(true); };

  const openEdit = (task: CrmTask) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setDeadline(task.deadline || '');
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
      title: title.trim(), description: description.trim(), deadline: deadline || undefined,
      priority, completed: editingTask?.completed ?? false, docLinks: links,
    };
    if (editingTask) onEditTask(editingTask.id, data);
    else onAddTask(data);
    resetForm(); setShowDialog(false);
  }, [title, description, deadline, priority, docLinks, onAddTask, onEditTask, editingTask]);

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
    if (!text || !onAddSubtask) return;
    const task = tasks.find(t => t.id === taskId);
    onAddSubtask(taskId, text, (task?.subtasks?.length || 0));
    setNewSubtaskText(prev => ({ ...prev, [taskId]: '' }));
  };

  const isOverdue = (dl?: string) => {
    if (!dl) return false;
    return new Date(dl) < new Date(new Date().toDateString());
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('he-IL', { day: 'numeric', month: 'short' });
  };

  const getSubtaskProgress = (subtasks?: Subtask[]) => {
    if (!subtasks || subtasks.length === 0) return null;
    const done = subtasks.filter(s => s.completed).length;
    return { done, total: subtasks.length, percent: Math.round((done / subtasks.length) * 100) };
  };

  const renderTask = (task: CrmTask, index: number) => {
    const isExpanded = expandedTasks.has(task.id);
    const progress = getSubtaskProgress(task.subtasks);

    return (
      <motion.div
        key={task.id}
        layout
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, height: 0 }}
        className={`border border-border rounded-lg bg-card mb-2 transition-shadow hover:shadow-sm ${task.completed ? 'opacity-60' : ''}`}
      >
        <div className="flex items-start gap-3 px-4 py-3">
          <button onClick={() => onToggleTask(task.id)} className="mt-1 shrink-0">
            {task.completed ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            ) : (
              <Circle className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-muted-foreground/60 min-w-[1.5rem]">#{index + 1}</span>
              <span className={`text-sm font-medium ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                {task.title}
              </span>
              <Badge className={`text-[10px] px-1.5 py-0 h-4 border-0 ${TASK_PRIORITY_COLORS[task.priority]}`}>
                {TASK_PRIORITY_LABELS[task.priority]}
              </Badge>
            </div>

            {task.description && (
              <p className="text-xs text-muted-foreground mb-1.5 line-clamp-2">{task.description}</p>
            )}

            <div className="flex items-center gap-3 flex-wrap">
              {task.deadline && (
                <span className={`flex items-center gap-1 text-xs ${isOverdue(task.deadline) && !task.completed ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                  <Calendar className="w-3 h-3" />
                  {formatDate(task.deadline)}
                  {isOverdue(task.deadline) && !task.completed && ' (באיחור)'}
                </span>
              )}
              {task.docLinks.map((link, i) => (
                <a key={i} href={link.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                  onClick={e => e.stopPropagation()}>
                  <ExternalLink className="w-3 h-3" />{link.label}
                </a>
              ))}
              {progress && (
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ListChecks className="w-3 h-3" />
                  {progress.done}/{progress.total}
                </span>
              )}
            </div>

            {progress && (
              <Progress value={progress.percent} className="h-1 mt-2" />
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0 mt-0.5">
            {(task.subtasks && task.subtasks.length > 0) && (
              <button onClick={() => toggleExpand(task.id)} className="p-1 rounded hover:bg-accent transition-colors">
                {isExpanded ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronLeft className="w-3.5 h-3.5 text-muted-foreground" />}
              </button>
            )}
            <button onClick={() => openEdit(task)} className="p-1 rounded hover:bg-accent transition-colors">
              <Pencil className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
            </button>
            <button onClick={() => { if (confirm('למחוק את המשימה?')) onDeleteTask(task.id); }}
              className="p-1 rounded hover:bg-accent transition-colors">
              <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
            </button>
          </div>
        </div>

        {/* Subtasks section */}
        <AnimatePresence>
          {(isExpanded || (!task.subtasks?.length && false)) && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{ overflow: 'hidden' }}
            >
              <div className="px-4 pb-3 pr-12 space-y-1 border-t border-border pt-2">
                {task.subtasks?.map(sub => (
                  <div key={sub.id} className="flex items-center gap-2 group/sub py-1">
                    <button onClick={() => onUpdateSubtask?.(sub.id, { completed: !sub.completed })} className="shrink-0">
                      {sub.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Circle className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
                      )}
                    </button>
                    <span className={`text-xs flex-1 ${sub.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {sub.title}
                    </span>
                    <button
                      onClick={() => onDeleteSubtask?.(sub.id)}
                      className="opacity-0 group-hover/sub:opacity-100 transition-opacity p-0.5"
                    >
                      <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                ))}
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    value={newSubtaskText[task.id] || ''}
                    onChange={e => setNewSubtaskText(prev => ({ ...prev, [task.id]: e.target.value }))}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddSubtask(task.id); }}
                    placeholder="הוסף סעיף..."
                    className="h-7 text-xs flex-1 bg-secondary/50 border-0"
                  />
                  <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => handleAddSubtask(task.id)}>
                    <Plus className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick add subtask button when collapsed and no subtasks yet */}
        {!isExpanded && (!task.subtasks || task.subtasks.length === 0) && !task.completed && (
          <div className="px-4 pb-2 pr-12">
            <button
              onClick={() => toggleExpand(task.id)}
              className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              הוסף סעיפים
            </button>
          </div>
        )}

        {/* Expand subtasks when there are subtasks but collapsed - show inline add */}
        {!isExpanded && task.subtasks && task.subtasks.length > 0 && (
          <button
            onClick={() => toggleExpand(task.id)}
            className="w-full px-4 pb-2 pr-12 text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
          >
            <ChevronLeft className="w-3 h-3" />
            {task.subtasks.length} סעיפים
          </button>
        )}
      </motion.div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Clock className="w-10 h-10 mb-3 opacity-40" />
            <p className="text-sm">אין משימות עדיין</p>
            <p className="text-xs mt-1">לחצי על "משימה חדשה" כדי להתחיל</p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-1">
            {activeTasks.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                  פעילות ({activeTasks.length})
                </h3>
                {activeTasks.map((task, i) => renderTask(task, i))}
              </div>
            )}
            {completedTasks.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                  הושלמו ({completedTasks.length})
                </h3>
                {completedTasks.map((task, i) => renderTask(task, activeTasks.length + i))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="absolute bottom-6 left-6">
        <Button onClick={openAdd} size="sm" className="h-9 gap-1.5 shadow-lg">
          <Plus className="w-4 h-4" />
          משימה חדשה
        </Button>
      </div>

      <Dialog open={showDialog} onOpenChange={(open) => { setShowDialog(open); if (!open) resetForm(); }}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editingTask ? 'עריכת משימה' : 'משימה חדשה'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-xs">כותרת *</Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="למשל: לשלוח deck מעודכן" className="mt-1" />
            </div>
            <div>
              <Label className="text-xs">תיאור</Label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="פירוט נוסף..." className="mt-1 min-h-[60px]" />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <Label className="text-xs">דדליין</Label>
                <Input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="mt-1" />
              </div>
              <div className="flex-1">
                <Label className="text-xs">עדיפות</Label>
                <Select value={priority} onValueChange={v => setPriority(v as TaskPriority)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">נמוכה</SelectItem>
                    <SelectItem value="medium">בינונית</SelectItem>
                    <SelectItem value="high">גבוהה</SelectItem>
                    <SelectItem value="urgent">דחופה</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-xs">קישורים למסמכים (שורה לכל קישור)</Label>
              <Textarea
                value={docLinks} onChange={e => setDocLinks(e.target.value)}
                placeholder={"https://docs.google.com/...\nhttps://drive.google.com/..."}
                className="mt-1 min-h-[60px] text-xs font-mono" dir="ltr"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSubmit} disabled={!title.trim()} className="w-full">
              {editingTask ? 'שמירה' : 'הוספה'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TasksTab;
