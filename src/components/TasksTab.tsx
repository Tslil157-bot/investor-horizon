import { useState, useCallback } from 'react';
import { Plus, Trash2, ExternalLink, Calendar, CheckCircle2, Circle, Clock, Pencil } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CrmTask, TaskPriority, TASK_PRIORITY_LABELS, TASK_PRIORITY_COLORS } from '@/types/investor';

interface TasksTabProps {
  tasks: CrmTask[];
  onAddTask: (task: Omit<CrmTask, 'id'>) => void;
  onEditTask: (id: string, task: Partial<Omit<CrmTask, 'id'>>) => void;
  onDeleteTask: (id: string) => void;
  onToggleTask: (id: string) => void;
  search: string;
}

const TasksTab = ({ tasks, onAddTask, onEditTask, onDeleteTask, onToggleTask, search }: TasksTabProps) => {
  const [showDialog, setShowDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<CrmTask | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [docLinks, setDocLinks] = useState('');

  const filtered = search.trim()
    ? tasks.filter(t => t.title.toLowerCase().includes(search.trim().toLowerCase()) || t.description.toLowerCase().includes(search.trim().toLowerCase()))
    : tasks;

  const sorted = [...filtered].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.deadline && b.deadline) return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
  });

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDeadline('');
    setPriority('medium');
    setDocLinks('');
    setEditingTask(null);
  };

  const openAdd = () => {
    resetForm();
    setShowDialog(true);
  };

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
      url,
      label: url.replace(/^https?:\/\//, '').split('/')[0],
    }));
    const data = {
      title: title.trim(),
      description: description.trim(),
      deadline: deadline || undefined,
      priority,
      completed: editingTask?.completed ?? false,
      docLinks: links,
    };
    if (editingTask) {
      onEditTask(editingTask.id, data);
    } else {
      onAddTask(data);
    }
    resetForm();
    setShowDialog(false);
  }, [title, description, deadline, priority, docLinks, onAddTask, onEditTask, editingTask]);

  const isOverdue = (dl?: string) => {
    if (!dl) return false;
    return new Date(dl) < new Date(new Date().toDateString());
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('he-IL', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Clock className="w-10 h-10 mb-3 opacity-40" />
            <p className="text-sm">אין משימות עדיין</p>
            <p className="text-xs mt-1">לחצי על "משימה חדשה" כדי להתחיל</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            <AnimatePresence>
              {sorted.map(task => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`flex items-start gap-3 px-6 py-3.5 hover:bg-muted/30 transition-colors group ${task.completed ? 'opacity-50' : ''}`}
                >
                  <button onClick={() => onToggleTask(task.id)} className="mt-0.5 shrink-0">
                    {task.completed ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" />
                    ) : (
                      <Circle className="w-4.5 h-4.5 text-muted-foreground hover:text-foreground transition-colors" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => openEdit(task)}>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-sm font-medium ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                        {task.title}
                      </span>
                      <Badge className={`text-[10px] px-1.5 py-0 h-4 ${TASK_PRIORITY_COLORS[task.priority]}`}>
                        {TASK_PRIORITY_LABELS[task.priority]}
                      </Badge>
                      {task.completed && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 text-emerald-600 border-emerald-200">
                          הושלמה
                        </Badge>
                      )}
                    </div>
                    {task.description && (
                      <p className="text-xs text-muted-foreground mb-1 truncate">{task.description}</p>
                    )}
                    <div className="flex items-center gap-3 flex-wrap">
                      {task.deadline && (
                        <span className={`flex items-center gap-1 text-xs ${isOverdue(task.deadline) && !task.completed ? 'text-red-500 font-medium' : 'text-muted-foreground'}`}>
                          <Calendar className="w-3 h-3" />
                          {formatDate(task.deadline)}
                          {isOverdue(task.deadline) && !task.completed && ' (באיחור)'}
                        </span>
                      )}
                      {task.docLinks.map((link, i) => (
                        <a
                          key={i}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-primary hover:underline"
                          onClick={e => e.stopPropagation()}
                        >
                          <ExternalLink className="w-3 h-3" />
                          {link.label}
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity mt-0.5">
                    <button onClick={() => openEdit(task)}>
                      <Pencil className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground transition-colors" />
                    </button>
                    <button onClick={() => { if (confirm('למחוק את המשימה?')) onDeleteTask(task.id); }}>
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive transition-colors" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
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
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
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
                value={docLinks}
                onChange={e => setDocLinks(e.target.value)}
                placeholder={"https://docs.google.com/...\nhttps://drive.google.com/..."}
                className="mt-1 min-h-[60px] text-xs font-mono"
                dir="ltr"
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
