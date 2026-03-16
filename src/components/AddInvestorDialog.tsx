import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { SECTORS, Sector, InvestorStatus, Investor } from '@/types/investor';

interface AddInvestorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (investor: Omit<Investor, 'id'>) => void;
}

const AddInvestorDialog = ({ open, onOpenChange, onAdd }: AddInvestorDialogProps) => {
  const [name, setName] = useState('');
  const [fund, setFund] = useState('');
  const [sector, setSector] = useState<Sector>('FinTech');
  const [avgCheck, setAvgCheck] = useState('');
  const [referral, setReferral] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      fund: fund.trim(),
      sector,
      status: 'prospect' as InvestorStatus,
      avgCheck: avgCheck.trim() || '-',
      referral: referral.trim() || '-',
      lastContact: 'היום',
      notes: notes.trim(),
    });
    setName(''); setFund(''); setAvgCheck(''); setReferral(''); setNotes('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px] bg-card shadow-card-hover backdrop-blur-sm" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">תיעוד פנייה חדשה</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">שם המשקיע</label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="לדוגמה: Aleph VC" className="h-9 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">קרן</label>
              <Input value={fund} onChange={e => setFund(e.target.value)} placeholder="שם הקרן" className="h-9 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">סקטור</label>
              <Select value={sector} onValueChange={v => setSector(v as Sector)}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SECTORS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">צ׳ק ממוצע</label>
              <Input value={avgCheck} onChange={e => setAvgCheck(e.target.value)} placeholder="$1-5M" className="h-9 text-sm" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">איש קשר / Referral</label>
            <Input value={referral} onChange={e => setReferral(e.target.value)} placeholder="מי הפנה?" className="h-9 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">הערות</label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="הערות לגבי הפנייה..." className="text-sm min-h-[70px] resize-none" />
          </div>
          <div className="flex gap-2 pt-1">
            <Button type="submit" className="flex-1 h-9 text-sm">שמור</Button>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-9 text-sm">ביטול</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddInvestorDialog;
