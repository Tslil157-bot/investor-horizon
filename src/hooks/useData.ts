import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Investor, DevCompany, CrmTask, InvestorStatus, DevCompanyStatus, Sector, DocLink, TaskPriority, Subtask } from '@/types/investor';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { completionFollowUpUpdate } from '@/lib/task-follow-up';

// ===== Investors =====
export const useInvestors = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['investors', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('investors')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(row => ({
        id: row.id,
        name: row.name,
        fund: row.fund,
        sector: row.sector as Sector,
        status: row.status as InvestorStatus,
        avgCheck: row.avg_check,
        referral: row.referral,
        lastContact: row.last_contact,
        notes: row.notes,
      })) as Investor[];
    },
    enabled: !!user,
  });
};

export const useAddInvestor = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<Investor, 'id'>) => {
      const { error } = await supabase.from('investors').insert({
        user_id: user!.id,
        name: data.name,
        fund: data.fund,
        sector: data.sector,
        status: data.status,
        avg_check: data.avgCheck,
        referral: data.referral,
        last_contact: data.lastContact,
        notes: data.notes,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['investors'] }),
  });
};

export const useUpdateInvestor = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; status?: InvestorStatus; notes?: string }) => {
      const update: { status?: string; notes?: string } = {};
      if (data.status !== undefined) update.status = data.status;
      if (data.notes !== undefined) update.notes = data.notes;
      const { error } = await supabase.from('investors').update(update).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['investors'] }),
  });
};

export const useDeleteInvestor = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('investors').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['investors'] }),
  });
};

// ===== Dev Companies =====
export const useDevCompanies = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['dev_companies', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dev_companies')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(row => ({
        id: row.id,
        name: row.name,
        specialty: row.specialty,
        status: row.status as DevCompanyStatus,
        priceRange: row.price_range,
        contact: row.contact,
        lastContact: row.last_contact,
        notes: row.notes,
      })) as DevCompany[];
    },
    enabled: !!user,
  });
};

export const useAddDevCompany = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<DevCompany, 'id'>) => {
      const { error } = await supabase.from('dev_companies').insert({
        user_id: user!.id,
        name: data.name,
        specialty: data.specialty,
        status: data.status,
        price_range: data.priceRange,
        contact: data.contact,
        last_contact: data.lastContact,
        notes: data.notes,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dev_companies'] }),
  });
};

export const useUpdateDevCompany = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; status?: DevCompanyStatus; notes?: string }) => {
      const update: { status?: string; notes?: string } = {};
      if (data.status !== undefined) update.status = data.status;
      if (data.notes !== undefined) update.notes = data.notes;
      const { error } = await supabase.from('dev_companies').update(update).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dev_companies'] }),
  });
};

export const useDeleteDevCompany = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('dev_companies').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dev_companies'] }),
  });
};

// ===== Tasks =====
export const useTasks = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['tasks', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) throw error;

      const taskIds = (data || []).map(r => r.id);
      let subtasksMap: Record<string, Subtask[]> = {};
      
      if (taskIds.length > 0) {
        const { data: subtasksData } = await supabase
          .from('task_subtasks')
          .select('*')
          .in('task_id', taskIds)
          .order('sort_order', { ascending: true });
        
        (subtasksData || []).forEach(s => {
          const sub: Subtask = {
            id: s.id,
            taskId: s.task_id,
            title: s.title,
            completed: s.completed,
            followUp: s.follow_up,
            sortOrder: s.sort_order,
            // Preserve single-day dates and optional multi-day ranges.
            dueDate: s.due_date || undefined,
            startDate: s.start_date || undefined,
          };
          if (!subtasksMap[s.task_id]) subtasksMap[s.task_id] = [];
          subtasksMap[s.task_id].push(sub);
        });

        // Sort each task's subtasks by execution date; undated at the end.
        Object.values(subtasksMap).forEach(list => list.sort((a, b) => {
          const da = a.startDate || a.dueDate || '9999-12-31';
          const db = b.startDate || b.dueDate || '9999-12-31';
          if (da !== db) return da < db ? -1 : 1;
          return a.sortOrder - b.sortOrder;
        }));
      }


      return (data || []).map(row => ({
        id: row.id,
        title: row.title,
        description: row.description,
        dueDate: (row as any).due_date || undefined,
        category: (row as any).category || undefined,
        priority: row.priority as TaskPriority,
        completed: row.completed,
        followUp: row.follow_up,
        docLinks: (row.doc_links as unknown as DocLink[]) || [],
        subtasks: subtasksMap[row.id] || [],
        sortOrder: (row as any).sort_order ?? 0,
      })) as CrmTask[];
    },
    enabled: !!user,
  });
};

export const useAddTask = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<CrmTask, 'id'>) => {
      const { error } = await supabase.from('tasks').insert({
        user_id: user!.id,
        title: data.title,
        description: data.description,
        due_date: data.dueDate || null,
        category: data.category || null,
        priority: data.priority,
        completed: data.completed,
        follow_up: data.completed ? false : data.followUp ?? false,
        doc_links: data.docLinks as any,
        sort_order: data.sortOrder ?? 0,
      } as any);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
};

export const useUpdateTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string } & Partial<Omit<CrmTask, 'id'>>) => {
      const update: Record<string, any> = {};
      if (data.title !== undefined) update.title = data.title;
      if (data.description !== undefined) update.description = data.description;
      if (data.dueDate !== undefined) update.due_date = data.dueDate || null;
      if (data.category !== undefined) update.category = data.category || null;
      if (data.priority !== undefined) update.priority = data.priority;
      if (data.completed !== undefined) update.completed = data.completed;
      if (data.docLinks !== undefined) update.doc_links = data.docLinks;
      const followUp = completionFollowUpUpdate(data);
      if (followUp !== undefined) update.follow_up = followUp;
      if (data.sortOrder !== undefined) (update as any).sort_order = data.sortOrder;
      const { error } = await supabase.from('tasks').update(update as any).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
};

export const useDeleteTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
};

// ===== Subtasks =====
export const useAddSubtask = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ taskId, title, sortOrder, dueDate, startDate }: { taskId: string; title: string; sortOrder: number; dueDate?: string; startDate?: string }) => {
      const { error } = await supabase.from('task_subtasks').insert({
        task_id: taskId,
        user_id: user!.id,
        title,
        sort_order: sortOrder,
        due_date: dueDate || null,
        start_date: startDate || null,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
};

export const useUpdateSubtask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; title?: string; completed?: boolean; followUp?: boolean; dueDate?: string | null; startDate?: string | null }) => {
      const update: { title?: string; completed?: boolean; follow_up?: boolean; due_date?: string | null; start_date?: string | null } = {};
      if (data.title !== undefined) update.title = data.title;
      if (data.completed !== undefined) update.completed = data.completed;
      if (data.dueDate !== undefined) update.due_date = data.dueDate;
      if (data.startDate !== undefined) update.start_date = data.startDate;
      const followUp = completionFollowUpUpdate(data);
      if (followUp !== undefined) update.follow_up = followUp;
      const { error } = await supabase.from('task_subtasks').update(update).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
};

export const useDeleteSubtask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('task_subtasks').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
};
