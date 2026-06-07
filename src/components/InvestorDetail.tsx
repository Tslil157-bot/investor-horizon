import { Investor, STATUS_LABELS, STATUS_COLORS, SECTOR_COLORS, InvestorStatus } from '@/types/investor';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { X, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface InvestorDetailProps {
  investor: Investor;
  onClose: () => void;
  onUpdateStatus: (id: string, status: InvestorStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDelete: (id: string) => void;
}

const statuses: InvestorStatus[] = ['prospect', 'warm-intro', 'first-meeting', 'follow-up', 'due-diligence', 'term-sheet', 'closed', 'passed'];

const InvestorDetail = ({ investor, onClose, onUpdateStatus, onUpdateNotes, onDelete }: InvestorDetailProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="fixed inset-0 z-40 md:static md:inset-auto w-full md:w-[360px] border-r border-border bg-card h-full overflow-y-auto flex-shrink-0"
    >
      <div className="p-5 border-b border-border flex items-center justify-between">
        <h2 className="font-semibold text-foreground">{investor.name}</h2>
        <button onClick={onClose} className="p-1 rounded-md hover:bg-accent transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      <div className="p-5 space-y-5">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">קרן</span>
            <span className="text-sm text-foreground">{investor.fund}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">סקטור</span>
            <span className={`px-2 py-0.5 rounded-sm text-[11px] font-bold uppercase tracking-wider ${SECTOR_COLORS[investor.sector]}`}>
              {investor.sector}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">צ׳ק ממוצע</span>
            <span className="text-sm tabular-nums font-display text-foreground">{investor.avgCheck}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">איש קשר</span>
            <span className="text-sm text-foreground">{investor.referral}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">קשר אחרון</span>
            <span className="text-sm text-foreground">{investor.lastContact}</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">סטטוס</label>
          <Select value={investor.status} onValueChange={v => onUpdateStatus(investor.id, v as InvestorStatus)}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              {statuses.map(s => (
                <SelectItem key={s} value={s}>
                  <span className={`inline-block px-1.5 py-0.5 rounded-sm text-[11px] ${STATUS_COLORS[s]}`}>
                    {STATUS_LABELS[s]}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">הערות פגישה</label>
          <Textarea
            value={investor.notes}
            onChange={e => onUpdateNotes(investor.id, e.target.value)}
            placeholder="תיעוד הערות..."
            className="text-sm min-h-[120px] resize-none"
          />
        </div>

        <div className="pt-3 border-t border-border">
          <Button
            variant="destructive"
            size="sm"
            className="w-full h-8 gap-1.5 text-xs"
            onClick={() => {
              if (confirm('האם למחוק את הפנייה?')) {
                onDelete(investor.id);
              }
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            מחק פנייה
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default InvestorDetail;
