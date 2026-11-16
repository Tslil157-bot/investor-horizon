export type InvestorStatus = 
  | 'prospect'
  | 'warm-intro'
  | 'first-meeting'
  | 'follow-up'
  | 'due-diligence'
  | 'term-sheet'
  | 'closed'
  | 'passed';

export type Sector = 
  | 'FinTech'
  | 'AI/ML'
  | 'HealthTech'
  | 'Cybersecurity'
  | 'SaaS'
  | 'DeepTech'
  | 'CleanTech'
  | 'EdTech';

export interface Investor {
  id: string;
  name: string;
  fund: string;
  sector: Sector;
  status: InvestorStatus;
  avgCheck: string;
  referral: string;
  lastContact: string;
  notes: string;
}

export const STATUS_LABELS: Record<InvestorStatus, string> = {
  'prospect': 'פרוספקט',
  'warm-intro': 'הכרות חמה',
  'first-meeting': 'פגישה ראשונה',
  'follow-up': 'מעקב',
  'due-diligence': 'בדיקת נאותות',
  'term-sheet': 'Term Sheet',
  'closed': 'נסגר',
  'passed': 'ויתר',
};

export const STATUS_COLORS: Record<InvestorStatus, string> = {
  'prospect': 'bg-muted text-muted-foreground',
  'warm-intro': 'bg-amber-50 text-amber-700',
  'first-meeting': 'bg-blue-50 text-blue-700',
  'follow-up': 'bg-indigo-50 text-indigo-700',
  'due-diligence': 'bg-purple-50 text-purple-700',
  'term-sheet': 'bg-emerald-50 text-emerald-700',
  'closed': 'bg-emerald-100 text-emerald-800',
  'passed': 'bg-red-50 text-red-500',
};

export const SECTOR_COLORS: Record<Sector, string> = {
  'FinTech': 'bg-blue-50 text-blue-700',
  'AI/ML': 'bg-violet-50 text-violet-700',
  'HealthTech': 'bg-rose-50 text-rose-700',
  'Cybersecurity': 'bg-slate-100 text-slate-700',
  'SaaS': 'bg-cyan-50 text-cyan-700',
  'DeepTech': 'bg-orange-50 text-orange-700',
  'CleanTech': 'bg-green-50 text-green-700',
  'EdTech': 'bg-yellow-50 text-yellow-700',
};

export const SECTORS: Sector[] = ['FinTech', 'AI/ML', 'HealthTech', 'Cybersecurity', 'SaaS', 'DeepTech', 'CleanTech', 'EdTech'];

// === Dev Company Types ===
export type DevCompanyStatus = 
  | 'prospect'
  | 'initial-contact'
  | 'proposal'
  | 'negotiation'
  | 'signed'
  | 'rejected';

export interface DevCompany {
  id: string;
  name: string;
  specialty: string;
  status: DevCompanyStatus;
  priceRange: string;
  contact: string;
  lastContact: string;
  notes: string;
}

export const DEV_STATUS_LABELS: Record<DevCompanyStatus, string> = {
  'prospect': 'פרוספקט',
  'initial-contact': 'יצירת קשר',
  'proposal': 'הצעת מחיר',
  'negotiation': 'משא ומתן',
  'signed': 'נחתם',
  'rejected': 'נדחה',
};

export const DEV_STATUS_COLORS: Record<DevCompanyStatus, string> = {
  'prospect': 'bg-muted text-muted-foreground',
  'initial-contact': 'bg-amber-50 text-amber-700',
  'proposal': 'bg-blue-50 text-blue-700',
  'negotiation': 'bg-purple-50 text-purple-700',
  'signed': 'bg-emerald-100 text-emerald-800',
  'rejected': 'bg-red-50 text-red-500',
};

// === Task Types ===
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent' | 'frozen';

export interface DocLink {
  url: string;
  label: string;
}

export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  completed: boolean;
  followUp?: boolean;
  sortOrder: number;
  dueDate?: string;
  startDate?: string;
}

export interface CrmTask {
  id: string;
  title: string;
  description: string;
  dueDate?: string;
  category?: string;
  priority: TaskPriority;
  completed: boolean;
  followUp?: boolean;
  docLinks: DocLink[];
  subtasks?: Subtask[];
  sortOrder: number;
}

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'נמוכה',
  medium: 'בינונית',
  high: 'גבוהה',
  urgent: 'דחופה',
  frozen: 'מוקפא',
};

export const TASK_PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-blue-50 text-blue-700',
  high: 'bg-amber-50 text-amber-700',
  urgent: 'bg-red-50 text-red-600',
  frozen: 'bg-slate-100 text-slate-500',
};

