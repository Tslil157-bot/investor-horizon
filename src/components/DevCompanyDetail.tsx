import { DevCompany, DEV_STATUS_LABELS, DEV_STATUS_COLORS, DevCompanyStatus } from '@/types/investor';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { X, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface DevCompanyDetailProps {
  company: DevCompany;
  onClose: () => void;
  onUpdateStatus: (id: string, status: DevCompanyStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDelete: (id: string) => void;
}

const statuses: DevCompanyStatus[] = ['prospect', 'initial-contact', 'proposal', 'negotiation', 'signed', 'rejected'];

const DevCompanyDetail = ({ company, onClose, onUpdateStatus, onUpdateNotes, onDelete }: DevCompanyDetailProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="fixed inset-0 z-40 md:static md:inset-auto w-full md:w-[360px] border-r border-border bg-card h-full overflow-y-auto flex-shrink-0"
    >
      <div className="p-5 border-b border-border flex items-center justify-between">
        <h2 className="font-semibold text-foreground">{company.name}</h2>
        <button onClick={onClose} className="p-1 rounded-md hover:bg-accent transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      <div className="p-5 space-y-5">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">התמחות</span>
            <span className="text-sm text-foreground">{company.specialty}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">טווח מחירים</span>
            <span className="text-sm tabular-nums font-display text-foreground">{company.priceRange}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">איש קשר</span>
            <span className="text-sm text-foreground">{company.contact}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">קשר אחרון</span>
            <span className="text-sm text-foreground">{company.lastContact}</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">סטטוס</label>
          <Select value={company.status} onValueChange={v => onUpdateStatus(company.id, v as DevCompanyStatus)}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              {statuses.map(s => (
                <SelectItem key={s} value={s}>
                  <span className={`inline-block px-1.5 py-0.5 rounded-sm text-[11px] ${DEV_STATUS_COLORS[s]}`}>
                    {DEV_STATUS_LABELS[s]}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">הערות</label>
          <Textarea
            value={company.notes}
            onChange={e => onUpdateNotes(company.id, e.target.value)}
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
                onDelete(company.id);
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

export default DevCompanyDetail;
