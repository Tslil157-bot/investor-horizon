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

export const MOCK_INVESTORS: Investor[] = [
  { id: '1', name: 'Aleph VC', fund: 'Aleph', sector: 'FinTech', status: 'first-meeting', avgCheck: '$2-5M', referral: 'דנה כהן', lastContact: '2 ימים', notes: 'מעוניינים, ביקשו deck מעודכן' },
  { id: '2', name: 'Sequoia Capital', fund: 'Sequoia', sector: 'AI/ML', status: 'warm-intro', avgCheck: '$5-15M', referral: 'יוסי לוי', lastContact: '5 ימים', notes: 'ממתינים להכרות דרך יוסי' },
  { id: '3', name: 'Pitango Ventures', fund: 'Pitango', sector: 'SaaS', status: 'follow-up', avgCheck: '$3-8M', referral: 'רון שפירא', lastContact: 'היום', notes: 'שלחנו חומרים נוספים' },
  { id: '4', name: 'JVP', fund: 'Jerusalem VP', sector: 'Cybersecurity', status: 'due-diligence', avgCheck: '$5-10M', referral: 'ישיר', lastContact: 'שבוע', notes: 'בשלב DD, צריך להכין data room' },
  { id: '5', name: 'Viola Ventures', fund: 'Viola', sector: 'FinTech', status: 'term-sheet', avgCheck: '$3-7M', referral: 'מיכל ברק', lastContact: 'היום', notes: 'קיבלנו term sheet! צריך לבדוק תנאים' },
  { id: '6', name: 'OurCrowd', fund: 'OurCrowd', sector: 'HealthTech', status: 'prospect', avgCheck: '$1-3M', referral: 'כנס TechCrunch', lastContact: '2 שבועות', notes: '' },
  { id: '7', name: 'Insight Partners', fund: 'Insight', sector: 'SaaS', status: 'passed', avgCheck: '$10-25M', referral: 'אורי דוד', lastContact: 'חודש', notes: 'לא מתאים לתזה הנוכחית שלהם' },
  { id: '8', name: 'Entrée Capital', fund: 'Entrée', sector: 'AI/ML', status: 'first-meeting', avgCheck: '$1-5M', referral: 'ישיר', lastContact: '3 ימים', notes: 'פגישה הייתה טובה, ממתינים לתגובה' },
];
